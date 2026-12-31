import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../js/text/gameState.js';
import { renderGameScreen, renderDomApp } from '../js/text/ui/domRenderer.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';

test('craft puts currency in shared status and hides empty recipe learning controls', () => {
    const state = createInitialState();
    const ui = { activeView: 'craft' };
    const model = createGameViewModel(state, ui);
    const html = renderGameScreen(model, ui);
    assert.equal(model.character.walletCoin, state.player.wallet.coin);
    assert.match(html, /class="header-disclosure character-heading"[\s\S]*data-wallet-total=/);
    assert.doesNotMatch(html, /Optional study \(legacy\)|Select a recipe directly\.|on hand ·/);
    if (!(model.settlementServices.lessons ?? []).length) assert.doesNotMatch(html, /<summary>Learn recipes<\/summary>/);
});

test('non-Area views show the current action result without a Recent feed', () => {
    const state = createInitialState();
    const ui = { activeView: 'craft' };
    const model = createGameViewModel(state, ui);
    const withFeedback = { ...model, scene: { ...model.scene, recent: ['Action completed.', 'Received 2 items.'] } };
    const html = renderGameScreen(withFeedback, ui);
    assert.match(html, /aria-label="Action feedback"/);
    assert.match(html, /Action completed\.<\/p><p>Received 2 items\./);
    assert.doesNotMatch(html, /aria-label="Recent events"|<span>Recent<\/span>/);
    const area = renderGameScreen(withFeedback, { activeView: 'scene' });
    assert.match(area, /aria-label="Recent events"/);
    assert.doesNotMatch(area, /aria-label="Action feedback"/);
});

test('Codex recipes section preserves known recipes independently of workplace access', () => {
    const state = createInitialState();
    const ui = { activeView: 'codex', viewSections: { codex: 'recipes' } };
    const model = createGameViewModel(state, ui);
    const html = renderGameScreen(model, ui);
    assert.match(html, /aria-label="Known recipes"/);
    for (const entry of model.settlementServices.production.filter(entry => entry.learned || entry.remembered || entry.referenceAvailable)) {
        assert.ok(html.includes('data-codex-recipe="' + entry.id + '"'));
    }
    assert.doesNotMatch(html, /data-craft-recipe=/);
});

test('Craft offers a direct shortcut to Codex recipes', () => {
    const state = createInitialState();
    const ui = { activeView: 'craft' };
    const html = renderGameScreen(createGameViewModel(state, ui), ui);
    assert.match(html, /data-view="codex" data-target-section="recipes">Known recipes/);
});

test('Codex uses icon sections and only populated recipe categories', () => {
    const state = createInitialState();
    const ui = { activeView: 'codex', viewSections: { codex: 'recipes' } };
    const model = createGameViewModel(state, ui);
    const html = renderGameScreen(model, ui);
    assert.doesNotMatch(html, /data-view-section="all"|<h2>Recipes<\/h2>/);
    assert.match(html, /data-view-section="recipes" aria-label="Recipes" title="Recipes"/);
    for (const category of new Set(model.settlementServices.production.filter(entry => entry.learned || entry.remembered || entry.referenceAvailable).map(entry => entry.parent))) {
        assert.ok(html.includes('<h2>' + category + '</h2>'));
    }
});

test('wallet displays one numeric balance with collapsed equivalent denominations', () => {
    const state = createInitialState();
    const ui = { activeView: 'craft' };
    const model = createGameViewModel(state, ui);
    const html = renderGameScreen({ ...model, character: { ...model.character, walletCoin: 57 } }, ui);
    assert.match(html, /data-wallet-total="57">◉ 57<\/small>/);
    assert.equal((html.match(/data-wallet-total=/g) ?? []).length, 1);
    state.player.wallet.coin = 57;
    const drawer = renderDomApp({state, uiState:{screen:'game',activeView:'craft',modal:'characterInfo'}, session:{loggedIn:true}});
    assert.match(drawer, /<details class="wallet-disclosure" aria-label="Wallet"><summary/);
    assert.match(drawer, /Equivalent denominations: 1 Silver, 1 Brass, 2 Cold Iron/);
});


test('Craft filters context, not materials or existing orders, and Codex retains knowledge', () => {
    const ui = { activeView: 'craft' };
    const model = createGameViewModel(createInitialState(), ui);
    const base = model.settlementServices.production.find(entry => entry.learned || entry.remembered || entry.referenceAvailable);
    assert.ok(base, 'expected starter recipe');
    const make = (id, extra) => ({ ...base, id, name: id, learned: true, workplaceCompatible: true, toolsCompatible: true, status: 'blocked', ...extra });
    const production = [
        make('context-materials', { blockers: ['Missing materials'], available: false }),
        make('context-workplace', { parent: 'Remote trade', workplaceCompatible: false }),
        make('context-tools', { parent: 'Missing tool trade', toolsCompatible: false }),
        make('context-active', { workplaceCompatible: false, toolsCompatible: false, status: 'active' }),
        make('context-storage', { workplaceCompatible: false, toolsCompatible: false, status: 'awaitingStorage' }),
    ];
    const fixture = { ...model, settlementServices: { ...model.settlementServices, production } };
    const html = renderGameScreen(fixture, { ...ui, craftRecipeId: 'context-materials' });
    assert.match(html, /data-craft-recipe="context-materials"/);
    assert.match(html, /Missing materials/);
    assert.doesNotMatch(html, /data-craft-recipe="context-(workplace|tools|active|storage)"|data-craft-trade="(Remote trade|Missing tool trade)"/);
    for (const id of ['context-active', 'context-storage']) assert.ok(html.includes('data-recipe-details="' + id + '"'));
    const filtered = renderGameScreen(fixture, { ...ui, craftStatuses: ['discovered'] });
    assert.doesNotMatch(filtered, /data-craft-recipe="context-materials"/);
    for (const id of ['context-active', 'context-storage']) assert.ok(filtered.includes('data-recipe-details="' + id + '"'));
    const empty = renderGameScreen({ ...fixture, settlementServices: { ...fixture.settlementServices, production: production.slice(1) } }, ui);
    assert.match(empty, /No known recipes fit your current workplace and tools/);
    assert.doesNotMatch(empty, /data-craft-trade=|data-craft-status=/);
    const codex = renderGameScreen(fixture, { activeView: 'codex', viewSections: { codex: 'recipes' } });
    for (const entry of production) assert.ok(codex.includes('data-codex-recipe="' + entry.id + '"'));
});
