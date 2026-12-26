import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyRecipeFamiliarity, validateRecipeFamiliarity } from '../js/text/systems/recipeFamiliarityEngine.js';

test('recipe familiarity evidence is distinct from learned eligibility and mastery', () => {
    const id = 'craft-elderwood-resin-board';
    const empty = emptyRecipeFamiliarity();
    assert.deepEqual(empty, { studySessions: 0, successfulExecutions: 0 });
    assert.ok(Object.isFrozen(empty));
    assert.deepEqual(validateRecipeFamiliarity({}), []);
    assert.deepEqual(validateRecipeFamiliarity({ [id]: { studySessions: 2, successfulExecutions: 3 } }), []);
    for (const record of [null, [], { ...empty, studySessions: -1 }, { ...empty, successfulExecutions: 0.5 }, { ...empty, learned: true }]) {
        assert.ok(validateRecipeFamiliarity({ [id]: record }).length);
    }
    assert.ok(validateRecipeFamiliarity({ 'not-a-recipe': empty }).length);
});

import { createInitialState } from '../js/text/gameState.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { createAccountWithPassword, saveGame, loadCharacter } from '../js/text/save.js';

test('optional familiarity records survive current save and load without granting knowledge', () => {
    const values = new Map();
    globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) };
    assert.equal(createAccountWithPassword('Familiarity Account', 'pwd', { persistentLogin: true }).ok, true);
    const state = createInitialState();
    state.player.identity.name = 'Referencekeeper';
    assert.equal(Object.hasOwn(state.player.progression, 'recipeFamiliarity'), false);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
    const keys = [...state.player.keyItems];
    const records = { 'craft-elderwood-resin-board': { studySessions: 2, successfulExecutions: 3 } };
    state.player.progression.recipeFamiliarity = records;
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
    assert.equal(saveGame(state), true);
    const loaded = loadCharacter('Referencekeeper');
    assert.ok(loaded);
    assert.deepEqual(loaded.player.progression.recipeFamiliarity, records);
    assert.deepEqual(loaded.player.keyItems, keys);
    loaded.player.progression.recipeFamiliarity = null;
    assert.ok(validateCurrentGameStateStructure(loaded).some(issue => issue.includes('recipeFamiliarity')));
});
