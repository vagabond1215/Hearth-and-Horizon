import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSectorNetworkPilot,validateSectorNetworkPilot,renderSectorNetworkPilot} from '../scripts/sectorNetworkPilot.mjs';
test('sector graph partitions actual routes and preserves explicit entrances and bridge',()=>{for(const s of ['homestead','hamlet','village','town','city','capital']){const m=generateSectorNetworkPilot(5905836,s);assert.deepEqual(m,generateSectorNetworkPilot(5905836,s));for(let i=0;i<12;i++)assert.equal(validateSectorNetworkPilot(generateSectorNetworkPilot(i,s)),true);assert.match(renderSectorNetworkPilot(m),/SECTOR NETWORK/);m.portals[0].fromCell=m.entrances[0].gate;assert.throws(()=>validateSectorNetworkPilot(m),/Unauthorized portal/);}});
