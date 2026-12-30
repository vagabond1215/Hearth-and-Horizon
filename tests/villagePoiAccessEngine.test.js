import { listSemanticEvents } from '../js/text/systems/semanticEventEngine.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getPoiKnowledge, getNpcKnowledge, setCurrentLocalAnchor } from '../js/text/systems/localKnowledgeEngine.js';
import { evaluateVillagePoiAccess, usesVillagePoiAccess } from '../js/text/systems/villagePoiAccessEngine.js';
import { performPoiAction, performVillagePoiInteraction, talkAtCurrentGrid } from '../js/text/systems/poiEngine.js';
import { performLocalityPoiAction } from '../js/text/systems/localityEngine.js';
import { startTimedTask } from '../js/text/systems/timedTaskEngine.js';

const contacts = [
    ['poi-great-mere-fishery-exchange', 'npc-great-mere-essel-wren', 'shop', 5, 15],
    ['poi-great-mere-lakesmens-hall', 'npc-great-mere-jory-tamm', 'guild', 7, 19],
    ['poi-great-mere-ferry-landing', 'npc-great-mere-nara-veil', 'travel', null, null],
    ['poi-tideglass-exchange', 'npc-tideglass-lessa-venn', 'shop', 6, 16],
    ['poi-tideglass-pilot-house', 'npc-tideglass-orin-cade', 'travel', 5, 18],
    ['poi-tideglass-smokehouse', 'npc-tideglass-maela-thorne', 'talk', null, null],
];
const scenery = ['poi-great-mere-smokehouse-loft', 'poi-tideglass-tideworks'];

function atPoi(id, hour = 8) {
    const state = createIsolatedTestState({ startWorldTimeSeconds: hour * 3600 });
    const poi = getPointOfInterest(id);
    assert.equal(setPositionAndDiscover(state, poi.placeId, poi.coordinate).ok, true);
    // Proposed-mode reached context fixture, not a production mode override.
    state.activePoiId = id;
    setCurrentLocalAnchor(state, { type: 'poi', id, placeId: poi.placeId });
    return state;
}

function check(state, action, query, expected = true) {
    const before = structuredClone(state);
    const result = evaluateVillagePoiAccess(state, action, query);
    assert.equal(result.ok, expected);
    assert.deepEqual(state, before);
    return result;
}

test('V1b.3c: reviewed reached contacts support only authored services without route mastery', () => {
    for (const [id, npcId, action] of contacts) {
        const state = atPoi(id);
        const poi = getPointOfInterest(id);
        assert.equal(getPoiKnowledge(state, id), null);
        for (const query of ['', id, poi.name]) {
            const access = check(state, action, query);
            assert.equal(access.poi, poi);
            assert.equal(access.npcId, npcId);
            assert.equal(access.action, action);
        }
        assert.equal(check(state, 'talk', id).npcId, npcId);
        for (const unsupported of ['storage', 'quest', 'companion', 'trust', 'inspect']) {
            assert.equal(check(state, unsupported, id, false).code, 'locality.poi-action-unsupported');
        }
    }
});

test('V1b.3c: co-located scenery and guild require separate active identities', () => {
    const [hall] = contacts[1];
    const smoke = scenery[0];
    const state = atPoi(hall);
    assert.deepEqual(getPointOfInterest(hall).coordinate, getPointOfInterest(smoke).coordinate);
    assert.equal(check(state, 'talk', smoke, false).code, 'locality.poi-not-present');
    state.activePoiId = null;
    assert.equal(check(state, 'guild', hall, false).code, 'locality.poi-not-present');
    state.activePoiId = smoke;
    assert.equal(check(state, 'guild', hall, false).code, 'locality.poi-not-present');
    assert.equal(check(state, 'talk', smoke).action, 'inspect');
    assert.equal(check(state, 'inspect', '').npcId, null);
    for (const id of scenery) assert.equal(check(atPoi(id), 'inspect', id).action, 'inspect');
});

test('V1b.3c: scheduled and unscheduled named residents must actually be available', () => {
    for (const [id, npcId, , opens, closes] of contacts) {
        if (opens !== null) {
            assert.equal(check(atPoi(id, opens - 1), 'talk', id, false).code, 'locality.poi-unavailable-now');
            check(atPoi(id, opens), 'talk', id);
            check(atPoi(id, closes - 1), 'talk', id);
            assert.equal(check(atPoi(id, closes), 'talk', id, false).code, 'locality.poi-unavailable-now');
        } else check(atPoi(id, 23), 'talk', id);
        const state = atPoi(id);
        state.npcs.find(npc => npc.id === npcId).identity.locationId = 'mistmere-reedport';
        assert.equal(check(state, 'talk', id, false).code, 'locality.poi-npc-absent');
        state.npcs = state.npcs.filter(npc => npc.id !== npcId);
        assert.equal(check(state, 'talk', id, false).code, 'locality.poi-npc-absent');
    }
});

test('V1b.3c: stale positions, combat, travel, hands-on work and missing time block service interactions', () => {
    const [id] = contacts[0];
    const state = atPoi(id);
    state.position.x = 0;
    assert.equal(check(state, 'talk', id, false).code, 'locality.poi-not-present');
    state.position.x = 3;
    state.position.placeId = 'mistmere-reedport';
    assert.equal(check(state, 'talk', id, false).code, 'locality.poi-not-present');
    state.position.placeId = state.currentPlaceId;
    state.activeBattle = { phase: 'active' };
    assert.equal(check(state, 'talk', id, false).code, 'locality.in-combat');
    state.activeBattle = null;
    state.travel = { active: true };
    assert.equal(check(state, 'talk', id, false).code, 'locality.travel-active');
    state.travel = null;
    assert.equal(startTimedTask(state, { kind: 'project.labor', channel: 'work:character', durationSeconds: 120, label: 'Work' }).ok, true);
    assert.equal(check(state, 'talk', id, false).code, 'locality.work-active');
    const noTime = atPoi(id);
    delete noTime.worldTime;
    assert.equal(check(noTime, 'talk', id, false).code, 'locality.poi-time-unavailable');
});

test('V1c.1: actual typed and semantic service interactions record exactly once each', () => {
    for (const id of ['merewatch-landing', 'tideglass-landing']) assert.equal(usesVillagePoiAccess(id), true);
    for (const id of ['mistmere-reedport', 'brasshaven-market-ring', 'toString']) assert.equal(usesVillagePoiAccess(id), false);
    for (const [id, npcId] of contacts) {
        const state = atPoi(id);
        const before = structuredClone(state);
        const wrong = contacts.find(entry => entry[0] !== id)[0];
        assert.equal(performLocalityPoiAction(state, wrong, 'talk').ok, false);
        assert.deepEqual(state, before);
        assert.equal(typeof talkAtCurrentGrid(state, id), 'string');
        assert.equal(getPoiKnowledge(state, id).interactionCount, 1);
        assert.equal(getNpcKnowledge(state, npcId).familiarityPoints, 1);
        assert.equal(performLocalityPoiAction(state, id, 'talk').ok, true);
        assert.equal(getPoiKnowledge(state, id).interactionCount, 2);
        assert.equal(getNpcKnowledge(state, npcId).familiarityPoints, 2);
        assert.equal(listSemanticEvents(state, { type: 'locality.poi-used' }).length, 2);
        assert.equal(getPoiKnowledge(state, id).routeMemory, undefined);
        assert.equal(state.worldTime.totalSeconds, 8 * 3600);
        state.activePoiId = null;
        const blocked = structuredClone(state);
        assert.equal(performVillagePoiInteraction(state, 'talk', id).ok, false);
        assert.deepEqual(state, blocked);
    }
});
