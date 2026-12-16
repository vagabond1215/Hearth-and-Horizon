import test from 'node:test';
import assert from 'node:assert/strict';
import {practicalRoad,practicalBrasshaven,roadClasses} from '../scripts/practicalRoadPilot.mjs';
import {generateBrasshavenCoastalPilot} from '../scripts/brasshavenCoastalPilot.mjs';
const terrain=()=>({width:12,height:12,cellMeters:10,cells:Array.from({length:144},(_,i)=>({elevation:(i%12)*.5,slope:3,suitability:100,kind:'lowland'}))});
test('practical road retains a hard grade limit and accepts gentle diagonal terrain',()=>{
 const t=terrain(),a=practicalRoad(t,25,81,'freight');
 assert.equal(a.status,'development-candidate');
 assert.ok(a.metrics.maxGrade<=roadClasses.freight.maxGrade+1e-8);
 assert.ok(a.metrics.descent<1e-8);
 assert.deepEqual(a,practicalRoad(t,25,81,'freight'));
});
test('practical road does not silently cross a water barrier',()=>{
 const t=terrain();for(let y=0;y<t.height;y++)t.cells[y*t.width+5].kind='river';
 assert.equal(practicalRoad(t,25,33).status,'construction-or-relocation-needed');
});
test('reference candidates preserve route identities and report unresolved approaches',()=>{
 const c=generateBrasshavenCoastalPilot(),roads=practicalBrasshaven(c);
 assert.equal(roads.length,5);
 assert.deepEqual(roads.map(({from,to})=>({from,to})),c.routes.map(({from,to})=>({from,to})));
 assert.equal(roads.filter(r=>r.status==='development-candidate').length,4);
 for(const r of roads.filter(r=>r.metrics))assert.ok(r.metrics.maxGrade<=roadClasses[r.roadClass].maxGrade+1e-8);
});
