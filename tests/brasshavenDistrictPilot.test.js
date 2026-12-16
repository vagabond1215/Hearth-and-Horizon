import test from 'node:test';
import assert from 'node:assert/strict';
import {generateBrasshavenDistrictPilot,validateBrasshavenDistrictPilot,renderBrasshavenDistrictPilot} from '../scripts/brasshavenDistrictPilot.mjs';
test('exclusive districts preserve legal canonical portals',()=>{const m=generateBrasshavenDistrictPilot();assert.deepEqual(m,generateBrasshavenDistrictPilot());for(let i=0;i<30;i++)assert.equal(validateBrasshavenDistrictPilot(generateBrasshavenDistrictPilot(i)),true);assert.match(renderBrasshavenDistrictPilot(m),/DISTRICT PILOT/);m.districts[0].cells.push(m.districts[1].anchor);assert.throws(()=>validateBrasshavenDistrictPilot(m));});
