import test from 'node:test';
import assert from 'node:assert/strict';
import { getCommodityTradeQuote } from '../js/text/data/commodityTradeCatalog.js';
import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';
import { listShopCatalogs } from '../js/text/data/shopCatalogs.js';
import { canSellItem, calculateSellValue } from '../js/text/systems/itemBehaviorEngine.js';

const expected = [
    ['item-redstone-tin-ore', 12, 16],
    ['item-redstone-lead-ore', 10, 13],
    ['item-redstone-calamine-ore', 12, 15],
    ['item-material-tin-ingot', 32, 40],
    ['item-material-lead-ingot', 27, 34],
    ['item-material-bronze-ingot', 46, 58],
    ['item-material-brass-ingot', 49, 62],
    ['item-material-pewter-ingot', 48, 64],
    ['item-material-solder-bar', 33, 43],
    ['item-material-bronze-sheet', 54, 68],
    ['item-material-brass-sheet', 58, 73],
    ['item-material-charcoal', 17, 22],
];

test('reviewed alloy ores, stock and fuel have authoritative independent merchant quotes', () => {
    for (const [id, npcPurchaseCoin, npcSaleCoin] of expected) {
        const item = getCanonicalItem(id);
        assert.ok(item, id);
        assert.deepEqual(getCommodityTradeQuote(id), { npcPurchaseCoin, npcSaleCoin });
        assert.equal(item.valueCoin, npcSaleCoin, id);
        assert.equal(canSellItem(item).sellValueCoin, npcPurchaseCoin, id);
        assert.equal(calculateSellValue({ ...item, valueCoin: 1 }), npcPurchaseCoin, 'quote independent of stored value');
        assert.ok(npcPurchaseCoin > 0 && npcPurchaseCoin < npcSaleCoin, id);
        for (const catalog of listShopCatalogs()) {
            const offer = catalog.items.find(entry => entry.id === id);
            if (offer) assert.equal(offer.priceCoin, npcSaleCoin, id);
        }
    }
    assert.equal(getCommodityTradeQuote('bronze-sword'), null, 'starter equipment remains separately scoped');
});

test('existing alloy batch proceeds reflect actual quantities and positive value added, not per-unit rank multipliers', () => {
    const batches = [
        ['process-material-tin-ingot', 24, 32, 32, 40],
        ['process-material-lead-ingot', 20, 27, 26, 34],
        ['process-material-bronze-ingot', 76, 92, 96, 116],
        ['process-material-brass-ingot', 73, 98, 93, 124],
        ['process-material-pewter-ingot', 91, 96, 114, 128],
        ['process-material-solder-bar', 59, 66, 74, 86],
        ['process-material-bronze-sheet', 46, 54, 58, 68],
        ['process-material-brass-sheet', 49, 58, 62, 73],
    ];
    const total = (entries, key) => entries.reduce((sum, entry) => {
        const quote = getCommodityTradeQuote(entry.itemId);
        assert.ok(quote, entry.itemId);
        return sum + quote[key] * entry.quantity;
    }, 0);
    for (const [id, inputBid, outputBid, inputAsk, outputAsk] of batches) {
        const definition = getProductionDefinition(id);
        assert.ok(definition, id);
        assert.equal(total(definition.inputs, 'npcPurchaseCoin'), inputBid, id);
        assert.equal(total(definition.outputs, 'npcPurchaseCoin'), outputBid, id);
        assert.equal(total(definition.inputs, 'npcSaleCoin'), inputAsk, id);
        assert.equal(total(definition.outputs, 'npcSaleCoin'), outputAsk, id);
        assert.ok(outputBid > inputBid && outputAsk > inputAsk, id);
    }
});

test('shared charcoal price covers existing timber feedstock opportunity costs, with no new fuel stock', () => {
    const ids = ['process-material-charcoal', 'process-material-charcoal-slatewater-spruce', 'process-material-charcoal-starfen-willow', 'process-material-charcoal-coppergrass-thornwood', 'process-material-charcoal-ironspine-stonepine'];
    const quote = getCommodityTradeQuote('item-material-charcoal');
    for (const id of ids) {
        const definition = getProductionDefinition(id);
        assert.ok(definition, id);
        assert.deepEqual(definition.outputs, [{ itemId: 'item-material-charcoal', quantity: 2 }]);
        const input = definition.inputs[0];
        assert.equal(input.quantity, 2);
        const timber = getCanonicalItem(input.itemId);
        assert.ok(2 * quote.npcPurchaseCoin > 2 * calculateSellValue(timber), id);
        assert.ok(2 * quote.npcSaleCoin > 2 * timber.valueCoin, id);
    }
    assert.ok(listShopCatalogs().every(catalog => !catalog.items.some(item => item.id === 'item-material-charcoal')));
});
