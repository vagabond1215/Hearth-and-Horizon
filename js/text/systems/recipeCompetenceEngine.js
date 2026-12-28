// Read-only competence coverage. Missing subject/technique records are not
// equivalent to zero knowledge. No rank-to-competence conversion.
export function projectRecipeCompetence(evidence) {
    if (!evidence) return null;
    const subjectIds = evidence.relationship?.subjectIds;
    const techniqueIds = evidence.techniqueDemands;
    const coverage = (ids, field) => ids == null ? null : Object.freeze(
        [...new Set(ids)].map(id => Object.freeze({ [field]: id, competence: null }))
    );
    return Object.freeze({
        recipeId: evidence.recipeId,
        subjects: coverage(subjectIds, 'subjectId'),
        techniques: coverage(techniqueIds, 'techniqueId'),
        familiarity: evidence.awareness.familiarity,
        operationProficiency: evidence.operationProficiency,
        tradeProficiency: evidence.tradeProficiency,
        intelligence: evidence.intelligence,
        // No assessed gaps until canonical knowledge and experience exist.
        assessments: Object.freeze([]),
    });
}
