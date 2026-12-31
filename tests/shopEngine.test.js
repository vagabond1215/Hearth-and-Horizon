import test from 'node:test';
import assert from 'node:assert/strict';

import { createCommandRouter } from '../js/text/commandRouter.js';
import { createInitialState, createNewGameState } from '../js/text/gameState.js';
import { reachPoi, useKnownPoi } from './helpers/localKnowledgeTestSupport.js';
import { advanceWorldTime, SECONDS_PER_HOUR } from '../js/text/systems/worldTimeEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { getPoisForPlace } from '../js/text/data/pointsOfInterest.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { buyFromCurrentShop, sellToCurrentShop, buyFromCurrentShopAction, sellToCurrentShopAction, findCurrentShopPoi } from '../js/text/systems/shopEngine.js';

function moveToSellaThorn(state) {
    const vendor = getPoisForPlace('thornwall-southgate').find((poi) => poi.name === 'Sella Thorn');
    setPositionAndDiscover(state, 'thornwall-southgate', vendor.coordinate);
    return vendor;
}

test('buyFromCurrentShop spends coin and adds item to inventory', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 100;

    const result = buyFromCurrentShop(state, 'Bronze Sword');

    assert.match(result, /Bought Bronze Sword/);
    assert.equal(state.player.wallet.coin, 24);
    assert.equal(state.player.inventory.length, 1);
    assert.equal(state.player.inventory[0].id, 'bronze-sword');
    assert.equal(state.player.inventory[0].kind, 'equipment');
});

test('buyFromCurrentShop rejects insufficient coin', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;

    const result = buyFromCurrentShop(state, 'Bronze Sword');

    assert.match(result, /Not enough money/);
    assert.equal(state.player.inventory.length, 0);
});

test('buyFromCurrentShop rejects missing shop context', () => {
    const state = createInitialState();
    setPositionAndDiscover(state, 'thornwall-southgate', { levelId: 'main', coord: 'G-10' });
    state.player.wallet.coin = 1000;

    assert.match(buyFromCurrentShop(state, 'Bronze Sword'), /no matching shop/i);
});

test('buyFromCurrentShop respects inventory capacity', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10000;
    const inventory = state.player.inventoryState.containers.inventory.items;
    for (let index = 0; index < 30; index += 1) {
        inventory.push({ id: `filler-${index}`, name: `Filler ${index}`, kind: 'misc', quantity: 1 });
    }

    const result = buyFromCurrentShop(state, 'Bronze Sword');

    assert.match(result, /Inventory is full/);
    assert.equal(inventory.length, 30);
});

test('sellToCurrentShop rejects noSell item without mutating inventory or coin', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'royal-keepsake',
        name: 'Royal Keepsake',
        kind: 'misc',
        valueCoin: 100,
        flags: ['noSell'],
    });

    const result = sellToCurrentShop(state, 'Royal Keepsake');

    assert.match(result, /noSell/);
    assert.equal(state.player.wallet.coin, 10);
    assert.equal(state.player.inventory.length, 1);
});

test('sellToCurrentShop rejects key items', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'gate-pass',
        name: 'Gate Pass',
        kind: 'keyItem',
        valueCoin: 100,
    });

    const result = sellToCurrentShop(state, 'Gate Pass');

    assert.match(result, /key item/i);
    assert.equal(state.player.inventory.length, 1);
});

test('sellToCurrentShop rejects zero-value items unless explicitly allowed', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 5;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'weathered-note',
        name: 'Weathered Note',
        kind: 'misc',
        valueCoin: 0,
    });

    const result = sellToCurrentShop(state, 'Weathered Note');

    assert.match(result, /no vendor value/i);
    assert.equal(state.player.wallet.coin, 5);
    assert.equal(state.player.inventory.length, 1);
});

test('sellToCurrentShop removes one stack item by default and adds coin after removal', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'wild-rabbit-hide',
        name: 'Wild Rabbit Hide',
        kind: 'material',
        quantity: 3,
        valueCoin: 8,
    });

    const result = sellToCurrentShop(state, 'Wild Rabbit Hide');

    assert.match(result, /Sold Wild Rabbit Hide for 4 Coin/);
    assert.match(result, /Money now: 14 Coin/);
    assert.equal(state.player.inventory.length, 1);
    assert.equal(state.player.inventory[0].quantity, 2);
    assert.equal(state.player.wallet.coin, 14);
});

test('sellToCurrentShop does not misparse +1 item names as quantity', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'bronze-harness-plus-one',
        name: 'Bronze Harness +1',
        kind: 'equipment',
        valueCoin: 120,
    });

    const result = sellToCurrentShop(state, 'Bronze Harness +1');

    assert.match(result, /Sold Bronze Harness \+1 for 60 Coin/);
    assert.equal(state.player.wallet.coin, 70);
    assert.equal(state.player.inventory.length, 0);
});

test('sellToCurrentShop supports explicit x quantity syntax', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'wild-rabbit-hide',
        name: 'Wild Rabbit Hide',
        kind: 'material',
        quantity: 3,
        valueCoin: 8,
    });

    const result = sellToCurrentShop(state, 'Wild Rabbit Hide x2');

    assert.match(result, /Sold Wild Rabbit Hide x2 for 8 Coin/);
    assert.equal(state.player.wallet.coin, 18);
    assert.equal(state.player.inventory[0].quantity, 1);
});

test('sellToCurrentShop supports explicit qty quantity syntax', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'wild-rabbit-hide',
        name: 'Wild Rabbit Hide',
        kind: 'material',
        quantity: 3,
        valueCoin: 8,
    });

    const result = sellToCurrentShop(state, 'Wild Rabbit Hide qty 2');

    assert.match(result, /Sold Wild Rabbit Hide x2 for 8 Coin/);
    assert.equal(state.player.wallet.coin, 18);
    assert.equal(state.player.inventory[0].quantity, 1);
});

test('sellToCurrentShop treats bare trailing numbers as part of the item name', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'numbered-hide-5',
        name: 'Numbered Hide 5',
        kind: 'material',
        quantity: 1,
        valueCoin: 20,
    });

    const result = sellToCurrentShop(state, 'Numbered Hide 5');

    assert.match(result, /Sold Numbered Hide 5 for 10 Coin/);
    assert.equal(state.player.wallet.coin, 20);
    assert.equal(state.player.inventory.length, 0);
});

test('sellToCurrentShop does not add coin when quantity removal fails', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'wild-rabbit-hide',
        name: 'Wild Rabbit Hide',
        kind: 'material',
        quantity: 2,
        valueCoin: 8,
    });

    const result = sellToCurrentShop(state, 'Wild Rabbit Hide x5');

    assert.match(result, /Only 2 Wild Rabbit Hide available/);
    assert.equal(state.player.wallet.coin, 10);
    assert.equal(state.player.inventory.length, 1);
    assert.equal(state.player.inventory[0].quantity, 2);
});

test('sellToCurrentShop requires a current shop POI', () => {
    const state = createInitialState();
    state.player.wallet.coin = 10;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'wild-rabbit-hide',
        name: 'Wild Rabbit Hide',
        kind: 'material',
        quantity: 1,
        valueCoin: 8,
    });

    const result = sellToCurrentShop(state, 'Wild Rabbit Hide');

    assert.match(result, /no matching shop/i);
    assert.equal(state.player.wallet.coin, 10);
    assert.equal(state.player.inventory.length, 1);
});

test('router exposes buy and sell commands', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = 100;
    const router = createCommandRouter(state, {
        saveGame: () => true,
        clearSave: () => {},
        reload: () => {},
    });

    assert.match(router('shop Sella Thorn'), /Bronze Sword/);
    assert.match(router('buy Bronze Sword'), /Bought Bronze Sword/);
    assert.match(router('inventory'), /Bronze Sword/);
    assert.match(router('sell Bronze Sword'), /Sold Bronze Sword for 38 Coin/);
    assert.match(router('inventory'), /empty/);
});

test('a sale that would overflow the Coin wallet leaves the item and balance untouched', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = Number.MAX_SAFE_INTEGER;
    assert.ok(addItemToContainer(state.player.inventoryState, 'inventory', { id: 'overflow-test-hide', name: 'Overflow Test Hide', kind: 'material', valueCoin: 8, quantity: 1 }).ok);
    const before = JSON.stringify(state.player.inventoryState);
    assert.match(sellToCurrentShop(state, 'Overflow Test Hide'), /cannot be credited/);
    assert.equal(state.player.wallet.coin, Number.MAX_SAFE_INTEGER);
    assert.equal(JSON.stringify(state.player.inventoryState), before);
});

test('an invalid Coin balance cannot buy merchandise', () => {
    const state = createInitialState();
    moveToSellaThorn(state);
    state.player.wallet.coin = NaN;
    const before = JSON.stringify(state.player.inventoryState);
    assert.match(buyFromCurrentShop(state, 'Bronze Sword'), /Not enough money/);
    assert.equal(JSON.stringify(state.player.inventoryState), before);
    assert.ok(Number.isNaN(state.player.wallet.coin));
});


test('Market Ring transactions obey Mae’s opening hours and do not mutate stock or wallet while closed', () => {
    const state = createNewGameState({ nationId: 'brasshaven', startWorldTimeSeconds: 8 * SECONDS_PER_HOUR });
    const mae = 'poi-bastok-markets-carmelide';
    reachPoi(state, mae);
    state.player.wallet.coin = 80;
    addItemToContainer(state.player.inventoryState, 'inventory', {
        id: 'wild-rabbit-hide', name: 'Wild Rabbit Hide', kind: 'material', quantity: 1, valueCoin: 8,
    });
    const before = structuredClone(state.player.inventoryState);
    for (const result of [buyFromCurrentShopAction(state, 'flask-of-water', mae), sellToCurrentShopAction(state, 'wild-rabbit-hide', mae)]) {
        assert.equal(result.ok, false);
        assert.equal(result.code, 'shop.merchant-closed');
        assert.match(result.display.text, /returns 11:00/i);
    }
    assert.deepEqual(state.player.inventoryState, before);
    assert.equal(state.player.wallet.coin, 80);
    assert.equal(findCurrentShopPoi(state, mae), null);
    let board = createSettlementServiceBoard(state);
    assert.equal(board.trade.currentShop, null);
    assert.match(board.trade.localShops.find(entry => entry.poiId === mae).blocker, /returns 11:00/i);
    assert.equal(board.trade.buyOffers.length, 0);
    assert.equal(board.trade.sellOffers.length, 0);
    assert.equal(advanceWorldTime(state, 3 * SECONDS_PER_HOUR).ok, true);
    board = createSettlementServiceBoard(state);
    assert.equal(board.trade.currentShop.poiId, mae);
    assert.equal(buyFromCurrentShopAction(state, 'flask-of-water', mae).ok, true);
    assert.equal(state.player.wallet.coin, 72);
    assert.equal(sellToCurrentShopAction(state, 'wild-rabbit-hide', mae).ok, true);
    assert.equal(state.player.wallet.coin, 76);
});

test('Market Ring reached identity separates the guild and co-located merchants', () => {
    const state = createNewGameState({ nationId: 'brasshaven', startWorldTimeSeconds: 12 * SECONDS_PER_HOUR });
    const mae = 'poi-bastok-markets-carmelide';
    const tessa = 'poi-bastok-markets-ciqala';
    const guild = 'poi-bastok-markets-reinberta';
    state.player.wallet.coin = 80;
    useKnownPoi(state, guild, 'talk');
    assert.equal(findCurrentShopPoi(state), null);
    assert.equal(buyFromCurrentShopAction(state, 'flask-of-water', mae).ok, false);
    assert.equal(state.player.wallet.coin, 80);
    useKnownPoi(state, tessa, 'shop');
    assert.equal(findCurrentShopPoi(state).id, tessa);
    assert.equal(findCurrentShopPoi(state, 'poi-bastok-markets-brunhilde'), null);
    const board = createSettlementServiceBoard(state);
    assert.equal(board.trade.currentShop.poiId, tessa);
    assert.equal(board.trade.buyOffers.find(offer => offer.itemId === 'field-knife').priceCoin, 74);
    assert.equal(buyFromCurrentShopAction(state, 'field-knife', tessa).ok, true);
    assert.equal(state.player.wallet.coin, 6);
    assert.ok(state.player.inventory.some(item => item.id === 'field-knife'));
});
