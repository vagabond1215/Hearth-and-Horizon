import test from 'node:test';
import assert from 'node:assert/strict';

import { CURRENCY_KEYS } from '../js/text/data/systemConstants.js';
import { createInitialState } from '../js/text/gameState.js';
import {
    createAccountWithPassword,
    decodePayload,
    encodePayload,
    loadCharacter,
    saveGame,
} from '../js/text/save.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';

class MemoryStorage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
}

function installStorage() { globalThis.localStorage = new MemoryStorage(); }

test('current schema accepts the canonical persisted wallet with nonzero balances', () => {
    const state = createInitialState();
    state.player.wallet.coin = 4321;

    assert.deepEqual(CURRENCY_KEYS, ['coin']);
    assert.deepEqual(state.player.wallet, { coin: 4321 });
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('current schema rejects missing negative fractional string and unknown wallet currency values', () => {
    const missing = createInitialState();
    delete missing.player.wallet.coin;
    assert.ok(validateCurrentGameStateStructure(missing).some((issue) => issue.includes('player.wallet.coin must be a non-negative safe integer')));

    const negative = createInitialState();
    negative.player.wallet.coin = -1;
    assert.ok(validateCurrentGameStateStructure(negative).some((issue) => issue.includes('player.wallet.coin must be a non-negative safe integer')));

    const fractional = createInitialState();
    fractional.player.wallet.coin = 1.5;
    assert.ok(validateCurrentGameStateStructure(fractional).some((issue) => issue.includes('player.wallet.coin must be a non-negative safe integer')));

    const stringValue = createInitialState();
    stringValue.player.wallet.coin = '12';
    assert.ok(validateCurrentGameStateStructure(stringValue).some((issue) => issue.includes('player.wallet.coin must be a non-negative safe integer')));

    const unsafe = createInitialState();
    unsafe.player.wallet.coin = Number.MAX_SAFE_INTEGER + 1;
    assert.ok(validateCurrentGameStateStructure(unsafe).some(issue => issue.includes('player.wallet.coin must be a non-negative safe integer')));

    for (const legacyKey of ['gil', 'conquestPoints', 'imperialStanding', 'alliedNotes', 'bayld', 'sparks', 'accolades']) {
        const legacy = createInitialState();
        legacy.player.wallet[legacyKey] = 1;
        assert.ok(validateCurrentGameStateStructure(legacy).some(issue => issue.includes('player.wallet.' + legacyKey + ' is not a canonical currency key')));
    }

    const unknown = createInitialState();
    unknown.player.wallet.legacyTokens = 10;
    assert.ok(validateCurrentGameStateStructure(unknown).some((issue) => issue.includes('player.wallet.legacyTokens is not a canonical currency key')));
});

test('nonzero canonical wallet balances survive real current save and load unchanged', () => {
    installStorage();
    assert.equal(createAccountWithPassword('Wallet Account', 'pwd', { persistentLogin: true }).ok, true);

    const state = createInitialState();
    state.player.identity.name = 'Ledger';
    state.player.wallet.coin = 4321;
    const expected = structuredClone(state.player.wallet);

    assert.equal(saveGame(state), true);
    const loaded = loadCharacter('Ledger');

    assert.ok(loaded);
    assert.deepEqual(loaded.player.wallet, expected);
});

test('load rejects malformed current wallet values without coercing or deleting them', () => {
    installStorage();
    assert.equal(createAccountWithPassword('Strict Wallet Account', 'pwd', { persistentLogin: true }).ok, true);

    const state = createInitialState();
    state.player.identity.name = 'Badledger';
    state.player.wallet.coin = 20;
    assert.equal(saveGame(state), true);

    const key = 'hearthHorizonAccounts';
    const registry = decodePayload(globalThis.localStorage.getItem(key));
    const record = registry.accounts[0].characters[0];
    const malformed = decodePayload(record.encodedState);
    malformed.player.wallet.coin = '20';
    malformed.player.wallet.legacyTokens = 3;
    record.encodedState = encodePayload(malformed);
    globalThis.localStorage.setItem(key, encodePayload(registry));

    assert.equal(loadCharacter('Badledger'), null);
    const unchangedRegistry = decodePayload(globalThis.localStorage.getItem(key));
    const unchanged = decodePayload(unchangedRegistry.accounts[0].characters[0].encodedState);
    assert.equal(unchanged.player.wallet.coin, '20');
    assert.equal(unchanged.player.wallet.legacyTokens, 3);
});
