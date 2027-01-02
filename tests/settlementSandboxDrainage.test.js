import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSandboxDrainage,screenSandboxRivers} from '../scripts/settlementSandboxDrainage.mjs';
const frame=(e,k=[])=>({width:3,height:3,cellMeters:10,cells:e.map((elevation,i)=>({elevation,kind:k.includes(i)?'lake':'lowland'}))});
test('strict downhill drainage conserves contributing land cells at outlets',()=>{
 const t=frame([9,8,7,8,5,4,7,4,0],[8]),a=analyzeSandboxDrainage(t);
 assert.deepEqual(a,analyzeSandboxDrainage(t));
 assert.equal(a.accumulation[8],8);assert.ok(a.outlet.every(i=>i===8));
 assert.ok(a.downstream.every((j,i)=>j===null||t.cells[j].elevation<t.cells[i].elevation));
 assert.equal(a.terminals[8],'water');
});
test('interior sinks and flat boundary drainage remain unresolved',()=>{
 const a=analyzeSandboxDrainage(frame([9,9,9,9,0,9,9,9,9]));
 assert.equal(a.terminals[4],'interior-sink');assert.equal(a.accumulation[4],9);
 const b=analyzeSandboxDrainage(frame(Array(9).fill(1)));
 assert.equal(b.diagnostics.interiorSinks,1);assert.equal(b.diagnostics.boundaryTerminals,8);
 assert.equal(b.accumulation.reduce((x,y)=>x+y,0),9);
});

test('metric catchment threshold resolves to physical cell area',()=>{
 const a=frame([9,8,7,8,5,4,7,4,0],[8]),b={...a,cellMeters:20};
 const da=analyzeSandboxDrainage(a),db=analyzeSandboxDrainage(b);
 assert.equal(da.catchmentAreaM2[8],800);assert.equal(db.catchmentAreaM2[8],3200);
 assert.equal(screenSandboxRivers(a,da,{minimumCatchmentAreaM2:400}).minimumCatchmentCells,4);
 assert.equal(screenSandboxRivers(b,db,{minimumCatchmentAreaM2:400}).minimumCatchmentCells,2);
 assert.throws(()=>screenSandboxRivers(a,da,{minimumCatchmentAreaM2:400,minimumCatchmentCells:4}),/Ambiguous/);
});
