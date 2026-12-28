import test from 'node:test';
import assert from 'node:assert/strict';
import { projectRecipeCompetence } from '../js/text/systems/recipeCompetenceEngine.js';
import { evaluateRecipeComprehension } from '../js/text/systems/recipeComprehensionPolicy.js';
test('coverage deduplicates relevant subjects without treating rank as knowledge', () => {
    const evidence = {recipeId:'example',relationship:{subjectIds:['heat','heat','metallurgy']},techniqueDemands:['precision'],operationProficiency:{id:'metalworking',value:175},intelligence:100,awareness:{learned:false,remembered:false,sources:[{id:'print'}],familiarity:{studySessions:0,successfulExecutions:0}}};
    const result = projectRecipeCompetence(evidence);
    assert.deepEqual(result.subjects,[{subjectId:'heat',competence:null},{subjectId:'metallurgy',competence:null}]);
    assert.deepEqual(result.techniques,[{techniqueId:'precision',competence:null}]);
    assert.equal(evaluateRecipeComprehension(evidence,result.assessments).sources[0].studyNeed,'unevaluated');
    assert.equal(projectRecipeCompetence({...evidence,relationship:null,techniqueDemands:null}).subjects,null);
    assert.equal(projectRecipeCompetence(null),null);
});
