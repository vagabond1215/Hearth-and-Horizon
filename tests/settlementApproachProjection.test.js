import test from 'node:test';
import assert from 'node:assert/strict';
import {collectInfrastructureReservations} from '../scripts/settlementApproachProjection.mjs';
test('cardinal crossing reservations preserve original terrain cells in reverse direction',()=>{
 const terrain={width:8,height:4,cells:Array.from({length:32},(_,i)=>({x:i%8,y:Math.floor(i/8),kind:'lowland',suitability:90,slope:0,flood:false}))};
 const crossing={northCell:13,southCell:10,spanCells:[12,11],northRamp:{groundCell:15},southRamp:{groundCell:8}};
 const m={terrain,regionalApproaches:[{approach:{status:'explicit-construction-candidate',crossing}}],waterfronts:[]};
 assert.deepEqual(collectInfrastructureReservations(m),[8,9,10,11,12,13,14,15]);
 m.regionalApproaches=[];assert.deepEqual(collectInfrastructureReservations(m),[]);
});
