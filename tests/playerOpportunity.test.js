import test from 'node:test';
import assert from 'node:assert/strict';
import { learnLocality, moveToKnownLocality, useKnownPoi } from './helpers/localKnowledgeTestSupport.js';

import { getNation } from '../js/text/data/nations.js';
import { getPlace } from '../js/text/data/places.js';
import { createNewGameState } from '../js/text/gameState.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { getEquipmentCatalogEntry } from '../js/text/data/equipmentCatalog.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { getGatheringSourceAvailability } from '../js/text/systems/ecologyEngine.js';
import { startGatheringWork, reconcileGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { moveWithinLocality, performLocalityPoiAction } from '../js/text/systems/localityEngine.js';
import { claimOriginStarterKit } from '../js/text/systems/playerExperienceEngine.js';
import { createPlayerOpportunityModel } from '../js/text/systems/playerOpportunityEngine.js';
import { advanceTravel, startTravel } from '../js/text/systems/travelEngine.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { createUiState, JOURNAL_SECTIONS, matchesJournalSection } from '../js/text/ui/uiState.js';

const ORIGINS = Object.freeze([
    { nationId: 'thornwall', guidePoiId: 'poi-sandoria-s-alaune', departureId: 'thornwall-southgate', destinationId: 'west-elderwood', sourceId: 'source-west-elderwood-amber-resin-grove' },
    { nationId: 'brasshaven', guidePoiId: 'poi-bastok-markets-rabid-wolf', departureId: 'brasshaven-market-ring', destinationId: 'south-redstone-reach', sourceId: 'source-south-redstone-copper-seam' },
    { nationId: 'mistmere', guidePoiId: 'poi-waters-dagoza-beruza', departureId: 'mistmere-reedport', destinationId: 'west-starfen', sourceId: 'source-west-starfen-reedbed' },
]);

function meetGuide(state, guidePoiId) {
    const result = useKnownPoi(state, guidePoiId, 'talk');
    assert.equal(result.ok, true);
}

function opportunity(model, category) {
    return model.entries.find((entry) => entry.category === category);
}

function claimAndEquipStarter(state, origin) {
    meetGuide(state, origin.guidePoiId);
    const starterItemId = getNation(origin.nationId).startingEquipmentIds[0];
    const claimed = claimOriginStarterKit(state);
    assert.equal(claimed.ok, true, claimed.display?.text ?? claimed.reason);
    const carried = state.player.inventory.find((item) => item.templateId === starterItemId || item.id === starterItemId);
    assert.ok(carried, `${origin.nationId} missing claimed ${starterItemId}`);
    assert.match(equipItem(state, starterItemId), /Equipped/);
    return starterItemId;
}

function reachFirstRegion(state, origin, category = 'livelihood') {
    let entry = opportunity(createPlayerOpportunityModel(state), category);
    if (state.currentPlaceId !== origin.departureId) {
        assert.equal(entry.status, 'ready', `${origin.nationId} should expose its named departure locality`);
        assert.equal(entry.action?.intent, 'locality.explore');
        assert.equal(entry.action?.payload.targetPlaceId, origin.departureId);
        const moved = moveToKnownLocality(state, origin.departureId);
        assert.equal(moved.ok, true, moved.message);
        assert.equal(state.currentPlaceId, origin.departureId);
        entry = opportunity(createPlayerOpportunityModel(state), category);
    }

    assert.equal(entry.status, 'ready', `${origin.nationId} should expose regional travel from ${origin.departureId}`);
    assert.equal(entry.action?.intent, 'travel.start');
    assert.equal(entry.action?.payload.destinationId, origin.destinationId);
    const started = startTravel(state, origin.destinationId);
    assert.equal(started.ok, true, started.display?.text ?? started.reason);
    assert.equal(started.data.to, origin.destinationId);
    const advanced = advanceTravel(state, started.data.durationSeconds);
    assert.equal(advanced.completed, true, advanced.reason);
    assert.equal(state.currentPlaceId, origin.destinationId);
}

test('each origin guide issues a real field tool and Journal advances from claim to equip', () => {
    for (const origin of ORIGINS) {
        const state = createNewGameState({ nationId: origin.nationId });
        const starterItemId = getNation(origin.nationId).startingEquipmentIds[0];
        assert.equal(state.player.inventory.some((item) => item.templateId === starterItemId || item.id === starterItemId), false);

        meetGuide(state, origin.guidePoiId);
        let preparation = opportunity(createPlayerOpportunityModel(state), 'preparation');
        assert.equal(preparation.status, 'ready');
        assert.equal(preparation.action?.intent, 'playerExperience.claimStarterKit');

        const claimed = claimOriginStarterKit(state);
        assert.equal(claimed.ok, true, claimed.display?.text ?? claimed.reason);
        assert.ok(state.player.inventory.some((item) => item.templateId === starterItemId || item.id === starterItemId));

        preparation = opportunity(createPlayerOpportunityModel(state), 'preparation');
        assert.equal(preparation.status, 'ready');
        assert.equal(preparation.action?.intent, 'equipment.equip');
        assert.equal(preparation.action?.payload.itemId, starterItemId);
        assert.match(preparation.reason, /Possession alone does not satisfy an equipped-tool requirement/i);

        assert.match(equipItem(state, starterItemId), /Equipped/);
        preparation = opportunity(createPlayerOpportunityModel(state), 'preparation');
        assert.equal(preparation.status, 'complete');
        assert.equal(preparation.action, null);
    }
});

test('first-day opportunities answer what why requirements and persistent progress across all origins', () => {
    for (const origin of ORIGINS) {
        const state = createNewGameState({ nationId: origin.nationId });
        meetGuide(state, origin.guidePoiId);
        const model = createPlayerOpportunityModel(state);

        assert.deepEqual(model.entries.map((entry) => entry.category), ['preparation', 'livelihood', 'training', 'exploration', 'service']);
        assert.ok(model.recommendedOpportunityId);
        for (const entry of model.entries) {
            assert.ok(entry.title.length > 3);
            assert.ok(entry.summary.length > 20);
            assert.ok(entry.reason.length > 20);
            assert.ok(entry.progress.length > 20);
            assert.ok(Array.isArray(entry.requirements));
            assert.ok(['ready', 'blocked', 'active', 'complete', 'available'].includes(entry.status));
        }
    }
});

test('equipping the origin tool opens an honest livelihood route through named locality and regional navigation', () => {
    for (const origin of ORIGINS) {
        const state = createNewGameState({ nationId: origin.nationId });
        claimAndEquipStarter(state, origin);

        const beforeTravel = createPlayerOpportunityModel(state);
        const livelihood = opportunity(beforeTravel, 'livelihood');
        assert.equal(livelihood.status, 'ready');
        if (state.currentPlaceId === origin.departureId) {
            assert.equal(livelihood.action.intent, 'travel.start');
            assert.equal(livelihood.action.payload.destinationId, origin.destinationId);
        } else {
            assert.equal(livelihood.action.intent, 'locality.explore');
            assert.equal(livelihood.action.payload.targetPlaceId, origin.departureId);
        }

        reachFirstRegion(state, origin, 'livelihood');

        const inRegion = createPlayerOpportunityModel(state);
        const regionalLivelihood = opportunity(inRegion, 'livelihood');
        assert.equal(regionalLivelihood.status, 'ready');
        assert.equal(regionalLivelihood.action.intent, 'gathering.start');
        assert.equal(regionalLivelihood.action.payload.sourceId, origin.sourceId);
        const gathering = startGatheringWork(state, origin.sourceId);
        assert.equal(gathering.ok, true, gathering.display?.text ?? gathering.reason);
        assert.equal(opportunity(createPlayerOpportunityModel(state), 'livelihood').status, 'active');
    }
});

test('regional training opportunity points only at an enemy authored for the current place', () => {
    for (const origin of ORIGINS) {
        const state = createNewGameState({ nationId: origin.nationId });
        claimAndEquipStarter(state, origin);
        reachFirstRegion(state, origin, 'training');

        const training = opportunity(createPlayerOpportunityModel(state), 'training');
        assert.equal(training.status, 'ready', `${origin.nationId} training should be ready in ${origin.destinationId}`);
        assert.equal(training.action.intent, 'combat.encounter');
        assert.ok(state.enemies.some((enemy) => enemy.id === training.action.payload.enemyId));
        const place = getPlace(state.currentPlaceId);
        assert.ok(place.spawnRules.some((rule) => rule.enemyId === training.action.payload.enemyId));
    }
});

test('Journal renders actionable opportunity cards and advances from collection to equipment preparation', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    meetGuide(state, 'poi-sandoria-s-alaune');
    const uiState = createUiState({ screen: 'game', activeView: 'journal' });
    let html = renderGameScreen(createGameViewModel(state, uiState), uiState);

    assert.match(html, /Journal/);
    assert.match(html, /Suggested next/);
    assert.doesNotMatch(html, /<strong>Why:<\/strong>/);
    assert.match(html, /<details class="opportunity-details">/);
    assert.match(html, /<summary>Details<\/summary>/);
    assert.match(html, /<strong>Progress:<\/strong>/);
    assert.match(html, /data-opportunity-action=/);
    assert.match(html, /Collect Field Knife/);
    assert.doesNotMatch(html, /Quest and commitment records will appear here/i);

    assert.equal(claimOriginStarterKit(state).ok, true);
    html = renderGameScreen(createGameViewModel(state, uiState), uiState);
    assert.match(html, /Equip Field Knife/);
});

test('Craft view keeps unknown settlement services hidden until the locality is learned', () => {
    const state = createNewGameState();
    const uiState = createUiState({ screen: 'game', activeView: 'craft' });
    let html = renderGameScreen(createGameViewModel(state, uiState), uiState);

    assert.match(html, /aria-label="Craft"/);
    assert.match(html, /Workshop work/i);
    assert.match(html, /Trade/i);
    assert.doesNotMatch(html, /data-view-section="recovery"|craft-recovery-heading/);
    assert.doesNotMatch(html, /data-service-action=/);
    assert.match(html, /No merchant is known here yet/i);

    learnLocality(state);
    html = renderGameScreen(createGameViewModel(state, uiState), uiState);
    assert.match(html, /data-service-action=/);
    assert.doesNotMatch(html, /data-command="production"/i);
    assert.doesNotMatch(html, /canonical timed work|not implemented yet/i);
});

test('Journal guide toggle hides optional help but retains notices, requirements and actions', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    meetGuide(state, 'poi-sandoria-s-alaune');
    const ui = createUiState({ activeView: 'journal' });
    const model = createGameViewModel(state, ui);
    const enabled = renderGameScreen(model, ui);
    const disabled = renderGameScreen(model, { ...ui, journalGuideTips: false });
    assert.match(enabled, /journal-view/);
    assert.match(enabled, /Guide tips: On/);
    assert.match(enabled, /class="opportunity-help"/);
    assert.match(disabled, /Guide tips: Off/);
    assert.doesNotMatch(disabled, /class="opportunity-help"/);
    assert.doesNotMatch(disabled, /Useful work builds practice and gives you material/);
    for (const html of [enabled, disabled]) {
        assert.match(html, /class="journal-card-heading"/);
        assert.match(html, /class="opportunity-details"/);
        assert.match(html, /data-opportunity-action=/);
        assert.match(html, /Amber Resin Grove/);
    }
    assert.deepEqual([...enabled.matchAll(/data-opportunity-action="([^"]+)"/g)].map(m => m[1]), [...disabled.matchAll(/data-opportunity-action="([^"]+)"/g)].map(m => m[1]));
});


test('Journal section navigation replaces the redundant page heading and filters known notices only', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    meetGuide(state, 'poi-sandoria-s-alaune');
    const ui = createUiState({ activeView: 'journal' });
    const model = createGameViewModel(state, ui);
    const entries = model.opportunities.entries;
    const actions = (html) => [...html.matchAll(/data-opportunity-action="([^"]+)"/g)].map(m => m[1]).sort();
    const all = renderGameScreen(model, ui);
    assert.match(all, /aria-label="Journal sections"/);
    assert.doesNotMatch(all, /<h1>Journal<\/h1>/);
    assert.doesNotMatch(all, /No timed activity is currently underway/);
    assert.equal(ui.journalSection, 'all');
    assert.equal(createUiState({ journalSection: 'unknown' }).journalSection, 'all');
    for (const section of JOURNAL_SECTIONS) {
        const html = renderGameScreen(model, { ...ui, journalSection: section.id });
        const expected = entries.filter(entry => matchesJournalSection(entry, section.id));
        assert.match(html, new RegExp('data-journal-section="' + section.id + '" aria-pressed="true"'));
        assert.deepEqual(actions(html), expected.filter(entry => entry.action).map(entry => entry.id).sort());
    }
    for (const entry of entries) {
        assert.ok(JOURNAL_SECTIONS.slice(1).some(section => matchesJournalSection(entry, section.id)), entry.id);
    }
    const work = renderGameScreen(model, { ...ui, journalSection: 'work', journalGuideTips: false });
    assert.match(work, /Amber Resin Grove/);
    assert.doesNotMatch(work, /class="opportunity-help"/);
    assert.doesNotMatch(work, /class="journal-card-heading"><strong>Collect Field Knife/);
    assert.deepEqual(actions(renderGameScreen(model, ui)), actions(all));
});


test('compact primary views retain known actions and meaningful sections without repeated page headings', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    meetGuide(state, 'poi-sandoria-s-alaune');
    const render = (activeView, viewSections = {}) => {
        const ui = createUiState({ activeView, viewSections });
        return renderGameScreen(createGameViewModel(state, ui), ui);
    };
    for (const view of ['scene', 'character', 'spellbook', 'codex', 'craft', 'world']) {
        const html = render(view);
        assert.match(html, new RegExp('aria-label="' + (view === 'scene' ? 'Area' : view[0].toUpperCase() + view.slice(1)) + '"'));
        assert.doesNotMatch(html, /<h1>/);
        assert.doesNotMatch(html, /Open Journal/);
    }
    const character = render('character', { character: 'inventory' });
    assert.match(character, /<h2>Carried<\/h2>/);
    assert.doesNotMatch(character, /<h2>Equipped<\/h2>/);
    assert.doesNotMatch(character, /<h2>Skills<\/h2>/);
    assert.match(character, /data-view-section="inventory" aria-pressed="true"/);
    const craft = render('craft', { craft: 'trade' });
    assert.match(craft, /craft-trade-heading/);
    assert.doesNotMatch(craft, /craft-work-heading/);
    const codex = render('codex', { codex: 'contacts' });
    assert.match(codex, /Known contacts &amp; places/);
    assert.doesNotMatch(codex, /<h2>Visited places<\/h2>/);
    const all = render('character');
    assert.match(all, /<h2>Equipped<\/h2>/);
    assert.match(all, /<h2>Skills<\/h2>/);
});


test('West Starfen meal ingredients expose local Journal work with authoritative equipment and stock gates', () => {
    const origin = ORIGINS.find(entry => entry.nationId === 'mistmere');
    const state = createNewGameState({ nationId: origin.nationId, startWorldTimeSeconds: 8 * 3600 });
    const fishId = 'source-west-starfen-silverfin-water';
    const kelpId = 'source-west-starfen-bluekelp-pool';
    const card = id => createPlayerOpportunityModel(state).entries.find(entry => entry.id === 'fieldwork-' + id);
    const uiState = createUiState({ screen: 'game', activeView: 'journal' });
    const html = () => renderGameScreen(createGameViewModel(state, uiState), uiState);
    claimAndEquipStarter(state, origin);
    assert.equal(card(fishId), undefined);
    assert.equal(card(kelpId), undefined);
    reachFirstRegion(state, origin);
    assert.equal(card(kelpId).status, 'ready');
    assert.equal(card(fishId).status, 'blocked');
    assert.match(card(fishId).blockers.join(' '), /fishing/i);
    assert.match(html(), /Gather · Bluekelp Pool/);
    assert.doesNotMatch(html(), /Fish · Silverfin Shallows/);
    const rod = getEquipmentCatalogEntry('marsh-rod');
    assert.ok(rod);
    assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', rod).ok, true);
    assert.equal(card(fishId).status, 'blocked');
    assert.match(equipItem(state, 'marsh-rod'), /Equipped/);
    assert.equal(card(kelpId).status, 'blocked');
    assert.equal(card(fishId).status, 'ready');
    assert.match(html(), /Fish · Silverfin Shallows/);
    const before = getGatheringSourceAvailability(state, fishId).availableUnits;
    const next = card(fishId).action;
    const started = startGatheringWork(state, next.payload.sourceId, { quantity: next.payload.quantity });
    assert.equal(started.ok, true, JSON.stringify(started.data));
    assert.equal(card(fishId).status, 'active');
    assert.equal(card(fishId).action.intent, 'activity.advanceToCompletion');
    assert.equal(getGatheringSourceAvailability(state, fishId).availableUnits, before);
    advanceWorldTime(state, started.data.task.durationSeconds);
    assert.equal(reconcileGatheringWork(state)[0].ok, true);
    assert.equal(getGatheringSourceAvailability(state, fishId).availableUnits, before - 1);
    assert.equal(card(fishId).status, 'ready');
    assert.equal(reconcileGatheringWork(state).length, 0);
});
