import { getCommodityTradeQuote } from '../js/text/data/commodityTradeCatalog.js';
import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { listShopCatalogs } from '../js/text/data/shopCatalogs.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    calculateSellValue,
    canSellItem,
    describeItemBehavior,
    describeRangedAmmoBehavior,
} from '../js/text/systems/itemBehaviorEngine.js';

test('item behavior selling allows metadata-only trade restrictions by default', () => {
    const item = {
        id: 'auction-tagged-hide',
        name: 'Auction Tagged Hide',
        kind: 'material',
        valueCoin: 9,
        flags: ['noTrade', 'noDrop', 'noAuction'],
    };

    const result = canSellItem(item);
    const description = describeItemBehavior(item);

    assert.equal(result.ok, true);
    assert.equal(result.sellValueCoin, 4);
    assert.match(description, /metadata-only restrictions: noTrade, noDrop, noAuction/);
    assert.match(description, /not enforced for shop selling yet/);
});

test('item behavior sell value is conservative with minimum one coin for valued items', () => {
    assert.equal(calculateSellValue({ id: 'tiny-shell', name: 'Tiny Shell', kind: 'material', valueCoin: 1 }), 1);
    assert.equal(calculateSellValue({ id: 'wild-rabbit-hide', name: 'Wild Rabbit Hide', kind: 'material', valueCoin: 8 }), 4);
});

test('item behavior describes ranged and ammo metadata without combat wiring', () => {
    const description = describeRangedAmmoBehavior({
        id: 'training-arrow',
        name: 'Training Arrow',
        kind: 'equipment',
        equipmentSlot: 'ammo',
        flags: ['ammo'],
        tags: ['ammo'],
    });

    assert.match(description, /ammo flag/);
    assert.match(description, /ammo tag/);
    assert.match(description, /ammo slot/);
});

test('reviewed copper commodities have canonical retail anchors and explicit NPC purchase prices', () => {
    const expected = [
        ['item-redstone-copper-ore', 8, 10],
        ['item-redstone-copper-ingot', 22, 28],
        ['item-material-copper-wire', 16, 20],
        ['item-copper-scrap', 6, 8],
        ['item-copper-trail-clasp', 33, 42],
    ];
    for (const [id, npcPurchaseCoin, npcSaleCoin] of expected) {
        const item = getCanonicalItem(id);
        assert.ok(item, id);
        assert.deepEqual(getCommodityTradeQuote(id), { npcPurchaseCoin, npcSaleCoin });
        assert.equal(item.valueCoin, npcSaleCoin);
        assert.equal(canSellItem(item).sellValueCoin, npcPurchaseCoin);
        assert.equal(calculateSellValue({ ...item, valueCoin: 999 }), npcPurchaseCoin, 'current quote must not depend on acquisition value');
        assert.ok(npcPurchaseCoin < npcSaleCoin);
        for (const catalog of listShopCatalogs()) {
            const offer = catalog.items.find(entry => entry.id === id);
            if (offer) assert.equal(offer.priceCoin, npcSaleCoin);
        }
    }
    const ore = getCommodityTradeQuote('item-redstone-copper-ore');
    const ingot = getCommodityTradeQuote('item-redstone-copper-ingot');
    const wire = getCommodityTradeQuote('item-material-copper-wire');
    assert.ok(ingot.npcPurchaseCoin > 2 * ore.npcPurchaseCoin);
    assert.ok(2 * wire.npcPurchaseCoin > ingot.npcPurchaseCoin);
    assert.ok(2 * wire.npcSaleCoin > ingot.npcSaleCoin);
    assert.equal(getCommodityTradeQuote('wild-rabbit-hide'), null);
    assert.equal(canSellItem({ ...getCanonicalItem('item-material-copper-wire'), flags: ['noSell'] }).ok, false);
});
