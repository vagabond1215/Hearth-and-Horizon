import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSandboxControls,readSandboxControls,validateSandboxControls} from '../js/text/ui/developerSandboxControls.js';
test('sandbox controls render native accessible selections and preserve edits',()=>{
 const html=renderSandboxControls('village-agricultural');
 assert.equal((html.match(/type="radio"/g)||[]).length,5);
 assert.match(html,/sandbox-feature/);assert.match(html,/sandbox-biome-grassland/);
 const d=new FormData();for(const [k,v] of Object.entries({population:42,width:32,height:32,cellMeters:20,baseElevationMeters:20,reliefMeters:8,moisture:.45,temperatureC:15,densityTier:'high','biome-grassland':3}))d.set('sandbox-'+k,String(v));
 d.append('sandbox-feature','lake');d.append('sandbox-feature','hills');
 const c=readSandboxControls(d,'village-agricultural');assert.equal(c.population,42);assert.equal(c.densityTier,'high');assert.deepEqual(c.features,['lake','hills']);assert.deepEqual(c.biomeWeights,{grassland:3});
});

test('advanced controls and configuration errors are exposed',()=>{const html=renderSandboxControls('village-agricultural');assert.match(html,/sandbox-pattern/);assert.match(html,/sandbox-res-maximumFloors/);assert.match(html,/sandbox-share-residential/);const d=new FormData();d.set('sandbox-population','10');const c=readSandboxControls(d,'village-agricultural');c.shares.residential=.9;const errors=validateSandboxControls({generator:'village',profileId:'village-agricultural',instanceId:null,canonical:false,legalEdge:false},c);assert.ok(errors.some(e=>e.includes('total 1')));assert.ok(errors.some(e=>e.includes('biome')));});
