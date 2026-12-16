import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenPlacementPilot,validateBrasshavenPlacementPilot} from '../scripts/brasshavenPlacementPilot.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const c=read('brasshaven-canonical-constraints.json'),s=read('brasshaven-service-constraints.json');
test('canonical placement preserves coordinates and separate interior',()=>{const m=generateBrasshavenPlacementPilot(c,s);assert.deepEqual(m,generateBrasshavenPlacementPilot(c,s));for(let i=0;i<30;i++)assert.equal(validateBrasshavenPlacementPilot(generateBrasshavenPlacementPilot(c,s,i),c,s),true);assert.equal(m.stops.filter(x=>x.placement===null).length,2);m.pois[0].placement.cell=-1;assert.throws(()=>validateBrasshavenPlacementPilot(m,c,s),/Placement differs/);});
