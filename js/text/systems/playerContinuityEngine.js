import { formatCurrencyAmount } from '../data/currencyCatalog.js';
import { getCanonicalGatheringSource } from '../data/ecologyRegistry.js';
import { getPointOfInterest } from '../data/pointsOfInterest.js';
import { getShopCatalogForPoi } from '../data/shopCatalogs.js';
import { findCurrentShopPoi } from './shopEngine.js';
import { getConnectionsFrom, getPlace } from '../data/places.js';
import { getProductionItem } from '../data/productionItems.js';
import { getProductionDefinition } from '../data/productionCatalog.js';
import { getCanonicalResourceItem } from '../data/resourceItemRegistry.js';
import { listCommitmentDefinitions } from '../data/commitments.js';
import {
    checkCommitmentEligibility,
    checkCommitmentPrerequisites,
    checkCommitmentRequirements,
    getCommitmentRecord,
    isCommitmentFollowUpAvailable,
} from './commitmentEngine.js';
import { getLatestDaySummary } from './dayCycleEngine.js';
import { checkGatheringWorkRequirements } from './gatheringWorkEngine.js';
import { isSettlementLocality, listLocalityDestinations } from './localityEngine.js';
import { decorateCampaignReadabilityModel } from './playerCampaignReadabilityEngine.js';
import { decoratePlayerDangerRecoveryModel } from './playerDangerRecoveryEngine.js';
import { hasInteractedWithPoi } from './localKnowledgeEngine.js';
import { createKnownPoiAccessAction, createTransitionStep } from './playerOpportunityEngine.js';
import { checkProductionRequirements } from './productionEngine.js';
import { listPopulationEncounterOptions } from './populationEncounterEngine.js';
import { listResourceOpportunities, RESOURCE_OPPORTUNITY_STATUSES, RESOURCE_RECOVERY_STATUSES } from './resourceOpportunityEngine.js';
import { checkCharacterResourceRecovery } from './resourceRecoveryWorkAdapter.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';
import { findTravelRoute } from './travelEngine.js';
import { listWorkRecords, WORK_STATUSES } from './workTaskEngine.js';
import { getWorldTimeParts, SECONDS_PER_DAY, SECONDS_PER_HOUR } from './worldTimeEngine.js';

export const PLAYER_CONTINUITY_VERSION = 8;

export function decoratePlayerOpportunityModel(state, baseModel) {
    if (!baseModel) return baseModel;
    const dangerBase = decoratePlayerDangerRecoveryModel(state, baseModel);
    const continuityEntries = createCommitmentOpportunities(state);
    const dayReview = createDayReviewOpportunity(state);

    let decorated = dangerBase;
    if (continuityEntries.length || dayReview) {
        const entries = [...dangerBase.entries];
        if (continuityEntries.length) {
            const preparationIndex = entries.findIndex((entry) => entry.category === 'preparation');
            entries.splice(preparationIndex >= 0 ? preparationIndex + 1 : 0, 0, ...continuityEntries);
        }
        if (dayReview) entries.push(dayReview);

        // Hands-on work and recovery with an explicit Finish action should win over unrelated ready leads.
        const activeAction = entries.find((entry) => entry.status === 'active' && entry.action);
        const recommended = activeAction
            ?? entries.find((entry) => entry.status === 'ready' && entry.action)
            ?? entries.find((entry) => entry.status === 'ready')
            ?? entries.find((entry) => entry.status === 'active')
            ?? entries.find((entry) => entry.status === 'available')
            ?? null;

        decorated = Object.freeze({
            ...dangerBase,
            version: Math.max(Number(dangerBase.version) || 0, 8),
            recommendedOpportunityId: recommended?.id ?? null,
            entries: Object.freeze(entries),
        });
    }

    return decorateCampaignReadabilityModel(state, decorated);
}

export function createCommitmentOpportunities(state) {
    return Object.freeze(listCommitmentDefinitions()
        .filter((definition) => {
            const record = getCommitmentRecord(state, definition.id);
            if (record) return true;
            return hasInteractedWithPoi(state, definition.offerPoiId) && checkCommitmentEligibility(state, definition).ok;
        })
        .flatMap((definition) => [createCommitmentOpportunity(state, definition), definition.id === 'commitment-thornwall-forester-gloves' ? createForesterHideTradeLead(state, definition) : null])
        .filter(Boolean));
}

export function createCommitmentOpportunity(state, definitionOrId = null) {
    const definition = typeof definitionOrId === 'object'
        ? definitionOrId
        : listCommitmentDefinitions().find((entry) => entry.id === definitionOrId)
            ?? listCommitmentDefinitions().find((entry) => getCommitmentRecord(state, entry.id) || hasInteractedWithPoi(state, entry.offerPoiId))
            ?? null;
    if (!definition) return null;
    const record = getCommitmentRecord(state, definition.id);
    if (!record && !checkCommitmentEligibility(state, definition).ok) return null;
    const giver = getPointOfInterest(definition.offerPoiId);
    const offerPlace = getPlace(definition.offerPlaceId);
    const giverName = giver?.name ?? definition.giverNpcId;
    const offerPlaceName = offerPlace?.name ?? definition.offerPlaceId;

    if (!record) {
        const inPlace = state.currentPlaceId === definition.offerPlaceId;
        return opportunity({
            id: `commitment-${definition.id}`,
            category: 'commitment',
            title: definition.name,
            summary: definition.description,
            reason: 'A known person has a concrete need that can connect ordinary world activity to persistent social consequence.',
            progress: `Finish the requested work and ${giverName} will remember whether you followed through.`,
            status: inPlace ? 'ready' : 'available',
            requirements: [requirement(`Speak with ${giverName} in ${offerPlaceName}`, inPlace)],
            action: inPlace ? action(`accept-${definition.id}`, `Accept · ${definition.name}`, 'commitment.accept', { commitmentId: definition.id }) : null,
            regionLabel: offerPlace?.region ?? null,
        });
    }

    if (record.status === 'active') {
        return createActiveCommitmentOpportunity(state, definition, { giverName, offerPlaceName, offerPlace });
    }

    const followUpSeen = record.followUpSeenAtWorldSeconds !== null;
    if (followUpSeen) {
        return opportunity({
            id: `commitment-${definition.id}`,
            category: 'commitment',
            title: `${definition.name} · remembered`,
            summary: `${giverName} remembers that you finished the work. The relationship now carries history beyond the original payment.`,
            reason: 'Persistent social continuity turns completed work into future context instead of resetting the NPC after reward collection.',
            progress: definition.followUpText,
            status: 'complete',
            requirements: [requirement(`Finish the work and speak with ${giverName} again on a later day`, true)],
            action: null,
            regionLabel: offerPlace?.region ?? null,
        });
    }

    const followUpReady = isCommitmentFollowUpAvailable(state, definition.id);
    const inPlace = state.currentPlaceId === definition.offerPlaceId;
    const giverPresent = Boolean((state.npcs ?? []).find((npc) => npc.id === definition.giverNpcId
        && npc.identity?.locationId === definition.offerPlaceId));
    const canSpeakNow = followUpReady && inPlace && giverPresent;
    return opportunity({
        id: `commitment-${definition.id}`,
        category: 'commitment',
        title: followUpReady ? `${giverName} remembers the work` : `${definition.name} · credited`,
        summary: followUpReady
            ? giverPresent
                ? `A new day has begun since the work was credited. ${giverName} may have something different to say now.`
                : `${giverName} is not currently at ${offerPlaceName}; persistent travel can move a recruited giver away from the old meeting place.`
            : 'The work has been delivered and credited. Give it some time before expecting another conversation to grow from it.',
        reason: 'Time, location, and relationships persist after resolution; continuity does not teleport a mobile giver back to an old quest marker.',
        progress: followUpReady
            ? giverPresent ? definition.followUpText : `Meet ${giverName} again when your paths bring them back to ${offerPlaceName}.`
            : `Return to ${giverName} on a later day.`,
        status: canSpeakNow ? 'ready' : 'available',
        requirements: [
            requirement(`${definition.name} complete`, true),
            requirement('A new day has begun', followUpReady),
            requirement(`Return to ${offerPlaceName}`, inPlace),
            requirement(`${giverName} is present`, giverPresent),
        ],
        action: canSpeakNow
            ? action(`follow-up-${definition.id}`, `Speak again · ${giverName}`, 'commitment.followUp', { commitmentId: definition.id })
            : null,
        regionLabel: offerPlace?.region ?? null,
    });
}

function createActiveCommitmentOpportunity(state, definition, { giverName, offerPlaceName, offerPlace }) {
    const check = checkCommitmentRequirements(state, definition.id);
    const itemRequirements = definition.requiredItems.map((itemRequirement) => {
        const item = getCommitmentItem(itemRequirement.itemId);
        const carried = qualifyingQuantity(state, itemRequirement);
        return requirement(`Carry ${itemRequirement.quantity} ${item?.name ?? itemRequirement.itemId}`, carried >= itemRequirement.quantity);
    });
    const allItemsReady = itemRequirements.every((entry) => entry.met);
    if (definition.id === 'commitment-thornwall-forester-gloves' && !allItemsReady) {
        return createForesterManufacturingOpportunity(state, definition, offerPlace, itemRequirements);
    }
    const inOfferPlace = state.currentPlaceId === definition.offerPlaceId;
    const fieldSource = definition.fieldSourceId ? getCanonicalGatheringSource(definition.fieldSourceId) : null;
    const sourceRequirement = fieldSource
        ? definition.requiredItems.find((entry) => entry.itemId === fieldSource.outputItemId)
        : null;
    const sourceQuantity = sourceRequirement ? qualifyingQuantity(state, sourceRequirement) : 0;
    const needed = sourceRequirement ? Math.max(0, sourceRequirement.quantity - sourceQuantity) : 0;
    const atFieldSource = Boolean(fieldSource && state.currentPlaceId === fieldSource.placeId);
    const gatherCheck = atFieldSource && needed > 0
        ? checkGatheringWorkRequirements(state, fieldSource.id, { quantity: needed })
        : null;

    let status = check.ok ? 'ready' : 'active';
    let nextAction = check.ok
        ? action(`resolve-${definition.id}`, `Deliver · ${definition.name}`, 'commitment.resolve', { commitmentId: definition.id })
        : null;
    let blockers = check.ok ? [] : check.blockers.map((blocker) => {
        const missing = definition.requiredItems.find((req) => blocker.startsWith(`Requires ${req.quantity} ${req.itemId} with source `));
        if (!missing) return blocker;
        const item = getCommitmentItem(missing.itemId);
        return `Requires ${missing.quantity} ${item?.name ?? 'requested material'}${missing.provenanceSourceId ? ' from the requested source' : ''}.`;
    });
    let summary = allItemsReady
        ? `You have what ${giverName} asked for. Bring it back to ${offerPlaceName}.`
        : definition.objective;

    const matchingWork = fieldSource && listWorkRecords(state, { status: WORK_STATUSES.ACTIVE })
        .find((work) => work.kind === 'gathering' && work.data?.sourceId === fieldSource.id);
    if (matchingWork) {
        status = 'active';
        blockers = [];
        summary = `You are gathering ${fieldSource.name} for ${giverName}. Finish the current work to collect the materials.`;
        nextAction = action(`finish-${matchingWork.id}`, `Finish · ${matchingWork.label}`, 'activity.advanceToCompletion');
    } else if (!check.ok && gatherCheck?.ok) {
        status = 'ready';
        nextAction = action(`gather-${definition.id}`, `${capitalize(fieldSource.action)} · ${fieldSource.name}`, 'gathering.start', {
            sourceId: fieldSource.id,
            quantity: needed,
        });
        blockers = [];
        summary = `${fieldSource.name} is here in ${getPlace(fieldSource.placeId)?.name ?? 'the region'}. Gather ${needed} more ${getCommitmentItem(sourceRequirement.itemId)?.name ?? 'required material'} for ${giverName}.`;
    } else if (!check.ok && gatherCheck && !gatherCheck.ok) {
        status = 'blocked';
        blockers = gatherCheck.blockers;
        summary = `${fieldSource.name} is here, but your current preparation is not enough to gather what ${giverName} needs.`;
    } else if (!check.ok && allItemsReady && !inOfferPlace) {
        const returnStep = createReturnStep(state, definition);
        if (returnStep.action) {
            status = 'ready';
            nextAction = returnStep.action;
            blockers = [];
            summary = `You have what ${giverName} asked for. ${returnStep.summary}`;
        }
    }

    return opportunity({
        id: `commitment-${definition.id}`,
        category: 'commitment',
        title: definition.name,
        summary,
        reason: 'The commitment stays persistent while gathering, production, travel, and inventory remain owned by their existing gameplay systems.',
        progress: allItemsReady
            ? `Return to ${giverName} in ${offerPlaceName}.`
            : fieldSource
                ? `Gather the requested material in ${getPlace(fieldSource.placeId)?.name ?? 'the field'}, then return to ${giverName}.`
                : definition.objective,
        status,
        requirements: [
            requirement('Commitment accepted', true),
            ...itemRequirements,
            requirement(`Return to ${offerPlaceName}`, inOfferPlace),
        ],
        blockers,
        action: nextAction,
        regionLabel: atFieldSource ? getPlace(fieldSource.placeId)?.region ?? offerPlace?.region ?? null : offerPlace?.region ?? null,
    });
}


/** One material plan shared by the field and market routes. */
function foresterMaterialPlan(state, definition) {
    const binding = getProductionDefinition('craft-elderwood-hide-binding');
    const tanning = getProductionDefinition('process-elderwood-tanned-hide');
    const gloves = getProductionDefinition(definition.requiredItems[0].provenanceSourceId);
    const quantity = itemId => qualifyingQuantity(state, { itemId });
    const processes = [binding, tanning].filter(recipe => recipe.outputs.some(output => quantity(output.itemId) < output.quantity));
    const rawNeeds = new Map();
    for (const recipe of processes) for (const input of recipe.inputs) rawNeeds.set(input.itemId, (rawNeeds.get(input.itemId) ?? 0) + input.quantity);
    return { binding, tanning, gloves, quantity, processes, rawNeeds };
}

// Optional alternative to hunting. Actual purchase is owned by shopEngine.
export function createForesterHideTradeLead(state, definition = listCommitmentDefinitions().find(entry => entry.id === 'commitment-thornwall-forester-gloves')) {
    if (!definition || getCommitmentRecord(state, definition.id)?.status !== 'active') return null;
    if (definition.requiredItems.every(item => qualifyingQuantity(state, item) >= item.quantity)) return null;
    const { quantity, rawNeeds } = foresterMaterialPlan(state, definition);
    const itemId = 'item-elderwood-barkboar-hide';
    const needed = Math.max(0, (rawNeeds.get(itemId) ?? 0) - quantity(itemId));
    if (!needed) return null;
    const seller = getPointOfInterest(definition.offerPoiId);
    const offer = getShopCatalogForPoi(seller.id)?.items.find(item => item.id === itemId);
    if (!offer) return null;
    const coin = state.player.wallet.coin;
    const total = needed * offer.priceCoin;
    const base = { id: 'forester-hide-trade', category: 'service', title: 'Purchase Barkboar hides',
        reason: 'An artisan can buy raw materials from another livelihood instead of personally hunting.',
        progress: needed + ' remaining at ' + formatCurrencyAmount(offer.priceCoin) + ' each (' + formatCurrencyAmount(total) + ' total); ' + formatCurrencyAmount(coin) + ' on hand. Sell surplus field goods if needed; retain the resin and Duskcap for production.',
        requirements: [requirement('Have ' + formatCurrencyAmount(total) + ' for the remaining hides', coin >= total)],
        regionLabel: getPlace(seller.placeId)?.region ?? null };
    const result = (summary, status, next = null, blockers = []) => opportunity({ ...base, summary, status, action: next, blockers });
    const summary = 'Nessa Woodmere offers Barkboar hides from the local trade list. Purchase is optional; hunting and skinning remain possible.';
    if (state.activeBattle?.phase === 'active' || getBlockingHandsOnTask(state) || state.travel?.active) return result(summary, 'available');
    if (state.currentPlaceId !== seller.placeId) {
        const step = state.activePoiId ? { action: action('leave-for-hide-trade', 'Leave current venue', 'locality.poi.leave') } : createReturnStep(state, definition);
        return result(summary, step.action ? 'ready' : 'available', step.action);
    }
    // A retrace can reach the seller's grid without engaging their stall. Keep
    // the approach action available even when the character cannot yet afford a hide.
    if (state.activePoiId === seller.id && findCurrentShopPoi(state, seller.id)?.id === seller.id) {
        return result(summary, coin >= offer.priceCoin ? 'ready' : 'blocked', coin >= offer.priceCoin ? action('purchase-forester-hide', 'Buy · Barkboar Hide', 'shop.buy', { itemQuery: itemId, shopQuery: seller.id }) : null,
            coin >= offer.priceCoin ? [] : ['Need ' + formatCurrencyAmount(offer.priceCoin - coin) + ' more for the next hide.']);
    }
    return result(summary, 'ready', createKnownPoiAccessAction(state, seller, 'hide-trade', 'Explore for Nessa Woodmere'));
}

/** A commission-scoped projection of existing recipes, not a recipe or task owner. */
function createForesterManufacturingOpportunity(state, definition, offerPlace, itemRequirements) {
    const tannery = getPointOfInterest('poi-sandoria-s-faulpie');
    const { binding, tanning, gloves, quantity, processes, rawNeeds } = foresterMaterialPlan(state, definition);
    const requirements = [
        requirement('Commitment accepted', true),
        ...[...rawNeeds].map(([itemId, needed]) => requirement(
            `Carry ${needed} ${getCommitmentItem(itemId)?.name ?? itemId}`, quantity(itemId) >= needed)),
        ...[binding, tanning].flatMap((recipe) => recipe.outputs.map((output) => requirement(
            `Prepare ${getCommitmentItem(output.itemId)?.name ?? output.itemId}`, quantity(output.itemId) >= output.quantity))),
        ...itemRequirements,
    ];
    const progress = `At Edrin Bale's tannery: ${binding.name} → ${tanning.name} → ${gloves.name}. Binding practice prepares you for tanning; tanning prepares you for stitching.`;
    const base = {
        id: `commitment-${definition.id}`, category: 'commitment', title: definition.name,
        reason: 'The commission follows existing material, proficiency and workshop requirements.',
        progress, requirements, regionLabel: offerPlace?.region ?? null,
    };
    const result = (summary, status, action = null, blockers = []) => opportunity({ ...base, summary, status, action, blockers });
    const sources = [
        getCanonicalGatheringSource('source-west-elderwood-amber-resin-grove'),
        getCanonicalGatheringSource('source-west-elderwood-duskcap-ring'),
    ];
    const activeWork = listWorkRecords(state, { status: WORK_STATUSES.ACTIVE }).find((work) =>
        [binding.id, tanning.id, gloves.id].includes(work.data?.processId) ||
        sources.some((source) => source.id === work.data?.sourceId));
    if (activeWork) return result(`Finish ${activeWork.label} before continuing the commission.`, 'active',
        action(`finish-${activeWork.id}`, `Finish · ${activeWork.label}`, 'activity.advanceToCompletion'));
    if (state.activeBattle?.phase === 'active') return result('Finish the encounter before returning to the commission.', 'blocked');
    if (state.travel?.active) return result('Finish the current journey before continuing.', 'active',
        action('finish-glove-travel', 'Finish current journey', 'activity.advanceToCompletion'));
    const missing = [...rawNeeds].filter(([itemId, needed]) => quantity(itemId) < needed);
    if (missing.length) {
        const field = getPlace('west-elderwood');
        if (state.currentPlaceId !== field.id) {
            const transition = state.activePoiId
                ? { action: action('leave-for-glove-materials', 'Leave current venue', 'locality.poi.leave') }
                : createTransitionStep(state, field.id);
            return result(`Find the remaining materials in ${field.name}: hunt and skin Barkboar or buy hides from Nessa; gather Amber Resin and Duskcap as needed. Bring a cutting tool.`,
                transition.action ? 'ready' : 'available', transition.action);
        }
        for (const source of sources) {
            const input = missing.find(([itemId]) => itemId === source.outputItemId);
            if (!input) continue;
            const needed = input[1] - quantity(input[0]);
            const check = checkGatheringWorkRequirements(state, source.id, { quantity: needed });
            const window = source.appearanceConditions?.length === 1 && source.appearanceConditions[0].type === 'timeWindow'
                ? source.appearanceConditions[0] : null;
            const hourLabel = (hour) => String(hour).padStart(2, '0') + ':00';
            const schedule = window ? ` Available ${hourLabel(window.startHour)}–${hourLabel(window.endHour)}.` : '';
            // Only offer a wait when the canonical gathering check identifies time
            // as the sole blocker. This is an ordinary bounded wait, not recovery.
            if (window && !check.availability?.active && check.blockers.length === 1
                && check.blockers[0] === `${source.name} is not currently active.`
                && Number(state.player?.resources?.hp) > 0) {
                const remaining = (window.startHour * SECONDS_PER_HOUR - getWorldTimeParts(state).secondsOfDay + SECONDS_PER_DAY) % SECONDS_PER_DAY;
                if (remaining > 0) {
                    const seconds = Math.min(SECONDS_PER_HOUR, remaining);
                    const duration = seconds === SECONDS_PER_HOUR ? '1h' : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
                    return result(`${source.name} is inactive.${schedule} You can wait or pursue other work until the gathering window opens.`,
                        'available', action(`wait-for-${source.id}`, `Wait · ${duration}`, 'command.route', { command: `wait ${seconds}` }));
                }
            }
            return result(`Gather ${needed} more ${getCommitmentItem(input[0])?.name ?? input[0]} at ${source.name}.${schedule}`,
                check.ok ? 'ready' : 'blocked',
                check.ok ? action(`gather-${source.id}`, `${capitalize(source.action)} · ${source.name}`, 'gathering.start',
                    { sourceId: source.id, quantity: needed }) : null, check.ok ? [] : check.blockers);
        }
        const carcass = listResourceOpportunities(state, { placeId: field.id, status: RESOURCE_OPPORTUNITY_STATUSES.AVAILABLE })
            .filter((record) => record.outputs.some((output) => output.itemId === 'item-elderwood-barkboar-hide' && output.recoveryAction === 'skin'))
            .find((record) => record.actions.some((entry) => entry.id === 'skin' && entry.status !== RESOURCE_RECOVERY_STATUSES.COMPLETED));
        if (carcass) {
            const skin = carcass.actions.find((entry) => entry.id === 'skin');
            if (skin.status === RESOURCE_RECOVERY_STATUSES.ACTIVE) return result('Finish skinning the Barkboar.', 'active',
                action('finish-barkboar-skin', 'Finish · Skin Barkboar', 'activity.advanceToCompletion'));
            const check = checkCharacterResourceRecovery(state, carcass.id, skin.id);
            return result('Recover the Barkboar hide with a suitable cutting tool.', check.ok ? 'ready' : 'blocked',
                check.ok ? action('skin-barkboar', 'Skin · Elderwood Barkboar', 'resource.recovery.start', { opportunityId: carcass.id, actionId: skin.id }) : null,
                check.ok ? [] : [check.display?.text ?? check.reason ?? 'Skinning requirements are not met.']);
        }
        const busy = getBlockingHandsOnTask(state);
        if (busy) return result('Finish your current activity before hunting.', 'blocked', null, [busy.label]);
        if ((Number(state.player?.resources?.hp) || 0) <= 0) return result('Recover from defeat before hunting again.', 'blocked');
        const quarry = listPopulationEncounterOptions(state).find((entry) => entry.populationId === 'population-west-elderwood-barkboars');
        if (!quarry) return result('Barkboar sign is scarce right now. Allow the local population to recover or return later.', 'available');
        return result('Hunt Elderwood Barkboar for the remaining hides, or purchase them from Nessa using the separate trade lead. Equip combat gear first; skin the carcass with a cutting tool after victory. Hare hides do not satisfy this recipe.', 'ready',
            action('hunt-barkboar', 'Hunt · Elderwood Barkboar', 'population.encounter', { populationId: quarry.populationId }));
    }
    const recipe = processes[0] ?? gloves;
    const check = checkProductionRequirements(state, recipe);
    if (check.facility.ok && state.activePoiId === tannery.id) return result(
        check.ok ? `Ready to ${recipe.name.toLowerCase()}.` : 'Study Basic Leatherworking at the tannery and check the requirements in Craft.',
        'ready', action('open-glove-workshop', 'Open Craft', 'ui.view.open', { view: 'craft', section: 'workshop' }), check.blockers);
    if (check.blockers.some((blocker) => blocker.startsWith('Requires workstation:') || blocker.startsWith('Requires facility:'))) {
        if (state.currentPlaceId !== tannery.placeId) {
            const step = createReturnStep(state, definition);
            return result('Return to Thornwall Southgate and find Edrin Bale’s tannery.', step.action ? 'ready' : 'available', step.action, check.blockers);
        }
        const step = createKnownPoiAccessAction(state, tannery, 'glove-tannery', 'Explore for the tannery');
        return result('Find and enter Edrin Bale’s tannery before starting work.', 'ready', step, check.blockers);
    }
    return result(`Prepare to ${recipe.name.toLowerCase()}.`, 'blocked', null, check.blockers);
}

function createReturnStep(state, definition) {
    const offerPlace = getPlace(definition.offerPlaceId);
    const directLocal = listLocalityDestinations(state).find((entry) => entry.id === definition.offerPlaceId);
    if (directLocal) {
        return {
            summary: `Go to ${directLocal.name} and deliver it.`,
            action: action(`return-local-${definition.id}`, `Go · ${directLocal.name}`, 'locality.move', { destinationId: directLocal.id }),
        };
    }
    const current = getPlace(state.currentPlaceId);
    const directlyAdjacentLocality = isSettlementLocality(current)
        && isSettlementLocality(offerPlace)
        && getConnectionsFrom(state.currentPlaceId).some((connection) => connection.to === definition.offerPlaceId && connection.mode === 'walk' && !connection.flags?.externalPlaceholder);
    if (directlyAdjacentLocality) {
        return {
            summary: `Explore the locality until you can reliably find the way to ${offerPlace?.name ?? definition.offerPlaceId}.`,
            action: action(`return-explore-${definition.id}`, `Explore for the way to ${offerPlace?.name ?? definition.offerPlaceId}`, 'locality.explore', { targetPlaceId: definition.offerPlaceId }),
        };
    }

        const directTravel = findTravelRoute(state, definition.offerPlaceId);
    if (directTravel.ok) {
        return {
            summary: `Travel back to ${offerPlace?.name ?? definition.offerPlaceId}.`,
            action: action(`return-travel-${definition.id}`, `Travel · ${offerPlace?.name ?? definition.offerPlaceId}`, 'travel.start', { destinationId: definition.offerPlaceId }),
        };
    }
    if (definition.returnViaPlaceId) {
        const via = getPlace(definition.returnViaPlaceId);
        const localVia = listLocalityDestinations(state).find((entry) => entry.id === definition.returnViaPlaceId);
        if (localVia) {
            return {
                summary: `Go through ${localVia.name} on the way back.`,
                action: action(`return-via-local-${definition.id}`, `Go · ${localVia.name}`, 'locality.move', { destinationId: localVia.id }),
            };
        }
        const travelVia = findTravelRoute(state, definition.returnViaPlaceId);
        if (travelVia.ok) {
            return {
                summary: `Travel back through ${via?.name ?? definition.returnViaPlaceId}.`,
                action: action(`return-via-travel-${definition.id}`, `Travel · ${via?.name ?? definition.returnViaPlaceId}`, 'travel.start', { destinationId: definition.returnViaPlaceId }),
            };
        }
    }
    return { summary: `Find a known route back to ${offerPlace?.name ?? definition.offerPlaceId}.`, action: null };
}

export function createDayReviewOpportunity(state) {
    const summary = getLatestDaySummary(state);
    if (!summary) return null;
    const categories = summary.categoryCounts ?? {};
    const eventTypes = summary.eventTypeCounts ?? {};
    const commitments = Number(categories.commitments) || 0;
    const relationships = Number(categories.relationships) || 0;
    const work = Number(categories.work) || 0;
    const progression = Number(categories.progression) || 0;
    const resolved = Number(eventTypes['commitment.resolved']) || 0;
    const relationshipChanges = Number(eventTypes['relationship.changed']) || 0;

    const memories = [
        resolved ? `you finished ${resolved === 1 ? 'a commitment' : `${resolved} commitments`} someone was counting on` : null,
        relationshipChanges ? `${relationshipChanges === 1 ? 'one relationship changed' : `${relationshipChanges} relationships changed`} because of what you did` : null,
        work ? `you spent time on ${work === 1 ? 'useful work' : 'several pieces of useful work'}` : null,
        progression ? 'your practice left you more experienced than the day before' : null,
    ].filter(Boolean);

    const memoryText = memories.length
        ? `Looking back on Day ${summary.day}, ${joinNaturally(memories)}.`
        : `Day ${summary.day} passed without a major change that needs your attention now.`;
    const nextThoughts = [
        commitments ? 'unfinished or newly completed promises' : null,
        relationships ? 'people who now know you differently' : null,
        work ? 'work worth continuing or turning into something useful' : null,
        progression ? 'new practice you can build on' : null,
    ].filter(Boolean);

    return opportunity({
        id: `day-review-${summary.day}`,
        category: 'day-review',
        title: `Yesterday · Day ${summary.day}`,
        summary: memoryText,
        reason: 'Day review summarizes structured persistent changes; it does not reconstruct progress from display prose.',
        progress: nextThoughts.length
            ? `Worth remembering: ${joinNaturally(nextThoughts)}.`
            : 'Nothing from yesterday demands a particular next step.',
        status: 'complete',
        requirements: [],
        action: null,
    });
}

function qualifyingQuantity(state, requirement) {
    if (!requirement) return 0;
    return (state.player?.inventoryState?.containers?.inventory?.items ?? []).reduce((total, item) => {
        const matches = item.id === requirement.itemId || item.templateId === requirement.itemId;
        if (!matches) return total;
        const provenanceMatches = !requirement.provenanceSourceId
            || (Array.isArray(item.provenance) && item.provenance.some((entry) => entry.sourceId === requirement.provenanceSourceId));
        return provenanceMatches ? total + Math.max(1, Number(item.quantity) || 1) : total;
    }, 0);
}

function getCommitmentItem(itemId) {
    return getCanonicalResourceItem(itemId) ?? getProductionItem(itemId);
}

function opportunity(definition) {
    return Object.freeze({
        ...definition,
        blockers: Object.freeze([...(definition.blockers ?? [])]),
        requirements: Object.freeze((definition.requirements ?? []).map((entry) => Object.freeze({ ...entry }))),
        action: definition.action ? Object.freeze({ ...definition.action, payload: Object.freeze({ ...(definition.action.payload ?? {}) }) }) : null,
    });
}

function action(id, label, intent, payload = {}) {
    return { id, label, intent, payload };
}

function requirement(label, met) {
    return { label, met: Boolean(met) };
}

function joinNaturally(items) {
    if (items.length <= 1) return items[0] ?? '';
    if (items.length === 2) return `${items[0]} and ${items[1]}`;
    return `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`;
}

function capitalize(value) {
    const text = String(value ?? '').trim();
    return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : 'Gather';
}
