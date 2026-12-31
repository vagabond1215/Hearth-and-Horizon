import { createArtisanState } from './helpers/workshopFixtures.js';
import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { getPlace } from '../js/text/data/places.js';
import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';
import { getProductionTradeOperation, getPoiFacility, facilityMatchesOperation } from '../js/text/data/tradeWorkshopCatalog.js';
import { addItemToContainer, getContainerItemQuantity } from '../js/text/systems/inventoryEngine.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getPoiScheduleStatus } from '../js/text/systems/npcScheduleEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { enterLocalityPoi, visitLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { startProductionWork, checkProductionRequirements, reconcileProductionWork } from '../js/text/systems/productionEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { getWorkProficiency, gainWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { sellToCurrentShopAction } from '../js/text/systems/shopEngine.js';
import { createAccountWithPassword, saveGame, loadActiveCharacter } from '../js/text/save.js';

const smelt='process-redstone-copper-ingot', draw='process-material-copper-wire';
const ore='item-redstone-copper-ore', ingot='item-redstone-copper-ingot', wire='item-material-copper-wire';
const studio='poi-bastok-markets-reinberta', foundry='poi-metalworks-cid', shop='poi-bastok-markets-carmelide';
function add(state,id,quantity,provenance){
    assert.equal(addItemToContainer(state.player.inventoryState,'inventory',{...getCanonicalItem(id),quantity,...(provenance?{provenance}:{})}).ok,true);
}
const count=(state,id)=>getContainerItemQuantity(state.player.inventoryState,'inventory',id);
function sight(state,id){referencePoi(state,id,{learnedName:true});assert.equal(exploreTowardFixture(state,{targetPoiId:id}).ok,true);}
function refused(state,pattern,options={}){
    const before=JSON.stringify(state), result=startProductionWork(state,draw,options);
    assert.equal(result.ok,false);assert.match(result.data.blockers.join(' '),pattern);assert.equal(JSON.stringify(state),before);
}
test('T2e wire drawing has explicit grade and capability, ordinary entry, and atomic skill/material refusals',()=>{
    const op=getProductionTradeOperation(draw), recipe=getProductionDefinition(draw);
    assert.equal(op.tradeId,'smithing');assert.equal(op.focusId,'copper');assert.equal(op.minGrade,3);
    assert.deepEqual(op.capabilityIds,['wire-drawing']);assert.equal(op.proficiencyId,'metalworking');
    assert.equal(recipe.minProficiency,2);assert.equal(recipe.proficiencyGain,2);assert.equal(recipe.durationSeconds,270);
    assert.deepEqual(recipe.requiredToolTags,[]);
    assert.deepEqual(recipe.inputs,[{itemId:ingot,quantity:1}]);assert.deepEqual(recipe.outputs,[{itemId:wire,quantity:2}]);
    const facility=getPoiFacility(studio);
    assert.equal(facilityMatchesOperation(facility,op),true);
    assert.equal(facilityMatchesOperation({...facility,grade:2},op),false);
    assert.equal(facilityMatchesOperation(getPoiFacility(foundry),op),false);
    assert.equal(facilityMatchesOperation(getPoiFacility('poi-sandoria-n-mevreauche'),op),false);
    const state=createArtisanState({nationId:'brasshaven'});
    refused(state,/No accessible classified facility/,{stationTags:['forge']});
    add(state,ingot,1);sight(state,studio);
    const entry=createSettlementServiceBoard(state).production.find(row=>row.id===draw);
    assert.match(entry.facilityRequirement,/Grade 3.*Wire drawing/);assert.equal(entry.action.intent,'locality.poi.enter');
    refused(state,/No accessible classified facility/);
    assert.equal(enterLocalityPoi(state,studio).ok,true);
    refused(state,/Requires metalworking proficiency 2/);
    gainWorkProficiency(state,'metalworking',2);
    assert.equal(checkProductionRequirements(state,draw).ok,true);
    assert.equal(leaveLocalityPoi(state).ok,true);
    const place=getPlace('brasshaven-foundry-hall');
    assert.equal(setPositionAndDiscover(state,'brasshaven-foundry-hall',place.coordinateSystem.start).ok,true);
    sight(state,foundry);assert.equal(visitLocalityPoi(state,foundry).ok,true);
    refused(state,/lacks the required trade capability/,{stationTags:['forge']});
    const missing=createArtisanState({nationId:'brasshaven'});
    gainWorkProficiency(missing,'metalworking',2);sight(missing,studio);assert.equal(enterLocalityPoi(missing,studio).ok,true);
    refused(missing,/Requires 1 Redstone Copper Ingot/);
});

test('T2e raw ore earns wire skill, preserves nested ancestry through active-work reopen and real sale',()=>{
    const values=new Map();
    globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
    assert.equal(createAccountWithPassword('T2e Auditor','pwd',{persistentLogin:true}).ok,true);
    let state=createArtisanState({nationId:'brasshaven',name:'Wire Auditor'});
    add(state,ore,2,[{type:'gathering',sourceId:'source-south-redstone-copper-seam',placeId:'south-redstone-reach',action:'mine',data:{worldTimeSeconds:0,units:2}}]);
    sight(state,studio);assert.equal(enterLocalityPoi(state,studio).ok,true);
    assert.equal(getWorkProficiency(state.player,'metalworking'),0);
    assert.equal(startProductionWork(state,smelt).ok,true);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    assert.equal(count(state,ore),0);assert.equal(count(state,ingot),1);
    assert.equal(getWorkProficiency(state.player,'metalworking'),2);
    const row=createSettlementServiceBoard(state).production.find(entry=>entry.id===draw);
    assert.equal(row.facilityName,'Market Ring Fine-Metal Studio');assert.equal(row.available,true);
    assert.equal(row.outputs[0].estimatedSellCoin,32);
    assert.equal(startProductionWork(state,draw).ok,true);
    assert.equal(count(state,ingot),0);assert.equal(count(state,wire),0);
    assert.equal(saveGame(state),true);state=loadActiveCharacter();assert.ok(state);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    assert.equal(count(state,wire),2);assert.equal(getWorkProficiency(state.player,'metalworking'),4);
    const p=state.player.inventory.find(item=>item.id===wire).provenance[0];
    assert.equal(p.sourceId,draw);assert.equal(p.placeId,'brasshaven-market-ring');
    assert.equal(p.data.inputSources[0].itemId,ingot);assert.equal(p.data.inputSources[0].quantity,1);
    const metal=p.data.inputSources[0].provenance[0];
    assert.equal(metal.sourceId,smelt);assert.equal(metal.data.inputSources[0].quantity,2);
    assert.equal(metal.data.inputSources[0].provenance[0].sourceId,'source-south-redstone-copper-seam');
    assert.deepEqual(reconcileProductionWork(state),[]);
    assert.equal(leaveLocalityPoi(state).ok,true);
    sight(state,shop);assert.equal(visitLocalityPoi(state,shop).ok,true);
    const hours=getPoiScheduleStatus(state,shop);
    if (!hours.available) assert.equal(advanceWorldTime(state,hours.nextAvailableInSeconds).ok,true);
    const before=state.player.wallet.coin;
    assert.equal(sellToCurrentShopAction(state,wire,shop).ok,true);
    assert.equal(state.player.wallet.coin,before+16);assert.equal(count(state,wire),1);
    assert.deepEqual(state.player.inventory.find(item=>item.id===wire).provenance[0],p);
    assert.equal(saveGame(state),true);state=loadActiveCharacter();assert.ok(state);
    assert.equal(count(state,wire),1);assert.equal(state.player.wallet.coin,before+16);
    assert.equal(getWorkProficiency(state.player,'metalworking'),4);
});
