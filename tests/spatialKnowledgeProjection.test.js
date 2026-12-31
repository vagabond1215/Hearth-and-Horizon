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

import { readFileSync } from 'node:fs';
import { createPhysicalMap } from '../js/text/ui/brasshavenPhysicalMap.js';

test('04a pins all outdoor centers to the approved revision and excludes every interior', () => {
    const index = JSON.parse(readFileSync(new URL('../docs/map-pilots/brasshaven-reference-index.json', import.meta.url), 'utf8'));
    assert.equal(index.revision, 1);
    assert.equal(index.sourceCommit, '55ac2c6e19571abcaf7bc47bd30acf3c3756e7b4');
    const { width, cellMeters, originMeters: [ox, oy] } = index.frame;
    const samples = new Set();
    let outside = 0;
    for (const { placeId, coordinate, id, space, cell } of index.addresses) {
        assert.equal(id, placeId + ':' + coordinate.x + ',' + coordinate.y);
        const model = createPhysicalMap({ currentPlaceId: placeId, position: coordinate });
        if (space !== 'outdoor-approach') {
            assert.equal(model, null);
            continue;
        }
        outside++;
        samples.add(cell);
        assert.deepEqual(model.cells, [{
            x: (cell % width + 0.5) * cellMeters + ox,
            y: (Math.floor(cell / width) + 0.5) * cellMeters + oy, current: true,
        }]);
    }
    assert.deepEqual([outside, samples.size, index.addresses.length - outside], [75, 39, 16]);
});

test('04a merges only known addresses in this district and gives current precedence in either order', () => {
    const placeId = 'brasshaven-market-ring';
    for (const keys of [['3,0', '3,1'], ['3,1', '3,0']]) {
        const state = { currentPlaceId: placeId, position: { x: 3, y: 0 }, atlas: {
            [placeId]: { visited: Object.fromEntries([...keys, '2,2', '9999,9999'].map(key => [key, {}])) },
            'brasshaven-iron-quay': { visited: { '0,0': {} } },
        } };
        const before = structuredClone(state);
        const map = createPhysicalMap(state);
        assert.deepEqual(map.cells, [{ x: 455, y: 315, current: false }, { x: 505, y: 315, current: true }]);
        assert.deepEqual(state, before);
        assert.doesNotMatch(JSON.stringify(map), /addressKey|sector|placeId|brasshaven|connections/);
        state.position = { x: -1, y: 0 };
        assert.equal(createPhysicalMap(state), null);
    }
});

test('04a co-location never transfers a known name to another logical address', () => {
    const state = createInitialState();
    const place = 'brasshaven-market-ring';
    const poi = getPoisForPlace(place).find(p => p.coordinate.x === 3 && p.coordinate.y === 2);
    setPositionAndDiscover(state, place, poi.coordinate);
    setCurrentLocalAnchor(state, { type: 'poi', id: poi.id, placeId: place });
    assert.deepEqual(createPhysicalMap(state).currentPoi, {});
    recordPoiExposure(state, poi);
    learnPoiName(state, poi);
    assert.equal(createPhysicalMap(state).currentPoi.label, poi.name);
    state.position = { x: 3, y: 0 };
    assert.deepEqual(createPhysicalMap(state).currentPoi, {});
});


test('approved physical district frame is stable across additional visited addresses and excludes unseen markers', () => {
    const placeId = 'brasshaven-market-ring';
    const state = { currentPlaceId: placeId, position: {x:2,y:2}, atlas: {[placeId]:{visited:{'2,2':{}}}} };
    const before = createPhysicalMap(state);
    assert.equal(before.cells.length, 1);
    state.atlas[placeId].visited['3,2'] = {};
    const after = createPhysicalMap(state);
    assert.equal(after.cells.length, 2);
    assert.deepEqual(after.frame, before.frame);
    assert.ok(after.frame.left <= before.cells[0].x && before.cells[0].x <= after.frame.right);
    assert.ok(after.frame.top <= before.cells[0].y && before.cells[0].y <= after.frame.bottom);
});
