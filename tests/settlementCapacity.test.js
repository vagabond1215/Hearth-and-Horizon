import test from 'node:test';
import assert from 'node:assert/strict';
import {assessSettlementCapacity} from '../scripts/settlementCapacity.mjs';
test('capacity excludes roads, reserved cells and flood terrain without expanding footprint',()=>{
 const layout={canonical:false,terrain:{cellMeters:100,cells:Array.from({length:6},(_,i)=>({kind:'lowland',suitability:90,slope:0,flood:i===5}))},masks:{reserved:[4]},roadEdges:[{a:0,b:1}],districts:[{id:'village',cells:[0,1,2,3,4,5]}]};
 const input={layout,population:100,densityPeoplePerKm2:2000,residentialShare:.5};
 const a=assessSettlementCapacity(input);
 assert.deepEqual(a.districts[0].eligibleCells,[2,3]);assert.equal(a.estimatedCapacity,20);assert.equal(a.unmetPopulation,80);assert.equal(a.canonical,false);
 assert.deepEqual(a,assessSettlementCapacity(input));
 assert.throws(()=>assessSettlementCapacity({...input,residentialShare:2}));
});
