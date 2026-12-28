// Qualitative authoring vocabulary only. No scores, durations or eligibility rules.
export const RECIPE_COMPLEXITY_DIMENSIONS = Object.freeze([
    'conceptualDemand', 'proceduralDemand', 'practicalDemand',
]);
export const INSTRUCTION_QUALITY_DIMENSIONS = Object.freeze([
    'clarity', 'completeness', 'practicalGuidance',
]);
export const INSTRUCTION_DEMAND_LEVELS = Object.freeze(['low', 'moderate', 'high']);

// Null denotes missing authored evidence; a partial profile preserves known dimensions.
function normalizeProfile(profile, dimensions) {
    if (profile == null) return null;
    if (typeof profile !== 'object' || Array.isArray(profile)) throw new TypeError('Invalid instruction profile');
    for (const key of Object.keys(profile)) {
        if (!dimensions.includes(key)) throw new TypeError('Unknown instruction dimension: ' + key);
        if (profile[key] !== null && !INSTRUCTION_DEMAND_LEVELS.includes(profile[key])) throw new TypeError('Invalid instruction level: ' + key);
    }
    return Object.freeze(Object.fromEntries(dimensions.map(key => [key, profile[key] ?? null])));
}
export function normalizeRecipeComplexity(profile) {
    return normalizeProfile(profile, RECIPE_COMPLEXITY_DIMENSIONS);
}
export function normalizeInstructionQuality(profile) {
    return normalizeProfile(profile, INSTRUCTION_QUALITY_DIMENSIONS);
}
