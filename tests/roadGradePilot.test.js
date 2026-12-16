import test from 'node:test';
import assert from 'node:assert/strict';
import {routeGradeAware,auditRoads} from '../scripts/roadGradePilot.mjs';
import {generateBrasshavenCoastalPilot} from '../scripts/brasshavenCoastalPilot.mjs';

const flat=()=>({width:3,height:3,cellMeters:10,cells:Array.from({length:9},(_,i)=>({x:i%3,y:Math.floor(i/3),elevation:0,slope:0,suitability:100,kind:'lowland'}))});
test('diagonals use physical distance and cannot cut blocked corners',()=>{
 const t=flat(),r=routeGradeAware(t,0,8,8);
 assert.equal(r.diagonals,2);assert.ok(Math.abs(r.length-20*Math.SQRT2)<1e-9);
 t.cells[1].flood=true;t.cells[3].flood=true;
 assert.equal(routeGradeAware(t,0,8,8),null);
});
test('grade limit is a hard constraint in either direction',()=>{
 const t=flat();t.cells[8].elevation=3;
 assert.equal(routeGradeAware(t,0,8,8),null);
 assert.equal(routeGradeAware(t,8,0,8),null);
});
test('reference Brasshaven supports deterministic 8 percent alternatives',()=>{
 const c=generateBrasshavenCoastalPilot(),a=auditRoads(c);
 assert.deepEqual(a,auditRoads(c));
 assert.equal(a.length,5);
 for(const r of a){const candidate=r.alternatives.find(x=>x.limit===8).route;assert.ok(candidate);assert.ok(candidate.maxGrade<=8+1e-9);assert.ok(candidate.diagonals>0);}
 assert.equal(a[0].alternatives[0].route,null);
});
