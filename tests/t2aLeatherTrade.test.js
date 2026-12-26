import { createArtisanState } from './helpers/workshopFixtures.js';
import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { getCanonicalResourceItem } from '../js/text/data/resourceItemRegistry.js';
import { getShopCatalogForPoi } from '../js/text/data/shopCatalogs.js';
import { getProductionTradeOperation, getPoiFacility, facilityMatchesOperation } from '../js/text/data/tradeWorkshopCatalog.js';
import { buyFromCurrentShopAction } from '../js/text/systems/shopEngine.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { visitLocalityPoi, enterLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { acceptCommitment, resolveCommitment } from '../js/text/systems/commitmentEngine.js';
import { createForesterHideTradeLead, createCommitmentOpportunity } from '../js/text/systems/playerContinuityEngine.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { startProductionWork } from '../js/text/systems/productionEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { getWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';

const seller = 'poi-sandoria-s-corua', tannery = 'poi-sandoria-s-faulpie';
const id = 'commitment-thornwall-forester-gloves', hide = 'item-elderwood-barkboar-hide';
const recipes = ['craft-elderwood-hide-binding', 'process-elderwood-tanned-hide', 'craft-elderwood-forester-gloves'];
test('T2a paid hide supply, commerce provenance, real entry and ordinary work preserve reward and practice', () => {
    const state = createArtisanState({ nationId: 'thornwall' });
    assert.equal(acceptCommitment(state, id).ok, true);
    assert.equal(getShopCatalogForPoi(seller).items.find(x => x.id === hide).priceCoin, 20);
    assert.equal(buyFromCurrentShopAction(state, hide, seller).ok, false);
    referencePoi(state, seller, { learnedName: true }); // known merchant fixture, still requires approach
    assert.equal(exploreTowardFixture(state, { targetPoiId: seller }).ok, true);
    state.player.wallet.coin = 19;
    // Reaching the stall is not the same as engaging the merchant. Low funds
    // must not hide the approach action, since selling surplus goods is lawful.
    assert.equal(state.activePoiId, null);
    assert.equal(createForesterHideTradeLead(state).action.intent, 'locality.poi.visit');
    assert.equal(createForesterHideTradeLead(state).action.payload.poiId, seller);
    assert.equal(visitLocalityPoi(state, seller).ok, true);
    state.player.wallet.coin = 19; // affordability fixture, not natural reachability evidence
    assert.equal(buyFromCurrentShopAction(state, hide, seller).code, 'shop.insufficient-funds');
    assert.equal(state.player.wallet.coin, 19);
    assert.equal(createForesterHideTradeLead(state).status, 'blocked');
    state.player.wallet.coin = 40;
    for (let i = 0; i < 2; i++) {
        assert.equal(createForesterHideTradeLead(state).action.intent, 'shop.buy');
        assert.equal(buyFromCurrentShopAction(state, hide, seller).ok, true);
    }
    assert.equal(state.player.wallet.coin, 0);
    assert.equal(createForesterHideTradeLead(state), null);
    const purchased = state.player.inventory.find(x => x.id === hide);
    assert.equal(purchased.quantity, 2);
    assert.equal(purchased.provenance[0].type, 'commerce');
    assert.equal(purchased.provenance[0].sourceId, seller);
    assert.equal(purchased.provenance[0].data.priceCoin, 20);
    for (const itemId of ['item-elderwood-amber-resin', 'item-elderwood-duskcap']) assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', getCanonicalResourceItem(itemId)).ok, true);
    assert.equal(startProductionWork(state, recipes[0], { stationTags: ['tannery'] }).ok, false);
    assert.equal(leaveLocalityPoi(state).ok, true);
    assert.equal(exploreTowardFixture(state, { targetPoiId: tannery }).ok, true);
    assert.equal(enterLocalityPoi(state, tannery).ok, true);
    for (const recipe of recipes) {
        assert.equal(createCommitmentOpportunity(state,id).action.payload.view, 'craft');
        assert.equal(startProductionWork(state, recipe).ok, true);
        assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    }
    const gloves = state.player.inventory.find(x => x.id === 'item-elderwood-forester-gloves');
    const ancestry = JSON.stringify(gloves.provenance);
    assert.match(ancestry, /commerce/);
    assert.match(ancestry, new RegExp(seller));
    assert.equal(getWorkProficiency(state.player,'crafting'), 8);
    assert.equal(resolveCommitment(state,id).ok, true);
    assert.equal(state.player.wallet.coin, 68);
    assert.equal(resolveCommitment(state,id).ok, true);
    assert.equal(state.player.wallet.coin, 68);
});
test('T2a installed tanning capability does not imply stitching; regional grades do not bypass specialty', () => {
    const riverworks = getPoiFacility('poi-headwater-riverworks-yard');
    assert.equal(facilityMatchesOperation(riverworks, getProductionTradeOperation(recipes[1])), true);
    assert.equal(facilityMatchesOperation(riverworks, getProductionTradeOperation(recipes[2])), false);
    assert.equal(facilityMatchesOperation(getPoiFacility(tannery), getProductionTradeOperation(recipes[2])), true);
    assert.equal(getProductionTradeOperation('craft-elderwood-waywarden-mantle').focusId, 'weatherproof-gear');
});
