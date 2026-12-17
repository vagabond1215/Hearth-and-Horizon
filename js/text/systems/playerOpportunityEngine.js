import { localityEntryLabel, localityApproachLabel, localityInteractionLabel } from './localityNarrative.js';
import { getCanonicalGatheringSource } from '../data/ecologyRegistry.js';
import { getCanonicalResourceItem } from '../data/resourceItemRegistry.js';
import { getEquipmentCatalogEntry } from '../data/equipmentCatalog.js';
import { getNation } from '../data/nations.js';
import { getContextualPois, getPointOfInterest } from '../data/pointsOfInterest.js';
import { getConnectionsFrom, getPlace } from '../data/places.js';
import { getProductionDefinition } from '../data/productionCatalog.js';
import { checkGatheringWorkRequirements } from './gatheringWorkEngine.js';
import { findItemInContainer } from './inventoryEngine.js';
import { isSettlementLocality, listLocalityDestinations } from './localityEngine.js';
import {
    canDirectlyNavigateToPoi,
    getPoiKnowledge,
    getPlayerFacingPoiName,
    hasInteractedWithPoi,
    requiresPoiEntryTransition,
} from './localKnowledgeEngine.js';
import { createPlayerExperienceModel, getOriginExperienceForState } from './playerExperienceEngine.js';
import { checkProductionRequirements } from './productionEngine.js';
import { findTravelRoute } from './travelEngine.js';
import { listWorkRecords, WORK_STATUSES } from './workTaskEngine.js';

export const PLAYER_OPPORTUNITY_VERSION = 4;
export const OPPORTUNITY_STATUSES = Object.freeze({
    READY: 'ready',
    BLOCKED: 'blocked',
    ACTIVE: 'active',
    COMPLETE: 'complete',
    AVAILABLE: 'available',
});

export function createPlayerOpportunityModel(state) {
    const experience = createPlayerExperienceModel(state);
    const origin = getOriginExperienceForState(state);
    const nation = getNation(origin.nationId);
    const destination = getPlace(origin.firstRegionalDestinationId);
    const source = getCanonicalGatheringSource(origin.livelihoodSourceId);
    const service = getPointOfInterest(origin.servicePoiId);
    const starterItemId = nation.startingEquipmentIds[0] ?? null;
    const starterItem = starterItemId ? getEquipmentCatalogEntry(starterItemId) : null;
    const starterEquipped = starterItemId ? isEquipped(state.player, starterItemId) : true;
    const starterCarried = starterItemId ? findItemInContainer(state.player.inventoryState, 'inventory', starterItemId).ok : true;
    const destinationVisited = Boolean(state.atlas?.[destination?.id]);
    const inDestination = state.currentPlaceId === destination?.id;
    const inStart = state.currentPlaceId === origin.startingPlaceId;
    const serviceKnowledge = service ? getPoiKnowledge(state, service.id) : null;
    const serviceInteracted = service ? hasInteractedWithPoi(state, service.id) : false;

    if (!experience.guide.met) {
        const entry = freezeOpportunity({
            id: `orientation-${origin.nationId}`,
            category: 'orientation',
            title: `Meet ${origin.guideName}`,
            summary: `Seek out ${origin.guideName} for introductions, local directions and advice on finding work in ${origin.nationName}.`,
            reason: 'A local contact turns an unfamiliar settlement into understandable choices without committing you to one path.',
            progress: `Learn how ${origin.nationName} connects to ${origin.regionalHorizon} and where a newcomer can begin making a useful name.`,
            status: OPPORTUNITY_STATUSES.READY,
            requirements: [requirement(`Be in ${getPlace(origin.startingPlaceId)?.name ?? origin.startingPlaceId}`, inStart)],
            action: experience.primaryAction,
        });
        return freezeModel(origin, [entry, ...createWestStarfenFieldOpportunities(state)], entry.id);
    }

    const preparation = createPreparationOpportunity({ state, origin, starterItem, starterItemId, starterEquipped, starterCarried });
    const livelihood = createLivelihoodOpportunity({ state, origin, destination, source, starterItem, starterEquipped, inDestination });
    const training = createTrainingOpportunity({ state, origin, destination, inDestination });
    const exploration = createExplorationOpportunity({ state, origin, destination, destinationVisited, inDestination });
    const serviceOpportunity = createServiceOpportunity({ state, origin, service, serviceKnowledge, serviceInteracted, inStart });
    const entries = [preparation, livelihood, training, exploration, serviceOpportunity, ...createWestStarfenFieldOpportunities(state)].filter(Boolean);
    const recommended = entries.find((entry) => entry.status === OPPORTUNITY_STATUSES.READY)
        ?? entries.find((entry) => entry.status === OPPORTUNITY_STATUSES.ACTIVE)
        ?? entries.find((entry) => entry.status === OPPORTUNITY_STATUSES.AVAILABLE)
        ?? null;
    return freezeModel(origin, entries, recommended?.id ?? null);
}

// A bounded local fieldwork surface for the Silverfin meal acquisition chain.
// The gathering engine remains the authority for every eligibility check and reward.
function createWestStarfenFieldOpportunities(state) {
    if (state.currentPlaceId !== 'west-starfen') return [];
    return ['source-west-starfen-silverfin-water', 'source-west-starfen-bluekelp-pool'].map((sourceId) => {
        const source = getCanonicalGatheringSource(sourceId);
        const item = getCanonicalResourceItem(source.outputItemId);
        const work = listWorkRecords(state, { kind: 'gathering', status: WORK_STATUSES.ACTIVE })
            .find((record) => record.data?.sourceId === sourceId);
        const check = checkGatheringWorkRequirements(state, sourceId);
        const units = check.availability?.availableUnits ?? 0;
        return freezeOpportunity({
            id: `fieldwork-${sourceId}`,
            category: 'livelihood',
            regionLabel: 'Starfen',
            title: source.name,
            summary: `${capitalize(source.action)} ${item?.name ?? source.name} here; ${units} recoverable units.`,
            reason: 'Local gathering provides ordinary ingredients and materials for trade without requiring combat.',
            progress: 'Finish one gathering task to obtain its ingredient and improve the relevant work proficiency.',
            status: work ? OPPORTUNITY_STATUSES.ACTIVE : check.ok ? OPPORTUNITY_STATUSES.READY : OPPORTUNITY_STATUSES.BLOCKED,
            blockers: work ? [] : check.blockers,
            requirements: [
                requirement('Reach West Starfen', true),
                requirement('Source currently active', check.availability?.active),
                requirement('At least one recoverable unit', units > 0),
                requirement('Gathering requirements satisfied', work || check.ok),
            ],
            action: work
                ? action(`finish-${work.id}`, `Finish · ${work.label}`, 'activity.advanceToCompletion')
                : check.ok ? action(`gather-${sourceId}`, `${capitalize(source.action)} · ${source.name}`, 'gathering.start', { sourceId, quantity: 1 }) : null,
        });
    });
}

function createPreparationOpportunity({ state, origin, starterItem, starterItemId, starterEquipped, starterCarried }) {
    if (!starterItemId || !starterItem) return null;
    const inStart = state.currentPlaceId === origin.startingPlaceId;
    let status = OPPORTUNITY_STATUSES.COMPLETE;
    let nextAction = null;
    let summary = `${starterItem.name} is equipped and ready for the field.`;
    let requirements = [requirement(`Equip ${starterItem.name}`, true)];

    if (!starterEquipped && starterCarried) {
        status = OPPORTUNITY_STATUSES.READY;
        summary = `You have the ${starterItem.name} from your newcomer field kit; equip it before relying on it in the field.`;
        requirements = [
            requirement(`Carry ${starterItem.name}`, true),
            requirement(`Equip ${starterItem.name}`, false),
        ];
        nextAction = action('equip-starter-tool', `Equip ${starterItem.name}`, 'equipment.equip', { itemId: starterItemId });
    } else if (!starterEquipped && !starterCarried && inStart) {
        status = OPPORTUNITY_STATUSES.READY;
        summary = `${origin.guideName} can issue the ${starterItem.name} reserved for your first field work.`;
        requirements = [
            requirement(`Meet ${origin.guideName}`, true),
            requirement(`Collect ${starterItem.name}`, false),
        ];
        nextAction = action('claim-starter-tool', `Collect ${starterItem.name}`, 'playerExperience.claimStarterKit');
    } else if (!starterEquipped && !starterCarried) {
        const returnStep = createTransitionStep(state, origin.startingPlaceId, {
            id: 'return-for-starter-tool',
            label: `Return for ${starterItem.name}`,
        });
        status = returnStep.status;
        summary = `Your newcomer field kit remains available from ${origin.guideName} in ${getPlace(origin.startingPlaceId)?.name ?? origin.nationName}.`;
        requirements = [
            requirement(`Return to ${getPlace(origin.startingPlaceId)?.name ?? origin.startingPlaceId}`, false),
            requirement(`Collect ${starterItem.name}`, false),
        ];
        nextAction = returnStep.action;
    }

    return freezeOpportunity({
        id: `prepare-${origin.nationId}`,
        category: 'preparation',
        title: starterEquipped ? `${starterItem.name} ready` : starterCarried ? `Ready your ${starterItem.name}` : `Collect your ${starterItem.name}`,
        summary,
        reason: 'Preparation changes what actions are actually available. Possession alone does not satisfy an equipped-tool requirement.',
        progress: 'With the right tool equipped, more field work and recovery choices become practical.',
        status,
        requirements,
        action: nextAction,
    });
}

function createLivelihoodOpportunity({ state, origin, destination, source, starterItem, starterEquipped, inDestination }) {
    if (!destination || !source) return null;
    if (origin.regionalLoop) {
        return createRegionalLoopLivelihood({ state, origin, destination, source, starterItem, starterEquipped, inDestination });
    }

    const activeWork = listWorkRecords(state, { kind: 'gathering', status: WORK_STATUSES.ACTIVE })
        .find((record) => record.data?.sourceId === source.id);
    const check = inDestination ? checkGatheringWorkRequirements(state, source.id) : null;
    let status = OPPORTUNITY_STATUSES.BLOCKED;
    let nextAction = null;
    let regionalRequirements = [];
    if (activeWork) {
        status = OPPORTUNITY_STATUSES.ACTIVE;
        nextAction = action('finish-first-gathering', `Finish · ${activeWork.label}`, 'activity.advanceToCompletion');
    } else if (!starterEquipped) status = OPPORTUNITY_STATUSES.BLOCKED;
    else if (!inDestination) {
        const step = createRegionalOutboundStep(state, origin, destination, 'livelihood');
        status = step.status;
        nextAction = step.action;
        regionalRequirements = step.requirements;
    } else if (check?.ok) {
        status = OPPORTUNITY_STATUSES.READY;
        nextAction = action('start-first-gathering', `${capitalize(source.action)} at ${source.name}`, 'gathering.start', { sourceId: source.id });
    }

    const blockers = check && !check.ok ? check.blockers : [];
    return freezeOpportunity({
        id: `livelihood-${origin.nationId}`,
        category: 'livelihood',
        title: `${capitalize(source.action)} at ${source.name}`,
        summary: activeWork
            ? `Finish the work underway at ${source.name}.`
            : `${capitalize(source.action)} at ${source.name} in ${destination.name} for ${getCanonicalResourceItem(source.outputItemId)?.name ?? 'usable materials'}. Keep the harvest for your own work or take it back to market.`,
        reason: 'Livelihood is one route to capability: repeated work improves mastery and supplies material for trade or production.',
        progress: `More ${humanize(source.proficiencyId)} practice, useful material, and familiarity with ${origin.regionalHorizon}.`,
        status,
        requirements: [
            requirement(`Equip ${starterItem?.name ?? 'the required field tool'}`, starterEquipped),
            ...regionalRequirements,
            requirement(`Reach ${destination.name}`, inDestination),
            ...source.requiredToolTags.map((tag) => requirement(`Tool capability: ${humanize(tag)}`, starterEquipped && (starterItem?.tags ?? []).includes(tag))),
        ],
        blockers,
        action: nextAction,
    });
}

function createRegionalLoopLivelihood({ state, origin, destination, source, starterItem, starterEquipped, inDestination }) {
    const loop = origin.regionalLoop;
    const production = getProductionDefinition(loop.productionId);
    const workstation = getPointOfInterest(loop.workstationPoiId);
    const returnPlace = getPlace(loop.returnPlaceId);
    const resourceQuantity = inventoryQuantity(state, loop.targetResourceItemId);
    const outputQuantity = inventoryQuantity(state, loop.outputItemId);
    const activeWork = listWorkRecords(state, { status: WORK_STATUSES.ACTIVE })
        .find((record) => record.data?.sourceId === source.id || record.data?.processId === loop.productionId);

    if (outputQuantity > 0) {
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: 'Your first Redstone copper is smelted',
            summary: `You brought Redstone ore back to ${returnPlace?.name ?? origin.nationName} and smelted it into a copper ingot at the forge.`,
            reason: 'The loop matters because field work now feeds settlement production instead of ending at collection.',
            progress: loop.largerAmbition,
            status: OPPORTUNITY_STATUSES.COMPLETE,
            requirements: [
                requirement(`Gather ${loop.targetResourceQuantity} Redstone copper ore`, true),
                requirement(`Return to ${returnPlace?.name ?? loop.returnPlaceId}`, true),
                requirement(`Smelt copper at ${workstation?.name ?? 'a forge'}`, true),
            ],
            action: null,
        });
    }

    if (activeWork) {
        const isProduction = activeWork.data?.processId === loop.productionId;
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: isProduction ? `Finish ${production?.name ?? 'copper processing'}` : `Finish gathering at ${source.name}`,
            summary: isProduction
                ? 'The ore is already in the work. Finish smelting to collect the ingot.'
                : `You are still working at ${source.name}. Finish the task to collect the ore and add to your ${humanize(source.proficiencyId)} practice.`,
            reason: 'Hands-on work owns fictional time. Completing it resolves the existing task rather than granting an instant tutorial reward.',
            progress: isProduction ? loop.largerAmbition : `${humanize(source.proficiencyId)} practice and enough ore to justify the return trip.`,
            status: OPPORTUNITY_STATUSES.ACTIVE,
            requirements: [requirement(`Finish ${activeWork.label}`, false)],
            action: action(`finish-${activeWork.id}`, `Finish · ${activeWork.label}`, 'activity.advanceToCompletion'),
        });
    }

    if (!starterEquipped && resourceQuantity < loop.targetResourceQuantity) {
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: `Prepare for ${source.name}`,
            summary: `${source.name} can supply Redstone copper, but you need your field tool equipped before mining can begin.`,
            reason: 'Preparation constrains practical work; the Journal does not bypass equipment requirements.',
            progress: `${humanize(source.proficiencyId)} practice and Redstone copper once the tool is ready.`,
            status: OPPORTUNITY_STATUSES.BLOCKED,
            requirements: [requirement(`Equip ${starterItem?.name ?? 'the required field tool'}`, false)],
            action: null,
        });
    }

    if (resourceQuantity < loop.targetResourceQuantity) {
        const needed = loop.targetResourceQuantity - resourceQuantity;
        if (!inDestination) {
            const step = createRegionalOutboundStep(state, origin, destination, 'livelihood');
            return freezeOpportunity({
                id: `livelihood-${origin.nationId}`,
                category: 'livelihood',
                title: loop.title,
                summary: `Travel to ${destination.name} and recover ${needed} more copper ore from ${source.name}.`,
                reason: 'The first regional loop deliberately ties a settlement need to a real regional source and a real return route.',
                progress: `${humanize(source.proficiencyId)} practice first; metalworking practice after you bring the ore home.`,
                status: step.status,
                requirements: [
                    requirement(`Equip ${starterItem?.name ?? 'the required field tool'}`, starterEquipped),
                    ...step.requirements,
                    requirement(`Gather ${loop.targetResourceQuantity} copper ore`, resourceQuantity >= loop.targetResourceQuantity),
                ],
                action: step.action,
            });
        }
        const check = checkGatheringWorkRequirements(state, source.id, { quantity: needed });
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: `Mine ${needed} copper ore at ${source.name}`,
            summary: `Extract the remaining copper ore from ${source.name}. Bring enough back to the forge for an ingot.`,
            reason: 'Bringing enough ore home creates a reason for the return trip and a concrete processing step.',
            progress: `${humanize(source.proficiencyId)} practice now; metalworking practice after the ore reaches a forge.`,
            status: check.ok ? OPPORTUNITY_STATUSES.READY : OPPORTUNITY_STATUSES.BLOCKED,
            requirements: [
                requirement(`Equip ${starterItem?.name ?? 'the required field tool'}`, starterEquipped),
                requirement(`Reach ${destination.name}`, true),
                requirement(`${needed} recoverable source unit${needed === 1 ? '' : 's'}`, check.ok),
            ],
            blockers: check.ok ? [] : check.blockers,
            action: check.ok ? action('gather-loop-copper', `Mine ${needed} copper ore`, 'gathering.start', { sourceId: source.id, quantity: needed }) : null,
        });
    }

    if (state.currentPlaceId !== loop.returnPlaceId) {
        const step = createTransitionStep(state, loop.returnPlaceId, {
            id: 'return-loop-copper',
            label: `Return to ${returnPlace?.name ?? loop.returnPlaceId}`,
        });
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: `Bring the copper back to ${returnPlace?.name ?? origin.nationName}`,
            summary: `You carry ${resourceQuantity} Redstone copper ore. The next useful step is to bring it back to a settlement forge.`,
            reason: 'Returning matters because settlements convert field gains into processing, trade, equipment, and larger plans.',
            progress: `Your ${humanize(source.proficiencyId)} practice is already yours; bringing the ore home opens metalworking progress.`,
            status: step.status,
            requirements: [
                requirement(`Carry ${loop.targetResourceQuantity} copper ore`, true),
                requirement(`Return to ${returnPlace?.name ?? loop.returnPlaceId}`, false),
            ],
            action: step.action,
        });
    }

    const productionCheck = checkProductionRequirements(state, production);
    if (productionCheck.ok) {
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: production?.name ?? 'Smelt Redstone copper',
            summary: 'Smelt the ore you brought back into a Redstone Copper Ingot at the forge.',
            reason: 'Processing converts gathered material into a new capability-bearing economic input while preserving provenance.',
            progress: loop.largerAmbition,
            status: OPPORTUNITY_STATUSES.READY,
            requirements: [
                requirement(`Carry ${loop.targetResourceQuantity} copper ore`, true),
                requirement('Use a forge', true),
            ],
            action: action('start-loop-smelting', `Start · ${production?.name ?? 'Smelt copper'}`, 'production.start', { processId: loop.productionId }),
        });
    }

    const stationMissing = !productionCheck.facility.ok || productionCheck.blockers.some((blocker) => blocker.startsWith('Requires workstation:'));
    if (stationMissing && workstation?.placeId === state.currentPlaceId) {
        return freezeOpportunity({
            id: `livelihood-${origin.nationId}`,
            category: 'livelihood',
            title: `Take the ore to ${workstation.name}`,
            summary: `${workstation.name} has the forge you need for ${production?.name ?? 'copper processing'}.`,
            reason: 'Facilities matter as preparation. Production is available because the character is actually at a suitable workstation, not because the Journal grants one.',
            progress: loop.largerAmbition,
            status: OPPORTUNITY_STATUSES.READY,
            requirements: [
                requirement(`Carry ${loop.targetResourceQuantity} copper ore`, true),
                requirement('Reach a forge', false),
            ],
            blockers: productionCheck.blockers,
            action: createKnownPoiAccessAction(state, workstation, 'loop-forge'),
        });
    }

    return freezeOpportunity({
        id: `livelihood-${origin.nationId}`,
        category: 'livelihood',
        title: production?.name ?? 'Process the returned material',
        summary: 'You have the ore back in town, but the current workshop or preparation still blocks the next step.',
        reason: 'The Journal reports canonical blockers instead of silently bypassing them.',
        progress: loop.largerAmbition,
        status: OPPORTUNITY_STATUSES.BLOCKED,
        requirements: [requirement(`Carry ${loop.targetResourceQuantity} copper ore`, true)],
        blockers: productionCheck.blockers,
        action: null,
    });
}

// Use the same knowledge/entry rules as the locality authority. A referral never
// grants immediate travel or facility access.
export function createKnownPoiAccessAction(state, poi, id, fallbackLabel = 'Explore for a forge') {
    const anchor = state.localKnowledge?.currentAnchor;
    const here = anchor?.type === 'poi' && anchor.id === poi.id && anchor.placeId === state.currentPlaceId;
    if (state.activePoiId) {
        return action(`leave-for-${id}`, 'Leave current venue', 'locality.poi.leave');
    }
    if (here && requiresPoiEntryTransition(poi) && state.activePoiId !== poi.id) {
        // A sighting from exploration is not necessarily physical arrival at the entrance.
        const atPosition = getContextualPois(state).some((candidate) => candidate.id === poi.id);
        if (atPosition) return action(`enter-${id}`, localityEntryLabel({ ...poi, name: getPlayerFacingPoiName(state, poi) }), 'locality.poi.enter', { poiId: poi.id });
    }
    if (here || canDirectlyNavigateToPoi(state, poi.id)) {
        return action(`visit-${id}`, localityApproachLabel({ ...poi, name: getPlayerFacingPoiName(state, poi) }), 'locality.poi.visit', { poiId: poi.id });
    }
    if (getPoiKnowledge(state, poi.id)) {
        return action(`find-${id}`, getPoiKnowledge(state, poi.id)?.knowledgeState === 'referenced' ? `Look for ${getPlayerFacingPoiName(state, poi)}` : `Retrace your steps toward ${getPlayerFacingPoiName(state, poi)}`, 'locality.explore', { targetPoiId: poi.id });
    }
    // A character without the guide referral must acquire a lead normally.
    return action(`explore-${id}`, fallbackLabel, 'locality.explore');
}

function createTrainingOpportunity({ state, origin, destination, inDestination }) {
    if (!destination) return null;
    const activeBattle = state.activeBattle?.phase === 'active';
    let status = activeBattle ? OPPORTUNITY_STATUSES.ACTIVE : OPPORTUNITY_STATUSES.AVAILABLE;
    let nextAction = null;
    let regionalRequirements = [];
    if (!activeBattle && inDestination) {
        const present = destination.spawnRules.some((rule) => rule.enemyId === origin.trainingEnemyId);
        status = present ? OPPORTUNITY_STATUSES.READY : OPPORTUNITY_STATUSES.BLOCKED;
        if (present) nextAction = action('begin-field-training', 'Seek a manageable field encounter', 'combat.encounter', { enemyId: origin.trainingEnemyId });
    } else if (!activeBattle && !inDestination) {
        const step = createRegionalOutboundStep(state, origin, destination, 'training');
        status = step.status;
        nextAction = step.action;
        regionalRequirements = step.requirements;
    }
    return freezeOpportunity({
        id: `training-${origin.nationId}`,
        category: 'training',
        title: 'Practice against a manageable field threat',
        summary: `Take your arms to ${destination.name} and seek out a less dangerous adversary. Return to safety to tend any wounds before venturing farther afield.`,
        reason: 'Combat effort can improve weapon or magic proficiency and discipline experience, but preparation and recovery still constrain action.',
        progress: 'Combat practice, discipline experience, and familiarity with field danger.',
        status,
        requirements: [...regionalRequirements, requirement(`Reach ${destination.name}`, inDestination)],
        action: nextAction,
    });
}

function createExplorationOpportunity({ state, origin, destination, destinationVisited, inDestination }) {
    if (!destination) return null;
    let status = destinationVisited ? OPPORTUNITY_STATUSES.COMPLETE : OPPORTUNITY_STATUSES.AVAILABLE;
    let nextAction = null;
    let regionalRequirements = [];
    if (inDestination) status = destinationVisited ? OPPORTUNITY_STATUSES.COMPLETE : OPPORTUNITY_STATUSES.ACTIVE;
    else {
        const step = createRegionalOutboundStep(state, origin, destination, 'exploration');
        status = destinationVisited && step.status === OPPORTUNITY_STATUSES.READY ? OPPORTUNITY_STATUSES.AVAILABLE : step.status;
        nextAction = step.action;
        regionalRequirements = step.requirements;
    }
    return freezeOpportunity({
        id: `exploration-${origin.nationId}`,
        category: 'exploration',
        title: `Reach ${destination.name}`,
        summary: `Follow the road to ${destination.name}. Make note of the paths and landmarks you find before returning to the settlement.`,
        reason: 'Travel and exploration expand acquired knowledge and expose resources, encounters, and routes rather than revealing the authored world in advance.',
        progress: `A known route between ${origin.nationName} and ${destination.name}, plus whatever places and landmarks you discover along the way.`,
        status,
        requirements: regionalRequirements.length
            ? regionalRequirements
            : [requirement(`Reach ${destination.name}`, inDestination || destinationVisited)],
        action: nextAction,
    });
}

function createServiceOpportunity({ state, origin, service, serviceKnowledge, serviceInteracted, inStart }) {
    if (!service) return null;

    if (serviceInteracted) {
        return freezeOpportunity({
            id: `service-${origin.nationId}`,
            category: 'service',
            title: `${service.name} is a known local supplier`,
            summary: `You have made the acquaintance of ${service.name}. Return when you need supplies or have goods to trade.`,
            reason: 'Useful local contacts become preparation options through actual discovery and interaction rather than omniscient settlement listings.',
            progress: 'Return when you need supplies, trade, or another practical reason to use the contact.',
            status: OPPORTUNITY_STATUSES.COMPLETE,
            requirements: [requirement(`Meet ${service.name}`, true)],
            action: null,
        });
    }

    let status = OPPORTUNITY_STATUSES.AVAILABLE;
    let nextAction = null;
    let summary = 'You do not yet know a specific local supplier well enough to act on this lead.';

    if (inStart && serviceKnowledge) {
        const anchor = state.localKnowledge?.currentAnchor;
        const atService = state.activePoiId === service.id;
        const atEntrance = anchor?.type === 'poi' && anchor.id === service.id && anchor.placeId === state.currentPlaceId && !atService;

        status = OPPORTUNITY_STATUSES.READY;
        if (atService) {
            summary = `You are with ${service.name}. Ask about available supplies when you are ready.`;
            nextAction = action('use-local-service', localityInteractionLabel({ ...service, name: getPlayerFacingPoiName(state, service) }, 'shop'), 'locality.poi', { poiId: service.id, action: 'shop' });
        } else if (atEntrance && requiresPoiEntryTransition(service)) {
            summary = `You have reached ${service.name}'s service location. Enter before trying to use the service.`;
            nextAction = action('enter-local-service', localityEntryLabel({ ...service, name: getPlayerFacingPoiName(state, service) }), 'locality.poi.enter', { poiId: service.id });
        } else if (!atEntrance && !canDirectlyNavigateToPoi(state, service.id)) {
            summary = `Ask for ${service.name} in ${getPlace(origin.startingPlaceId)?.name ?? origin.nationName}. Follow the referral to find the supplier and learn what is available for your travels.`;
            nextAction = action('find-local-service', `Look for ${service.name}`, 'locality.explore', { targetPoiId: service.id });
        } else {
            summary = `You can recognize ${service.name}'s local service, but reaching it is still a separate choice.`;
            nextAction = action('visit-local-service', localityApproachLabel({ ...service, name: getPlayerFacingPoiName(state, service) }), 'locality.poi.visit', { poiId: service.id });
        }
    } else if (!inStart && serviceKnowledge) {
        const step = createTransitionStep(state, origin.startingPlaceId, {
            id: 'return-for-service',
            label: `Return to ${getPlace(origin.startingPlaceId)?.name ?? origin.nationName}`,
        });
        if (step.action) {
            nextAction = step.action;
            status = step.status;
            summary = `Your referral to ${service.name} remains useful when you return to ${getPlace(origin.startingPlaceId)?.name ?? origin.nationName}.`;
        }
    }

    return freezeOpportunity({
        id: `service-${origin.nationId}`,
        category: 'service',
        title: serviceKnowledge ? `Find ${service.name}` : 'Learn a useful local service',
        summary,
        reason: 'Shops, guilds, and useful people become actionable through referrals, sighting, navigation, and interaction—not because the canonical catalog contains them.',
        progress: 'Better local knowledge and a real contact can expand preparation, trade, and equipment options.',
        status,
        requirements: [
            requirement(`Be in ${getPlace(origin.startingPlaceId)?.name ?? origin.startingPlaceId}`, inStart),
            requirement('Have a referral or direct sighting', Boolean(serviceKnowledge)),
            requirement(`Meet ${service.name}`, serviceInteracted),
        ],
        action: nextAction,
    });
}

function createRegionalOutboundStep(state, origin, destination, purpose) {
    const departureId = origin.regionalDeparturePlaceId ?? origin.startingPlaceId;
    const departure = getPlace(departureId);
    if (state.currentPlaceId !== departureId) {
        const step = createTransitionStep(state, departureId, {
            id: `reach-regional-departure-${purpose}`,
            label: `Go to ${departure?.name ?? departureId}`,
        });
        return {
            ...step,
            requirements: [requirement(`Reach ${departure?.name ?? departureId}`, false)],
        };
    }

    const route = findTravelRoute(state, destination.id);
    if (!route.ok) {
        return {
            status: OPPORTUNITY_STATUSES.AVAILABLE,
            action: null,
            requirements: [requirement(`Know a route from ${departure?.name ?? departureId} to ${destination.name}`, false)],
        };
    }
    return {
        status: OPPORTUNITY_STATUSES.READY,
        action: action(`travel-for-${purpose}`, `Travel to ${destination.name}`, 'travel.start', { destinationId: destination.id }),
        requirements: [requirement(`Depart through ${departure?.name ?? departureId}`, true)],
    };
}

export function createTransitionStep(state, targetPlaceId, options = {}) {
    if (state.currentPlaceId === targetPlaceId) {
        return { status: OPPORTUNITY_STATUSES.COMPLETE, action: null };
    }
    const target = getPlace(targetPlaceId);
    const localityDestination = listLocalityDestinations(state).find((entry) => entry.id === targetPlaceId);
    if (localityDestination) {
        return {
            status: OPPORTUNITY_STATUSES.READY,
            action: action(options.id ?? `go-${targetPlaceId}`, options.label ?? `Go to ${target?.name ?? targetPlaceId}`, 'locality.move', { destinationId: targetPlaceId }),
        };
    }
    const current = getPlace(state.currentPlaceId);
    const directlyAdjacentLocality = isSettlementLocality(current)
        && isSettlementLocality(target)
        && getConnectionsFrom(state.currentPlaceId).some((connection) => connection.to === targetPlaceId && connection.mode === 'walk' && !connection.flags?.externalPlaceholder);
    if (directlyAdjacentLocality) {
        return {
            status: OPPORTUNITY_STATUSES.READY,
            action: action(
                options.id ?? `explore-for-${targetPlaceId}`,
                options.label ?? `Explore for the way to ${target?.name ?? targetPlaceId}`,
                'locality.explore',
                { targetPlaceId },
            ),
        };
    }

    const route = findTravelRoute(state, targetPlaceId);
    if (route.ok) {
        return {
            status: OPPORTUNITY_STATUSES.READY,
            action: action(options.id ?? `travel-${targetPlaceId}`, options.label ?? `Travel to ${target?.name ?? targetPlaceId}`, 'travel.start', { destinationId: targetPlaceId }),
        };
    }
    return { status: OPPORTUNITY_STATUSES.AVAILABLE, action: null };
}

function inventoryQuantity(state, itemId, containerId = 'inventory') {
    const items = state.player?.inventoryState?.containers?.[containerId]?.items ?? [];
    return items
        .filter((item) => item.id === itemId || item.templateId === itemId)
        .reduce((sum, item) => sum + Math.max(1, Number(item.quantity) || 1), 0);
}

function freezeModel(origin, entries, recommendedOpportunityId) {
    return Object.freeze({
        version: PLAYER_OPPORTUNITY_VERSION,
        originId: origin.nationId,
        heading: 'Opportunities',
        prompt: 'Choose one useful next step. You can change course whenever another lead matters more.',
        recommendedOpportunityId,
        entries: Object.freeze(entries),
    });
}

function freezeOpportunity(definition) {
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

function isEquipped(player, itemId) {
    return Object.values(player?.equipment ?? {}).some((item) => item && (item.templateId === itemId || item.id === itemId));
}

function humanize(value) {
    return String(value ?? '')
        .replace(/^fieldTool:/, '')
        .replace(/^item-/, '')
        .replace(/[-_]/g, ' ')
        .trim();
}

function capitalize(value) {
    const text = String(value ?? 'work');
    return text.charAt(0).toUpperCase() + text.slice(1);
}
