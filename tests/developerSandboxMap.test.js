import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSandboxMap,renderSandboxLayer} from '../js/text/ui/developerSandboxMap.js';

test('one layer is mounted at a time with metric geometry and no mutation',()=>{
 const c={
  layout:{terrain:{width:2,height:1,cellMeters:10,cells:[{x:0,y:0,elevation:10,kind:'lowland'},{x:1,y:0,elevation:0,kind:'lake'}]},
   districts:[{id:'core',cells:[0]}],routes:[],roadEdges:[],allReservedCells:[0]},
  land:{assignments:[{cell:0,use:'residential',density:5000}]},
  parcels:{parcels:[{plot:{x:0,y:0,width:10,height:10},building:{x:1,y:1,width:5,height:5}}]}
 };
 const before=structuredClone(c),html=renderSandboxMap(c);
 assert.equal((html.match(/<svg /g)||[]).length,1);
 assert.equal((html.match(/<option /g)||[]).length,10);
 assert.match(html,/aria-label="land-use candidate map"/);
 assert.doesNotMatch(html,/M0.1 0.1h0.5/);
 const buildings=renderSandboxLayer(c,'buildings');
 assert.match(buildings,/aria-label="buildings candidate map"/);
 assert.match(buildings,/M0\.1 0\.1h0\.5v0\.5h-0\.5Z/);
 assert.match(renderSandboxLayer(c,'buildability'),/reserved/);
 assert.match(renderSandboxLayer(c,'hydrology'),/lake/);
 assert.match(renderSandboxLayer(c,'density'),/5,000/);
 assert.deepEqual(c,before);
});
