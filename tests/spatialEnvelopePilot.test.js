import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSpatialEnvelopePilot,validateSpatialEnvelopePilot,renderSpatialEnvelopePilot} from '../scripts/spatialEnvelopePilot.mjs';
test('geographic envelopes preserve legal graph and exclude protected terrain',()=>{for(const s of ['homestead','hamlet','village','town','city','capital']){const m=generateSpatialEnvelopePilot(5905836,s);assert.deepEqual(m,generateSpatialEnvelopePilot(5905836,s));for(let i=0;i<12;i++)assert.equal(validateSpatialEnvelopePilot(generateSpatialEnvelopePilot(i,s)),true);assert.match(renderSpatialEnvelopePilot(m),/LOCAL AREAS/);m.sectors[0].cells.push(m.network.growth.reserves[0]);assert.throws(()=>validateSpatialEnvelopePilot(m));}});
