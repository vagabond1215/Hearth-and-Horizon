import { coordinateKey } from '../data/coordinates.js';
import { getPointOfInterest } from '../data/pointsOfInterest.js';
import { isSettlementLocality } from './localityClassificationEngine.js';
import { getPoiScheduleStatus } from './npcScheduleEngine.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';

// Reviewed existing merchants only. No new stock, premises or service grants.
const MERCHANTS = Object.freeze({
    'merewatch-landing': Object.freeze({ poiId: 'poi-great-mere-fishery-exchange', npcId: 'npc-great-mere-essel-wren' }),
    'tideglass-landing': Object.freeze({ poiId: 'poi-tideglass-exchange', npcId: 'npc-tideglass-lessa-venn' }),
});

export function usesVillageMerchantAccess(placeId) {
    return Object.hasOwn(MERCHANTS, placeId) && isSettlementLocality(placeId);
}

// Proposed-mode policy can be exercised independently of activation in tests.
// Production callers use the canonical classifier; no command can override it.
export function evaluateVillageMerchantAccess(state, shopQuery = '') {
    const fail = (code, reason) => Object.freeze({ ok: false, code, reason, poi: null });
    const placeId = state?.currentPlaceId;
    const merchant = Object.hasOwn(MERCHANTS, placeId) ? MERCHANTS[placeId] : null;
    if (!merchant) return fail('shop.not-found', 'There is no reviewed merchant here.');
    const poi = getPointOfInterest(merchant.poiId);
    const query = normalize(shopQuery);
    if (!poi || poi.placeId !== placeId || !poi.actions.includes('shop') ||
        (query && !normalize(poi.id).includes(query) && !normalize(poi.name).includes(query))) {
        return fail('shop.not-found', 'There is no matching merchant here.');
    }
    if (state.activeBattle?.phase === 'active') return fail('shop.in-combat', 'You cannot trade while engaged in battle.');
    if (state.travel?.active) return fail('shop.travel-active', 'Finish or stop the current journey before trading.');
    if (state.activePoiId !== poi.id || state.position?.placeId !== placeId ||
        coordinateKey(state.position) !== coordinateKey(poi.coordinate)) {
        return fail('shop.merchant-not-reached', 'Approach the local merchant before trading.');
    }
    const busy = getBlockingHandsOnTask(state);
    if (busy) return fail('shop.work-active', busy.label + ' is still in progress.');
    if (!Number.isInteger(state.worldTime?.totalSeconds) || state.worldTime.totalSeconds < 0) {
        return fail('shop.merchant-time-unavailable', 'Merchant availability cannot be determined.');
    }
    const schedule = getPoiScheduleStatus(state, poi);
    if (!schedule.scheduled || schedule.npcId !== merchant.npcId || schedule.placeId !== placeId) {
        return fail('shop.merchant-schedule-unavailable', 'Merchant availability cannot be determined.');
    }
    if (!schedule.available) return fail('shop.merchant-closed', 'The merchant is not available right now.');
    if (!(state.npcs ?? []).some(npc => npc.id === merchant.npcId && npc.identity?.locationId === placeId)) {
        return fail('shop.merchant-absent', 'The local merchant is not here.');
    }
    return Object.freeze({ ok: true, code: 'shop.merchant-accessible', poi });
}

function normalize(value) {
    return String(value ?? '').trim().toLowerCase().replace(/[’']/g, '').replace(/\s+/g, '-');
}
