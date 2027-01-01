import test from 'node:test';
import assert from 'node:assert/strict';
import {selectApproachAnchors,connectApproachAnchors} from '../scripts/settlementApproachCore.mjs';
test('generic anchor selection is deterministic and excludes flood and steep ground',()=>{
 const t={width:3,height:2,cellMeters:10,cells:Array.from({length:6},(_,i)=>({x:i%3,y:Math.floor(i/3),elevation:10,slope:0,suitability:90,flood:false,kind:'lowland'}))};
 t.cells[0].flood=true;t.cells[1].slope=30;
 const specs=[{id:'farm',kind:'outdoor',target:[0,0]},{id:'mill',kind:'outdoor',target:[0,0]}];
 const a=selectApproachAnchors(t,specs);assert.deepEqual(a,selectApproachAnchors(t,specs));assert.ok(a.every(v=>v.cell>1));assert.notEqual(a[0].cell,a[1].cell);
 assert.throws(()=>selectApproachAnchors(t,[{...specs[0],accept:()=>false}]),/No anchor/);
 assert.throws(()=>connectApproachAnchors(t,a,[{from:'farm',to:'missing',roadClass:'local'}]),/Invalid approach connection/);
});
