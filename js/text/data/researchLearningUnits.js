import { getRecipeEditionForRecipe } from './recipeEditionCatalog.js';
import { getManufacturingRecipeRelationship } from './manufacturingRelationships.js';

// Explicit pilot learning content. No duration, access or award authority.
const unit = (id, subjectId, title, depth, sourceId, recipeId) => Object.freeze({
    id, subjectId, title, depth, coverage: Object.freeze([Object.freeze({ sourceId, recipeId })]),
});
export const RESEARCH_LEARNING_UNITS = Object.freeze([
    unit('metallurgy-metal-forming-basics', 'metallurgy', 'Basic metal properties', 'foundational', 'book-basic-smithing', 'craft-copper-trail-clasp'),
    unit('metallurgy-silver-refining', 'metallurgy', 'Silver refining principles', 'intermediate', 'book-journeyman-smithing', 'process-material-silver-ingot'),
    unit('edge-geometry-sword-basics', 'edge-geometry', 'Sword edge geometry', 'foundational', 'pattern-craft-bronze-sword', 'craft-bronze-sword'),
    unit('food-safety-stew-basics', 'food-safety', 'Safe preparation of stew', 'foundational', 'book-basic-provisions', 'cook-silverfin-sweetroot-stew'),
    unit('ingredient-preparation-fowl', 'ingredient-preparation', 'Preparation of fowl', 'foundational', 'pattern-cook-starfen-fen-duck', 'cook-starfen-fen-duck'),
]);

export function listResearchLearningUnitsForSources(sources) {
    return Object.freeze(RESEARCH_LEARNING_UNITS.filter(unit => unit.coverage.some(anchor =>
        sources.some(source => source.id === anchor.sourceId && source.recipes.includes(anchor.recipeId)))));
}

export function validateResearchLearningUnits(definitions, units = RESEARCH_LEARNING_UNITS) {
    const issues = [], seen = new Set();
    const recipes = new Map(definitions.map(recipe => [recipe.id, recipe]));
    for (const entry of units) {
        if (seen.has(entry.id) || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(entry.id)) issues.push('Invalid learning unit ID: ' + entry.id);
        seen.add(entry.id);
        if (!entry.title || !['foundational', 'intermediate', 'advanced'].includes(entry.depth) || !entry.coverage?.length) issues.push('Invalid learning unit content: ' + entry.id);
        for (const anchor of entry.coverage ?? []) {
            const recipe = recipes.get(anchor.recipeId);
            const edition = getRecipeEditionForRecipe(anchor.recipeId);
            const expected = edition?.id ?? (recipe?.requiredStationTags?.length ? 'pattern-' + anchor.recipeId : null);
            if (!recipe || expected !== anchor.sourceId || !getManufacturingRecipeRelationship(anchor.recipeId)?.subjectIds.includes(entry.subjectId)) issues.push('Invalid learning unit coverage: ' + entry.id);
        }
    }
    return issues;
}
