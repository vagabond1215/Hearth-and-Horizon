import test from 'node:test';
import assert from 'node:assert/strict';

import {
    getCanonicalItem,
    getCanonicalItemAuthority,
    validateCanonicalItemRegistry,
} from '../js/text/data/canonicalItemRegistry.js';
import {
    getProductionOutputItem,
    validateProductionCatalog,
} from '../js/text/data/productionCatalog.js';
import { validateShopCatalogs } from '../js/text/data/shopCatalogs.js';

test('canonical item registry resolves resource production and equipment authorities without collisions', () => {
    assert.deepEqual(validateCanonicalItemRegistry(), []);
    assert.equal(getCanonicalItemAuthority('item-redstone-copper-ore'), 'resource');
    assert.equal(getCanonicalItemAuthority('item-redstone-copper-ingot'), 'production');
    assert.equal(getCanonicalItemAuthority('field-knife'), 'equipment');
    assert.equal(getCanonicalItem('field-knife')?.kind, 'equipment');
});

test('production output resolver can target existing canonical equipment without duplicate item definitions', () => {
    const fieldKnife = getProductionOutputItem('field-knife');
    assert.ok(fieldKnife);
    assert.equal(fieldKnife.id, 'field-knife');
    assert.equal(fieldKnife.kind, 'equipment');
    assert.ok(fieldKnife.tags.includes('cutting'));
    assert.deepEqual(validateProductionCatalog(), []);
});

test('shop identity validation keeps canonical stock definitions coherent', () => {
    assert.deepEqual(validateShopCatalogs(), []);
    const lampKit = getCanonicalItem('item-lower-deepvein-reflector-lamp-kit');
    assert.ok(lampKit);
    assert.equal(lampKit.kind, 'material');
    assert.ok(lampKit.tags.includes('tool'));
});

import { createSeedEnemies } from '../js/text/data/seedEntities.js';
import { getLootTable } from '../js/text/data/lootTables.js';
test('starter recovery items resolve canonically with provenance for every linked enemy', () => {
    const starter = new Set(['starterBeast','starterGoblin','starterOrc','starterWorm','starterMandragora','starterBat']);
    const enemies = createSeedEnemies().filter(e => starter.has(e.lootTableId));
    assert.equal(enemies.length, 9);
    for (const enemy of enemies) for (const drop of getLootTable(enemy.lootTableId).drops) {
        const item = getCanonicalItem(drop.id);
        assert.ok(item, drop.id);
        assert.equal(item.name, drop.name);
        assert.equal(item.valueCoin, drop.valueCoin);
        assert.equal(getCanonicalItemAuthority(drop.id), 'resource');
        const source = item.provenance.find(p => p.sourceId === enemy.id);
        assert.ok(source, enemy.id);
        assert.equal(source.placeId, enemy.identity.zoneId);
        assert.equal(source.type, enemy.identity.ecosystem === 'raider' ? 'carriedInventory' : 'body');
        assert.ok(item.sinks.some(s => s.type === 'trade'));
    }
});
