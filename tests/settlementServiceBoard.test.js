import { recipeKey } from '../js/text/systems/recipeKnowledge.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { learnLocality, useKnownPoi } from './helpers/localKnowledgeTestSupport.js';

import { createNewGameState } from '../js/text/gameState.js';
import { performLocalityPoiAction } from '../js/text/systems/localityEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';

const ORIGIN_SERVICE_PROOFS = Object.freeze([
    {
        nationId: 'thornwall',
        workshopPoiId: 'poi-sandoria-s-faulpie',
        stationTag: 'tannery',
        processId: 'craft-elderwood-hide-binding',
    },
    {
        nationId: 'brasshaven',
        workshopPoiId: 'poi-bastok-markets-reinberta',
        stationTag: 'forge',
        processId: 'process-redstone-copper-ingot',
    },
    {
        nationId: 'mistmere',
        workshopPoiId: 'poi-waters-chomo-jinjahl',
        stationTag: 'kitchen',
        processId: 'cook-starfen-bluekelp-broth',
    },
]);

test('one settlement service board derives existing workshop and merchant breadth across all three origins', () => {
    for (const proof of ORIGIN_SERVICE_PROOFS) {
        const state = createNewGameState({ nationId: proof.nationId, name: `${proof.nationId} service audit` });
        let board = createSettlementServiceBoard(state);

        assert.equal(board.available, true, `${proof.nationId} should be a settlement locality`);
        assert.deepEqual(board.workshops, [], 'fresh arrival must not enumerate unknown workshops');
        assert.deepEqual(board.trade.localShops, [], 'fresh arrival must not enumerate unknown merchants');

        learnLocality(state);
        state.player.keyItems.push(recipeKey(proof.processId));
        board = createSettlementServiceBoard(state);
        const workshop = board.workshops.find((entry) => entry.poiId === proof.workshopPoiId);
        assert.ok(workshop, `${proof.nationId} should derive its authored workshop POI`);
        assert.ok(workshop.stationTags.includes(proof.stationTag));
        const outside = board.production.find(entry => entry.id === proof.processId);
        assert.ok(outside, `${proof.nationId} should derive production from that station type`);
        assert.equal(outside.workplaceCompatible, false, 'known workshop does not grant workplace access');
        assert.ok(board.trade.localShops.length > 0, `${proof.nationId} should derive its existing local merchants`);

        const moved = useKnownPoi(state, proof.workshopPoiId, 'talk');
        assert.equal(moved.ok, true, moved.message);
        board = createSettlementServiceBoard(state);
        assert.ok(board.currentStationTags.includes(proof.stationTag));
        const process = board.production.find((entry) => entry.id === proof.processId);
        assert.ok(process);
        assert.equal(process.workplaceCompatible, true);
        assert.equal(process.toolsCompatible, process.tools.every(tool => tool.available));
        assert.notEqual(process.status, 'needsWorkshop', `${proof.nationId} process should recognize the current authored workstation`);
    }
});

test('Nessa offers existing supplies and buys gathered resin using the canonical wallet', async () => {
    const { buyFromCurrentShopAction, sellToCurrentShopAction } = await import('../js/text/systems/shopEngine.js');
    const { createPlayerInformationModel } = await import('../js/text/systems/playerInformationEngine.js');
    const { claimOriginStarterKit } = await import('../js/text/systems/playerExperienceEngine.js');
    const { equipItem } = await import('../js/text/systems/equipmentEngine.js');
    const { startTravel } = await import('../js/text/systems/travelEngine.js');
    const { startGatheringWork } = await import('../js/text/systems/gatheringWorkEngine.js');
    const { advanceActiveActivityToCompletion } = await import('../js/text/systems/activityAdvanceEngine.js');
    const { renderGameScreen } = await import('../js/text/ui/domRenderer.js');
    const { createGameViewModel } = await import('../js/text/ui/gameViewModel.js');
    const { validateCurrentGameStateStructure } = await import('../js/text/systems/currentGameStateSchema.js');
    const state = createNewGameState({ nationId: 'thornwall' });
    state.player.wallet.coin = 23;
    const poiId = 'poi-sandoria-s-corua';
    assert.equal(createSettlementServiceBoard(state).trade.localShops.some(shop => shop.poiId === poiId), false);
    useKnownPoi(state, 'poi-sandoria-s-alaune', 'talk');
    assert.equal(claimOriginStarterKit(state).ok, true);
    assert.match(equipItem(state, 'field-knife'), /Equipped/);
    assert.equal(startTravel(state, 'west-elderwood').ok, true);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(startGatheringWork(state, 'source-west-elderwood-amber-resin-grove', { quantity: 1 }).ok, true);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(startTravel(state, 'thornwall-southgate').ok, true);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    const result = useKnownPoi(state, poiId, 'shop');
    assert.match(result.message, /Elderwood Field Supplies/);
    let board = createSettlementServiceBoard(state);
    assert.equal(board.trade.currentShop.poiId, poiId);
    assert.equal(board.walletCoin, 23);
    assert.equal(createPlayerInformationModel(state).preparation.coin, 23);
    const water = board.trade.buyOffers.find(entry => entry.itemId === 'flask-of-water');
    assert.equal(water.priceCoin, 8);
    assert.equal(water.affordable, true);
    assert.equal(board.trade.buyOffers.find(entry => entry.itemId === 'woodsman-hatchet').affordable, false);
    const failed = buyFromCurrentShopAction(state, 'woodsman-hatchet', poiId);
    assert.equal(failed.ok, false);
    assert.equal(state.player.wallet.coin, 23);
    const bought = buyFromCurrentShopAction(state, water.action.payload.itemQuery, water.action.payload.shopQuery);
    assert.equal(bought.ok, true);
    assert.equal(state.player.wallet.coin, 15);
    const carried = state.player.inventory.find(item => item.id === 'flask-of-water');
    assert.equal(carried.source.poiId, poiId);
    board = createSettlementServiceBoard(state);
    const offer = board.trade.sellOffers.find(entry => entry.name === 'Amber Resin');
    assert.ok(offer?.unitPriceCoin > 0);
    const sold = sellToCurrentShopAction(state, offer.action.payload.itemQuery, offer.action.payload.shopQuery);
    assert.equal(sold.ok, true);
    assert.equal(state.player.wallet.coin, 15 + offer.unitPriceCoin);
    assert.equal(state.player.inventory.some(item => item.name === 'Amber Resin'), false);
    assert.equal(createPlayerInformationModel(state).preparation.coin, state.player.wallet.coin);
    assert.equal(createSettlementServiceBoard(state).walletCoin, state.player.wallet.coin);
    const html = renderGameScreen(createGameViewModel(state), { activeView: 'character' });
    assert.ok(html.includes('Gear &amp; training · ' + state.player.wallet.coin + ' Coin'));
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});


test('Trade view explains a reached scheduled merchant’s closure without showing transaction buttons', async () => {
    const { reachPoi } = await import('./helpers/localKnowledgeTestSupport.js');
    const { createGameViewModel } = await import('../js/text/ui/gameViewModel.js');
    const { renderGameScreen } = await import('../js/text/ui/domRenderer.js');
    const state = createNewGameState({ nationId: 'brasshaven', startWorldTimeSeconds: 8 * 3600 });
    reachPoi(state, 'poi-bastok-markets-carmelide');
    const ui = { activeView: 'craft', viewSections: { craft: 'trade' } };
    const model = createGameViewModel(state, ui);
    const html = renderGameScreen(model, ui);
    assert.match(html, /returns 11:00/);
    assert.equal(model.settlementServices.trade.currentShop, null);
    assert.equal(model.settlementServices.trade.buyOffers.length, 0);
    assert.equal(model.settlementServices.trade.sellOffers.length, 0);
});
