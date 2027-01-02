import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDeveloperSettlement,generateSeededDeveloperSettlement} from '../js/text/ui/developerSettlementAdapter.js';
test('sandbox adapter rejects pinned and unsupported requests',()=>{
 assert.throws(()=>generateDeveloperSettlement({contractVersion:1,generator:'world',canonical:false,legalEdge:false},{}),/Unsupported/);
 assert.throws(()=>generateDeveloperSettlement({contractVersion:1,generator:'city',profileId:'capital-industrial',profileRevision:1,seed:5905836,instanceId:'brasshaven',canonical:false,legalEdge:false},{}),/Unsupported/);
});

test('sandbox adapter generates deterministic isolated settlement candidates',()=>{
 const terrain={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),elevation:10,slope:0,suitability:90,moisture:.3,flood:false,kind:'lowland'}))};
 const context={revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:4,height:4,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null};
 const config={revision:1,anchors:[{id:'farm',kind:'outdoor',target:[1,1]}],connections:[],regionalApproaches:[],waterfronts:[]};

 const projection={revision:1,districtIds:['farm'],expansionDepth:1,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[0],thresholdKinds:{},placeSpaces:{},poiThresholds:{}};



 const request={contractVersion:1,generator:'village',profileId:'village-agricultural',profileRevision:1,seed:12,instanceId:null,canonical:false,legalEdge:false};
 const input={terrain,context,approachConfig:config,projectionConfig:projection,maximumExpansionDepth:3,maximumFootprintCells:16,landPolicy:{population:4,densityPeoplePerKm2:10000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}}};
 const before=structuredClone(input),result=generateDeveloperSettlement(request,input);
 assert.equal(result.status,'population-target-met');assert.equal(result.canonical,false);assert.equal(result.legalEdge,false);
 assert.deepEqual(result,generateDeveloperSettlement(request,input));assert.deepEqual(input,before);
});

test('seeded sandbox builds terrain and preserves provenance',()=>{
 const request={contractVersion:1,generator:'village',profileId:'village-agricultural',profileRevision:1,seed:12,instanceId:null,canonical:false,legalEdge:false};
 const input={terrainConfig:{width:8,height:8,cellMeters:10,baseElevationMeters:20,reliefMeters:0,moisture:.4},approachConfig:{revision:1,anchors:[{id:'farm',kind:'outdoor',target:[3,3]}],connections:[],regionalApproaches:[],waterfronts:[]},projectionConfig:{revision:1,districtIds:['farm'],expansionDepth:2,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[],thresholdKinds:{},placeSpaces:{},poiThresholds:{}},maximumFootprintCells:64,landPolicy:{population:1,densityPeoplePerKm2:10000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}}};
 const result=generateSeededDeveloperSettlement(request,input);
 assert.equal(result.status,'population-target-met');assert.equal(result.candidate.layout.terrain.seed,result.terrainProvenance.seed);
 assert.equal(result.terrainProvenance.context.localSeed,12);assert.deepEqual(result,generateSeededDeveloperSettlement(request,input));
 assert.notEqual(result.terrainProvenance.seed,generateSeededDeveloperSettlement({...request,seed:13},input).terrainProvenance.seed);
 assert.throws(()=>generateSeededDeveloperSettlement(request,{...input,terrainConfig:{...input.terrainConfig,seed:1}}),/Ambiguous/);
});
