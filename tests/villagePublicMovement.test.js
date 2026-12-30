import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { usesVillageLocalityMovement } from '../js/text/systems/localityClassificationEngine.js';
import { canMoveDirection, getAvailableDirections, getMovementEdge, moveInDirection } from '../js/text/systems/navigationEngine.js';
import { getPoiKnowledge, getPoiFamiliarityThreshold, recordPoiExposure, setCurrentLocalAnchor } from '../js/text/systems/localKnowledgeEngine.js';
import { fastTravelToPoi } from '../js/text/systems/poiEngine.js';
import { listSemanticEvents } from '../js/text/systems/semanticEventEngine.js';
import { createCanvasUiState } from '../js/text/ui/canvasInput.js';
import { dispatchUiIntent } from '../js/text/ui/uiIntentDispatcher.js';

const villages = [
    ['merewatch-landing', 'poi-great-mere-lakesmens-hall', 'poi-great-mere-fishery-exchange'],
    ['tideglass-landing', null, 'poi-tideglass-exchange'],
];

function at(placeId, coordinate = { x: 3, y: 3 }) {
    const state = createIsolatedTestState();
    assert.equal(setPositionAndDiscover(state, placeId, coordinate).ok, true);
    return state;
}
function familiarize(state, poiId) {
    recordPoiExposure(state, poiId, { points: getPoiFamiliarityThreshold(poiId), learnedName: true });
    assert.equal(getPoiKnowledge(state, poiId).knowledgeState, 'familiar');
}

test('V1b.3d: directional movement policy remains dormant until reviewed village adoption', () => {
    for (const [id] of villages) {
        const state = at(id);
        assert.equal(usesVillageLocalityMovement(id), false);
        assert.ok(getAvailableDirections(state).includes('west'));
        assert.equal(canMoveDirection(state, 'west'), true);
        assert.deepEqual(getMovementEdge(state, 'west').to, { x: 2, y: 3 });
        assert.equal(moveInDirection(state, 'west').ok, true);
        assert.deepEqual(state.position, { placeId: id, x: 2, y: 3 });
    }
    for (const id of ['thornwall-southgate','brasshaven-market-ring','mistmere-reedport','great-mere-westshore','starfen-brackish-coast','toString']) {
        assert.equal(usesVillageLocalityMovement(id), false);
    }
});

test('V1b.3d: existing exploration shortcuts still require genuine familiarity, not a sighted anchor', () => {
    for (const [id, , vendor] of villages) {
        const state = at(id);
        const unknown = structuredClone(state);
        assert.match(fastTravelToPoi(state, vendor), /No learned local point/);
        assert.deepEqual(state, unknown);
        recordPoiExposure(state, vendor, { points: 1 });
        setCurrentLocalAnchor(state, { type: 'poi', id: vendor, placeId: id });
        const sighted = structuredClone(state);
        assert.match(fastTravelToPoi(state, vendor), /do not yet know/);
        assert.deepEqual(state, sighted);
        familiarize(state, vendor);
        assert.match(fastTravelToPoi(state, vendor), /Went directly/);
        assert.equal(state.activePoiId, vendor);
        assert.deepEqual(state.position, { placeId: id, ...getPointOfInterest(vendor).coordinate });
        assert.equal(listSemanticEvents(state, { type: 'locality.poi-reached' }).length, 0);
    }
});

test('V1b.3d: familiar guild shortcut preserves the separate entry boundary', () => {
    const [id, hall] = villages[0];
    const state = at(id);
    familiarize(state, hall);
    assert.match(fastTravelToPoi(state, hall), /Entering is still your choice/);
    assert.equal(state.activePoiId, null);
    assert.equal(state.localKnowledge.currentAnchor.id, hall);
    assert.deepEqual(state.position, { placeId: id, ...getPointOfInterest(hall).coordinate });
});

test('V1b.3d: exploration auto-run and cooldown remain available in current village mode', () => {
    for (const [id] of villages) {
        const state = at(id);
        const uiState = createCanvasUiState({ screen: 'game', autoRunEnabled: true });
        const dispatch = (direction, source, nowMs) => dispatchUiIntent({ intent: 'navigation.move',
            payload: { direction, source, nowMs }, state, uiState });
        const first = dispatch('west', 'keyboard', 1000);
        assert.equal(first.movement.ok, true);
        assert.equal(uiState.activeAutoRunDirection, 'west');
        const before = structuredClone(state);
        assert.equal(dispatch('west','autoRun',1001).cooldown, true);
        assert.deepEqual(state, before);
        assert.equal(dispatch('west','autoRun',uiState.nextMoveAt).movement.ok, true);
        assert.deepEqual(state.position, { placeId: id, x: 1, y: 3 });
    }
});

test('V1b.3d: canonical arrivals remain independent of public movement policy', () => {
    for (const [id] of villages) {
        const state = at(id);
        assert.equal(setPositionAndDiscover(state, id, { x: 0, y: 0 }).ok, true);
        assert.deepEqual(state.position, { placeId: id, x: 0, y: 0 });
        assert.equal(state.activePoiId, null);
        assert.equal(state.localKnowledge.currentAnchor, null);
        assert.equal(getMovementEdge(state, 'west'), null);
    }
});
