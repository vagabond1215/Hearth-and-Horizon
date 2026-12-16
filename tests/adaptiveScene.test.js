import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { useKnownPoi, reachPoi } from './helpers/localKnowledgeTestSupport.js';
import { enterLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { claimOriginStarterKit } from '../js/text/systems/playerExperienceEngine.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { acceptCommitment } from '../js/text/systems/commitmentEngine.js';
import { startTravel } from '../js/text/systems/travelEngine.js';
import { startGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { startEncounter } from '../js/text/systems/combatActionEngine.js';
import { startCampaignRecovery } from '../js/text/systems/campaignRecoveryEngine.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';
import { createUiState } from '../js/text/ui/uiState.js';
import { createSceneChronicle, createAreaAwareness, togglePursuitId } from '../js/text/ui/scenePresentation.js';

const model = (state, ui = {}) => createGameViewModel(state, ui);
const mode = state => model(state).scene.presentation.mode;
const render = (state, ui = createUiState()) => renderGameScreen(model(state, ui), ui);
const count = (html, regex) => [...html.matchAll(regex)].length;

test('Scene follows actual locality, journey, wilderness, work and combat without duplicate controls', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    assert.equal(mode(state), 'settlement');
    let html = render(state);
    assert.equal(count(html, /class="context-bar"/g), 1);
    assert.match(html, /data-view="scene"[^>]*>Area<\/button>/);
    assert.match(html, /aria-label="Area"/);
    assert.match(html, /class="area-minimap"/);
    assert.match(html, /data-view="world">World map<\/button>/);
    assert.equal(count(html, /<svg class="minimap"/g), 0);
    assert.equal(model(state).scene.presentation.weather, null);
    assert.doesNotMatch(render(state, createUiState({ journalGuideTips: false })), /class="scene-guide"/);
    assert.equal(useKnownPoi(state, 'poi-sandoria-s-alaune', 'talk').ok, true);
    assert.equal(claimOriginStarterKit(state).ok, true);
    assert.match(equipItem(state, 'field-knife'), /Equipped/);
    assert.equal(acceptCommitment(state, 'commitment-thornwall-sweetroot-return').ok, true);
    assert.equal(startTravel(state, 'west-elderwood').ok, true);
    assert.equal(mode(state), 'travel');
    html = render(state);
    assert.match(html, /scene-route/);
    assert.match(html, /Finish Journey/);
    assert.equal(count(html, /class="panel activity-panel"/g), 1);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(mode(state), 'wilderness');
    html = render(state);
    assert.equal(count(html, /<svg class="minimap"/g), 1);
    assert.equal(count(html, /aria-label="Movement controls"/g), 1);
    assert.match(html, /scene-map-central/);
    assert.equal(startGatheringWork(state, 'source-west-elderwood-sweetroot-patch', { quantity: 2 }).ok, true);
    assert.equal(mode(state), 'activity');
    assert.equal(count(render(state), /class="panel activity-panel"/g), 1);
    assert.doesNotMatch(render(state), /<svg class="minimap"|aria-label="Movement controls"/);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(mode(state), 'wilderness');
    const chronicle = createSceneChronicle(state);
    assert.ok(chronicle.some(row => /reached West Elderwood/i.test(row.text)));
    assert.ok(chronicle.some(row => /yielded 2 .*Sweetroot/i.test(row.text)));
    assert.deepEqual(createSceneChronicle(state), chronicle);
    const training = model(state).opportunities.entries.find(entry => entry.category === 'training' && entry.action?.intent === 'combat.encounter');
    assert.ok(training);
    assert.equal(startEncounter(state, training.action.payload.enemyId).ok, true);
    assert.equal(mode(state), 'combat');
    const battle = model(state).scene.presentation.combat;
    assert.ok(battle.combatants.some(actor => actor.side === 'enemy' && actor.hp === null));
    html = render(state);
    assert.match(html, /data-scene-mode="combat"/);
    assert.match(html, /Engagement/);
    assert.equal(count(html, /class="context-bar"/g), 1);
    assert.doesNotMatch(html, /<svg class="minimap"/);
});

test('Rest becomes the scene focal activity and pursues no hidden state', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    state.player.resources.hp = 1;
    assert.equal(startCampaignRecovery(state, 'recovery.settlement').ok, true);
    assert.equal(mode(state), 'activity');
    assert.match(render(state), /Rest in safety/);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(mode(state), 'settlement');
    assert.ok(createSceneChronicle(state).some(row => /rest in safety/.test(row.text)));
});

test('Pursuits are optional bounded known-record filters, with no hidden objective or gameplay mutation', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const entries = model(state).opportunities.entries;
    const known = entries.find(entry => entry.status !== 'complete' && !['recovery','day-review'].includes(entry.category));
    assert.ok(known);
    assert.deepEqual(togglePursuitId([], entries, 'unknown'), []);
    const pinned = togglePursuitId([], entries, known.id);
    assert.deepEqual(pinned, [known.id]);
    const ui = createUiState({ pinnedPursuitIds: pinned });
    assert.deepEqual(model(state, ui).scene.presentation.pursuits.map(entry => entry.id), pinned);
    assert.match(render(state, ui), /Current pursuits/);
    assert.doesNotMatch(render(state), /Current pursuits/);
    assert.deepEqual(togglePursuitId(pinned, entries, known.id), []);
    assert.equal(createUiState({ pinnedPursuitIds: ['a','b','a','c','d'] }).pinnedPursuitIds.length, 3);
    const journal = createUiState({ activeView: 'journal', journalSection: 'chronicle' });
    assert.doesNotMatch(render(state, journal), /data-opportunity-action=/);
});

test('A reached entrance and an entered venue are distinct Scene observations', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    // A guild has a real entry transition; an outdoor vendor does not.
    const poi = reachPoi(state, 'poi-sandoria-s-faulpie');
    assert.equal(state.activePoiId, null);
    assert.equal(mode(state), 'settlement');
    assert.equal(model(state).scene.presentation.entrance.id, poi.id);
    assert.match(render(state), /entrance to Edrin Bale/);
    assert.equal(enterLocalityPoi(state, poi.id).ok, true);
    assert.equal(mode(state), 'venue');
    assert.equal(model(state).scene.presentation.venue.id, poi.id);
    assert.match(render(state), /scene-venue-name">Edrin Bale/);
    assert.equal(leaveLocalityPoi(state).ok, true);
    assert.equal(mode(state), 'settlement');
    assert.equal(model(state).scene.presentation.entrance.id, poi.id);
    const vendor = reachPoi(state, 'poi-sandoria-s-corua');
    assert.equal(mode(state), 'venue');
    assert.equal(model(state).scene.presentation.venue.id, vendor.id);
    assert.equal(leaveLocalityPoi(state).ok, true);
    assert.equal(mode(state), 'settlement');
    assert.equal(model(state).scene.presentation.entrance, null);
    assert.doesNotMatch(render(state), /entrance to Nessa Woodmere/);
});

test('Disappeared pursuit references cannot prevent pinning a known pursuit', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const ui = createUiState({ activeView: 'journal', pinnedPursuitIds: ['expired-a','expired-b','expired-c'] });
    const view = model(state, ui);
    assert.deepEqual(view.scene.presentation.pursuits, []);
    assert.doesNotMatch(renderGameScreen(view, ui), /disabled title="Unpin a pursuit first"/);
    const known = view.opportunities.entries.find(entry => entry.status !== 'complete' && !['recovery','day-review'].includes(entry.category));
    assert.deepEqual(togglePursuitId(ui.pinnedPursuitIds, view.opportunities.entries, known.id), [known.id]);
});

test('Area minimap omits remembered routes and keeps the detailed map in World', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const ui = createUiState();
    const view = model(state, ui);
    const local = { ...view.information.local, destinations: [
        { name: 'Familiar crossing fixture', navigationState: 'familiar' },
        { name: 'Remembered crossing fixture', navigationState: 'remembered' },
    ], points: [] };
    const html = renderGameScreen({ ...view, information: { ...view.information, local } }, ui);
    const map = html.match(/<aside class="area-minimap".*?<\/aside>/s)?.[0];
    assert.ok(map);
    assert.match(map, /Familiar crossing fixture/);
    assert.doesNotMatch(map, /Remembered crossing fixture|data-intent=/);
    assert.doesNotMatch(render(state), /class="opportunity-group locality-sketch"/);
    assert.match(render(state, createUiState({ activeView: 'world' })), /class="opportunity-group locality-sketch"/);
});

test('Area awareness uses only familiar routes and current venue service status', () => {
    const time = { day: 3, hour: 9, minute: 7 };
    const local = { mode: 'locality', destinations: [{ navigationState: 'familiar' }, { navigationState: 'remembered' }], points: [{ navigationState: 'sighted' }] };
    const before = JSON.stringify(local);
    const rows = Object.fromEntries(createAreaAwareness({ mode: 'settlement', time, local }).map(row => [row.label, row.value]));
    assert.deepEqual(rows, { 'Local time': 'Day 3 · 09:07', 'At present': 'Local streets', 'Familiar routes': '1 district crossing', 'Familiar places': '0' });
    assert.equal(JSON.stringify(local), before);
    const venue = { name: 'Known workshop', availability: { scheduled: true, available: false } };
    const inside = Object.fromEntries(createAreaAwareness({ mode: 'venue', time, local, venue }).map(row => [row.label, row.value]));
    assert.equal(inside['Service here'], 'Unavailable now');
    assert.equal(inside['At present'], 'Known workshop');
    const state = createNewGameState({ nationId: 'thornwall' });
    assert.match(render(state), /aria-label="Area awareness"/);
    assert.match(render(state), /Familiar routes/);
});
