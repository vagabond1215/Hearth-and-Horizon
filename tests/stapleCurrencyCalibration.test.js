import test from 'node:test';
import assert from 'node:assert/strict';
import { getCommodityTradeQuote } from '../js/text/data/commodityTradeCatalog.js';
import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';
import { listShopCatalogs } from '../js/text/data/shopCatalogs.js';
import { calculateSellValue, canSellItem } from '../js/text/systems/itemBehaviorEngine.js';
import { formatCurrencyAmount } from '../js/text/data/currencyCatalog.js';

const expected = [
    [
        "loaf-of-bread",
        6,
        10
    ],
    [
        "flask-of-water",
        4,
        8
    ],
    [
        "travel-ration",
        12,
        20
    ],
    [
        "item-elderwood-sweetroot",
        3,
        5
    ],
    [
        "item-crownfields-crown-rye",
        2,
        4
    ],
    [
        "item-crownfields-field-pea",
        3,
        5
    ],
    [
        "item-redstone-rock-salt",
        2,
        4
    ],
    [
        "item-slatewater-mountain-thyme",
        2,
        4
    ],
    [
        "item-crownfields-rye-flour",
        3,
        5
    ],
    [
        "item-crownfields-rye-loaf",
        7,
        10
    ],
    [
        "item-crownfields-pea-meal",
        4,
        6
    ],
    [
        "item-crownfields-herbed-pea-pottage",
        6,
        12
    ]
];

test('staple quotes agree with current merchant offers and canonical value when present', () => {
    for (const [id, npcPurchaseCoin, npcSaleCoin] of expected) {
        const item = getCanonicalItem(id);
        const offers = listShopCatalogs().flatMap(catalog => catalog.items.filter(offer => offer.id === id));
        assert.deepEqual(getCommodityTradeQuote(id), { npcPurchaseCoin, npcSaleCoin }, id);
        assert.ok(npcPurchaseCoin < npcSaleCoin, id);
        if (item) assert.equal(item.valueCoin, npcSaleCoin, id);
        else assert.ok(offers.length > 0, id);
        const sellable = item ?? { id, name: id, kind: 'consumable', valueCoin: 999 };
        assert.equal(canSellItem(sellable).sellValueCoin, npcPurchaseCoin, id);
        assert.equal(calculateSellValue({ ...sellable, valueCoin: 999 }), npcPurchaseCoin, id);
        for (const offer of offers) assert.equal(offer.priceCoin, npcSaleCoin, id);
    }
    assert.ok(listShopCatalogs().every(catalog => !catalog.items.some(item => ['item-crownfields-rye-flour', 'item-crownfields-rye-loaf', 'item-crownfields-pea-meal', 'item-crownfields-herbed-pea-pottage'].includes(item.id))));
    assert.equal(formatCurrencyAmount(10), '10 Coin');
    assert.equal(formatCurrencyAmount(11821), '1 Finger, 1,821 Coin');
});

test('existing staple transformations add gross value and do not create a retail-to-sale windfall', () => {
    const cases = [
        ['process-crownfields-rye-flour', 180, 4, 6, 8, 10],
        ['cook-crownfields-rye-loaf', 240, 8, 14, 14, 20],
        ['process-crownfields-pea-meal', 150, 6, 8, 10, 12],
        ['cook-crownfields-herbed-pea-pottage', 210, 8, 12, 14, 24],
    ];
    const total = (entries, key) => entries.reduce((sum, entry) => sum + getCommodityTradeQuote(entry.itemId)[key] * entry.quantity, 0);
    for (const [id, seconds, inputBid, outputBid, inputAsk, outputAsk] of cases) {
        const recipe = getProductionDefinition(id);
        assert.ok(recipe, id);
        assert.equal(recipe.durationSeconds, seconds, id);
        assert.equal(total(recipe.inputs, 'npcPurchaseCoin'), inputBid, id);
        assert.equal(total(recipe.outputs, 'npcPurchaseCoin'), outputBid, id);
        assert.equal(total(recipe.inputs, 'npcSaleCoin'), inputAsk, id);
        assert.equal(total(recipe.outputs, 'npcSaleCoin'), outputAsk, id);
        assert.ok(outputBid > inputBid && outputAsk > inputAsk && outputBid <= inputAsk, id);
    }
});
