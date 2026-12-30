import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { getServiceJourney } from '../js/text/data/routeCatalog.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getPoiKnowledge, setCurrentLocalAnchor } from '../js/text/systems/localKnowledgeEngine.js';
import { getNavigationMode } from '../js/text/systems/localityEngine.js';
import { evaluateVillagePassengerAccess, usesVillagePassengerAccess } from '../js/text/systems/villagePassengerAccessEngine.js';
import { createTransportServiceBoard } from '../js/text/systems/transportServiceBoardEngine.js';
import { startScheduledTransport } from '../js/text/systems/transportEngine.js';

const MERE = 'merewatch-landing', TIDE = 'tideglass-landing';
const FERRY = 'service-great-mere-ferry', PACKET = 'service-mere-delta-packet';
const desks = [
    [MERE, 'poi-great-mere-ferry-landing', 'npc-great-mere-nara-veil', FERRY],
    [TIDE, 'poi-tideglass-pilot-house', 'npc-tideglass-orin-cade', PACKET],
];

function atDesk([placeId, poiId], hour = 8) {
    const state = createIsolatedTestState({ startWorldTimeSeconds: hour * 3600 });
    const poi = getPointOfInterest(poiId);
    assert.equal(setPositionAndDiscover(state, placeId, poi.coordinate).ok, true);
    // Explicit proposed-mode fixture; V1a does not switch live navigation.
    state.activePoiId = poiId;
    setCurrentLocalAnchor(state, { type: 'poi', id: poiId, placeId });
    return state;
}

function check(state, serviceId, expected, placeId = state.currentPlaceId) {
    const before = structuredClone(state);
    const result = evaluateVillagePassengerAccess(state, serviceId, placeId);
    assert.equal(result.code, expected);
    assert.equal(result.ok, expected === 'transport.desk-accessible');
    assert.deepEqual(state, before, 'access evaluation must not mutate state');
    return result;
}

test('V1a: both reviewed desks permit immediate present passenger access without route mastery', () => {
    for (const desk of desks) {
        const [placeId, poiId, npcId, service] = desk;
        const state = atDesk(desk);
        assert.equal(getPoiKnowledge(state, poiId), null);
        assert.equal(state.npcs.find(npc => npc.id === npcId).identity.locationId, placeId);
        assert.equal(check(state, service, 'transport.desk-accessible').poiId, poiId);
        for (let i = 0; i < 3; i++) check(state, service, 'transport.desk-accessible');
        assert.equal(getPoiKnowledge(state, poiId), null);
        assert.deepEqual(state.position, { placeId, x: 3, y: 3 });
    }
    check(atDesk(desks[0]), PACKET, 'transport.desk-accessible');
});

test('V1a: service bindings are narrow and separate from canonical stops', () => {
    check(atDesk(desks[1]), FERRY, 'transport.desk-service-unavailable');
    check(atDesk(desks[0]), 'not-a-service', 'transport.desk-service-unavailable');
    check(atDesk(desks[0]), FERRY, 'transport.desk-service-unavailable', 'mistmere-reedport');
    check(atDesk(desks[0]), FERRY, 'transport.desk-service-unavailable', 'toString');
    const pairs = [
        [FERRY, MERE, 'mistmere-reedport', 'stop-merewatch-ferry', { x: 4, y: 3 }],
        [PACKET, MERE, TIDE, 'stop-merewatch-delta-packet', { x: 4, y: 3 }],
        [PACKET, TIDE, MERE, 'stop-tideglass-delta-packet', { x: 1, y: 3 }],
    ];
    for (const [service, from, to, stopId, coordinate] of pairs) {
        const journey = getServiceJourney(service, from, to);
        assert.equal(journey.fromStop.id, stopId);
        assert.deepEqual(journey.fromStop.coordinate, coordinate);
    }
});

test('V1a: sighted or remembered anchor, wrong POI and stale position cannot authorize booking', () => {
    for (const desk of desks) {
        const [placeId, poiId, , service] = desk;
        const state = atDesk(desk);
        state.activePoiId = null;
        check(state, service, 'transport.desk-not-reached');
        state.activePoiId = placeId === MERE ? 'poi-great-mere-fishery-exchange' : 'poi-tideglass-exchange';
        check(state, service, 'transport.desk-not-reached');
        state.activePoiId = poiId;
        state.position.x = 4;
        check(state, service, 'transport.desk-not-reached');
        state.position.x = 3;
        state.position.placeId = 'mistmere-reedport';
        check(state, service, 'transport.desk-not-local');
        state.position.placeId = placeId;
        check(state, PACKET, 'transport.desk-not-local', placeId === MERE ? TIDE : MERE);
    }
});

test('V1a: schedule boundaries and backing NPC presence are required at the desk', () => {
    for (const [hour, expected] of [[4, 'transport.desk-closed'], [5, 'transport.desk-accessible'],
        [17, 'transport.desk-accessible'], [18, 'transport.desk-closed']]) {
        check(atDesk(desks[1], hour), PACKET, expected);
    }
    for (const desk of desks) {
        const state = atDesk(desk);
        state.npcs.find(npc => npc.id === desk[2]).identity.locationId = 'mistmere-reedport';
        check(state, desk[3], 'transport.desk-contact-absent');
        state.npcs = state.npcs.filter(npc => npc.id !== desk[2]);
        check(state, desk[3], 'transport.desk-contact-absent');
    }
    check(atDesk(desks[0], 23), FERRY, 'transport.desk-accessible');
});

test('V1a: combat, active travel and invalid time cannot grant contextual access', () => {
    const state = atDesk(desks[0]);
    state.activeBattle = { phase: 'active' };
    check(state, FERRY, 'transport.in-combat');
    state.activeBattle = null;
    state.travel = { active: true };
    check(state, FERRY, 'transport.already-active');
    state.travel = null;
    delete state.worldTime;
    check(state, FERRY, 'transport.desk-time-unavailable');
});

test('V1c.1: adopted passenger desk guards actual quotes and booking before debit', () => {
    for (const id of [MERE, TIDE]) assert.equal(usesVillagePassengerAccess(id), true);
    for (const id of ['mistmere-reedport', 'brasshaven-market-ring', 'great-mere-westshore']) assert.equal(usesVillagePassengerAccess(id), false);
    const state = atDesk(desks[0]);
    state.player.wallet.coin = 100;
    assert.equal(getNavigationMode(state), 'locality');
    const quote = createTransportServiceBoard(state).entries.find(entry => entry.serviceId === PACKET && entry.destinationPlaceId === TIDE);
    assert.equal(quote.fareAmount, 24);
    assert.equal(quote.available, true);
    state.activePoiId = null;
    assert.equal(createTransportServiceBoard(state, { ignoreLocalKnowledge: true }).entries.length, 0);
    assert.equal(startScheduledTransport(state, PACKET, TIDE).code, 'transport.desk-not-reached');
    assert.equal(state.player.wallet.coin, 100);
    state.activePoiId = desks[0][1];
    assert.equal(startScheduledTransport(state, PACKET, TIDE).ok, true);
    assert.equal(state.player.wallet.coin, 76);
    assert.equal(state.travel.fromStopId, 'stop-merewatch-delta-packet');
    assert.equal(state.travel.toStopId, 'stop-tideglass-delta-packet');
    assert.deepEqual(state.travel.arriveAt, { x: 1, y: 3 });
});
