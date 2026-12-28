import test from 'node:test';
import assert from 'node:assert/strict';
import { getRecipeComprehensionEvidence } from '../js/text/systems/recipeComprehensionEngine.js';

test('comprehension evidence preserves learned recipes and does not initialize character state', () => {
    const state = { player: { type: 'player', keyItems: [], progression: {
        workProficiencies: { version: 1, values: { metalworking: 80 } },
    } } };
    const before = JSON.stringify(state);
    const result = getRecipeComprehensionEvidence(state, 'process-redstone-copper-ingot');
    assert.equal(result.awareness.learned, true);
    assert.equal(result.operationProficiency.value, 80);
    assert.equal(result.tradeProficiency.value, 80);
    assert.equal(result.comprehension, 'unevaluated');
    assert.equal(result.recipeComplexity.conceptualDemand, 'moderate');
    assert.ok(result.techniqueDemands.includes('thermal-control'));
    assert.equal(result.instructionQuality, null);
    assert.ok(Number.isFinite(result.minimumOperationProficiency));
    assert.equal(result.theoreticalKnowledge, null);
    assert.ok(Number.isFinite(result.intelligence));
    assert.equal(JSON.stringify(state), before);
    assert.deepEqual(getRecipeComprehensionEvidence(state, result.recipeId), result);
});

test('unknown and undisclosed recipes do not expose comprehension evidence', () => {
    const state = { player: { type: 'player', keyItems: [], progression: {} } };
    assert.equal(getRecipeComprehensionEvidence(state, 'not-a-recipe'), null);
    assert.equal(getRecipeComprehensionEvidence(state, 'craft-bronze-sword'), null);
});
