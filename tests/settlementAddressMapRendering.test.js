import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSettlementAddressMap } from '../js/text/ui/domRenderer.js';

const currentRect = html => html.match(/<rect class="map-cell map-current"[^>]+>/)?.[0];

test('settlement address schematic shows only projected cells, not unseen geometry or movement controls', () => {
    const map = {mode:'grid',width:2,height:1,cells:[{x:0,y:0,current:true},{x:1,y:0,current:false}],connections:[{from:{x:0,y:0},to:{x:1,y:0}}]};
    const html = renderSettlementAddressMap(map);
    assert.match(html,/data-address-count="2"/);
    assert.match(html,/2 known locations/);
    assert.equal((html.match(/class="map-cell/g)||[]).length,2);
    assert.ok(currentRect(html));
    assert.doesNotMatch(html,/<circle|<line|<path|<button|data-intent=/);
    assert.match(renderSettlementAddressMap(null),/No local address map available/);
});

test('topology settlement schematic renders visited markers without topology connections', () => {
    const map = {mode:'topology',width:2,height:1,cells:[{x:0,y:0,current:true},{x:1,y:0,current:false}],connections:[{from:{x:0,y:0},to:{x:2,y:0},targetVisited:false}]};
    const html = renderSettlementAddressMap(map);
    assert.match(html,/data-address-count="2"/);
    assert.equal((html.match(/class="map-cell/g)||[]).length,2);
    assert.ok(currentRect(html));
    assert.doesNotMatch(html,/<circle|<line|<button|data-intent=/);
});

test('empty, sparse and dense settlement maps share one viewport and current area symbol', () => {
    for (const cells of [[], [{x:0,y:0,current:true}], [{x:0,y:0,current:true},{x:1,y:0,current:false},{x:7,y:6,current:false}]]) {
        const html = renderSettlementAddressMap({mode:'grid',cells});
        assert.match(html,/viewBox="0 0 240 160"/);
        assert.match(html,/Known addresses only · physical layout not mapped/);
        assert.equal(Boolean(currentRect(html)), Boolean(cells.length));
    }
    assert.match(renderSettlementAddressMap({mode:'grid',cells:[{x:0,y:0,current:true}]}),/1 known location/);
});

test('current area exposes only the projected POI label, escaped in visible text and tooltip', () => {
    const html = renderSettlementAddressMap({mode:'grid',cells:[{x:0,y:0,current:true}],currentPoi:{label:'Known <venue>'}});
    assert.match(html,/<title>Current area: Known &lt;venue&gt;<\/title>/);
    assert.match(html,/class="address-map-location">Known &lt;venue&gt;/);
    assert.doesNotMatch(html,/<button|data-intent=/);
});

test('physical markers keep equal scale and unchanged screen position as knowledge grows', () => {
    const frame = {left:400,right:600,top:250,bottom:450};
    const current = {x:455,y:315,current:true};
    const before = renderSettlementAddressMap({mode:'physical',frame,cells:[current]});
    const after = renderSettlementAddressMap({mode:'physical',frame,cells:[current,{x:475,y:325,current:false}]});
    assert.equal(currentRect(before), currentRect(after));
    assert.match(before,/viewBox="0 0 240 160"/);
    assert.match(after,/Approximate positions/);
    assert.match(after,/data-address-count="2"/);
    assert.doesNotMatch(after,/<circle|<line|<path|<button|<a |data-intent|onclick|sector|parcel|addressKey|brasshaven|455|315/);
});

test('physical fallback without a district frame remains centered for a lone marker', () => {
    const html = renderSettlementAddressMap({mode:'physical',cells:[{x:455,y:315,current:true}]});
    assert.match(html,/map-current" x="114" y="74"/);
    assert.match(html,/<title>Current area<\/title>/);
    assert.doesNotMatch(html,/455|315|<button|data-move/);
});
