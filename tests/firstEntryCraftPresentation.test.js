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
