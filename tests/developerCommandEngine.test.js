import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { createDeveloperCommandRouter } from '../js/text/systems/developerCommandEngine.js';
import { createSlashCommandRouter } from '../js/text/slashCommandRouter.js';
import { validateGameState } from '../js/text/systems/validation.js';
import { startEncounter } from '../js/text/systems/combatActionEngine.js';

test('DEV1 default slash route denies mutation; explicit QA grant is canonical, bounded and logged', () => {
    const state = createNewGameState();
    const count = state.player.inventory.length;
    assert.match(createSlashCommandRouter(state)('/dev giveitem item-elderwood-barkboar-hide 2'), /disabled/);
    assert.equal(state.player.inventory.length, count);
    const values = new Map();
    const storage = { getItem: k => values.get(k), setItem: (k,v) => values.set(k,v) };
    const qa = createDeveloperCommandRouter(state, { enabled: true, storage });
    assert.match(qa('/dev giveitem item-elderwood-barkboar-hide 0'), /REFUSED/);
    assert.match(qa('/dev giveitem missing-item 2'), /REFUSED/);
    assert.equal(state.player.inventory.length, count);
    assert.match(qa('/dev giveitem item-elderwood-barkboar-hide 2'), /QA OK/);
    const item = state.player.inventory.find(item => item.id === 'item-elderwood-barkboar-hide');
    assert.equal(item.quantity, 2);
    assert.equal(item.provenance[0].sourceId, 'dev-giveitem');
    assert.equal(state.inventory, state.player.inventory);
    assert.deepEqual(validateGameState(state), []);
    assert.match(createDeveloperCommandRouter(state, { enabled: true, storage })('/dev log'), /dev-giveitem|giveitem/);
});

test('DEV1 heal and victory do not advance time or award victory twice', () => {
    const state = createNewGameState();
    const qa = createDeveloperCommandRouter(state, { enabled: true });
    const now = state.worldTime.totalSeconds;
    state.player.resources.hp = 1;
    assert.match(qa('/dev heal'), /QA OK/);
    assert.ok(state.player.resources.hp > 1);
    assert.equal(startEncounter(state, 'enemy-elderwood-barkboar').ok, true);
    assert.match(qa('/dev heal'), /REFUSED/);
    assert.match(qa('/dev win'), /QA OK/);
    assert.equal(state.activeBattle.phase, 'victory');
    assert.equal(state.activeBattle.rewards.resolved, true);
    assert.ok(state.activeBattle.rewards.resourceOpportunities.length > 0);
    const coin = state.player.wallet.coin;
    assert.match(qa('/dev win'), /REFUSED/);
    assert.equal(state.player.wallet.coin, coin);
    assert.equal(state.worldTime.totalSeconds, now);
    assert.deepEqual(validateGameState(state), []);
});
