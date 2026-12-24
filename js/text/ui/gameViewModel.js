import { createLocalityDirectoryModel } from './localityDirectoryModel.js';
import { DIRECTION_ARROWS, DIRECTION_ORDER, describeCoordinate } from '../data/coordinates.js';
import { getCompanionDefinition } from '../data/companions.js';
import { getContextualPois } from '../data/pointsOfInterest.js';
import { getPlace } from '../data/places.js';
import { listAbilityAvailability } from '../systems/abilityEngine.js';
import { getActiveActivityTarget } from '../systems/activityAdvanceEngine.js';
import { decorateCultivationOpportunityModel } from '../systems/cultivationEngine.js';
import { getLatestDaySummary } from '../systems/dayCycleEngine.js';
import { decorateHomeInfrastructureOpportunityModel } from '../systems/homeInfrastructureEngine.js';
import {
    getNavigationMode,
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
import { describeWorldTime, ensureWorldTimeState } from '../systems/worldTimeEngine.js';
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

const LOCALITY_ACTION_PRIORITY = Object.freeze(['shop', 'guild', 'training', 'quest', 'storage', 'companion', 'travel', 'talk']);

export function createGameViewModel(state, uiState = {}) {
    if (!state?.player) throw new Error('Game view model requires player state.');
    const place = getPlace(state.currentPlaceId);
    const combat = calculateCombatProfile(state.player);
    const navigationMode = getNavigationMode(state);
    const nearbySource = navigationMode === 'locality'
        ? listLocalityPoints(state, { limit: 8 })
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
    const transportDesk = navigationMode === 'locality'
        ? createTransportServiceBoard(state)
        : Object.freeze({ version: 1, placeId: state.currentPlaceId, placeName: place?.name ?? state.location ?? '', entries: Object.freeze([]) });
    const settlementServices = navigationMode === 'locality'
        ? createSettlementServiceBoard(state)
        : createSettlementServiceBoard(null);
    const coordinateLabel = navigationMode === 'locality' ? 'Local streets' : describeCoordinate(state.position);

    return Object.freeze({
        header: Object.freeze({
            placeId: place?.id ?? state.currentPlaceId ?? null,
            placeName: place?.name || state.location || (navigationMode === 'locality' ? 'In Town' : 'Open Countryside'),
            region: place?.region ?? '',
            coordinate: coordinateLabel,
            worldTime: describeWorldTime(ensureWorldTimeState(state)),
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
            nearby: Object.freeze(nearby),
            nearbyTotal: navigationMode === 'locality' ? listLocalityPoints(state, { limit: 100 }).length : nearby.length,
            ...createSceneFeedback(uiState),
        }),
        navigation: Object.freeze({
            mode: navigationMode,
            destinations: Object.freeze(navigationMode === 'locality' ? listLocalityDestinations(state) : []),
        }),
        map: navigationMode === 'exploration' ? createMinimapModel(state) : null,
        movement: Object.freeze(navigationMode === 'exploration' ? createMovementActions(state) : []),
        contextualActions: Object.freeze(createContextualActions(state, nearby, opportunities, transportDesk)),
        localityDirectory: createLocalityDirectoryModel(state),
        localityMap: navigationMode === 'locality' ? createMinimapModel(state) : null,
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

export function createContextualActions(state, nearby = null, opportunities = null, transportDesk = null) {
    if (state.activeBattle?.phase === 'active') {
        const readyAbilities = listAbilityAvailability(state)
            .filter((entry) => entry.known && entry.available && entry.ability.contexts.includes('combat'))
            .slice(0, 2)
            .map((entry) => abilityAction(entry));
        const ranged = validateRangedLoadout(state.player);
        return [
            directAction('context:attack', 'Attack', 'combat.attack', {}, 'combat'),
            ...(ranged.ok ? [directAction('context:ranged', 'Ranged', 'combat.ranged', {}, 'combat')] : []),
            ...readyAbilities,
            directAction('context:combat-wait', 'Wait · 3s', 'combat.wait', { seconds: 3 }, 'combat'),
            directAction('context:items', 'Items', 'ui.view.open', { view: 'character' }, 'utility'),
            commandAction('context:battle', 'Battle Status', 'battle', 'utility'),
            directAction('context:spellbook', 'Spellbook', 'ui.view.open', { view: 'spellbook' }, 'utility'),
        ].slice(0, 6);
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

    if (getNavigationMode(state) === 'locality') {
        const localityOpportunityModel = opportunities ?? decoratePlayerSocialScheduleModel(
            state,
            decorateCultivationOpportunityModel(
                state,
                decorateHomeInfrastructureOpportunityModel(state, decoratePlayerOpportunityModel(state, createPlayerOpportunityModel(state))),
            ),
        );
        const activeRecommended = localityOpportunityModel.entries.find((entry) => entry.id === localityOpportunityModel.recommendedOpportunityId
            && entry.status === 'active'
            && entry.action);
        const points = nearby ?? listLocalityPoints(state, { limit: 8 }).map(toNearbyRecord);
        const activePoint = points.find((poi) => poi.present) ?? null;
        if (activePoint) {
            const actions = [];
            if (activeRecommended) actions.push(Object.freeze({ ...activeRecommended.action, kind: activeRecommended.category }));
            const contactAction = activePoint.actions.includes('inspect') ? 'inspect' : activePoint.actions.includes('talk') ? 'talk' : null;
            if (contactAction) actions.push(
                Object.freeze({
                    id: `context:locality-poi:${activePoint.id}:${contactAction}`,
                    label: localityInteractionLabel(activePoint, contactAction),
                    intent: 'locality.poi',
                    payload: Object.freeze({ poiId: activePoint.id, action: contactAction }),
                    kind: 'social',
                }),
            );
            const serviceAction = LOCALITY_ACTION_PRIORITY.find((candidate) => candidate !== 'talk' && candidate !== 'travel' && activePoint.actions.includes(candidate));
            if (serviceAction && (!activePoint.availability?.scheduled || activePoint.availability.available)) {
                actions.push(Object.freeze({
                    id: `context:locality-poi:${activePoint.id}:${serviceAction}`,
                    label: localityInteractionLabel(activePoint, serviceAction),
                    intent: 'locality.poi',
                    payload: Object.freeze({ poiId: activePoint.id, action: serviceAction }),
                    kind: serviceAction,
                }));
            }
            if (activePoint.actions.includes('training') && (!activePoint.availability?.scheduled || activePoint.availability.available)) {
                for (const option of listTrainingOptionsAtPoi(state, activePoint.id).filter((entry) => !entry.known).slice(0, 2)) {
                    actions.push(directAction(
                        `context:training:${activePoint.id}:${option.capabilityId}`,
                        `${option.eligible ? 'Learn' : 'Review'} · ${option.name}`,
                        'training.learn',
                        { poiId: activePoint.id, capabilityId: option.capabilityId },
                        'training',
                    ));
                }
            }
            if (activePoint.actions.includes('travel')) {
                actions.push(...((transportDesk?.entries ?? []).slice(0, 4).map(transportBoardAction)));
            }
            return [
                ...dedupeActions(actions).slice(0, 4),
                directAction('context:locality-poi-leave', 'Leave', 'locality.poi.leave', {}, 'travel'),
            ];
        }

        const discovery = getLocalityDiscoveryOptions(state);
        const entrancePoint = points.find((poi) => poi.atEntrance && poi.requiresEntry) ?? null;
        if (entrancePoint) {
            return [
                Object.freeze({
                    id: `context:locality-poi-enter:${entrancePoint.id}`,
                    label: localityEntryLabel(entrancePoint),
                    intent: 'locality.poi.enter',
                    payload: Object.freeze({ poiId: entrancePoint.id }),
                    kind: 'travel',
                }),
                ...(discovery.canLook ? [directAction('context:locality-look', 'Observe', 'locality.look', {}, 'exploration')] : []),
                ...(discovery.canExplore ? [directAction('context:locality-explore', 'Keep Wandering', 'locality.explore', {}, 'exploration')] : []),
            ];
        }

        const denseTransportEntries = transportDesk?.entries ?? [];
        if (denseTransportEntries.length >= 3) {
            return dedupeActions([
                ...denseTransportEntries.map(transportBoardAction),
                ...(discovery.canExplore ? [directAction('context:locality-explore', 'Wander', 'locality.explore', {}, 'exploration')] : []),
            ]);
        }

        const actions = [
            directAction('context:locality-look', 'Observe', 'locality.look', {}, 'exploration'),
            ...(discovery.canExplore ? [directAction('context:locality-explore', 'Wander', 'locality.explore', {}, 'exploration')] : []),
            ...listLocalityDestinations(state)
                .sort((a, b) => Number(b.navigationState === 'sighted') - Number(a.navigationState === 'sighted'))
                .slice(0, 1)
                .map((destination) => Object.freeze({
                    id: `context:locality:${destination.id}`,
                    label: localityCrossingLabel(destination),
                    intent: 'locality.move',
                    payload: Object.freeze({ destinationId: destination.id }),
                    kind: 'travel',
                })),
        ];

        const firstKnownPoi = points[0] ?? null;
        if (firstKnownPoi) {
            actions.push(Object.freeze({
                id: `context:locality-poi-visit:${firstKnownPoi.id}`,
                label: localityApproachLabel(firstKnownPoi),
                intent: 'locality.poi.visit',
                payload: Object.freeze({ poiId: firstKnownPoi.id }),
                kind: 'exploration',
            }));
        }
        // Keep every local scheduled departure in the contextual action budget.
        const bookingActions = (transportDesk?.entries ?? []).slice(0, 2).map(transportBoardAction);
        const rest = localityOpportunityModel.entries.find(entry => entry.action?.intent === 'recovery.start');
        return dedupeActions([...actions.slice(0, 5 - bookingActions.length), ...bookingActions, ...(rest ? [{ ...rest.action, kind: 'recovery' }] : [])]);
    }

    const points = nearby ?? getContextualPois(state).map(toNearbyRecord);
    const actions = [...recruitActions];
    const opportunityModel = opportunities ?? decoratePlayerSocialScheduleModel(
        state,
        decorateCultivationOpportunityModel(
            state,
            decorateHomeInfrastructureOpportunityModel(state, decoratePlayerOpportunityModel(state, createPlayerOpportunityModel(state))),
        ),
    );
    const recommendedOpportunity = opportunityModel.entries.find((entry) => entry.id === opportunityModel.recommendedOpportunityId);
    if (recommendedOpportunity?.action) actions.push(Object.freeze({ ...recommendedOpportunity.action, kind: recommendedOpportunity.category }));
    for (const poi of points) {
        actions.push(commandAction(`context:talk:${poi.id}`, `Talk · ${poi.name}`, `talk ${poi.name}`, 'social'));
        for (const action of poi.actions) {
            if (!POI_ACTION_LABELS[action]) continue;
            actions.push(commandAction(
                `context:${action}:${poi.id}`,
                `${POI_ACTION_LABELS[action]} · ${poi.name}`,
                `${action} ${poi.name}`,
                action,
            ));
        }
    }

    actions.push(directAction('context:look', 'World & Nearby', 'ui.view.open', { view: 'world' }, 'world'));
    const rest = opportunityModel.entries.find(entry => entry.action?.intent === 'recovery.start');
    return dedupeActions([...actions.slice(0, 6), ...(rest ? [{ ...rest.action, kind: 'recovery' }] : [])]);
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
        : entry.blockers[0];
    return directAction(
        `context:${entry.id}`,
        `${entry.serviceName} → ${entry.destinationName} · ${entry.fareAmount} ${entry.currencyId} · every ${formatDurationShort(entry.cadenceSeconds)} · ${readiness}`,
        'transport.start',
        { serviceId: entry.serviceId, destinationPlaceId: entry.destinationPlaceId },
        'travel',
    );
}

function dedupeActions(actions) {
    const seen = new Set();
    return actions.filter((action) => {
        const transportKey = action.payload?.serviceId && action.payload?.destinationPlaceId
            ? `${action.payload.serviceId}:${action.payload.destinationPlaceId}`
            : null;
        const poiActionKey = action.payload?.poiId
            ? `poi:${action.payload.poiId}:${action.payload?.action ?? 'default'}`
            : null;
        const key = `${action.intent}:${action.payload?.command ?? action.payload?.abilityId ?? action.payload?.capabilityId ?? action.payload?.companionId ?? action.payload?.commitmentId ?? action.payload?.destinationId ?? poiActionKey ?? action.payload?.itemId ?? action.payload?.sourceId ?? action.payload?.enemyId ?? action.payload?.opportunityId ?? action.payload?.view ?? transportKey ?? action.id}`;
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