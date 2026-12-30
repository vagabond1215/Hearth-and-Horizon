import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { EQUIPMENT_CATALOG } from '../js/text/data/equipmentCatalog.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { visitLocalityPoi, leaveLocalityPoi, getNavigationMode } from '../js/text/systems/localityEngine.js';
import { moveInDirection } from '../js/text/systems/navigationEngine.js';
import { findTravelRoute, startTravel, advanceTravel } from '../js/text/systems/travelEngine.js';
import { startScheduledTransport } from '../js/text/systems/transportEngine.js';
import { createTransportServiceBoard } from '../js/text/systems/transportServiceBoardEngine.js';
import { getPoiKnowledge, getPoiFamiliarityThreshold, recordPoiExposure, setCurrentLocalAnchor } from '../js/text/systems/localKnowledgeEngine.js';
import { talkAtCurrentGrid } from '../js/text/systems/poiEngine.js';
import { getPoiScheduleStatus } from '../js/text/systems/npcScheduleEngine.js';
import { buyFromCurrentShopAction, sellToCurrentShopAction } from '../js/text/systems/shopEngine.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { listSemanticEvents } from '../js/text/systems/semanticEventEngine.js';
import { findTimedTask } from '../js/text/systems/timedTaskEngine.js';
import { createAccountWithPassword, loadCharacter, saveGame } from '../js/text/save.js';

const villages = [
    { placeId: 'merewatch-landing', other: 'great-mere-westshore', start: { x: 3, y: 3 },
        stop: { x: 1, y: 3 }, arrival: { x: 0, y: 4 }, steps: ['west','west'], duration: 1200,
        vendor: 'poi-great-mere-fishery-exchange', travel: 'poi-great-mere-ferry-landing', price: 106 },
    { placeId: 'tideglass-landing', other: 'starfen-brackish-coast', start: { x: 2, y: 3 },
        stop: { x: 5, y: 3 }, arrival: { x: 0, y: 4 }, steps: ['east','east','east'], duration: 2400,
        vendor: 'poi-tideglass-exchange', travel: 'poi-tideglass-pilot-house', price: 108 },
];

function at(placeId, coordinate, options = {}) {
    const state = createIsolatedTestState(options);
    assert.equal(setPositionAndDiscover(state, placeId, coordinate).ok, true);
    return state;
}

function position(state, placeId, coordinate) {
    assert.equal(state.currentPlaceId, placeId);
    assert.deepEqual(state.position, { placeId, ...coordinate });
}

// Pre-adoption assertions are retained in commit 98de83a. These cases
// exercise the adopted locality contract with controlled native fixtures.
function approach(state, poiId) {
    recordPoiExposure(state, poiId, { points: 1 });
    setCurrentLocalAnchor(state, { type: 'poi', id: poiId, placeId: state.currentPlaceId });
    assert.equal(visitLocalityPoi(state, poiId).ok, true);
}
test('villages use contextual land approach, departure gate and canonical return', () => {
    for (const v of villages) {
        const state = at(v.placeId, v.start);
        assert.equal(getNavigationMode(state), 'locality');
        assert.equal(findTravelRoute(state, v.other).code, 'departure-position-required');
        for (const direction of v.steps) assert.equal(moveInDirection(state, direction).ok, false);
        approach(state, v.placeId === 'merewatch-landing' ? 'poi-stop-merewatch-shore-track' : 'poi-stop-tideglass-coast-track');
        position(state, v.placeId, v.stop);
        assert.equal(findTravelRoute(state, v.other).ok, true);
        assert.equal(startTravel(state, v.other).ok, true);
        assert.equal(advanceTravel(state, v.duration).completed, true);
        position(state, v.other, v.arrival);
        assert.equal(getNavigationMode(state), 'exploration');
        assert.equal(startTravel(state, v.placeId).ok, true);
        assert.equal(advanceTravel(state, v.duration).completed, true);
        position(state, v.placeId, v.stop);
    }
});

test('village commerce is contextual; successful purchase and sale debit and credit once', () => {
    for (const v of villages) {
        const state = at(v.placeId, { x: 0, y: 0 }, { startWorldTimeSeconds: 8 * 3600 });
        state.player.wallet.coin = 200;
        assert.equal(buyFromCurrentShopAction(state, 'Marsh Fishing Rod', v.vendor).code, 'shop.merchant-not-reached');
        assert.equal(state.player.wallet.coin, 200);
        const vendor = getPointOfInterest(v.vendor);
        approach(state, v.vendor);
        assert.equal(getPoiScheduleStatus(state, vendor).available, true);
        talkAtCurrentGrid(state, v.vendor);
        assert.equal(getPoiKnowledge(state, v.vendor).learnedName, true);
        const purchased = buyFromCurrentShopAction(state, 'Marsh Fishing Rod', v.vendor);
        assert.equal(purchased.ok, true);
        assert.equal(purchased.data.shopPoiId, v.vendor);
        assert.equal(purchased.data.coinSpent, v.price);
        assert.equal(state.player.wallet.coin, 200 - v.price);
        assert.equal(state.player.inventoryState.containers.inventory.items.filter(item => item.id === 'marsh-rod').length, 1);
        assert.equal(listSemanticEvents(state, { type: 'shop.purchase' }).length, 1);
        assert.equal(buyFromCurrentShopAction(state, 'Marsh Fishing Rod', v.vendor).code, 'shop.insufficient-funds');
        assert.equal(state.player.wallet.coin, 200 - v.price);
        const sold = sellToCurrentShopAction(state, 'Marsh Fishing Rod', v.vendor);
        assert.equal(sold.ok, true);
        assert.equal(state.player.wallet.coin, 200 - v.price + sold.data.coinEarned);
        assert.equal(state.player.inventoryState.containers.inventory.items.some(item => item.id === 'marsh-rod'), false);
        assert.equal(listSemanticEvents(state, { type: 'shop.sale' }).length, 1);
    }
});

test('first reached ferry is usable without same-day route mastery', () => {
    for (const v of villages) {
        const poi = getPointOfInterest(v.travel);
        const state = at(v.placeId, poi.coordinate, { startWorldTimeSeconds: 8 * 3600 });
        assert.equal(createTransportServiceBoard(state).entries.length, 0);
        approach(state, poi.id);
        const initialBoard = createTransportServiceBoard(state);
        assert.ok(initialBoard.entries.length > 0);
        for (let i = 0; i < getPoiFamiliarityThreshold(poi); i++) talkAtCurrentGrid(state, poi.id);
        const knowledge = getPoiKnowledge(state, poi.id);
        assert.notEqual(knowledge.knowledgeState, 'familiar');
        assert.equal(knowledge.learnedName, true);
        assert.equal(knowledge.routeMemory.visitDays, 1);
        const board = createTransportServiceBoard(state);
        assert.equal(board.entries.length, v.placeId === 'merewatch-landing' ? 4 : 2);
        assert.ok(board.entries.every(entry => entry.mode === 'ferry'));
        const expected = v.placeId === 'merewatch-landing' ? 'tideglass-landing' : 'merewatch-landing';
        assert.equal(board.entries.find(entry => entry.destinationPlaceId === expected).fareAmount, 24);
    }
});

test('village ferry booking rejects invalid journey, insufficient fare and excess cargo without debit', () => {
    const state = at('merewatch-landing', { x: 4, y: 3 });
    approach(state, 'poi-great-mere-ferry-landing');
    state.player.wallet.coin = 0;
    assert.equal(startScheduledTransport(state, 'service-great-mere-ferry', 'tideglass-landing').code, 'transport.invalid-journey');
    assert.equal(startScheduledTransport(state, 'service-mere-delta-packet', 'tideglass-landing').code, 'transport.fare-required');
    assert.equal(state.travel, null);
    assert.equal(state.player.wallet.coin, 0);
    state.player.wallet.coin = 100;
    for (let i = 0; i < 17; i++) assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', EQUIPMENT_CATALOG['bronze-sword']).ok, true);
    assert.equal(startScheduledTransport(state, 'service-mere-delta-packet', 'tideglass-landing').code, 'transport.cargo-over-limit');
    assert.equal(state.player.wallet.coin, 100);
    assert.equal(state.travel, null);
    assert.equal(listSemanticEvents(state, { type: 'transport.booked' }).length, 0);
});

class MemoryStorage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
}

test('village packet preserves booking and arrival through actual current-schema save/load', () => {
    const previousStorage = globalThis.localStorage;
    globalThis.localStorage = new MemoryStorage();
    try {
        assert.equal(createAccountWithPassword('Village Regression Account', 'pwd', { persistentLogin: true }).ok, true);
        let state = at('merewatch-landing', { x: 4, y: 3 });
        approach(state, 'poi-great-mere-ferry-landing');
        state.player.identity.name = 'VillageWayfarer';
        state.player.wallet.coin = 100;
        const booking = startScheduledTransport(state, 'service-mere-delta-packet', 'tideglass-landing');
        assert.equal(booking.ok, true);
        assert.equal(state.travel.status, 'waiting');
        assert.equal(state.player.wallet.coin, 76);
        const taskId = state.travel.taskId;
        const expected = structuredClone(state.travel);
        const reopen = () => {
            assert.equal(saveGame(state), true);
            state = loadCharacter('VillageWayfarer');
            assert.ok(state);
        };
        reopen();
        assert.deepEqual(state.travel, expected);
        assert.equal(state.player.wallet.coin, 76);
        assert.equal(findTimedTask(state, taskId).id, taskId);
        assert.equal(startScheduledTransport(state, 'service-mere-delta-packet', 'tideglass-landing').code, 'transport.already-active');
        assert.equal(advanceTravel(state, expected.departAtWorldSeconds - state.worldTime.totalSeconds).departed, true);
        assert.equal(state.travel.status, 'inTransit');
        reopen();
        assert.equal(state.travel.status, 'inTransit');
        assert.equal(advanceTravel(state, expected.arriveAtWorldSeconds - state.worldTime.totalSeconds).completed, true);
        position(state, 'tideglass-landing', { x: 1, y: 3 });
        assert.equal(state.travel, null);
        assert.equal(findTimedTask(state, taskId), null);
        assert.equal(state.player.wallet.coin, 76);
        assert.equal(state.activePoiId, null);
        assert.equal(state.localKnowledge.currentAnchor, null);
        reopen();
        position(state, 'tideglass-landing', { x: 1, y: 3 });
        assert.equal(state.travel, null);
        assert.equal(state.player.wallet.coin, 76);
    } finally {
        if (previousStorage === undefined) delete globalThis.localStorage;
        else globalThis.localStorage = previousStorage;
    }
});
