import { listProductionDefinitions } from '../data/productionCatalog.js';
import { knowsRecipe } from './recipeKnowledge.js';
import { getAccessibleRecipeReferences } from './recipeReferenceAccessEngine.js';

// Read-only recipe-first projection. Knowledge and reference access are independent.
// Execution requirements and active work orders remain production-engine concerns.
export function listRecipeAwareness(state) {
    if (!state?.player) return Object.freeze([]);
    const references = new Map();
    for (const source of getAccessibleRecipeReferences(state)) {
        for (const id of source.recipes) {
            if (!references.has(id)) references.set(id, new Map());
            references.get(id).set(source.id, Object.freeze({ id: source.id, name: source.name, kind: source.kind }));
        }
    }
    return Object.freeze(listProductionDefinitions().flatMap(definition => {
        const learned = knowsRecipe(state, definition.id);
        const sources = Object.freeze([...(references.get(definition.id)?.values() ?? [])]);
        const record = state.player.progression?.recipeFamiliarity?.[definition.id];
        const familiarity = Object.freeze({ studySessions: record?.studySessions ?? 0,
            successfulExecutions: record?.successfulExecutions ?? 0 });
        const remembered = state.player.progression?.recipeDiscoveries?.[definition.id] === true || familiarity.studySessions > 0 || familiarity.successfulExecutions > 0;
        if (!learned && !sources.length && !remembered) return [];
        return [Object.freeze({ recipeId: definition.id, learned,
            referenceAvailable: sources.length > 0, sources, familiarity, remembered,
            knowledgeMode: learned ? 'learned' : sources.length ? 'reference' : 'remembered' })];
    }));
}

// Execution eligibility deliberately excludes remembered-only recipes.
export function listRecipeAvailability(state) {
    return Object.freeze(listRecipeAwareness(state).filter(entry => entry.learned || entry.referenceAvailable));
}
