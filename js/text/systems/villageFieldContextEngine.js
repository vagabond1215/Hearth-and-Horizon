import { coordinateKey, isCoordinateWithinBounds } from '../data/coordinates.js';
import { getPlace } from '../data/places.js';
import { getVillageLandApproach } from '../data/villageLandApproachCatalog.js';
import { isSettlementLocality } from './localityClassificationEngine.js';

export function usesVillageFieldContext(placeId) {
    return Boolean(getVillageLandApproach(placeId)) && isSettlementLocality(placeId);
}

// Outdoor context is necessary, not sufficient, for field work. The actual
// source/population/opportunity and activity engines retain eligibility.
export function isVillageOutdoorFieldContext(state) {
    const placeId = state?.currentPlaceId;
    const approach = getVillageLandApproach(placeId);
    if (!approach || state.position?.placeId !== placeId ||
        !isCoordinateWithinBounds(getPlace(placeId), state.position)) return false;
    if (state.activeBattle?.phase === 'active' || state.travel?.active) return false;
    if (!state.activePoiId) return true;
    // The land-route marker is explicitly outdoor, not a venue interior.
    return state.activePoiId === approach.id &&
        coordinateKey(state.position) === coordinateKey(approach.coordinate);
}

// Restrict player field actions involving an adopted village at either end.
// No change to current exploration or unrelated settlements and wilderness.
export function getVillageFieldContextBlocker(state, sourcePlaceId) {
    if (!usesVillageFieldContext(state?.currentPlaceId) && !usesVillageFieldContext(sourcePlaceId)) return null;
    if (state.currentPlaceId !== sourcePlaceId) return 'That field opportunity is not in the current place.';
    if (!isVillageOutdoorFieldContext(state)) return 'Return to a valid outdoor village context before starting field work.';
    return null;
}
