import test from 'node:test';
import assert from 'node:assert/strict';
import {metricPoint,buildRoadNetwork,projectRoadNetwork} from '../scripts/settlementRoadNetwork.mjs';
const road=(id,points,level='ground')=>({id,points,level,roadClass:'local'});
test('metric centers and corners differ by half a cell',()=>{
 const f={originMeters:[0,0],cellMeters:10};
 assert.deepEqual(metricPoint(f,[0,0]),[5,5]);
 assert.deepEqual(metricPoint(f,[96,96],'corner'),[960,960]);
});
test('T and X junctions split without granting movement',()=>{
 const a=road('a',[[0,0],[20,0]]);
 for(const [b,degree,count] of [[road('b',[[10,0],[10,10]]),3,3],[road('b',[[10,-10],[10,10]]),4,4]]){
 const n=buildRoadNetwork([a,b]);
 assert.equal(n.segments.length,count);
 assert.ok(n.nodes.some(x=>x.incidentSegmentIds.length===degree));
 assert.ok(n.segments.every(x=>!x.legalEdge));
 assert.deepEqual(n,buildRoadNetwork([b,a]));
 }
});
test('near misses and grade-separated crossings stay separate',()=>{
 const a=road('a',[[0,0],[20,0]]);
 for(const b of [road('b',[[10,.01],[10,10]]),road('b',[[10,-10],[10,10]],'deck')]){
 const n=buildRoadNetwork([a,b]);assert.equal(n.segments.length,2);assert.equal(n.nodes.length,4);
 }
});
test('overlap is unresolved',()=>{
 assert.equal(buildRoadNetwork([road('a',[[0,0],[20,0]]),road('b',[[5,0],[15,0]])]).status,'unresolved');
});
test('reserved or foreign district proposal rejected; primary unchanged',()=>{
 const spatial={terrain:{width:3,height:3,cellMeters:10,cells:Array.from({length:9},()=>({kind:'upland',suitability:80,slope:0,elevation:0,flood:false}))},routes:[{id:'a',roadClass:'local',points:[[0,0],[2,0]]}],districts:[{id:'d',cells:[0,1,2,3,4,5,6,7,8]}],masks:{reserved:[4]},sourceCommits:[]};
 const before=JSON.stringify(spatial);
 const n=projectRoadNetwork(spatial,[{id:'b',roadClass:'local',districtId:'d',points:[[0,1],[2,1]]}]);
 assert.equal(n.rejected.length,1);assert.equal(n.segments.length,1);assert.equal(JSON.stringify(spatial),before);
 assert.deepEqual(n.sourceRoutes[0].points,[[5,5],[25,5]]);
});
