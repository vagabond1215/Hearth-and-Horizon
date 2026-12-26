import { selectStableReferenceStock } from './recipeReferenceStock.js';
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

// Authored consultation locations. These are descriptive storage anchors,
// not inventory containers or permission to take physical copies.
// Unlisted venues retain transitional offers until their content is authored.
const authoredCollections = Object.freeze({
    'poi-sandoria-n-amarefice': Object.freeze({
        storageKind: 'shelf', name: 'Woodworking reference shelf',
        editionIds: Object.freeze(['book-basic-wood']),
    }),
    'poi-sandoria-n-cheupirudaux': Object.freeze({
        storageKind: 'plan-rack', name: 'Woodshop plans and manuals',
        editionIds: Object.freeze(['book-basic-wood']),
    }),
    'poi-bastok-markets-reinberta': Object.freeze({
        storageKind: 'shelf', name: 'Metalworking manuals and design notes',
        editionIds: Object.freeze(['book-basic-smithing', 'book-apprentice-smithing',
            'book-journeyman-smithing', 'book-master-smithing', 'book-fine-metal', 'book-base-metal-alloys']),
    }),
});

// Stable POI-scoped collection identity. Authored edition membership overrides
// the transitional profile; individual patterns retain their existing policy.
export function getPoiReferenceCollection(poi) {
    if (!poi?.id) return null;
    const subjects = new Set((poi.tags ?? []).flatMap(tag =>
        Object.hasOwn(referenceProfiles, tag) ? referenceProfiles[tag] : []));
    const authored = Object.hasOwn(authoredCollections, poi.id) ? authoredCollections[poi.id] : null;
    if (!subjects.size && !authored) return null;
    const collectionId = 'reference-collection:' + poi.id;
    const coreIds = authored?.editionIds ?? [];
    const optionalIds = authored?.optionalStock ? selectStableReferenceStock({
        collectionId, poolId: authored.optionalStock.poolId,
        eligibleIds: authored.optionalStock.editionIds.filter(id => listRecipeEditions().some(book => book.id === id)),
        coreIds, count: authored.optionalStock.count,
    }) : [];
    const books = listRecipeEditions().filter(book => authored
        ? coreIds.includes(book.id) || optionalIds.includes(book.id) : subjects.has(book.station));
    const patterns = listProductionDefinitions().filter(d => !getRecipeEditionForRecipe(d.id)
        && d.requiredStationTags.length && d.requiredStationTags.every(tag => subjects.has(tag)))
        .map(d => Object.freeze({ id: 'pattern-' + d.id, name: d.name,
            recipes: Object.freeze([d.id]), kind: 'Individual pattern' }));
    return Object.freeze({
        id: collectionId,
        poiId: poi.id,
        storageKind: authored?.storageKind ?? 'unspecified',
        name: authored?.name ?? 'On-site references',
        accessPolicy: 'entered-public-consultation',
        sources: Object.freeze([...books, ...patterns]),
    });
}
