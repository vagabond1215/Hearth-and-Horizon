import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxPreset,buildSandboxInput,generateConfiguredSandbox} from '../js/text/ui/developerSettlementConfig.js';
const request={contractVersion:1,generator:'village',profileId:'village-agricultural',profileRevision:1,seed:12,instanceId:null,canonical:false,legalEdge:false};
test('editable preset resolves stable density and isolated input',()=>{
 const c=createSandboxPreset(request.profileId);c.densityTier='high';c.population=2;c.width=8;c.height=8;c.reliefMeters=0;c.shares={residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0};
 const before=structuredClone(c),input=buildSandboxInput(request,c);
 assert.equal(input.landPolicy.densityPeoplePerKm2,10000);
 const a=generateConfiguredSandbox(request,c);
 assert.equal(a.status,'population-target-met');assert.equal(a.canonical,false);assert.deepEqual(a,generateConfiguredSandbox(request,c));assert.deepEqual(c,before);
 assert.equal(createSandboxPreset(request.profileId).densityTier,'low');
 assert.throws(()=>buildSandboxInput({...request,instanceId:'brasshaven'},c),/Independent/);
});
