import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENCY_DENOMINATIONS, decomposeCurrency, formatCurrencyAmount, formatCurrencyBalance } from '../js/text/data/currencyCatalog.js';
import { createNewGameState } from '../js/text/gameState.js';
import { renderWalletPanel } from '../js/text/uiPanels.js';

test('Cold Iron is the base, with exact user-selected ratios and 3g standard', () => {
    assert.deepEqual(CURRENCY_DENOMINATIONS.map(d => [d.id, d.value]), [
        ['cold-iron', 1], ['brass', 5], ['silver', 50], ['rose-gold', 500],
        ['gold-finger', 50000], ['mythril-crown', 12500000],
    ]);
    assert.equal(CURRENCY_DENOMINATIONS[0].massGrams, 3);
    assert.ok(CURRENCY_DENOMINATIONS.slice(1).every(d => d.massGrams === null));
    assert.ok(Object.isFrozen(CURRENCY_DENOMINATIONS) && CURRENCY_DENOMINATIONS.every(Object.isFrozen));
});

test('denomination display preserves the exact integer amount, including boundaries', () => {
    for (const amount of [0, 1, 4, 5, 49, 50, 499, 500, 49999, 50000, 12499999, 12500000, 12550556, Number.MAX_SAFE_INTEGER]) {
        const parts = decomposeCurrency(amount);
        assert.equal(parts.reduce((sum, part) => sum + part.quantity * part.value, 0), amount);
    }
    assert.equal(formatCurrencyBalance(137), '137 CI (2 Silver, 7 Brass, 2 Cold Iron)');
    assert.equal(formatCurrencyBalance(12500000), '12500000 CI (1 Mythril Crown)');
    assert.equal(formatCurrencyBalance(0), '0 CI (0 Cold Iron)');
    assert.equal(formatCurrencyAmount(-6), '-6 CI');
    for (const invalid of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '5']) assert.deepEqual(decomposeCurrency(invalid), []);
    assert.equal(formatCurrencyBalance(Infinity), 'Unknown amount');
});

test('wallet display interprets existing stored balance once, without mutating or adding currency fields', () => {
    const state = createNewGameState();
    state.player.wallet.gil = 137;
    const before = JSON.stringify(state.player.wallet);
    assert.match(renderWalletPanel(state.player), /137 CI \(2 Silver, 7 Brass, 2 Cold Iron\)/);
    assert.equal(JSON.stringify(state.player.wallet), before);
});
