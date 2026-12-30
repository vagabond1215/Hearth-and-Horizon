import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot,validateSettlementScalePilot} from './settlementScalePilot.mjs';
const seed=5905836;
const results=['reference','broad-bench','southern-bend'].map(alignment=>{
 const terrain=generateProfilePilot(seed,'inland-valley',alignment);
 const m=generateSettlementScalePilot(seed,'village',terrain);
 assert.equal(m.terrain,terrain);
 assert.equal(validateSettlementScalePilot(m),true);
 return {alignment,lots:m.lots.length,fields:m.fields.length,reserves:m.reserves.length,access:m.accessCells.length,buildable:terrain.cells.filter(c=>!c.flood&&c.suitability>=55&&c.slope<15&&!['sea','river','wetland','cliff'].includes(c.kind)).length,positions:m.lots.map(l=>l.cell)};
});
assert.equal(new Set(results.map(r=>JSON.stringify(r.positions))).size,3);
assert.deepEqual(generateSettlementScalePilot(seed,'village'),generateSettlementScalePilot(seed,'village',generateProfilePilot(seed,'inland-valley')));
console.log(JSON.stringify(results.map(({positions,...r})=>r)));
