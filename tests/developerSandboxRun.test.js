import test from 'node:test';
import assert from 'node:assert/strict';
import {runSandboxCandidate} from '../js/text/ui/developerSandboxRun.js';
import {createSandboxPreset} from '../js/text/ui/developerSettlementConfig.js';
test('isolated candidate runner handles success and unsupported requests',()=>{
 const raw={generator:'village',profileId:'village-agricultural',seed:'12'},c=createSandboxPreset(raw.profileId);
 Object.assign(c,{width:8,height:8,reliefMeters:0,population:2,densityTier:'high',shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}});
 const a=runSandboxCandidate(raw,c);assert.equal(a.report.errors.length,0);assert.equal(a.result.status,'population-target-met');assert.equal(a.result.canonical,false);
 assert.deepEqual(a,runSandboxCandidate(raw,c));
 assert.equal(runSandboxCandidate({...raw,generator:'world'},c).result,null);
 assert.equal(runSandboxCandidate({generator:'city',profileId:'capital-industrial',seed:'5905836'},null).result,null);
 assert.equal(runSandboxCandidate(raw,{...c,biomeWeights:{}}).result,null);
});
