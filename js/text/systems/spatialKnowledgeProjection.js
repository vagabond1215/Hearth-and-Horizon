import { getPointOfInterest } from '../data/pointsOfInterest.js';
import { getPoiKnowledge, getKnownPoiOccupation } from './localKnowledgeEngine.js';
import { coordinateKey, parseCoordinate } from '../data/coordinates.js';
import { getPlace, isCoordinateInsidePlace } from '../data/places.js';

// Canonical numeric addresses are stable references, not generated sector IDs.
// Atlas remains the sole owner of visited-address memory.
export function projectKnownGridAddresses(state, placeId = state?.currentPlaceId) {
    const place = getPlace(placeId);
    if (!place) return [];
    const current = state?.currentPlaceId === placeId ? coordinateKey(state.position) : null;
    const keys = new Set(Object.keys(state?.atlas?.[placeId]?.visited ?? {}));
    if (current && current !== 'unknown') keys.add(current);
    return [...keys].flatMap(key => {
        const p = parseCoordinate(key);
        if (p?.kind !== 'numeric' || !isCoordinateInsidePlace(place, p)) return [];
        return [{ placeId, addressKey: coordinateKey(p), x: p.x, y: p.y, current: key === current }];
    });
}

// A sighting or remembered name alone does not establish a map coordinate.
// Only the occupied/current anchor at the actual current address is projected.
export function projectCurrentAddressPoi(state) {
    const placeId = state?.currentPlaceId;
    const anchor = state?.localKnowledge?.currentAnchor;
    const id = state?.activePoiId ?? (anchor?.type === 'poi' && anchor.placeId === placeId ? anchor.id : null);
    const poi = id ? getPointOfInterest(id) : null;
    if (!poi || poi.placeId !== placeId || coordinateKey(poi.coordinate) !== coordinateKey(state.position)) return null;
    const knowledge = getPoiKnowledge(state, id);
    if (!knowledge || !['sighted','recognized','familiar'].includes(knowledge.knowledgeState)) return null;
    return { label: knowledge.learnedName ? poi.name : getKnownPoiOccupation(state, poi) ?? 'Unidentified point of interest' };
}
