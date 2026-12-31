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
import { appendGameplayOutput, appendOutput } from '../js/text/ui/canvasInput.js';
import { createUiState } from '../js/text/ui/uiState.js';
import { createSceneChronicle, togglePursuitId } from '../js/text/ui/scenePresentation.js';

const model = (state, ui = {}) => createGameViewModel(state, ui);
const mode = state => model(state).scene.presentation.mode;
const render = (state, ui = createUiState()) => renderGameScreen(model(state, ui), ui);
const count = (html, regex) => [...html.matchAll(regex)].length;

test('Game views expose one current page and preserve the character resource projection', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const views = ['scene', 'character', 'spellbook', 'journal', 'codex', 'craft', 'world'];
    for (const activeView of views) {
        const ui = { ...createUiState(), activeView };
        const view = model(state, ui);
        const html = renderGameScreen(view, ui);
        const nav = html.match(/<nav class="primary-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
        assert.deepEqual([...nav.matchAll(/data-view="([^"]+)"/g)].map(match => match[1]), views);
        assert.equal(count(nav, /aria-current="page"/g), 1);
        assert.match(nav, new RegExp(`data-view="${activeView}"[^>]*class="selected" aria-current="page"`));
        const status = html.match(/<header class="game-header unified-header">([\s\S]*?)<\/header>/)[1];
        for (const { id, current, max } of view.character.resources) {
            const name = {hp:'Health',mp:'Mana',tp:'Momentum',st:'Stamina'}[id];
            if (current == null || max == null) continue;
            assert.ok(status.includes(`role="meter" aria-label="${name}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${current}"`));
        }
        assert.doesNotMatch(html, /class="status-column"/);
    }
});

test('Scene follows actual locality, journey, wilderness, work and combat without duplicate controls', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    assert.equal(mode(state), 'settlement');
    let html = render(state);
    assert.equal(count(html, /class="context-bar"/g), 1);
    assert.match(html, /data-view="scene" aria-label="Area"/);
    assert.match(html, /aria-label="Area"/);
    assert.match(html, /class="area-minimap settlement-address-map"/);
    assert.doesNotMatch(html, /data-view="world">World map<\/button>|>Known Places<\/button>|You are here · schematic/);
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

test('Area minimap shows only known addresses, with route detail retained in World', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const ui = createUiState();
    const view = model(state, ui);
    const local = { ...view.information.local, destinations: [
        { name: 'Familiar crossing fixture', navigationState: 'familiar' },
        { name: 'Remembered crossing fixture', navigationState: 'remembered' },
    ], points: [] };
    const html = renderGameScreen({ ...view, information: { ...view.information, local } }, ui);
    const map = html.match(/<aside class="area-minimap settlement-address-map".*?<\/aside>/s)?.[0];
    assert.ok(map);
    assert.equal(count(map, /class="map-cell(?:\s[^"]*)?"/g), view.localityMap.cells.length);
    assert.equal(count(map, /map-current/g), 1);
    assert.doesNotMatch(map, /Familiar crossing fixture|Remembered crossing fixture|data-intent=|<line|<button/);
    assert.doesNotMatch(map, /schematic|not roads|Known locations only/);
    assert.doesNotMatch(render(state), /class="opportunity-group locality-sketch"/);
    assert.match(render(state, createUiState({ activeView: 'world' })), /class="opportunity-group locality-sketch"/);
});

test('Area places map and actions before Current Situation and separated history', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const ui = createUiState();
    appendGameplayOutput(ui, 'You look around the streets.');
    const html = render(state, ui);
    assert.doesNotMatch(html, /area-awareness|Familiar routes|Familiar places|area-heading/);
    assert.doesNotMatch(html, /You find yourself in|>Directory<|immediate-location/);
    assert.ok(html.includes(model(state).scene.description));
    assert.ok(html.indexOf('class="context-bar"') < html.indexOf('class="current-situation"'));
    assert.ok(html.indexOf('class="context-bar"') < html.indexOf('class="scene-focal"'));
    const workspace = html.slice(html.indexOf('<section class="scene-column"'), html.indexOf('</main>'));
    const rail = html.slice(html.indexOf('<aside class="game-rail"'), html.indexOf('<div class="game-content"'));
    assert.doesNotMatch(html, /area-log-column|area-command-column|class="map-column"/);
    assert.equal(count(html, /class="activity-feed-lines"/g), 1);
    assert.match(workspace, /class="scene-map-layout".*class="context-bar".*class="locality-directory".*class="current-situation".*You look around the streets\./s);
    assert.equal(count(workspace, /class="area-minimap settlement-address-map"/g), 1);
    assert.ok(workspace.indexOf('Historical Log') > workspace.indexOf('You look around the streets.'));
    assert.match(workspace, /data-history-toggle aria-expanded="false" aria-controls="scene-history"/);
    assert.match(rail, /aria-label="Game views"/);
    assert.doesNotMatch(html, /class="status-column"/);
    assert.doesNotMatch(rail, /minimap|movement-pad|locality-directory|context-bar|scene-observations|pursuit-panel/);
});

test('Area preserves whole responses, including blank lines and command-like prose, once in order', () => {
    const state = createNewGameState();
    const ui = createUiState();
    appendGameplayOutput(ui, 'First response');
    appendGameplayOutput(ui, 'Second response\n\n> quoted line');
    appendOutput(ui, '> ignored echo');
    const latest = Array.from({ length: 15 }, (_, i) => 'Outcome ' + i);
    appendGameplayOutput(ui, latest.join('\n'));
    ui.activeFeedback = 'Settings saved.';
    assert.deepEqual(model(state, ui).scene.recent, latest);
    assert.doesNotMatch(render(state, ui), /First response|Second response|ignored echo|Settings saved/);
    ui.historyExpanded = true;
    assert.deepEqual(model(state, ui).scene.history, [['First response'], ['Second response', '', '> quoted line']]);
    const html = render(state, ui);
    assert.match(html, /Outcome 0.*Outcome 14.*Historical Log.*First response.*Second response.*&gt; quoted line/s);
    assert.equal(count(html, /Outcome 14/g), 1);
    assert.doesNotMatch(html, /ignored echo/);
});

test('output retention evicts partial earlier responses without exposing fragments', () => {
    const ui = createUiState();
    ui.historyExpanded = true;
    appendGameplayOutput(ui, 'early\nfragment');
    appendGameplayOutput(ui, 'retained');
    appendGameplayOutput(ui, Array(598).fill('line').join('\n'));
    assert.equal(ui.outputLines.length, 600);
    const scene = model(createNewGameState(), ui).scene;
    assert.deepEqual(scene.history, [['retained']]);
    assert.equal(scene.recent.length, 598);
});
