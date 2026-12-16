import test from 'node:test';
import assert from 'node:assert/strict';
import {generateInfrastructurePilot,validateInfrastructurePilot,renderInfrastructurePilot} from '../scripts/infrastructurePilot.mjs';
test('routes are deterministic and cross only designated bridges',()=>{const m=generateInfrastructurePilot();assert.deepEqual(m,generateInfrastructurePilot());for(let i=0;i<30;i++)assert.equal(validateInfrastructurePilot(generateInfrastructurePilot(i)),true);assert.match(renderInfrastructurePilot(m),/INFRASTRUCTURE/);m.roads.flatMap(r=>r.steps).find(s=>s.bridgeId).bridgeId='unknown';assert.throws(()=>validateInfrastructurePilot(m),/Undesignated/);});
