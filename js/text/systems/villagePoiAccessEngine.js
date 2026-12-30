import { coordinateKey } from '../data/coordinates.js';
import { getPointOfInterest } from '../data/pointsOfInterest.js';
import { getVillageLandApproach } from '../data/villageLandApproachCatalog.js';
import { isSettlementLocality } from './localityClassificationEngine.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';
import { getPoiScheduleStatus, describeNpcScheduleStatus } from './npcScheduleEngine.js';
import { isSceneryPoint } from './localityNarrative.js';
import { evaluateVillageMerchantAccess } from './villageMerchantAccessEngine.js';

// Existing reviewed named residents, including those without recurring hours.
const CONTACTS = Object.freeze({
    'poi-great-mere-fishery-exchange': 'npc-great-mere-essel-wren',
    'poi-great-mere-lakesmens-hall': 'npc-great-mere-jory-tamm',
    'poi-great-mere-ferry-landing': 'npc-great-mere-nara-veil',
    'poi-tideglass-exchange': 'npc-tideglass-lessa-venn',
    'poi-tideglass-pilot-house': 'npc-tideglass-orin-cade',
    'poi-tideglass-smokehouse': 'npc-tideglass-maela-thorne',
});

export function usesVillagePoiAccess(placeId) {
    return Boolean(getVillageLandApproach(placeId)) && isSettlementLocality(placeId);
}

// A query selects only the active point, never a second point on its cell.
// This policy can be evaluated independently of activation in fixtures.
export function evaluateVillagePoiAccess(state, action = 'talk', query = '') {
    const fail = (code, message) => ({ ok: false, code, message, data: {} });
    const placeId = state?.currentPlaceId;
    if (!getVillageLandApproach(placeId)) return fail('locality.poi-unavailable', 'No reviewed village context is available.');
    if (state.activeBattle?.phase === 'active') return fail('locality.in-combat', 'You cannot interact with local services in battle.');
    if (state.travel?.active) return fail('locality.travel-active', 'Finish or stop the current journey first.');
    const busy = getBlockingHandsOnTask(state);
    if (busy) return fail('locality.work-active', busy.label + ' is still in progress.');
    const poi = getPointOfInterest(state.activePoiId);
    const target = normalize(query);
    if (!poi || poi.placeId !== placeId || state.position?.placeId !== placeId ||
        coordinateKey(state.position) !== coordinateKey(poi.coordinate) ||
        (target && !normalize(poi.id).includes(target) && !normalize(poi.name).includes(target))) {
        return fail('locality.poi-not-present', 'Reach or enter the matching local point before interacting.');
    }
    if (!Number.isInteger(state.worldTime?.totalSeconds) || state.worldTime.totalSeconds < 0) {
        return fail('locality.poi-time-unavailable', 'Local service availability cannot be determined.');
    }
    const availability = getPoiScheduleStatus(state, poi);
    const canonical = normalize(action) === 'trust' ? 'companion' : normalize(action);
    const scenery = isSceneryPoint({ ...poi, availability });
    if (canonical === 'inspect' || (canonical === 'talk' && scenery)) {
        if (!scenery) return fail('locality.poi-action-unsupported', 'There is someone here to speak with instead.');
        return { ok: true, poi, action: 'inspect', npcId: null };
    }
    if (!poi.actions.includes(canonical)) return fail('locality.poi-action-unsupported', 'That action is not available here.');
    if (canonical === 'shop') {
        const access = evaluateVillageMerchantAccess(state, poi.id);
        if (!access.ok) return fail(access.code, access.reason);
    }
    if (availability.scheduled && !availability.available) {
        return fail('locality.poi-unavailable-now', describeNpcScheduleStatus(availability));
    }
    const npcId = Object.hasOwn(CONTACTS, poi.id) ? CONTACTS[poi.id] : availability.npcId;
    if (!npcId || (availability.npcId && availability.npcId !== npcId) ||
        !(state.npcs ?? []).some(npc => npc.id === npcId && npc.identity?.locationId === placeId)) {
        return fail('locality.poi-npc-absent', 'The local representative is not currently here.');
    }
    return { ok: true, poi, action: canonical, npcId };
}

function normalize(value) {
    return String(value ?? '').trim().toLowerCase().replace(/[’']/g, '').replace(/\s+/g, '-');
}
