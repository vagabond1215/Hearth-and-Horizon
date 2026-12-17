import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { listRegionalContentPacks } from '../js/text/data/regionalContentPacks.js';
import {
    getCanonicalGatheringSource,
    getCanonicalSpecies,
    getCanonicalPopulation,
    listCanonicalEcologyFamilies,
    listCanonicalGatheringSources,
    listCanonicalPopulations,
    listCanonicalSpecies,
    validateEcologyRegistry,
} from '../js/text/data/ecologyRegistry.js';
import { getEquipmentCatalogEntry } from '../js/text/data/equipmentCatalog.js';
import { getProductionDefinition, validateProductionCatalog } from '../js/text/data/productionCatalog.js';
import { getProductionItem } from '../js/text/data/productionItems.js';
import { getCanonicalResourceItem, listCanonicalResourceItems, validateResourceItemRegistry } from '../js/text/data/resourceItemRegistry.js';
import { createSeedEnemies } from '../js/text/data/seedEntities.js';
import { createNewGameState } from '../js/text/gameState.js';
import { validateContentPacks } from '../js/text/systems/contentPackValidator.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { startGatheringWork, reconcileGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { startProductionWork, reconcileProductionWork } from '../js/text/systems/productionEngine.js';
import { createDefeatedEnemyResourceOpportunity } from '../js/text/systems/resourceOpportunityEngine.js';
import { reconcileCharacterResourceRecoveries, startCharacterResourceRecovery } from '../js/text/systems/resourceRecoveryWorkAdapter.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { enterLocalityPoi } from '../js/text/systems/localityEngine.js';
import { startTravel } from '../js/text/systems/travelEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { gainWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { getGatheringSourceAvailability, getPopulationAvailability } from '../js/text/systems/ecologyEngine.js';
import { listPopulationEncounterOptions } from '../js/text/systems/populationEncounterEngine.js';

function add(state, item, quantity = 1) {
    const result = addItemToContainer(state.player.inventoryState, 'inventory', { ...item, quantity });
    assert.equal(result.ok, true, result.reason);
}

test('regional ecology breadth validates as one canonical registry and pack graph', () => {
    assert.deepEqual(validateEcologyRegistry(), []);
    assert.deepEqual(validateResourceItemRegistry(), []);
    assert.deepEqual(validateProductionCatalog(), []);
    assert.deepEqual(validateContentPacks(listRegionalContentPacks()), []);

    assert.ok(listCanonicalSpecies().length >= 16);
    assert.ok(listCanonicalPopulations().length >= 14);
    const packIds = new Set(listRegionalContentPacks().map((pack) => pack.id));
    assert.ok(packIds.has('pack-elderwood-ecology-breadth'));
    assert.ok(packIds.has('pack-redstone-ecology-breadth'));
    assert.ok(packIds.has('pack-starfen-ecology-breadth'));
    assert.ok(packIds.has('pack-coppergrass-steppe-ecology'));
    assert.ok(packIds.has('pack-slatewater-foothills-ecology'));
    assert.ok(packIds.has('pack-crownfields-agricultural-ecology'));
});

test('ecology breadth covers missing animal families, underused environments, and staple/luxury resources', () => {
    const familyIds = new Set(listCanonicalEcologyFamilies().map((entry) => entry.id));
    const expectedFamilies = [
        'family-fox', 'family-otter', 'family-owl', 'family-bee', 'family-turtle',
        'family-marmot', 'family-lizard', 'family-scorpion', 'family-salamander', 'family-vulture',
        'family-frog', 'family-crab', 'family-waterfowl', 'family-mussel', 'family-spider',
        'family-courser', 'family-steppe-wolf', 'family-bustard', 'family-locust', 'family-steppe-kite',
        'family-bear', 'family-lynx', 'family-grouse', 'family-mountain-eagle',
        'family-cattle', 'family-sheep', 'family-chicken', 'family-field-rat',
    ];
    for (const familyId of expectedFamilies) assert.ok(familyIds.has(familyId), `missing ecology family ${familyId}`);

    assert.ok(listCanonicalEcologyFamilies().length >= 43);
    assert.ok(listCanonicalSpecies().length >= 45);
    assert.ok(listCanonicalPopulations().length >= 43);

    const populatedPlaces = new Set(listCanonicalPopulations().map((entry) => entry.placeId));
    for (const placeId of [
        'east-elderwood', 'timbercross-landing', 'north-redstone-reach',
        'deepvein-mine', 'east-starfen', 'sunken-archive', 'coppergrass-steppe', 'slatewater-foothills', 'crownfields',
    ]) {
        assert.ok(populatedPlaces.has(placeId), `expected ecology breadth in ${placeId}`);
    }

    const resources = listCanonicalResourceItems();
    const staples = resources.filter((item) => item.tags.includes('staple'));
    const luxuries = resources.filter((item) => item.tags.includes('luxury'));
    assert.ok(staples.length >= 17);
    assert.ok(luxuries.length >= 11);

    for (const item of [...staples, ...luxuries]) {
        const provenance = item.provenance[0];
        const source = getCanonicalGatheringSource(provenance.sourceId);
        assert.ok(source, `${item.id} should resolve to a canonical gathering source`);
        assert.equal(source.outputItemId, item.id);
        assert.equal(source.placeId, provenance.placeId);
        assert.equal(source.action, provenance.action);
    }
});

test('each anchor region has new environmental resources connected to production', () => {
    const cases = [
        ['source-west-elderwood-amber-resin-grove', 'item-elderwood-amber-resin', 'craft-elderwood-resin-board'],
        ['source-south-redstone-iron-vein', 'item-redstone-iron-ore', 'process-redstone-iron-bloom'],
        ['source-west-starfen-bluekelp-pool', 'item-starfen-bluekelp', 'cook-starfen-bluekelp-broth'],
    ];
    for (const [sourceId, itemId, processId] of cases) {
        const source = getCanonicalGatheringSource(sourceId);
        const item = getCanonicalResourceItem(itemId);
        const process = getProductionDefinition(processId);
        assert.ok(source);
        assert.ok(item);
        assert.ok(process.inputs.some((input) => input.itemId === itemId));
        assert.ok(item.sinks.some((sink) => ['processInput', 'craftIngredient'].includes(sink.type)));
    }
});

test('new regional source participates in timed gathering and preserves source provenance', () => {
    const state = createNewGameState();
    state.currentPlaceId = 'west-elderwood';
    add(state, getEquipmentCatalogEntry('field-knife'));
    assert.match(equipItem(state, 'Field Knife'), /Equipped Field Knife/);

    const started = startGatheringWork(state, 'source-west-elderwood-amber-resin-grove');
    assert.equal(started.ok, true);
    advanceWorldTime(state, started.data.task.durationSeconds);
    const [resolved] = reconcileGatheringWork(state);

    assert.equal(resolved.ok, true);
    const resin = state.player.inventory.find((item) => item.id === 'item-elderwood-amber-resin');
    assert.ok(resin);
    assert.equal(resin.provenance[0].sourceId, 'source-west-elderwood-amber-resin-grove');
});

test('regional hunting body recovery restores production sinks and can feed canonical crafting', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    assert.equal(startTravel(state, 'west-elderwood').ok, true);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    const barkboar = createSeedEnemies().find((enemy) => enemy.id === 'enemy-elderwood-barkboar');
    assert.ok(barkboar);
    add(state, getEquipmentCatalogEntry('field-knife'));
    assert.match(equipItem(state, 'Field Knife'), /Equipped Field Knife/);

    const opportunity = createDefeatedEnemyResourceOpportunity(state, barkboar);
    const recovery = startCharacterResourceRecovery(state, opportunity.data.opportunity.id, 'skin', { rng: () => 0 });
    assert.equal(recovery.ok, true);
    advanceWorldTime(state, recovery.data.task.durationSeconds);
    const [finished] = reconcileCharacterResourceRecoveries(state);
    const hide = finished.items.find((item) => item.id === 'item-elderwood-barkboar-hide');
    assert.ok(hide);
    assert.equal(hide.provenance[0].type, 'body');
    assert.ok(hide.sinks.some((sink) => sink.type === 'craftIngredient'));

    add(state, getCanonicalResourceItem('item-elderwood-amber-resin'));
    assert.equal(startProductionWork(state, 'craft-elderwood-hide-binding', { stationTags: ['tannery'] }).ok, false);
    assert.equal(startTravel(state, 'thornwall-southgate').ok, true);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    referencePoi(state, 'poi-sandoria-s-faulpie', { learnedName: true });
    assert.equal(exploreTowardFixture(state, { targetPoiId: 'poi-sandoria-s-faulpie' }).ok, true);
    assert.equal(enterLocalityPoi(state, 'poi-sandoria-s-faulpie').ok, true);
    const craft = startProductionWork(state, 'craft-elderwood-hide-binding');
    assert.equal(craft.ok, true);
    advanceWorldTime(state, craft.data.task.durationSeconds);
    const [crafted] = reconcileProductionWork(state);
    assert.equal(crafted.code, 'production.completed');
    assert.ok(state.player.inventory.some((item) => item.id === 'item-elderwood-hide-binding'));
});

test('higher-tier Redstone iron source and process use persistent proficiency rather than discipline identity', () => {
    const state = createNewGameState();
    state.currentPlaceId = 'south-redstone-reach';
    add(state, getEquipmentCatalogEntry('prospector-pick'));
    assert.match(equipItem(state, 'Prospector Pick'), /Equipped Prospector Pick/);
    gainWorkProficiency(state, 'mining', 2);
    gainWorkProficiency(state, 'metalworking', 2);

    const gather = startGatheringWork(state, 'source-south-redstone-iron-vein', { quantity: 2 });
    assert.equal(gather.ok, true);
    advanceWorldTime(state, gather.data.task.durationSeconds);
    reconcileGatheringWork(state);
    const process = startProductionWork(state, 'process-redstone-iron-bloom', { stationTags: ['forge'] });
    assert.equal(process.ok, true);
});

test('Amberwing detached surplus comb uses a single renewable hive pool, timed gathering and explicit provenance', () => {
    const state = createNewGameState();
    const sourceId = 'source-west-elderwood-amberwing-surplus-comb';
    const source = getCanonicalGatheringSource(sourceId);
    assert.equal(source.type, 'hive');
    assert.equal(source.capacity, 3);
    assert.equal(startGatheringWork(state, sourceId).ok, false, 'no remote gathering');
    state.currentPlaceId = 'west-elderwood';
    assert.equal(getGatheringSourceAvailability(state, sourceId).availableUnits, 3);
    const started = startGatheringWork(state, sourceId, {quantity:3});
    assert.equal(started.ok, true);
    advanceWorldTime(state, started.data.task.durationSeconds);
    const [resolved] = reconcileGatheringWork(state);
    assert.equal(resolved.ok, true);
    assert.deepEqual(reconcileGatheringWork(state), []);
    assert.equal(getGatheringSourceAvailability(state, sourceId).availableUnits, 0);
    assert.equal(startGatheringWork(state, sourceId).ok, false);
    const comb = state.player.inventory.find(item => item.id === source.outputItemId);
    assert.equal(comb.quantity, 3);
    assert.equal(comb.provenance[0].type, 'hive');
    assert.equal(comb.provenance[0].sourceId, sourceId);
    assert.equal(comb.provenance[0].placeId, 'west-elderwood');
    assert.equal(comb.provenance[0].action, 'gather');
    assert.ok(!state.player.inventory.some(item => /amberwing-(honey|wax)$/.test(item.id)));
    advanceWorldTime(state, 14399);
    assert.equal(getGatheringSourceAvailability(state, sourceId).availableUnits, 0);
    advanceWorldTime(state, 1);
    assert.equal(getGatheringSourceAvailability(state, sourceId).availableUnits, 1);
    const separation = getProductionDefinition('process-elderwood-amberwing-comb');
    assert.deepEqual(separation.inputs, [{itemId:source.outputItemId,quantity:1}]);
    assert.deepEqual(separation.outputs.map(output=>output.itemId), ['item-elderwood-amberwing-honey','item-elderwood-amberwing-wax']);
    const wax = getProductionDefinition('process-elderwood-wax-sealant');
    assert.ok(wax.inputs.some(input=>input.itemId==='item-elderwood-amberwing-wax'));
    assert.deepEqual(wax.outputs, getProductionDefinition('process-elderwood-resin-pitch').outputs);
});

test('hive comb separation consumes one input and yields honey and wax exactly once with inherited provenance', () => {
    const state = createNewGameState();
    state.currentPlaceId = 'west-elderwood';
    const sourceId = 'source-west-elderwood-amberwing-surplus-comb';
    const gathering = startGatheringWork(state,sourceId);
    assert.equal(gathering.ok,true);
    advanceWorldTime(state,gathering.data.task.durationSeconds);
    assert.equal(reconcileGatheringWork(state)[0].ok,true);
    const work = startProductionWork(state,'process-elderwood-amberwing-comb',{stationTags:['workshop']});
    assert.equal(work.ok,true,JSON.stringify(work.data));
    assert.ok(!state.player.inventory.some(item=>item.id==='item-elderwood-amberwing-comb'));
    advanceWorldTime(state,work.data.task.durationSeconds);
    assert.equal(reconcileProductionWork(state)[0].ok,true);
    assert.deepEqual(reconcileProductionWork(state),[]);
    for(const part of ['honey','wax']){
        const item = state.player.inventory.find(entry=>entry.id==='item-elderwood-amberwing-'+part);
        assert.equal(item.quantity,1);
        assert.equal(item.provenance[0].type,'crafting');
        assert.equal(item.provenance[0].data.inputSources[0].provenance[0].type,'hive');
        assert.equal(item.provenance[0].data.inputSources[0].provenance[0].sourceId,sourceId);
    }
});

test('Stonewisp is passive noncombat ecology and leaves finite ordinary elemental residue', () => {
    const state=createNewGameState({startingPlaceId:'south-redstone-reach'});
    const species=getCanonicalSpecies('species-redstone-stonewisp');
    const pop=getCanonicalPopulation('population-redstone-stonewisp');
    assert.equal(species.behavior.aggression,'passive');
    assert.equal(species.encounterTemplateId,null);
    assert.equal(pop.capacity,2);
    assert.ok(!createSeedEnemies().some(enemy=>enemy.speciesId===species.id));
    assert.ok(!listPopulationEncounterOptions(state).some(entry=>entry.speciesId===species.id));
    const id='source-south-redstone-stonewisp-residue';
    const source=getCanonicalGatheringSource(id);
    assert.equal(source.type,'elementalResidue');
    assert.equal(startGatheringWork(createNewGameState({startingPlaceId:'west-elderwood'}),id).ok,false);
    const work=startGatheringWork(state,id,{quantity:2});
    assert.equal(work.ok,true);
    advanceWorldTime(state,work.data.task.durationSeconds);
    assert.equal(reconcileGatheringWork(state)[0].ok,true);
    assert.deepEqual(reconcileGatheringWork(state),[]);
    assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
    assert.equal(getPopulationAvailability(state,pop.id).availableUnits,2);
    const residue=state.player.inventory.find(item=>item.id===source.outputItemId);
    assert.equal(residue.quantity,2);
    assert.equal(residue.provenance[0].type,'elementalResidue');
    assert.equal(residue.provenance[0].exceptional,false);
    assert.equal(residue.provenance[0].sourceId,id);
    assert.equal(startGatheringWork(state,id).ok,false);
    advanceWorldTime(state,21599);
    assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
    advanceWorldTime(state,1);
    assert.equal(getGatheringSourceAvailability(state,id).availableUnits,1);
    gainWorkProficiency(state,'crafting',4);
    const powder=startProductionWork(state,'process-redstone-stonewisp-powder',{stationTags:['workshop']});
    assert.equal(powder.ok,true,JSON.stringify(powder.data));
    advanceWorldTime(state,powder.data.task.durationSeconds);
    assert.equal(reconcileProductionWork(state)[0].ok,true);
    assert.deepEqual(reconcileProductionWork(state),[]);
    const output=state.player.inventory.find(item=>item.id==='item-redstone-stonewisp-powder');
    assert.equal(output.quantity,1);
    assert.equal(output.provenance[0].data.inputSources[0].provenance[0].type,'elementalResidue');
    const alternative=getProductionDefinition('craft-redstone-ordinary-study-sample');
    const resonant=getProductionDefinition('craft-redstone-resonant-study-sample');
    assert.deepEqual(alternative.outputs,resonant.outputs);
    assert.ok(alternative.inputs.every(input=>!input.itemId.includes('stonewisp')));
});

test('Mereplate body recovery supplies safe cooked portions and shell laminate for an existing creel',()=>{
    const state=createNewGameState({startingPlaceId:'great-mere-westshore',nationId:'mistmere'});
    add(state,getEquipmentCatalogEntry('field-knife'));
    assert.match(equipItem(state,'Field Knife'),/Equipped Field Knife/);
    const enemy=createSeedEnemies().find(entry=>entry.id==='enemy-great-mere-crayback');
    assert.equal(enemy.level,17);
    assert.equal(enemy.coinValue,0);
    for(let i=0;i<2;i++){
        const opportunity=createDefeatedEnemyResourceOpportunity(state,enemy);
        assert.equal(opportunity.ok,true);
        assert.deepEqual(opportunity.data.opportunity.actions.map(entry=>entry.id),['butcher']);
        const started=startCharacterResourceRecovery(state,opportunity.data.opportunity.id,'butcher',{rng:()=>0});
        assert.equal(started.ok,true);
        advanceWorldTime(state,started.data.task.durationSeconds);
        const [result]=reconcileCharacterResourceRecoveries(state);
        assert.equal(result.items.length,2);
        assert.deepEqual(reconcileCharacterResourceRecoveries(state),[]);
    }
    for(const part of ['shell','meat']){
        const items=state.player.inventory.filter(entry=>entry.id==='item-great-mere-crayback-'+part);
        assert.equal(items.reduce((sum,item)=>sum+item.quantity,0),2);
        for(const item of items){
            assert.equal(item.provenance[0].type,'body');
            assert.equal(item.provenance[0].sourceId,enemy.id);
            assert.equal(item.provenance[0].placeId,'great-mere-westshore');
            assert.equal(item.provenance[0].action,'butcher');
        }
    }
    const raw=state.player.inventory.find(entry=>entry.id==='item-great-mere-crayback-meat');
    assert.equal(raw.consumption.mode,'processRequired');
    assert.equal(raw.consumption.hazard,'pathogenRisk');
    assert.ok(!raw.sinks.some(sink=>sink.type==='consume'));
    gainWorkProficiency(state,'cooking',2);
    gainWorkProficiency(state,'crafting',3);
    const run=(id,station)=>{
        const work=startProductionWork(state,id,{stationTags:[station]});
        assert.equal(work.ok,true,JSON.stringify(work.data));
        advanceWorldTime(state,work.data.task.durationSeconds);
        assert.equal(reconcileProductionWork(state)[0].ok,true);
        assert.deepEqual(reconcileProductionWork(state),[]);
    };
    run('cook-great-mere-crayback-portion','kitchen');
    const cooked=state.player.inventory.find(entry=>entry.id==='item-great-mere-crayback-portion');
    assert.equal(cooked.consumption.mode,'direct');
    assert.equal(cooked.consumption.hazard,'none');
    assert.equal(cooked.provenance[0].data.inputSources[0].provenance[0].type,'body');
    run('process-great-mere-crayback-laminate','workshop');
    const cord=getProductionDefinition('craft-great-mere-laminate-creel').inputs[1].itemId;
    // A production item, not a raw resource, can be supplied by the ordinary existing recipe.
    const cordRecipe=getProductionDefinition('craft-great-mere-laminate-creel');
    assert.equal(cord, 'item-great-mere-rush-cord');
    assert.deepEqual(cordRecipe.outputs,getProductionDefinition('craft-great-mere-fish-creel').outputs);
    assert.ok(state.player.inventory.some(entry=>entry.id==='item-great-mere-crayback-laminate'));
    const ordinary=getProductionDefinition('cook-great-mere-blueclaw-portion');
    assert.equal(ordinary.inputs[0].itemId,'item-great-mere-crayfish-tail-meat');
});

test('Reedstalker separate body actions feed leather and cover production with ordinary alternative',()=>{
    const state=createNewGameState({startingPlaceId:'headwater-upper-vale'});
    add(state,getEquipmentCatalogEntry('field-knife'));
    assert.match(equipItem(state,'Field Knife'),/Equipped Field Knife/);
    const enemy=createSeedEnemies().find(entry=>entry.id==='enemy-headwater-reedstalker');
    assert.equal(enemy.level,19);
    assert.equal(enemy.coinValue,0);
    const opportunity=createDefeatedEnemyResourceOpportunity(state,enemy);
    assert.equal(opportunity.ok,true);
    assert.deepEqual(opportunity.data.opportunity.actions.map(entry=>entry.id).sort(),['butcher','skin']);
    for(const [action,part] of [['skin','skin'],['butcher','membrane']]){
        const work=startCharacterResourceRecovery(state,opportunity.data.opportunity.id,action,{rng:()=>0});
        assert.equal(work.ok,true);
        advanceWorldTime(state,work.data.task.durationSeconds);
        assert.equal(reconcileCharacterResourceRecoveries(state)[0].items.length,1);
        assert.deepEqual(reconcileCharacterResourceRecoveries(state),[]);
        const item=state.player.inventory.find(entry=>entry.id==='item-headwater-reedstalker-'+part);
        assert.equal(item.provenance[0].type,'body');
        assert.equal(item.provenance[0].sourceId,enemy.id);
        assert.equal(item.provenance[0].placeId,'headwater-upper-vale');
        assert.equal(item.provenance[0].action,action);
        assert.equal(item.consumption.mode,'nonFood');
    }
    add(state,getCanonicalResourceItem('item-headwater-alder-bark'));
    gainWorkProficiency(state,'crafting',3);
    for(const [id,station] of [['process-headwater-reedstalker-leather','tannery'],['craft-headwater-riverproof-tool-cover','workshop']]){
        const work=startProductionWork(state,id,{stationTags:[station]});
        assert.equal(work.ok,true,JSON.stringify(work.data));
        advanceWorldTime(state,work.data.task.durationSeconds);
        assert.equal(reconcileProductionWork(state)[0].ok,true);
        assert.deepEqual(reconcileProductionWork(state),[]);
    }
    const cover=state.player.inventory.find(entry=>entry.id==='item-headwater-riverproof-tool-cover');
    assert.equal(cover.quantity,1);
    assert.equal(cover.provenance[0].type,'crafting');
    assert.ok(cover.provenance[0].data.inputSources.some(input=>input.provenance.some(p=>p.sourceId===enemy.id)));
    const ordinary=getProductionDefinition('craft-headwater-resin-tool-cover');
    assert.deepEqual(ordinary.outputs,getProductionDefinition('craft-headwater-riverproof-tool-cover').outputs);
    assert.ok(ordinary.inputs.every(input=>!input.itemId.includes('reedstalker')));
});

test('Cairnveil traces are a finite noncombat route to the same research output',()=>{
 const state=createNewGameState({startingPlaceId:'waymeet-south-marches'});
 const sourceId='source-waymeet-cairnveil-trace';
 const source=getCanonicalGatheringSource(sourceId);
 assert.equal(source.type,'spectralResidue');assert.equal(source.capacity,2);
 const work=startGatheringWork(state,sourceId,{quantity:2});assert.equal(work.ok,true);
 advanceWorldTime(state,work.data.task.durationSeconds);
 assert.equal(reconcileGatheringWork(state)[0].ok,true);assert.deepEqual(reconcileGatheringWork(state),[]);
 const trace=state.player.inventory.find(e=>e.id===source.outputItemId);
 assert.equal(trace.quantity,2);assert.equal(trace.provenance[0].type,'spectralResidue');
 assert.equal(trace.provenance[0].sourceId,sourceId);
 assert.equal(getGatheringSourceAvailability(state,sourceId).availableUnits,0);
 advanceWorldTime(state,21600);
 assert.equal(getGatheringSourceAvailability(state,sourceId).availableUnits,1);
 assert.deepEqual(getProductionDefinition('process-waymeet-veil-sample').outputs,getProductionDefinition('process-waymeet-trace-sample').outputs);
});
test('mid-band production alternatives preserve ordinary sources and named food safety',()=>{
 for(const [a,b] of [['process-emberwash-abrasion-plate','process-emberwash-mineral-abrasion-plate'],['craft-deepvein-carrying-panel','craft-deepvein-ordinary-carrying-panel'],['craft-delta-marine-repair-panel','craft-delta-ordinary-repair-panel']]){
   assert.deepEqual(getProductionDefinition(a).outputs,getProductionDefinition(b).outputs);
 }
 assert.deepEqual(getProductionDefinition('craft-emberwash-plated-dustwrap').outputs,getProductionDefinition('craft-emberwash-dustwrap-repair-kit').outputs);
 const raw=getCanonicalResourceItem('item-delta-tideplate-crab-meat');
 assert.equal(raw.consumption.mode,'processRequired');
 assert.equal(getProductionDefinition('cook-delta-tideplate-portion').inputs[0].itemId,raw.id);
});

test('deferred advanced components have existing downstream products without removing ordinary production',()=>{
 assert.equal(getProductionDefinition('craft-gloamwood-route-repair-stakes').outputs[0].itemId,getProductionDefinition('craft-gloamwood-fungal-repair-stakes').outputs[0].itemId);
 assert.equal(getProductionDefinition('craft-gloamwood-route-repair-stakes').outputs[0].quantity,2);
 for(const [a,b] of [['craft-gloamwood-fungal-repair-stakes','craft-gloamwood-bramble-repair-stakes'],['craft-ironspine-reinforced-weather-mantle','craft-ironspine-weather-mantle'],['craft-redstone-jointed-miners-brace','craft-redstone-miners-brace']]){
   assert.deepEqual(getProductionDefinition(a).outputs,getProductionDefinition(b).outputs);
 }
});

test('final advanced material chains retain distinct canonical sources and noncash archive evidence',()=>{
 const scale=getProductionDefinition('process-great-mere-siltglass-scale-panel');
 const oil=getProductionDefinition('process-great-mere-siltglass-oil');
 const assembly=getProductionDefinition('craft-great-mere-sealed-scale-assembly');
 assert.deepEqual(assembly.inputs.map(e=>e.itemId),[scale.outputs[0].itemId,oil.outputs[0].itemId]);
 const seal=getCanonicalResourceItem('item-starfen-archive-oathbound-seal');
 assert.equal(seal.valueCoin,0);
 assert.ok(!seal.sinks.some(s=>s.type==='trade'));
 const record=getProductionDefinition('process-starfen-archive-seal-evidence');
 assert.equal(record.inputs[0].itemId,seal.id);
 assert.equal(getProductionDefinition('craft-coppergrass-talon-tool-fitting').inputs[1].itemId,'item-elderwood-hardwood');
 assert.equal(getProductionDefinition('craft-ironspine-colossus-joint-assembly').inputs[0].quantity,2);
});

test('ordinary crayfish and crab trapping consumes local wildlife without starting combat',()=>{
 for(const [place,id,pop,cap] of [['great-mere-westshore','source-great-mere-blueclaw-trap-bed','population-great-mere-blueclaw-crayfish',9],['starfen-brackish-coast','source-delta-mud-crab-flat','population-delta-saltflat-mud-crabs',10]]){
  const state=createNewGameState({startingPlaceId:place});
  gainWorkProficiency(state,'fishing',1);
  const work=startGatheringWork(state,id,{quantity:2,toolTags:['fishing']});
  assert.equal(work.ok,true,JSON.stringify(work.data));
  assert.equal(getPopulationAvailability(state,pop).availableUnits,cap);
  advanceWorldTime(state,work.data.task.durationSeconds);
  assert.equal(reconcileGatheringWork(state,{toolTags:['fishing']})[0].ok,true);
  assert.deepEqual(reconcileGatheringWork(state),[]);
  assert.equal(getPopulationAvailability(state,pop).availableUnits,cap-2);
  assert.equal(state.activeBattle,null);
  const raw=state.player.inventory.find(i=>i.id===getCanonicalGatheringSource(id).outputItemId);
  assert.equal(raw.provenance[0].data.populationId,pop);
  assert.equal(raw.provenance[0].type,'fishing');
 }
});
test('ordinary lizard capture is daylight-limited, depletes population and supplies cooked food and repair inputs',()=>{
 const state=createNewGameState({startingPlaceId:'emberwash-north-wash'});
 state.worldTime.totalSeconds=0;
 const id='source-emberwash-copperback-handcatch',pop='population-emberwash-copperback-lizards';
 gainWorkProficiency(state,'gathering',1);
 assert.equal(startGatheringWork(state,id).ok,false);
 advanceWorldTime(state,8*3600);
 const work=startGatheringWork(state,id,{quantity:4});
 assert.equal(work.ok,true,JSON.stringify(work.data));
 assert.equal(getPopulationAvailability(state,pop).availableUnits,7);
 advanceWorldTime(state,work.data.task.durationSeconds);
 assert.equal(reconcileGatheringWork(state)[0].ok,true);
 assert.deepEqual(reconcileGatheringWork(state),[]);
 assert.equal(getPopulationAvailability(state,pop).availableUnits,3);
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
 assert.equal(startGatheringWork(state,id).ok,false);
 assert.equal(state.activeBattle,null);
 const raw=state.player.inventory.find(i=>i.id==='item-emberwash-copperback-lizard');
 assert.equal(raw.quantity,4);assert.equal(raw.consumption.mode,'processRequired');
 assert.equal(raw.provenance[0].type,'wildlifeCapture');
 assert.equal(raw.provenance[0].data.populationId,pop);
 assert.equal(raw.provenance[0].data.speciesId,'species-emberwash-copperback-lizard');
 advanceWorldTime(state,3600);
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,1);
 assert.equal(getPopulationAvailability(state,pop).availableUnits,5);
 gainWorkProficiency(state,'cooking',1);
 const cook=startProductionWork(state,'cook-emberwash-copperback',{stationTags:['kitchen']});
 assert.equal(cook.ok,true,JSON.stringify(cook.data));
 advanceWorldTime(state,cook.data.task.durationSeconds);
 assert.equal(reconcileProductionWork(state)[0].ok,true);
 const portion=state.player.inventory.find(i=>i.id==='item-emberwash-cooked-lizard');
 assert.equal(portion.consumption.mode,'direct');
 assert.equal(portion.provenance[0].data.inputSources[0].provenance[0].type,'wildlifeCapture');
 assert.ok(state.player.inventory.some(i=>i.id==='item-emberwash-small-lizard-skin'));
 assert.deepEqual(getProductionDefinition('craft-emberwash-lizard-dustwrap').outputs,getProductionDefinition('craft-emberwash-dustwrap-repair-kit').outputs);
});

test('Sunscale, Reed Crab and Moss-Shell Snail collection and cooking use living stock and real provenance',()=>{
 for(const [place,id,pop,cap,quantity,prof,tools,recipe,food,byproduct,byQuantity] of [
 ['south-redstone-reach','source-south-redstone-sunscale-handcatch','population-south-redstone-sunscale-lizards',7,1,'gathering',[],'cook-redstone-sunscale','item-redstone-cooked-sunscale','item-redstone-sunscale-skin',1],
 ['west-starfen','source-west-starfen-reed-crab-trap','population-west-starfen-reed-crabs',7,1,'fishing',['fishing'],'cook-starfen-reed-crab','item-starfen-cooked-reed-crab','item-starfen-reed-crab-shell',1],
 ['gloamwood-deep','source-gloamwood-moss-shell-handcatch','population-gloamwood-moss-shell-snails',10,2,'gathering',[],'cook-gloamwood-moss-snails','item-gloamwood-cooked-moss-snail','item-gloamwood-moss-snail-shell',2]
 ]){
  const state=createNewGameState({startingPlaceId:place});
  state.worldTime.totalSeconds=8*3600;
  gainWorkProficiency(state,prof,1);
  const work=startGatheringWork(state,id,{quantity,toolTags:tools});assert.equal(work.ok,true,JSON.stringify(work.data));
  advanceWorldTime(state,work.data.task.durationSeconds);
  assert.equal(reconcileGatheringWork(state,{toolTags:tools})[0].ok,true);
  assert.deepEqual(reconcileGatheringWork(state),[]);
  assert.equal(getPopulationAvailability(state,pop).availableUnits,cap-quantity);
  assert.equal(state.activeBattle,null);
  const source=getCanonicalGatheringSource(id),raw=state.player.inventory.find(i=>i.id===source.outputItemId);
  assert.equal(raw.quantity,quantity);assert.equal(raw.consumption.mode,'processRequired');assert.equal(raw.provenance[0].data.populationId,pop);
  gainWorkProficiency(state,'cooking',1);
  const cook=startProductionWork(state,recipe,{stationTags:['kitchen']});assert.equal(cook.ok,true,JSON.stringify(cook.data));
  advanceWorldTime(state,cook.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
  assert.deepEqual(reconcileProductionWork(state),[]);
  const cooked=state.player.inventory.find(i=>i.id===food);
  assert.equal(cooked.quantity,1);assert.equal(cooked.consumption.mode,'direct');
  assert.ok(cooked.provenance[0].data.inputSources.some(i=>i.provenance.some(p=>p.sourceId===id)));
  assert.equal(state.player.inventory.find(i=>i.id===byproduct).quantity,byQuantity);
 }
 for(const [a,b] of [['craft-redstone-lined-miners-brace','craft-redstone-miners-brace'],['craft-starfen-shell-survey-kit','craft-starfen-marsh-survey-kit'],['process-gloamwood-shell-sealant','process-gloamwood-candle-resin-sealant']])assert.deepEqual(getProductionDefinition(a).outputs,getProductionDefinition(b).outputs);
});

test('detached scutes, abandoned silk and beetle casings retain species provenance without consuming wildlife',()=>{
 for(const [place,id,pop,cap,quota,seconds,recipe,output] of [
 ['headwater-lower-vale','source-headwater-detached-turtle-scutes','population-headwater-moss-shell-turtles',5,2,21600,'process-headwater-scute-toggle','item-headwater-scute-toggle-set'],
 ['lower-deepvein-echoing-shelf','source-lower-deepvein-abandoned-silk','population-lower-deepvein-pale-threadspiders',5,3,10800,'process-lower-deepvein-pale-silk-cord','item-lower-deepvein-pale-silk-cord'],
 ['sunken-archive','source-sunken-archive-abandoned-silk','population-sunken-archive-threadspiders',4,2,14400,'process-starfen-archive-silk-binding','item-starfen-archive-silk-binding'],
 ['emberwash-north-wash','source-emberwash-glasswing-exuviae','population-emberwash-glasswing-beetles',10,4,10800,'process-emberwash-glasswing-flakes','item-emberwash-glasswing-flakes']
 ]){
    const state=createNewGameState({startingPlaceId:place});
    state.worldTime.totalSeconds=0;
    gainWorkProficiency(state,'gathering',1);
    const work=startGatheringWork(state,id,{quantity:2});assert.equal(work.ok,true,JSON.stringify(work.data));
    advanceWorldTime(state,work.data.task.durationSeconds);assert.equal(reconcileGatheringWork(state)[0].ok,true);
    assert.deepEqual(reconcileGatheringWork(state),[]);
    assert.equal(getPopulationAvailability(state,pop).availableUnits,cap);
    assert.equal(getGatheringSourceAvailability(state,id).availableUnits,quota-2);
    const raw=state.player.inventory.find(i=>i.id===getCanonicalGatheringSource(id).outputItemId);
    assert.equal(raw.provenance[0].type,'wildlifeShed');assert.equal(raw.provenance[0].data.populationId,pop);
    assert.equal(raw.consumption.mode,'nonFood');assert.equal(state.activeBattle,null);
    gainWorkProficiency(state,'crafting',2);
    const make=startProductionWork(state,recipe,{stationTags:['workshop']});assert.equal(make.ok,true,JSON.stringify(make.data));
    advanceWorldTime(state,make.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
    assert.ok(state.player.inventory.find(i=>i.id===output).provenance[0].data.inputSources.some(i=>i.provenance.some(p=>p.type==='wildlifeShed')));
    if (id==='source-sunken-archive-abandoned-silk'||id==='source-emberwash-glasswing-exuviae'){
        const downstream=id==='source-sunken-archive-abandoned-silk'?'craft-starfen-silk-waterproof-wrap':'process-emberwash-glasswing-abrasion-plate';
        const def=getProductionDefinition(downstream);
        gainWorkProficiency(state,'crafting',4);
        for(const input of def.inputs){if(input.itemId!==output)add(state,getProductionItem(input.itemId)??getCanonicalResourceItem(input.itemId),input.quantity);}
        const finish=startProductionWork(state,downstream,{stationTags:['workshop']});assert.equal(finish.ok,true,JSON.stringify(finish.data));
        advanceWorldTime(state,finish.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
        const finished=state.player.inventory.find(i=>i.id===def.outputs[0].itemId);
        assert.ok(finished);assert.ok(!state.player.inventory.some(i=>i.id===output));
        assert.ok(finished.provenance[0].data.inputSources.some(i=>i.provenance.some(pr=>pr.data.inputSources?.some(s=>s.provenance.some(q=>q.type==='wildlifeShed'&&q.data.populationId===pop)))));
        assert.equal(getPopulationAvailability(state,pop).availableUnits,cap);
    }
    advanceWorldTime(state,seconds);assert.equal(getGatheringSourceAvailability(state,id).availableUnits,quota-1);
 }
});
test('small-game capture requires crafted equipped kit, not fishing gear, and yields food and byproducts',()=>{
 for(const [place,id,pop,cap,recipe,food,byproduct] of [
 ['emberwash-saltpan-verge','source-emberwash-dust-hare-capture','population-emberwash-dust-hares',7,'cook-emberwash-dust-hare','item-emberwash-cooked-hare','item-emberwash-hare-pelt'],
 ['emberwash-north-wash','source-emberwash-washrunner-quail-capture','population-emberwash-washrunner-quail',8,'cook-emberwash-washrunner-quail','item-emberwash-cooked-quail','item-emberwash-quail-feathers'],
 ['windscar-saddle','source-waymeet-tarn-duck-capture','population-waymeet-tarn-ducks',7,'cook-waymeet-tarn-duck','item-waymeet-cooked-tarn-duck','item-waymeet-tarn-duck-feathers'],
 ['east-starfen','source-east-starfen-fen-duck-capture','population-east-starfen-fen-ducks',6,'cook-starfen-fen-duck','item-starfen-cooked-fen-duck','item-starfen-fen-duck-feathers']
 ]){
    const state=createNewGameState({startingPlaceId:place});
    state.worldTime.totalSeconds=8*3600;
    gainWorkProficiency(state,'gathering',2);
    assert.equal(startGatheringWork(state,id,{toolTags:['fishing']}).ok,false);
    const kitRecipe=getProductionDefinition('craft-emberwash-small-game-kit');
    // Manufacture the cord rather than fabricate a raw-resource fixture for a processed item.
    gainWorkProficiency(state,'crafting',1);
    add(state,getCanonicalResourceItem('item-emberwash-cinderbrush-fiber'),5);
    for(let i=0;i<2;i++){
        const cord=startProductionWork(state,'process-emberwash-cinderbrush-cord',{stationTags:['workshop']});
        assert.equal(cord.ok,true,JSON.stringify(cord.data));
        advanceWorldTime(state,cord.data.task.durationSeconds);
        assert.equal(reconcileProductionWork(state)[0].ok,true);
    }
    const make=startProductionWork(state,kitRecipe.id,{stationTags:['workshop']});assert.equal(make.ok,true,JSON.stringify(make.data));
    advanceWorldTime(state,make.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
    assert.match(equipItem(state,'Small-Game Capture Kit'),/Equipped Small-Game Capture Kit/);
    const work=startGatheringWork(state,id);assert.equal(work.ok,true,JSON.stringify(work.data));
    assert.ok(work.data.task.durationSeconds>60);
    advanceWorldTime(state,work.data.task.durationSeconds);assert.equal(reconcileGatheringWork(state)[0].ok,true);
    assert.deepEqual(reconcileGatheringWork(state),[]);
    assert.equal(getPopulationAvailability(state,pop).availableUnits,cap-1);
    assert.equal(state.activeBattle,null);
    const raw=state.player.inventory.find(i=>i.id===getCanonicalGatheringSource(id).outputItemId);
    assert.equal(raw.provenance[0].type,'wildlifeCapture');assert.equal(raw.provenance[0].data.populationId,pop);
    gainWorkProficiency(state,'cooking',2);
    const cook=startProductionWork(state,recipe,{stationTags:['kitchen']});assert.equal(cook.ok,true,JSON.stringify(cook.data));
    advanceWorldTime(state,cook.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
    assert.ok(state.player.inventory.some(i=>i.id===food));assert.ok(state.player.inventory.some(i=>i.id===byproduct));
 }
});

test('ten aquatic sources debit their exact local living stocks without combat',()=>{
 for(const [place,id,pop,capacity] of [
 ['headwater-lower-vale','source-headwater-coldstream-trout-run','population-headwater-coldstream-trout',12],
 ['great-mere-westshore','source-great-mere-silver-perch-shoal','population-great-mere-silver-perch',12],
 ['great-mere-westshore','source-great-mere-reed-pike-dropoff','population-great-mere-reed-pike',4],
 ['starfen-lower-delta','source-delta-brackish-eel-channel','population-delta-brackish-reed-eels',12],
 ['lower-deepvein-echoing-shelf','source-lower-deepvein-threadfin-pool','population-lower-deepvein-threadfin',10],
 ['waymeet-south-marches','source-waymeet-moor-char-burn','population-waymeet-moor-char',11],
 ['west-starfen','source-west-starfen-fen-mussel-bed','population-west-starfen-pearl-mussels',10],
 ['west-starfen','source-west-starfen-reed-eel-channel','population-west-starfen-reed-eels',9],
 ['timbercross-landing','source-timbercross-bronze-dace-run','population-timbercross-bronze-dace',12],
 ['west-starfen','source-west-starfen-silverfin-water','population-west-starfen-silverfin',10]
 ]){
    const state=createNewGameState({startingPlaceId:place});
    state.worldTime.totalSeconds=8*3600;
    gainWorkProficiency(state,'fishing',3);
    const source=getCanonicalGatheringSource(id);
    assert.equal(source.populationId,pop);
    assert.equal(getCanonicalPopulation(pop).placeId,place);
    assert.equal(startGatheringWork(state,id).ok,false);
    const work=startGatheringWork(state,id,{quantity:2,toolTags:['fishing']});assert.equal(work.ok,true,JSON.stringify(work.data));
    advanceWorldTime(state,work.data.task.durationSeconds);
    assert.equal(reconcileGatheringWork(state,{toolTags:['fishing']})[0].ok,true);
    assert.deepEqual(reconcileGatheringWork(state),[]);
    assert.equal(getPopulationAvailability(state,pop).availableUnits,capacity-2);
    const raw=state.player.inventory.find(i=>i.id===source.outputItemId);
    assert.equal(raw.quantity,2);assert.equal(raw.provenance[0].type,'fishing');assert.equal(raw.provenance[0].data.populationId,pop);
    assert.equal(state.activeBattle,null);
    if(id==='source-west-starfen-reed-eel-channel'){
       gainWorkProficiency(state,'cooking',1);
       const cook=startProductionWork(state,'cook-starfen-freshwater-reed-eel',{stationTags:['kitchen']});assert.equal(cook.ok,true,JSON.stringify(cook.data));
       advanceWorldTime(state,cook.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
       const food=state.player.inventory.find(i=>i.id==='item-starfen-cooked-reed-eel');
       assert.equal(food.quantity,2);assert.equal(food.consumption.mode,'direct');
       assert.equal(food.provenance[0].data.inputSources[0].provenance[0].data.populationId,pop);
    }
 }
});
test('Reedcrown pearl extraction consumes only island mussels and is limited by slow living-stock regeneration',()=>{
 const state=createNewGameState({startingPlaceId:'reedcrown-isle'});
 const id='source-great-mere-cloudwater-pearl-bed',pop='population-reedcrown-pearl-mussels',shore='population-great-mere-cloudwater-mussels';
 gainWorkProficiency(state,'fishing',3);
 assert.equal(getPopulationAvailability(state,pop).availableUnits,3);
 assert.equal(getPopulationAvailability(state,shore).availableUnits,12);
 const work=startGatheringWork(state,id,{quantity:2,toolTags:['fishing']});assert.equal(work.ok,true,JSON.stringify(work.data));
 advanceWorldTime(state,work.data.task.durationSeconds);assert.equal(reconcileGatheringWork(state,{toolTags:['fishing']})[0].ok,true);
 assert.deepEqual(reconcileGatheringWork(state),[]);
 assert.equal(getPopulationAvailability(state,pop).availableUnits,1);
 assert.equal(getPopulationAvailability(state,shore).availableUnits,12);
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
 const pearl=state.player.inventory.find(i=>i.id==='item-great-mere-cloudwater-pearl');
 assert.equal(pearl.quantity,2);assert.equal(pearl.provenance[0].data.populationId,pop);
 assert.ok(!state.player.inventory.some(i=>i.id==='item-great-mere-cloudwater-mussel'));
 advanceWorldTime(state,21600);
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,1);
 const second=startGatheringWork(state,id,{toolTags:['fishing']});assert.equal(second.ok,true);
 advanceWorldTime(state,second.data.task.durationSeconds);assert.equal(reconcileGatheringWork(state,{toolTags:['fishing']})[0].ok,true);
 assert.equal(getPopulationAvailability(state,pop).availableUnits,0);
 assert.equal(getPopulationAvailability(state,shore).availableUnits,12);
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
});
test('Reed Pike respects daylight window and the lower living stock limit',()=>{
 const state=createNewGameState({startingPlaceId:'great-mere-westshore'});
 const id='source-great-mere-reed-pike-dropoff';
 gainWorkProficiency(state,'fishing',3);
 state.worldTime.totalSeconds=12*3600;
 assert.equal(startGatheringWork(state,id,{toolTags:['fishing']}).ok,false);
 state.worldTime.totalSeconds=24*3600+8*3600;
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,4);
 assert.equal(startGatheringWork(state,id,{quantity:5,toolTags:['fishing']}).ok,false);
});


test('all canonical fishing sources are population-linked and duck feathers have executable ordinary sinks',()=>{
 const independent=listCanonicalGatheringSources().filter(s=>s.type==='fishing'&&!s.populationId).map(s=>s.id).sort();
 assert.deepEqual(independent,[]);
 for(const [place,recipe,feather,output] of [
 ['windscar-saddle','craft-waymeet-feather-padded-pack-mat','item-waymeet-tarn-duck-feathers','item-waymeet-sedge-pack-mat'],
 ['east-starfen','craft-starfen-duck-feather-survey-kit','item-starfen-fen-duck-feathers','item-starfen-marsh-survey-kit']
 ]){
  const state=createNewGameState({startingPlaceId:place});
  gainWorkProficiency(state,'crafting',3);
  const definition=getProductionDefinition(recipe);
  assert.ok(definition.inputs.some(i=>i.itemId===feather));
  for(const input of definition.inputs){add(state,getProductionItem(input.itemId)??getCanonicalResourceItem(input.itemId),input.quantity);}
  const work=startProductionWork(state,recipe,{stationTags:['workshop']});assert.equal(work.ok,true,JSON.stringify(work.data));
  advanceWorldTime(state,work.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
  assert.ok(state.player.inventory.some(i=>i.id===output));
  assert.ok(!state.player.inventory.some(i=>i.id===feather));
 }
 for(const [place,id] of [['windscar-saddle','source-waymeet-tarn-duck-capture'],['east-starfen','source-east-starfen-fen-duck-capture']]){
  const state=createNewGameState({startingPlaceId:place});state.worldTime.totalSeconds=23*3600;
  gainWorkProficiency(state,'gathering',2);
  assert.equal(startGatheringWork(state,id,{toolTags:['trapping']}).ok,false);
 }
});


test('detached arthropod sources respect place and finite quota without adding combat targets',()=>{
 for(const [place,id,pop,quota] of [['sunken-archive','source-sunken-archive-abandoned-silk','population-sunken-archive-threadspiders',2],['emberwash-north-wash','source-emberwash-glasswing-exuviae','population-emberwash-glasswing-beetles',4]]){
  const wrong=createNewGameState({startingPlaceId:'west-starfen'});gainWorkProficiency(wrong,'gathering',1);
  assert.equal(startGatheringWork(wrong,id).ok,false);
  const state=createNewGameState({startingPlaceId:place});gainWorkProficiency(state,'gathering',1);
  const population=getCanonicalPopulation(pop);assert.equal(getCanonicalSpecies(population.speciesId).encounterTemplateId,null);
  const work=startGatheringWork(state,id,{quantity:quota});assert.equal(work.ok,true,JSON.stringify(work.data));
  advanceWorldTime(state,work.data.task.durationSeconds);assert.equal(reconcileGatheringWork(state)[0].ok,true);
  assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
  assert.equal(startGatheringWork(state,id).ok,false);
  assert.equal(getPopulationAvailability(state,pop).availableUnits,population.capacity);
  assert.equal(state.activeBattle,null);
 }
});


test('Silverfin preserves its local fishery and both existing meal chains, without debiting neighboring stocks',()=>{
 const id='source-west-starfen-silverfin-water',pop='population-west-starfen-silverfin',eel='population-west-starfen-reed-eels',mussel='population-west-starfen-pearl-mussels';
 const state=createNewGameState({startingPlaceId:'west-starfen'});state.worldTime.totalSeconds=4*3600;
 const source=getCanonicalGatheringSource(id),population=getCanonicalPopulation(pop),species=getCanonicalSpecies(population.speciesId);
 assert.equal(source.populationId,pop);assert.equal(source.outputItemId,'item-starfen-silverfin');assert.equal(source.capacity,10);
 assert.equal(species.familyId,'family-silverfin');assert.equal(species.ecosystem,'fish');assert.equal(species.encounterTemplateId,null);
 assert.equal(getGatheringSourceAvailability(state,id).active,false);
 assert.equal(startGatheringWork(state,id,{toolTags:['fishing']}).ok,false);
 advanceWorldTime(state,3600);assert.equal(getGatheringSourceAvailability(state,id).active,true);
 assert.equal(startGatheringWork(state,id).ok,false);
 const beforeEel=getPopulationAvailability(state,eel).availableUnits,beforeMussel=getPopulationAvailability(state,mussel).availableUnits;
 const work=startGatheringWork(state,id,{quantity:2,toolTags:['fishing']});assert.equal(work.ok,true,JSON.stringify(work.data));
 advanceWorldTime(state,work.data.task.durationSeconds);assert.equal(reconcileGatheringWork(state,{toolTags:['fishing']})[0].ok,true);assert.deepEqual(reconcileGatheringWork(state),[]);
 assert.equal(getGatheringSourceAvailability(state,id).availableUnits,8);assert.equal(getPopulationAvailability(state,pop).availableUnits,8);
 const raw=state.player.inventory.find(i=>i.id===source.outputItemId);assert.equal(raw.quantity,2);assert.equal(raw.valueCoin,11);assert.equal(raw.consumption.mode,'processRequired');assert.equal(raw.consumption.hazard,'pathogenRisk');assert.equal(raw.provenance[0].data.speciesId,species.id);
 assert.equal(startGatheringWork(state,id,{quantity:9,toolTags:['fishing']}).ok,false);
 for(const [recipe,ingredient,output] of [['cook-silverfin-sweetroot-stew','item-elderwood-sweetroot','item-silverfin-sweetroot-stew'],['cook-starfen-bluekelp-broth','item-starfen-bluekelp','item-starfen-bluekelp-broth']]){
  add(state,getCanonicalResourceItem(ingredient),1);
  const cook=startProductionWork(state,recipe,{stationTags:['kitchen']});assert.equal(cook.ok,true,JSON.stringify(cook.data));
  advanceWorldTime(state,cook.data.task.durationSeconds);assert.equal(reconcileProductionWork(state)[0].ok,true);
  const meal=state.player.inventory.find(i=>i.id===output);assert.equal(meal.quantity,2);assert.equal(meal.consumption.mode,'direct');
  assert.ok(meal.provenance[0].data.inputSources.some(s=>s.provenance.some(pr=>pr.type==='fishing'&&pr.data.populationId===pop&&pr.data.speciesId===species.id)));
 }
 assert.ok(!state.player.inventory.some(i=>i.id===source.outputItemId));assert.equal(state.activeBattle,null);
 assert.equal(getPopulationAvailability(state,eel).availableUnits,beforeEel);assert.equal(getPopulationAvailability(state,mussel).availableUnits,beforeMussel);
 advanceWorldTime(state,1800);assert.equal(getGatheringSourceAvailability(state,id).availableUnits,10);assert.equal(getPopulationAvailability(state,pop).availableUnits,10);
 state.worldTime.totalSeconds=21*3600;assert.equal(getGatheringSourceAvailability(state,id).active,false);assert.equal(startGatheringWork(state,id,{toolTags:['fishing']}).ok,false);
});
