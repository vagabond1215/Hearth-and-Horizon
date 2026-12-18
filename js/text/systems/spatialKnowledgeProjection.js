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
