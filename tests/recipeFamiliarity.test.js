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
