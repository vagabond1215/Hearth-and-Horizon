import {validateBrasshavenDetail} from './brasshavenDetailPilot.mjs';
// Development-only context projection. The runtime POI/schedule systems remain
// authoritative for action availability, discovery and actual NPC presence.
const strings=a=>Array.isArray(a)&&a.every(v=>typeof v==='string'&&v.length>0)&&new Set(a).size===a.length;
export function deriveBuildingContexts(detail,{poiRecords,schedules=[]}){
 validateBrasshavenDetail(detail);
 if(!Array.isArray(poiRecords)||new Set(poiRecords.map(p=>p.id)).size!==poiRecords.length||!Array.isArray(schedules)||new Set(schedules.map(s=>s.poiId)).size!==schedules.length)throw Error('Invalid context source');
 const byId=new Map(poiRecords.map(p=>[p.id,p])),bySchedule=new Map(schedules.map(s=>[s.poiId,s]));
 const groups=detail.groups.map(g=>{
  const contacts=g.poiIds.map(id=>{
   const p=byId.get(id),s=bySchedule.get(id);
   if(!p||p.placeId!==g.placeId||p.coordinate?.x!==g.coordinate.x||p.coordinate?.y!==g.coordinate.y||!strings(p.actions))throw Error('Missing or mismatched POI context');
   if(s&&(s.placeId!==p.placeId||typeof s.npcId!=='string'||typeof s.id!=='string'))throw Error('Mismatched schedule context');
   return {poiId:id,name:p.name,type:p.type,actionIds:[...p.actions],npcId:s?.npcId??p.trainingNpcId??null,scheduleId:s?.id??null,presence:'runtime-resolved'};
  });
  const parcel=detail.parcels.find(p=>p.id===g.parcelId);
  return {id:g.id,placeId:g.placeId,coordinate:g.coordinate,space:g.originalApproach.space,parcelId:g.parcelId,contacts,facilityIds:g.facilityIds,shopNames:g.shopNames,guildNames:g.guildNames,
   exteriorApproach:parcel?{point:parcel.access.doorPoint,sourceRouteId:parcel.access.routeId}:null,
   interiorAttachment:null,floors:null,rooms:null,basement:null,contextStatus:'authored-logical-address',canonical:false,legalEdge:false};
 });
 const parcels=detail.parcels.map(p=>({parcelId:p.id,kind:p.kind,groupId:p.groupId,footprintPresent:Boolean(p.footprint),contextStatus:p.groupId?'authored-address-reference':'unassigned',interiorAttachment:null,canonical:false,legalEdge:false}));
 return {schema:'development-building-contexts-v1',sourceCommits:detail.spatial.sourceCommits,groups,parcels,availability:'runtime-resolved',canonical:false,legalEdge:false};
}
// Optional explicit semantic topology. No geometry, automatic room creation,
// action implementation, or connection to an outdoor/authoritative place.
export function deriveInteriorSpaces(spec){
 if(!spec||typeof spec.id!=='string'||!spec.id||!['partial','complete'].includes(spec.coverage)||!Array.isArray(spec.spaces)||!spec.spaces.length||!Array.isArray(spec.links))throw Error('Invalid interior specification');
 const byId=new Map();
 for(const s of spec.spaces){
  if(typeof s.id!=='string'||!s.id||byId.has(s.id)||typeof s.kind!=='string'||!s.kind||!Number.isSafeInteger(s.floor)||!strings(s.actionIds)||!strings(s.npcIds))throw Error('Invalid interior space');
  byId.set(s.id,s);
 }
 const entry=byId.get(spec.entryId);if(!entry||entry.floor!==0)throw Error('Invalid ground entry');
 const links=new Map([...byId.keys()].map(id=>[id,[]])),seenLinks=new Set();
 for(const l of spec.links){
  const a=byId.get(l.from),b=byId.get(l.to),key=[l.from,l.to].sort().join('|');
  if(!a||!b||a===b||seenLinks.has(key)||!['passage','stairs'].includes(l.kind)||(l.kind==='stairs'?Math.abs(a.floor-b.floor)!==1:a.floor!==b.floor))throw Error('Invalid interior link');
  seenLinks.add(key);links.get(a.id).push(b.id);links.get(b.id).push(a.id);
 }
 const seen=new Set([entry.id]),q=[entry.id];for(let k=0;k<q.length;k++)for(const id of links.get(q[k]))if(!seen.has(id)){seen.add(id);q.push(id)}
 if(seen.size!==byId.size)throw Error('Unreachable interior space');
 const floors=[...new Set(spec.spaces.map(s=>s.floor))].sort((a,b)=>a-b);
 return {schema:'development-semantic-interior-v1',id:spec.id,coverage:spec.coverage,entryId:entry.id,floors,basement:floors.some(f=>f<0)?true:spec.coverage==='complete'?false:null,upperFloor:floors.some(f=>f>0)?true:spec.coverage==='complete'?false:null,spaces:spec.spaces.map(s=>({id:s.id,kind:s.kind,floor:s.floor,actionIds:[...s.actionIds],npcIds:[...s.npcIds]})),links:spec.links.map(l=>({from:l.from,to:l.to,kind:l.kind,legalEdge:false})),exteriorAttachment:null,availability:'unverified-declaration',canonical:false,legalEdge:false};
}
export function validateBuildingContexts(detail,source,result){
 if(JSON.stringify(deriveBuildingContexts(detail,source))!==JSON.stringify(result))throw Error('Building context evidence mismatch');
 return true;
}
