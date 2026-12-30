import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot} from './settlementScalePilot.mjs';
import {deriveRuralFrontage,validateRuralFrontage} from './settlementRuralFrontage.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing'};
const rows=[];
for(const seed of [5905836,2026])for(const alignment of ['reference','broad-bench','southern-bend']){
 const t=generateProfilePilot(seed,'inland-valley',alignment);
 for(const ruralPolicy of [undefined,'frontage-first']){
  const m=generateSettlementScalePilot(seed,'village',t,{...ctx,ruralPolicy}),f=deriveRuralFrontage(m);
  assert.equal(validateRuralFrontage(m,f),true);
  assert.equal(f.properties.length,m.lots.length+m.fields.length);
  assert.deepEqual(f.accessStrips.map(s=>s.cell),m.accessCells);
  assert.ok(f.properties.every(p=>p.regionalRouteId===null&&!p.legalEdge&&p.gateEdge.length===2));
  assert.ok(f.properties.every(p=>Math.hypot(p.gateEdge[0][0]-p.gateEdge[1][0],p.gateEdge[0][1]-p.gateEdge[1][1])===10));
  assert.ok(f.properties.every(p=>p.attachment==='direct'?p.stripCells.length===0:p.stripCells.length>0));
  assert.ok(f.accessStrips.every(s=>s.propertyIds.every(id=>f.properties.find(p=>p.id===id).stripCells.includes(s.cell))));
  assert.ok(f.properties.every(p=>p.stripCells.every(i=>f.accessStrips.find(s=>s.cell===i).propertyIds.includes(p.id))));
  rows.push({seed,alignment,policy:ruralPolicy??'control',direct:f.properties.filter(p=>p.attachment==='direct').length,strip:f.properties.filter(p=>p.attachment==='access-strip').length,shared:f.accessStrips.filter(s=>s.shared).length,users:f.accessStrips.reduce((n,s)=>n+s.propertyIds.length,0)});
  if(seed===5905836&&alignment==='broad-bench'&&ruralPolicy===undefined){
   const shared=f.accessStrips.find(s=>s.shared);
   assert.ok(shared);
   const tampered=JSON.parse(JSON.stringify(f));tampered.properties[0].regionalRouteId='fixture-route';
   assert.throws(()=>validateRuralFrontage(m,tampered),/Frontage evidence mismatch/);
   const blocked=JSON.parse(JSON.stringify(m));blocked.reserves.push(shared.cell);
   assert.throws(()=>deriveRuralFrontage(blocked),/Blocked access/);
   const wrong=JSON.parse(JSON.stringify(f));wrong.accessStrips.find(s=>s.cell===shared.cell).propertyIds.pop();
   assert.throws(()=>validateRuralFrontage(m,wrong),/Frontage evidence mismatch/);
  }
 }
}
console.log(JSON.stringify(rows));
