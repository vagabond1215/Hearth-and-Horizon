import { getPlace } from '../data/places.js';

export const SETTLEMENT_LOCALITY_TYPES = Object.freeze(['city', 'cityInterior', 'travelHub']);

export function isSettlementLocality(placeOrId) {
    const place = typeof placeOrId === 'string' ? getPlace(placeOrId) : placeOrId;
    return Boolean(place
        && Number(place.dangerLevel ?? 0) === 0
        && SETTLEMENT_LOCALITY_TYPES.includes(place.type)
        && !place.flags?.externalPlaceholder);
}

// Public coordinate movement is replaced only in the two reviewed village
// localities, once their canonical classifier is enabled. This does not itself
// adopt villages or change the existing city/topology movement policy.
export function usesVillageLocalityMovement(placeId) {
    return (placeId === 'merewatch-landing' || placeId === 'tideglass-landing') && isSettlementLocality(placeId);
}
