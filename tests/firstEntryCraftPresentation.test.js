import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../js/text/gameState.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';

test('craft puts currency in shared status and hides empty recipe learning controls', () => {
    const state = createInitialState();
    const ui = { activeView: 'craft' };
    const model = createGameViewModel(state, ui);
    const html = renderGameScreen(model, ui);
    assert.equal(model.character.walletCoin, state.player.wallet.coin);
    assert.match(html, /class="status-column"[\s\S]*aria-label="Wallet"/);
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
