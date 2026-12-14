import test from 'node:test';
import assert from 'node:assert/strict';
import { isCoinAmount, planCoinDebit, planCoinCredit } from '../js/text/systems/walletEngine.js';

test('Coin arithmetic is exact, nonnegative and safe; planning never mutates the wallet', () => {
    const wallet = { coin: 137 };
    assert.equal(planCoinDebit(wallet, 12), 125);
    assert.equal(planCoinDebit(wallet, 137), 0);
    assert.equal(planCoinDebit(wallet, 138), null);
    assert.equal(planCoinCredit(wallet, 10000), 10137);
    assert.equal(planCoinCredit({ coin: Number.MAX_SAFE_INTEGER - 1 }, 1), Number.MAX_SAFE_INTEGER);
    assert.equal(planCoinCredit({ coin: Number.MAX_SAFE_INTEGER }, 1), null);
    for (const invalid of [-1, 0.1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1', null]) {
        assert.equal(isCoinAmount(invalid), false);
        assert.equal(planCoinCredit(wallet, invalid), null);
        assert.equal(planCoinDebit(wallet, invalid), null);
        assert.equal(planCoinDebit({ coin: invalid }, 0), null);
    }
    assert.deepEqual(wallet, { coin: 137 });
});
