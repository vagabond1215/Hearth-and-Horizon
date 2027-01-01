import test from 'node:test';
import assert from 'node:assert/strict';
import {bankColumns,landing,crossingCandidates,transposeCrossingFrame,orientedCrossingCandidates} from '../scripts/settlementInfrastructureScreen.mjs';
test('inland and unknown hydrology do not fabricate waterfront or crossing access',()=>{
 const t={width:20,height:20,cellMeters:10,cells:Array.from({length:400},(_,i)=>({x:i%20,y:Math.floor(i/20),kind:'lowland',elevation:10,slope:0,suitability:90,flood:false}))};
 assert.equal(landing(t,bankColumns(t),42).status,'no-waterway-candidate');
 assert.deepEqual(crossingCandidates(t,bankColumns(t),42,342),[]);
 for(let x=0;x<20;x++){const c=t.cells[200+x];c.kind='river';c.suitability=0;}
 t.river=[];
 assert.equal(landing(t,bankColumns(t),42).status,'hydrology-unresolved');
 assert.deepEqual(crossingCandidates(t,bankColumns(t),42,342),[]);
});

test('east-west crossings map back to original rectangular terrain and reverse endpoints',()=>{
 const t={width:24,height:12,cellMeters:10,cells:Array.from({length:288},(_,i)=>({x:i%24,y:Math.floor(i/24),kind:i%24===12?'river':'lowland',elevation:10,slope:0,suitability:i%24===12?0:90,flood:false}))};
 t.river=t.cells.flatMap((c,i)=>c.kind==='river'?[{cell:i,head:8}]:[]);
 const frame=transposeCrossingFrame(t);
 assert.equal(frame.terrain.width,12);assert.equal(frame.terrain.height,24);
 for(let i=0;i<t.cells.length;i++)assert.equal(frame.toOriginal(frame.toTransposed(i)),i);
 const a=orientedCrossingCandidates(t,6*24+3,6*24+21,{orientation:'east-west',edgeMargin:2,columnStep:2});
 assert.ok(a.length);assert.ok(a.some(c=>c.screened));assert.ok(a.every(c=>c.northCell%24<12&&c.southCell%24>12&&c.legalEdge===false));
 const b=orientedCrossingCandidates(t,6*24+21,6*24+3,{orientation:'east-west',edgeMargin:2,columnStep:2});
 assert.ok(b.every(c=>c.northCell%24>12&&c.southCell%24<12));
});
