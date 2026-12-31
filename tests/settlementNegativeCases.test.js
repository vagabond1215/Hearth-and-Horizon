import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateProfilePilot} from '../scripts/geographyProfilePilot.mjs';
import {generateSettlementScalePilot,validateSettlementScalePilot} from '../scripts/settlementScalePilot.mjs';
import {ruralComparisonMetrics} from '../scripts/settlementRuralComparison.mjs';
import {generateBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
import {deriveUrbanFunctions} from '../scripts/settlementUrbanFunctions.mjs';
import {validateUrbanSubdivision} from '../scripts/settlementUrbanSubdivision.mjs';
import {matchedUrbanBudgets} from '../scripts/settlementMatchedBudgets.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing',ruralPolicy:'frontage-first'};
const rows=[];
for(const seed of [5905836,2026])for(const alignment of ['reference','broad-bench','southern-bend'])for(const scale of ['hamlet','village','town']){
 const t=generateProfilePilot(seed,'inland-valley',alignment),before=JSON.stringify(t);
 const models=[ctx,{...ctx,fieldReservation:'before-outer'},{...ctx,fieldReservation:'farm-distance'}].map(c=>generateSettlementScalePilot(seed,scale,t,c));
 const m=models.map(ruralComparisonMetrics);
 assert.deepEqual(models[0].lots,models[2].lots);
 assert.deepEqual(models[0].lots.filter(l=>l.phase==='core'),models[1].lots.filter(l=>l.phase==='core'));
 for(const v of models){
  assert.equal(validateSettlementScalePilot(v),true);
  assert.deepEqual(v.siteDiagnostics.requested,models[0].siteDiagnostics.requested);
  assert.equal(v.siteDiagnostics.eligibleCells,models[0].siteDiagnostics.eligibleCells);
  assert.equal(v.lots.length,models[0].lots.length);
 }
 assert.equal(JSON.stringify(t),before);
 rows.push({seed,alignment,scale,m});
}
const totals=scale=>[0,1,2].map(i=>rows.filter(r=>r.scale===scale).reduce((n,r)=>n+r.m[i].fields,0));
assert.deepEqual(totals('hamlet'),[18,18,18]);
assert.deepEqual(totals('village'),[44,46,44]);
assert.deepEqual(totals('town'),[32,33,32]);
const loss=rows.find(r=>r.seed===2026&&r.alignment==='broad-bench'&&r.scale==='town');
assert.deepEqual(loss.m.map(m=>m.fields),[4,4,4]);
assert.deepEqual(loss.m.map(m=>m.fieldAreaM2),[4300,4300,5200]);
assert.deepEqual(loss.m.map(m=>m.accessCells),[30,30,39]);
const t=generateProfilePilot(2026,'inland-valley','broad-bench');
assert.throws(()=>generateSettlementScalePilot(2026,'town',t,{...ctx,fieldReservation:'invented'}),/Invalid field reservation policy/);
assert.throws(()=>generateSettlementScalePilot(2026,'town',t,{...ctx,ruralPolicy:undefined,fieldReservation:'before-outer'}),/Invalid field reservation policy/);
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
for(const seed of [5905836,2026,17]){
 const d=generateBrasshavenDetail(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'),seed),before=JSON.stringify(d),base=deriveUrbanFunctions(d),p=matchedUrbanBudgets(d);
 assert.equal(p.uniform.requested,p.matched.requested);
 assert.equal(validateUrbanSubdivision(d,p.plan),true);
 assert.equal(p.plan.maxDepth,base.plan.maxDepth);
 assert.ok(base.roles.filter(r=>!['unassigned-yard','unassigned-building-shell'].includes(r.role)).every(r=>p.plan.parcelTargets[r.parcelId]===r.requestedCells));
 assert.ok(p.changes.every(c=>base.roles.some(r=>r.parcelId===c.parcelId&&['unassigned-yard','unassigned-building-shell'].includes(r.role))));
 assert.equal(JSON.stringify(d),before);
 assert.deepEqual(matchedUrbanBudgets(d),p);
 if(seed===17){assert.equal(p.original.requested,373);assert.equal(p.matched.requested,376);assert.equal(p.original.allocated,298);assert.equal(p.matched.allocated,301);assert.equal(p.uniform.allocated,334);assert.equal(p.changes.length,3);}
 else{assert.equal(p.changes.length,0);assert.deepEqual(p.original,p.matched);}
}
