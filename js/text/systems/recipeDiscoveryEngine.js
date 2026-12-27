import { getProductionDefinition } from '../data/productionCatalog.js';
import { getAccessibleRecipeReferences } from './recipeReferenceAccessEngine.js';

export function validateRecipeDiscoveries(records) {
    if (!records || typeof records !== 'object' || Array.isArray(records)) return ['recipeDiscoveries must be an object.'];
    return Object.entries(records).flatMap(([id, value]) =>
        getProductionDefinition(id) && value === true ? [] : ['Invalid recipe discovery: ' + id]);
}

// Explicit encounter only. Resolve current access from authoritative state.
export function discoverAccessibleRecipes(state) {
    return recordDiscoveries(state, getAccessibleRecipeReferences(state));
}

// An explicit encounter with one currently accessible source.
export function discoverRecipeReference(state, sourceId) {
    const source = getAccessibleRecipeReferences(state).find(entry => entry.id === sourceId);
    if (!source) return { ok: false, count: 0 };
    return { ok: true, count: recordDiscoveries(state, [source]), source };
}

function recordDiscoveries(state, sources) {
    if (!state?.player?.progression) return 0;
    const progression = state.player.progression;
    const previous = progression.recipeDiscoveries ?? {};
    const ids = [...new Set(sources.flatMap(source => source.recipes))]
        .filter(id => getProductionDefinition(id) && !Object.hasOwn(previous, id));
    if (ids.length) progression.recipeDiscoveries = { ...previous, ...Object.fromEntries(ids.map(id => [id, true])) };
    return ids.length;
}
