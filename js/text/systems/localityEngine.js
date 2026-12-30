import { evaluateVillageMerchantAccess, usesVillageMerchantAccess } from './villageMerchantAccessEngine.js';
import { reconcileResearch } from './researchEngine.js';
import { getConnectionsFrom, getPlace } from '../data/places.js';
import { getPointOfInterest, getPoisAtGrid, getPoisForPlace } from '../data/pointsOfInterest.js';
import { selectLocalityCheckpointEvent } from './activityCheckpointCatalog.js';
import { createLocalityCheckpointPlan } from './activityCheckpointPlanner.js';
import { setPositionAndDiscover } from './atlasEngine.js';
import { describeBlockingHandsOnTask, isCharacterHandsOnBusy } from './characterActivityEngine.js';
import { isSettlementLocality } from './localityClassificationEngine.js';
import { localityVenueName, isSceneryPoint, localityInteractionActions, localitySearchDuration, localitySearchProse, describeLocalityElapsed } from './localityNarrative.js';
import {
    KNOWLEDGE_STATES,
    canDirectlyNavigateToPoi,
    canTraverseKnownConnection,
    clearCurrentLocalAnchor,
    getConnectorKnowledge,
    getCurrentLocalAnchor,
    getGuidanceWeightBonus,
    getKnownPoisForPlace,
    getPlayerFacingPoiName,
    getPoiKnowledge,
    identifyNpc,
    learnPoiName,
    nextExplorationSequence,
    recordConnectorExposure,
    recordPlaceExposure,
    recordPoiExposure,
    recordPoiInteraction,
    requiresPoiEntryTransition,
    setCurrentLocalAnchor,
} from './localKnowledgeEngine.js';
import { describeNpcScheduleStatus, getPoiScheduleStatus } from './npcScheduleEngine.js';
import { recruitCompanion, syncActivePartyLocation } from './partyEngine.js';
import { performPoiAction, performVillagePoiInteraction, talkAtCurrentGrid } from './poiEngine.js';
import { usesVillagePoiAccess } from './villagePoiAccessEngine.js';
import { emitSemanticEvent } from './semanticEventEngine.js';
import { advanceSimulationUntilInterrupt } from './simulationInterruptEngine.js';
import { ensureWorldTimeState } from './worldTimeEngine.js';
import { startTimedTask, listTimedTasks, findTimedTask, cancelTimedTask, releaseTimedTask } from './timedTaskEngine.js';

export { SETTLEMENT_LOCALITY_TYPES, isSettlementLocality } from './localityClassificationEngine.js';

export const LOCALITY_NAVIGATION_VERSION = 3;
export const DEFAULT_LOCALITY_EXPLORE_SECONDS = 120;
export const DEFAULT_LOCALITY_LOOK_SECONDS = 30;
export const LOCALITY_SEARCH_PACING_MS = Object.freeze({ look: 5000, explore: 10000 });
const SEARCH_KIND = 'locality.search';

export function getNavigationMode(state) {
    if (state?.activeBattle?.phase === 'active') return 'combat';
    if (state?.travel?.active) return 'route';
    return isSettlementLocality(state?.currentPlaceId) ? 'locality' : 'exploration';
}

export function listLocalityDestinations(state, options = {}) {
    const current = getPlace(state?.currentPlaceId);
    if (!isSettlementLocality(current)) return [];
    const anchor = getCurrentLocalAnchor(state);

    return listCanonicalLocalityConnections(current)
        .filter(({ connection }) => {
            const knowledge = getConnectorKnowledge(state, connection.id);
            if (knowledge?.knowledgeState === KNOWLEDGE_STATES.FAMILIAR) return true;
            if (options.includeRemembered === true && hasSightedConnection(state, connection.id)) return true;
            return anchor?.type === 'connection' && anchor.id === connection.id && anchor.placeId === current.id;
        })
        .map(({ connection, destination }) => {
            const knowledge = getConnectorKnowledge(state, connection.id);
            const familiar = knowledge?.knowledgeState === KNOWLEDGE_STATES.FAMILIAR;
            return Object.freeze({
                id: destination.id,
                name: destination.name,
                type: destination.type,
                travelSeconds: Math.max(0, Number(connection.travelSeconds) || 0),
                connectionId: connection.id,
                knowledgeState: knowledge?.knowledgeState ?? KNOWLEDGE_STATES.SIGHTED,
                familiarityPoints: knowledge?.familiarityPoints ?? 0,
                navigationState: familiar ? 'familiar'
                    : anchor?.type === 'connection' && anchor.id === connection.id && anchor.placeId === current.id ? 'sighted' : 'remembered',
            });
        });
}

// Read-only map of the connected component of recorded local crossings. A known
// destination never implies that its other entrances or reverse route are known.
export function createLearnedLocalityGraph(state) {
    const current = getPlace(state?.currentPlaceId);
    if (!isSettlementLocality(current)) return null;
    const recorded = Object.values(state.localKnowledge?.connectors ?? {});
    const edges = [];
    for (const entry of recorded) {
        if (![KNOWLEDGE_STATES.SIGHTED, KNOWLEDGE_STATES.RECOGNIZED, KNOWLEDGE_STATES.FAMILIAR].includes(entry.knowledgeState)) continue;
        const from = getPlace(entry.fromPlaceId);
        if (!isSettlementLocality(from) || from.nation !== current.nation) continue;
        const route = listCanonicalLocalityConnections(from).find(({ connection }) => connection.id === entry.connectionId && connection.to === entry.toPlaceId);
        if (!route) continue;
        edges.push({ id: route.connection.id, from: from.id, to: route.destination.id,
            familiar: entry.knowledgeState === KNOWLEDGE_STATES.FAMILIAR,
            travelSeconds: route.connection.travelSeconds });
    }
    // Use edges undirected only for display grouping, never for movement or
    // for manufacturing a reverse-direction edge.
    const seen = new Set([current.id]);
    for (let changed = true; changed;) {
        changed = false;
        for (const edge of edges) {
            if (!seen.has(edge.from) && !seen.has(edge.to)) continue;
            for (const id of [edge.from, edge.to]) if (!seen.has(id)) { seen.add(id); changed = true; }
        }
    }
    const nodes = [...seen].map(id => {
        const place = getPlace(id);
        const knowledge = state.localKnowledge?.places?.[id];
        const points = getKnownPoisForPlace(state, id, { includeRemembered: true }).map(poi => Object.freeze({
            id: poi.id, name: getPlayerFacingPoiName(state, poi), type: poi.type,
            familiar: getPoiKnowledge(state, poi.id)?.knowledgeState === KNOWLEDGE_STATES.FAMILIAR,
        }));
        return Object.freeze({ id, name: place.name, current: id === current.id,
            visited: id === current.id || (knowledge && [KNOWLEDGE_STATES.SIGHTED, KNOWLEDGE_STATES.RECOGNIZED, KNOWLEDGE_STATES.FAMILIAR].includes(knowledge.knowledgeState)) || false,
            firstSeen: knowledge?.firstSeenAtWorldSeconds ?? 0, points: Object.freeze(points) });
    }).sort((a,b) => a.firstSeen - b.firstSeen || a.id.localeCompare(b.id));
    return Object.freeze({ currentId: current.id, nodes: Object.freeze(nodes),
        edges: Object.freeze(edges.filter(edge => seen.has(edge.from) && seen.has(edge.to)).sort((a,b)=>a.id.localeCompare(b.id)).map(edge=>Object.freeze(edge))) });
}

export function listLocalityPoints(state, options = {}) {
    if (!isSettlementLocality(state?.currentPlaceId)) return [];
    const limit = Math.max(1, Number(options.limit) || 8);
    const activePoiId = state.activePoiId ?? null;
    const anchor = getCurrentLocalAnchor(state);
    const priority = poi => poi.id === activePoiId ? 2 : anchor?.type === 'poi' && anchor.id === poi.id && anchor.placeId === state.currentPlaceId ? 1 : 0;
    return getKnownPoisForPlace(state, state.currentPlaceId, { includeRemembered: options.includeRemembered === true })
        .sort((left, right) => priority(right) - priority(left))
        .slice(0, limit)
        .map((poi) => decoratePoiAvailability(state, poi));
}

// Read-only UI hints; no undiscovered identities or counts leave this authority.
export function getLocalityDiscoveryOptions(state) {
    const current = getPlace(state?.currentPlaceId);
    if (!isSettlementLocality(current)) return { canLook: false, canExplore: false };
    const canLook = getPoisForPlace(current.id).some(poi => !hasSightedPoi(state, poi.id)) ||
        listCanonicalLocalityConnections(current).some(({ connection }) => !hasSightedConnection(state, connection.id));
    return { canLook, canExplore: createExplorationCandidates(state, current).length > 0 };
}

export function lookAroundLocality(state, options = {}) {
    return resolveLocalityLook(state, options);
}

function resolveLocalityLook(state, options = {}, elapsed = null) {
    const blocker = validateLocalityExplorationAction(state);
    if (blocker) return blocker;

    const current = getPlace(state.currentPlaceId);
    const immediate = new Set(getPoisAtGrid(current.id, state.position).map(poi => poi.id));
    const candidates = createExplorationCandidates(state, current)
        .filter(candidate => candidate.kind === 'poi' ? !hasSightedPoi(state, candidate.poi.id) : !hasSightedConnection(state, candidate.connection.id))
        .map(candidate => ({ ...candidate, weight: candidate.weight * (candidate.kind === 'poi' && immediate.has(candidate.poi.id) ? 6 : 1) }));
    if (!candidates.length) return ok('locality.observed', 'Nothing else catches your attention here. Choose a place or route from the local list.', { targetType: null, targetId: null });
    const advance = elapsed ? null : advanceSimulationUntilInterrupt(state, DEFAULT_LOCALITY_LOOK_SECONDS, { worldTimeOptions: { source: 'localityEngine' } });
    if (advance?.data?.interrupted) return fail('locality.look-interrupted', 'Your attention is drawn elsewhere.', { interrupt: advance.data.interrupt, secondsAdvanced: advance.data.secondsAdvanced });
    const chosen = chooseWeighted(candidates, resolveExplorationRoll(state, nextExplorationSequence(state), options.rng));
    const poi = chosen?.kind === 'poi' ? chosen.poi : null;
    const connection = chosen?.kind === 'connection' ? chosen : null;
    if (poi) {
        const before = getPoiKnowledge(state, poi.id)?.knowledgeState ?? KNOWLEDGE_STATES.UNKNOWN;
        const knowledge = recordPoiExposure(state, poi, { points: 1 });
        state.activePoiId = null;
        setCurrentLocalAnchor(state, { type: 'poi', id: poi.id, placeId: current.id });
        const label = getPlayerFacingPoiName(state, poi);
        const event = emitSemanticEvent(state, 'locality.observed', {
            placeId: current.id,
            targetType: 'poi',
            targetId: poi.id,
            beforeKnowledgeState: before,
            afterKnowledgeState: knowledge.knowledgeState,
        }, { source: 'localityEngine' });
        return ok('locality.observed', `You notice ${label} nearby.`, {
            targetType: 'poi',
            targetId: poi.id,
            knowledgeState: knowledge.knowledgeState,
            eventId: event.id,
        });
    }

    if (connection) {
        return revealConnection(state, current, connection.connection, connection.destination, 'look');
    }

    // Looking without a new observation does not move the player.
    return ok('locality.observed', 'Nothing else catches your attention here. Choose a remembered place from the local list.', {
        targetType: null,
        targetId: null,
    });
}

export function exploreLocality(state, options = {}) {
    return resolveLocalityExplore(state, options);
}

function resolveLocalityExplore(state, options = {}, elapsed = null) {
    const blocker = validateLocalityExplorationAction(state);
    if (blocker) return blocker;

    const current = getPlace(state.currentPlaceId);
    const target = options.targetPoiId ? getPointOfInterest(options.targetPoiId) : null;
    if (options.targetPoiId && (!target || target.placeId !== current.id || !getPoiKnowledge(state, target.id))) {
        return fail('locality.search-target-unknown', 'You need a local lead before searching for a particular contact or workshop.');
    }
    const targetConnection = options.targetConnectionId
        ? listCanonicalLocalityConnections(current).find(({ connection }) => connection.id === options.targetConnectionId)
        : null;
    if (options.targetConnectionId && (!targetConnection || !hasSightedConnection(state, targetConnection.connection.id))) {
        return fail('locality.search-target-unknown', 'You need to have seen that district entrance before looking for it again.');
    }
    if (options.targetPoiId && options.targetConnectionId) {
        return fail('locality.search-target-ambiguous', 'Choose one place or district entrance to look for.');
    }
    const candidates = createExplorationCandidates(state, current);
    if (!target && !targetConnection && !candidates.length) {
        return ok('locality.exploration-exhausted', 'You know your way around this district. Choose a place or route from the local list.', {
            outcome: 'exhausted', secondsAdvanced: 0,
        });
    }
    const seconds = Math.max(1, Math.floor(Number(options.durationSeconds) || DEFAULT_LOCALITY_EXPLORE_SECONDS));
    const beforeWorldSeconds = elapsed?.beforeWorldSeconds ?? ensureWorldTimeState(state).totalSeconds;
    const advance = elapsed ? null : advanceSimulationUntilInterrupt(state, seconds, {
        worldTimeOptions: { source: 'localityEngine' },
    });
    if (advance?.data?.interrupted) {
        return fail('locality.explore-interrupted', `Your exploration is interrupted after ${advance.data.secondsAdvanced}s.`, {
            interrupt: advance.data.interrupt,
            secondsAdvanced: advance.data.secondsAdvanced,
        });
    }

    recordPlaceExposure(state, current.id, { points: 1, learnedName: true });
    const sequence = nextExplorationSequence(state);
    // Purposeful retracing biases encounter selection, never the memory roll.
    const intendedId = target?.id ?? targetConnection?.connection.id;
    const candidateId = candidate => candidate.kind === 'poi' ? candidate.poi.id : candidate.connection.id;
    const pool = candidates.map(candidate => ({ ...candidate, weight: candidate.weight * (candidateId(candidate) === intendedId ? 4 : 1) }));
    if (intendedId && !pool.some(candidate => candidateId(candidate) === intendedId)) {
        pool.push(target ? { kind: 'poi', poi: target, weight: 24 } : { kind: 'connection', ...targetConnection, weight: 24 });
    }
    // Include a bounded no-find outcome. One selection gives either the intended
    // destination, a lawful local alternative, or ordinary wandering.
    const chosen = chooseWeighted([...pool, { kind: 'ambient', weight: 2 }], resolveExplorationRoll(state, sequence, options.rng));

    state.activePoiId = null;
    if (!chosen || chosen.kind === 'ambient') {
        clearCurrentLocalAnchor(state);
        const event = emitSemanticEvent(state, 'locality.explored', {
            placeId: current.id,
            outcome: 'ambient',
            secondsAdvanced: seconds,
            beforeWorldSeconds,
            afterWorldSeconds: ensureWorldTimeState(state).totalSeconds,
        }, { source: 'localityEngine' });
        return ok('locality.explored', 'You wander the local streets, but nothing familiar catches your attention.', {
            outcome: 'ambient',
            secondsAdvanced: seconds,
            eventId: event.id,
        });
    }

    if (chosen.kind === 'poi') {
        const poi = chosen.poi;
        const before = getPoiKnowledge(state, poi.id)?.knowledgeState ?? KNOWLEDGE_STATES.UNKNOWN;
        const positioned = setPositionAndDiscover(state, current.id, poi.coordinate);
        if (!positioned.ok) return fail('locality.poi-position-failed', positioned.reason);
        const knowledge = recordPoiExposure(state, poi, { points: 1, qualifyingVisit: true, memoryRng: options.memoryRng });
        setCurrentLocalAnchor(state, { type: 'poi', id: poi.id, placeId: current.id });
        const label = getPlayerFacingPoiName(state, poi);
        const event = emitSemanticEvent(state, 'locality.explored', {
            placeId: current.id,
            outcome: 'poi',
            targetId: poi.id,
            beforeKnowledgeState: before,
            afterKnowledgeState: knowledge.knowledgeState,
            secondsAdvanced: seconds,
            beforeWorldSeconds,
            afterWorldSeconds: ensureWorldTimeState(state).totalSeconds,
        }, { source: 'localityEngine' });
        return ok('locality.explored', describePoiExplorationResult(label, before, knowledge.knowledgeState), {
            outcome: 'poi',
            targetId: poi.id,
            knowledgeState: knowledge.knowledgeState,
            familiarityPoints: knowledge.familiarityPoints,
            secondsAdvanced: seconds,
            eventId: event.id,
        });
    }

    return revealConnection(state, current, chosen.connection, chosen.destination, 'explore', {
        secondsAdvanced: seconds,
        beforeWorldSeconds,
    });
}

// The existing timed-task registry owns the pending action and fictional duration.
// Wall time is only a player-input pacing gate; it never advances world time itself.
export function getPendingLocalitySearch(state) {
    if (!state?.tasks) return null;
    return listTimedTasks(state).find(task => task.kind === SEARCH_KIND && task.status !== 'cancelled') ?? null;
}

export function getLocalitySearchProgress(state, nowMs) {
    const task = getPendingLocalitySearch(state);
    if (!task) return null;
    const total = task.data.readyAtMs - task.data.startedAtMs;
    const effectiveNow = task.data.pendingDecision?.pausedAtMs ?? nowMs;
    const remainingMs = Math.max(0, Math.min(total, task.data.readyAtMs - effectiveNow));
    const progress = 1 - remainingMs / total;
    // Presentation estimate only; fictional time is committed by the task owner.
    const committedSeconds = task.data.checkpointCursor ? task.data.checkpointPlan.checkpoints[task.data.checkpointCursor - 1].offsetSeconds : 0;
    const next = task.data.checkpointPlan?.checkpoints[task.data.checkpointCursor];
    const estimatedElapsedSeconds = task.data.pendingDecision ? committedSeconds : Math.max(committedSeconds, Math.min(next?.offsetSeconds ?? task.durationSeconds, task.durationSeconds * progress));
    return { taskId: task.id, label: task.label, remainingMs, progress,
        durationSeconds: task.durationSeconds, estimatedElapsedSeconds,
        checkpointDue: !task.data.pendingDecision && (next ? nowMs >= checkpointReadyAt(task, next) : remainingMs === 0),
        displayProgress: Math.min(.99, estimatedElapsedSeconds / task.durationSeconds) };
}

export function startPacedLocalitySearch(state, mode, options = {}) {
    if (getPendingLocalitySearch(state)) return fail('locality.search-active', 'You are already searching the surrounding streets.');
    const blocker = validateLocalityExplorationAction(state);
    if (blocker) return blocker;
    if (!Object.hasOwn(LOCALITY_SEARCH_PACING_MS, mode)) return fail('locality.invalid-search', 'Choose how to search the locality.');
    const nowMs = options.nowMs;
    if (!Number.isSafeInteger(nowMs) || nowMs < 0) return fail('locality.invalid-clock', 'The exploration timer is unavailable.');
    const current = getPlace(state.currentPlaceId);
    const targetPoiId = mode === 'explore' ? options.targetPoiId ?? null : null;
    const targetConnectionId = mode === 'explore' ? options.targetConnectionId ?? null : null;
    if (targetPoiId && targetConnectionId) return fail('locality.search-target-ambiguous', 'Choose one place to look for.');
    const poi = targetPoiId ? getPointOfInterest(targetPoiId) : null;
    if (targetPoiId && (!poi || poi.placeId !== current.id || !getPoiKnowledge(state, poi.id))) return fail('locality.search-target-unknown', 'You need a local lead before searching for that place.');
    const crossing = targetConnectionId ? listCanonicalLocalityConnections(current).find(({ connection }) => connection.id === targetConnectionId) : null;
    if (targetConnectionId && (!crossing || !hasSightedConnection(state, targetConnectionId))) return fail('locality.search-target-unknown', 'You need to have seen that district entrance first.');
    const discovery = getLocalityDiscoveryOptions(state);
    if (mode === 'look' && !discovery.canLook) return ok('locality.observed', 'Nothing else catches your attention here.', { targetId: null });
    if (mode === 'explore' && !targetPoiId && !targetConnectionId && !discovery.canExplore) return ok('locality.exploration-exhausted', 'You know your way around this district.', { outcome: 'exhausted' });
    // Separate deterministic streams: flavor and duration do not consume discovery rolls.
    const sequence = state.localKnowledge?.explorationSequence ?? 0;
    const durationSeconds = localitySearchDuration(mode, resolveExplorationRoll(state, sequence + '|duration|' + mode, options.durationRng));
    const label = localitySearchProse(mode, current, poi ? getPlayerFacingPoiName(state, poi) : crossing?.destination.name,
        resolveExplorationRoll(state, sequence + '|prose|' + mode, options.proseRng));
    const activityKind = mode === 'look' ? 'observe' : targetPoiId || targetConnectionId ? 'retrace' : 'wander';
    const sequenceId = 'locality-' + (state.tasks?.nextSequence ?? 1);
    const checkpointPlan = createLocalityCheckpointPlan({ sequenceId, activityKind, durationSeconds,
        seed: JSON.stringify([current.id, ensureWorldTimeState(state).totalSeconds, sequence, sequenceId]) });
    const result = startTimedTask(state, { kind: SEARCH_KIND, channel: 'locality:character', label, durationSeconds,
        data: { mode, placeId: current.id, targetPoiId, targetConnectionId, startedAtMs: nowMs, readyAtMs: nowMs + LOCALITY_SEARCH_PACING_MS[mode], checkpointPlan, checkpointCursor: 0 } });
    if (!result.ok) return result;
    return ok('locality.search-started', label, { taskId: result.data.task.id });
}

function checkpointReadyAt(task, checkpoint) {
    return task.data.startedAtMs + Math.ceil((task.data.readyAtMs - task.data.startedAtMs) * checkpoint.offsetSeconds / task.durationSeconds);
}

// One due boundary per app tick. Existing pending searches without a plan retain
// their original single final boundary; no reconstruction or reroll on load.
export function advancePacedLocalityCheckpoint(state, nowMs) {
    const task = getPendingLocalitySearch(state);
    if (!task) return null;
    if (task.data.pendingDecision) return null;
    const checkpoint = task.data.checkpointPlan?.checkpoints[task.data.checkpointCursor];
    if (!Number.isSafeInteger(nowMs) || nowMs < (checkpoint ? checkpointReadyAt(task, checkpoint) : task.data.readyAtMs)) return null;
    const live = findTimedTask(state, task.id);
    const abandon = () => {
        if (live.status === 'active') cancelTimedTask(state, live.id);
        releaseTimedTask(state, live.id);
    };
    if (state.currentPlaceId !== task.data.placeId || state.activePoiId || state.travel?.active || state.activeBattle?.phase === 'active') {
        abandon();
        return fail('locality.search-interrupted', 'Your search is interrupted.');
    }
    const beforeWorldSeconds = task.startedAtWorldSeconds;
    const final = !checkpoint || checkpoint.kind === 'final';
    const boundary = beforeWorldSeconds + (checkpoint?.offsetSeconds ?? task.durationSeconds);
    const now = ensureWorldTimeState(state).totalSeconds;
    if (!final && (live.status !== 'active' || now > boundary)) {
        abandon();
        return fail('locality.search-interrupted', 'Your search is interrupted.');
    }
    const remaining = Math.max(0, boundary - now);
    if (live.status === 'active') {
        const advance = advanceSimulationUntilInterrupt(state, remaining, { worldTimeOptions: { source: 'localityEngine' } });
        if (!advance.ok || (final ? live.status !== 'completed' : live.status !== 'active') || (advance.data?.interrupted && (!final || advance.data.interrupt?.data?.taskId !== task.id))) {
            abandon();
            return fail('locality.search-interrupted', 'Something interrupts your search.', { secondsAdvanced: advance.data?.secondsAdvanced ?? 0 });
        }
    }
    if (!final) {
        // Cursor is the durable receipt for an ambient, consequence-free boundary.
        // Event data is scalar: never share the mutable cursor with task history.
        const previous = (state.events?.records ?? []).findLast(event =>
            event.type === 'locality.checkpoint' && event.data?.taskId === task.id);
        const observation = selectLocalityCheckpointEvent({
            placeId: task.data.placeId, activityKind: task.data.checkpointPlan.activityKind,
            seed: task.data.checkpointPlan.seed, index: task.data.checkpointCursor,
            previousEventId: previous?.data?.observationId, previousText: previous?.data?.text,
        });
        live.data.checkpointCursor += 1;
        const event = emitSemanticEvent(state, 'locality.checkpoint', {
            taskId: task.id, checkpointId: checkpoint.id, offsetSeconds: checkpoint.offsetSeconds,
            placeId: task.data.placeId, eventFamily: checkpoint.eventFamily,
            observationId: observation.eventId, text: observation.text,
        }, { source: 'localityEngine' });
        if (live.data.pauseRequested) {
            delete live.data.pauseRequested;
            live.data.pendingDecision = Object.freeze({ token: checkpoint.id + ':decision', pausedAtMs: nowMs });
            emitSemanticEvent(state, 'locality.decision-opened', {
                taskId: task.id, checkpointId: checkpoint.id, token: live.data.pendingDecision.token,
            }, { source: 'localityEngine' });
            return ok('locality.decision-pending', observation.text + ' You pause to decide whether to continue your search.', { eventId: event.id, checkpointId: checkpoint.id });
        }
        return ok('locality.checkpoint', observation.text, { eventId: event.id, checkpointId: checkpoint.id });
    }
    releaseTimedTask(state, live.id);
    const options = { targetPoiId: task.data.targetPoiId, targetConnectionId: task.data.targetConnectionId, durationSeconds: task.durationSeconds };
    const elapsed = { beforeWorldSeconds };
    const result = task.data.mode === 'look' ? resolveLocalityLook(state, options, elapsed) : resolveLocalityExplore(state, options, elapsed);
    return result.ok ? { ...result, message: describeLocalityElapsed(task.durationSeconds) + ' ' + result.message } : result;
}

// Opt-in pilot: pause at the next actual intermediate observation.
export function requestLocalityCheckpointPause(state, taskId) {
    const task = getPendingLocalitySearch(state);
    const next = task?.data.checkpointPlan?.checkpoints[task.data.checkpointCursor];
    if (!task || task.id !== taskId || task.status !== 'active' || task.data.pendingDecision ||
        task.data.pauseRequested || next?.kind !== 'intermediate') {
        return fail('locality.pause-unavailable', 'There is no further observation at which to pause.');
    }
    findTimedTask(state, task.id).data.pauseRequested = true;
    return ok('locality.pause-requested', 'You will pause at your next observation.');
}

export function resolveLocalityCheckpointDecision(state, token, choice, nowMs) {
    const task = getPendingLocalitySearch(state);
    const decision = task?.data.pendingDecision;
    if (!decision || decision.token !== token || !['continue', 'stop'].includes(choice) ||
        !Number.isSafeInteger(nowMs) || nowMs < decision.pausedAtMs) {
        return fail('locality.decision-invalid', 'That choice is no longer available.');
    }
    const live = findTimedTask(state, task.id);
    const committed = task.data.checkpointPlan.checkpoints[task.data.checkpointCursor - 1].offsetSeconds;
    const contextValid = live.status === 'active' && state.currentPlaceId === task.data.placeId &&
        !state.activePoiId && !state.travel?.active && state.activeBattle?.phase !== 'active' &&
        ensureWorldTimeState(state).totalSeconds === task.startedAtWorldSeconds + committed;
    const stopped = choice === 'stop' || !contextValid;
    // Waiting for a human decision consumes no fictional time and no pacing budget.
    const shift = nowMs - decision.pausedAtMs;
    if (!stopped && !Number.isSafeInteger(live.data.readyAtMs + shift)) {
        return fail('locality.decision-invalid', 'The search cannot resume at this time.');
    }
    delete live.data.pendingDecision;
    emitSemanticEvent(state, 'locality.decision-resolved', {
        taskId: task.id, token, choice: contextValid ? choice : 'interrupted',
    }, { source: 'localityEngine' });
    if (stopped) {
        if (live.status === 'active') cancelTimedTask(state, live.id);
        releaseTimedTask(state, live.id);
        return ok('locality.search-stopped', contextValid ? 'You decide to end your search here. ' + describeLocalityElapsed(committed) : 'Your search has been interrupted.');
    }
    live.data.startedAtMs += shift;
    live.data.readyAtMs += shift;
    return ok('locality.search-resumed', 'You decide to continue your search.');
}

// Completion compatibility entry point for domain callers: never resolves early.
// Drain only the bounded due plan, not an unbounded simulation loop.
export function completePacedLocalitySearch(state, nowMs) {
    const task = getPendingLocalitySearch(state);
    if (!task) return null;
    if (task.data.pendingDecision) return fail('locality.decision-pending', 'Choose whether to continue your search.');
    if (!Number.isSafeInteger(nowMs) || nowMs < task.data.readyAtMs) return fail('locality.search-not-ready', 'You are still searching.');
    const count = task.data.checkpointPlan?.checkpoints.length ?? 1;
    for (let i = 0; i < count; i++) {
        const result = advancePacedLocalityCheckpoint(state, nowMs);
        if (!result || result.code !== 'locality.checkpoint') return result;
    }
    return fail('locality.search-interrupted', 'Your search could not be completed.');
}

export function visitLocalityPoi(state, poiId) {
    if (state?.activeBattle?.phase === 'active') return fail('locality.in-combat', 'You cannot cross the settlement while in battle.');
    if (state?.travel?.active) return fail('locality.travel-active', 'Finish or stop the current journey first.');
    if (isCharacterHandsOnBusy(state)) return fail('locality.work-active', describeBlockingHandsOnTask(state));
    if (!isSettlementLocality(state?.currentPlaceId)) return fail('locality.poi-unavailable', 'Locality actions are only available in safe settlement areas.');
    if (state.activePoiId) return fail('locality.inside-poi', 'Leave the place you are currently inside before going somewhere else.');

    const poi = getPointOfInterest(poiId);
    if (!poi || poi.placeId !== state.currentPlaceId) return fail('locality.poi-missing', 'That point of interest is not in this locality.');

    const anchor = getCurrentLocalAnchor(state);
    const currentlySighted = anchor?.type === 'poi' && anchor.id === poi.id && anchor.placeId === state.currentPlaceId;
    if (!currentlySighted && !canDirectlyNavigateToPoi(state, poi.id)) {
        return fail('locality.poi-not-locatable', 'You know of that place, but not well enough to reliably find your way back to it.');
    }

    const positioned = setPositionAndDiscover(state, state.currentPlaceId, poi.coordinate, {
        important: [`Reached local point ${poi.id}`],
    });
    if (!positioned.ok) return fail('locality.poi-position-failed', positioned.reason);

    const knowledge = recordPoiExposure(state, poi, { points: 1, qualifyingVisit: true });
    const requiresEntry = requiresPoiEntryTransition(poi);
    state.activePoiId = requiresEntry ? null : poi.id;
    setCurrentLocalAnchor(state, { type: 'poi', id: poi.id, placeId: state.currentPlaceId });

    const label = getPlayerFacingPoiName(state, poi);
    const venue = localityVenueName({ ...poi, name: label });
    const event = emitSemanticEvent(state, 'locality.poi-reached', {
        placeId: state.currentPlaceId,
        poiId: poi.id,
        knowledgeState: knowledge.knowledgeState,
        requiresEntry,
    }, { source: 'localityEngine' });

    return ok('locality.poi-reached',
        requiresEntry
            ? `You make your way to ${venue}. The entrance is before you; entering is still your choice.`
            : isSceneryPoint({ ...poi, availability: getPoiScheduleStatus(state, poi) }) ? `You draw closer to ${label}. You can examine it or move on.` : `You approach ${label}. You can speak with them or move on.`,
        {
            poiId: poi.id,
            knowledgeState: knowledge.knowledgeState,
            requiresEntry,
            eventId: event.id,
        });
}

export function enterLocalityPoi(state, poiId) {
    if (state?.activeBattle?.phase === 'active') return fail('locality.in-combat', 'You cannot enter a local venue while in battle.');
    if (state?.travel?.active) return fail('locality.travel-active', 'Finish or stop the current journey first.');
    if (isCharacterHandsOnBusy(state)) return fail('locality.work-active', describeBlockingHandsOnTask(state));
    if (!isSettlementLocality(state?.currentPlaceId)) return fail('locality.poi-unavailable', 'Locality actions are only available in safe settlement areas.');

    const poi = getPointOfInterest(poiId);
    if (!poi || poi.placeId !== state.currentPlaceId) return fail('locality.poi-missing', 'That point of interest is not in this locality.');
    if (!requiresPoiEntryTransition(poi)) {
        if (getCurrentLocalAnchor(state)?.type === 'poi' && getCurrentLocalAnchor(state)?.id === poi.id) return visitLocalityPoi(state, poi.id);
        return fail('locality.poi-no-entry', 'That local point does not have a separate interior entrance.');
    }
    const anchor = getCurrentLocalAnchor(state);
    if (!anchor || anchor.type !== 'poi' || anchor.id !== poi.id || anchor.placeId !== state.currentPlaceId) {
        return fail('locality.poi-entrance-not-reached', 'Reach the entrance before trying to go inside.');
    }
    if (state.activePoiId === poi.id) return ok('locality.poi-already-entered', `You are already inside ${getPlayerFacingPoiName(state, poi)}.`, { poiId: poi.id });

    const availability = getPoiScheduleStatus(state, poi);
    if (poi.type === 'shop' && availability.scheduled && !availability.available) {
        return fail('locality.poi-closed', 'The shop is closed right now.', {
            poiId: poi.id,
            nextAvailableAtWorldSeconds: availability.nextAvailableAtWorldSeconds,
        });
    }

    // A sighted entrance authorizes entry, but entering must also put the
    // character at the venue's canonical coordinate for contextual services.
    if (!getPoisAtGrid(state.currentPlaceId, state.position).some((candidate) => candidate.id === poi.id)) {
        const positioned = setPositionAndDiscover(state, state.currentPlaceId, poi.coordinate, {
            important: [`Reached local point ${poi.id}`],
            preserveLocalContext: true,
        });
        if (!positioned.ok) return fail('locality.poi-position-failed', positioned.reason);
    }
    state.activePoiId = poi.id;
    const knowledge = recordPoiExposure(state, poi, { points: 1, qualifyingVisit: true });
    const event = emitSemanticEvent(state, 'locality.poi-entered', {
        placeId: state.currentPlaceId,
        poiId: poi.id,
        knowledgeState: knowledge.knowledgeState,
    }, { source: 'localityEngine' });
    return ok('locality.poi-entered', `You step inside ${localityVenueName({ ...poi, name: getPlayerFacingPoiName(state, poi) })}.`, {
        poiId: poi.id,
        knowledgeState: knowledge.knowledgeState,
        eventId: event.id,
    });
}

export function leaveLocalityPoi(state) {
    const poi = state?.activePoiId ? getPointOfInterest(state.activePoiId) : null;
    if (!poi) return fail('locality.poi-not-entered', 'You are not currently inside or engaged with a local point of interest.');
    const poiId = poi.id;
    state.activePoiId = null;
    const research = reconcileResearch(state);
    setCurrentLocalAnchor(state, { type: 'poi', id: poi.id, placeId: state.currentPlaceId });
    const event = emitSemanticEvent(state, 'locality.poi-left', {
        placeId: state.currentPlaceId,
        poiId,
    }, { source: 'localityEngine' });
    return ok('locality.poi-left', `You step away from ${getPlayerFacingPoiName(state, poi)}.` + (research ? ' ' + research.display.text : ''), { poiId, eventId: event.id });
}

export function moveWithinLocality(state, destinationId) {
    if (state?.activeBattle?.phase === 'active') return fail('locality.in-combat', 'You cannot cross the settlement while in battle.');
    if (state?.travel?.active) return fail('locality.travel-active', 'Finish or stop the current journey first.');
    if (isCharacterHandsOnBusy(state)) return fail('locality.work-active', describeBlockingHandsOnTask(state));
    if (state.activePoiId) return fail('locality.inside-poi', 'Leave the current venue before walking to another district.');
    const current = getPlace(state?.currentPlaceId);
    if (!isSettlementLocality(current)) return fail('locality.not-locality', 'Named locality movement is only available in safe settlement areas.');

    const canonical = listCanonicalLocalityConnections(current)
        .find(({ destination }) => destination.id === getPlace(destinationId)?.id);
    if (!canonical) return fail('locality.not-connected', `That locality is not directly reachable from ${current.name}.`);
    if (!canTraverseKnownConnection(state, canonical.connection.id)) {
        return fail('locality.connection-unknown', 'You do not yet know a reliable way to that adjacent locality.');
    }

    const beforeWorldSeconds = ensureWorldTimeState(state).totalSeconds;
    const advance = advanceSimulationUntilInterrupt(state, canonical.connection.travelSeconds, {
        worldTimeOptions: { source: 'localityEngine' },
    });
    if (advance.data?.interrupted) {
        return fail(
            'locality.interrupted',
            `Your crossing toward ${canonical.destination.name} is interrupted after ${advance.data.secondsAdvanced}s.`,
            { interrupt: advance.data.interrupt, secondsAdvanced: advance.data.secondsAdvanced },
        );
    }

    const positioned = setPositionAndDiscover(state, canonical.destination.id, canonical.destination.coordinateSystem.start, {
        important: [`Entered ${canonical.destination.name} by known locality connection`],
    });
    if (!positioned.ok) return fail('locality.position-failed', positioned.reason);
    syncActivePartyLocation(state, canonical.destination.id);
    state.activePoiId = null;

    const connectorKnowledge = recordConnectorExposure(state, canonical.connection, {
        points: 2,
        qualifyingVisit: true,
        learnedDestinationName: true,
    });
    recordPlaceExposure(state, canonical.destination.id, { points: 1, learnedName: true });

    const reverse = listCanonicalLocalityConnections(canonical.destination)
        .find(({ destination }) => destination.id === current.id);
    if (reverse) {
        recordConnectorExposure(state, reverse.connection, { points: 1, learnedDestinationName: true });
        setCurrentLocalAnchor(state, {
            type: 'connection',
            id: reverse.connection.id,
            placeId: canonical.destination.id,
        });
    } else {
        clearCurrentLocalAnchor(state);
    }

    const event = emitSemanticEvent(state, 'locality.changed', {
        fromPlaceId: current.id,
        toPlaceId: canonical.destination.id,
        connectionId: canonical.connection.id,
        connectorKnowledgeState: connectorKnowledge.knowledgeState,
        travelSeconds: canonical.connection.travelSeconds,
        beforeWorldSeconds,
        afterWorldSeconds: ensureWorldTimeState(state).totalSeconds,
    }, { source: 'localityEngine' });

    return ok('locality.changed', `Walked to ${canonical.destination.name} (${canonical.connection.travelSeconds}s).`, {
        placeId: canonical.destination.id,
        travelSeconds: canonical.connection.travelSeconds,
        eventId: event.id,
    });
}

export function performLocalityPoiAction(state, poiId, action = 'talk') {
    if (usesVillagePoiAccess(state?.currentPlaceId)) {
        // Semantic payloads are exact identities, unlike optional text queries.
        if (!poiId || poiId !== state.activePoiId) return fail('locality.poi-not-present', 'Reach or enter that local point before interacting.');
        return performVillagePoiInteraction(state, action, poiId);
    }
    if (!isSettlementLocality(state?.currentPlaceId)) return fail('locality.poi-unavailable', 'Locality actions are only available in safe settlement areas.');
    if (isCharacterHandsOnBusy(state)) return fail('locality.work-active', describeBlockingHandsOnTask(state));
    const poi = getPointOfInterest(poiId);
    if (!poi || poi.placeId !== state.currentPlaceId) return fail('locality.poi-missing', 'That point of interest is not in this locality.');
    if (state.activePoiId !== poi.id) {
        return fail('locality.poi-not-present', 'You need to reach or enter that place before using its services or speaking with someone there.');
    }

    const availability = getPoiScheduleStatus(state, poi);
    const canonicalAction = String(action ?? 'talk').trim().toLowerCase();
    const scenery = isSceneryPoint({ ...poi, availability });
    if (canonicalAction === 'inspect' || (canonicalAction === 'talk' && scenery)) {
        if (!scenery) return fail('locality.poi-action-unsupported', 'There is someone here to speak with instead.');
        learnPoiName(state, poi);
        return ok('locality.poi-inspected', `You take a closer look at ${getPlayerFacingPoiName(state, poi)}. ${poi.notes}`, { poiId: poi.id, action: 'inspect' });
    }
    if (!poi.actions.includes(canonicalAction)) return fail('locality.poi-action-unsupported', 'That action is not available here.');
    if (canonicalAction === 'shop' && usesVillageMerchantAccess(state.currentPlaceId)) {
        const access = evaluateVillageMerchantAccess(state, poi.id);
        if (!access.ok) return fail(access.code, access.reason);
    }
    if (availability.scheduled && !availability.available) {
        return fail('locality.poi-unavailable-now', describeUnavailablePoi(availability), {
            poiId: poi.id,
            scheduleId: availability.scheduleId,
            nextAvailableAtWorldSeconds: availability.nextAvailableAtWorldSeconds,
        });
    }
    if (availability.npcId) {
        const backingNpc = (state.npcs ?? []).find((npc) => npc.id === availability.npcId);
        if (!backingNpc || backingNpc.identity?.locationId !== state.currentPlaceId) {
            return fail('locality.poi-npc-absent', `${availability.npcName ?? poi.name} is not currently here.`, {
                poiId: poi.id,
                npcId: availability.npcId,
                npcLocationId: backingNpc?.identity?.locationId ?? null,
            });
        }
    }

    recordPoiInteraction(state, poi, { points: 1, learnedName: true });
    learnPoiName(state, poi);
    if (availability.npcId) identifyNpc(state, availability.npcId, { points: 1 });

    if (canonicalAction === 'companion') {
        const recruitment = recruitCompanion(state, poi.name);
        if (!recruitment.ok) {
            return fail(
                recruitment.code ?? 'locality.companion-unavailable',
                recruitment.display?.text ?? recruitment.reason ?? 'That person is not yet willing to travel with you.',
                { poiId: poi.id, action: canonicalAction, companionResult: recruitment.data ?? null },
            );
        }
        const event = emitSemanticEvent(state, 'locality.poi-used', {
            placeId: state.currentPlaceId,
            poiId: poi.id,
            action: canonicalAction,
        }, { source: 'localityEngine' });
        return ok('locality.poi-used', recruitment.display?.text ?? `${poi.name} agrees to travel with you.`, {
            poiId: poi.id,
            action: canonicalAction,
            companionResult: recruitment.data ?? null,
            eventId: event.id,
        });
    }

    const message = canonicalAction === 'talk'
        ? talkAtCurrentGrid(state, poi.name)
        : performPoiAction(state, canonicalAction, poi.name);

    emitSemanticEvent(state, 'locality.poi-used', {
        placeId: state.currentPlaceId,
        poiId: poi.id,
        action: canonicalAction,
    }, { source: 'localityEngine' });
    return ok('locality.poi-used', message, { poiId: poi.id, action: canonicalAction });
}

export function describeLocality(state) {
    const place = getPlace(state?.currentPlaceId);
    if (!isSettlementLocality(place)) return `${place?.name ?? 'This place'} uses exploration navigation.`;
    const destinations = listLocalityDestinations(state);
    const points = listLocalityPoints(state, { limit: 20 });
    return [
        `${place.name} — learned locality`,
        destinations.length ? `Known adjacent ways: ${destinations.map((entry) => entry.name).join(', ')}` : 'Known adjacent ways: none yet',
        points.length ? `Locatable places: ${points.map((poi) => poi.name).join(', ')}` : 'Locatable places: none yet',
        'Observe reveals the immediate surroundings. Wander spends fictional time learning the locality.',
    ].join('\n');
}

function createExplorationCandidates(state, current) {
    const candidates = [];
    for (const poi of getPoisForPlace(current.id)) {
        const knowledge = getPoiKnowledge(state, poi.id);
        if (knowledge?.knowledgeState === KNOWLEDGE_STATES.FAMILIAR) continue;
        const stateWeight = knowledge?.knowledgeState === KNOWLEDGE_STATES.REFERENCED ? 8
            : knowledge?.knowledgeState === KNOWLEDGE_STATES.SIGHTED ? 6
                : knowledge?.knowledgeState === KNOWLEDGE_STATES.RECOGNIZED ? 4
                    : 5;
        const guidance = getGuidanceWeightBonus(state, 'poi', poi.id);
        candidates.push({ kind: 'poi', poi, weight: Math.max(1, stateWeight + guidance - visibilityRank(poi) + 1) });
    }
    for (const { connection, destination } of listCanonicalLocalityConnections(current)) {
        const knowledge = getConnectorKnowledge(state, connection.id);
        if (knowledge?.knowledgeState === KNOWLEDGE_STATES.FAMILIAR) continue;
        const stateWeight = knowledge?.knowledgeState === KNOWLEDGE_STATES.REFERENCED ? 8
            : knowledge?.knowledgeState === KNOWLEDGE_STATES.SIGHTED ? 6
                : knowledge?.knowledgeState === KNOWLEDGE_STATES.RECOGNIZED ? 4
                    : 6;
        const guidance = getGuidanceWeightBonus(state, 'connection', connection.id);
        candidates.push({ kind: 'connection', connection, destination, weight: stateWeight + guidance });
    }
    return candidates;
}

function revealConnection(state, current, connection, destination, source, details = {}) {
    const before = getConnectorKnowledge(state, connection.id)?.knowledgeState ?? KNOWLEDGE_STATES.UNKNOWN;
    const knowledge = recordConnectorExposure(state, connection, {
        points: 1,
        learnedDestinationName: true,
    });
    state.activePoiId = null;
    setCurrentLocalAnchor(state, { type: 'connection', id: connection.id, placeId: current.id });
    const event = emitSemanticEvent(state, source === 'explore' ? 'locality.explored' : 'locality.observed', {
        placeId: current.id,
        outcome: 'connection',
        targetId: connection.id,
        destinationPlaceId: destination.id,
        beforeKnowledgeState: before,
        afterKnowledgeState: knowledge.knowledgeState,
        ...details,
        afterWorldSeconds: ensureWorldTimeState(state).totalSeconds,
    }, { source: 'localityEngine' });
    return ok(source === 'explore' ? 'locality.explored' : 'locality.observed',
        before === KNOWLEDGE_STATES.UNKNOWN || before === KNOWLEDGE_STATES.REFERENCED
            ? `You find a way to ${destination.name}. You can cross from here.`
            : `You find your way back to the crossing for ${destination.name}.`,
        {
            outcome: 'connection',
            targetId: connection.id,
            destinationId: destination.id,
            knowledgeState: knowledge.knowledgeState,
            familiarityPoints: knowledge.familiarityPoints,
            eventId: event.id,
            ...details,
        });
}

function listCanonicalLocalityConnections(current) {
    return getConnectionsFrom(current.id)
        .filter((connection) => connection.mode === 'walk' && !connection.flags?.externalPlaceholder)
        .map((connection) => ({ connection, destination: getPlace(connection.to) }))
        .filter(({ destination }) => isSettlementLocality(destination) && destination.nation === current.nation);
}

function validateLocalityExplorationAction(state) {
    if (state?.activeBattle?.phase === 'active') return fail('locality.in-combat', 'You cannot explore the settlement while in battle.');
    if (state?.travel?.active) return fail('locality.travel-active', 'Finish or stop the current journey first.');
    if (isCharacterHandsOnBusy(state)) return fail('locality.work-active', describeBlockingHandsOnTask(state));
    if (state.activePoiId) return fail('locality.inside-poi', 'Leave the current venue before exploring the surrounding locality.');
    const current = getPlace(state?.currentPlaceId);
    if (!isSettlementLocality(current)) return fail('locality.not-locality', 'Observation and wandering are available in safe settlement areas.');
    return null;
}

function hasSightedPoi(state, poiId) {
    const knowledge = getPoiKnowledge(state, poiId);
    return knowledge && knowledge.knowledgeState !== KNOWLEDGE_STATES.REFERENCED;
}

function hasSightedConnection(state, connectionId) {
    const knowledge = getConnectorKnowledge(state, connectionId);
    return knowledge && knowledge.knowledgeState !== KNOWLEDGE_STATES.REFERENCED;
}

function visibilityRank(poi) {
    if (['routeExit', 'travel', 'travelMarker', 'landmark'].includes(poi.type)) return 1;
    if (['shop', 'vendor', 'guild'].includes(poi.type)) return 2;
    return 3;
}

function resolveExplorationRoll(state, sequence, rng) {
    if (typeof rng === 'function') return normalizeRoll(rng());
    const input = `${state.currentPlaceId}|${ensureWorldTimeState(state).totalSeconds}|${sequence}`;
    let hash = 2166136261;
    for (let index = 0; index < input.length; index += 1) {
        hash ^= input.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) / 4294967296;
}

function chooseWeighted(candidates, roll) {
    const total = candidates.reduce((sum, entry) => sum + Math.max(0, Number(entry.weight) || 0), 0);
    if (total <= 0) return null;
    let cursor = normalizeRoll(roll) * total;
    for (const entry of candidates) {
        cursor -= Math.max(0, Number(entry.weight) || 0);
        if (cursor < 0) return entry;
    }
    return candidates[candidates.length - 1] ?? null;
}

function normalizeRoll(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    return Math.max(0, Math.min(0.999999999, number));
}

function describePoiExplorationResult(label, before, after) {
    if (after === KNOWLEDGE_STATES.FAMILIAR) {
        return `You now know the way to ${label}. You can return directly.`;
    }
    if (before === KNOWLEDGE_STATES.UNKNOWN || before === KNOWLEDGE_STATES.REFERENCED) {
        return `You find ${label}.`;
    }
    return `You find ${label} again. The route is becoming familiar.`;
}

function decoratePoiAvailability(state, poi) {
    const availability = getPoiScheduleStatus(state, poi);
    const knowledge = getPoiKnowledge(state, poi.id);
    const name = getPlayerFacingPoiName(state, poi);
    const notes = availability.scheduled
        ? availability.available
            ? `${poi.notes} · Available now · ${availability.windowSummary ?? availability.currentWindowLabel ?? 'schedule varies'}.`
            : availability.npcId
                ? `${poi.notes} · ${describeNpcScheduleStatus(availability)}`
                : `${poi.notes} · Not available right now · ${availability.windowSummary ?? availability.currentWindowLabel ?? 'schedule varies'}.`
        : poi.notes;
    return Object.freeze({
        ...poi,
        name,
        notes,
        canonicalName: poi.name,
        actions: localityInteractionActions({ ...poi, availability }),
        knowledgeState: knowledge?.knowledgeState ?? KNOWLEDGE_STATES.SIGHTED,
        familiarityPoints: knowledge?.familiarityPoints ?? 0,
        learnedName: Boolean(knowledge?.learnedName),
        present: state.activePoiId === poi.id,
        atEntrance: getCurrentLocalAnchor(state)?.type === 'poi' && getCurrentLocalAnchor(state)?.id === poi.id && state.activePoiId !== poi.id,
        requiresEntry: requiresPoiEntryTransition(poi),
        navigationState: state.activePoiId === poi.id ? 'present'
            : getCurrentLocalAnchor(state)?.type === 'poi' && getCurrentLocalAnchor(state)?.id === poi.id && getCurrentLocalAnchor(state)?.placeId === state.currentPlaceId ? 'sighted'
                : canDirectlyNavigateToPoi(state, poi.id) ? 'familiar' : 'remembered',
        availability,
    });
}

function describeUnavailablePoi(status) {
    if (!status?.scheduled) return 'That service is not available right now.';
    if (status.npcId) return describeNpcScheduleStatus(status);
    return status.currentWindowLabel
        ? `That service is not available right now. Its current schedule is ${status.currentWindowLabel}.`
        : status.windowSummary
            ? `That service is not available right now. Its schedule is ${status.windowSummary}.`
            : 'That service is not available right now.';
}

function ok(code, message, data = {}) { return { ok: true, code, message, data }; }
function fail(code, message, data = {}) { return { ok: false, code, message, data }; }
