import test from 'node:test';
import assert from 'node:assert/strict';
import { learnLocality, reachPoi } from './helpers/localKnowledgeTestSupport.js';

import { createNewGameState } from '../js/text/gameState.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { createGuidedCreatorState } from '../js/text/systems/characterCreationModel.js';
import { renderCreatorScreen, renderDomApp, renderGameScreen } from '../js/text/ui/domRenderer.js';
import { createContextualActions, createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { appendGameplayOutput, appendOutput } from '../js/text/ui/canvasInput.js';
import { createUiState } from '../js/text/ui/uiState.js';

test('DOM dialogs are named siblings of the inert screen and keep account fields editable', () => {
    const state = createNewGameState();
    for (const [modal, title, field] of [
        ['mainMenu', 'Menu'], ['settings', 'Settings'], ['login', 'Choose Account'],
        ['createAccount', 'Create Local Account', 'accountName'], ['loginPassword', 'Login', 'password'],
    ]) {
        const screen = ['mainMenu', 'settings'].includes(modal) ? 'game' : 'menu';
        const session = { loggedIn: screen === 'game', accounts: [] };
        const uiState = createUiState({ screen, modal });
        const html = renderDomApp({ state, uiState, session });
        assert.ok(html.includes('<div inert>'));
        assert.match(html, /<\/div>\s*<div class="modal-backdrop(?: [^"]*)?"/);
        assert.ok(html.includes('role="dialog" aria-modal="true" aria-labelledby="modal-title"'));
        assert.ok(html.includes(`<h2 id="modal-title">${title}</h2>`));
        assert.ok(html.includes('data-intent="ui.modal.close"'));
        if (field) assert.match(html, new RegExp(`<input[^>]*data-modal-field="${field}"`));
        const closed = renderDomApp({ state, uiState: { ...uiState, modal: null }, session });
        assert.doesNotMatch(closed, /<div inert>|role="dialog"/);
    }
});

test('local account creation warns against real passwords before entry', () => {
    const state = createNewGameState();
    const uiState = createUiState({ screen: 'menu', modal: 'createAccount' });
    const html = renderDomApp({ state, uiState, session: { loggedIn: false, accounts: [] } });
    assert.match(html, /id="local-account-warning"[^>]*>This pre-alpha local profile is not secure authentication\. Use a throwaway passphrase, never a real password\./);
    assert.match(html, /<input[^>]*data-modal-field="password"[^>]*aria-describedby="local-account-warning"/);
    assert.ok(html.indexOf('id="local-account-warning"') < html.indexOf('data-modal-field="password"'));
});

test('semantic game view model presents safe settlement locality status and context without parsing command prose', () => {
    const state = createNewGameState({ name: 'Lark' });
    const uiState = createUiState({
        screen: 'game',
    });
    appendOutput(uiState, '> look');
    appendGameplayOutput(uiState, 'A road bell sounds.');
    appendOutput(uiState, '');
    appendOutput(uiState, '> stats');
    appendGameplayOutput(uiState, 'Attributes:\nSTR 12');
    uiState.historyExpanded = true;

    const model = createGameViewModel(state, uiState);

    assert.equal(model.scene.title, 'Thornwall Southgate');
    assert.equal(model.header.placeName, 'Thornwall Southgate');
    assert.match(model.header.worldTime, /^Day 1,/);
    assert.equal(model.header.coordinate, 'Local streets');
    assert.equal(model.character.name, 'Lark');
    assert.equal(model.character.resources.length, 3);
    assert.equal(model.character.attributes.length, 7);
    assert.equal(model.navigation.mode, 'locality');
    assert.equal(model.map, null);
    assert.deepEqual(model.movement, []);
    assert.deepEqual(model.navigation.destinations, [], 'fresh locality arrival must not enumerate adjacent districts');
    assert.deepEqual(model.scene.recent, ['Attributes:', 'STR 12']);
    assert.deepEqual(model.scene.history, [['A road bell sounds.']]);
    assert.equal(model.scene.recent.some((line) => line.startsWith('> ')), false);
});

test('settlement context actions progressively disclose learned destinations and current interactions', () => {
    const state = createNewGameState({ name: 'Lark' });
    let model = createGameViewModel(state, createUiState({ screen: 'game' }));

    assert.ok(model.actionMenu.quick.length <= 6);
    assert.deepEqual(new Set([...model.actionMenu.quick, ...model.actionMenu.groups.flatMap(group => group.actions)]), new Set(model.contextualActions));
    assert.equal(model.contextualActions[0].intent, 'locality.look');
    assert.equal(model.contextualActions[1].intent, 'locality.explore');
    assert.equal(model.contextualActions.some((action) => action.intent === 'locality.move'), false);
    assert.equal(model.contextualActions.some((action) => action.intent === 'locality.poi'), false);

    learnLocality(state);
    model = createGameViewModel(state, createUiState({ screen: 'game' }));
    assert.ok(model.contextualActions.some((action) => action.intent === 'locality.move'));
    assert.ok(model.contextualActions.some((action) => action.intent === 'locality.poi.visit'));

    reachPoi(state, 'poi-sandoria-s-ashene');
    model = createGameViewModel(state, createUiState({ screen: 'game' }));
    assert.ok(model.contextualActions.some((action) => action.intent === 'locality.poi'));
    assert.equal(model.contextualActions.some((action) => action.label === 'Character'), false);
    assert.equal(model.contextualActions.some((action) => action.label === 'Validate'), false);
});

test('travel context exposes semantic finish and stop actions without routing an incomplete travel command', () => {
    const state = createNewGameState({ name: 'Lark' });
    state.travel = { active: true };
    const actions = createContextualActions(state, []);

    assert.deepEqual(actions.map((action) => action.label), ['Finish Journey', 'Stop Travel']);
    assert.equal(actions[0].intent, 'activity.advanceToCompletion');
    assert.equal(actions[1].intent, 'navigation.stop');
    assert.equal(actions.some((action) => action.payload?.command === 'travel'), false);
});

test('DOM game shell omits exploration map and compass in safe settlement locality mode', () => {
    const state = createNewGameState({ name: 'Lark' });
    const uiState = createUiState({ screen: 'game', activeView: 'scene' });
    const html = renderGameScreen(createGameViewModel(state, uiState), uiState, { displayName: 'Local Player' });

    assert.match(html, /Thornwall Southgate/);
    assert.match(html, /aria-label="Context actions"/);
    assert.match(html, /Search what you know or can do/);
    assert.match(html, /class="header-disclosure character-heading"/);
    assert.doesNotMatch(html, /class="status-column"/);
    assert.doesNotMatch(html, /Local Map/);
    assert.doesNotMatch(html, /<svg class="minimap"/);
    assert.doesNotMatch(html, /aria-label="Movement controls"/);
    assert.doesNotMatch(html, /Output Log/);
    assert.doesNotMatch(html, /Command Chips/);
});

test('DOM game shell retains discovery-safe map and movement controls in wilderness exploration mode', () => {
    const state = createNewGameState({ name: 'Lark' });
    setPositionAndDiscover(state, 'west-elderwood', { x: 4, y: 4 });
    const uiState = createUiState({ screen: 'game', activeView: 'scene' });
    const html = renderGameScreen(createGameViewModel(state, uiState), uiState, { displayName: 'Local Player' });

    const workspace = html.slice(html.indexOf('<div class="game-content"'));
    const rail = html.slice(html.indexOf('<aside class="game-rail"'), html.indexOf('<div class="game-content"'));
    assert.match(workspace, /data-scene-mode="wilderness".*class="scene-map-layout".*class="area-field-minimap".*class="context-bar".*class="movement-pad".*class="current-situation".*Historical Log/s);
    assert.match(rail, /aria-label="Game views"/);
    assert.doesNotMatch(html, /class="status-column"/);
    assert.doesNotMatch(rail, /minimap|data-move|locality-directory|context-bar|scene-observations/);
    assert.match(html, /class="area-field-minimap" aria-label="Local minimap"/);
    assert.match(html, /<svg class="minimap"/);
    assert.doesNotMatch(html, /1 places traced/);
    assert.match(html, /aria-label="Movement controls"/);
    assert.doesNotMatch(html, /G-10|A-M|1\/32 explored/);
});

test('single-screen creator exposes all foundational choices and a live summary without wizard navigation', () => {
    const uiState = createUiState({
        screen: 'creator',
        creator: createGuidedCreatorState({ name: 'Lark', raceId: 'human', nationId: 'thornwall', mainJobId: 'vanguard' }),
    });
    const html = renderCreatorScreen(uiState, { displayName: 'Local Player' });

    assert.match(html, />Ancestry</);
    assert.match(html, />Sex</);
    assert.match(html, />Origin</);
    assert.match(html, />Starting Discipline</);
    assert.match(html, /Starting Profile/);
    assert.match(html, /Create Character/);
    assert.match(html, /initial training/i);
    assert.doesNotMatch(html, />Continue</);
    assert.doesNotMatch(html, />Back</);
    assert.doesNotMatch(html, /Review Character/);
});

test('DOM creator descriptions are native wrapping content rather than pre-truncated canvas labels', () => {
    const uiState = createUiState({ screen: 'creator', creator: createGuidedCreatorState({ name: 'Lark' }) });
    const html = renderCreatorScreen(uiState);

    assert.match(html, /choice-description/);
    assert.doesNotMatch(html, /\.\.\.<\/p>/);
    assert.match(html, /does not erase or forbid capabilities|found throughout|opening circumstances/i);
});


test('logged-out landing exposes isolated Developer Tools workspace and return control', () => {
    const state = createNewGameState();
    const before = JSON.stringify(state);
    for (const accounts of [[], [{ id: 'local', displayName: 'Local' }]]) {
        const session = { loggedIn: false, accounts };
        const uiState = createUiState({ screen: 'menu' });
        assert.match(renderDomApp({ state, uiState, session }), /data-intent="ui.developerTools.open">Developer Tools/);
        const tools = renderDomApp({ state, uiState: { ...uiState, screen: 'developerTools' }, session });
        assert.match(tools, /id="developer-tools-title"[^>]*>Developer Tools/);
        assert.match(tools, /Configure and generate independent city or village candidates/);
        assert.match(tools, /id="developer-generator-form"/);
        assert.match(tools, /value="generate"[^>]*>Generate Candidate/);
        assert.match(tools, /data-intent="ui.developerTools.close">Close Dev Tools/);
        assert.match(tools, /data-intent="ui.developerTools.generators" aria-pressed="true">Generators/);
        const database = renderDomApp({ state, uiState: { ...uiState, screen: 'developerTools', developerToolsTab: 'database' }, session });
        assert.match(database, /data-intent="ui.developerTools.database" aria-pressed="true">Database Files/);
        assert.match(database, /href="js\/text\/data\/databaseRegistry\.js"/);
        assert.doesNotMatch(database, /Configure and generate independent city or village candidates|landing-card/);
        assert.doesNotMatch(tools, /data-intent="account\.|data-intent="creator\./);
        assert.doesNotMatch(renderDomApp({ state, uiState, session: { ...session, loggedIn: true } }), /data-intent="ui.developerTools.open"/);
    }
    assert.equal(JSON.stringify(state), before);
});
