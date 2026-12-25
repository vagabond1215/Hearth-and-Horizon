import { getHomeInfrastructureDefinition, listHomeInfrastructureDefinitions } from '../data/homeInfrastructure.js';
import { describeTradeOperation } from '../data/tradeWorkshopCatalog.js';
import { getFurniture, calculateFurnitureStorageCapacity } from '../data/homeFurnishings.js';
import { getPlace } from '../data/places.js';
import { actionFailure, actionSuccess } from './actionResult.js';
import { getContainerCapacity, unlockInventoryContainer } from './inventoryEngine.js';
import { emitSemanticEvent } from './semanticEventEngine.js';
import {
    contributeProjectMaterial,
    createProject,
    ensureProjectState,
    findProject,
    getProjectProgress,
    listProjects,
    PROJECT_STATUSES,
    reconcileProjects,
    startProjectLabor,
} from './projectEngine.js';
import { ensureWorldTimeState } from './worldTimeEngine.js';

export const HOME_INFRASTRUCTURE_VERSION = 4;
export const DEFAULT_HOME_IMPROVEMENT_ID = 'storage-chest';

export function getHomePlaceId(state) {
    return state?.player?.progression?.unlockedHomePoints?.[0] ?? null;
}

export function isAtHomePlace(state) {
    const homePlaceId = getHomePlaceId(state);
    return Boolean(homePlaceId && state?.currentPlaceId === homePlaceId);
}

export function beginHomeInfrastructureProject(state, improvementId = DEFAULT_HOME_IMPROVEMENT_ID) {
    const definition = getHomeInfrastructureDefinition(improvementId);
    if (!definition) return failure('home.unknown-improvement', `Unknown home improvement: ${improvementId}`);
    if (!isAtHomePlace(state)) return failure('home.away', `Return to ${homePlaceName(state)} before beginning work on your lodging.`);

    const existing = findHomeInfrastructureProject(state, definition.id);
    if (existing && existing.status !== PROJECT_STATUSES.CANCELLED) {
        return failure('home.project-exists', `${benefitName(definition)} is already ${playerStatus(existing.status)}.`);
    }
    if (definition.benefit.kind === 'container' && state.player?.inventoryState?.containers?.[definition.benefit.containerId]?.unlocked) {
        return failure('home.benefit-exists', `${benefitName(definition)} is already ready for the road.`);
    }

    return createProject(state, {
        kind: definition.projectKind,
        label: definition.name,
        laborSeconds: definition.laborSeconds,
        materials: definition.materials.map((material) => ({
            itemId: material.itemId,
            name: material.name,
            quantity: material.quantity,
        })),
        data: {
            homeInfrastructureId: definition.id,
            homePlaceId: getHomePlaceId(state),
            furnitureId: definition.benefit.furnitureId ?? null,
            containerId: definition.benefit.containerId ?? null,
            completionApplied: false,
        },
    });
}

export function contributeHomeInfrastructureMaterial(state, projectId, itemId, quantity = 1) {
    const project = findProject(state, projectId);
    if (!project || !project.data?.homeInfrastructureId) return failure('home.project-not-found', 'That home improvement is no longer available.');
    if (!isAtHomePlace(state)) return failure('home.away', `Return to ${homePlaceName(state)} before adding construction materials.`);
    return contributeProjectMaterial(state, project.id, itemId, quantity, { containerId: 'inventory' });
}

export function startHomeInfrastructureLabor(state, projectId) {
    const project = findProject(state, projectId);
    if (!project || !project.data?.homeInfrastructureId) return failure('home.project-not-found', 'That home improvement is no longer available.');
    if (!isAtHomePlace(state)) return failure('home.away', `Return to ${homePlaceName(state)} before starting the work.`);
    const result = startProjectLabor(state, project.id);
    if (!result.ok) return result;
    return actionSuccess({
        action: 'home.infrastructure.start-labor',
        code: 'home.labor-started',
        outcome: 'started',
        data: result.data,
        display: { text: `${project.label} is underway. The work will take ${formatDuration(project.laborSeconds)} of your time.` },
    });
}

export function reconcileHomeInfrastructureProjects(state) {
    reconcileProjects(state);
    const projects = ensureProjectState(state);
    const applied = [];
    const inventoryState = state?.player?.inventoryState;
    const placedFurniture = inventoryState?.home?.placedFurniture;
    if (!inventoryState) return Object.freeze(applied);

    for (const project of projects.records) {
        if (project.status !== PROJECT_STATUSES.COMPLETED || project.data?.completionApplied === true) continue;
        const definition = getHomeInfrastructureDefinition(project.data?.homeInfrastructureId);
        if (!definition || definition.projectKind !== project.kind) continue;

        let result;
        if (definition.benefit.kind === 'furnishing') {
            if (!Array.isArray(placedFurniture)) continue;
            const furnitureId = definition.benefit.furnitureId;
            const alreadyPlaced = placedFurniture.includes(furnitureId);
            if (!alreadyPlaced) placedFurniture.push(furnitureId);
            result = {
                furnitureId,
                containerId: null,
                storageSlotsAdded: alreadyPlaced ? 0 : definition.benefit.storageSlots,
                furnitureTagsAdded: alreadyPlaced ? [] : [...definition.benefit.tags],
                portableSlots: 0,
                alreadyApplied: alreadyPlaced,
            };
        } else if (definition.benefit.kind === 'container') {
            const unlock = unlockInventoryContainer(inventoryState, definition.benefit.containerId);
            if (!unlock.ok) continue;
            result = {
                furnitureId: null,
                containerId: definition.benefit.containerId,
                storageSlotsAdded: 0,
                furnitureTagsAdded: [],
                portableSlots: unlock.capacity,
                alreadyApplied: unlock.alreadyUnlocked,
            };
        } else continue;

        project.data.completionApplied = true;
        project.data.completionAppliedAtWorldSeconds = ensureWorldTimeState(state).totalSeconds;
        const event = emitSemanticEvent(state, 'home.infrastructure-completed', {
            projectId: project.id,
            homeInfrastructureId: definition.id,
            homePlaceId: project.data.homePlaceId ?? getHomePlaceId(state),
            furnitureId: result.furnitureId,
            containerId: result.containerId,
            benefitSummary: definition.benefitSummary,
            storageSlotsAdded: result.storageSlotsAdded,
            furnitureTagsAdded: result.furnitureTagsAdded,
            portableSlots: result.portableSlots,
        }, { source: 'homeInfrastructureEngine' });
        applied.push(Object.freeze({
            projectId: project.id,
            improvementId: definition.id,
            benefitSummary: definition.benefitSummary,
            ...result,
            eventId: event.id,
        }));
    }
    return Object.freeze(applied);
}

export function findHomeInfrastructureProject(state, improvementId = DEFAULT_HOME_IMPROVEMENT_ID) {
    return listProjects(state)
        .filter((project) => project.data?.homeInfrastructureId === improvementId)
        .sort((a, b) => b.createdAtWorldSeconds - a.createdAtWorldSeconds || b.id.localeCompare(a.id))[0] ?? null;
}

export function createHomeInfrastructureModel(state) {
    const definitions = listHomeInfrastructureDefinitions();
    if (!state?.player || !definitions.length) return emptyHomeModel();

    const homePlaceId = getHomePlaceId(state);
    const atHome = isAtHomePlace(state);
    const placedFurnitureIds = state.player.inventoryState?.home?.placedFurniture ?? [];
    const storageCapacity = calculateFurnitureStorageCapacity(placedFurnitureIds);
    const entries = [];
    const actions = [];

    for (const definition of definitions) {
        const project = findHomeInfrastructureProject(state, definition.id);
        const materials = buildMaterialState(state, definition, project);
        const opportunity = createHomeOpportunity(state, definition, project, materials, { atHome, storageCapacity });
        entries.push(opportunity);
        if (opportunity.action) actions.push(opportunity.action);
    }

    return Object.freeze({
        version: HOME_INFRASTRUCTURE_VERSION,
        available: Boolean(homePlaceId),
        homePlaceId,
        homePlaceName: homePlaceName(state),
        atHome,
        storageCapacity,
        placedFurniture: Object.freeze(placedFurnitureIds.map((id) => {
            const furniture = getFurniture(id);
            return Object.freeze({
                id,
                name: furniture?.name ?? id,
                storageSlots: furniture?.storageSlots ?? 0,
                tags: Object.freeze([...(furniture?.tags ?? [])]),
            });
        })),
        portableContainers: Object.freeze(definitions
            .filter((definition) => definition.benefit.kind === 'container')
            .map((definition) => Object.freeze({
                id: definition.benefit.containerId,
                name: definition.benefit.containerName,
                unlocked: Boolean(state.player.inventoryState?.containers?.[definition.benefit.containerId]?.unlocked),
                slots: getContainerCapacity(state.player.inventoryState, definition.benefit.containerId),
            }))),
        entries: Object.freeze(entries),
        actions: Object.freeze(actions),
    });
}

export function decorateHomeInfrastructureOpportunityModel(state, baseModel) {
    if (!baseModel) return baseModel;
    const home = createHomeInfrastructureModel(state);
    if (!home.available || !home.entries.length) return baseModel;

    const homeEntryIds = new Set(home.entries.map((entry) => entry.id));
    const entries = [...(baseModel.entries ?? []).filter((candidate) => !homeEntryIds.has(candidate.id)), ...home.entries];
    const groups = [...(baseModel.groups ?? []).filter((group) => group.id !== 'home-foothold'), createHomeGroup(home.entries, home.atHome)];
    const activeEntry = home.entries.find((entry) => entry.status === 'active' && Boolean(entry.action));

    return Object.freeze({
        ...baseModel,
        version: Math.max(Number(baseModel.version) || 0, 11),
        homeInfrastructureVersion: HOME_INFRASTRUCTURE_VERSION,
        recommendedOpportunityId: activeEntry?.id ?? baseModel.recommendedOpportunityId,
        entries: Object.freeze(entries),
        groups: Object.freeze(groups),
    });
}

export function validateHomeInfrastructureState(state) {
    const issues = [];
    const projects = ensureProjectState(state);
    for (const project of projects.records) {
        const improvementId = project.data?.homeInfrastructureId;
        if (!improvementId) continue;
        const definition = getHomeInfrastructureDefinition(improvementId);
        if (!definition) issues.push(`${project.id} references unknown home improvement ${improvementId}.`);
        else if (definition.projectKind !== project.kind) issues.push(`${project.id} kind does not match ${improvementId}.`);
        if (!project.data?.homePlaceId) issues.push(`${project.id} is missing its homePlaceId.`);
        if (definition?.benefit.kind === 'furnishing' && project.data?.furnitureId !== definition.benefit.furnitureId) {
            issues.push(`${project.id} furnishing does not match ${improvementId}.`);
        }
        if (definition?.benefit.kind === 'container' && project.data?.containerId !== definition.benefit.containerId) {
            issues.push(`${project.id} container does not match ${improvementId}.`);
        }
        if (project.status === PROJECT_STATUSES.COMPLETED && project.data?.completionApplied === true) {
            if (definition?.benefit.kind === 'furnishing' && !state.player?.inventoryState?.home?.placedFurniture?.includes(definition.benefit.furnitureId)) {
                issues.push(`${project.id} says its completed furnishing was applied but the furnishing is absent.`);
            }
            if (definition?.benefit.kind === 'container' && !state.player?.inventoryState?.containers?.[definition.benefit.containerId]?.unlocked) {
                issues.push(`${project.id} says its portable storage benefit was applied but the container remains locked.`);
            }
        }
    }
    return issues;
}

function buildMaterialState(state, definition, project) {
    return definition.materials.map((material) => {
        const projectRequirement = project?.materials?.find((entry) => entry.itemId === material.itemId);
        const contributed = projectRequirement?.quantityContributed ?? 0;
        const required = projectRequirement?.quantityRequired ?? material.quantity;
        const carried = carriedQuantity(state, material.itemId);
        return Object.freeze({
            itemId: material.itemId,
            name: material.name,
            required,
            contributed,
            carried,
            missing: Math.max(0, required - contributed),
            met: contributed >= required,
        });
    });
}

function createHomeOpportunity(state, definition, project, materials, { atHome, storageCapacity }) {
    const homeName = homePlaceName(state);
    const completed = project?.status === PROJECT_STATUSES.COMPLETED;
    const active = project?.status === PROJECT_STATUSES.ACTIVE;
    const cancelled = project?.status === PROJECT_STATUSES.CANCELLED;
    const effectiveProject = cancelled ? null : project;
    const allMaterials = effectiveProject && materials.every((entry) => entry.met);
    const firstMissing = effectiveProject ? materials.find((entry) => !entry.met) : null;
    const name = benefitName(definition);

    let status = atHome ? 'ready' : 'available';
    let summary = definition.description;
    let progress = definition.benefitSummary;
    let blockers = [];
    let action = null;

    if (!effectiveProject) {
        progress = `Planning only; nothing is built or consumed yet. You will need ${materials.map((entry) => `${entry.required} ${entry.name} (${entry.carried} carried)`).join(', ')} and ${formatDuration(definition.laborSeconds)} of labor at your lodging. ${definition.benefitSummary}`;
        if (atHome) action = homeAction(`home:${definition.id}:begin`, `Plan · ${name}`, 'home.infrastructure.begin', { improvementId: definition.id });
        else progress = `Return to ${homeName} to lay out the work. ${progress}`;
    } else if (completed) {
        status = 'complete';
        summary = `${name} is complete at your lodging in ${homeName}.`;
        progress = describeCompletedBenefit(definition, storageCapacity, state);
    } else if (active) {
        status = 'active';
        const projectProgress = getProjectProgress(state, effectiveProject.id);
        progress = `${formatPercent(projectProgress?.laborProgress)} of the hands-on work is finished.`;
        summary = `The materials are fitted and the ${name.toLowerCase()} is taking shape.`;
        action = homeAction(`home:${definition.id}:finish`, `Finish · ${name}`, 'activity.advanceToCompletion', {});
    } else if (allMaterials) {
        if (atHome) {
            status = 'ready';
            action = homeAction(`home:${definition.id}:start`, `Start work · ${formatDuration(definition.laborSeconds)}`, 'home.infrastructure.start', { projectId: effectiveProject.id });
            progress = `All materials are set aside. The remaining cost is ${formatDuration(definition.laborSeconds)} of your labor.`;
        } else {
            status = 'available';
            progress = `All materials are set aside. Return to ${homeName} to do the work.`;
        }
    } else if (firstMissing) {
        const canContribute = atHome && firstMissing.carried > 0;
        status = canContribute ? 'ready' : atHome ? 'blocked' : 'available';
        const amount = Math.min(firstMissing.missing, firstMissing.carried);
        progress = `Materials set aside for work at your lodging: ${materials.map((entry) => `${entry.contributed}/${entry.required} ${entry.name} (${entry.carried} carried)`).join(' · ')}. ${formatDuration(definition.laborSeconds)} of labor remains once the materials are ready. ${definition.benefitSummary}`;
        if (canContribute) {
            action = homeAction(`home:${definition.id}:contribute:${firstMissing.itemId}`, `Set aside ${amount} ${firstMissing.name}`, 'home.infrastructure.contribute', {
                projectId: effectiveProject.id,
                itemId: firstMissing.itemId,
                quantity: amount,
            });
        } else if (atHome) {
            blockers = [`Bring ${firstMissing.missing} more ${firstMissing.name} home.`];
        }
    }

    return opportunity({
        id: `home-infrastructure-${definition.id}`,
        category: definition.benefit.kind === 'container' ? 'preparation' : 'ambition',
        title: definition.name,
        summary,
        motivation: definition.motivation,
        progress: definition.tradeOperation?.classification === 'pilot' ? describeTradeOperation(definition.tradeOperation) + ' · ' + progress : progress,
        status,
        requirements: [
            requirement(`Return to ${homeName}`, atHome || active || completed),
            ...materials.map((material) => requirement(`Set aside ${material.required} ${material.name}`, completed || material.met)),
            requirement(`${formatDuration(definition.laborSeconds)} of hands-on work`, completed),
        ],
        blockers,
        action,
        regionLabel: getPlace(getHomePlaceId(state))?.region ?? null,
        groupKind: definition.benefit.kind === 'container' ? 'field-logistics' : 'home',
    });
}

function describeCompletedBenefit(definition, storageCapacity, state) {
    if (definition.benefit.kind === 'container') {
        const slots = getContainerCapacity(state.player.inventoryState, definition.benefit.containerId);
        return `Portable field storage: ${slots} slots. Goods kept there still count as carried transport load.`;
    }
    if (definition.benefit.storageSlots > 0) return `Furnishing storage capacity: ${storageCapacity} slots.`;
    if (definition.benefit.tags.includes('woodshop')) return 'Home workstation: woodshop ready.';
    if (definition.benefit.tags.includes('forge')) return 'Home workstation: forge ready.';
    if (definition.benefit.tags.includes('kitchen')) return 'Home workstation: kitchen ready.';
    if (definition.benefit.tags.includes('tannery')) return 'Home workstation: tannery ready.';
    if (definition.benefit.tags.includes('workshop') || definition.benefit.tags.includes('workbench')) return 'Home workstation: workshop ready.';
    return definition.benefitSummary;
}

function benefitName(definition) {
    return definition.benefit.furnitureName ?? definition.benefit.containerName ?? definition.name;
}

function createHomeGroup(entries, current) {
    const statuses = { active: 0, ready: 0, available: 0, blocked: 0, complete: 0 };
    for (const entry of entries) {
        if (Object.hasOwn(statuses, entry.status)) statuses[entry.status] += 1;
    }
    return Object.freeze({
        id: 'home-foothold',
        kind: 'home',
        label: 'Home & Foothold',
        current,
        entries: Object.freeze([...entries]),
        activeCount: statuses.active,
        readyCount: statuses.ready,
        availableCount: statuses.available,
        blockedCount: statuses.blocked,
        completeCount: statuses.complete,
    });
}

function opportunity({ id, category, title, summary, motivation, progress, status, requirements = [], blockers = [], action = null, regionLabel = null, groupKind = null }) {
    return Object.freeze({
        id, category, title, summary, motivation, progress, status,
        reason: 'Your lodging can be improved with materials you carry and time you choose to spend.',
        requirements: Object.freeze(requirements),
        blockers: Object.freeze(blockers),
        action,
        regionLabel,
        groupKind,
    });
}

function requirement(label, met) {
    return Object.freeze({ label, met: Boolean(met) });
}

function homeAction(id, label, intent, payload) {
    return Object.freeze({ id, label, intent, payload: Object.freeze({ ...(payload ?? {}) }) });
}

function carriedQuantity(state, itemId) {
    return (state.player?.inventoryState?.containers?.inventory?.items ?? [])
        .filter((item) => item.id === itemId || item.templateId === itemId)
        .reduce((total, item) => total + (Number(item.quantity) || 1), 0);
}

function homePlaceName(state) {
    const homePlaceId = getHomePlaceId(state);
    return getPlace(homePlaceId)?.name ?? state?.player?.identity?.startingCity ?? 'your lodging';
}

function playerStatus(status) {
    if (status === PROJECT_STATUSES.PLANNED) return 'planned';
    if (status === PROJECT_STATUSES.ACTIVE) return 'underway';
    if (status === PROJECT_STATUSES.COMPLETED) return 'complete';
    return status;
}

function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    if (total >= 3600) {
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    if (total >= 60) return `${Math.ceil(total / 60)}m`;
    return `${total}s`;
}

function formatPercent(value) {
    return `${Math.round(Math.max(0, Math.min(1, Number(value) || 0)) * 100)}%`;
}

function failure(code, text) {
    return actionFailure({ action: 'home.infrastructure', code, outcome: 'blocked', display: { text } });
}

function emptyHomeModel() {
    return Object.freeze({
        version: HOME_INFRASTRUCTURE_VERSION,
        available: false,
        entries: Object.freeze([]),
        actions: Object.freeze([]),
    });
}

export function describeHomeInfrastructure(state) {
    const model = createHomeInfrastructureModel(state);
    if (!model.available) return 'You do not yet have a settled foothold to improve.';
    const lines = [`Home & Foothold — ${model.homePlaceName}`, `Furnishing storage: ${model.storageCapacity} slots`];
    for (const entry of model.entries) lines.push(`${entry.title}: ${entry.summary} ${entry.progress}`);
    return lines.join('\n');
}

export function listHomeInfrastructureChoices() {
    return listHomeInfrastructureDefinitions();
}
