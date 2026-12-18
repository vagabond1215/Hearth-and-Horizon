import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../js/text/gameState.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { projectKnownGridAddresses } from '../js/text/systems/spatialKnowledgeProjection.js';
import { createMinimapModel } from '../js/text/ui/minimapModel.js';

test('canonical address projection derives only visited grid addresses without mutating state', () => {
    const state = createInitialState();
    assert.equal(setPositionAndDiscover(state, 'west-elderwood', {x:4,y:4}).ok,true);
    assert.equal(setPositionAndDiscover(state, 'west-elderwood', {x:3,y:4}).ok,true);
    const before = structuredClone(state.atlas);
    const rows = projectKnownGridAddresses(state);
    assert.deepEqual(rows.map(r=>r.addressKey).sort(),['3,4','4,4']);
    assert.equal(rows.filter(r=>r.current).length,1);
    assert.equal(rows.find(r=>r.current).addressKey,'3,4');
    assert.deepEqual(state.atlas,before);
    const map=createMinimapModel(state);
    assert.equal(map.cells.length,2);
    assert.equal(map.totalCount,'?');
    assert.ok(!JSON.stringify(map).includes('addressKey'));
});
test('address projection excludes invalid and other-place current addresses',()=>{
    const state=createInitialState();
    setPositionAndDiscover(state,'west-elderwood',{x:4,y:4});
    state.atlas['west-elderwood'].visited['9999,9999']={x:9999,y:9999};
    assert.equal(projectKnownGridAddresses(state).length,1);
    assert.deepEqual(projectKnownGridAddresses(state,'missing-place'),[]);
    setPositionAndDiscover(state,'thornwall-southgate',{coord:'F-10'});
    assert.ok(projectKnownGridAddresses(state,'west-elderwood').every(r=>!r.current));
});
