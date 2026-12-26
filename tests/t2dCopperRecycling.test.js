import { createArtisanState } from './helpers/workshopFixtures.js';
import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';
import { getProductionTradeOperation, getPoiFacility, facilityMatchesOperation } from '../js/text/data/tradeWorkshopCatalog.js';
import { addItemToContainer, getContainerItemQuantity } from '../js/text/systems/inventoryEngine.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { enterLocalityPoi } from '../js/text/systems/localityEngine.js';
import { startProductionWork, checkProductionRequirements, reconcileProductionWork } from '../js/text/systems/productionEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { getWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { createAccountWithPassword, saveGame, loadActiveCharacter } from '../js/text/save.js';

const smelt='process-redstone-copper-ingot',clasp='craft-copper-trail-clasp',salvage='salvage-copper-trail-clasp',remelt='process-copper-scrap-remelt';
const ore='item-redstone-copper-ore',ingot='item-redstone-copper-ingot',fiber='item-starfen-reed-fiber',scrap='item-copper-scrap',gear='item-copper-trail-clasp';
const studio='poi-bastok-markets-reinberta';
function add(state,id,quantity,provenance){
    assert.equal(addItemToContainer(state.player.inventoryState,'inventory',{...getCanonicalItem(id),quantity,...(provenance?{provenance}:{})}).ok,true);
}
function count(state,id){return getContainerItemQuantity(state.player.inventoryState,'inventory',id);}
function sight(state,id){referencePoi(state,id,{learnedName:true});assert.equal(exploreTowardFixture(state,{targetPoiId:id}).ok,true);}
function work(state,id){const result=startProductionWork(state,id);assert.equal(result.ok,true,result.display?.text);assert.equal(advanceActiveActivityToCompletion(state).ok,true,id);}
function refused(state,id,pattern,options={}){
    const before=JSON.stringify(state),result=startProductionWork(state,id,options);
    assert.equal(result.ok,false);
    assert.match(result.data.blockers.join(' '),pattern);
    assert.equal(JSON.stringify(state),before);
}
test('T2d copper operations use independent facility capabilities and existing proficiency owners',()=>{
    for(const id of [smelt,clasp,salvage,remelt]){
        const op=getProductionTradeOperation(id);
        assert.equal(op.tradeId,'smithing');assert.equal(op.minGrade,2);
        assert.equal(op.proficiencyId,getProductionDefinition(id).proficiencyId);
        for(const poi of [studio,'poi-sandoria-n-mevreauche','poi-metalworks-cid'])assert.equal(facilityMatchesOperation(getPoiFacility(poi),op),true);
        assert.equal(facilityMatchesOperation(getPoiFacility('poi-sandoria-n-cheupirudaux'),op),false);
        assert.equal(facilityMatchesOperation({...getPoiFacility(studio),grade:1},op),false);
    }
    assert.deepEqual(getProductionTradeOperation(salvage).capabilityIds,['metal-recovery']);
    assert.equal(facilityMatchesOperation({...getPoiFacility(studio),capabilityIds:['metal-heating-shaping','crucible-melting']},getProductionTradeOperation(salvage)),false);
    assert.equal(getProductionTradeOperation('process-material-silver-wire').classification,'unclassified');
    const state=createArtisanState({nationId:'brasshaven'});
    add(state,ore,2);
    refused(state,smelt,/No accessible classified facility/,{stationTags:['forge']});
    sight(state,studio);
    assert.equal(createSettlementServiceBoard(state).production.find(row=>row.id===smelt).action.intent,'locality.poi.enter');
    refused(state,smelt,/No accessible classified facility/);
    assert.equal(enterLocalityPoi(state,studio).ok,true);
    assert.equal(checkProductionRequirements(state,smelt).ok,true);
});
test('T2d two separately smelted and salvaged lots remelt into one ingot with nested provenance and active-work reopen',()=>{
    const values=new Map();
    globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
    assert.equal(createAccountWithPassword('T2d Auditor','pwd',{persistentLogin:true}).ok,true);
    let state=createArtisanState({nationId:'brasshaven',name:'Copper Auditor'});
    for(let i=0;i<2;i++)add(state,ore,2,[{type:'gathering',sourceId:'source-south-redstone-copper-seam',placeId:'south-redstone-reach',action:'mine',data:{worldTimeSeconds:i,units:2}}]);
    add(state,fiber,2);sight(state,studio);assert.equal(enterLocalityPoi(state,studio).ok,true);
    work(state,smelt);work(state,smelt);
    assert.equal(count(state,ore),0);assert.equal(count(state,ingot),2);
    work(state,clasp);work(state,clasp);
    assert.equal(count(state,ingot),0);assert.equal(count(state,gear),2);
    work(state,salvage);
    refused(state,remelt,/Requires 2 Copper Scrap/);
    work(state,salvage);
    assert.equal(count(state,gear),0);assert.equal(count(state,scrap),2);
    const started=startProductionWork(state,remelt);
    assert.equal(started.ok,true,started.display?.text);
    assert.equal(count(state,scrap),0);assert.equal(count(state,ingot),0);
    assert.equal(saveGame(state),true);state=loadActiveCharacter();assert.ok(state);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    assert.equal(count(state,ingot),1);assert.equal(count(state,scrap),0);
    const result=state.player.inventory.find(item=>item.id===ingot);
    const p=result.provenance[0];assert.equal(p.sourceId,remelt);assert.equal(p.placeId,'brasshaven-market-ring');
    assert.equal(p.data.inputSources.length,2);
    const rawTimes=p.data.inputSources.map(input=>{
        assert.equal(input.quantity,1);
        const recovered=input.provenance[0];assert.equal(recovered.sourceId,salvage);
        const crafted=recovered.data.inputSources[0].provenance[0];assert.equal(crafted.sourceId,clasp);
        const metal=crafted.data.inputSources.find(x=>x.itemId===ingot).provenance[0];assert.equal(metal.sourceId,smelt);
        return metal.data.inputSources[0].provenance[0].data.worldTimeSeconds;
    });
    assert.deepEqual(rawTimes,[0,1]);
    assert.equal(getWorkProficiency(state.player,'metalworking'),9);
    assert.equal(getWorkProficiency(state.player,'salvage'),2);
    assert.deepEqual(reconcileProductionWork(state),[]);
    assert.equal(saveGame(state),true);assert.equal(count(loadActiveCharacter(),ingot),1);
});
