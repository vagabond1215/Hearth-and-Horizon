import { normalizeInstructionQuality } from './manufacturingInstructionContract.js';

// Source/recipe pairs, never a default inferred from a book title or source kind.
const profiles = Object.freeze({
    'book-basic-provisions': Object.freeze({
        'cook-silverfin-sweetroot-stew': profile('high', 'high', 'moderate'),
    }),
    'pattern-craft-bronze-sword': Object.freeze({
        'craft-bronze-sword': profile('high', 'moderate', 'low'),
    }),
    'pattern-cook-starfen-fen-duck': Object.freeze({
        'cook-starfen-fen-duck': profile('moderate', 'moderate', 'low'),
    }),
});
function profile(clarity, completeness, practicalGuidance) {
    return Object.freeze({
        quality: normalizeInstructionQuality({ clarity, completeness, practicalGuidance }),
        reliability: null,
        prerequisiteSubjectIds: null,
    });
}
export function getInstructionSourceProfile(sourceId, recipeId) {
    if (!Object.hasOwn(profiles, sourceId)) return null;
    const recipes = profiles[sourceId];
    return Object.hasOwn(recipes, recipeId) ? recipes[recipeId] : null;
}
// Caller supplies only sources already authorized by the reference access authority.
export function projectInstructionSourceEvidence(recipeId, sources) {
    return Object.freeze(sources.map(source => Object.freeze({
        sourceId: source.id,
        profile: getInstructionSourceProfile(source.id, recipeId),
    })));
}
