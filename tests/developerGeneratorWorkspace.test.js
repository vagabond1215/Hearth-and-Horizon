import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectGeneratorConfig, DEFAULT_GENERATOR_CONFIG } from '../js/text/ui/developerGeneratorWorkspace.js';
test('pinned configuration is reproducible but not a generation result',()=>{
 const a=inspectGeneratorConfig(), b=inspectGeneratorConfig();
 assert.deepEqual(a,b);
 assert.deepEqual(a.errors,[]);
 assert.equal(a.request.instanceId,'brasshaven');
 assert.equal(a.request.canonical,false);
 assert.equal(a.adapterAvailable,false);
 assert.equal(a.suitability.eligible,false);
 assert.equal(Object.keys(a.domainSeeds).length,7);
});
test('invalid seeds and scale mismatch block requests',()=>{
 for(const seed of ['','-1','1.5','4294967296','abc']) assert.equal(inspectGeneratorConfig({...DEFAULT_GENERATOR_CONFIG,seed}).request,null);
 assert.equal(inspectGeneratorConfig({...DEFAULT_GENERATOR_CONFIG,generator:'village'}).request,null);
 assert.equal(inspectGeneratorConfig({...DEFAULT_GENERATOR_CONFIG,seed:'1'}).request.instanceId,null);
});
