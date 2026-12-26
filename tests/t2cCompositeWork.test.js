import { createArtisanState } from './helpers/workshopFixtures.js';
import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';
import { getProductionTradeOperation, getPoiFacility, getFurnitureFacility, facilityMatchesOperation } from '../js/text/data/tradeWorkshopCatalog.js';
import { addItemToContainer, getContainerItemQuantity } from '../js/text/systems/inventoryEngine.js';
import { referencePoi, recordConnectorExposure } from '../js/text/systems/localKnowledgeEngine.js';
import { enterLocalityPoi, leaveLocalityPoi, moveWithinLocality } from '../js/text/systems/localityEngine.js';
import { startProductionWork, checkProductionRequirements } from '../js/text/systems/productionEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { getWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { createAccountWithPassword, saveGame, loadActiveCharacter } from '../js/text/save.js';

const board='craft-elderwood-resin-board',pitch='process-elderwood-resin-pitch',bundle='craft-elderwood-trail-repair-bundle',bracer='craft-elderwood-hunters-bracer',mantle='craft-elderwood-waywarden-mantle';
const tannery='poi-sandoria-s-faulpie',woodshop='poi-sandoria-n-cheupirudaux';
const name = id => getProductionDefinition(id).name;
function add(state,id,quantity,provenance){
    assert.equal(addItemToContainer(state.player.inventoryState,'inventory',{...getCanonicalItem(id),quantity, ...(provenance ? {provenance} : {})}).ok,true);
}
function enter(state,poi){
    if(state.activePoiId) assert.equal(leaveLocalityPoi(state).ok,true);
    referencePoi(state,poi,{learnedName:true});
    assert.equal(exploreTowardFixture(state,{targetPoiId:poi}).ok,true);
    assert.equal(enterLocalityPoi(state,poi).ok,true);
}
function cross(state,destination){
    if(state.activePoiId) assert.equal(leaveLocalityPoi(state).ok,true);
    recordConnectorExposure(state,state.currentPlaceId+'->'+destination,{grantFamiliarity: true, points:5,learnedDestinationName:true});
    assert.equal(moveWithinLocality(state,destination).ok,true);
}
function work(state,id){
    const result=startProductionWork(state,id);
    assert.equal(result.ok,true,result.display?.text);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true,name(id));
}
test('T2c facilities keep sealing, heating, repair and gear fitting distinct, preserve home sealing and reject wrong specialty',()=>{
    const oldbough=getPoiFacility('poi-oldbough-workyard'),headwater=getPoiFacility('poi-headwater-riverworks-yard'),home=getFurnitureFacility('joiners-workbench');
    for(const id of [board,pitch,bundle,bracer]){
        assert.equal(facilityMatchesOperation(oldbough,getProductionTradeOperation(id)),true);
        assert.equal(facilityMatchesOperation(getPoiFacility(woodshop),getProductionTradeOperation(id)),true);
    }
    for(const id of [pitch,board,bracer]) assert.equal(facilityMatchesOperation(headwater,getProductionTradeOperation(id)),false);
    assert.equal(facilityMatchesOperation(headwater,getProductionTradeOperation(bundle)),true);
    assert.equal(facilityMatchesOperation(home,getProductionTradeOperation(board)),true);
    for(const id of [pitch,bundle,bracer,mantle]) assert.equal(facilityMatchesOperation(home,getProductionTradeOperation(id)),false);
    assert.equal(facilityMatchesOperation(getPoiFacility(tannery),getProductionTradeOperation(mantle)),true);
    assert.equal(facilityMatchesOperation(oldbough,getProductionTradeOperation(mantle)),false);
    for(const id of [board,pitch,bundle,bracer,mantle]) assert.deepEqual(getProductionDefinition(id).requiredToolTags,[]);
    const state=createArtisanState({nationId:'thornwall'});
    add(state,'item-elderwood-amber-resin',2);
    const before=JSON.stringify(state);
    const refused=startProductionWork(state,pitch,{stationTags:['woodshop']});
    assert.equal(refused.ok,false);
    assert.match(refused.data.blockers.join(' '),/Requires facility.*Resin heating/);
    assert.equal(JSON.stringify(state),before);
    enter(state,tannery);
    const atWrong=JSON.stringify(state);
    assert.equal(startProductionWork(state,pitch).ok,false);
    assert.equal(JSON.stringify(state),atWrong);
});
test('T2c actual tannery and woodshop crossings transform raw lots into composite gear with nested provenance and save/reopen',()=>{
    const values=new Map();
    globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
    assert.equal(createAccountWithPassword('T2c Auditor','pwd',{persistentLogin:true}).ok,true);
    let state=createArtisanState({nationId:'thornwall',name:'Composite Auditor'});
    const rawId='item-elderwood-amber-resin';
    for(let i=0;i<6;i++) add(state,rawId,1,[{type:'gathering',sourceId:'source-west-elderwood-amber-resin-grove',placeId:'west-elderwood',action:'forage',data:{worldTimeSeconds:i,units:1}}]);
    add(state,'item-elderwood-hardwood',3);add(state,'item-elderwood-barkboar-hide',3);add(state,'item-elderwood-duskcap',2);
    enter(state,tannery);
    work(state,'craft-elderwood-hide-binding');work(state,'process-elderwood-tanned-hide');work(state,'process-elderwood-tanned-hide');
    cross(state,'thornwall-crownward');
    referencePoi(state,woodshop,{learnedName:true});
    assert.equal(checkProductionRequirements(state,board).ok,false);
    enter(state,woodshop);
    assert.equal(createSettlementServiceBoard(state).production.find(row=>row.id===board).available,true);
    for(const id of [board,board,board,pitch,bundle,bracer]) work(state,id);
    assert.equal(getContainerItemQuantity(state.player.inventoryState,'inventory','item-elderwood-trail-repair-bundle'),2);
    const resinPitch=state.work.records.find(record=>record.data?.processId===pitch);
    assert.equal(resinPitch.data.inputItems.length,2);
    assert.notEqual(resinPitch.data.inputItems[0].provenance[0].data.worldTimeSeconds,resinPitch.data.inputItems[1].provenance[0].data.worldTimeSeconds);
    const before=JSON.stringify(state);
    assert.equal(startProductionWork(state,mantle,{stationTags:['tannery']}).ok,false);
    assert.equal(JSON.stringify(state),before);
    cross(state,'thornwall-southgate');enter(state,tannery);
    const started=startProductionWork(state,mantle);
    assert.equal(started.ok,true,started.display?.text);
    assert.equal(saveGame(state),true);
    state=loadActiveCharacter();
    assert.ok(state);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    const item=state.player.inventory.find(item=>item.id==='item-elderwood-waywarden-mantle');
    assert.equal(item.provenance[0].sourceId,mantle);
    assert.equal(item.provenance[0].placeId,'thornwall-southgate');
    const input=item.provenance[0].data.inputSources.find(entry=>entry.itemId==='item-elderwood-trail-repair-bundle');
    assert.equal(input.quantity,1);
    assert.equal(input.provenance[0].sourceId,bundle);
    assert.equal(input.provenance[0].placeId,'thornwall-crownward');
    assert.deepEqual(input.provenance[0].data.inputSources.map(x=>x.itemId),['item-elderwood-resin-board','item-elderwood-hide-binding','item-elderwood-resin-pitch']);
    assert.equal(getContainerItemQuantity(state.player.inventoryState,'inventory','item-elderwood-trail-repair-bundle'),1);
    assert.equal(getContainerItemQuantity(state.player.inventoryState,'inventory','item-elderwood-hunters-bracer'),1);
    assert.equal(getWorkProficiency(state.player,'crafting'),26);
    assert.equal(saveGame(state),true);
    assert.equal(loadActiveCharacter().player.inventory.filter(item=>item.id==='item-elderwood-waywarden-mantle').length,1);
});
