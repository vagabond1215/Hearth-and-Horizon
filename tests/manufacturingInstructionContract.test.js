import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRecipeComplexity, normalizeInstructionQuality } from '../js/text/data/manufacturingInstructionContract.js';

test('missing and partial authoring evidence remain distinct from low demand', () => {
    assert.equal(normalizeRecipeComplexity(null), null);
    const input = { practicalDemand: 'high', conceptualDemand: 'low' };
    const result = normalizeRecipeComplexity(input);
    assert.deepEqual(result, { conceptualDemand: 'low', proceduralDemand: null, practicalDemand: 'high' });
    assert.ok(Object.isFrozen(result));
    assert.equal(Object.isFrozen(input), false);
});
test('instruction quality is independent from recipe complexity', () => {
    assert.deepEqual(normalizeInstructionQuality({ clarity: 'high' }), { clarity: 'high', completeness: null, practicalGuidance: null });
    assert.throws(() => normalizeInstructionQuality({ practicalDemand: 'high' }), TypeError);
    assert.throws(() => normalizeRecipeComplexity({ conceptualDemand: 5 }), TypeError);
    assert.throws(() => normalizeRecipeComplexity([]), TypeError);
});
