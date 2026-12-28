import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRecipeComprehension } from '../js/text/systems/recipeComprehensionPolicy.js';

const evidence = {recipeId:'example', awareness:{learned:false, remembered:true, sources:[{id:'print'},{id:'manual'}]}};
test('competence gaps determine consultation need per authorized source', () => {
    const result = evaluateRecipeComprehension(evidence, [
        {sourceId:'print',conceptualGap:'none',proceduralGap:'none'},
        {sourceId:'manual',conceptualGap:'study',proceduralGap:'consultation'},
        {sourceId:'lost',conceptualGap:'none',proceduralGap:'none'},
    ]);
    assert.deepEqual(result.sources, [{sourceId:'print',studyNeed:'cursory-consultation'},{sourceId:'manual',studyNeed:'substantial-study'}]);
    assert.equal(result.independentRecall,'unassessed-memory');
    assert.equal(result.executionReadiness,'unevaluated');
});
test('unknown evidence stays unevaluated and learned status survives loss of sources', () => {
    assert.equal(evaluateRecipeComprehension(evidence).sources[0].studyNeed,'unevaluated');
    assert.equal(evaluateRecipeComprehension(evidence,[{sourceId:'print',conceptualGap:'none',proceduralGap:'consultation'}]).sources[0].studyNeed,'careful-consultation');
    const learned = evaluateRecipeComprehension({recipeId:'example',awareness:{learned:true,remembered:true,sources:[]}});
    assert.equal(learned.independentRecall,'legacy-learned');
    assert.deepEqual(learned.sources,[]);
    assert.equal(evaluateRecipeComprehension(null),null);
});
