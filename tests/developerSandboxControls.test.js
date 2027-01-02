import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSandboxControls,readSandboxControls} from '../js/text/ui/developerSandboxControls.js';
test('sandbox controls render native accessible selections and preserve edits',()=>{
 const html=renderSandboxControls('village-agricultural');
 assert.equal((html.match(/type="radio"/g)||[]).length,5);
 assert.match(html,/sandbox-feature/);assert.match(html,/sandbox-biome-grassland/);
 const d=new FormData();for(const [k,v] of Object.entries({population:42,width:32,height:32,cellMeters:20,baseElevationMeters:20,reliefMeters:8,moisture:.45,temperatureC:15,densityTier:'high','biome-grassland':3}))d.set('sandbox-'+k,String(v));
 d.append('sandbox-feature','lake');d.append('sandbox-feature','hills');
 const c=readSandboxControls(d,'village-agricultural');assert.equal(c.population,42);assert.equal(c.densityTier,'high');assert.deepEqual(c.features,['lake','hills']);assert.deepEqual(c.biomeWeights,{grassland:3});
});
