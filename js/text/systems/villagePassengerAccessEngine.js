import { coordinateKey } from '../data/coordinates.js';
import { getPointOfInterest } from '../data/pointsOfInterest.js';
import { isSettlementLocality } from './localityClassificationEngine.js';
import { getPoiScheduleStatus } from './npcScheduleEngine.js';

// Reviewed service-desk bindings, not boarding stops or new route authority.
// Activation remains owned by the canonical locality classifier (V1c).
const DESKS = Object.freeze({
    'merewatch-landing': Object.freeze({
        poiId: 'poi-great-mere-ferry-landing',
        npcId: 'npc-great-mere-nara-veil',
        serviceIds: Object.freeze(['service-great-mere-ferry', 'service-mere-delta-packet']),
    }),
    'tideglass-landing': Object.freeze({
        poiId: 'poi-tideglass-pilot-house',
        npcId: 'npc-tideglass-orin-cade',
        serviceIds: Object.freeze(['service-mere-delta-packet']),
    }),
});

export function usesVillagePassengerAccess(placeId) {
    return Object.hasOwn(DESKS, placeId) && isSettlementLocality(placeId);
}

// Evaluates the proposed adopted-mode rule independently of activation,
// so fixtures can exercise it without mutating the classifier or live state.
// No player-supplied mode override is accepted by either production caller.
export function evaluateVillagePassengerAccess(state, serviceId, placeId = state?.currentPlaceId) {
    const fail = (code, reason) => Object.freeze({ ok: false, code, reason });
    const desk = Object.hasOwn(DESKS, placeId) ? DESKS[placeId] : null;
    if (!desk || !desk.serviceIds.includes(serviceId)) {
        return fail('transport.desk-service-unavailable', 'That passenger service is not handled by this local desk.');
    }
    if (state?.currentPlaceId !== placeId || state.position?.placeId !== placeId) {
        return fail('transport.desk-not-local', 'Reach the local passenger desk before booking passage.');
    }
    if (state.activeBattle?.phase === 'active') {
        return fail('transport.in-combat', 'You cannot book passage while engaged in battle.');
    }
    if (state.travel?.active) {
        return fail('transport.already-active', 'Another journey is already active.');
    }
    const poi = getPointOfInterest(desk.poiId);
    if (!poi || poi.placeId !== placeId || !poi.actions.includes('travel') ||
        state.activePoiId !== poi.id || coordinateKey(state.position) !== coordinateKey(poi.coordinate)) {
        return fail('transport.desk-not-reached', 'Approach the local passenger desk before booking passage.');
    }
    // Schedule preview must not initialize time or grant character knowledge.
    if (!Number.isInteger(state.worldTime?.totalSeconds) || state.worldTime.totalSeconds < 0) {
        return fail('transport.desk-time-unavailable', 'Passenger service availability cannot be determined.');
    }
    const availability = getPoiScheduleStatus(state, poi);
    if (availability.scheduled && !availability.available) {
        return fail('transport.desk-closed', 'The passenger desk is not available right now.');
    }
    // Nara has a backing NPC even without an authored daily schedule.
    if ((availability.npcId && availability.npcId !== desk.npcId) ||
        !(state.npcs ?? []).some(npc => npc.id === desk.npcId && npc.identity?.locationId === placeId)) {
        return fail('transport.desk-contact-absent', 'The local passenger representative is not here.');
    }
    return Object.freeze({ ok: true, code: 'transport.desk-accessible', poiId: poi.id });
}
