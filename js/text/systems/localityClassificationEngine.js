import { getPlace } from '../data/places.js';

export const SETTLEMENT_LOCALITY_TYPES = Object.freeze(['city', 'cityInterior', 'travelHub']);

export const REVIEWED_VILLAGE_LOCALITY_IDS = Object.freeze(['merewatch-landing', 'tideglass-landing']);

export function isSettlementLocality(placeOrId) {
    const place = typeof placeOrId === 'string' ? getPlace(placeOrId) : placeOrId;
    return Boolean(place
        && Number(place.dangerLevel ?? 0) === 0
        && (SETTLEMENT_LOCALITY_TYPES.includes(place.type) ||
            (place.type === 'village' && REVIEWED_VILLAGE_LOCALITY_IDS.includes(place.id)))
        && !place.flags?.externalPlaceholder);
}

// Public coordinate movement is replaced only in the two reviewed village
// localities, once their canonical classifier is enabled. This does not itself
// adopt villages or change the existing city/topology movement policy.
export function usesVillageLocalityMovement(placeId) {
    return REVIEWED_VILLAGE_LOCALITY_IDS.includes(placeId) && isSettlementLocality(placeId);
}
