import test from 'node:test';
import assert from 'node:assert/strict';
import {generateTerrainPilot,validateTerrainPilot,renderTerrainPilot} from '../scripts/terrainPilot.mjs';
test('terrain pilot is reproducible and excludes unsafe ground',()=>{const m=generateTerrainPilot();assert.deepEqual(m,generateTerrainPilot());for(let i=0;i<30;i++)assert.equal(validateTerrainPilot(generateTerrainPilot(i)),true);for(const mode of ['terrain','elevation','suitability'])assert.match(renderTerrainPilot(m,mode),/<svg/);const unsafe=m.cells.find(c=>c.kind==='river');unsafe.suitability=100;assert.throws(()=>validateTerrainPilot(m),/Unsafe/);});
