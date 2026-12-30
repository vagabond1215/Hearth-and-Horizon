import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot,validateSettlementScalePilot} from './settlementScalePilot.mjs';
const seed=5905836;
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming'};
const distance=(a,b)=>10*Math.hypot(a%96-b%96,Math.floor(a/96)-Math.floor(b/96));
const stats=(m,t)=>({family:m.sitePlacement.family,lots:m.lots.length,fields:m.fields.length,access:m.accessCells.length,commercial:m.lots.filter(l=>l.kind!=='house').length,meanCommercialDistance:m.lots.filter(l=>l.kind!=='house').reduce((s,l)=>s+distance(l.cell,t.network.bridge.from),0)/Math.max(1,m.lots.filter(l=>l.kind!=='house').length)});
const result=[];
for(const alignment of ['reference','broad-bench','southern-bend']){
 const t=generateProfilePilot(seed,'inland-valley',alignment);
 const control=generateSettlementScalePilot(seed,'village',t,{...ctx,crossingId:undefined});
 const single=generateSettlementScalePilot(seed,'village',t,ctx);
 const hybrid=generateSettlementScalePilot(seed,'village',t,{...ctx,placementPolicy:'hybrid-crossing'});
 assert.equal(hybrid.sitePlacement.family,'hybrid-crossing');
 assert.equal(validateSettlementScalePilot(hybrid),true);
 assert.equal(hybrid.sitePlacement.legalEdge,false);
 assert.equal(hybrid.terrain,t);
 assert.equal(hybrid.lots.length,34);
 assert.equal(hybrid.fields.length,8);
 assert.equal(hybrid.lots.filter(l=>l.kind!=='house').length,5);
 assert.ok(stats(hybrid,t).meanCommercialDistance<stats(control,t).meanCommercialDistance);
 assert.deepEqual(hybrid,generateSettlementScalePilot(seed,'village',t,{...ctx,placementPolicy:'hybrid-crossing'}));
 const missing=generateSettlementScalePilot(seed,'village',t,{...ctx,crossingId:undefined,placementPolicy:'hybrid-crossing'});
 assert.deepEqual(missing.lots,control.lots);
 assert.deepEqual(missing.fields,control.fields);
 result.push({alignment,control:stats(control,t),single:stats(single,t),hybrid:stats(hybrid,t)});
 if(alignment==='reference'){
  const cell=hybrid.lots[0].cell;
  const restricted=generateSettlementScalePilot(seed,'village',t,{...ctx,placementPolicy:'hybrid-crossing',protected:[{id:'reserve',cell}]});
  assert.equal(restricted.reserves.includes(cell),true);
  assert.equal(restricted.lots.some(l=>l.cell===cell||l.access.includes(cell)),false);
  assert.equal(restricted.fields.some(f=>f.cells.includes(cell)||f.access.includes(cell)),false);
  assert.equal(validateSettlementScalePilot(restricted),true);
  assert.equal(restricted.lots.length,34);
  assert.equal(restricted.fields.length,8);
  result.push({alignment:'reference-protected',hybrid:stats(restricted,t)});
 }
}
console.log(JSON.stringify(result));
