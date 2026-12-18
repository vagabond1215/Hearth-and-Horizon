import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectCorridor} from '../scripts/engineeredRoadPilot.mjs';
import {shortcutDefaults,metricPoint,buildRoadNetwork,projectRoadNetwork,corridorOverlap,assessShortcut} from '../scripts/settlementRoadNetwork.mjs';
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

test('physical overlap merges split, reversed corridors and respects widths and levels',()=>{
 const candidate=road('chord',[[0,2.2],[20,2.2]]);
 const base=road('base',[[20,0],[14,0],[7,0],[0,0]]);
 const freight=buildRoadNetwork([{...base,roadClass:'freight'}]);
 assert.deepEqual(corridorOverlap(freight,candidate),{longestMeters:20,routeIds:['base'],redundant:true});
 assert.equal(corridorOverlap(buildRoadNetwork([base]),candidate).redundant,false);
 assert.equal(corridorOverlap(freight,{...candidate,level:'deck'}).redundant,false);
 assert.equal(corridorOverlap(freight,road('partial',[[-20,1],[5,1]])).longestMeters,5);
});

test('junction crossings and brief parallel approaches do not count as sustained overlap',()=>{
 const graph=buildRoadNetwork([road('base',[[0,0],[50,0]])]);
 for(const pts of [[[25,0],[25,30]],[[25,-20],[25,20]],[[0,0],[6,1],[6,20]]]){
  assert.equal(corridorOverlap(graph,road('link',pts)).redundant,false);
 }
 const separate=buildRoadNetwork([road('a',[[0,0],[6,0]]),road('b',[[8,0],[14,0]])]);
 assert.equal(corridorOverlap(separate,road('c',[[0,1],[14,1]])).longestMeters,6);
});

test('shortest existing path sets both inclusive savings thresholds',()=>{
 const graph=buildRoadNetwork([
  road('long',[[0,0],[0,40],[40,40],[40,0]]),
  road('short',[[0,0],[20,15],[40,0]])
 ]);
 const chord=road('chord',[[0,0],[40,0]]);
 assert.throws(()=>assessShortcut(graph,chord,{minSavingsFraction:15}),/Invalid savings/);
 assert.throws(()=>assessShortcut(graph,chord,{maxParallelDegrees:90}),/Invalid corridor/);
 const result=assessShortcut(graph,chord,{minSavingsFraction:0.2});
 assert.equal(result.existingMeters,50);
 assert.equal(result.savingsMeters,10);
 assert.equal(result.savingsFraction,0.2);
 assert.equal(result.reason,null);
 assert.equal(assessShortcut(graph,chord,{minSavingsMeters:11}).reason,'insufficient-savings');
 assert.equal(assessShortcut(graph,chord,{minSavingsFraction:0.21}).reason,'insufficient-savings');
});

test('negligible savings fail independently of corridor overlap',()=>{
 const graph=buildRoadNetwork([road('base',[[0,0],[5,2],[10,0]])]);
 const result=assessShortcut(graph,road('chord',[[0,0],[10,0]]));
 assert.equal(result.overlap.redundant,false);
 assert.ok(result.savingsMeters>0&&result.savingsMeters<1);
 assert.equal(result.reason,'insufficient-savings');
});

test('disconnected endpoints have no finite baseline and cannot qualify as shortcuts',()=>{
 const graph=buildRoadNetwork([road('a',[[0,0],[0,10]]),road('b',[[20,0],[20,10]])]);
 const result=assessShortcut(graph,road('chord',[[0,0],[20,0]]));
 assert.equal(result.reason,'disconnected-endpoints');
 assert.equal(result.existingMeters,null);
 assert.equal(result.savingsMeters,null);
 assert.equal(result.savingsFraction,null);
});

function shortcutFixture(){
 return {
  terrain:{width:10,height:10,cellMeters:10,cells:Array.from({length:100},()=>({kind:'upland',suitability:80,slope:0,elevation:0}))},
  routes:[road('base',[[2,2],[2,3],[2,8],[7,8],[7,3],[7,2]])],
  districts:[{id:'d',cells:Array.from({length:100},(_,i)=>i)}],masks:{reserved:[]}
 };
}

test('a later shortcut is evaluated against previously accepted streets',()=>{
 const spatial=shortcutFixture();
 const chord=y=>({...road('link'+y,[[2,y],[7,y]]),districtId:'d'});
 const result=projectRoadNetwork(spatial,[chord(3),chord(2)],{minSavingsMeters:25});
 assert.equal(result.accepted.length,1);
 assert.equal(result.rejected[0].existingMeters,70);
 assert.equal(result.rejected[0].reason,'insufficient-savings');
 assert.equal(projectRoadNetwork(spatial,[chord(2)]).accepted.length,1);
});

test('excessive sampled grade rejects an otherwise eligible district chord',()=>{
 const spatial=shortcutFixture(),t=spatial.terrain;
 const chord={...road('link',[[2,2],[7,2]]),districtId:'d'};
 const inspect=()=>inspectCorridor(t,chord.points,{maxGrade:20,widthMeters:2,stepMeters:1});
 assert.equal(inspect().maxGrade,0);
 assert.equal(projectRoadNetwork(spatial,[chord]).accepted.length,1);
 // 3 m rise per 10 m run. Keep cell slope flags unchanged to isolate inspection.
 t.cells.forEach((cell,i)=>{cell.elevation=3*(i%t.width);});
 assert.equal(inspect(),null);
 assert.deepEqual(projectRoadNetwork(spatial,[chord]).rejected,[{id:'link',reason:'corridor-or-district-screen'}]);
});

test('sustained shallow strip overlap includes the angular limit in either direction',()=>{
 const graph=buildRoadNetwork([road('base',[[0,0],[40,0]])]);
 const limit=shortcutDefaults.maxParallelDegrees;
 for(const angle of [limit-0.01,limit,limit+0.01]){
  const dy=6*Math.tan(angle*Math.PI/180);
  const pts=[[14,-dy],[26,dy]];
  for(const path of [pts,pts.slice().reverse()]){
   const result=corridorOverlap(graph,road('link',path));
   assert.equal(result.redundant,angle<=limit);
   if(angle<=limit)assert.ok(result.longestMeters>=12);
  }
 }
});

test('continuous overlap accumulates across splits on both polylines',()=>{
 const graph=buildRoadNetwork([road('base',[[0,0],[4,0],[8,0],[12,0]])]);
 const result=corridorOverlap(graph,road('link',[[0,1],[6,1],[12,1]]));
 assert.deepEqual(result,{longestMeters:12,routeIds:['base'],redundant:true});
});

test('short junction contact permits a useful departure without granting movement',()=>{
 const spatial=shortcutFixture();
 const chord={...road('link',[[2,2],[2.1,2.6],[7,2]]),districtId:'d'};
 const network=projectRoadNetwork(spatial,[chord]);
 assert.equal(network.accepted.length,1);
 const {longestMeters}=network.accepted[0].overlap;
 assert.ok(longestMeters>6&&longestMeters<shortcutDefaults.minOverlapMeters);
 assert.ok(network.segments.every(s=>s.legalEdge===false));
});

test('malformed and zero-length proposals leave the projection unchanged',()=>{
 const spatial=shortcutFixture(),base=projectRoadNetwork(spatial);
 const invalid=[null,[],[[2,2]],[[2,2],[2,2]],[[2,2],[2,2],[7,2]],[[2,2],[7]],[[2,2],[NaN,2]],[[2,2],null]];
 const proposals=invalid.map((points,i)=>({...road('bad'+i,points),districtId:'d'}));
 assert.deepEqual(projectRoadNetwork(spatial,proposals),{
  ...base,rejected:proposals.map(({id})=>({id,reason:'corridor-or-district-screen'}))
 });
});
