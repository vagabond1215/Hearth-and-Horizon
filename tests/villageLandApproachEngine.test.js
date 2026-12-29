import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getConnectionsFrom } from '../js/text/data/places.js';
import { getPointOfInterest, getPoisForPlace } from '../js/text/data/pointsOfInterest.js';
import { findRouteLeg, getRoute } from '../js/text/data/routeCatalog.js';
import { getVillageLandApproach, listVillageLandApproaches } from '../js/text/data/villageLandApproachCatalog.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getNavigationMode } from '../js/text/systems/localityEngine.js';
import { findTravelRoute } from '../js/text/systems/travelEngine.js';
import { evaluateVillageLandDeparture, listReachedVillageLandDestinations, usesVillageLandApproach } from '../js/text/systems/villageLandApproachEngine.js';

const villages = [
    { placeId: 'merewatch-landing', stopId: 'stop-merewatch-shore-track', routeId: 'route-starfen-great-mere-shore', coordinate: { x: 1, y: 3 },
        target: 'great-mere-westshore', targets: ['east-starfen', 'great-mere-westshore'], duration: 1200, arrival: { x: 0, y: 4 }, otherPoi: 'poi-great-mere-lakesmens-hall' },
    { placeId: 'tideglass-landing', stopId: 'stop-tideglass-coast-track', routeId: 'route-tideglass-brackish-coast-track', coordinate: { x: 5, y: 3 },
        target: 'starfen-brackish-coast', targets: ['starfen-brackish-coast'], duration: 2400, arrival: { x: 0, y: 4 }, otherPoi: 'poi-tideglass-exchange' },
];

function atStop(v) {
    const state = createIsolatedTestState();
    assert.equal(setPositionAndDiscover(state, v.placeId, v.coordinate).ok, true);
    return state;
}

function evaluate(state, leg, expected) {
    const before = structuredClone(state);
    const result = evaluateVillageLandDeparture(state, leg);
    assert.equal(result.code, expected);
    assert.equal(result.ok, expected === 'departure-position-ready');
    assert.deepEqual(state, before);
    return result;
}

test('V1b.1: projected approach identity and geometry derive only from the reviewed canonical land stops', () => {
    assert.equal(listVillageLandApproaches().length, 2);
    for (const v of villages) {
        const approach = getVillageLandApproach(v.placeId);
        const route = getRoute(v.routeId);
        const stop = route.stops.find(s => s.id === v.stopId);
        assert.equal(approach.id, 'poi-' + v.stopId);
        assert.equal(approach.name, route.name);
        assert.equal(approach.type, 'landmark');
        assert.equal(approach.routeId, route.id);
        assert.equal(approach.routeStopId, stop.id);
        assert.equal(approach.coordinate, stop.coordinate);
        assert.deepEqual(approach.coordinate, v.coordinate);
        assert.deepEqual(approach.actions, ['talk']);
        assert.equal(Object.isFrozen(approach), true);
        assert.equal(getPointOfInterest(approach.id), null);
        assert.equal(getPoisForPlace(v.placeId).length, 4);
        assert.deepEqual(getConnectionsFrom(v.placeId), []);
        assert.equal(usesVillageLandApproach(v.placeId), false);
    }
    assert.equal(getVillageLandApproach('great-mere-westshore'), null);
    assert.equal(usesVillageLandApproach('brasshaven-market-ring'), false);
});

test('V1b.1: a physical outdoor arrival exposes lawful land departures without atlas or mastery', () => {
    for (const v of villages) {
        const state = atStop(v);
        const leg = findRouteLeg(v.placeId, v.target, { mode: 'walk' });
        assert.equal(leg.durationSeconds, v.duration);
        assert.deepEqual(leg.toStop.coordinate, v.arrival);
        assert.equal(state.activePoiId, null);
        assert.equal(state.localKnowledge.currentAnchor, null);
        assert.equal(state.localKnowledge.pois['poi-' + v.stopId], undefined);
        for (const target of v.targets) assert.equal(state.atlas[target], undefined);
        const before = structuredClone(state);
        assert.deepEqual(listReachedVillageLandDestinations(state), v.targets);
        assert.equal(evaluate(state, leg, 'departure-position-ready').poiId, 'poi-' + v.stopId);
        assert.deepEqual(state, before);
        // Proposed adopted-mode examined-marker fixture, not a current save.
        state.activePoiId = 'poi-' + v.stopId;
        evaluate(state, leg, 'departure-position-ready');
    }
    assert.equal(findRouteLeg('merewatch-landing', 'east-starfen', { mode: 'walk' }).durationSeconds, 4800);
});

test('V1b.1: sighting an approach, stale coordinates and other venues do not authorize departure', () => {
    for (const v of villages) {
        const state = atStop(v);
        const leg = findRouteLeg(v.placeId, v.target, { mode: 'walk' });
        state.localKnowledge.currentAnchor = { type: 'poi', id: 'poi-' + v.stopId, placeId: v.placeId };
        state.position.x = 0;
        evaluate(state, leg, 'departure-position-required');
        assert.deepEqual(listReachedVillageLandDestinations(state), []);
        state.activePoiId = 'poi-' + v.stopId;
        evaluate(state, leg, 'departure-position-required');
        state.position.x = v.coordinate.x;
        state.activePoiId = v.otherPoi;
        evaluate(state, leg, 'departure-venue-active');
        assert.deepEqual(listReachedVillageLandDestinations(state), []);
        state.activePoiId = null;
        state.position.placeId = v.target;
        evaluate(state, leg, 'departure-position-required');
    }
});

test('V1b.1: no water route or unrelated stop becomes a land approach', () => {
    for (const v of villages) {
        const state = atStop(v);
        evaluate(state, null, 'departure-route-unavailable');
        const other = villages.find(candidate => candidate !== v);
        evaluate(state, findRouteLeg(other.placeId, other.target, { mode: 'walk' }), 'departure-route-unavailable');
        const water = findRouteLeg(v.placeId, other.placeId, { mode: 'ferry' });
        assert.ok(water);
        evaluate(state, water, 'departure-route-unavailable');
        assert.equal(findRouteLeg(v.placeId, other.placeId, { mode: 'walk' }), null);
        assert.equal(listReachedVillageLandDestinations(state).includes(other.placeId), false);
    }
});

test('V1b.1: combat and active journeys prevent departure projection', () => {
    for (const v of villages) {
        const state = atStop(v);
        const leg = findRouteLeg(v.placeId, v.target, { mode: 'walk' });
        state.activeBattle = { phase: 'active' };
        evaluate(state, leg, 'departure-combat');
        assert.deepEqual(listReachedVillageLandDestinations(state), []);
        state.activeBattle = null;
        state.travel = { active: true };
        evaluate(state, leg, 'departure-travel-active');
        assert.deepEqual(listReachedVillageLandDestinations(state), []);
    }
});

test('V1b.1: current exploration travel remains under the existing coordinate gate', () => {
    for (const v of villages) {
        const state = atStop(v);
        assert.equal(getNavigationMode(state), 'exploration');
        assert.equal(findTravelRoute(state, v.target).ok, true);
        state.position.x = 0;
        assert.equal(findTravelRoute(state, v.target).code, 'departure-position-required');
    }
});
