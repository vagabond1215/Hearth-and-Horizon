import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot,validateSettlementScalePilot} from './settlementScalePilot.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing'};
const stats=m=>({lots:m.lots.length,fields:m.fields.length,directLots:m.lots.filter(l=>l.access.length===2).length,directFields:m.fields.filter(f=>f.access.length===2).length,lotSteps:m.lots.reduce((s,l)=>s+l.access.length-1,0),fieldSteps:m.fields.reduce((s,f)=>s+f.access.length-1,0),accessCells:m.accessCells.length,fieldCells:m.fields.reduce((s,f)=>s+f.cells.length,0)});
const rows=[];
for(const seed of [5905836,2026])for(const alignment of ['reference','broad-bench','southern-bend']){
 const terrain=generateProfilePilot(seed,'inland-valley',alignment);
 const control=generateSettlementScalePilot(seed,'village',terrain,ctx);
 const frontage=generateSettlementScalePilot(seed,'village',terrain,{...ctx,ruralPolicy:'frontage-first'});
 assert.equal(validateSettlementScalePilot(frontage),true);
 assert.equal(frontage.terrain,terrain);
 assert.deepEqual(frontage.terrain.network,control.terrain.network);
 assert.equal(frontage.sitePlacement.legalEdge,false);
 assert.deepEqual(frontage,generateSettlementScalePilot(seed,'village',terrain,{...ctx,ruralPolicy:'frontage-first'}));
 rows.push({seed,alignment,control:stats(control),frontage:stats(frontage)});
 if(seed===5905836&&alignment==='reference'){
  const cell=frontage.lots[0].cell;
  const protectedModel=generateSettlementScalePilot(seed,'village',terrain,{...ctx,ruralPolicy:'frontage-first',protected:[{id:'reserve',cell}]});
  assert.ok(protectedModel.reserves.includes(cell));
  assert.ok(protectedModel.lots.every(l=>l.cell!==cell&&!l.access.includes(cell)));
  assert.ok(protectedModel.fields.every(f=>!f.cells.includes(cell)&&!f.access.includes(cell)));
  assert.equal(validateSettlementScalePilot(protectedModel),true);
 }
}
// Regression controls for these exact matched fixtures, not a universal rule.
for(const row of rows){
 assert.equal(row.frontage.lots,row.control.lots);
 assert.ok(row.frontage.fields>=row.control.fields);
 assert.ok(row.frontage.directLots>row.control.directLots);
 assert.ok(row.frontage.directFields>row.control.directFields);
 assert.ok(row.frontage.accessCells<row.control.accessCells);
}
const total=(policy,key)=>rows.reduce((sum,r)=>sum+r[policy][key],0);
assert.equal(rows.length,6);
assert.equal(total('control','directLots'),91);
assert.equal(total('frontage','directLots'),166);
assert.equal(total('control','accessCells'),225);
assert.equal(total('frontage','accessCells'),76);
console.log(JSON.stringify(rows));
