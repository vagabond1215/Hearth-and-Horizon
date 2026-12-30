import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { getPoiFacility, getProductionTradeOperation } from '../js/text/data/tradeWorkshopCatalog.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getNavigationMode } from '../js/text/systems/localityEngine.js';
import { listReachedVillageWorkshopPois, usesVillageWorkshopAccess } from '../js/text/systems/villageWorkshopAccessEngine.js';
import { collectAvailableWorkstationTags, collectHomeWorkstationTags, getWorkstationTagsForPoi, hasFoodPreparationSurface, hasWorkstationTags } from '../js/text/systems/workstationEngine.js';
import { collectAccessibleFacilities, checkFacilityRequirement } from '../js/text/systems/facilityEngine.js';
import { checkProductionRequirements } from '../js/text/systems/productionEngine.js';

const HALL = 'poi-great-mere-lakesmens-hall';
const SMOKE = 'poi-great-mere-smokehouse-loft';
const DELTA = 'poi-tideglass-smokehouse';
const YARD = 'poi-tideglass-tideworks';
const venues = [
    [HALL, ['workshop']],
    [SMOKE, ['kitchen','workshop']],
    [DELTA, ['kitchen','workshop']],
    [YARD, ['workshop']],
];

function atPoi(id) {
    const state = createIsolatedTestState({ startWorldTimeSeconds: 8 * 3600 });
    const poi = getPointOfInterest(id);
    assert.equal(setPositionAndDiscover(state, poi.placeId, poi.coordinate).ok, true);
    return state;
}

function reached(state, ids) {
    const before = structuredClone(state);
    const points = listReachedVillageWorkshopPois(state);
    assert.deepEqual(points.map(poi => poi.id), ids);
    assert.deepEqual(state, before);
    return points;
}

test('V1b.3a: only an active reached workshop or entered guild contributes its own tags', () => {
    for (const [id, tags] of venues) {
        const state = atPoi(id);
        reached(state, []);
        // Proposed adopted-mode fixture, not a mode switch or ordinary visit.
        state.activePoiId = id;
        const points = reached(state, [id]);
        assert.deepEqual(points.flatMap(getWorkstationTagsForPoi), tags);
        state.activePoiId = null;
        reached(state, []);
    }
});

test('V1b.3a: the co-located hall and smokehouse remain distinct contexts', () => {
    const state = atPoi(HALL);
    assert.deepEqual(getPointOfInterest(HALL).coordinate, getPointOfInterest(SMOKE).coordinate);
    state.localKnowledge.currentAnchor = { type: 'poi', id: HALL, placeId: state.currentPlaceId };
    reached(state, []);
    state.activePoiId = HALL;
    assert.deepEqual(reached(state, [HALL]).flatMap(getWorkstationTagsForPoi), ['workshop']);
    state.activePoiId = SMOKE;
    assert.deepEqual(reached(state, [SMOKE]).flatMap(getWorkstationTagsForPoi), ['kitchen','workshop']);
    state.activePoiId = DELTA;
    reached(state, []);
});

test('V1b.3a: stale position, unrelated services, combat and travel do not grant workshop access', () => {
    for (const [id] of venues) {
        const state = atPoi(id);
        state.activePoiId = id;
        state.position.x = 0;
        reached(state, []);
        state.position.x = getPointOfInterest(id).coordinate.x;
        state.position.placeId = 'mistmere-reedport';
        reached(state, []);
        state.position.placeId = state.currentPlaceId;
        state.activeBattle = { phase: 'active' };
        reached(state, []);
        state.activeBattle = null;
        state.travel = { active: true };
        reached(state, []);
    }
    const merchant = atPoi('poi-great-mere-fishery-exchange');
    merchant.activePoiId = 'poi-great-mere-fishery-exchange';
    reached(merchant, []);
});

test('V1b.3a: generic village station tags do not create classified facilities or food-preparation surfaces', () => {
    for (const [id] of venues) {
        const state = atPoi(id);
        state.activePoiId = id;
        assert.equal(getPoiFacility(id), null);
        assert.deepEqual(collectAccessibleFacilities(state), []);
        assert.equal(hasFoodPreparationSurface(state), false);
        const operation = getProductionTradeOperation('craft-copper-trail-clasp');
        assert.equal(operation.classification, 'pilot');
        assert.equal(checkFacilityRequirement(state, operation).ok, false);
    }
});

test('V1b.3a: adopted workshop identities control actual production station requirements', () => {
    for (const id of ['merewatch-landing','tideglass-landing','brasshaven-market-ring','great-mere-westshore','toString']) {
        assert.equal(usesVillageWorkshopAccess(id), ['merewatch-landing','tideglass-landing'].includes(id));
    }
    const state = atPoi(HALL);
    assert.equal(getNavigationMode(state), 'locality');
    assert.deepEqual(collectAvailableWorkstationTags(state), []);
    state.activePoiId = HALL;
    assert.deepEqual(collectAvailableWorkstationTags(state), ['workshop']);
    assert.equal(checkProductionRequirements(state, 'process-great-mere-clean-perch').workplaceCompatible, false);
    state.activePoiId = SMOKE;
    assert.deepEqual(collectAvailableWorkstationTags(state).sort(), ['kitchen','workshop']);
    assert.equal(checkProductionRequirements(state, 'process-great-mere-clean-perch').workplaceCompatible, true);
    const yard = atPoi(YARD);
    yard.activePoiId = YARD;
    assert.equal(hasWorkstationTags(yard, ['workshop']).ok, true);
    assert.equal(checkProductionRequirements(yard, 'process-delta-clean-eel').workplaceCompatible, false);
});

test('V1b.3a: authored outdoor and installed home surfaces retain existing independent authority', () => {
    const state = createIsolatedTestState();
    assert.equal(setPositionAndDiscover(state, 'great-mere-westshore', { x: 0, y: 4 }).ok, true);
    assert.equal(hasFoodPreparationSurface(state), true);
    assert.equal(hasWorkstationTags(state, ['food-preparation']).ok, true);
    assert.equal(setPositionAndDiscover(state, 'great-mere-westshore', { x: 1, y: 4 }).ok, true);
    assert.equal(hasFoodPreparationSurface(state), false);
    const home = atPoi(YARD);
    home.player.progression.unlockedHomePoints = [home.currentPlaceId];
    home.player.inventoryState.home.placedFurniture = ['joiners-workbench'];
    assert.deepEqual(collectHomeWorkstationTags(home), ['workshop','woodshop']);
    assert.equal(hasWorkstationTags(home, ['woodshop']).ok, true);
    assert.equal(collectAccessibleFacilities(home).some(entry => entry.furnitureId === 'joiners-workbench'), true);
});
