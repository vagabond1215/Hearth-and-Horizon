import { evaluateVillagePoiAccess, usesVillagePoiAccess } from '../systems/villagePoiAccessEngine.js';
import { listCanonicalGatheringSources } from '../data/ecologyRegistry.js';
import { isVillageOutdoorFieldContext, usesVillageFieldContext } from '../systems/villageFieldContextEngine.js';
import { checkGatheringWorkRequirements } from '../systems/gatheringWorkEngine.js';
import { listPopulationEncounterOptions } from '../systems/populationEncounterEngine.js';
import { listResourceOpportunities, RESOURCE_OPPORTUNITY_STATUSES, RESOURCE_RECOVERY_STATUSES } from '../systems/resourceOpportunityEngine.js';
import { checkCharacterResourceRecovery } from '../systems/resourceRecoveryWorkAdapter.js';
import { createLocalityDirectoryModel } from './localityDirectoryModel.js';
import { DIRECTION_ARROWS, DIRECTION_ORDER, describeCoordinate } from '../data/coordinates.js';
import { getCommitmentDefinition } from '../data/commitments.js';
import { getCompanionDefinition } from '../data/companions.js';
import { getContextualPois } from '../data/pointsOfInterest.js';
import { getJob } from '../data/jobs.js';
import { findTravelRoute } from '../systems/travelEngine.js';
import { listReachedVillageLandDestinations, usesVillageLandApproach } from '../systems/villageLandApproachEngine.js';
import { getPlace } from '../data/places.js';
import { listAbilityAvailability } from '../systems/abilityEngine.js';
import { getActiveActivityTarget } from '../systems/activityAdvanceEngine.js';
import { decorateCultivationOpportunityModel } from '../systems/cultivationEngine.js';
import { getLatestDaySummary } from '../systems/dayCycleEngine.js';
import { decorateHomeInfrastructureOpportunityModel } from '../systems/homeInfrastructureEngine.js';
import {
    getNavigationMode,
    isSettlementLocality,
    getLocalityDiscoveryOptions,
    getPendingLocalitySearch,
    getLocalitySearchProgress,
    listLocalityDestinations,
    listLocalityPoints,
} from '../systems/localityEngine.js';
import { canMoveDirection } from '../systems/navigationEngine.js';
import {
    listActiveCompanions,
    listCompanionApproaches,
    canRecruitCompanion,
    listRecruitableCompanions,
    listRecruitedCompanions,
} from '../systems/partyEngine.js';
import { decoratePlayerOpportunityModel } from '../systems/playerContinuityEngine.js';
import { createPlayerExperienceModel } from '../systems/playerExperienceEngine.js';
import { createPlayerInformationModel } from '../systems/playerInformationEngine.js';
import { createPlayerOpportunityModel } from '../systems/playerOpportunityEngine.js';
import { decoratePlayerSocialScheduleModel } from '../systems/playerSocialScheduleEngine.js';
import { createSettlementServiceBoard } from '../systems/settlementServiceBoardEngine.js';
import { calculateCombatProfile } from '../systems/statEngine.js';
import { listTrainingOptionsAtPoi } from '../systems/trainingServiceEngine.js';
import { validateRangedLoadout } from '../systems/weaponCadenceEngine.js';
import { getTimedTaskProgress, listTimedTasks } from '../systems/timedTaskEngine.js';
import { createTransportServiceBoard } from '../systems/transportServiceBoardEngine.js';
import { getBackstory } from '../data/characterCreationContent.js';
import { describeWorldTime, ensureWorldTimeState, getWorldTimeParts } from '../systems/worldTimeEngine.js';
import { createPhysicalMap } from './brasshavenPhysicalMap.js';
import { createMinimapModel } from './minimapModel.js';
import { createScenePresentation } from './scenePresentation.js';
import { localityEntryLabel, localityApproachLabel, localityCrossingLabel, localityInteractionLabel } from '../systems/localityNarrative.js';

const POI_ACTION_LABELS = Object.freeze({
    shop: 'Shop',
    guild: 'Guild',
    training: 'Training',
    quest: 'Commission',
    storage: 'Storage',
    companion: 'Companion',
    travel: 'Travel Desk',
    talk: 'Talk',
});

export function createGameViewModel(state, uiState = {}) {
    if (!state?.player) throw new Error('Game view model requires player state.');
    const place = getPlace(state.currentPlaceId);
    const combat = calculateCombatProfile(state.player);
    const navigationMode = getNavigationMode(state);
    const nearbySource = navigationMode === 'locality'
        ? listLocalityPoints(state, { limit: Infinity })
        : getContextualPois(state);
    const nearby = nearbySource.map(toNearbyRecord);
    const activity = createActivityModel(state, uiState.localitySearchNowMs);
    const spellbook = createSpellbookModel(state);
    const party = createPartyModel(state);
    const guidance = createPlayerExperienceModel(state);
    const opportunities = decoratePlayerSocialScheduleModel(
        state,
        decorateCultivationOpportunityModel(
            state,
            decorateHomeInfrastructureOpportunityModel(state, decoratePlayerOpportunityModel(state, createPlayerOpportunityModel(state))),
        ),
    );
    const information = createPlayerInformationModel(state, { query: uiState.informationQuery ?? '' });
    const transportDesk = navigationMode === 'locality' || nearby.some(point => point.actions.includes('travel'))
        ? createTransportServiceBoard(state)
        : Object.freeze({ version: 1, placeId: state.currentPlaceId, placeName: place?.name ?? state.location ?? '', entries: Object.freeze([]) });
    const settlementServices = createSettlementServiceBoard(state);
    const contextualActions = Object.freeze(createContextualActions(state, nearby, opportunities, transportDesk, settlementServices));
    const coordinateLabel = navigationMode === 'locality' ? 'Local streets' : describeCoordinate(state.position);

    return Object.freeze({
        header: Object.freeze({
            placeId: place?.id ?? state.currentPlaceId ?? null,
            placeName: place?.name || state.location || (navigationMode === 'locality' ? 'In Town' : 'Open Countryside'),
            region: place?.region ?? '',
            coordinate: coordinateLabel,
            worldTime: describeWorldTime(ensureWorldTimeState(state)),
            secondsOfDay: getWorldTimeParts(state).secondsOfDay,
            paused: Boolean(state.simulation?.paused),
            speedMultiplier: state.simulation?.speedMultiplier ?? 1,
        }),
        character: createCharacterModel(state.player, combat, activity),
        scene: Object.freeze({
            title: place?.name || state.location || (navigationMode === 'locality' ? 'In Town' : 'Open Countryside'),
            region: place?.region ?? '',
            type: place?.type ?? '',
            dangerLevel: place?.dangerLevel ?? 0,
            coordinate: coordinateLabel,
            description: place?.description ?? 'The surroundings are not yet described.',
            presentation: createScenePresentation(state, { navigationMode, nearby, activity, guidance, opportunities, pinnedIds: uiState.pinnedPursuitIds }),
            nearby: Object.freeze(nearby.slice(0, 8)),
            nearbyTotal: nearby.length,
            ...createSceneFeedback(uiState),
        }),
        navigation: Object.freeze({
            mode: navigationMode,
            destinations: Object.freeze(navigationMode === 'locality' ? listLocalityDestinations(state) : []),
        }),
        map: navigationMode === 'exploration' ? createMinimapModel(state) : null,
        movement: Object.freeze(navigationMode === 'exploration' ? createMovementActions(state) : []),
        contextualActions,
        actionMenu: groupContextActions(contextualActions),
        localityDirectory: createLocalityDirectoryModel(state),
        localityMap: navigationMode === 'locality' ? (createPhysicalMap(state) ?? createMinimapModel(state)) : null,
        transportDesk,
        settlementServices,
        spellbook,
        information,
        party,
        activity,
        guidance,
        opportunities,
        dayReview: getLatestDaySummary(state),
    });
}

export function createContextualActions(state, nearby = null, opportunities = null, transportDesk = null, services = null) {
    if (state.activeBattle?.phase === 'active') {
        const targets = state.activeBattle.combatants.filter(actor => actor.type === 'enemy' && !actor.battle.defeated)
            .map(actor => ({ id: actor.id, name: actor.identity.name }));
        const abilities = listAbilityAvailability(state)
            .filter(entry => entry.known && entry.ability.contexts.includes('combat'))
            .sort((a, b) => Number(b.available) - Number(a.available))
            .map(entry => ({
                ...abilityAction(entry), kind: 'abilities',
                targets: entry.ability.target.kind === 'enemy' ? targets : [],
                detail: formatCosts(entry.ability.costs),
                blocker: entry.available ? '' : entry.reason || 'Not ready',
            }));
        return [
            { ...directAction('context:attack', 'Attack', 'combat.attack', {}, 'combat'), targets },
            ...(validateRangedLoadout(state.player).ok ? [{ ...directAction('context:ranged', 'Ranged', 'combat.ranged', {}, 'combat'), targets }] : []),
            directAction('context:combat-wait', 'Wait · 3s', 'combat.wait', { seconds: 3 }, 'combat'),
            ...abilities,
            directAction('context:items', 'Items', 'ui.view.open', { view: 'character' }, 'utility'),
            commandAction('context:battle', 'Battle Status', 'battle', 'utility'),
            directAction('context:spellbook', 'Spellbook', 'ui.view.open', { view: 'spellbook' }, 'utility'),
        ];
    }

    if (getPendingLocalitySearch(state)) return [];
    const activeTarget = getActiveActivityTarget(state);
    if (activeTarget?.kind === 'travel') {
        return [
            directAction('context:finish-activity', 'Finish Journey', 'activity.advanceToCompletion', {}, 'travel'),
            Object.freeze({ id: 'context:stop-travel', label: 'Stop Travel', intent: 'navigation.stop', payload: Object.freeze({}), kind: 'travel' }),
        ];
    }
    if (activeTarget) {
        return [directAction('context:finish-activity', `Finish · ${activeTarget.label}`, 'activity.advanceToCompletion', {}, 'activity')];
    }

    const recruitActions = listRecruitableCompanions(state)
        .filter((entry) => entry.recruitable)
        .map((entry) => Object.freeze({
            id: `context:recruit:${entry.definition.id}`,
            label: `Invite ${entry.definition.name} to travel`,
            intent: 'party.recruit',
            payload: Object.freeze({ companionId: entry.definition.id }),
            kind: 'social',
        }));

    const board = opportunities ?? decoratePlayerSocialScheduleModel(state,
        decorateCultivationOpportunityModel(state, decorateHomeInfrastructureOpportunityModel(state,
            decoratePlayerOpportunityModel(state, createPlayerOpportunityModel(state)))));
    const locality = getNavigationMode(state) === 'locality';
    const points = nearby ?? (locality ? listLocalityPoints(state, { limit: Infinity }) : getContextualPois(state)).map(toNearbyRecord);
    const present = points.find(point => point.present);
    const actions = [];
    if (locality) {
        const desk = transportDesk ?? createTransportServiceBoard(state);
        if (present) {
            const schedule = present.availability;
            const contactId = schedule?.npcId ?? present.trainingNpcId;
            const here = (!schedule?.scheduled || schedule.available) && (!contactId ||
                state.npcs.some(npc => npc.id === contactId && npc.identity.locationId === state.currentPlaceId));
            for (const action of present.actions) {
                if (!here && action !== 'inspect') continue;
                const option = directAction(`context:locality-poi:${present.id}:${action}`, localityInteractionLabel(present, action),
                    'locality.poi', { poiId: present.id, action }, 'social');
                const villageAccess = usesVillagePoiAccess(state.currentPlaceId)
                    ? evaluateVillagePoiAccess(state, action, present.id) : null;
                const blocker = villageAccess && !villageAccess.ok ? villageAccess.message
                    : action === 'companion' && !canRecruitCompanion(state, present.name).ok ? 'Recruitment unavailable.' : '';
                actions.push(blocker ? { ...option, blocker } : option);
            }
            if (here && present.actions.includes('training')) {
                for (const option of listTrainingOptionsAtPoi(state, present.id)) {
                    if (option.known) continue;
                    actions.push({
                        ...directAction(`context:training:${present.id}:${option.capabilityId}`, `Learn · ${option.name}`,
                            'training.learn', { poiId: present.id, capabilityId: option.capabilityId }, 'training'),
                        blocker: option.eligible ? '' : option.learningPaths.map(path => `${getJob(path.disciplineId).name} Lv.${path.minLevel}`).join(' or ') || option.reason,
                        detail: option.requiredSkills.map(skill => `To use: ${skill.skillId} ${skill.min}`).join(', '),
                    });
                }
            }
            if (here && present.actions.includes('travel')) actions.push(...desk.entries.map(transportBoardAction));
            actions.push(directAction('context:locality-poi-leave', 'Leave', 'locality.poi.leave', {}, 'travel'));
            if (!here) {
                const wait = Math.min(3600, schedule?.nextAvailableInSeconds);
                if (wait > 0) actions.push(commandAction('context:wait-open',
                    `Wait · ${formatDurationShort(wait)}`, `wait ${wait}`, 'time'));
                return actions;
            }
        } else {
            const discovery = getLocalityDiscoveryOptions(state);
            const entrance = points.find(point => point.atEntrance && point.requiresEntry);
            if (entrance) actions.push(directAction(`context:locality-poi-enter:${entrance.id}`, localityEntryLabel(entrance),
                'locality.poi.enter', { poiId: entrance.id }, 'travel'));
            if (!entrance || discovery.canLook) actions.push(directAction('context:locality-look', 'Observe', 'locality.look', {}, 'exploration'));
            if (discovery.canExplore) actions.push(directAction('context:locality-explore', entrance ? 'Keep Wandering' : 'Wander', 'locality.explore', {}, 'exploration'));
            for (const destination of listLocalityDestinations(state).sort((a, b) => Number(b.navigationState === 'sighted') - Number(a.navigationState === 'sighted'))) {
                actions.push(directAction(`context:locality:${destination.id}`, localityCrossingLabel(destination), 'locality.move', { destinationId: destination.id }, 'routes'));
            }
            for (const point of points) {
                if (point === entrance) continue;
                actions.push(directAction(`context:locality-poi-visit:${point.id}`, localityApproachLabel(point), 'locality.poi.visit', { poiId: point.id }, 'places'));
            }
            actions.push(...desk.entries.map(transportBoardAction));
        }
        if (present && services?.workshops.some(workshop => workshop.poiId === present.id && workshop.current)) {
            actions.push(directAction('context:craft', 'Open Craft', 'ui.view.open', { view: 'craft', section: 'workshop' }, 'work'));
        }
    } else {
        actions.push(...recruitActions, ...fieldActions(state));
        if (points.some(point => point.actions.includes('travel'))) {
            actions.push(...(transportDesk ?? createTransportServiceBoard(state)).entries.map(transportBoardAction));
        }
        for (const poi of points) {
            for (const action of poi.actions) {
                if (!['talk', 'shop', 'guild', 'quest', 'storage', 'companion'].includes(action)) continue;
                actions.push(commandAction(`context:${action}:${poi.id}`, `${POI_ACTION_LABELS[action]} · ${poi.name}`, `${action} ${poi.name}`, 'social'));
            }
        }
        actions.push(directAction('context:look', 'World & Nearby', 'ui.view.open', { view: 'world' }, 'world'));
    }

    // Field ecology is independent of navigation mode. Adopted villages
    // reuse the same source and opportunity checks only in outdoor contexts.
    if (locality && usesVillageFieldContext(state.currentPlaceId) && isVillageOutdoorFieldContext(state)) {
        actions.push(...fieldActions(state));
    }

    // The reached village signpost exposes its actual land destinations even
    // on a first visit. The canonical travel engine rechecks departure and entry.
    const villageApproach = locality && usesVillageLandApproach(state.currentPlaceId);
    if (villageApproach) {
        for (const id of listReachedVillageLandDestinations(state)) {
            const route = findTravelRoute(state, id);
            if (route.ok) actions.push(directAction(`context:journey:${id}`, `Travel to ${route.destination.name}`, 'travel.start', { destinationId: id }, 'routes'));
        }
    }

    // Remembered places never imply knowledge of a new settlement crossing.
    if (!present && !villageApproach) {
        for (const id of Object.keys(state.atlas ?? {})) {
            if (id === state.currentPlaceId || (locality && isSettlementLocality(id))) continue;
            const route = findTravelRoute(state, id);
            if (route.ok) actions.push(directAction(`context:journey:${id}`, `Travel to ${route.destination.name}`, 'travel.start', { destinationId: id }, 'routes'));
        }
    }

    // Preserve the Journal's eligibility and recommendation. Local navigation,
    // venue access and resource work already have more specific controls above.
    for (const entry of board.entries) {
        const action = entry.action;
        if (!action || entry.status === 'complete' || action.intent.startsWith('production.') ||
            action.intent.startsWith('home.') || action.intent.startsWith('cultivation.') ||
            action.payload?.view === 'craft' || entry.category === 'ambition') continue;
        const recommended = entry.id === board.recommendedOpportunityId;
        const match = actions.find(candidate => actionKey(candidate) === actionKey(action));
        if (match) {
            if (recommended) actions[actions.indexOf(match)] = { ...match, recommended };
            continue;
        }
        if (action.intent.startsWith('locality.') || ['gathering.start', 'resource.recovery.start', 'population.encounter'].includes(action.intent)) continue;
        if (locality && action.intent.startsWith('commitment.')) {
            const contact = getCommitmentDefinition(action.payload.commitmentId);
            if (!present || contact?.offerPoiId !== present.id ||
                !state.npcs.some(npc => npc.id === contact.giverNpcId && npc.identity.locationId === state.currentPlaceId)) continue;
        }
        if (action.intent === 'shop.buy' && services?.trade.currentShop?.poiId !== action.payload.shopQuery) continue;
        if (present && ['travel.start', 'transport.start'].includes(action.intent)) continue;
        actions.push({ ...action, recommended, kind: action.intent === 'recovery.start' ? 'recovery' : 'pursuits' });
    }
    return dedupeActions(actions);
}

function fieldActions(state) {
    // Availability can reconcile lazy ecology pools. A menu preview must not initialize them.
    const preview = { ...state, ecology: structuredClone(state.ecology) };
    const actions = [];
    if (state.player.resources.hp > 0) {
        for (const animal of listPopulationEncounterOptions(preview)) {
            actions.push({ ...directAction(`context:hunt:${animal.populationId}`, `Hunt · ${animal.name}`, 'population.encounter',
                { populationId: animal.populationId }, 'hunt'), detail: `${animal.aggression} · ${animal.density} · ${animal.rarity}` });
        }
    }
    for (const source of listCanonicalGatheringSources()) {
        if (source.placeId !== state.currentPlaceId) continue;
        const check = checkGatheringWorkRequirements(preview, source.id);
        if (!check.availability?.active) continue;
        actions.push({
            ...directAction(`context:gather:${source.id}`, `${source.action[0].toUpperCase() + source.action.slice(1)} · ${source.name}`,
                'gathering.start', { sourceId: source.id, quantity: 1 }, 'gather'),
            maxQuantity: check.availability.availableUnits, blocker: check.blockers.join(' '),
        });
    }
    for (const resource of listResourceOpportunities(state, { placeId: state.currentPlaceId, status: RESOURCE_OPPORTUNITY_STATUSES.AVAILABLE })) {
        for (const method of resource.actions) {
            if (method.status !== RESOURCE_RECOVERY_STATUSES.AVAILABLE) continue;
            const check = checkCharacterResourceRecovery(state, resource.id, method.id);
            actions.push({
                ...directAction(`context:recover:${resource.id}:${method.id}`, `${method.id[0].toUpperCase() + method.id.slice(1)} · ${resource.sourceName}`,
                    'resource.recovery.start', { opportunityId: resource.id, actionId: method.id }, 'recovery'),
                blocker: check.ok ? '' : check.display?.text ?? check.reason ?? 'Cannot recover now.',
            });
        }
    }
    return actions;
}

const GROUP_LABELS = { routes: 'Routes', places: 'Places', social: 'Contacts', training: 'Training', departures: 'Departures',
    abilities: 'Abilities', utility: 'Battle tools', work: 'Workshop', gather: 'Gather', hunt: 'Hunt', recovery: 'Recovery', pursuits: 'Pursuits' };

function groupContextActions(actions) {
    const quick = [];
    const groups = new Map();
    for (const action of actions) {
        if (!GROUP_LABELS[action.kind] || action.intent === 'recovery.start' || (action.recommended && !action.blocker)
            || (action.kind === 'social' && ['talk', 'inspect', 'shop'].includes(action.payload.action))
            || (action.kind === 'abilities' && !action.blocker && quick.length < 4)) {
            quick.push(action);
            continue;
        }
        if (!groups.has(action.kind)) groups.set(action.kind, { id: action.kind, label: GROUP_LABELS[action.kind], actions: [] });
        groups.get(action.kind).actions.push(action);
    }
    for (const [key, group] of groups) {
        if (group.actions.length === 1 && quick.length < 5) {
            quick.push(group.actions[0]);
            groups.delete(key);
        }
    }
    return { quick, groups: [...groups.values()] };
}

export function createMovementActions(state) {
    const inBattle = state.activeBattle?.phase === 'active';
    return DIRECTION_ORDER.map((direction) => Object.freeze({
        id: `move:${direction}`,
        label: DIRECTION_ARROWS[direction],
        direction,
        intent: 'navigation.move',
        payload: Object.freeze({ direction }),
        disabled: inBattle || !canMoveDirection(state, direction),
    }));
}

function createSpellbookModel(state) {
    const entries = listAbilityAvailability(state)
        .filter((entry) => entry.known)
        .map((entry) => Object.freeze({
            id: entry.ability.id,
            name: entry.ability.name,
            kind: entry.ability.kind,
            schoolName: entry.school?.name ?? null,
            tags: Object.freeze([...(entry.ability.tags ?? [])]),
            available: entry.available,
            reason: entry.reason,
            cost: formatCosts(entry.ability.costs),
            activationSeconds: entry.ability.activation.durationSeconds,
            cooldownSeconds: entry.ability.cooldownSeconds,
            cooldownRemainingSeconds: entry.cooldownRemainingSeconds ?? 0,
            intent: 'ability.activate',
            payload: Object.freeze({ abilityId: entry.ability.id }),
        }));
    return Object.freeze({
        entries: Object.freeze(entries),
        knownCount: entries.length,
        activeAbilityId: state.abilities?.active?.abilityId ?? null,
    });
}

function createPartyModel(state) {
    const activeIds = new Set(listActiveCompanions(state).map((entry) => entry.id));
    const actions = [];
    const entries = listRecruitedCompanions(state).map((companion) => {
        const combat = calculateCombatProfile(companion);
        const definition = getCompanionDefinition(companion.id);
        const active = activeIds.has(companion.id);
        const approaches = listCompanionApproaches(state, companion.id).map((approach) => {
            const action = approach.available && !approach.selected
                ? directAction(
                    `party:${companion.id}:approach:${approach.id}`,
                    approach.name,
                    'party.approach.set',
                    { companionId: companion.id, approachId: approach.id },
                    'social',
                )
                : null;
            if (action) actions.push(action);
            return Object.freeze({
                id: approach.id,
                name: approach.name,
                summary: approach.summary,
                quote: approach.quote,
                selected: approach.selected,
                action,
            });
        });
        const membershipAction = active
            ? directAction(`party:${companion.id}:leave`, 'Part ways here', 'party.leave', { companionId: companion.id }, 'social')
            : companion.locationId === state.currentPlaceId && companion.resources.hp > 0
                ? directAction(`party:${companion.id}:join`, 'Travel together', 'party.join', { companionId: companion.id }, 'social')
                : null;
        if (membershipAction) actions.push(membershipAction);
        const currentApproach = approaches.find((entry) => entry.selected) ?? null;
        return Object.freeze({
            id: companion.id,
            npcId: companion.npcId,
            name: companion.identity.name,
            title: companion.identity.title,
            description: definition?.description ?? '',
            level: companion.level,
            active,
            locationId: companion.locationId,
            locationName: getPlace(companion.locationId)?.name ?? companion.locationId,
            role: companion.tactics.role,
            hp: companion.resources.hp,
            maxHp: combat.resources.maxHp,
            relationship: Object.freeze({ ...companion.relationship }),
            currentApproach,
            approaches: Object.freeze(approaches),
            membershipAction,
        });
    });
    return Object.freeze({
        capacity: state.party?.capacity ?? 2,
        activeCount: activeIds.size,
        recruitedCount: entries.length,
        entries: Object.freeze(entries),
        actions: Object.freeze(actions),
    });
}

function createCharacterModel(player, combat, activity) {
    const a = combat.attributes;
    return Object.freeze({
        name: player.identity.name,
        ancestry: player.identity.raceName,
        backstory: getBackstory(player.identity.backstoryId)?.name,
        discipline: player.jobs.mainJobName,
        level: player.jobs.level,
        resources: Object.freeze([
            resource('hp', 'HP', player.resources.hp, combat.resources.maxHp),
            resource('mp', 'MP', player.resources.mp, combat.resources.maxMp),
            resource('tp', 'TP', player.resources.tp, combat.resources.maxTp),
        ]),
        attributes: Object.freeze([
            stat('str', 'STR', a.str), stat('dex', 'DEX', a.dex), stat('vit', 'VIT', a.vit),
            stat('agi', 'AGI', a.agi), stat('int', 'INT', a.int), stat('mnd', 'MND', a.mnd), stat('chr', 'CHR', a.chr),
        ]),
        walletCoin: player.wallet.coin,
        activityLabel: activity?.label ?? 'None',
    });
}

function createActivityModel(state, nowMs) {
    const search = getPendingLocalitySearch(state);
    if (search) {
        const pacing = getLocalitySearchProgress(state, nowMs ?? search.data.startedAtMs);
        return Object.freeze({ kind: 'locality.search', canAdvance: false, label: pacing.label,
            detail: '', taskId: search.id,
            pendingDecision: search.data.pendingDecision ? Object.freeze({ token: search.data.pendingDecision.token }) : null,
            pauseRequested: Boolean(search.data.pauseRequested),
            canRequestPause: !search.data.pendingDecision && !search.data.pauseRequested && search.data.checkpointPlan?.checkpoints[search.data.checkpointCursor]?.kind === 'intermediate',
            remainingSeconds: Math.ceil(pacing.remainingMs / 1000), progress: pacing.progress, displayProgress: pacing.displayProgress });
    }
    const now = ensureWorldTimeState(state).totalSeconds;
    const target = getActiveActivityTarget(state);
    if (state.travel?.active) {
        const total = Math.max(1, Number(state.travel.totalSeconds) || 1);
        const remaining = state.travel.arriveAtWorldSeconds === undefined
            ? Math.max(0, Number(state.travel.remainingSeconds) || 0)
            : Math.max(0, state.travel.arriveAtWorldSeconds - now);
        return Object.freeze({
            kind: 'travel',
            canAdvance: Boolean(target),
            label: state.travel.status === 'waiting' ? 'Waiting to depart' : 'Traveling',
            detail: getPlace(state.travel.to)?.name ?? state.travel.to ?? '',
            remainingSeconds: remaining,
            progress: clamp01((total - remaining) / total),
        });
    }

    const task = target?.task ?? listTimedTasks(state, { status: 'active' })
        .sort((a, b) => a.completesAtWorldSeconds - b.completesAtWorldSeconds)[0];
    if (!task) return null;
    const progress = getTimedTaskProgress(state, task.id);
    return Object.freeze({
        kind: task.kind,
        canAdvance: Boolean(target),
        label: task.label,
        detail: '',
        remainingSeconds: progress?.remainingSeconds ?? 0,
        progress: clamp01(progress?.progress ?? 0),
    });
}

function createSceneFeedback({ outputLines = [], gameplayRanges = [], historyExpanded }) {
    const lines = ({ start, end }) => Object.freeze(outputLines.slice(start, end));
    const current = gameplayRanges.at(-1);
    return {
        recent: current ? lines(current) : Object.freeze([]),
        history: Object.freeze(historyExpanded ? gameplayRanges.slice(0, -1).map(lines) : []),
    };
}

function toNearbyRecord(poi) {
    return Object.freeze({
        id: poi.id,
        name: poi.name,
        type: poi.type,
        tags: Object.freeze([...(poi.tags ?? [])]),
        notes: poi.notes,
        knowledgeState: poi.knowledgeState ?? null,
        familiarityPoints: poi.familiarityPoints ?? 0,
        trainingNpcId: poi.trainingNpcId,
        present: Boolean(poi.present),
        atEntrance: Boolean(poi.atEntrance),
        requiresEntry: Boolean(poi.requiresEntry),
        actions: Object.freeze([...(poi.actions ?? [])]),
        availability: poi.availability ? Object.freeze({ ...poi.availability }) : null,
    });
}

function commandAction(id, label, command, kind) {
    return Object.freeze({
        id,
        label,
        intent: 'command.route',
        payload: Object.freeze({ command }),
        kind,
    });
}

function directAction(id, label, intent, payload, kind) {
    return Object.freeze({
        id,
        label,
        intent,
        payload: Object.freeze({ ...(payload ?? {}) }),
        kind,
    });
}

function abilityAction(entry) {
    return Object.freeze({
        id: `context:ability:${entry.ability.id}`,
        label: entry.ability.name,
        intent: 'ability.activate',
        payload: Object.freeze({ abilityId: entry.ability.id }),
        kind: entry.ability.kind === 'spell' ? 'magic' : 'combat',
    });
}

function transportBoardAction(entry) {
    const readiness = entry.available
        ? `departs in ${formatDurationShort(entry.waitSeconds)}`
        : entry.blockers.join(' ');
    return {
        ...directAction(`context:${entry.id}`,
            `${entry.serviceName} → ${entry.destinationName} · ${entry.fareAmount} ${entry.currencyId} · every ${formatDurationShort(entry.cadenceSeconds)} · ${readiness}`,
            'transport.start', { serviceId: entry.serviceId, destinationPlaceId: entry.destinationPlaceId }, 'departures'),
        detail: `Carried load ${entry.cargoUnits}/${entry.cargoAllowanceUnits} · Journey ${formatDurationShort(entry.durationSeconds)}`,
        blocker: entry.available ? '' : entry.blockers.join(' '),
    };
}

function actionKey({ intent, payload = {} }) {
    if (intent === 'production.start') return intent + ':' + payload.processId + ':' + (payload.containerId ?? 'inventory');
    if (intent === 'gathering.start') return intent + ':' + payload.sourceId;
    return intent + ':' + JSON.stringify(Object.entries(payload).sort(([a], [b]) => a.localeCompare(b)));
}

function dedupeActions(actions) {
    const seen = new Set();
    return actions.filter(action => {
        const key = actionKey(action);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function resource(id, label, current, max) {
    const safeMax = Math.max(0, Number(max) || 0);
    const safeCurrent = Math.max(0, Number(current) || 0);
    return Object.freeze({ id, label, current: safeCurrent, max: safeMax, ratio: safeMax ? clamp01(safeCurrent / safeMax) : 0 });
}

function stat(id, label, value) {
    return Object.freeze({ id, label, value: Number(value) || 0 });
}

function formatCosts(costs = {}) {
    const entries = Object.entries(costs);
    return entries.length ? entries.map(([key, value]) => `${value} ${key.toUpperCase()}`).join(' + ') : 'No resource cost';
}

function formatDurationShort(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    if (total === 0) return 'now';
    if (total % 3600 === 0) return `${total / 3600}h`;
    if (total >= 3600) return `${Math.floor(total / 3600)}h ${Math.floor((total % 3600) / 60)}m`;
    if (total % 60 === 0) return `${total / 60}m`;
    return `${total}s`;
}

function clamp01(value) {
    return Math.max(0, Math.min(1, Number(value) || 0));
}