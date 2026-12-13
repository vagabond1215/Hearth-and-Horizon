import { listContainerDefinitions } from '../data/inventoryContainers.js';
import { applyInventoryRemovalPlan } from './inventoryEngine.js';

export const CARRIED_INVENTORY_ENGINE_VERSION = 2;

export function listCarriedContainerEntries(stateOrInventoryState) {
    const inventoryState = resolveInventoryState(stateOrInventoryState);
    if (!inventoryState) return [];

    return listContainerDefinitions()
        .filter((definition) => definition.countsAsCarriedCargo)
        .map((definition) => ({
            definition,
            container: inventoryState.containers?.[definition.id] ?? null,
        }))
        .filter((entry) => entry.container?.unlocked && Array.isArray(entry.container.items));
}

export function listCarriedItemEntries(stateOrInventoryState, predicate = null) {
    const matches = typeof predicate === 'function' ? predicate : () => true;
    const entries = [];

    for (const { definition, container } of listCarriedContainerEntries(stateOrInventoryState)) {
        for (let index = 0; index < container.items.length; index += 1) {
            const item = container.items[index];
            if (!matches(item, definition.id)) continue;
            entries.push({
                containerId: definition.id,
                container,
                index,
                item,
            });
        }
    }

    return entries;
}

export function getCarriedItemQuantity(stateOrInventoryState, predicate) {
    return listCarriedItemEntries(stateOrInventoryState, predicate)
        .reduce((sum, entry) => sum + itemQuantity(entry.item), 0);
}

export function applyCarriedItemRemovalPlan(stateOrInventoryState, removals = []) {
    const inventoryState = resolveInventoryState(stateOrInventoryState);
    if (!inventoryState) return { ok: false, reason: 'Inventory state is unavailable.', removed: [] };
    if (!Array.isArray(removals)) return { ok: false, reason: 'Removal plan must be an array.', removed: [] };

    const carriedIds = new Set(listContainerDefinitions()
        .filter((definition) => definition.countsAsCarriedCargo)
        .map((definition) => definition.id));
    for (const removal of removals) {
        const containerId = String(removal?.containerId ?? '');
        if (!carriedIds.has(containerId)) return { ok: false, reason: `Container ${containerId} is not carried cargo.`, removed: [] };
    }
    return applyInventoryRemovalPlan(inventoryState, removals);
}

function resolveInventoryState(stateOrInventoryState) {
    return stateOrInventoryState?.player?.inventoryState
        ?? stateOrInventoryState?.inventoryState
        ?? (stateOrInventoryState?.containers ? stateOrInventoryState : null);
}

function itemQuantity(item) {
    return Math.max(1, Number.parseInt(item?.quantity, 10) || 1);
}
