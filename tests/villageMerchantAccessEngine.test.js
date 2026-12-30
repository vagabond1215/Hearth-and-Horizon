import test from 'node:test';
import assert from 'node:assert/strict';

import { createIsolatedTestState } from './helpers/createTestState.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { getShopCatalogForPoi } from '../js/text/data/shopCatalogs.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getPoiKnowledge, setCurrentLocalAnchor } from '../js/text/systems/localKnowledgeEngine.js';
import { evaluateVillageMerchantAccess, usesVillageMerchantAccess } from '../js/text/systems/villageMerchantAccessEngine.js';
import { buyFromCurrentShopAction, sellToCurrentShopAction, findCurrentShopPoi } from '../js/text/systems/shopEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { performPoiAction } from '../js/text/systems/poiEngine.js';
import { startTimedTask } from '../js/text/systems/timedTaskEngine.js';
import { listSemanticEvents } from '../js/text/systems/semanticEventEngine.js';
import { getNavigationMode } from '../js/text/systems/localityEngine.js';

const villages = [
    { placeId: 'merewatch-landing', poiId: 'poi-great-mere-fishery-exchange', npcId: 'npc-great-mere-essel-wren',
        name: 'Essel Wren', opens: 5, closes: 15, item: 'Lake Cress', itemId: 'item-great-mere-lake-cress', buy: 11, sell: 5 },
    { placeId: 'tideglass-landing', poiId: 'poi-tideglass-exchange', npcId: 'npc-tideglass-lessa-venn',
        name: 'Lessa Venn', opens: 6, closes: 16, item: 'Flask of Water', itemId: 'flask-of-water', buy: 8, sell: 4 },
];

function atMerchant(v, hour = 8) {
    const state = createIsolatedTestState({ startWorldTimeSeconds: hour * 3600 });
    assert.equal(setPositionAndDiscover(state, v.placeId, getPointOfInterest(v.poiId).coordinate).ok, true);
    state.player.wallet.coin = 100;
    // Explicit proposed-mode access fixture; does not activate settlement mode.
    state.activePoiId = v.poiId;
    setCurrentLocalAnchor(state, { type: 'poi', id: v.poiId, placeId: v.placeId });
    return state;
}

function check(state, query, expected) {
    const before = structuredClone(state);
    const result = evaluateVillageMerchantAccess(state, query);
    assert.equal(result.code, expected);
    assert.equal(result.ok, expected === 'shop.merchant-accessible');
    assert.deepEqual(state, before, 'merchant access must be read-only');
    return result;
}

test('V1b.2: present merchants are accessible on first approach without route mastery', () => {
    for (const v of villages) {
        const state = atMerchant(v);
        const poi = getPointOfInterest(v.poiId);
        assert.equal(poi.type, 'vendor');
        assert.equal(getPoiKnowledge(state, v.poiId), null);
        for (const query of ['', v.name, v.poiId]) {
            assert.equal(check(state, query, 'shop.merchant-accessible').poi, poi);
        }
        assert.equal(getPoiKnowledge(state, v.poiId), null);
        assert.equal(getShopCatalogForPoi(v.poiId).items.find(item => item.id === v.itemId).priceCoin, v.buy);
        assert.deepEqual(state.position, { placeId: v.placeId, x: 3, y: 2 });
    }
});

test('V1b.2: remembered anchor, unrelated merchant, wrong venue and stale position are not access', () => {
    for (const v of villages) {
        const state = atMerchant(v);
        const other = villages.find(candidate => candidate !== v);
        check(state, other.poiId, 'shop.not-found');
        state.activePoiId = null;
        check(state, v.poiId, 'shop.merchant-not-reached');
        state.activePoiId = other.poiId;
        check(state, '', 'shop.merchant-not-reached');
        state.activePoiId = v.poiId;
        state.position.y = 3;
        check(state, v.name, 'shop.merchant-not-reached');
        state.position.y = 2;
        state.position.placeId = other.placeId;
        check(state, '', 'shop.merchant-not-reached');
    }
});

test('V1b.2: schedule boundaries and absent or relocated representatives block access', () => {
    for (const v of villages) {
        for (const [hour, code] of [[v.opens - 1, 'shop.merchant-closed'], [v.opens, 'shop.merchant-accessible'],
            [v.closes - 1, 'shop.merchant-accessible'], [v.closes, 'shop.merchant-closed']]) {
            check(atMerchant(v, hour), '', code);
        }
        const state = atMerchant(v);
        state.npcs.find(npc => npc.id === v.npcId).identity.locationId = 'mistmere-reedport';
        check(state, v.poiId, 'shop.merchant-absent');
        state.npcs = state.npcs.filter(npc => npc.id !== v.npcId);
        check(state, v.poiId, 'shop.merchant-absent');
    }
});

test('V1b.2: combat, active travel, hands-on work and invalid time block trade', () => {
    for (const v of villages) {
        const state = atMerchant(v);
        state.activeBattle = { phase: 'active' };
        check(state, '', 'shop.in-combat');
        state.activeBattle = null;
        state.travel = { active: true };
        check(state, '', 'shop.travel-active');
        state.travel = null;
        assert.equal(startTimedTask(state, { kind: 'project.labor', channel: 'work:character', durationSeconds: 120, label: 'Work' }).ok, true);
        check(state, '', 'shop.work-active');
        const noTime = atMerchant(v);
        delete noTime.worldTime;
        check(noTime, '', 'shop.merchant-time-unavailable');
    }
});

test('V1b.2: policy activation remains limited and adopted trade uses canonical pricing and events', () => {
    for (const id of [...villages.map(v => v.placeId), 'mistmere-reedport', 'brasshaven-market-ring', 'great-mere-westshore', 'toString']) {
        assert.equal(usesVillageMerchantAccess(id), villages.some(v => v.placeId === id));
    }
    for (const v of villages) {
        const state = atMerchant(v);
        state.activePoiId = null;
        assert.equal(getNavigationMode(state), 'locality');
        assert.equal(findCurrentShopPoi(state), null);
        assert.equal(createSettlementServiceBoard(state).trade.currentShop, null);
        state.activePoiId = v.poiId;
        assert.equal(findCurrentShopPoi(state).id, v.poiId);
        assert.equal(createSettlementServiceBoard(state).trade.currentShop.poiId, v.poiId);
        assert.match(performPoiAction(state, 'shop', v.name), new RegExp(v.item));
        const purchased = buyFromCurrentShopAction(state, v.item, v.poiId);
        assert.equal(purchased.ok, true);
        assert.equal(purchased.data.coinSpent, v.buy);
        assert.equal(state.player.wallet.coin, 100 - v.buy);
        const sold = sellToCurrentShopAction(state, v.item, v.poiId);
        assert.equal(sold.ok, true);
        assert.equal(sold.data.coinEarned, v.sell);
        assert.equal(state.player.wallet.coin, 100 - v.buy + v.sell);
        assert.equal(listSemanticEvents(state, { type: 'shop.purchase' }).length, 1);
        assert.equal(listSemanticEvents(state, { type: 'shop.sale' }).length, 1);
    }
});

test('V1b.2: current-mode nonlocal purchase and sale leave wallet, inventory and events unchanged', () => {
    for (const v of villages) {
        const state = atMerchant(v);
        assert.equal(buyFromCurrentShopAction(state, v.item, v.poiId).ok, true);
        assert.equal(setPositionAndDiscover(state, v.placeId, { x: 0, y: 0 }).ok, true);
        const before = structuredClone(state);
        assert.equal(buyFromCurrentShopAction(state, v.item, v.poiId ).code, 'shop.merchant-not-reached');
        assert.equal(sellToCurrentShopAction(state, v.item, v.poiId ).code, 'shop.merchant-not-reached');
        assert.deepEqual(state, before);
    }
});
