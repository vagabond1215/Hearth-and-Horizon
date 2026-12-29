import test from 'node:test';
import assert from 'node:assert/strict';
import { useKnownPoi, reachPoi } from './helpers/localKnowledgeTestSupport.js';

import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import {
    EQUIPMENT_CATALOG_VERSION,
    getEquipmentCatalogEntry,
    listEquipmentCatalogEntries,
} from '../js/text/data/equipmentCatalog.js';
import { listShopCatalogs } from '../js/text/data/shopCatalogs.js';
import { createNewGameState } from '../js/text/gameState.js';
import { canUseCapability, grantCapability } from '../js/text/systems/capabilityEngine.js';
import { harvestGatheringSource } from '../js/text/systems/ecologyEngine.js';
import { collectEquippedItemTags, resolveRequiredToolBindings } from '../js/text/systems/equipmentToolEngine.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { performLocalityPoiAction, enterLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { buyFromCurrentShop } from '../js/text/systems/shopEngine.js';

const ORIGINAL_UNRESTRICTED_IDS = [
    'field-knife',
    'prospector-pick',
    'woodsman-hatchet',
    'digging-spade',
    'reed-sickle',
    'marsh-rod',
    'iron-buckler',
    'road-cloak',
    'field-belt',
    'brass-ring',
    'traveler-boots',
    'leather-vest',
    'traveler-gloves',
    'leather-trousers',
];

test('equipment catalog v5 provides representative weapon armor accessory ranged and field-tool breadth', () => {
    const entries = listEquipmentCatalogEntries();
    assert.equal(EQUIPMENT_CATALOG_VERSION, 5);
    assert.ok(entries.length >= 24);
    assert.ok(entries.some((entry) => entry.family === 'weapon'));
    assert.ok(entries.some((entry) => entry.family === 'armor'));
    assert.ok(entries.some((entry) => entry.family === 'shield'));
    assert.ok(entries.some((entry) => entry.family === 'accessory'));
    assert.ok(entries.filter((entry) => entry.family === 'tool').length >= 6);
});

test('new original equipment avoids active-discipline eligibility gates by default', () => {
    for (const id of ORIGINAL_UNRESTRICTED_IDS) {
        const item = getEquipmentCatalogEntry(id);
        assert.ok(item, `missing ${id}`);
        assert.deepEqual(item.requirements.allowedJobs, [], `${id} unexpectedly has active-discipline gating`);
    }
});

test('field tool catalog covers current gathering and recovery tool tags', () => {
    const tags = new Set(listEquipmentCatalogEntries().flatMap((entry) => entry.tags ?? []));
    for (const tag of ['cutting', 'mining', 'woodcutting', 'digging', 'fishing']) assert.ok(tags.has(tag), `missing ${tag}`);
});

test('equipped Field Knife satisfies character-owned Field Dressing capability without discipline gating', () => {
    const state = createNewGameState({ mainJobId: 'elementalist' });
    addCatalogEquipment(state, 'field-knife');
    assert.match(equipItem(state, 'Field Knife'), /Equipped Field Knife/);
    grantCapability(state.player, 'practical-field-dressing');

    const result = canUseCapability(state.player, 'practical-field-dressing', { type: 'resourceRecovery' });

    assert.equal(result.ok, true);
    assert.ok(collectEquippedItemTags(state.player).includes('cutting'));
});

test('equipped Prospector Pick satisfies gathering source tool requirement automatically', () => {
    const state = createNewGameState();
    state.currentPlaceId = 'south-redstone-reach';
    state.location = 'South Redstone Reach';
    addCatalogEquipment(state, 'prospector-pick');
    assert.match(equipItem(state, 'Prospector Pick'), /Equipped Prospector Pick/);

    const result = harvestGatheringSource(state, 'source-south-redstone-copper-seam', {
        proficiencies: { mining: 0 },
    });

    assert.equal(result.ok, true);
    assert.equal(result.code, 'ecology.resource-harvested');
    assert.equal(result.data.item.id, 'item-redstone-copper-ore');
});

test('settlement shops stock original tools as real equipment purchases', () => {
    const state = createNewGameState();
    state.player.wallet.coin = 200;
    const focused = useKnownPoi(state, 'poi-sandoria-s-ashene', 'shop');
    assert.equal(focused.ok, true);

    const result = buyFromCurrentShop(state, 'Field Knife');
    const purchased = state.player.inventoryState.containers.inventory.items.find((item) => item.id === 'field-knife');

    assert.match(result, /Bought Field Knife/);
    assert.equal(purchased.kind, 'equipment');
    assert.ok(purchased.tags.includes('cutting'));
});

test('shop-facing catalog names and descriptions use original-world vocabulary', () => {
    const text = listShopCatalogs().map((catalog) => `${catalog.name} ${catalog.description} ${catalog.items.map((item) => item.name).join(' ')}`).join('\n');
    assert.doesNotMatch(text, /San d[’']Oria|Bastok|Windurst|Sarutabaruta/i);
    for (const id of ['field-knife', 'prospector-pick', 'woodsman-hatchet', 'digging-spade', 'reed-sickle', 'marsh-rod']) {
        assert.ok(listShopCatalogs().some((catalog) => catalog.items.some((item) => item.id === id)), `shop stock missing ${id}`);
    }
});

function addCatalogEquipment(state, id) {
    const item = getEquipmentCatalogEntry(id);
    assert.ok(item, `missing catalog item ${id}`);
    const result = addItemToContainer(state.player.inventoryState, 'inventory', { ...item, quantity: 1 });
    assert.equal(result.ok, true, result.reason);
}


test('shop purchases use canonical item kind and commerce provenance instead of tag-first reconstruction', () => {
    const state = createNewGameState();
    state.currentPlaceId = 'lantern-sump-station';
    state.location = 'Lantern Sump Station';
    state.player.wallet.coin = 500;
    useKnownPoi(state, 'poi-lantern-sump-exchange', 'shop');

    const canonical = getCanonicalItem('item-lower-deepvein-reflector-lamp-kit');
    assert.ok(canonical);
    assert.equal(canonical.kind, 'material');
    assert.ok(canonical.tags.includes('tool'));

    const result = buyFromCurrentShop(state, 'Deepvein Reflector Lamp Kit');
    const purchased = state.player.inventoryState.containers.inventory.items
        .find((item) => item.id === 'item-lower-deepvein-reflector-lamp-kit');

    assert.match(result, /Bought Deepvein Reflector Lamp Kit/);
    assert.equal(purchased.kind, 'material');
    assert.deepEqual(purchased.tags, canonical.tags);
    assert.equal(purchased.provenance[0].type, 'commerce');
    assert.equal(purchased.provenance[0].sourceId, 'poi-lantern-sump-exchange');
    assert.equal(purchased.provenance[0].action, 'purchase');
});


test('portable preparation distinguishes a carried knife from generic cutting tools', () => {
    const state = createNewGameState();
    state.player.equipment = {};
    addCatalogEquipment(state, 'reed-sickle');
    assert.equal(resolveRequiredToolBindings(state.player, ['cutting']).ok, true);
    assert.equal(resolveRequiredToolBindings(state.player, ['knife']).ok, false);
    addCatalogEquipment(state, 'field-knife');
    const result = resolveRequiredToolBindings(state.player, ['knife']);
    assert.equal(result.ok, true);
    assert.equal(result.bindings[0].itemId, 'field-knife');
    assert.equal(result.bindings[0].sourceType, 'inventory');
});

import { hasFoodPreparationSurface, hasWorkstationTags } from '../js/text/systems/workstationEngine.js';

test('food preparation pilot requires actual entry to the authored culinary venue', () => {
    const state = createNewGameState();
    assert.equal(hasFoodPreparationSurface(state), false);
    state.currentPlaceId = 'mistmere-canal-ward';
    state.location = 'Mistmere Canal Ward';
    const poi = reachPoi(state, 'poi-waters-chomo-jinjahl');
    assert.equal(hasFoodPreparationSurface(state), false);
    assert.equal(enterLocalityPoi(state, poi.id).ok, true);
    assert.equal(hasFoodPreparationSurface(state), true);
    assert.equal(hasWorkstationTags(state, ['food-preparation']).ok, true);
    assert.equal(leaveLocalityPoi(state).ok, true);
    assert.equal(hasFoodPreparationSurface(state), false);
    assert.equal(hasWorkstationTags(state, ['food-preparation']).ok, false);
});


test('outdoor food preparation is restricted to the authored Westshore land stop', () => {
    const state = createNewGameState();
    state.currentPlaceId = 'great-mere-westshore';
    state.position = { placeId: state.currentPlaceId, x: 0, y: 4 };
    assert.equal(hasWorkstationTags(state, ['food-preparation']).ok, true);
    assert.equal(hasWorkstationTags(state, ['kitchen']).ok, false);
    state.position.x = 1;
    assert.equal(hasWorkstationTags(state, ['food-preparation']).ok, false);
    state.position.x = 0;
    state.currentPlaceId = 'reedcrown-isle';
    assert.equal(hasWorkstationTags(state, ['food-preparation']).ok, false);
});
