import { getRecipeEditionForRecipe } from './recipeEditionCatalog.js';
import { getManufacturingRecipeRelationship } from './manufacturingRelationships.js';

// Authored amounts use hundredths of a point. Access belongs to the collection.
const unit = (id, subjectId, title, depth, sourceId, recipeId, gain, ceiling, baseMinutes) => Object.freeze({
    id, subjectId, title, depth, gain, ceiling, baseMinutes, coverage: Object.freeze([Object.freeze({ sourceId, recipeId })]),
});
export const RESEARCH_LEARNING_UNITS = Object.freeze([
    unit('metallurgy-metal-forming-basics', 'metallurgy', 'Basic metal properties', 'foundational', 'book-basic-smithing', 'craft-copper-trail-clasp', 400, 2500, 120),
    unit('metallurgy-silver-refining', 'metallurgy', 'Silver refining principles', 'intermediate', 'book-journeyman-smithing', 'process-material-silver-ingot', 500, 6000, 360),
    unit('edge-geometry-sword-basics', 'edge-geometry', 'Sword edge geometry', 'foundational', 'pattern-craft-bronze-sword', 'craft-bronze-sword', 400, 2500, 120),
    unit('food-safety-stew-basics', 'food-safety', 'Safe preparation of stew', 'foundational', 'book-basic-provisions', 'cook-silverfin-sweetroot-stew', 400, 2500, 90),
    unit('ingredient-preparation-fowl', 'ingredient-preparation', 'Preparation of fowl', 'foundational', 'pattern-cook-starfen-fen-duck', 'cook-starfen-fen-duck', 400, 2500, 120),
]);

export function listResearchLearningUnitsForSources(sources) {
    return Object.freeze(RESEARCH_LEARNING_UNITS.filter(unit => unit.coverage.some(anchor =>
        sources.some(source => source.id === anchor.sourceId && source.recipes.includes(anchor.recipeId)))));
}

export function validateResearchLearningUnits(definitions, units = RESEARCH_LEARNING_UNITS) {
    const issues = [], seen = new Set();
    const recipes = new Map(definitions.map(recipe => [recipe.id, recipe]));
    for (const entry of units) {
        if (typeof entry?.id !== 'string' || !Array.isArray(entry.coverage)) {
            issues.push('Invalid learning unit or coverage list');
            continue;
        }
        if (seen.has(entry.id) || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(entry.id)) issues.push('Invalid learning unit ID: ' + entry.id);
        seen.add(entry.id);
        if (![entry.gain, entry.ceiling, entry.baseMinutes].every(value => Number.isSafeInteger(value) && value > 0)
            || entry.gain > entry.ceiling || entry.ceiling > 10000 || !Number.isSafeInteger(entry.baseMinutes * 90)) {
            issues.push('Invalid research parameters: ' + entry.id);
        }
        if (typeof entry.title !== 'string' || !entry.title.trim() || !['foundational', 'intermediate', 'advanced'].includes(entry.depth) || !entry.coverage?.length) issues.push('Invalid learning unit content: ' + entry.id);
        const anchors = new Set();
        for (const anchor of entry.coverage) {
            if (typeof anchor?.recipeId !== 'string' || typeof anchor.sourceId !== 'string'
                || anchors.has(anchor.recipeId)) {
                issues.push('Invalid or duplicate research anchor: ' + entry.id);
                continue;
            }
            anchors.add(anchor.recipeId);
            const recipe = recipes.get(anchor.recipeId);
            const edition = getRecipeEditionForRecipe(anchor.recipeId);
            const expected = edition?.id ?? (recipe?.requiredStationTags?.length ? 'pattern-' + anchor.recipeId : null);
            if (!recipe || expected !== anchor.sourceId || !getManufacturingRecipeRelationship(anchor.recipeId)?.subjectIds.includes(entry.subjectId)) issues.push('Invalid learning unit coverage: ' + entry.id);
        }
    }
    return issues;
}
