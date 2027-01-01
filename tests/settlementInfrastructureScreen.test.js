import test from 'node:test';
import assert from 'node:assert/strict';
import {bankColumns,landing,crossingCandidates} from '../scripts/settlementInfrastructureScreen.mjs';
test('inland and unknown hydrology do not fabricate waterfront or crossing access',()=>{
 const t={width:20,height:20,cellMeters:10,cells:Array.from({length:400},(_,i)=>({x:i%20,y:Math.floor(i/20),kind:'lowland',elevation:10,slope:0,suitability:90,flood:false}))};
 assert.equal(landing(t,bankColumns(t),42).status,'no-waterway-candidate');
 assert.deepEqual(crossingCandidates(t,bankColumns(t),42,342),[]);
 for(let x=0;x<20;x++){const c=t.cells[200+x];c.kind='river';c.suitability=0;}
 t.river=[];
 assert.equal(landing(t,bankColumns(t),42).status,'hydrology-unresolved');
 assert.deepEqual(crossingCandidates(t,bankColumns(t),42,342),[]);
});
