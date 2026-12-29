import {
    canStackItems,
    addToStack,
    describeItem,
    normalizeItem,
} from '../data/itemSchema.js';
import {
    getContainerDefinition,
    INVENTORY_ACCESS_CONTEXTS,
    INVENTORY_CONTAINER_DEFINITIONS,
    listContainerDefinitions,
    listWardrobeContainerIds,
} from '../data/inventoryContainers.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';
import { describeActiveWorkToolBinding } from './workToolBindingEngine.js';
import {
    calculateFurnitureStorageCapacity,
    describeFurnitureStorage,
    STARTING_FURNITURE_IDS,
} from '../data/homeFurnishings.js';

export function createInventoryState(options = {}) {
    const home = {
        isAtHome: options.isAtHome ?? false,
        placedFurniture: options.placedFurniture ?? [...STARTING_FURNITURE_IDS],
    };

    return {
        containers: Object.fromEntries(listContainerDefinitions().map((definition) => [definition.id, {
            id: definition.id,
            unlocked: options.unlockedContainers?.includes(definition.id) ?? definition.unlockedByDefault,
            items: (options.containers?.[definition.id]?.items ?? []).map(normalizeItem),
        }])),
        home,
    };
}

export function getContainerCapacity(inventoryState, containerId) {
    const definition = getContainerDefinition(containerId);
    if (!definition) return 0;
    if (definition.capacityMode === 'furniture') {
        return calculateFurnitureStorageCapacity(inventoryState?.home?.placedFurniture ?? []);
    }
    return definition.baseCapacity;
}

export function unlockInventoryContainer(stateOrInventoryState, containerId) {
    const inventoryState = stateOrInventoryState?.player?.inventoryState ?? stateOrInventoryState?.inventoryState ?? stateOrInventoryState;
    const definition = getContainerDefinition(containerId);
    const container = inventoryState?.containers?.[containerId];
    if (!definition || !container) return { ok: false, reason: `Unknown container: ${containerId}` };
    if (container.unlocked) {
        return { ok: true, alreadyUnlocked: true, containerId, capacity: getContainerCapacity(inventoryState, containerId) };
    }
    container.unlocked = true;
    return { ok: true, alreadyUnlocked: false, containerId, capacity: getContainerCapacity(inventoryState, containerId) };
}

export function isContainerAccessible(inventoryState, containerId, context = {}) {
    const definition = getContainerDefinition(containerId);
    const container = inventoryState?.containers?.[containerId];
    if (!definition || !container?.unlocked) return false;

    const atHome = context.isAtHome ?? inventoryState?.home?.isAtHome ?? false;
    switch (definition.access) {
        case INVENTORY_ACCESS_CONTEXTS.ANYWHERE:
        case INVENTORY_ACCESS_CONTEXTS.EQUIPMENT_ANYWHERE:
            return true;
        case INVENTORY_ACCESS_CONTEXTS.HOME:
            return atHome;
        default:
            return false;
    }
}

export function canStoreItemInContainer(inventoryState, containerId, item, context = {}) {
    const normalizedItem = normalizeItem(item);
    const definition = getContainerDefinition(containerId);
    const container = inventoryState?.containers?.[containerId];
    if (!definition || !container) return { ok: false, reason: `Unknown container: ${containerId}` };
    if (!container.unlocked) return { ok: false, reason: `${definition.label} is locked.` };
    if (!isContainerAccessible(inventoryState, containerId, context)) return { ok: false, reason: `${definition.label} is not accessible from here.` };
    if (!definition.itemKinds.includes('all') && !definition.itemKinds.includes(normalizedItem.kind ?? 'misc')) {
        return { ok: false, reason: `${definition.label} cannot store ${normalizedItem.kind ?? 'misc'} items.` };
    }
    if (canStackIntoExistingItem(container, normalizedItem)) return { ok: true, stacks: true };
    if (container.items.length >= getContainerCapacity(inventoryState, containerId)) {
        return { ok: false, reason: `${definition.label} is full.` };
    }
    return { ok: true };
}

export function addItemToContainer(inventoryState, containerId, item, context = {}) {
    const normalizedItem = normalizeItem(item);
    const check = canStoreItemInContainer(inventoryState, containerId, normalizedItem, context);
    if (!check.ok) return check;

    const container = inventoryState.containers[containerId];
    const capacity = getContainerCapacity(inventoryState, containerId);
    const stackTarget = container.items.find((existingItem) => canStackWithProvenance(existingItem, normalizedItem));
    if (stackTarget) {
        const beforeQuantity = stackTarget.quantity;
        const result = addToStack(stackTarget, normalizedItem);
        if (result.remaining <= 0) return { ok: true, item: stackTarget, containerId, stacked: true };
        if (container.items.length >= capacity) {
            stackTarget.quantity = beforeQuantity;
            return { ok: false, reason: `${getContainerDefinition(containerId)?.label ?? containerId} is full.` };
        }
        container.items.push({ ...normalizedItem, quantity: result.remaining });
        return { ok: true, item: normalizedItem, containerId, stacked: true, splitStack: true };
    }

    container.items.push(normalizedItem);
    return { ok: true, item: normalizedItem, containerId };
}

export function findItemInContainer(inventoryState, containerId, itemQuery) {
    const container = inventoryState?.containers?.[containerId];
    if (!container) return { ok: false, reason: `Unknown container: ${containerId}` };
    const normalized = normalize(itemQuery);
    if (!normalized) return { ok: false, reason: 'No item specified.' };
    const index = container.items.findIndex((item) => normalize(item.id) === normalized || normalize(item.name).includes(normalized));
    if (index < 0) return { ok: false, reason: `No matching item in ${containerId}: ${itemQuery}` };
    return { ok: true, item: container.items[index], index, container };
}

export function removeItemQuantityFromContainer(inventoryState, containerId, itemQuery, quantity = 1) {
    const found = findItemInContainer(inventoryState, containerId, itemQuery);
    if (!found.ok) return found;

    const amount = Math.max(1, Number.parseInt(quantity, 10) || 1);
    const normalizedItem = normalizeItem(found.item);
    const available = Math.max(1, Number.parseInt(found.item.quantity, 10) || normalizedItem.quantity || 1);
    if (amount > available) {
        return { ok: false, reason: `Only ${available} ${normalizedItem.name} available in ${containerId}.`, item: found.item, available };
    }

    const removedItem = { ...normalizedItem, quantity: amount };
    if (amount >= available || !normalizedItem.stackable) {
        found.container.items.splice(found.index, 1);
    } else {
        found.item.quantity = available - amount;
    }

    return {
        ok: true,
        item: removedItem,
        quantity: amount,
        containerId,
        remaining: Math.max(0, available - amount),
    };
}

export function transferItemBetweenContainers(state, itemQuery, fromContainerId = 'inventory', toContainerId = 'inventory', context = {}) {
    if (state.activeBattle?.phase === 'active' && state.activeBattle.loadoutTransition) return 'Inventory transfers are blocked while a combat loadout transition is active.';
    const inventoryState = state.player?.inventoryState ?? state.inventoryState;
    if (!inventoryState) return 'No inventory container state found.';
    if (fromContainerId === toContainerId) return 'Source and destination containers must be different.';

    const fromDefinition = getContainerDefinition(fromContainerId);
    const toDefinition = getContainerDefinition(toContainerId);
    if (!fromDefinition) return `Unknown source container: ${fromContainerId}`;
    if (!toDefinition) return `Unknown destination container: ${toContainerId}`;
    if (!isContainerAccessible(inventoryState, fromContainerId, context)) return `${fromDefinition.label} is not accessible from here.`;

    const found = findItemInContainer(inventoryState, fromContainerId, itemQuery);
    if (!found.ok) return found.reason;
    const workLock = describeActiveWorkToolBinding(state, found.item.id, { sourceType: 'inventory', sourceId: fromContainerId });
    if (workLock) return workLock;

    const storeCheck = canStoreItemInContainer(inventoryState, toContainerId, found.item, context);
    if (!storeCheck.ok) return storeCheck.reason;

    const [item] = found.container.items.splice(found.index, 1);
    const addResult = addItemToContainer(inventoryState, toContainerId, item, context);
    if (!addResult.ok) {
        found.container.items.splice(found.index, 0, item);
        return addResult.reason;
    }

    return [
        `Transferred ${item.name ?? item.id}.`,
        `From: ${fromDefinition.label}`,
        `To: ${toDefinition.label}`,
    ].join('\n');
}

export function describeInventoryContainers(state, context = {}) {
    const inventoryState = state.player?.inventoryState ?? state.inventoryState;
    if (!inventoryState) return 'No inventory container state found.';
    return [
        'Inventory Containers:',
        ...listContainerDefinitions().map((definition) => describeContainerLine(inventoryState, definition.id, context)),
        '',
        describeFurnitureStorage(inventoryState.home?.placedFurniture ?? []),
    ].join('\n');
}

export function describeContainerContents(state, containerId = 'inventory', context = {}) {
    const inventoryState = state.player?.inventoryState ?? state.inventoryState;
    const definition = getContainerDefinition(containerId);
    const container = inventoryState?.containers?.[containerId];
    if (!definition || !container) return `Unknown container: ${containerId}`;

    const access = isContainerAccessible(inventoryState, containerId, context) ? 'accessible' : 'not accessible';
    const capacity = getContainerCapacity(inventoryState, containerId);
    return [
        `${definition.label} (${access}) ${container.items.length}/${capacity}`,
        definition.description,
        ...(container.items.length ? container.items.map((item, index) => `${index + 1}. ${describeItem(normalizeItem(item))}`) : ['- empty']),
    ].join('\n');
}

export function describeEquipmentAndWardrobes(state, context = {}) {
    const equipment = state.player?.equipment ?? {};
    const wardrobeLines = listWardrobeContainerIds().map((containerId) => describeContainerLine(state.player.inventoryState, containerId, context));
    return [
        'Equipment:',
        ...Object.entries(equipment).map(([slot, item]) => `- ${slot}: ${item?.name ?? item ?? 'empty'}`),
        '',
        'Wardrobes:',
        ...wardrobeLines,
    ].join('\n');
}

export function setHomeAccess(state, isAtHome) {
    const inventoryState = state.player?.inventoryState ?? state.inventoryState;
    if (!inventoryState) return { ok: false, message: 'No inventory container state found.' };
    const legacyAssets = inventoryState.home.placedFurniture.length || Object.values(inventoryState.containers)
        .some(container => getContainerDefinition(container.id)?.access === INVENTORY_ACCESS_CONTEXTS.HOME && container.items?.length);
    if (isAtHome && (!legacyAssets || state.currentPlaceId !== state.player?.progression?.unlockedHomePoints?.[0] || state.travel?.active))
        return { ok: false, message: 'No established storage is available here.' };
    inventoryState.home.isAtHome = Boolean(isAtHome);
    return { ok: true, message: `Home-storage context: ${inventoryState.home.isAtHome ? 'entered' : 'left'}.` };
}

function canStackIntoExistingItem(container, item) {
    return container.items.some((existingItem) => canStackWithProvenance(existingItem, item));
}

function canStackWithProvenance(existingItem, incomingItem) {
    return canStackItems(existingItem, incomingItem)
        && sameStructuredValue(existingItem?.provenance ?? [], incomingItem?.provenance ?? []);
}

function sameStructuredValue(left, right) {
    if (left === right) return true;
    if (Array.isArray(left) || Array.isArray(right)) {
        if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
        return left.every((value, index) => sameStructuredValue(value, right[index]));
    }
    if (left && right && typeof left === 'object' && typeof right === 'object') {
        const leftKeys = Object.keys(left).sort();
        const rightKeys = Object.keys(right).sort();
        if (leftKeys.length !== rightKeys.length || leftKeys.some((key, index) => key !== rightKeys[index])) return false;
        return leftKeys.every((key) => sameStructuredValue(left[key], right[key]));
    }
    return false;
}

function describeContainerLine(inventoryState, containerId, context = {}) {
    const definition = INVENTORY_CONTAINER_DEFINITIONS[containerId];
    const container = inventoryState?.containers?.[containerId];
    if (!definition || !container) return `- ${containerId}: missing`;
    const capacity = getContainerCapacity(inventoryState, containerId);
    const accessible = isContainerAccessible(inventoryState, containerId, context) ? 'accessible' : 'locked/inaccessible';
    return `- ${definition.label}: ${container.items.length}/${capacity}, ${accessible}, access=${describeAccessContext(definition.access)}`;
}

function describeAccessContext(access) {
    switch (access) {
        case INVENTORY_ACCESS_CONTEXTS.HOME:
            return 'home';
        case INVENTORY_ACCESS_CONTEXTS.EQUIPMENT_ANYWHERE:
            return 'equipment-anywhere';
        case INVENTORY_ACCESS_CONTEXTS.ANYWHERE:
            return 'anywhere';
        default:
            return 'restricted';
    }
}

function normalize(value) {
    return String(value ?? '').trim().toLowerCase().replace(/[’']/g, '').replace(/\s+/g, '-');
}

// Shared indexed removal authority. Validate every lot before changing any quantity.
export function applyInventoryRemovalPlan(inventoryState, removals = [], context = {}) {
    if (!inventoryState || !Array.isArray(removals)) return { ok: false, reason: 'Invalid inventory removal plan.', removed: [] };
    const totals = new Map();

    for (const removal of removals) {
        const containerId = String(removal?.containerId ?? '');
        const index = Number(removal?.index);
        const quantity = Number(removal?.quantity);
        if (!isContainerAccessible(inventoryState, containerId, context)) return { ok: false, reason: `Container ${containerId} is locked or inaccessible.`, removed: [] };
        const container = inventoryState.containers?.[containerId];
        if (!container?.unlocked || !Array.isArray(container.items)) return { ok: false, reason: `Container ${containerId} is unavailable.`, removed: [] };
        if (!Number.isInteger(index) || index < 0 || index >= container.items.length) return { ok: false, reason: `Removal index ${String(removal?.index)} is invalid for ${containerId}.`, removed: [] };
        if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, reason: 'Removal quantity must be a positive integer.', removed: [] };
        const key = `${containerId}:${index}`;
        totals.set(key, {
            containerId,
            index,
            quantity: (totals.get(key)?.quantity ?? 0) + quantity,
        });
    }

    const planned = [...totals.values()];
    for (const removal of planned) {
        const item = inventoryState.containers[removal.containerId].items[removal.index];
        if (removal.quantity > itemQuantity(item)) {
            return { ok: false, reason: `Removal plan exceeds available quantity in ${removal.containerId}.`, removed: [] };
        }
    }

    const removed = planned.map((removal) => {
        const item = inventoryState.containers[removal.containerId].items[removal.index];
        return { ...item, quantity: removal.quantity, containerId: removal.containerId };
    });

    const byContainer = new Map();
    for (const removal of planned) {
        if (!byContainer.has(removal.containerId)) byContainer.set(removal.containerId, []);
        byContainer.get(removal.containerId).push(removal);
    }

    for (const [containerId, containerRemovals] of byContainer) {
        const container = inventoryState.containers[containerId];
        for (const removal of containerRemovals.sort((left, right) => right.index - left.index)) {
            const item = container.items[removal.index];
            const available = itemQuantity(item);
            if (removal.quantity >= available || item.stackable === false) container.items.splice(removal.index, 1);
            else item.quantity = available - removal.quantity;
        }
    }

    return { ok: true, removed };
}

function itemQuantity(item) {
    return Math.max(1, Number.parseInt(item?.quantity, 10) || 1);
}

function matchesCanonicalInput(item, itemId) {
    return item.id === itemId || item.templateId === itemId;
}

export function getContainerItemQuantity(inventoryState, containerId, itemId) {
    return (inventoryState?.containers?.[containerId]?.items ?? [])
        .filter(item => matchesCanonicalInput(item, itemId))
        .reduce((total, item) => total + itemQuantity(item), 0);
}

// Stable container order; allocate across distinct lots and repeated requirements.
// No fuzzy name matching and no cross-container withdrawals.
export function planContainerInputs(inventoryState, containerId, inputs, context = {}) {
    if (!isContainerAccessible(inventoryState, containerId, context)) {
        return { ok: false, reason: 'Input container is locked or inaccessible.', missing: [], removals: [] };
    }
    const items = inventoryState.containers[containerId].items;
    const remaining = items.map(itemQuantity);
    const requested = new Map();
    for (const input of inputs) requested.set(input.itemId, (requested.get(input.itemId) ?? 0) + input.quantity);
    const missing = [], removals = [];
    for (const [itemId, quantity] of requested) {
        let needed = quantity;
        for (let index = 0; index < items.length && needed > 0; index++) {
            if (!matchesCanonicalInput(items[index], itemId) || remaining[index] <= 0) continue;
            const take = Math.min(needed, remaining[index]);
            removals.push({ containerId, index, quantity: take });
            remaining[index] -= take;
            needed -= take;
        }
        if (needed) missing.push({ itemId, required: quantity, available: quantity - needed });
    }
    return { ok: missing.length === 0, missing, removals: missing.length ? [] : removals };
}


// Narrow explicit disposal pilot. Never operate on pending outputs or other containers.
export function discardCarriedByproduct(state, itemId, quantity) {
    if (itemId !== 'item-starfen-fish-trimmings') return { ok: false, reason: 'This item is not eligible for disposal.' };
    if (!Number.isSafeInteger(quantity) || quantity < 1) return { ok: false, reason: 'Choose a positive whole quantity.' };
    if (state?.activeBattle?.phase === 'active' || state?.travel?.active) return { ok: false, reason: 'Cannot discard while fighting or travelling.' };
    if (getBlockingHandsOnTask(state)) return { ok: false, reason: 'Finish your current activity first.' };
    const inventory = state?.player?.inventoryState;
    if (!inventory) return { ok: false, reason: 'Inventory unavailable.' };
    return removeItemQuantityFromContainer(inventory, 'inventory', itemId, quantity);
}
