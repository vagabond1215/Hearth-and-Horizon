import test from 'node:test';
import assert from 'node:assert/strict';
import {projectSettlementSpatial,raster} from '../scripts/settlementSpatialProjection.mjs';
function fixture(){
 const terrain={width:7,height:5,cellMeters:10,cells:Array.from({length:35},(_,i)=>({x:i%7,y:Math.floor(i/7),elevation:20,slope:2,moisture:.4,suitability:80,kind:'lowland',flood:false}))};
 terrain.cells[9].flood=true;terrain.cells[9].suitability=0;
 terrain.cells[23].slope=35;terrain.cells[23].suitability=0;
 const route={from:'orchard',to:'mill',status:'development-candidate',legalEdge:false,points:[[1,2],[5,2]]};
 return {seed:12,context:{revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:7,height:5,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'synthetic-test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null},approach:{terrain,anchors:[{id:'orchard',cell:15},{id:'mill',cell:19}],routes:[route]},summary:{routes:[route]},canonical:{places:['orchard','mill'].map(id=>({id,width:1,height:1,start:{x:0,y:0}})),links:[],pois:[]},services:{facilities:[],shops:[],guilds:[],regionalStops:[]},config:{revision:1,districtIds:['orchard','mill'],reservedCells:[10],thresholdKinds:{},placeSpaces:{},poiThresholds:{},expansionDepth:2,minimumSuitability:45,sectorRoadBudget:3}};
}
test('generic inland settlement projects deterministically without waterfront or regional approach',()=>{
 const input=fixture(),before=JSON.stringify(input),m=projectSettlementSpatial(input);
 assert.deepEqual(m,projectSettlementSpatial(input));assert.equal(JSON.stringify(input),before);
 assert.equal(m.canonical,false);assert.equal(m.grid.length,2);assert.equal(m.portals.length,1);
 assert.ok(m.roadEdges.every(e=>e.legalEdge===false));assert.ok(m.routes.every(e=>e.legalEdge===false));
 assert.ok(m.districts.every(d=>d.cells.every(i=>![9,10,23].includes(i))));
 assert.ok(m.masks.reserved.includes(10));assert.ok(m.masks.excluded.includes(9));assert.ok(m.masks.excluded.includes(23));
});
test('unknown terrain and unsafe or out-of-frame routes fail closed',()=>{
 const input=fixture();delete input.approach.terrain.cells[0].elevation;
 assert.throws(()=>projectSettlementSpatial(input),/Unknown or invalid terrain/);
 const other=fixture();other.approach.terrain.cells[17].flood=true;
 assert.throws(()=>projectSettlementSpatial(other),/Unsafe raster/);
 assert.throws(()=>raster(other.approach.terrain,[[7,0]]),/outside terrain/);
});
test('single district can project from a dry anchor without a road',()=>{
 const input=fixture();input.config.districtIds=['orchard'];input.approach.anchors.splice(1);input.approach.routes=[];input.summary.routes=[];input.canonical.places.splice(1);
 const m=projectSettlementSpatial(input);assert.equal(m.districts.length,1);assert.equal(m.grid[0].cell,15);assert.equal(m.roadEdges.length,0);
});

test('context and reserved road overlap are explicit',()=>{
 const input=fixture();input.config.reservedCells.push(17);assert.throws(()=>projectSettlementSpatial(input),/Unauthorized reserved road overlap/);
 input.config.sharedReservedRoadCells=[17];assert.deepEqual(projectSettlementSpatial(input).spatialContext,input.context);
 input.context.terrainSource.mode='regional-inherited';assert.throws(()=>projectSettlementSpatial(input),/Missing regional context/);
 input.context.region={id:'test-region'};assert.equal(projectSettlementSpatial(input).spatialContext.region.id,'test-region');
 input.context.frame.cellMeters=20;assert.throws(()=>projectSettlementSpatial(input),/Invalid spatial metric frame/);
});
