import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxPreset,createSandboxArchitecture,buildSandboxInput,generateConfiguredSandbox} from '../js/text/ui/developerSettlementConfig.js';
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

test('two district configuration resolves density centers after terrain screening',()=>{
 const c=createSandboxPreset(request.profileId);Object.assign(c,{width:16,height:16,reliefMeters:0,population:2,districtCount:2,densityPattern:'polycentric',densityTier:'high',fringeTier:'low',shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}});
 const input=buildSandboxInput(request,c);assert.equal(input.approachConfig.connections.length,1);
 const a=generateConfiguredSandbox(request,c);assert.equal(a.candidate.layout.districts.length,2);assert.ok(a.candidate.layout.roadEdges.length>0);assert.deepEqual(a,generateConfiguredSandbox(request,c));
 assert.throws(()=>buildSandboxInput(request,{...c,districtCount:1}),/density distribution/);
});

test('optional architecture constrains physical housing capacity',()=>{
 const c=createSandboxPreset(request.profileId);Object.assign(c,{width:8,height:8,reliefMeters:0,population:2,densityTier:'high',shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0},architecture:createSandboxArchitecture(request.profileId)});
 const before=structuredClone(c),a=generateConfiguredSandbox(request,c);
 assert.ok(a.candidate.parcels.parcels.length>0);assert.equal(a.status,'population-target-met');assert.deepEqual(c,before);
 const impossible=structuredClone(c);impossible.architecture.residential.minimumPlotMeters=100;
 const b=generateConfiguredSandbox(request,impossible);assert.equal(b.candidate.parcels.estimatedOccupancy,0);assert.equal(b.candidate.unmetPopulation,2);
 assert.throws(()=>buildSandboxInput(request,{...c,architecture:{...c.architecture,residential:{...c.architecture.residential,maximumFloors:21}}}),/Invalid sandbox architecture/);
});
