import test from 'node:test';
import assert from 'node:assert/strict';

import { createSeedEnemies } from '../js/text/data/seedEntities.js';
import { getPlace } from '../js/text/data/places.js';
import { createEnemy } from '../js/text/entities/entityFactory.js';
import { createInitialState, createNewGameState } from '../js/text/gameState.js';
import { createAccountWithPassword, decodePayload, encodePayload, loadCharacter, saveGame } from '../js/text/save.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { createBattleState } from '../js/text/systems/battleEngine.js';
import { startEncounter } from '../js/text/systems/combatActionEngine.js';
import { finalizeCombatState } from '../js/text/systems/combatTurnEngine.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { getPopulationAvailability } from '../js/text/systems/ecologyEngine.js';
import { startPopulationEncounter } from '../js/text/systems/populationEncounterEngine.js';
import { resolveBattleRewards } from '../js/text/systems/rewardEngine.js';
import { VERSION } from '../js/text/version.js';

class MemoryStorage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
}

function enemyOf(battle) {
    return battle.combatants.find((entry) => entry.type === 'enemy');
}

function markVictory(battle) {
    for (const enemy of battle.combatants.filter((entry) => entry.type === 'enemy')) {
        enemy.resources.hp = 0;
        enemy.battle.defeated = true;
    }
    battle.phase = 'victory';
}

const invalidAmounts = [undefined, null, '9', -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1];

test('all authored encounter cash values are explicit or zero by default, never level-driven', () => {
    const seeds = createSeedEnemies();
    const expected = {
        'enemy-mossback-goblin': 9,
        'enemy-redfang-raider': 15,
        'enemy-ashcap-scavenger': 9,
        'enemy-reedmask-acolyte': 9,
    };
    assert.ok(seeds.length >= 17);
    assert.equal(new Set(seeds.map(seed => seed.id)).size, seeds.length);
    for (const id of Object.keys(expected)) assert.ok(seeds.some(seed => seed.id === id), id);
    for (const seed of seeds) assert.equal(seed.coinValue, expected[seed.id] ?? 0, seed.id);
    assert.equal(seeds.reduce((sum, seed) => sum + seed.coinValue, 0), 42);
    assert.equal(createEnemy({ level: 60, family: 'goblin', ecosystem: 'raider' }).coinValue, 0);
    assert.equal(createEnemy({ level: 1, coinValue: 11 }).coinValue, 11);
    for (const amount of invalidAmounts) assert.throws(() => createEnemy({ coinValue: amount }), /non-negative safe integer/);
});

test('mixed enemy victory pays only carried cash, once, without automatic item loot', () => {
    const state = createInitialState();
    const seeds = createSeedEnemies();
    const enemies = ['enemy-brush-hare', 'enemy-mossback-goblin', 'enemy-redfang-raider'].map(id => seeds.find(entry => entry.id === id));
    const battle = createBattleState({ player: state.player, enemies });
    markVictory(battle);
    const before = state.player.wallet.coin;
    const result = resolveBattleRewards(state, battle);
    assert.equal(result.ok, true);
    assert.equal(result.coin, 24);
    assert.equal(state.player.wallet.coin, before + 24);
    assert.deepEqual(result.items, []);
    assert.ok(result.resourceOpportunities.some(entry => entry.sourceName === 'Brush Hare'));
    const exp = state.player.progression.exp;
    const opportunities = state.resourceOpportunities.records.length;
    assert.equal(resolveBattleRewards(state, battle).duplicate, true);
    assert.equal(state.player.wallet.coin, before + 24);
    assert.equal(state.player.progression.exp, exp);
    assert.equal(state.resourceOpportunities.records.length, opportunities);
});

test('invalid enemy cash and aggregate overflow cannot partly settle victory', () => {
    for (const amounts of [...invalidAmounts.map(amount => [9, amount]), [Number.MAX_SAFE_INTEGER, 1]]) {
        const state = createInitialState();
        const battle = createBattleState({ player: state.player, enemies: [
            createEnemy({ id: 'first', coinValue: 9 }), createEnemy({ id: 'second' }),
        ] });
        markVictory(battle);
        const enemies = battle.combatants.filter(entry => entry.type === 'enemy');
        enemies.forEach((enemy, index) => { enemy.coinValue = amounts[index]; });
        const before = JSON.stringify(state);
        assert.equal(resolveBattleRewards(state, battle).code, 'rewards.invalid-enemy-coin');
        assert.equal(JSON.stringify(state), before);
        assert.equal(battle.rewards, undefined);
    }
});

test('wallet overflow is rejected before ecology, experience or body recovery can mutate', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const place = getPlace('west-elderwood');
    assert.equal(setPositionAndDiscover(state, place.id, place.coordinateSystem.start).ok, true);
    assert.equal(startPopulationEncounter(state, 'Brush Hare', { rngSeed: 1 }).ok, true);
    const battle = state.activeBattle;
    // A deliberately invalid economic scenario: an explicit purse-bearing population
    // and a full wallet. The real hare seed remains zero.
    enemyOf(battle).coinValue = 1;
    state.player.wallet.coin = Number.MAX_SAFE_INTEGER;
    markVictory(battle);
    const populationId = battle.sourcePopulationId;
    const units = getPopulationAvailability(state, populationId).availableUnits;
    const before = JSON.stringify(state);
    assert.equal(resolveBattleRewards(state, battle).code, 'rewards.wallet-limit');
    assert.equal(getPopulationAvailability(state, populationId).availableUnits, units);
    assert.equal(battle.sourcePopulationConsumed, false);
    assert.equal(battle.rewards, undefined);
    assert.equal(JSON.stringify(state), before);
});

for (const [id, authored, snapshot] of [
    ['enemy-brush-hare', 0, 0],
    ['enemy-mossback-goblin', 9, 9],
    ['enemy-redfang-raider', 15, 17],
]) {
    test('State23 encounter snapshot and resolved cash survive save/reopen: ' + id, () => {
        globalThis.localStorage = new MemoryStorage();
        assert.equal(createAccountWithPassword('Cash Authority', 'pwd', { persistentLogin: true }).ok, true);
        let state = createInitialState();
        state.player.identity.name = 'Cashkeeper';
        assert.equal(VERSION.gameState, 23);
        const seed = state.enemies.find(enemy => enemy.id === id);
        assert.equal(seed.coinValue, authored);
        // Last case simulates an encounter accepted under a different authored
        // purse; root seed projection must not overwrite its historical snapshot.
        seed.coinValue = snapshot;
        assert.equal(startEncounter(state, id, { rngSeed: 1 }).ok, true);
        assert.equal(enemyOf(state.activeBattle).coinValue, snapshot);
        seed.coinValue = 99;
        const before = state.player.wallet.coin;
        assert.equal(saveGame(state), true);
        state = loadCharacter('Cashkeeper');
        assert.ok(state);
        assert.equal(state.enemies.find(enemy => enemy.id === id).coinValue, authored);
        assert.equal(enemyOf(state.activeBattle).coinValue, snapshot);
        assert.equal(state.player.wallet.coin, before);
        markVictory(state.activeBattle);
        finalizeCombatState(state);
        assert.equal(state.activeBattle.rewards.coin, snapshot);
        assert.equal(state.player.wallet.coin, before + snapshot);
        assert.equal(saveGame(state), true);
        state = loadCharacter('Cashkeeper');
        assert.ok(state);
        assert.equal(enemyOf(state.activeBattle).coinValue, snapshot);
        assert.equal(state.activeBattle.rewards.coin, snapshot);
        finalizeCombatState(state);
        assert.equal(state.player.wallet.coin, before + snapshot);
        assert.deepEqual(validateCurrentGameStateStructure(state), []);
        state.activeBattle.rewards.coin = snapshot + 1;
        assert.ok(validateCurrentGameStateStructure(state).some(issue => issue.includes('rewards.coin must equal')));
    });
}

test('required persisted cash rejects malformed or missing values and State22 without silent repair', () => {
    globalThis.localStorage = new MemoryStorage();
    assert.equal(createAccountWithPassword('Strict Cash', 'pwd', { persistentLogin: true }).ok, true);
    const state = createInitialState();
    state.player.identity.name = 'Strictkeeper';
    assert.equal(startEncounter(state, 'enemy-mossback-goblin', { rngSeed: 1 }).ok, true);
    const enemy = enemyOf(state.activeBattle);
    for (const amount of invalidAmounts) {
        enemy.coinValue = amount;
        assert.ok(validateCurrentGameStateStructure(state).some(issue => issue.includes('coinValue must be a non-negative safe integer')));
    }
    enemy.coinValue = 9;
    assert.equal(saveGame(state), true);
    const key = 'hearthHorizonAccounts';
    const registry = decodePayload(globalThis.localStorage.getItem(key));
    const record = registry.accounts[0].characters[0];
    const raw = decodePayload(record.encodedState);
    delete enemyOf(raw.activeBattle).coinValue;
    record.encodedState = encodePayload(raw);
    globalThis.localStorage.setItem(key, encodePayload(registry));
    assert.equal(loadCharacter('Strictkeeper'), null);
    raw.version = 22;
    record.encodedState = encodePayload(raw);
    globalThis.localStorage.setItem(key, encodePayload(registry));
    assert.equal(loadCharacter('Strictkeeper'), null);
});
