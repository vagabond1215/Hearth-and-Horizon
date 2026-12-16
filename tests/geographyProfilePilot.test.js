import test from 'node:test';
import assert from 'node:assert/strict';
import {generateProfilePilot,validateProfilePilot,renderProfilePilot} from '../scripts/geographyProfilePilot.mjs';
test('two deterministic terrain profiles with downhill water heads and legal inland routes',()=>{for(const profile of ['coastal-upland','inland-valley']){const m=generateProfilePilot(5905836,profile);assert.deepEqual(m,generateProfilePilot(5905836,profile));for(let seed=0;seed<30;seed++)assert.equal(validateProfilePilot(generateProfilePilot(seed,profile)),true);assert.match(renderProfilePilot(m),/PROFILE PILOT/);const r=m.river.find(r=>r.downstream!==null&&m.cells[r.downstream].kind==='river');r.head=-999;assert.throws(()=>validateProfilePilot(m));}});
