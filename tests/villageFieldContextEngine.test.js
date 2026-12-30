import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { listCanonicalGatheringSources, listCanonicalPopulations } from '../js/text/data/ecologyRegistry.js';
import { getVillageLandApproach } from '../js/text/data/villageLandApproachCatalog.js';
import { createEnemy } from '../js/text/entities/entityFactory.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getNavigationMode } from '../js/text/systems/localityEngine.js';
import { getVillageFieldContextBlocker, isVillageOutdoorFieldContext, usesVillageFieldContext } from '../js/text/systems/villageFieldContextEngine.js';
import { checkGatheringWorkRequirements } from '../js/text/systems/gatheringWorkEngine.js';
import { getGatheringSourceAvailability } from '../js/text/systems/ecologyEngine.js';
import { listPopulationEncounterOptions } from '../js/text/systems/populationEncounterEngine.js';
import { createDefeatedEnemyResourceOpportunity } from '../js/text/systems/resourceOpportunityEngine.js';
import { createCampaignRecoveryModel } from '../js/text/systems/campaignRecoveryEngine.js';
import { createContextualActions } from '../js/text/ui/gameViewModel.js';

const villages = [
    ['merewatch-landing', 'poi-great-mere-lakesmens-hall', 'great-mere-westshore', 'source-great-mere-silver-perch-shoal'],
    ['tideglass-landing', 'poi-tideglass-smokehouse', 'starfen-brackish-coast', 'source-delta-tide-oyster-bed'],
];

function at(placeId, coordinate) {
    const state = createIsolatedTestState({ startWorldTimeSeconds: 12 * 3600 });
    assert.equal(setPositionAndDiscover(state, placeId, coordinate).ok, true);
    return state;
}

function outdoor(state, expected) {
    const before = structuredClone(state);
    assert.equal(isVillageOutdoorFieldContext(state), expected);
    assert.deepEqual(state, before);
}

function fieldActions(state) {
    return createContextualActions(state, null, { entries: [], recommendedOpportunityId: null }, { entries: [] })
        .filter(action => ['gathering.start', 'population.encounter', 'resource.recovery.start'].includes(action.intent));
}

test('V1b.3b: proposed outdoor context admits valid arrivals and reached land markers', () => {
    for (const [id] of villages) {
        const approach = getVillageLandApproach(id);
        const state = at(id, approach.coordinate);
        outdoor(state, true);
        state.activePoiId = approach.id;
        outdoor(state, true);
        state.position.x = 0;
        outdoor(state, false);
        state.activePoiId = null;
        outdoor(state, true);
    }
});

test('V1b.3b: indoor or unrelated active venues, invalid position, combat and travel exclude field context', () => {
    for (const [id, venueId] of villages) {
        const state = at(id, getPointOfInterest(venueId).coordinate);
        state.activePoiId = venueId;
        outdoor(state, false);
        state.activePoiId = null;
        state.position.placeId = 'mistmere-reedport';
        outdoor(state, false);
        state.position.placeId = id;
        const x = state.position.x;
        state.position.x = 99;
        outdoor(state, false);
        state.position.x = x;
        state.activeBattle = { phase: 'active' };
        outdoor(state, false);
        state.activeBattle = null;
        state.travel = { active: true };
        outdoor(state, false);
    }
});

test('V1b.3b: adopted policy uses settlement recovery and outdoor field gate', () => {
    for (const [id, venueId, shore] of villages) {
        const state = at(id, getPointOfInterest(venueId).coordinate);
        assert.equal(usesVillageFieldContext(id), true);
        assert.equal(getNavigationMode(state), 'locality');
        assert.equal(createCampaignRecoveryModel(state).mode, 'recovery.settlement');
        state.activePoiId = venueId;
        assert.ok(getVillageFieldContextBlocker(state, id));
        assert.ok(getVillageFieldContextBlocker(state, shore));
    }
    for (const id of ['brasshaven-market-ring', 'great-mere-westshore', 'starfen-brackish-coast', 'toString']) {
        assert.equal(usesVillageFieldContext(id), false);
    }
});

test('V1b.3b: current village field actions use only existing local ecology and actual recorded resources', () => {
    for (const [id] of villages) {
        const state = at(id, getVillageLandApproach(id).coordinate);
        const localSources = new Set(listCanonicalGatheringSources().filter(s => s.placeId === id).map(s => s.id));
        const localPopulations = new Set(listCanonicalPopulations().filter(p => p.placeId === id).map(p => p.id));
        const ecology = structuredClone(state.ecology);
        const options = fieldActions(state);
        assert.deepEqual(state.ecology, ecology, 'menu preview must not initialize ecology pools');
        for (const option of options) {
            if (option.intent === 'gathering.start') assert.ok(localSources.has(option.payload.sourceId));
            else if (option.intent === 'population.encounter') assert.ok(localPopulations.has(option.payload.populationId));
            else assert.fail('Fresh character has no recorded resource opportunities');
        }
        const enemy = createEnemy({ id: 'enemy-test-field-hare', name: 'Test Hare', family: 'hare', ecosystem: 'beast',
            zoneId: id, level: 1, lootTableId: 'starterBeast' });
        // Controlled existing resource-opportunity fixture, not new authored village wildlife.
        const local = createDefeatedEnemyResourceOpportunity(state, enemy, { placeId: id });
        const remote = createDefeatedEnemyResourceOpportunity(state, enemy, { placeId: 'great-mere-westshore' });
        assert.equal(local.ok, true);
        assert.equal(remote.ok, true);
        const recovery = fieldActions(state).filter(action => action.intent === 'resource.recovery.start');
        assert.ok(recovery.some(action => action.payload.opportunityId === local.data.opportunity.id));
        assert.equal(recovery.some(action => action.payload.opportunityId === remote.data.opportunity.id), false);
        state.activePoiId = villages.find(v => v[0] === id)[1];
        assert.equal(fieldActions(state).length, 0);
    }
});

test('V1b.3b: shore gathering and population menus retain actual place and activity eligibility', () => {
    for (const [id, , shore, sourceId] of villages) {
        const state = at(shore, { x: 0, y: 4 });
        const availability = getGatheringSourceAvailability(structuredClone(state), sourceId);
        assert.ok(availability);
        const options = fieldActions(state);
        assert.equal(options.some(action => action.intent === 'gathering.start' && action.payload.sourceId === sourceId), availability.active);
        const populationIds = listPopulationEncounterOptions(structuredClone(state)).map(entry => entry.populationId);
        assert.deepEqual(options.filter(action => action.intent === 'population.encounter').map(action => action.payload.populationId), populationIds);
        assert.equal(getNavigationMode(state), 'exploration');
        assert.equal(setPositionAndDiscover(state, id, getVillageLandApproach(id).coordinate).ok, true);
        assert.equal(checkGatheringWorkRequirements(state, sourceId).ok, false);
        assert.equal(fieldActions(state).some(action => action.payload.sourceId === sourceId), false);
    }
});
