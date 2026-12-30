import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot} from './settlementScalePilot.mjs';
import {deriveRuralLivelihoods,validateRuralLivelihoods} from './settlementRuralLivelihoods.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing'};
const rows=[];
for(const seed of [5905836,2026])for(const alignment of ['reference','broad-bench','southern-bend']){
 const t=generateProfilePilot(seed,'inland-valley',alignment);
 for(const ruralPolicy of [undefined,'frontage-first']){
  const m=generateSettlementScalePilot(seed,'village',t,{...ctx,ruralPolicy}),p=deriveRuralLivelihoods(m);
  assert.equal(validateRuralLivelihoods(m,p),true);
  assert.equal(p.fields.length,m.fields.length);
  assert.equal(p.crossingSupported,true);
  assert.equal(p.bridgeEndpointsConnected,true);
  assert.ok(p.fields.every(f=>f.assignedHouseId===null&&f.ownerId===null&&!f.legalEdge));
  assert.ok(p.fields.every(f=>f.feasible.length+f.unreachable.length===p.candidateHouseIds.length));
  assert.ok(p.fields.every(f=>f.feasible.every(c=>c.totalMeters===c.roadMeters+c.localMeters)));
  assert.ok(p.fields.every(f=>f.nearestCandidateIds.every(id=>f.feasible.find(c=>c.houseId===id).totalMeters===f.feasible[0].totalMeters)));
  assert.deepEqual(deriveRuralLivelihoods(m),p);
  rows.push({seed,alignment,policy:ruralPolicy??'control',fields:p.fields.length,reachable:p.fields.filter(f=>f.feasible.length).length,ambiguous:p.fields.filter(f=>f.status==='ambiguous-nearest').length,nearestSum:p.fields.reduce((n,f)=>n+(f.feasible[0]?.totalMeters??0),0),pairs:p.fields.reduce((n,f)=>n+f.feasible.length,0)});
  if(seed===5905836&&alignment==='reference'&&!ruralPolicy){
   const empty=deriveRuralLivelihoods(m,{candidateHouseIds:[]});
   assert.ok(empty.fields.every(f=>f.status==='missing-house-candidates'));
   assert.throws(()=>deriveRuralLivelihoods(m,{candidateHouseIds:[m.lots.find(l=>l.kind==='shop').id]}),/Invalid candidate house IDs/);
   const changed=JSON.parse(JSON.stringify(p));changed.fields[0].ownerId='invented';
   assert.throws(()=>validateRuralLivelihoods(m,changed),/Livelihood evidence mismatch/);
   const blocked=JSON.parse(JSON.stringify(m));blocked.reserves.push(m.fields[0].access[1]);
   assert.throws(()=>deriveRuralLivelihoods(blocked),/Invalid reserve|Blocked access|Invalid field occupation/);
   const missing=generateSettlementScalePilot(seed,'village',t,{...ctx,crossingId:undefined});
   const unknown=deriveRuralLivelihoods(missing);
   assert.equal(unknown.crossingSupported,false);
   assert.equal(unknown.bridgeEndpointsConnected,false);
  }
 }
}
assert.ok(rows.some(r=>r.ambiguous>0));
console.log(JSON.stringify(rows));
