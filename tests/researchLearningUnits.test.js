import test from 'node:test';
import assert from 'node:assert/strict';
import { RESEARCH_LEARNING_UNITS, listResearchLearningUnitsForSources, validateResearchLearningUnits } from '../js/text/data/researchLearningUnits.js';
import { listProductionDefinitions } from '../js/text/data/productionCatalog.js';

test('pilot units have real source membership and relevant subjects', () => {
    assert.deepEqual(validateResearchLearningUnits(listProductionDefinitions()), []);
    assert.equal(RESEARCH_LEARNING_UNITS.length, 5);
    assert.ok(Object.isFrozen(RESEARCH_LEARNING_UNITS[0].coverage[0]));
    assert.ok(validateResearchLearningUnits(listProductionDefinitions(), [...RESEARCH_LEARNING_UNITS, RESEARCH_LEARNING_UNITS[0]]).length);
    assert.ok(validateResearchLearningUnits(listProductionDefinitions(), [{...RESEARCH_LEARNING_UNITS[0], subjectId:'food-safety'}]).length);
});
test('coverage requires supplied source and recipe membership, with no duplicate units', () => {
    const source = {id:'book-basic-smithing',recipes:['craft-copper-trail-clasp']};
    assert.deepEqual(listResearchLearningUnitsForSources([]), []);
    assert.deepEqual(listResearchLearningUnitsForSources([{...source,recipes:[]}]), []);
    assert.deepEqual(listResearchLearningUnitsForSources([source,source]).map(x=>x.id), ['metallurgy-metal-forming-basics']);
});
