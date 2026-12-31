import { listReachedVillageWorkshopPois, usesVillageWorkshopAccess } from './villageWorkshopAccessEngine.js';
import { currentResearch, listResearchOptions } from './researchEngine.js';
import { recipeTrade } from '../data/recipeTrades.js';
import { listRecipeAwareness } from './recipeAvailabilityEngine.js';
import { getAccessibleRecipeReferences } from './recipeReferenceAccessEngine.js';
import { availableLessons, knowsRecipe } from './recipeKnowledge.js';
import { localityEntryLabel, localityApproachLabel } from './localityNarrative.js';
import { formatCurrencyAmount } from '../data/currencyCatalog.js';
import { getProductionInputItem, getProductionOutputItem, listProductionDefinitions } from '../data/productionCatalog.js';
import { describeTradeOperation, facilityMatchesOperation, getPoiFacility, FACILITY_CAPABILITIES } from '../data/tradeWorkshopCatalog.js';
import { collectAccessibleFacilities } from './facilityEngine.js';
import { findItemInContainer, getContainerItemQuantity } from './inventoryEngine.js';
import { getKnownPoisForPlace, getPlayerFacingPoiName, getCurrentLocalAnchor, requiresPoiEntryTransition, canDirectlyNavigateToPoi } from './localKnowledgeEngine.js';
import { getShopCatalogForPoi } from '../data/shopCatalogs.js';
import { createCampaignRecoveryModel } from './campaignRecoveryEngine.js';
import { calculateSellValue, canSellItem } from './itemBehaviorEngine.js';
import { isSettlementLocality } from './localityEngine.js';
import { checkProductionRequirements } from './productionEngine.js';
import { describeNpcScheduleStatus, getPoiScheduleStatus } from './npcScheduleEngine.js';
import { findCurrentShopPoi } from './shopEngine.js';
import { usesVillageMerchantAccess } from './villageMerchantAccessEngine.js';
import {
    collectAvailableWorkstationTags,
    collectHomeWorkstationTags,
    getWorkstationTagsForPoi,
} from './workstationEngine.js';
import { workDurationForProficiency } from './workProficiencyEngine.js';

export const SETTLEMENT_SERVICE_BOARD_VERSION = 5;

export function createSettlementServiceBoard(state) {
    const placeId = state?.currentPlaceId ?? null;
    if (!state?.player) return emptyBoard(placeId);
    const local = isSettlementLocality(placeId);

    const actions = [];
    const localPois = local
        ? getKnownPoisForPlace(state, placeId, { includeRemembered: true }).map((poi) => ({ ...poi, name: getPlayerFacingPoiName(state, poi) }))
        : [];
    const workshopPois = localPois
        .map((poi) => ({ poi, stationTags: getWorkstationTagsForPoi(poi) }))
        .filter((entry) => entry.stationTags.length > 0);
    const accessibleFacilities = collectAccessibleFacilities(state);
    const currentStationTags = new Set(collectAvailableWorkstationTags(state));
    const contextualVillageWorkshop = usesVillageWorkshopAccess(placeId);
    const reachedWorkshopIds = contextualVillageWorkshop
        ? new Set(listReachedVillageWorkshopPois(state).map(poi => poi.id)) : null;
    const homeStationTags = new Set(collectHomeWorkstationTags(state));
    const merchant = local && findCurrentShopPoi(state);
    const contextualVillage = usesVillageMerchantAccess(placeId);
    const schedule = !contextualVillage && merchant && getPoiScheduleStatus(state, merchant);
    // The adopted village lookup has already applied the transaction's exact
    // access rule. Other settlements retain their existing presentation policy.
    const currentShopPoi = contextualVillage ? (merchant || null) : (
        merchant && localPois.some(poi => poi.id === merchant.id)
        && (!schedule.scheduled || schedule.available)
        && (!schedule.npcId || state.npcs.some(npc => npc.id === schedule.npcId && npc.identity.locationId === placeId))
        ? merchant : null);
    const currentShopCatalog = currentShopPoi ? getShopCatalogForPoi(currentShopPoi.id) : null;

    const workshops = workshopPois.map(({ poi, stationTags }) => {
        const action = createVenueAccessAction(state, poi, `settlement:workshop:${poi.id}`, 'work');
        if (action) actions.push(action);
        return Object.freeze({
            poiId: poi.id,
            name: poi.name,
            stationTags: Object.freeze([...stationTags]),
            current: getPoiFacility(poi.id) ? accessibleFacilities.some(entry => entry.poiId === poi.id)
                : contextualVillageWorkshop ? reachedWorkshopIds.has(poi.id)
                    : stationTags.some((tag) => currentStationTags.has(tag)),
            facility: getPoiFacility(poi.id),
            action,
        });
    });

    const homeWorkshop = homeStationTags.size
        ? Object.freeze({
            name: 'Your lodging workshop',
            stationTags: Object.freeze(Array.from(homeStationTags)),
            current: true,
            facilities: Object.freeze(accessibleFacilities.filter(entry => entry.furnitureId)),
        })
        : null;

    const localShops = localPois
        .filter((poi) => poi.actions.includes('shop') && getShopCatalogForPoi(poi.id))
        .map((poi) => {
            const catalog = getShopCatalogForPoi(poi.id);
            const current = currentShopPoi?.id === poi.id;
            const reached = state.activePoiId === poi.id;
            const availability = reached ? getPoiScheduleStatus(state, poi) : null;
            const blocker = availability?.scheduled && !availability.available
                ? describeNpcScheduleStatus(availability)
                : availability?.npcId && !(state.npcs ?? []).some(npc => npc.id === availability.npcId && npc.identity?.locationId === placeId)
                    ? 'The merchant is not currently here.' : null;
            const action = current ? null : createVenueAccessAction(state, poi, `settlement:shop:${poi.id}`, 'trade');
            if (action) actions.push(action);
            return Object.freeze({
                poiId: poi.id,
                name: poi.name,
                catalogName: catalog.name,
                current,
                blocker,
                action,
            });
        });

    const research = currentResearch(state);
    const options = local ? listResearchOptions(state) : [];
    let session = null;
    if (research) {
        const finish = createAction('research:finish:' + research.id, 'Finish research', 'activity.advanceToCompletion', {}, 'work');
        const cancel = createAction('research:cancel:' + research.id, 'Cancel research', 'research.cancel', { taskId: research.id }, 'work');
        actions.push(finish, cancel);
        session = { label: research.label, remaining: Math.max(0, research.completesAtWorldSeconds - state.worldTime.totalSeconds), finish, cancel };
    }
    const references = (local ? getAccessibleRecipeReferences(state) : []).map(source => {
        const action = createAction('examine:' + source.id, 'Examine · ' + source.name, 'recipe.examine', { sourceId: source.id }, 'work');
        actions.push(action);
        const units = options.filter(option => option.target.sourceId === source.id).map(option => {
            const { unitId, recipeId } = option.target;
            const start = option.gain ? createAction('research:' + option.target.poiId + ':' + source.id + ':' + recipeId + ':' + unitId,
                'Research ' + option.title, 'research.start', option.target, 'work') : null;
            if (start) actions.push(start);
            return { ...option, start };
        });
        return { id: source.id, name: source.name, kind: source.kind, action, units };
    });
    const lessons = (local ? availableLessons(state) : []).map(source => {
        const action = createAction('study:' + source.id, 'Study · ' + source.name, 'recipe.study', { sourceId: source.id }, 'work');
        actions.push(action);
        return { ...source, action };
    });
    const unfinished = new Set((state.work?.records ?? []).filter(record => ['active', 'awaitingStorage'].includes(record.status))
        .map(record => record.data?.processId));
    const availability = new Map(listRecipeAwareness(state).map(entry => [entry.recipeId, entry]));
    const production = listProductionDefinitions()
        .filter(definition => unfinished.has(definition.id) || availability.has(definition.id))
        .map((definition) => createProductionEntry(state, definition, workshopPois, currentStationTags, actions, availability.get(definition.id)));

    const trade = createTradeModel(state, currentShopPoi, currentShopCatalog, localShops, actions);
    const recovery = createRecoveryEntry(state);

    return Object.freeze({
        version: SETTLEMENT_SERVICE_BOARD_VERSION,
        available: local,
        placeId,
        walletCoin: Math.max(0, Number(state.player.wallet?.coin) || 0),
        currentStationTags: Object.freeze(Array.from(currentStationTags)),
        homeWorkshop,
        workshops: Object.freeze(workshops),
        research: session,
        references: Object.freeze(references),
        lessons,
        production: Object.freeze(production),
        trade,
        recovery,
        actions: Object.freeze(actions),
    });
}

function createProductionEntry(state, definition, workshopPois, currentStationTags, actions, availability) {
    const activeRecord = (state.work?.records ?? [])
        .find((record) => record.data?.processId === definition.id && ['active', 'awaitingStorage'].includes(record.status));
    const check = checkProductionRequirements(state, definition);
    const proficiency = Math.max(0, Number(check.proficiency) || 0);
    const missingStationTags = definition.requiredStationTags.filter((tag) => !currentStationTags.has(tag));
    const operation = check.tradeOperation;
    const target = operation.classification === 'pilot'
        ? (!check.facility.ok ? workshopPois.find(({ poi }) => facilityMatchesOperation(getPoiFacility(poi.id), operation))?.poi ?? null : null)
        : missingStationTags.length ? workshopPois.find(({ stationTags }) => missingStationTags.every((tag) => stationTags.includes(tag)))?.poi ?? null : null;
    const inputs = definition.inputs.map((input) => {
        const item = getProductionInputItem(input.itemId);
        return Object.freeze({
            itemId: input.itemId,
            name: item?.name ?? input.itemId,
            requiredQuantity: input.quantity,
            carriedQuantity: carriedQuantity(state, input.itemId),
            estimatedSellCoin: (item ? calculateSellValue(item) : 0) * input.quantity,
        });
    });
    const outputs = definition.outputs.map((output) => {
        const item = getProductionOutputItem(output.itemId);
        return Object.freeze({
            itemId: output.itemId,
            name: item?.name ?? output.itemId,
            quantity: output.quantity,
            estimatedSellCoin: (item ? calculateSellValue(item) : 0) * output.quantity,
            sinks: Object.freeze((item?.sinks ?? []).map((sink) => sink.type)),
        });
    });

    let status = check.ok ? 'ready' : 'blocked';
    let action = null;
    if (activeRecord?.status === 'active') {
        status = 'active';
        action = createAction(
            `settlement:production:advance:${activeRecord.id}`,
            `Finish · ${definition.name}`,
            'activity.advanceToCompletion',
            {},
            'work',
        );
    } else if (activeRecord?.status === 'awaitingStorage') {
        status = 'awaitingStorage';
        action = createAction(
            `settlement:production:claim:${activeRecord.id}`,
            'Claim finished goods',
            'production.claimOutputs',
            { workId: activeRecord.id },
            'work',
        );
    } else if (check.ok) {
        action = createAction(
            `settlement:production:start:${definition.id}`,
            `Start · ${definition.name}`,
            'production.start',
            { processId: definition.id, containerId: 'inventory' },
            'work',
        );
    } else if (availability?.knowledgeMode === 'remembered') {
        status = 'blocked';
    } else if (target && operation.classification === 'pilot') {
        status = 'needsWorkshop';
        action = createVenueAccessAction(state, target, 'settlement:production:facility:' + definition.id + ':' + target.id, 'work');
    } else if (target) {
        status = 'needsWorkshop';
        action = createVenueAccessAction(state, target, `settlement:production:workshop:${definition.id}:${target.id}`, 'work');
    }
    if (action) actions.push(action);

    const inputSellCoin = inputs.reduce((sum, item) => sum + item.estimatedSellCoin, 0);
    const outputSellCoin = outputs.reduce((sum, item) => sum + item.estimatedSellCoin, 0);
    return Object.freeze({
        id: definition.id,
        name: definition.name,
        ...recipeTrade(definition),
        stage: definition.kind === 'salvage' ? 'Salvage'
            : definition.kind === 'processing' ? 'Processing'
            : outputs.some(item => item.sinks.includes('craftIngredient') || item.sinks.includes('processInput')) ? 'Component' : 'Finished goods',
        learned: knowsRecipe(state, definition.id),
        remembered: availability?.remembered ?? false,
        familiarity: availability?.familiarity ?? Object.freeze({ studySessions: 0, successfulExecutions: 0 }),
        referenceAvailable: availability?.referenceAvailable ?? false,
        referenceSources: availability?.sources ?? Object.freeze([]),
        minProficiency: definition.minProficiency,
        tools: definition.requiredToolTags.map(tag => ({ tag, available: check.availableToolTags.includes(tag) })),
        kind: definition.kind,
        status,
        available: check.ok,
        workplaceCompatible: check.workplaceCompatible,
        toolsCompatible: check.toolsCompatible,
        durationSeconds: workDurationForProficiency(definition.durationSeconds, proficiency),
        proficiencyId: definition.proficiencyId,
        proficiency,
        proficiencyGain: definition.proficiencyGain,
        requiredStationTags: Object.freeze([...definition.requiredStationTags]),
        tradeOperation: operation,
        tradeLabel: describeTradeOperation(operation),
        facilityRequirement: operation.classification === 'pilot' ? 'Grade ' + operation.minGrade + ' · ' + operation.capabilityIds.map(id => FACILITY_CAPABILITIES[id].name).join(', ') : null,
        facilityName: check.facility.facility?.name ?? null,
        inputs: Object.freeze(inputs),
        outputs: Object.freeze(outputs),
        inputSellCoin,
        outputSellCoin,
        tradeDeltaCoin: outputSellCoin - inputSellCoin,
        blockers: Object.freeze(activeRecord ? [] : [...check.blockers]),
        action,
    });
}

function createTradeModel(state, currentShopPoi, catalog, localShops, actions) {
    if (!currentShopPoi || !catalog) {
        return Object.freeze({
            currentShop: null,
            localShops: Object.freeze(localShops),
            buyOffers: Object.freeze([]),
            sellOffers: Object.freeze([]),
        });
    }

    const walletCoin = Math.max(0, Number(state.player.wallet?.coin) || 0);
    const buyOffers = catalog.items.map((item) => {
        const affordable = walletCoin >= item.priceCoin;
        const action = affordable ? createAction(
            `settlement:buy:${currentShopPoi.id}:${item.id}`,
            `Buy · ${item.name}`,
            'shop.buy',
            { itemQuery: item.id, shopQuery: currentShopPoi.id },
            'trade',
        ) : null;
        if (action) actions.push(action);
        return Object.freeze({
            itemId: item.id,
            name: item.name,
            priceCoin: item.priceCoin,
            affordable,
            blocker: affordable ? null : `Needs ${formatCurrencyAmount(item.priceCoin - walletCoin)} more.`,
            action,
        });
    });

    const sellOffers = (state.player.inventoryState?.containers?.inventory?.items ?? []).flatMap((item, index) => {
        const check = canSellItem(item, { shopPoi: currentShopPoi, catalog });
        if (!check.ok) return [];
        const quantity = Math.max(1, Number(item.quantity) || 1);
        // Sell resolves the first matching stack. Keep later lots visible without selling a different lot.
        const first = findItemInContainer(state.player.inventoryState, 'inventory', item.id).index === index;
        const action = first ? createAction(
            `settlement:sell:${currentShopPoi.id}:${item.id}:${index}`,
            `Sell 1 · ${item.name}`,
            'shop.sell',
            { itemQuery: item.id, shopQuery: currentShopPoi.id, quantity: 1 },
            'trade',
        ) : null;
        if (action) actions.push(action);
        return [Object.freeze({
            itemId: item.id,
            name: item.name,
            quantity,
            unitPriceCoin: check.sellValueCoin,
            stackPriceCoin: check.sellValueCoin * quantity,
            action,
        })];
    });

    return Object.freeze({
        currentShop: Object.freeze({
            poiId: currentShopPoi.id,
            name: currentShopPoi.name,
            catalogName: catalog.name,
        }),
        localShops: Object.freeze(localShops),
        buyOffers: Object.freeze(buyOffers),
        sellOffers: Object.freeze(sellOffers),
    });
}

// Read-only condition summary; resting is an activity, not a workshop or shop service.
function createRecoveryEntry(state) {
    const model = createCampaignRecoveryModel(state);
    if (!model) return null;
    return Object.freeze({
        mode: model.mode,
        active: model.active,
        available: model.available,
        injured: model.injured,
        durationSeconds: model.durationSeconds,
        hp: model.hp,
        maxHp: model.maxHp,
        mp: model.mp,
        maxMp: model.maxMp,
        blocker: model.blockedReason,
    });
}

function carriedQuantity(state, itemId) {
    return getContainerItemQuantity(state.player.inventoryState, 'inventory', itemId);
}

// Knowing a venue exists is not the same as knowing how to reach it.
// Keep the service visible, but always use the lawful approach/entry sequence.
function createVenueAccessAction(state, poi, id, kind) {
    if (state.activePoiId === poi.id) return null;
    if (state.activePoiId) return createAction(id, 'Leave current venue', 'locality.poi.leave', {}, kind);
    const anchor = getCurrentLocalAnchor(state);
    const reached = anchor?.type === 'poi' && anchor.id === poi.id && anchor.placeId === state.currentPlaceId;
    if (reached && requiresPoiEntryTransition(poi)) {
        return createAction(id, localityEntryLabel(poi), 'locality.poi.enter', { poiId: poi.id }, kind);
    }
    if (reached || canDirectlyNavigateToPoi(state, poi.id)) {
        return createAction(id, localityApproachLabel(poi), 'locality.poi.visit', { poiId: poi.id }, kind);
    }
    return createAction(id, 'Retrace your steps toward ' + poi.name, 'locality.explore', { targetPoiId: poi.id }, kind);
}

function createAction(id, label, intent, payload, kind) {
    return Object.freeze({
        id,
        label,
        intent,
        payload: Object.freeze({ ...(payload ?? {}) }),
        kind,
    });
}

function emptyBoard(placeId) {
    return Object.freeze({
        version: SETTLEMENT_SERVICE_BOARD_VERSION,
        available: false,
        placeId,
        walletCoin: 0,
        currentStationTags: Object.freeze([]),
        homeWorkshop: null,
        workshops: Object.freeze([]),
        production: Object.freeze([]),
        trade: Object.freeze({ currentShop: null, localShops: Object.freeze([]), buyOffers: Object.freeze([]), sellOffers: Object.freeze([]) }),
        recovery: null,
        actions: Object.freeze([]),
    });
}
