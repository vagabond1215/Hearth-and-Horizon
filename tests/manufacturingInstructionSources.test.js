import test from 'node:test';
import assert from 'node:assert/strict';
import { getInstructionSourceProfile, projectInstructionSourceEvidence } from '../js/text/data/manufacturingInstructionSources.js';
import { getRecipeEditionForRecipe } from '../js/text/data/recipeEditionCatalog.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';

test('authored source pairs match fixed editions or individual pattern policy', () => {
    const stew = 'cook-silverfin-sweetroot-stew';
    assert.equal(getRecipeEditionForRecipe(stew).id, 'book-basic-provisions');
    assert.equal(getInstructionSourceProfile('book-basic-provisions', stew).quality.clarity, 'high');
    for (const id of ['craft-bronze-sword', 'cook-starfen-fen-duck']) {
        assert.ok(getProductionDefinition(id).requiredStationTags.length);
        assert.equal(getRecipeEditionForRecipe(id), null);
        assert.ok(getInstructionSourceProfile('pattern-' + id, id));
    }
    assert.equal(getInstructionSourceProfile('book-basic-provisions', 'cook-starfen-fen-duck'), null);
    assert.equal(getInstructionSourceProfile('constructor', stew), null);
});
test('projection preserves unknowns and does not invent accessible sources', () => {
    const id = 'cook-silverfin-sweetroot-stew';
    assert.deepEqual(projectInstructionSourceEvidence(id, []), []);
    const result = projectInstructionSourceEvidence(id, [{id:'book-basic-provisions'}, {id:'unprofiled'}]);
    assert.equal(result[0].profile.reliability, null);
    assert.equal(result[0].profile.prerequisiteSubjectIds, null);
    assert.equal(result[1].profile, null);
    assert.ok(Object.isFrozen(result));
});
