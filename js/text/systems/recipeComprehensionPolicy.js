// Pure decision contract. Assessed gaps must come from a future competence
// authority; raw proficiency, rank and Intelligence are not gap assessments.
const gaps = Object.freeze(['none', 'consultation', 'study', 'unknown']);
export function evaluateRecipeComprehension(evidence, assessments = []) {
    if (!evidence?.awareness) return null;
    const { awareness } = evidence;
    const bySource = new Map();
    for (const assessment of assessments) {
        if (!awareness.sources.some(source => source.id === assessment.sourceId)) continue;
        if (bySource.has(assessment.sourceId)) throw new Error('Duplicate source assessment');
        for (const key of ['conceptualGap', 'proceduralGap']) {
            if (!gaps.includes(assessment[key])) throw new Error('Invalid comprehension gap: ' + key);
        }
        bySource.set(assessment.sourceId, assessment);
    }
    const sources = Object.freeze(awareness.sources.map(source => {
        const assessment = bySource.get(source.id);
        const values = assessment ? [assessment.conceptualGap, assessment.proceduralGap] : ['unknown'];
        const studyNeed = values.includes('unknown') ? 'unevaluated'
            : values.includes('study') ? 'substantial-study'
            : values.includes('consultation') ? 'careful-consultation' : 'cursory-consultation';
        return Object.freeze({ sourceId: source.id, studyNeed });
    }));
    return Object.freeze({
        recipeId: evidence.recipeId,
        independentRecall: awareness.learned ? 'legacy-learned' : awareness.remembered ? 'unassessed-memory' : 'not-established',
        sources,
        // This contract cannot authorize execution or award permanent knowledge.
        executionReadiness: 'unevaluated',
    });
}
