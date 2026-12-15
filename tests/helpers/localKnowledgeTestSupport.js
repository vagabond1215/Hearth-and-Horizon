import assert from 'node:assert/strict';

import { getConnectionsFrom } from '../../js/text/data/places.js';
import { getPointOfInterest, getPoisForPlace } from '../../js/text/data/pointsOfInterest.js';
import {
    FAMILIARITY_THRESHOLDS,
    getPoiFamiliarityThreshold,
    identifyNpc,
    requiresPoiEntryTransition,
    recordConnectorExposure,
    recordPlaceExposure,
    recordPoiExposure,
    setCurrentLocalAnchor,
} from '../../js/text/systems/localKnowledgeEngine.js';
import {
    enterLocalityPoi,
    exploreLocality,
    leaveLocalityPoi,
    moveWithinLocality,
    performLocalityPoiAction,
    visitLocalityPoi,
} from '../../js/text/systems/localityEngine.js';
import { getPoiScheduleStatus } from '../../js/text/systems/npcScheduleEngine.js';

export function makePoiFamiliar(state, poiOrId, options = {}) {
    const poi = resolvePoi(state, poiOrId);
    assert.ok(poi, `Expected POI ${String(poiOrId)} in ${state.currentPlaceId}.`);
    recordPoiExposure(state, poi, {
        grantFamiliarity: true,
        points: options.points ?? getPoiFamiliarityThreshold(poi),
        learnedName: options.learnedName !== false,
    });
    if (options.identifyNpc !== false) {
        const schedule = getPoiScheduleStatus(state, poi);
        if (schedule.npcId) identifyNpc(state, schedule.npcId, { points: 1 });
    }
    return poi;
}

export function reachPoi(state, poiOrId, options = {}) {
    if (state.activePoiId) {
        const left = leaveLocalityPoi(state);
        assert.equal(left.ok, true, left.reason ?? left.message);
    }
    const poi = makePoiFamiliar(state, poiOrId, options);
    setCurrentLocalAnchor(state, { type: 'poi', id: poi.id, placeId: state.currentPlaceId });
    const result = visitLocalityPoi(state, poi.id);
    assert.equal(result.ok, true, result.reason ?? result.message);
    return poi;
}

export function useKnownPoi(state, poiOrId, action = 'talk', options = {}) {
    const poi = reachPoi(state, poiOrId, options);
    if (requiresPoiEntryTransition(poi)) {
        const entered = enterLocalityPoi(state, poi.id);
        assert.equal(entered.ok, true, entered.reason ?? entered.message);
    }
    const result = performLocalityPoiAction(state, poi.id, action);
    assert.equal(result.ok, true, result.reason ?? result.message);
    return result;
}

export function learnLocality(state, options = {}) {
    recordPlaceExposure(state, state.currentPlaceId, { points: FAMILIARITY_THRESHOLDS[1], learnedName: true });
    for (const poi of getPoisForPlace(state.currentPlaceId)) {
        makePoiFamiliar(state, poi, { identifyNpc: options.identifyNpcs !== false });
    }
    for (const connection of getConnectionsFrom(state.currentPlaceId)) {
        recordConnectorExposure(state, connection, {
            grantFamiliarity: true,
        points: FAMILIARITY_THRESHOLDS[1],
            learnedDestinationName: true,
        });
    }
    return state;
}

export function learnConnectionTo(state, destinationId, options = {}) {
    const connection = getConnectionsFrom(state.currentPlaceId)
        .find((candidate) => candidate.to === destinationId);
    assert.ok(connection, `Expected a canonical connection from ${state.currentPlaceId} to ${destinationId}.`);
    recordConnectorExposure(state, connection, {
        grantFamiliarity: true,
        points: options.points ?? FAMILIARITY_THRESHOLDS[1],
        learnedDestinationName: true,
    });
    return connection;
}

export function moveToKnownLocality(state, destinationId, options = {}) {
    if (state.activePoiId) {
        const left = leaveLocalityPoi(state);
        assert.equal(left.ok, true, left.reason ?? left.message);
    }
    const connection = learnConnectionTo(state, destinationId, options);
    setCurrentLocalAnchor(state, { type: 'connection', id: connection.id, placeId: state.currentPlaceId });
    const result = moveWithinLocality(state, destinationId);
    assert.equal(result.ok, true, result.reason ?? result.message);
    return result;
}

export function learnAllPoisInPlace(state, placeId = state.currentPlaceId) {
    for (const poi of getPoisForPlace(placeId)) {
        recordPoiExposure(state, poi, {
            grantFamiliarity: true,
        points: getPoiFamiliarityThreshold(poi),
            learnedName: true,
        });
    }
    return state;
}

function resolvePoi(state, poiOrId) {
    if (poiOrId && typeof poiOrId === 'object') return getPointOfInterest(poiOrId.id);
    const query = String(poiOrId ?? '').trim().toLowerCase();
    return getPointOfInterest(poiOrId)
        ?? getPoisForPlace(state.currentPlaceId)
            .find((poi) => poi.name.toLowerCase() === query || poi.name.toLowerCase().includes(query));
}

// For tests of unrelated crafting/commerce systems: pick an encounter draw that
// reaches the intended known lead, without granting route mastery or bypassing
// the real exploration action, time, or subsequent approach/entry checks.
export function exploreTowardFixture(state, payload) {
    const id = payload.targetPoiId ?? payload.targetConnectionId;
    assert.ok(id, 'Fixture exploration must identify a known local target');
    for (let i = 0; i < 100; i++) {
        const rng = () => i / 100;
        const trial = exploreLocality(structuredClone(state), { ...payload, rng });
        if (trial.ok && trial.data?.targetId === id) return exploreLocality(state, { ...payload, rng });
    }
    assert.fail('No weighted discovery interval for fixture target ' + id);
}
