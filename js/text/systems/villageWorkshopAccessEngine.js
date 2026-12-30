import { coordinateKey } from '../data/coordinates.js';
import { getPointOfInterest } from '../data/pointsOfInterest.js';
import { isSettlementLocality } from './localityClassificationEngine.js';

// Existing shared surfaces and the existing entered guild only.
// Physical context is not a grant of ownership, recipes or classified facilities.
const WORKSHOP_POIS = Object.freeze({
    'merewatch-landing': Object.freeze(['poi-great-mere-lakesmens-hall', 'poi-great-mere-smokehouse-loft']),
    'tideglass-landing': Object.freeze(['poi-tideglass-smokehouse', 'poi-tideglass-tideworks']),
});

export function usesVillageWorkshopAccess(placeId) {
    return Object.hasOwn(WORKSHOP_POIS, placeId) && isSettlementLocality(placeId);
}

// Proposed adopted-mode rule, independent of classifier activation for fixtures.
// Active guild identity means entered; active landmark identity means approached.
// Staffed services retain their own availability checks. A shared physical work
// surface does not acquire invented opening hours or an attendant requirement.
export function listReachedVillageWorkshopPois(state) {
    const placeId = state?.currentPlaceId;
    if (!Object.hasOwn(WORKSHOP_POIS, placeId) || state.travel?.active ||
        state.activeBattle?.phase === 'active' || state.position?.placeId !== placeId ||
        !WORKSHOP_POIS[placeId].includes(state.activePoiId)) return [];
    const poi = getPointOfInterest(state.activePoiId);
    if (!poi || poi.placeId !== placeId ||
        coordinateKey(state.position) !== coordinateKey(poi.coordinate)) return [];
    return [poi];
}
