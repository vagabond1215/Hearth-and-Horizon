import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSettlementApproach} from '../scripts/settlementApproachGenerator.mjs';
import {generateSettlementDetail} from '../scripts/settlementDetailGenerator.mjs';
import {projectGeneratedSettlement} from '../scripts/settlementApproachProjection.mjs';
test('generic inland assembly needs neither waterfront nor regional connections',()=>{
 const terrain={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),elevation:10,slope:0,suitability:90,moisture:30,flood:false,kind:'lowland'}))};
 const context={revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:4,height:4,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null};
 const config={revision:1,anchors:[{id:'farm',kind:'outdoor',target:[1,1]}],connections:[],regionalApproaches:[],waterfronts:[]};
 const input={terrain,seed:12,context,config},a=generateSettlementApproach(input);
 assert.deepEqual(a,generateSettlementApproach(input));assert.equal(a.canonical,false);assert.deepEqual(a.waterfronts,[]);
 const projection={revision:1,districtIds:['farm'],expansionDepth:1,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[0],thresholdKinds:{},placeSpaces:{},poiThresholds:{}};
 const canonical={places:[{id:'farm',width:1,height:1,start:{x:0,y:0}}],links:[],pois:[],sourceCommit:'fixture'};
 const services={facilities:[],shops:[],guilds:[],regionalStops:[],sourceCommit:'fixture'};
 const p=projectGeneratedSettlement({approach:a,canonical,services,config:projection});
 assert.equal(p.canonical,false);assert.equal(p.districts.length,1);assert.equal(p.grid.length,1);assert.deepEqual(p.masks.reserved,[0]);assert.ok(!p.districts[0].cells.includes(0));
 assert.deepEqual(p,projectGeneratedSettlement({approach:a,canonical,services,config:projection}));
 const detailInput={approach:a,canonical,services,config:projection,maximumExpansionDepth:3,maximumFootprintCells:16,landPolicy:{population:4,densityPeoplePerKm2:10000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}}};
 const detail=generateSettlementDetail(detailInput);
 assert.equal(detail.status,'population-target-met');
 assert.ok(detail.candidate.land.estimatedCapacity>=4);
 assert.ok(detail.candidate.land.assignments.every(v=>v.cell!==0&&v.use==='residential'));
 assert.deepEqual(detail,generateSettlementDetail(detailInput));
 const physical=generateSettlementDetail({...detailInput,parcelPolicy:{minimumPlotMeters:5,maximumCoverage:.5,minimumSetbackMeters:1,maximumFloors:2,floorAreaPerPerson:20}});
 assert.equal(physical.status,'population-target-met');
 assert.ok(physical.candidate.parcels.parcels.length>0);
 assert.ok(physical.candidate.parcels.parcels.every(v=>v.cell!==0&&v.legalEdge===false));
 assert.equal(generateSettlementDetail({...detailInput,parcelPolicy:{minimumPlotMeters:5,maximumCoverage:.5,minimumSetbackMeters:1,maximumFloors:2,floorAreaPerPerson:20,requireStreetFrontage:true}}).candidate.parcels.estimatedOccupancy,0);
 const limited=generateSettlementDetail({...detailInput,maximumFootprintCells:1});
 assert.equal(limited.status,'initial-footprint-exceeds-limit');assert.equal(limited.candidate,null);
 config.waterfronts.push({id:'shore',from:'farm',kind:'coastal'});
 assert.equal(generateSettlementApproach(input).waterfronts[0].status,'no-coastal-bank-candidate');
 delete terrain.cells[0].elevation;assert.throws(()=>generateSettlementApproach(input),/Unknown or invalid approach terrain/);
});

test('contrasting agricultural and compact profiles produce distinct physical development',()=>{
 const terrain={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),elevation:10,slope:0,suitability:90,moisture:30,flood:false,kind:'lowland'}))};
 const context={revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:4,height:4,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null};
 const config={revision:1,anchors:[{id:'farm',kind:'outdoor',target:[1,1]}],connections:[],regionalApproaches:[],waterfronts:[]};
 const input={terrain,seed:12,context,config},a=generateSettlementApproach(input);
 assert.deepEqual(a,generateSettlementApproach(input));assert.equal(a.canonical,false);assert.deepEqual(a.waterfronts,[]);
 const projection={revision:1,districtIds:['farm'],expansionDepth:1,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[0],thresholdKinds:{},placeSpaces:{},poiThresholds:{}};
 const canonical={places:[{id:'farm',width:1,height:1,start:{x:0,y:0}}],links:[],pois:[],sourceCommit:'fixture'};
 const services={facilities:[],shops:[],guilds:[],regionalStops:[],sourceCommit:'fixture'};

 const common={approach:a,canonical,services,config:{...projection,expansionDepth:3},maximumFootprintCells:16};
 const agriculture={plotsPerSide:1,coverage:0,setbackMeters:0,floors:1,requireStreetFrontage:false};
 const sparse={...common,landPolicy:{population:0,densityPeoplePerKm2:1000,shares:{residential:.4,commercial:0,industrial:0,agricultural:.6,civic:0,open:0}},parcelPolicy:{minimumPlotMeters:5,maximumCoverage:.25,minimumSetbackMeters:1,maximumFloors:1,floorAreaPerPerson:40},nonresidentialPolicies:{agricultural:agriculture}};
 const dense={...common,landPolicy:{population:0,densityPeoplePerKm2:20000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}},parcelPolicy:{minimumPlotMeters:5,maximumCoverage:.64,minimumSetbackMeters:1,maximumFloors:3,floorAreaPerPerson:20},nonresidentialPolicies:{agricultural:agriculture}};
 const rural=generateSettlementDetail(sparse),urban=generateSettlementDetail(dense);
 assert.ok(rural.candidate.nonresidential.metrics.agricultural.plotAreaM2>0);
 assert.equal(urban.candidate.nonresidential.metrics.agricultural.plotAreaM2,0);
 assert.ok(urban.candidate.parcels.estimatedOccupancy>rural.candidate.parcels.estimatedOccupancy);
 for(const [input,result] of [[sparse,rural],[dense,urban]]){
  assert.deepEqual(result,generateSettlementDetail(input));
  assert.equal(result.canonical,false);assert.equal(result.legalEdge,false);
  const cells=result.candidate.land.assignments.map(v=>v.cell);
  assert.equal(new Set(cells).size,cells.length);assert.ok(!cells.includes(0));
 }
});

test('contrasting terrain constrains integrated development without forced population',()=>{
 for(const environment of ['plain','floodplain','mountain','coast','lake']){
 const terrain={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),elevation:10,slope:0,suitability:90,moisture:30,flood:false,kind:'lowland'}))};
 const context={revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:4,height:4,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null};
 const config={revision:1,anchors:[{id:'farm',kind:'outdoor',target:[1,1]}],connections:[],regionalApproaches:[],waterfronts:[]};

 if(environment!=='plain')for(const c of terrain.cells.filter(c=>c.x>=2)){
  if(environment==='floodplain')c.flood=true;
  if(environment==='mountain')c.slope=35;
  if(environment==='coast'){c.kind='sea';c.suitability=0;}
  if(environment==='lake')c.kind='lake'; // deliberately positive suitability: water classification must prevail
 }
 const input={terrain,seed:12,context,config},a=generateSettlementApproach(input);
 assert.deepEqual(a,generateSettlementApproach(input));assert.equal(a.canonical,false);assert.deepEqual(a.waterfronts,[]);
 const projection={revision:1,districtIds:['farm'],expansionDepth:1,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[0],thresholdKinds:{},placeSpaces:{},poiThresholds:{}};
 const canonical={places:[{id:'farm',width:1,height:1,start:{x:0,y:0}}],links:[],pois:[],sourceCommit:'fixture'};
 const services={facilities:[],shops:[],guilds:[],regionalStops:[],sourceCommit:'fixture'};

 const request={approach:a,canonical,services,config:{...projection,expansionDepth:3},maximumFootprintCells:16,landPolicy:{population:1000,densityPeoplePerKm2:10000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}},parcelPolicy:{minimumPlotMeters:5,maximumCoverage:.5,minimumSetbackMeters:1,maximumFloors:2,floorAreaPerPerson:20}};
 const result=generateSettlementDetail(request);
 assert.ok(result.candidate);assert.ok(result.candidate.unmetPopulation>0);assert.notEqual(result.status,'population-target-met');
 assert.ok(result.candidate.land.assignments.length>0);
 assert.ok(result.candidate.land.assignments.every(v=>v.cell!==0&&(environment==='plain'||terrain.cells[v.cell].x<2)));
 assert.ok(result.candidate.parcels.parcels.every(v=>environment==='plain'||terrain.cells[v.cell].x<2));
 assert.deepEqual(result,generateSettlementDetail(request));
 }
});
