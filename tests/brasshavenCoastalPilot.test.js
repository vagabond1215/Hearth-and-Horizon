import test from 'node:test';
import assert from 'node:assert/strict';
import {generateBrasshavenCoastalPilot,validateBrasshavenCoastalPilot,renderBrasshavenCoastalPilot} from '../scripts/brasshavenCoastalPilot.mjs';
test('conditioned coastal routes preserve canonical pairs and separate interior threshold',()=>{const m=generateBrasshavenCoastalPilot();assert.deepEqual(m,generateBrasshavenCoastalPilot());for(let i=0;i<30;i++)assert.equal(validateBrasshavenCoastalPilot(generateBrasshavenCoastalPilot(i)),true);assert.match(renderBrasshavenCoastalPilot(m),/COASTAL CONSTRAINTS/);m.routes[0].to='deepvein-mine';assert.throws(()=>validateBrasshavenCoastalPilot(m),/Invalid canonical route/);});
