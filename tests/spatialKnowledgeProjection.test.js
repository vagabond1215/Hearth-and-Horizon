import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../js/text/gameState.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { projectKnownGridAddresses, projectCurrentAddressPoi } from '../js/text/systems/spatialKnowledgeProjection.js';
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

import { getPoisForPlace } from '../js/text/data/pointsOfInterest.js';
import { recordPoiExposure, setCurrentLocalAnchor, learnPoiName } from '../js/text/systems/localKnowledgeEngine.js';
test('current POI projection requires matching physical address and knowledge', () => {
    const state = createInitialState();
    const poi = getPoisForPlace('thornwall-southgate').find(p => !state.localKnowledge?.pois?.[p.id]);
    assert.ok(poi, 'Fixture requires an initially unknown POI');
    const other = getPoisForPlace('thornwall-southgate').find(p => JSON.stringify(p.coordinate) !== JSON.stringify(poi.coordinate));
    setPositionAndDiscover(state, poi.placeId, other.coordinate);
    recordPoiExposure(state, poi);
    setCurrentLocalAnchor(state, {type:'poi',id:poi.id,placeId:poi.placeId});
    assert.equal(projectCurrentAddressPoi(state), null);
    setPositionAndDiscover(state, poi.placeId, poi.coordinate);
    assert.equal(projectCurrentAddressPoi(state), null);
    setCurrentLocalAnchor(state, {type:'poi',id:poi.id,placeId:poi.placeId});
    const before = structuredClone(state);
    assert.deepEqual(projectCurrentAddressPoi(state), {label:'Unidentified point of interest'});
    assert.deepEqual(state,before);
    learnPoiName(state,poi);
    assert.deepEqual(projectCurrentAddressPoi(state), {label:poi.name});
    assert.deepEqual(createMinimapModel(state).currentPoi, {label:poi.name});
});
