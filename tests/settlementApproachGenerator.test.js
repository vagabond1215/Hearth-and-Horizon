import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSettlementApproach} from '../scripts/settlementApproachGenerator.mjs';
test('generic inland assembly needs neither waterfront nor regional connections',()=>{
 const terrain={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),elevation:10,slope:0,suitability:90,moisture:30,flood:false,kind:'lowland'}))};
 const context={revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:4,height:4,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null};
 const config={revision:1,anchors:[{id:'farm',kind:'outdoor',target:[1,1]}],connections:[],regionalApproaches:[],waterfronts:[]};
 const input={terrain,seed:12,context,config},a=generateSettlementApproach(input);
 assert.deepEqual(a,generateSettlementApproach(input));assert.equal(a.canonical,false);assert.deepEqual(a.waterfronts,[]);
 config.waterfronts.push({id:'shore',from:'farm',kind:'coastal'});
 assert.equal(generateSettlementApproach(input).waterfronts[0].status,'no-coastal-bank-candidate');
 delete terrain.cells[0].elevation;assert.throws(()=>generateSettlementApproach(input),/Unknown or invalid approach terrain/);
});
