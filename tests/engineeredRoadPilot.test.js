import test from 'node:test';
import assert from 'node:assert/strict';
import {searchContinuousRoad,roundRoad,inspectCorridor,engineerRoad} from '../scripts/engineeredRoadPilot.mjs';
const terrain=(fn=()=>0)=>({width:12,height:12,cellMeters:10,cells:Array.from({length:144},(_,i)=>({elevation:fn(i%12,Math.floor(i/12)),slope:3,suitability:100,kind:'lowland'}))});
test('continuous search is deterministic on a constant slope',()=>{
 const t=terrain(x=>x*.5),a=searchContinuousRoad(t,25,33);
 assert.ok(a);assert.deepEqual(a,searchContinuousRoad(t,25,33));
 assert.ok(a.metrics.maxGrade<=8+1e-8);assert.ok(a.metrics.descent<1e-8);
});
test('circular fillet has exact radius and rejects insufficient tangent space',()=>{
 const a=roundRoad([[2,2],[6,2],[6,6]],10,12);
 assert.ok(a);assert.equal(a.arcs.length,1);
 for(const p of a.points.slice(1,-1))assert.ok(Math.abs(Math.hypot(p[0]-a.arcs[0].center[0],p[1]-a.arcs[0].center[1])*10-12)<1e-7);
 assert.equal(roundRoad([[2,2],[3,2],[3,3]],10,12),null);
 assert.ok(inspectCorridor(terrain(),a.points));
});
test('corridor detects blocked ground alongside dry centerline',()=>{
 const t=terrain();t.cells[1*12+4].flood=true;
 assert.equal(inspectCorridor(t,[[2,2],[6,2]],{widthMeters:3}),null);
});
test('flat interior straight road passes full sampled corridor',()=>{
 const a=engineerRoad(terrain(),25,33);assert.equal(a.status,'sampled-corridor-pass');
});
