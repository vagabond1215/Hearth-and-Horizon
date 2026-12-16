import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWaterfrontPilot,validateWaterfrontPilot,renderWaterfrontPilot} from '../scripts/waterfrontPilot.mjs';
test('water topology and waterfront access are deterministic and validated',()=>{const m=generateWaterfrontPilot();assert.deepEqual(m,generateWaterfrontPilot());for(let i=0;i<30;i++)assert.equal(validateWaterfrontPilot(generateWaterfrontPilot(i)),true);assert.match(renderWaterfrontPilot(m),/WATERFRONT/);m.waterfront.steps.at(-1).kind='land-access';assert.throws(()=>validateWaterfrontPilot(m),/designation/);});
