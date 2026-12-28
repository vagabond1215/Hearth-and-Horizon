import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSettlementAddressMap} from '../js/text/ui/domRenderer.js';
test('settlement address schematic shows only projected cells without repeating location labels',()=>{
 const map={mode:'grid',width:2,height:1,cells:[{x:0,y:0,current:true},{x:1,y:0,current:false}],connections:[{from:{x:0,y:0},to:{x:1,y:0}}]};
 const html=renderSettlementAddressMap(map,'Market <Ring>',{nearby:[{label:'Unknown <merchant>',present:true}]});
 assert.doesNotMatch(html,/Market|Ring|immediate-location/);
 assert.match(html,/data-address-count="2"/);
 assert.doesNotMatch(html,/merchant|Unknown/);
 assert.match(html,/You are here/);
 assert.equal((html.match(/class="map-cell/g)||[]).length,2);
 assert.equal((html.match(/map-current/g)||[]).length,1);
 assert.ok(!html.includes('<line'));
 assert.ok(!html.includes('<button'));
 assert.match(renderSettlementAddressMap(null,'Market',{}),/No local address map available/);
});

 test('topology settlement schematic renders visited markers without topology connections',()=>{
 const map={mode:'topology',width:2,height:1,cells:[{x:0,y:0,current:true},{x:1,y:0,current:false}],connections:[{from:{x:0,y:0},to:{x:2,y:0},targetVisited:false}]};
 const html=renderSettlementAddressMap(map,'Ward',{});
 assert.match(html,/data-address-count="2"/);
 assert.equal((html.match(/class="map-cell/g)||[]).length,2);
 assert.equal((html.match(/map-current/g)||[]).length,1);
 assert.doesNotMatch(html,/<line|<button|data-intent=/);
 });

test('sparse address map preserves minimum extent and explains its limited scope', () => {
 const html = renderSettlementAddressMap({mode:'grid',width:1,height:1,cells:[{x:0,y:0,current:true}]});
 assert.match(html,/viewBox="0 0 160 100"/);
 assert.match(html,/cx="80" cy="50" r="3.5"/);
 assert.match(html,/Known addresses only · physical layout not mapped/);
 assert.doesNotMatch(html,/<line|<button|data-intent=/);
});

test('current marker exposes only the projected POI label in its tooltip', () => {
 const map = {mode:'grid',width:1,height:1,cells:[{x:0,y:0,current:true}],currentPoi:{label:'Known <venue>'}};
 const html = renderSettlementAddressMap(map);
 assert.match(html,/You are here: Known &lt;venue&gt;/);
 assert.equal((html.match(/map-current/g)||[]).length,1);
 assert.doesNotMatch(html,/<button|data-intent=/);
});
