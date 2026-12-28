import { currentResearch, reconcileResearch } from './researchEngine.js';
import { actionFailure, actionSuccess } from './actionResult.js';
import { reconcileCampaignRecoveries } from './campaignRecoveryEngine.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';
import { reconcileCultivationWork } from './cultivationEngine.js';
import { reconcileGatheringWork } from './gatheringWorkEngine.js';
import { reconcileHomeInfrastructureProjects } from './homeInfrastructureEngine.js';
import { reconcileProductionWork } from './productionEngine.js';
import { reconcileProjects } from './projectEngine.js';
import { reconcileCharacterResourceRecoveries } from './resourceRecoveryWorkAdapter.js';
import { advanceSimulationUntilInterrupt } from './simulationInterruptEngine.js';
import { findTimedTask, getTimedTaskProgress } from './timedTaskEngine.js';
import { advanceTravel } from './travelEngine.js';
import { listWorkRecords, WORK_STATUSES } from './workTaskEngine.js';
import { ensureWorldTimeState } from './worldTimeEngine.js';

export const ACTIVITY_ADVANCE_VERSION = 8;

export function advanceActiveActivityToCompletion(state) {
    if (state && currentResearch(state)) {
        const result = reconcileResearch(state);
        if (result) return result;
    }
    if (state?.activeBattle?.phase === 'active') {
        return failure('activity.combat-active', 'Finish or leave the current battle before advancing another activity.');
    }

    const target = getActiveActivityTarget(state);
    if (target?.kind === 'travel') return advanceActiveTravel(state);
    if (target?.kind === 'work') return advanceActiveWork(state, target.work);
    if (target?.kind === 'hands-on') return advanceStandaloneHandsOnTask(state, target.task);
    return failure('activity.none-active', 'There is no active travel or hands-on work to finish.');
}

// Shared selection authority: a completed timed task can have unresolved domain work.
export function getActiveActivityTarget(state) {
    if (state?.activeBattle?.phase === 'active') return null;
    if (state?.travel?.active) return { kind: 'travel', label: 'Journey' };
    const work = listWorkRecords(state, { status: WORK_STATUSES.ACTIVE })
        .sort((a, b) => a.startedAtWorldSeconds - b.startedAtWorldSeconds || a.id.localeCompare(b.id))[0];
    if (work) return { kind: 'work', work, task: findTimedTask(state, work.taskId), label: work.label };
    const task = getBlockingHandsOnTask(state);
    if (task && (task.kind === 'research.subject' || task.kind === 'resource.recovery' || task.kind.startsWith('recovery.') || task.kind === 'project.labor')) {
        return { kind: 'hands-on', task, label: task.label };
    }
    return null;
}

// Manual clock advancement resolves due activity without spending extra fictional time.
export function reconcileDuePlayerActivity(state) {
    if (currentResearch(state)) return reconcileResearch(state);
    const target = getActiveActivityTarget(state);
    if (!target?.task || target.kind === 'travel') return null;
    if (target.task.status !== 'completed' && target.task.completesAtWorldSeconds > ensureWorldTimeState(state).totalSeconds) return null;
    return advanceActiveActivityToCompletion(state);
}

function advanceActiveWork(state, work) {
    const task = findTimedTask(state, work.taskId);
    if (!task || !['active', 'completed'].includes(task.status)) return failure('activity.task-missing', `${work.label} has no active timed task.`);
    const advance = advanceTaskToBoundary(state, task);
    if (!advance.ok) return advance;

    const resolution = resolveWorkDomain(state, work);
    const resolved = resolution.find((entry) => entry?.ok) ?? resolution[0] ?? null;
    const completed = resolved?.ok && ['completed', 'awaitingStorage'].includes(resolved.outcome ?? resolved.data?.work?.status);
    const message = resolved?.display?.text ?? resolved?.message ?? advance.display?.text ?? `Advanced ${work.label}.`;

    return actionSuccess({
        action: 'activity.advance-to-completion',
        code: completed ? 'activity.completed' : 'activity.advanced',
        outcome: completed ? 'completed' : 'advanced',
        data: {
            kind: 'work',
            workId: work.id,
            taskId: task.id,
            secondsAdvanced: advance.data?.secondsAdvanced ?? 0,
            interrupt: advance.data?.interrupt ?? null,
            resolutionCode: resolved?.code ?? null,
        },
        display: { text: message },
    });
}

function advanceStandaloneHandsOnTask(state, task) {
    const advance = advanceTaskToBoundary(state, task);
    if (!advance.ok) return advance;

    if (task.kind === 'research.subject') {
        const result = reconcileResearch(state);
        return actionSuccess({
            action: 'activity.advance-to-completion', code: result?.code ?? 'activity.advanced',
            outcome: result?.outcome ?? 'advanced',
            data: { kind: task.kind, taskId: task.id, secondsAdvanced: advance.data.secondsAdvanced,
                interrupt: advance.data.interrupt, ...result?.data },
            display: result?.display ?? { text: task.label + ' interrupted. You can resume or cancel.' },
        });
    }
    if (task.kind === 'resource.recovery') {
        const completed = reconcileCharacterResourceRecoveries(state);
        const result = completed.find((entry) => entry.opportunityId === task.data?.opportunityId && entry.actionId === task.data?.actionId) ?? completed[0] ?? null;
        const recoveredCount = result?.items?.reduce((total, item) => total + (Number(item.quantity) || 1), 0) ?? 0;
        return actionSuccess({
            action: 'activity.advance-to-completion',
            code: 'activity.resource-recovery-completed',
            outcome: 'completed',
            data: {
                kind: task.kind,
                taskId: task.id,
                secondsAdvanced: advance.data?.secondsAdvanced ?? 0,
                opportunityId: result?.opportunityId ?? task.data?.opportunityId ?? null,
                actionId: result?.actionId ?? task.data?.actionId ?? null,
                recoveredItemCount: recoveredCount,
            },
            display: { text: recoveredCount > 0 ? `Recovery work completed; ${recoveredCount} material unit${recoveredCount === 1 ? '' : 's'} recovered.` : 'Recovery work completed; no usable material was recovered.' },
        });
    }

    if (task.kind.startsWith('recovery.')) {
        const completed = reconcileCampaignRecoveries(state);
        const result = completed.find((entry) => entry.taskId === task.id) ?? completed[0] ?? null;
        return actionSuccess({
            action: 'activity.advance-to-completion',
            code: 'activity.recovery-completed',
            outcome: 'completed',
            data: {
                kind: task.kind,
                taskId: task.id,
                secondsAdvanced: advance.data?.secondsAdvanced ?? 0,
                fromPlaceId: result?.fromPlaceId ?? null,
                toPlaceId: result?.toPlaceId ?? state.currentPlaceId ?? null,
            },
            display: { text: task.kind === 'recovery.defeat'
                ? `Recovery completed. You are back in ${state.location ?? state.currentPlaceId} and able to continue, but the lost field time remains spent.`
                : 'Recovery completed. The time spent resting remains part of the campaign.' },
        });
    }

    if (task.kind === 'project.labor') return advanceProjectLaborCompletion(state, task, advance);

    return failure('activity.unsupported-hands-on-task', `${task.label} cannot yet be completed through the activity action.`);
}

function advanceProjectLaborCompletion(state, task, advance) {
    const project = state.projects?.records?.find((entry) => entry.id === task.data?.projectId) ?? null;
    if (!project) return failure('activity.project-not-found', `${task.label} no longer has a matching project.`);

    if (project.data?.homeInfrastructureId) {
        const completed = reconcileHomeInfrastructureProjects(state);
        const result = completed.find((entry) => entry.projectId === project.id) ?? null;
        if (project.status !== 'completed') return failure('activity.project-not-completed', `${task.label} did not reach completion.`);
        return actionSuccess({
            action: 'activity.advance-to-completion',
            code: 'activity.home-infrastructure-completed',
            outcome: 'completed',
            data: {
                kind: task.kind,
                taskId: task.id,
                projectId: project.id,
                secondsAdvanced: advance.data?.secondsAdvanced ?? 0,
                furnitureId: result?.furnitureId ?? project.data?.furnitureId ?? null,
                containerId: result?.containerId ?? project.data?.containerId ?? null,
                storageSlotsAdded: result?.storageSlotsAdded ?? 0,
                furnitureTagsAdded: result?.furnitureTagsAdded ?? [],
                portableSlots: result?.portableSlots ?? 0,
            },
            display: { text: describeHomeCompletion(project, result) },
        });
    }

    reconcileProjects(state);
    if (project.status !== 'completed') return failure('activity.project-not-completed', `${task.label} did not reach completion.`);
    return actionSuccess({
        action: 'activity.advance-to-completion',
        code: 'activity.project-completed',
        outcome: 'completed',
        data: {
            kind: task.kind,
            taskId: task.id,
            projectId: project.id,
            secondsAdvanced: advance.data?.secondsAdvanced ?? 0,
        },
        display: { text: `${project.label} is complete.` },
    });
}

function describeHomeCompletion(project, result) {
    if (result?.portableSlots > 0) {
        return `${project.label} is complete. Your Field Satchel now provides ${result.portableSlots} portable slots; goods kept there still count as carried transport load.`;
    }
    if (result?.storageSlotsAdded > 0) {
        return `${project.label} is complete. Your lodging now has ${result.storageSlotsAdded} more home-storage slots.`;
    }
    if (result?.furnitureTagsAdded?.includes('woodshop')) {
        return `${project.label} is complete. Your lodging now has a woodshop workstation ready for timber work.`;
    }
    if (result?.furnitureTagsAdded?.includes('forge')) {
        return `${project.label} is complete. Your lodging now has a forge workstation ready for metalwork.`;
    }
    if (result?.furnitureTagsAdded?.includes('kitchen')) {
        return `${project.label} is complete. Your lodging now has a kitchen workstation ready for cooking.`;
    }
    if (result?.furnitureTagsAdded?.includes('tannery')) {
        return `${project.label} is complete. Your lodging now has a tannery workstation ready for hide work.`;
    }
    if (result?.furnitureTagsAdded?.some((tag) => ['workbench', 'workshop'].includes(tag))) {
        return `${project.label} is complete. Your lodging now has a workshop station ready for practical work.`;
    }
    return `${project.label} is complete.`;
}

function advanceTaskToBoundary(state, task) {
    const progress = getTimedTaskProgress(state, task.id);
    const remainingSeconds = Math.max(0, Number(progress?.remainingSeconds) || 0);
    return advanceSimulationUntilInterrupt(state, remainingSeconds, {
        worldTimeOptions: { source: 'activityAdvanceEngine' },
    });
}

function advanceActiveTravel(state) {
    const now = ensureWorldTimeState(state).totalSeconds;
    const remainingSeconds = state.travel.arriveAtWorldSeconds === undefined
        ? Math.max(0, Number(state.travel.remainingSeconds) || 0)
        : Math.max(0, state.travel.arriveAtWorldSeconds - now);
    const result = advanceTravel(state, remainingSeconds);
    if (!result?.ok && result?.completed !== true) {
        return failure('activity.travel-advance-failed', result?.reason ?? result?.message ?? 'Travel could not advance.');
    }
    return actionSuccess({
        action: 'activity.advance-to-completion',
        code: result.completed ? 'activity.travel-completed' : 'activity.travel-advanced',
        outcome: result.completed ? 'completed' : 'advanced',
        data: {
            kind: 'travel',
            secondsAdvanced: remainingSeconds,
            completed: Boolean(result.completed),
            destinationId: state.currentPlaceId ?? null,
        },
        display: { text: result.message ?? (result.completed ? 'Travel completed.' : 'Travel advanced.') },
    });
}

function resolveWorkDomain(state, work) {
    if (work.kind === 'cultivation-prepare' || work.kind === 'cultivation-tend') return reconcileCultivationWork(state);
    if (work.kind === 'gathering' || work.data?.sourceId) return reconcileGatheringWork(state);
    if (work.data?.processId) return reconcileProductionWork(state);
    return [];
}

function failure(code, text) {
    return actionFailure({
        action: 'activity.advance-to-completion',
        code,
        outcome: 'blocked',
        display: { text },
    });
}