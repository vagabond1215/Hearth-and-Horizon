import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecipeStudyParameters, validateRecipeStudyParameters } from '../js/text/data/recipeStudyParameters.js';

test('study parameters require explicit positive safe integers without defaults', () => {
    const fixture = { complexity: 2, minimumStudyMinutes: 15, checkpointMinutes: 5 };
    const result = createRecipeStudyParameters(fixture);
    assert.deepEqual(result, fixture);
    assert.ok(Object.isFrozen(result));
    fixture.complexity = 3;
    assert.equal(result.complexity, 2);
    for (const key of Object.keys(fixture)) {
        for (const value of [undefined, null, 0, -1, 1.5, '2', Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) {
            assert.ok(validateRecipeStudyParameters({ ...fixture, [key]: value }).length);
            assert.throws(() => createRecipeStudyParameters({ ...fixture, [key]: value }), TypeError);
        }
    }
    for (const value of [null, undefined, [], 'study', {}]) {
        assert.throws(() => createRecipeStudyParameters(value), TypeError);
    }
});
