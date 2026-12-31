import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
import {getPointOfInterest} from '../js/text/data/pointsOfInterest.js';
import {getNpcScheduleByPoiId} from '../js/text/data/npcSchedules.js';
import {deriveBuildingContexts,deriveInteriorSpaces,validateBuildingContexts} from '../scripts/settlementBuildingContexts.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const detail=generateBrasshavenDetail(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const ids=detail.groups.flatMap(g=>g.poiIds),source={poiRecords:ids.map(getPointOfInterest),schedules:ids.map(getNpcScheduleByPoiId).filter(Boolean)};
const before=JSON.stringify(detail),p=deriveBuildingContexts(detail,source);
assert.equal(validateBuildingContexts(detail,source,p),true);
assert.equal(p.groups.length,10);
assert.equal(p.parcels.length,45);
assert.equal(p.groups.flatMap(g=>g.contacts).length,19);
assert.equal(p.groups.filter(g=>g.exteriorApproach===null).length,2);
assert.equal(p.parcels.filter(g=>g.contextStatus==='unassigned').length,37);
assert.ok(p.groups.every(g=>g.interiorAttachment===null&&g.floors===null&&g.rooms===null&&g.basement===null&&!g.legalEdge));
assert.ok(p.groups.flatMap(g=>g.contacts).every(c=>JSON.stringify(c.actionIds)===JSON.stringify(getPointOfInterest(c.poiId).actions)&&c.presence==='runtime-resolved'));
assert.ok(p.groups.flatMap(g=>g.contacts).some(c=>c.npcId==='npc-brasshaven-mae-oris'&&c.scheduleId==='schedule-brasshaven-mae-oris'));
assert.ok(p.groups.flatMap(g=>g.contacts).some(c=>c.actionIds.includes('training')));
assert.equal(JSON.stringify(detail),before);
const wrong=JSON.parse(JSON.stringify(p));wrong.groups[0].interiorAttachment='invented';
assert.throws(()=>validateBuildingContexts(detail,source,wrong),/Building context evidence mismatch/);
assert.throws(()=>deriveBuildingContexts(detail,{...source,poiRecords:source.poiRecords.slice(1)}),/Missing or mismatched POI context/);
// Explicit synthetic inn, not an authored world location or runtime action grant.
const inn={id:'fixture-inn',coverage:'complete',entryId:'common-room',spaces:[
 {id:'common-room',kind:'common-room',floor:0,actionIds:['talk','rent-room'],npcIds:['fixture-innkeeper']},
 {id:'landing',kind:'landing',floor:1,actionIds:[],npcIds:[]},
 {id:'guest-room',kind:'guest-room',floor:1,actionIds:['rest'],npcIds:[]},
 {id:'cellar',kind:'storage',floor:-1,actionIds:['inspect'],npcIds:[]}
],links:[{from:'common-room',to:'landing',kind:'stairs'},{from:'landing',to:'guest-room',kind:'passage'},{from:'common-room',to:'cellar',kind:'stairs'}]};
const q=deriveInteriorSpaces(inn);
assert.deepEqual(q.floors,[-1,0,1]);
assert.equal(q.basement,true);assert.equal(q.upperFloor,true);
assert.equal(q.spaces.find(s=>s.kind==='guest-room').actionIds[0],'rest');
assert.equal(q.exteriorAttachment,null);assert.ok(q.links.every(l=>!l.legalEdge));
const simple={id:'fixture-workshop',coverage:'partial',entryId:'workroom',spaces:[{id:'workroom',kind:'workroom',floor:0,actionIds:['craft'],npcIds:[]}],links:[]};
assert.equal(deriveInteriorSpaces(simple).basement,null);
assert.equal(deriveInteriorSpaces(simple).upperFloor,null);
assert.equal(deriveInteriorSpaces({...simple,coverage:'complete'}).basement,false);
assert.throws(()=>deriveInteriorSpaces({...inn,links:inn.links.slice(0,2)}),/Unreachable interior space/);
assert.throws(()=>deriveInteriorSpaces({...inn,links:inn.links.map((l,i)=>i===0?{...l,kind:'passage'}:l)}),/Invalid interior link/);
assert.throws(()=>deriveInteriorSpaces({...inn,spaces:[...inn.spaces,inn.spaces[0]]}),/Invalid interior space/);
console.log(JSON.stringify({groups:p.groups.length,contacts:p.groups.flatMap(g=>g.contacts).length,explicitNpcRefs:p.groups.flatMap(g=>g.contacts).filter(c=>c.npcId).length,scheduled:p.groups.flatMap(g=>g.contacts).filter(c=>c.scheduleId).length,actionIds:[...new Set(p.groups.flatMap(g=>g.contacts.flatMap(c=>c.actionIds)))].sort(),indoorGroups:p.groups.filter(g=>g.exteriorApproach===null).length,innFloors:q.floors}));
