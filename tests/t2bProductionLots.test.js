import { createArtisanState } from './helpers/workshopFixtures.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { getProductionTradeOperation, getPoiFacility, facilityMatchesOperation } from '../js/text/data/tradeWorkshopCatalog.js';
import { addItemToContainer, applyInventoryRemovalPlan, getContainerItemQuantity, planContainerInputs } from '../js/text/systems/inventoryEngine.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { exploreLocality, enterLocalityPoi } from '../js/text/systems/localityEngine.js';
import { startProductionWork, checkProductionRequirements } from '../js/text/systems/productionEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { gainWorkProficiency, getWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { createAccountWithPassword, saveGame, loadActiveCharacter } from '../js/text/save.js';

const tannery = 'poi-sandoria-s-faulpie', vest = 'craft-leather-vest';
const hide = 'item-elderwood-tanned-hide', binding = 'item-elderwood-hide-binding';
function add(state, id, quantity, sourceId) {
    const item = { ...getCanonicalItem(id), quantity };
    if (sourceId) item.provenance = [{ type: 'crafting', sourceId: 'process-elderwood-tanned-hide', placeId: 'thornwall-southgate', action: 'process', data: { workId: sourceId } }];
    assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', item).ok, true);
}
function prepare() {
    const state = createArtisanState({ nationId: 'thornwall' });
    gainWorkProficiency(state, 'crafting', 3);
    add(state, 'field-knife', 1);
    referencePoi(state, tannery, { learnedName: true });
    assert.equal(exploreLocality(state, { targetPoiId: tannery }).ok, true);
    assert.equal(enterLocalityPoi(state, tannery).ok, true);
    return state;
}
test('T2b lots allocate in stable order, reject shortages before any work and preserve unused partial lot', () => {
    const state = prepare();
    const inventory = state.player.inventoryState;
    add(state, hide, 1, 'work-000001');
    add(state, hide, 2, 'work-000002');
    const before = JSON.stringify(state);
    const reject = startProductionWork(state, vest);
    assert.equal(reject.ok, false);
    assert.match(reject.data.blockers.join(' '), /Requires 1 Resin-Cured Hide Binding/);
    assert.equal(JSON.stringify(state), before);
    const repeated = planContainerInputs(inventory, 'inventory', [{itemId: hide, quantity: 2}, {itemId: hide, quantity: 2}]);
    assert.equal(repeated.ok, false);
    assert.equal(repeated.missing[0].available, 3);
    assert.deepEqual(repeated.removals, []);
    const index = state.player.inventory.findIndex(item => item.id === hide);
    const invalid = applyInventoryRemovalPlan(inventory, [{containerId: 'inventory', index, quantity: 1}, {containerId: 'inventory', index, quantity: 1}]);
    assert.equal(invalid.ok, false);
    assert.equal(JSON.stringify(state), before);
    assert.equal(planContainerInputs(inventory, 'homeSafe', [{itemId: hide, quantity: 1}]).ok, false);
    add(state, binding, 1);
    assert.equal(checkProductionRequirements(state, vest).ok, true);
    const row = createSettlementServiceBoard(state).production.find(entry => entry.id === vest);
    assert.equal(row.available, true);
    assert.equal(row.inputs[0].carriedQuantity, 3);
    assert.equal(row.outputs[0].name, 'Leather Vest');
    const started = startProductionWork(state, vest);
    assert.equal(started.ok, true, started.display?.text);
    const lots = started.data.work.data.inputItems.filter(item => item.id === hide);
    assert.deepEqual(lots.map(item => [item.quantity, item.provenance[0].data.workId]), [[1,'work-000001'],[1,'work-000002']]);
    assert.equal(getContainerItemQuantity(inventory,'inventory',hide), 1);
    assert.equal(state.player.inventory.find(item => item.id === hide).provenance[0].data.workId, 'work-000002');
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    const output = state.player.inventory.find(item => item.id === 'leather-vest');
    assert.deepEqual(output.provenance[0].data.inputSources.filter(item => item.itemId === hide).map(item => item.provenance[0].data.workId), ['work-000001','work-000002']);
    assert.equal(getWorkProficiency(state.player,'crafting'), 6);
});
test('T2b two separately manufactured hides survive active work save/reopen as distinct inputs', () => {
    const values = new Map();
    globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key,val) => values.set(key,String(val)), removeItem: key => values.delete(key) };
    assert.equal(createAccountWithPassword('T2b Auditor','pwd',{persistentLogin:true}).ok,true);
    let state = prepare();
    state.player.identity.name = 'Lot Auditor';
    add(state,'item-elderwood-barkboar-hide',3);
    add(state,'item-elderwood-duskcap',2);
    add(state,'item-elderwood-amber-resin',1);
    for (const id of ['process-elderwood-tanned-hide','process-elderwood-tanned-hide','craft-elderwood-hide-binding']) {
        const result = startProductionWork(state,id);
        assert.equal(result.ok,true,result.display?.text);
        assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    }
    const lots = state.player.inventory.filter(item => item.id === hide);
    assert.equal(lots.length,2);
    const workIds = lots.map(item => item.provenance[0].data.workId);
    assert.notEqual(workIds[0],workIds[1]);
    assert.equal(startProductionWork(state,vest).ok,true);
    assert.equal(saveGame(state),true);
    state = loadActiveCharacter();
    assert.ok(state);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    const output = state.player.inventory.find(item => item.id === 'leather-vest');
    assert.deepEqual(output.provenance[0].data.inputSources.filter(item=>item.itemId===hide).map(item=>item.provenance[0].data.workId),workIds);
    assert.equal(saveGame(state),true);
    assert.equal(loadActiveCharacter().player.inventory.filter(item=>item.id==='leather-vest').length,1);
});
test('T2b garment rules preserve real tool/facility checks and reject generic overrides',()=>{
    const state=createArtisanState({nationId:'thornwall'});
    gainWorkProficiency(state,'crafting',3);
    add(state,hide,2,'work-000001');add(state,binding,1);
    const before=JSON.stringify(state);
    const result=startProductionWork(state,vest,{stationTags:['tannery'],toolTags:['cutting']});
    assert.equal(result.ok,false);
    assert.match(result.data.blockers.join(' '),/Requires facility/);
    assert.match(result.data.blockers.join(' '),/Requires tool capability/);
    assert.equal(JSON.stringify(state),before);
    for(const id of [vest,'craft-leather-trousers']){
        const op=getProductionTradeOperation(id);
        assert.equal(op.focusId,'garments');
        assert.equal(facilityMatchesOperation(getPoiFacility(tannery),op),true);
        assert.equal(facilityMatchesOperation(getPoiFacility('poi-headwater-riverworks-yard'),op),false);
    }
});
