import test from 'node:test';
import assert from 'node:assert/strict';
import {screenCoastalRoadhead} from '../scripts/settlementCoastalScreen.mjs';
test('coastal roadhead on dry shore remains an unresolved landing',()=>{
 const t={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),kind:i%4===0?'sea':'lowland',elevation:10,slope:0,suitability:i%4===0?0:90,flood:false}))};
 const a=screenCoastalRoadhead(t,5);
 assert.equal(a.status,'coastal-roadhead-candidate-landing-unresolved');assert.equal(a.bankCell,5);assert.equal(a.waterCell,4);assert.equal(a.legalEdge,false);assert.equal(a.built,false);
});
