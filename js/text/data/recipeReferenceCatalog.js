import { listProductionDefinitions } from './productionCatalog.js';
import { listRecipeEditions, getRecipeEditionForRecipe } from './recipeEditionCatalog.js';

// Transitional authored reference profiles, independent of execution capabilities.
// These describe existing on-site consultation offers, not physical inventory or furnishings.
const referenceProfiles = Object.freeze({
    blacksmithing: Object.freeze(['forge', 'workshop']),
    goldsmithing: Object.freeze(['forge', 'workshop']),
    engineer: Object.freeze(['forge', 'workshop']),
    cooking: Object.freeze(['kitchen']),
    woodworking: Object.freeze(['woodshop', 'workshop']),
    tanning: Object.freeze(['tannery', 'workshop']),
    craftSupport: Object.freeze(['workshop']),
});

// Stable POI-scoped collection identity. Future authored shelves, racks, drawers,
// archives and portable containers may each supply their own collection.
export function getPoiReferenceCollection(poi) {
    if (!poi?.id) return null;
    const subjects = new Set((poi.tags ?? []).flatMap(tag =>
        Object.hasOwn(referenceProfiles, tag) ? referenceProfiles[tag] : []));
    if (!subjects.size) return null;
    const books = listRecipeEditions().filter(book => subjects.has(book.station));
    const patterns = listProductionDefinitions().filter(d => !getRecipeEditionForRecipe(d.id)
        && d.requiredStationTags.length && d.requiredStationTags.every(tag => subjects.has(tag)))
        .map(d => Object.freeze({ id: 'pattern-' + d.id, name: d.name,
            recipes: Object.freeze([d.id]), kind: 'Individual pattern' }));
    return Object.freeze({
        id: 'reference-collection:' + poi.id,
        poiId: poi.id,
        storageKind: 'unspecified',
        sources: Object.freeze([...books, ...patterns]),
    });
}
