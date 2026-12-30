import { listReachedVillageWorkshopPois, usesVillageWorkshopAccess } from './villageWorkshopAccessEngine.js';
import { FACILITY_CAPABILITIES, FACILITY_GRADES, facilityMatchesOperation, getFurnitureFacility, getPoiFacility } from '../data/tradeWorkshopCatalog.js';
import { getContextualPois } from '../data/pointsOfInterest.js';

// Reuse the existing locality/entry and installed furnishing owners. No station-tag
// override or global known-catalog access can satisfy a classified operation.
export function collectAccessibleFacilities(state) {
    if (!state?.player || state.travel?.active) return [];
    const facilities = [];
    const pois = usesVillageWorkshopAccess(state.currentPlaceId)
        ? listReachedVillageWorkshopPois(state) : getContextualPois(state);
    for (const poi of pois) {
        if (state.activePoiId !== poi.id) continue;
        const facility = getPoiFacility(poi.id);
        if (facility) facilities.push({ ...facility, poiId: poi.id, placeId: poi.placeId });
    }
    const home = state.player.progression?.unlockedHomePoints?.[0];
    if (home && home === state.currentPlaceId && !state.activePoiId) {
        for (const id of new Set(state.player.inventoryState?.home?.placedFurniture ?? [])) {
            const facility = getFurnitureFacility(id);
            if (facility) facilities.push({ ...facility, id: facility.id + ':' + home, furnitureId: id, placeId: home });
        }
    }
    return facilities;
}

export function checkFacilityRequirement(state, operation) {
    if (operation?.classification !== 'pilot') return { ok: true, available: [], facility: null, blockers: [] };
    const available = collectAccessibleFacilities(state);
    const facility = available.find(entry => facilityMatchesOperation(entry, operation));
    if (facility) return { ok: true, available, facility, blockers: [] };
    const capabilities = operation.capabilityIds.map(id => FACILITY_CAPABILITIES[id].name).join(', ');
    const required = 'Requires facility: grade ' + operation.minGrade + ' (' + FACILITY_GRADES[operation.minGrade] + ') · ' + capabilities + '.';
    const eligibleCapability = available.find(entry => entry.tradeIds.includes(operation.tradeId) &&
        operation.capabilityIds.every(id => entry.capabilityIds.includes(id)));
    const detail = !available.length ? 'No accessible classified facility; reach and engage a suitable workshop.'
        : eligibleCapability ? eligibleCapability.name + ' is grade ' + eligibleCapability.grade + '; grade is insufficient.'
            : 'Current facility lacks the required trade capability: ' + capabilities + '.';
    return { ok: false, available, facility: null, blockers: [required, detail] };
}
