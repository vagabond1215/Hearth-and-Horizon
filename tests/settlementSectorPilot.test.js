import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSettlementPilot,validateSettlementPilot,renderSettlementPilot} from '../scripts/settlementSectorPilot.mjs';
test('original sector pilot is deterministic and connected across seeds',()=>{const a=generateSettlementPilot();assert.deepEqual(a,generateSettlementPilot());for(let i=0;i<30;i++)assert.equal(validateSettlementPilot(generateSettlementPilot(i)),true);assert.equal(a.sectors.length,25);assert.equal(a.edges.filter(e=>e.kind==='district-crossing').length,3);assert.match(renderSettlementPilot(a),/BRASSHAVEN/);});
