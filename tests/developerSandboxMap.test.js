import test from 'node:test';import assert from 'node:assert/strict';
import {renderSandboxMap} from '../js/text/ui/developerSandboxMap.js';
test('candidate map exposes seven actual geometry layers without mutation',()=>{
 const c={layout:{terrain:{width:2,height:1,cellMeters:10,cells:[{x:0,y:0,elevation:10,kind:'lowland'},{x:1,y:0,elevation:0,kind:'lake'}]},districts:[{cells:[0]}],roadEdges:[]},land:{assignments:[{cell:0,use:'residential'}]},parcels:{parcels:[{building:{x:1,y:1,width:5,height:5}}]}};
 const before=structuredClone(c),html=renderSandboxMap(c);assert.equal((html.match(/<svg /g)||[]).length,7);assert.match(html,/aria-label="buildings candidate map"/);assert.match(html,/width="0.5" height="0.5"/);assert.deepEqual(c,before);
});
