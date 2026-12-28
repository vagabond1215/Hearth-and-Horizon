import { getContextualPois } from '../data/pointsOfInterest.js';
import { getPoiReferenceCollection } from '../data/recipeReferenceCatalog.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';

// Only existing public consultation is authorized. Unknown policies fail closed.
// Collection contents alone never authorize consultation or physical removal.
export function canConsultReferenceCollection(state, collection) {
    if (!state?.player || !collection || state.travel?.active
        || state.activeBattle?.phase === 'active' || getBlockingHandsOnTask(state)) return false;
    if (collection.accessPolicy !== 'entered-public-consultation') return false;
    return state.activePoiId === collection.poiId
        && getContextualPois(state).some(poi => poi.id === collection.poiId);
}

export function getAccessibleRecipeCollection(state) {
    if (!state?.player || !state.activePoiId) return null;
    const poi = getContextualPois(state).find(entry => entry.id === state.activePoiId);
    const collection = getPoiReferenceCollection(poi);
    return canConsultReferenceCollection(state, collection) ? collection : null;
}

export function getAccessibleRecipeReferences(state) {
    return getAccessibleRecipeCollection(state)?.sources ?? [];
}
