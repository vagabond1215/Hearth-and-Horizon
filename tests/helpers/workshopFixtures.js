import { startProductionWork } from '../../js/text/systems/productionEngine.js';
import { setPositionAndDiscover } from '../../js/text/systems/atlasEngine.js';
import { getPlace } from '../../js/text/data/places.js';
import { getPointOfInterest } from '../../js/text/data/pointsOfInterest.js';
import { enterLocalityPoi } from '../../js/text/systems/localityEngine.js';
import { requiresPoiEntryTransition } from '../../js/text/systems/localKnowledgeEngine.js';
import { reachPoi } from './localKnowledgeTestSupport.js';
import { createNewGameState } from '../../js/text/gameState.js';
import { listProductionDefinitions } from '../../js/text/data/productionCatalog.js';
import { getHomeInfrastructureDefinition } from '../../js/text/data/homeInfrastructure.js';
import { createProject } from '../../js/text/systems/projectEngine.js';
import { recipeKey } from '../../js/text/systems/recipeKnowledge.js';
import { getEquipmentCatalogEntry } from '../../js/text/data/equipmentCatalog.js';
import { addItemToContainer } from '../../js/text/systems/inventoryEngine.js';

// Downstream mechanics fixtures isolate material, provenance, permission and skill checks from study.
export function createArtisanState(options) {
    const state = createNewGameState(options);
    state.player.keyItems.push(...new Set(listProductionDefinitions().map(d => recipeKey(d.id))));
    return state;
}

export function withLegacyStorage(state) {
    state.player.inventoryState.home.placedFurniture = ['bronze-bed', 'maple-table'];
    return state;
}

export function existingProject(state, id) {
    withLegacyStorage(state);
    const d = getHomeInfrastructureDefinition(id);
    const result = createProject(state, {
        kind: d.projectKind, label: d.name, laborSeconds: d.laborSeconds,
        materials: d.materials.map(({ itemId, name, quantity }) => ({ itemId, name, quantity })),
        data: { homeInfrastructureId: id, homePlaceId: state.currentPlaceId,
            furnitureId: d.benefit.furnitureId ?? null, containerId: d.benefit.containerId ?? null, completionApplied: false },
    });
    if (!result.ok) throw new Error(result.display?.text);
}

export function establishedBed(state) {
    state.player.keyItems.push('garden-' + state.currentPlaceId);
    const added = addItemToContainer(state.player.inventoryState, 'inventory', getEquipmentCatalogEntry('digging-spade'));
    if (!added.ok) throw new Error(added.reason);
}

export function returnToPlace(state, placeId) {
    setPositionAndDiscover(state, placeId, getPlace(placeId).coordinateSystem.start);
}

// Use an actual entered workplace in engine fixtures. Arbitrary tags cannot supply a station.
export function startAtWorkshop(state, recipe, station) {
    const poi = getPointOfInterest({
        kitchen: 'poi-waters-chomo-jinjahl', woodshop: 'poi-sandoria-n-cheupirudaux',
        forge: 'poi-bastok-markets-reinberta', tannery: 'poi-sandoria-s-faulpie',
        workshop: 'poi-sandoria-s-faulpie',
    }[station]);
    if (state.activePoiId !== poi.id) {
        setPositionAndDiscover(state, poi.placeId, poi.coordinate);
        reachPoi(state, poi.id);
        if (requiresPoiEntryTransition(poi) && !enterLocalityPoi(state, poi.id).ok) throw new Error('Could not enter ' + poi.name);
    }
    return startProductionWork(state, recipe);
}
