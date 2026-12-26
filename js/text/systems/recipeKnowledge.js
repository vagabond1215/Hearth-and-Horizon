import { getProductionDefinition, listProductionDefinitions } from '../data/productionCatalog.js';
import { listRecipeEditions, getRecipeEditionForRecipe } from '../data/recipeEditionCatalog.js';
import { getContextualPois } from '../data/pointsOfInterest.js';
import { getWorkstationTagsForPoi } from './workstationEngine.js';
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
    const tags = getWorkstationTagsForPoi(workplace);
    const books = listRecipeEditions().filter(book => tags.includes(book.station) && !state.player.keyItems.includes(book.id));
    const patterns = listProductionDefinitions().filter(d => !getRecipeEditionForRecipe(d.id) && !knowsRecipe(state, d.id)
        && d.requiredStationTags.length && d.requiredStationTags.every(tag => tags.includes(tag)))
        .map(d => ({ id: 'pattern-' + d.id, name: d.name, recipes: [d.id], kind: 'Individual pattern' }));
    return [...books, ...patterns];
}

export function studyRecipeSource(state, id) {
    const source = availableLessons(state).find(entry => entry.id === id);
    if (!source) return { ok: false, message: 'Already studied or unavailable at this workplace.' };
    const names = source.recipes.map(recipe => getProductionDefinition(recipe).name);
    state.player.keyItems.push(id);
    return { ok: true, message: `You study ${source.name} here and learn: ${names.join(', ')}. The reference stays here. No Coin or supplies spent.` };
}
