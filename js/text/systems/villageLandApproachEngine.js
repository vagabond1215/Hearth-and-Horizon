import { coordinateKey } from '../data/coordinates.js';
import { findRouteLeg, getRoute } from '../data/routeCatalog.js';
import { getVillageLandApproach } from '../data/villageLandApproachCatalog.js';
import { isSettlementLocality } from './localityClassificationEngine.js';

export function usesVillageLandApproach(placeId) {
    return Boolean(getVillageLandApproach(placeId)) && isSettlementLocality(placeId);
}

// The position is authoritative, not a sighted anchor or route mastery.
// An outdoor arrival at the stop is immediately a valid departure context.
export function evaluateVillageLandDeparture(state, leg) {
    const fail = (code, reason) => Object.freeze({ ok: false, code, reason });
    const approach = getVillageLandApproach(state?.currentPlaceId);
    if (!approach || leg?.route?.id !== approach.routeId ||
        leg.fromStop?.id !== approach.routeStopId || leg.fromStop?.placeId !== approach.placeId) {
        return fail('departure-route-unavailable', 'No reviewed land departure is available from this approach.');
    }
    if (state.activeBattle?.phase === 'active') {
        return fail('departure-combat', 'You cannot depart while engaged in battle.');
    }
    if (state.travel?.active) {
        return fail('departure-travel-active', 'Finish or stop your current journey first.');
    }
    if (state.activePoiId && state.activePoiId !== approach.id) {
        return fail('departure-venue-active', 'Leave the current venue before departing.');
    }
    if (state.position?.placeId !== approach.placeId ||
        coordinateKey(state.position) !== coordinateKey(approach.coordinate)) {
        return fail('departure-position-required', 'Reach the marked land approach before departing.');
    }
    return Object.freeze({ ok: true, code: 'departure-position-ready', poiId: approach.id });
}

// Proposed-mode projection for the reached approach only. No atlas prerequisite;
// existing findRouteLeg retains route order, direction and through-leg semantics.
// The production caller still checks findTravelRoute and destination restrictions.
export function listReachedVillageLandDestinations(state) {
    const approach = getVillageLandApproach(state?.currentPlaceId);
    if (!approach) return [];
    const route = getRoute(approach.routeId);
    return route.stops.flatMap(stop => {
        if (stop.placeId === approach.placeId) return [];
        const leg = findRouteLeg(approach.placeId, stop.placeId, { mode: 'walk' });
        return evaluateVillageLandDeparture(state, leg).ok ? [stop.placeId] : [];
    });
}
