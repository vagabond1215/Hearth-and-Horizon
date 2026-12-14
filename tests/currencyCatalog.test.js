import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENCY_DENOMINATIONS, decomposeCurrency, formatCurrencyAmount, formatCurrencyBalance } from '../js/text/data/currencyCatalog.js';
import { createNewGameState } from '../js/text/gameState.js';
import { renderWalletPanel } from '../js/text/uiPanels.js';

test('Cold Iron is the base, with exact user-selected ratios and 3g standard', () => {
    assert.deepEqual(CURRENCY_DENOMINATIONS.map(d => [d.id, d.value]), [
        ['cold-iron', 1], ['brass', 5], ['silver', 50], ['rose-gold', 500],
        ['gold-finger', 10000], ['mythril-crown', 5000000],
    ]);
    assert.equal(CURRENCY_DENOMINATIONS[0].massGrams, 3);
    assert.ok(CURRENCY_DENOMINATIONS.slice(1).every(d => d.massGrams === null));
    assert.ok(Object.isFrozen(CURRENCY_DENOMINATIONS) && CURRENCY_DENOMINATIONS.every(Object.isFrozen));
});

test('denomination display preserves the exact integer amount, including boundaries', () => {
    for (const amount of [0, 1, 4, 5, 49, 50, 499, 500, 9999, 10000, 11821, 4999999, 5000000, 5010556, Number.MAX_SAFE_INTEGER]) {
        const parts = decomposeCurrency(amount);
        assert.equal(parts.reduce((sum, part) => sum + part.quantity * part.value, 0), amount);
    }
    assert.equal(formatCurrencyBalance(137), '137 Coin (2 Silver, 7 Brass, 2 Cold Iron)');
    assert.equal(formatCurrencyBalance(5000000), '500 Fingers (1 Mythril Crown)');
    assert.equal(formatCurrencyBalance(0), '0 Coin (0 Cold Iron)');
    assert.equal(formatCurrencyAmount(-6), '-6 Coin');
    for (const invalid of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '5']) assert.deepEqual(decomposeCurrency(invalid), []);
    assert.equal(formatCurrencyBalance(Infinity), 'Unknown amount');
});

test('wallet display interprets existing stored balance once, without mutating or adding currency fields', () => {
    const state = createNewGameState();
    state.player.wallet.coin = 137;
    const before = JSON.stringify(state.player.wallet);
    assert.match(renderWalletPanel(state.player), /137 Coin \(2 Silver, 7 Brass, 2 Cold Iron\)/);
    assert.equal(JSON.stringify(state.player.wallet), before);
});

test('commercial prices use Coin below 10000 and Fingers plus Coin above it, never Crowns', () => {
    assert.equal(formatCurrencyAmount(179), '179 Coin');
    assert.equal(formatCurrencyAmount(9999), '9,999 Coin');
    assert.equal(formatCurrencyAmount(10000), '1 Finger');
    assert.equal(formatCurrencyAmount(11821), '1 Finger, 1,821 Coin');
    assert.equal(formatCurrencyAmount(25000), '2 Fingers, 5,000 Coin');
    assert.equal(formatCurrencyAmount(5000000), '500 Fingers');
    assert.equal(formatCurrencyAmount(-11821), '-(1 Finger, 1,821 Coin)');
    assert.equal(formatCurrencyBalance(5010056), '501 Fingers, 56 Coin (1 Mythril Crown, 1 Gold Finger, 1 Silver, 1 Brass, 1 Cold Iron)');
});
