import test from 'node:test';
import assert from 'node:assert/strict';
import {renderLocalityDirectory} from '../js/text/ui/domRenderer.js';
test('directory renders only selected scope with one pressed control and escaped labels',()=>{
 const model={nearby:[{label:'Unknown <person>',present:true}],area:[{label:'Remembered merchant'}]};
 const near=renderLocalityDirectory(model);
 assert.equal((near.match(/aria-pressed="true"/g)||[]).length,1);
 assert.match(near,/data-locality-directory="nearby" aria-pressed="true"/);
 assert.match(near,/Unknown &lt;person&gt;/);
 assert.ok(!near.includes('Remembered merchant'));
 const area=renderLocalityDirectory(model,'area');
 assert.match(area,/data-locality-directory="area" aria-pressed="true"/);
 assert.match(area,/Remembered merchant/);
 assert.ok(!area.includes('Unknown'));
 assert.ok(!area.includes('data-context-action'));
 assert.match(renderLocalityDirectory({nearby:[],area:[]},'invalid'),/Nothing discovered here yet/);
});
