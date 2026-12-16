import test from 'node:test';
import assert from 'node:assert/strict';
import {generateGrowthPilot,validateGrowthPilot,renderGrowthPilot} from '../scripts/settlementGrowthPilot.mjs';
test('sparse rural growth reserves safe lots fields and legal access',()=>{const m=generateGrowthPilot();assert.deepEqual(m,generateGrowthPilot());for(let i=0;i<30;i++)assert.equal(validateGrowthPilot(generateGrowthPilot(i)),true);assert.match(renderGrowthPilot(m),/RURAL GROWTH/);m.lots[0].cell=m.terrain.network.bridge.cells[0];assert.throws(()=>validateGrowthPilot(m),/Invalid occupied lot/);});
