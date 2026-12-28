import { MANUFACTURING_RELATIONSHIPS } from '../data/manufacturingRelationships.js';
import { RESEARCH_LEARNING_UNITS } from '../data/researchLearningUnits.js';
import { actionFailure, actionSuccess } from './actionResult.js';
import { afterSubjectStudy, validateManufacturingProgression } from './manufacturingProgression.js';
import { getAccessibleRecipeCollection } from './recipeReferenceAccessEngine.js';
import { calculateAttributes } from './statEngine.js';
import { cancelTimedTask, reconcileTimedTasks, releaseTimedTask, startTimedTask } from './timedTaskEngine.js';

const kind = 'research.subject';
const channel = 'work:character';

export function subjectTier(score) {
    if (score === 0) return 'uneducated';
    if (score < 2000) return 'novice';
    if (score < 4000) return 'foundational';
    if (score < 6000) return 'intermediate';
    if (score < 8000) return 'advanced';
    if (score < 9500) return 'expert';
    return 'mastery';
}

export function researchSeconds(unit, intelligence, score) {
    // Combine the two ratios before dividing. Rounding intermediate floats
    // can otherwise add a second to an exact whole-second duration.
    const int = Math.max(1, intelligence);
    const [numerator, denominator] = int <= 10 / 1.5 ? [3, 2] : int >= 20 ? [1, 2] : [10, int];
    const remaining = 2 * unit.ceiling - Math.min(score, unit.ceiling);
    return Math.max(1, Math.ceil(unit.baseMinutes * 30 * numerator * remaining / (denominator * unit.ceiling)));
}

export function currentResearch(state) {
    return state.tasks?.records?.find(task => task.kind === kind && task.status !== 'cancelled') ?? null;
}

function covers(collection, anchor) {
    return collection.sources.some(source => source.id === anchor.sourceId && source.recipes.includes(anchor.recipeId));
}

export function listResearchOptions(state) {
    const collection = getAccessibleRecipeCollection(state);
    const record = state.player?.progression?.manufacturingProgression;
    if (!collection || !state.player.id || validateManufacturingProgression(record).length) return [];
    const intelligence = Math.max(1, calculateAttributes({ ...state.player }).int);
    if (!Number.isFinite(intelligence)) return [];
    return RESEARCH_LEARNING_UNITS.flatMap(unit => {
        const subject = record.subjects[unit.subjectId];
        const score = subject?.score ?? 0;
        const completed = subject?.completedUnitIds.includes(unit.id) ?? false;
        const gain = completed ? 0 : Math.max(0, Math.min(unit.gain, unit.ceiling - score));
        return unit.coverage.filter(anchor => covers(collection, anchor)).map(anchor => ({
            target: { unitId: unit.id, subjectId: unit.subjectId, ...anchor, collectionId: collection.id, poiId: collection.poiId },
            title: unit.title, subject: MANUFACTURING_RELATIONSHIPS.subjects[unit.subjectId].name,
            completed, score, gain, tier: subjectTier(score), intelligence,
            durationSeconds: researchSeconds(unit, intelligence, score),
        }));
    });
}

function reject(message) {
    return actionFailure({ action: 'research', code: 'research.unavailable', outcome: 'rejected', display: { text: message } });
}

export function startResearch(state, target) {
    const option = listResearchOptions(state).find(entry => Object.entries(entry.target).every(([key, value]) => target?.[key] === value));
    if (!option?.gain) return reject('This research is unavailable or has no further benefit.');
    const { title, durationSeconds, intelligence, score } = option;
    return startTimedTask(state, {
        kind, channel, label: 'Research: ' + title, durationSeconds,
        data: { ...option.target, workerId: state.player.id, intelligence, score },
    });
}

// Exclude the actual registry object only. Every other hands-on task and
// every check on current location, combat, travel and collection still applies.
function authorizedTransition(state, task) {
    const data = task.data;
    const unit = RESEARCH_LEARNING_UNITS.find(entry => entry.id === data?.unitId);
    const record = state.player?.progression?.manufacturingProgression;
    if (!unit || task.channel !== channel || !data.workerId || data.workerId !== state.player?.id
        || unit.subjectId !== data.subjectId || state.activePoiId !== data.poiId
        || Object.keys(data).length !== 9 || !Number.isFinite(data.intelligence) || data.intelligence < 1
        || data.score !== (record?.subjects?.[unit.subjectId]?.score ?? 0)
        || task.durationSeconds !== researchSeconds(unit, data.intelligence, data.score)
        || task.suspendedSeconds !== undefined || task.cancelledAtWorldSeconds !== null
        || task.startedAtWorldSeconds > state.worldTime?.totalSeconds
        || (task.status === 'completed'
            ? task.completedAtWorldSeconds !== task.completesAtWorldSeconds || state.worldTime?.totalSeconds < task.completesAtWorldSeconds
            : task.status !== 'active' || task.completedAtWorldSeconds !== null)) return null;
    const tasks = { ...state.tasks, records: state.tasks.records.filter(entry => entry !== task) };
    const collection = getAccessibleRecipeCollection({ ...state, tasks });
    if (!collection || collection.id !== data.collectionId || !covers(collection, data)) return null;
    return afterSubjectStudy(record, unit.id, data.sourceId, data.recipeId);
}

export function validateResearchActivity(state) {
    const tasks = state.tasks.records.filter(task => task.kind === kind);
    if (!tasks.length) return [];
    return tasks.length === 1 && authorizedTransition(state, tasks[0]) ? [] : ['Invalid research task, target or access.'];
}

export function cancelResearch(state, taskId, lostAccess = false) {
    const task = currentResearch(state);
    if (!task || task.id !== taskId) return reject('That research session is no longer active.');
    if (task.status === 'active') {
        const cancelled = cancelTimedTask(state, task.id);
        if (!cancelled.ok) return cancelled;
    }
    const released = releaseTimedTask(state, task.id);
    if (!released.ok) return released;
    return actionSuccess({
        action: 'research.cancel', code: lostAccess ? 'research.access-lost' : 'research.cancelled', outcome: 'cancelled',
        data: { taskId }, display: { text: (lostAccess ? 'Research access lost.' : 'Research cancelled.') + ' Time spent is retained. No knowledge gained.' },
    });
}

// The same owner handles manual waits, interruptions and Finish. A completed
// clock record remains blocking until this synchronous commit or cancellation.
export function reconcileResearch(state) {
    const task = currentResearch(state);
    if (!task) return null;
    const next = authorizedTransition(state, task);
    if (!next) return cancelResearch(state, task.id, true);
    if (state.worldTime.totalSeconds < task.completesAtWorldSeconds) return null;
    if (task.status === 'active') reconcileTimedTasks(state);
    if (task.status !== 'completed') return null;
    const { subjectId, score } = task.data;
    const total = next.subjects[subjectId].score;
    const name = MANUFACTURING_RELATIONSHIPS.subjects[subjectId].name;
    const gain = total - score;
    const progression = state.player.progression;
    const previous = progression.manufacturingProgression;
    progression.manufacturingProgression = next;
    const released = releaseTimedTask(state, task.id);
    if (!released.ok) {
        progression.manufacturingProgression = previous;
        return released;
    }
    return actionSuccess({
        action: 'research.complete', code: 'research.completed', outcome: 'completed',
        data: { taskId: task.id, unitId: task.data.unitId, subjectId, gain, score: total },
        display: { text: task.label + ' complete. ' + name + ' +' + gain / 100 + ' → ' + total / 100 + '/100 (' + subjectTier(total) + ').' },
    });
}
