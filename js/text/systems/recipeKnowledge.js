import { getProductionDefinition } from '../data/productionCatalog.js';
import { getRecipeEditionForRecipe } from '../data/recipeEditionCatalog.js';
import { getContextualPois } from '../data/pointsOfInterest.js';
import { getPoiReferenceCollection } from '../data/recipeReferenceCatalog.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';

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
    if (!state?.player || state.travel?.active || state.activeBattle?.phase === 'active' || getBlockingHandsOnTask(state)) return [];
    const workplace = getContextualPois(state).find(poi => poi.id === state.activePoiId);
    if (!workplace) return [];
    const collection = getPoiReferenceCollection(workplace);
    return (collection?.sources ?? []).filter(source => source.kind === 'Individual pattern'
        ? !knowsRecipe(state, source.recipes[0])
        : !state.player.keyItems.includes(source.id));
}

export function studyRecipeSource(state, id) {
    const source = availableLessons(state).find(entry => entry.id === id);
    if (!source) return { ok: false, message: 'Already studied or unavailable at this workplace.' };
    const names = source.recipes.map(recipe => getProductionDefinition(recipe).name);
    state.player.keyItems.push(id);
    return { ok: true, message: `You study ${source.name} here and learn: ${names.join(', ')}. The reference stays here. No Coin or supplies spent.` };
}
