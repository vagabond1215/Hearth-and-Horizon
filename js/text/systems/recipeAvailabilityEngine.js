import { listProductionDefinitions } from '../data/productionCatalog.js';
import { knowsRecipe } from './recipeKnowledge.js';
import { getAccessibleRecipeReferences } from './recipeReferenceAccessEngine.js';

// Read-only recipe-first projection. Knowledge and reference access are independent.
// Execution requirements and active work orders remain production-engine concerns.
export function listRecipeAvailability(state) {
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
        if (!learned && !sources.length) return [];
        return [Object.freeze({ recipeId: definition.id, learned,
            referenceAvailable: sources.length > 0, sources,
            knowledgeMode: learned ? 'learned' : 'reference' })];
    }));
}
