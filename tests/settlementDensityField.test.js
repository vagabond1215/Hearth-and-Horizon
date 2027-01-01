import test from 'node:test';
import assert from 'node:assert/strict';
import {assessSettlementCapacity} from '../scripts/settlementCapacity.mjs';
test('density gradients integrate local capacity and support reverse gradients',()=>{
 const layout={canonical:false,terrain:{cellMeters:100,cells:[0,1,2].map(x=>({x,y:0,kind:'lowland',suitability:90,slope:0,flood:false}))},masks:{reserved:[]},roadEdges:[],districts:[{id:'town',cells:[0,1,2]}]};
 const densityPolicy={pattern:'centralized',core:10000,fringe:1000,radiusMeters:200,falloff:1,centers:[0]};
 const input={layout,population:200,densityPeoplePerKm2:5000,residentialShare:1,densityPolicy};
 const a=assessSettlementCapacity(input);
 assert.deepEqual(a.districts[0].densityTargets.map(v=>v.densityPeoplePerKm2),[10000,5500,1000]);assert.equal(a.estimatedCapacity,165);
 const b=assessSettlementCapacity({...input,densityPolicy:{...densityPolicy,pattern:'peripheral',core:1000,fringe:10000}});
 assert.deepEqual(b.districts[0].densityTargets.map(v=>v.densityPeoplePerKm2),[1000,5500,10000]);
 assert.equal(assessSettlementCapacity({...input,densityPolicy:{...densityPolicy,districtOverrides:{town:2000}}}).estimatedCapacity,60);
});
