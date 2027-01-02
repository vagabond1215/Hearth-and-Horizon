import test from 'node:test';
import assert from 'node:assert/strict';
import {assessSettlementCapacity} from '../scripts/settlementCapacity.mjs';
import {allocateSettlementLand} from '../scripts/settlementLandAllocation.mjs';
test('land allocation preserves reservations and reports infeasible industrial quota',()=>{
 const layout={canonical:false,terrain:{width:4,height:2,cellMeters:100,cells:Array.from({length:8},(_,i)=>({x:i%4,y:Math.floor(i/4),kind:'lowland',suitability:90,slope:0,moisture:40,flood:i===7}))},masks:{reserved:[6]},roadEdges:[],districts:[{id:'town',cells:[0,1,2,3,4,5,6,7]}]};
 const input={layout,population:100,densityPeoplePerKm2:5000,shares:{residential:.5,commercial:0,industrial:.5,agricultural:0,civic:0,open:0}};
 const a=allocateSettlementLand(input);
 assert.equal(a.assignments.length,6);assert.equal(a.realized.residential,3);assert.equal(a.unmet.industrial,3);assert.equal(a.estimatedCapacity,150);assert.equal(a.assignments.filter(v=>v.use==='unallocated').length,3);assert.deepEqual(a,allocateSettlementLand(input));
});

test('owned shared reservations remain unavailable for development',()=>{
 const layout={canonical:false,terrain:{width:3,height:1,cellMeters:100,cells:Array.from({length:3},(_,x)=>({x,y:0,kind:'lowland',suitability:90,slope:0,moisture:40,flood:false}))},masks:{reserved:[]},allReservedCells:[1],roadEdges:[],districts:[{id:'town',cells:[0,1,2]}]};
 const result=allocateSettlementLand({layout,population:200,densityPeoplePerKm2:5000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}});
 assert.deepEqual(result.assignments.map(v=>v.cell),[0,2]);assert.equal(result.estimatedCapacity,100);assert.equal(result.unmetPopulation,100);
});

test('normalized moisture supports agricultural allocation explicitly',()=>{
 const layout={canonical:false,terrain:{width:1,height:1,cellMeters:100,cells:[{x:0,y:0,kind:'lowland',suitability:90,slope:0,moisture:.4,flood:false}]},masks:{reserved:[]},roadEdges:[],districts:[{id:'farm',cells:[0]}]};
 const result=allocateSettlementLand({layout,population:0,densityPeoplePerKm2:1000,moistureUnit:'fraction',shares:{residential:0,commercial:0,industrial:0,agricultural:1,civic:0,open:0}});
 assert.equal(result.realized.agricultural,1);
});

test('unknown population is distinct from zero in capacity and allocation',()=>{
 const layout={canonical:false,terrain:{width:1,height:1,cellMeters:100,cells:[{x:0,y:0,kind:'lowland',suitability:90,slope:0,moisture:40,flood:false}]},masks:{reserved:[]},roadEdges:[],districts:[{id:'town',cells:[0]}]};
 const input={layout,densityPeoplePerKm2:5000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}};
 const unknown=allocateSettlementLand({...input,population:null});
 const zero=allocateSettlementLand({...input,population:0});
 assert.equal(unknown.estimatedCapacity,50);
 assert.equal(unknown.unmetPopulation,null);
 assert.deepEqual(unknown,{...zero,unmetPopulation:null});
 const capacity=assessSettlementCapacity({...input,population:null,residentialShare:1});
 assert.equal(capacity.requestedPopulation,null);
 assert.equal(capacity.unmetPopulation,null);
 assert.equal(capacity.status,'population-target-not-evaluated');
 assert.equal(assessSettlementCapacity({...input,population:0,residentialShare:1}).status,'target-within-estimated-capacity');
 assert.throws(()=>allocateSettlementLand(input),/Invalid capacity inputs/);
});
