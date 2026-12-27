import { discoverRecipeReference } from './recipeDiscoveryEngine.js';
import { recordRecipeStudy } from './recipeFamiliarityEngine.js';
import { getProductionDefinition } from '../data/productionCatalog.js';
import { getRecipeEditionForRecipe } from '../data/recipeEditionCatalog.js';
import { getAccessibleRecipeReferences } from './recipeReferenceAccessEngine.js';

// Keys identify fixed editions. Do not expand an acquired edition when adding recipes.
const starting = new Set(['process-redstone-copper-ingot', 'process-timbercross-clean-bronze-dace', 'process-headwater-dress-trout', 'process-delta-clean-eel']);
export function recipeKey(id) {
    return getRecipeEditionForRecipe(id)?.id ?? 'pattern-' + id;
}

export function knowsRecipe(state, id) {
    // Preserve individual patterns learned before a recipe was grouped into a fixed edition.
    return starting.has(id) || state.player.keyItems.includes(recipeKey(id)) || state.player.keyItems.includes('pattern-' + id);
}

// Public reference copies stay at the workplace. The permanent key is the player's study record.
export function availableLessons(state) {
    return getAccessibleRecipeReferences(state).filter(source => source.kind === 'Individual pattern'
        ? !knowsRecipe(state, source.recipes[0])
        : !state.player.keyItems.includes(source.id));
}

export function studyRecipeSource(state, id) {
    const source = availableLessons(state).find(entry => entry.id === id);
    if (!source) return { ok: false, message: 'Already studied or unavailable at this workplace.' };
    const names = source.recipes.map(recipe => getProductionDefinition(recipe).name);
    state.player.keyItems.push(id);
    // Transitional legacy study still grants its fixed edition; evidence is separate.
    for (const recipe of source.recipes) recordRecipeStudy(state, recipe);
    return { ok: true, message: `You study ${source.name} here and learn: ${names.join(', ')}. The reference stays here. No Coin or supplies spent.` };
}

// Theoretical study records evidence without granting a permanent edition key.
// Until study duration and repetition rules are approved, allow one theoretical
// encounter per recipe; this is an evidence guard, not a learning threshold.
export function studyRecipeTheory(state, sourceId) {
    const source = getAccessibleRecipeReferences(state).find(entry => entry.id === sourceId);
    if (!source) return { ok: false, message: 'Reference unavailable here.' };
    const ids = source.recipes.filter(id => !knowsRecipe(state, id)
        && !(state.player.progression.recipeFamiliarity?.[id]?.studySessions > 0));
    if (!ids.length) return { ok: false, message: 'No new theoretical study available in this reference.' };
    discoverRecipeReference(state, sourceId);
    for (const id of ids) recordRecipeStudy(state, id);
    return { ok: true, message: 'You study the theory in ' + source.name + '. Permanent recipe knowledge is unchanged.' };
}
