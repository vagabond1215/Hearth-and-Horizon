import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectAlignment,auditTurns,simplifyAlignment} from '../scripts/roadAlignmentPilot.mjs';
import {compareInfrastructure,demonstrationAlternatives} from '../scripts/infrastructureEconomicsPilot.mjs';
const terrain=(fn)=>({width:3,height:3,cellMeters:10,cells:Array.from({length:9},(_,i)=>({elevation:fn(i%3,Math.floor(i/3)),slope:3,suitability:100,kind:'lowland'}))});
test('constant signed grade and safe simplification',()=>{
 const t=terrain(x=>x*.5),m=inspectAlignment(t,[[0,0],[1,0],[2,0]]);
 assert.ok(Math.abs(m.meanGrade-5)<1e-8);assert.ok(m.gradeDeviation<1e-6);
 assert.equal(inspectAlignment(t,[[0,0],[2,0]],{maxGrade:4}),null);
 assert.equal(simplifyAlignment(t,[[0,0],[1,0],[2,0]]).points.length,2);
});
test('bilinear diagonal can violate grade even with equal endpoints',()=>{
 const t=terrain((x,y)=>x+y===1?2:0);
 assert.equal(inspectAlignment(t,[[0,0],[1,1]]),null);
});
test('turn spacing and blocked terrain',()=>{
 assert.equal(auditTurns([[0,0],[1,0],[1,1]],10,12).feasible,false);
 const t=terrain(()=>0);t.cells[1].flood=true;
 assert.equal(inspectAlignment(t,[[0,0],[2,0]]),null);
});
test('capital, capacity and technology independently constrain alternatives',()=>{
 const select=(demand,budget,technologies)=>compareInfrastructure({demand,budget,technologies,years:5,alternatives:demonstrationAlternatives});
 assert.equal(select(60,500,[])[0].id,'manual-pack');
 assert.equal(select(700,4000,['winch','guideway'])[0].id,'inclined-winch');
 assert.equal(select(700,4000,[]).some(a=>a.feasible),false);
});
