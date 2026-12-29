import { withLegacyStorage } from './helpers/workshopFixtures.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { createCommandRouter } from '../js/text/commandRouter.js';
import { createInitialState } from '../js/text/gameState.js';
import {
    addItemToContainer,
    canStoreItemInContainer,
    describeContainerContents,
    describeInventoryContainers,
    getContainerCapacity,
    isContainerAccessible,
    setHomeAccess,
    transferItemBetweenContainers,
} from '../js/text/systems/inventoryEngine.js';
import { validateGameState } from '../js/text/systems/validation.js';


test('player starts with structured inventory containers', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;

    assert.ok(inventoryState.containers.inventory);
    assert.ok(inventoryState.containers.homeSafe);
    assert.ok(inventoryState.containers.storage);
    assert.ok(inventoryState.containers.wardrobe1);
    assert.equal(state.player.inventory, inventoryState.containers.inventory.items);
    assert.deepEqual(validateGameState(state), []);
});

test('home storage accessibility follows context', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;

    assert.equal(isContainerAccessible(inventoryState, 'storage'), false);
    assert.equal(isContainerAccessible(inventoryState, 'homeSafe'), false);
    setHomeAccess(state, true);
    assert.equal(inventoryState.home.isAtHome, true);
    assert.equal(isContainerAccessible(inventoryState, 'storage'), true);
    assert.equal(isContainerAccessible(inventoryState, 'homeSafe'), true);
});

test('furniture controls storage capacity', () => {
    const state = withLegacyStorage(createInitialState());
    const capacity = getContainerCapacity(state.player.inventoryState, 'storage');

    assert.equal(capacity, 3);
});

test('portable containers and wardrobes follow unlock and item-kind rules', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;

    assert.equal(isContainerAccessible(inventoryState, 'fieldSatchel'), false);
    assert.equal(isContainerAccessible(inventoryState, 'wardrobe1'), true);
    assert.equal(canStoreItemInContainer(inventoryState, 'wardrobe1', { id: 'potion', name: 'Potion', kind: 'consumable' }).ok, false);
    assert.equal(canStoreItemInContainer(inventoryState, 'wardrobe1', { id: 'bronze-sword', name: 'Bronze Sword', kind: 'equipment' }).ok, true);
});

test('addItemToContainer respects access and capacity rules', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;

    assert.equal(addItemToContainer(inventoryState, 'homeSafe', { id: 'potion', name: 'Potion', kind: 'consumable' }).ok, false);
    setHomeAccess(state, true);
    assert.equal(addItemToContainer(inventoryState, 'homeSafe', { id: 'potion', name: 'Potion', kind: 'consumable' }).ok, true);
    assert.match(describeContainerContents(state, 'homeSafe'), /Potion/);
});

test('transferItemBetweenContainers enforces home storage access', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;
    addItemToContainer(inventoryState, 'inventory', { id: 'potion', name: 'Potion', kind: 'consumable' });

    assert.match(transferItemBetweenContainers(state, 'Potion', 'inventory', 'homeSafe'), /Home Safe is not accessible/);
    assert.equal(inventoryState.containers.inventory.items.length, 1);

    setHomeAccess(state, true);
    assert.match(transferItemBetweenContainers(state, 'Potion', 'inventory', 'homeSafe'), /Transferred Potion/);
    assert.equal(inventoryState.containers.inventory.items.length, 0);
    assert.equal(inventoryState.containers.homeSafe.items.length, 1);
});

test('transferItemBetweenContainers supports equipment transfer to wardrobe anywhere', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;
    addItemToContainer(inventoryState, 'inventory', { id: 'bronze-sword', name: 'Bronze Sword', kind: 'equipment' });

    assert.match(transferItemBetweenContainers(state, 'Bronze Sword', 'inventory', 'wardrobe1'), /Transferred Bronze Sword/);
    assert.equal(inventoryState.containers.inventory.items.length, 0);
    assert.equal(inventoryState.containers.wardrobe1.items.length, 1);
});

test('transferItemBetweenContainers rejects consumable transfer to wardrobe', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;
    addItemToContainer(inventoryState, 'inventory', { id: 'potion', name: 'Potion', kind: 'consumable' });

    assert.match(transferItemBetweenContainers(state, 'Potion', 'inventory', 'wardrobe1'), /cannot store consumable/);
    assert.equal(inventoryState.containers.inventory.items.length, 1);
    assert.equal(inventoryState.containers.wardrobe1.items.length, 0);
});

test('router exposes container transfer command', () => {
    const state = withLegacyStorage(createInitialState());
    const inventoryState = state.player.inventoryState;
    addItemToContainer(inventoryState, 'inventory', { id: 'bronze-sword', name: 'Bronze Sword', kind: 'equipment' });
    const router = createCommandRouter(state, {
        saveGame: () => true,
        clearSave: () => {},
        reload: () => {},
    });

    assert.match(router('transfer Bronze Sword from inventory to wardrobe1'), /Transferred Bronze Sword/);
    assert.match(router('container wardrobe1'), /Bronze Sword/);
});

test('router home command exposes canonical storage wording', () => {
    const state = withLegacyStorage(createInitialState());
    const router = createCommandRouter(state, {
        saveGame: () => true,
        clearSave: () => {},
        reload: () => {},
    });

    assert.match(router('containers'), /Inventory Containers/);
    assert.match(router('container storage'), /Furnishing Storage/);
    assert.match(router('home enter'), /Home-storage context: entered/);
    assert.match(router('containers'), /Home Safe.*accessible/s);
    assert.doesNotMatch(router('containers'), /mogHouse/);
});


import { createInventoryState, discardCarriedByproduct } from '../js/text/systems/inventoryEngine.js';

test('explicit fish byproduct disposal rejects invalid quantities and unrelated items', () => {
    const inventoryState = createInventoryState();
    const state = { player: { inventoryState } };
    const item = { id: 'item-starfen-fish-trimmings', name: 'Fish Trimmings', kind: 'material', stackable: true, quantity: 3 };
    assert.equal(addItemToContainer(inventoryState, 'inventory', item).ok, true);
    for (const amount of [0, -1, 1.5, '1', 4]) assert.equal(discardCarriedByproduct(state, item.id, amount).ok, false);
    assert.equal(discardCarriedByproduct(state, 'item-starfen-cleaned-silverfin', 1).ok, false);
    state.travel = { active: true };
    assert.equal(discardCarriedByproduct(state, item.id, 1).ok, false);
    state.travel.active = false;
    state.activeBattle = { phase: 'active' };
    assert.equal(discardCarriedByproduct(state, item.id, 1).ok, false);
    state.activeBattle = null;
    assert.equal(discardCarriedByproduct(state, item.id, 2).remaining, 1);
    assert.equal(discardCarriedByproduct(state, item.id, 1).ok, true);
    assert.equal(discardCarriedByproduct(state, item.id, 1).ok, false);
});
