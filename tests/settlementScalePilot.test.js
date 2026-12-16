import test from 'node:test';
import assert from 'node:assert/strict';
import {settlementProfiles,generateSettlementScalePilot,validateSettlementScalePilot,renderSettlementScalePilot} from '../scripts/settlementScalePilot.mjs';
test('scale profiles preserve protected land, connected fields and access',()=>{for(const scale of Object.keys(settlementProfiles)){const m=generateSettlementScalePilot(5905836,scale);assert.deepEqual(m,generateSettlementScalePilot(5905836,scale));for(let i=0;i<12;i++)assert.equal(validateSettlementScalePilot(generateSettlementScalePilot(i,scale)),true);assert.match(renderSettlementScalePilot(m),/<svg/);m.lots[0].cell=m.terrain.network.bridge.cells[0];assert.throws(()=>validateSettlementScalePilot(m),/Invalid lot/);}});
