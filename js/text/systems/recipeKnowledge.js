import { getProductionDefinition, listProductionDefinitions } from '../data/productionCatalog.js';
import { getContextualPois } from '../data/pointsOfInterest.js';
import { getWorkstationTagsForPoi } from './workstationEngine.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';

// Keys identify fixed editions. Do not expand an acquired edition when adding recipes.
const starting = new Set(['process-redstone-copper-ingot', 'process-timbercross-clean-bronze-dace', 'process-headwater-dress-trout', 'process-delta-clean-eel']);
const volumes = [
    ['basic-smithing', 'Basic Metalworking', 'forge', ['craft-copper-trail-clasp', 'salvage-copper-trail-clasp', 'process-copper-scrap-remelt']],
    ['apprentice-smithing', 'Apprentice Metalworking', 'forge', ['process-material-copper-wire', 'craft-material-iron-nail-set', 'craft-material-iron-hinge-set']],
    ['journeyman-smithing', 'Journeyman Metalworking', 'forge', ['process-material-silver-ingot', 'process-material-silver-wire']],
    ['master-smithing', 'Master Metalworking', 'forge', ['craft-material-cloudsilver-spellwire', 'craft-material-steel-blade-blank']],
    ['fine-metal', 'Fine Metalwork', 'forge', ['craft-material-silver-setting-kit'], 'Specialty tome'],
    ['basic-leather', 'Basic Leatherworking', 'tannery', ['process-elderwood-tanned-hide', 'craft-elderwood-hide-binding', 'craft-elderwood-forester-gloves']],
    ['leather-patterns', 'Leather Armor Patterns', 'tannery', ['craft-leather-vest', 'craft-leather-trousers', 'craft-elderwood-waywarden-mantle'], 'Specialty tome'],
    ['basic-wood', 'Basic Woodworking', 'woodshop', ['craft-elderwood-resin-board', 'process-elderwood-resin-pitch', 'craft-elderwood-trail-repair-bundle', 'craft-elderwood-hunters-bracer']],
    ['basic-provisions', 'Basic Provisioning', 'kitchen', ['cook-starfen-bluekelp-broth', 'cook-silverfin-sweetroot-stew']],
    ['base-metal-alloys', 'Base Metals and Alloys', 'forge', ['process-material-tin-ingot', 'process-material-lead-ingot', 'process-material-bronze-ingot', 'process-material-pewter-ingot', 'process-material-solder-bar'], 'Specialty tome'],
].map(([id, name, station, recipes, kind = 'Trade book']) => Object.freeze({
    id: 'book-' + id, name, station, recipes: Object.freeze(recipes), kind,
}));
const editions = new Map(volumes.flatMap(book => book.recipes.map(id => [id, book])));
export function recipeKey(id) {
    return editions.get(id)?.id ?? 'pattern-' + id;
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
    const books = volumes.filter(book => tags.includes(book.station) && !state.player.keyItems.includes(book.id));
    const patterns = listProductionDefinitions().filter(d => !editions.has(d.id) && !knowsRecipe(state, d.id)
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
