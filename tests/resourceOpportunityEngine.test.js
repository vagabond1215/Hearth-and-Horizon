import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState } from '../js/text/gameState.js';
import { createSeedEnemies, createDeferredAdvancedEnemies } from '../js/text/data/seedEntities.js';
import { getProductionDefinition, getProductionInputItem } from '../js/text/data/productionCatalog.js';
import { getRegionalSpecies, getRegionalPopulation } from '../js/text/data/regionalEcologyExpansion.js';
import { createEnemy } from '../js/text/entities/entityFactory.js';
import { listSemanticEvents } from '../js/text/systems/semanticEventEngine.js';
import {
    createDefeatedEnemyResourceOpportunity,
    describeResourceOpportunities,
    listResourceOpportunities,
    reconcileResourceRecoveries,
    RESOURCE_OPPORTUNITY_STATUSES,
    startResourceRecovery,
    validateResourceOpportunityState,
} from '../js/text/systems/resourceOpportunityEngine.js';
import { findTimedTask } from '../js/text/systems/timedTaskEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';

function hare() {
    return createEnemy({
        id: 'enemy-test-hare',
        name: 'Test Hare',
        family: 'hare',
        ecosystem: 'beast',
        zoneId: 'west-elderwood',
        level: 1,
        lootTableId: 'starterBeast',
    });
}

function raider() {
    return createEnemy({
        id: 'enemy-test-raider',
        name: 'Test Raider',
        family: 'goblin',
        ecosystem: 'raider',
        zoneId: 'west-elderwood',
        level: 1,
        lootTableId: 'starterGoblin',
    });
}


test('new games initialize an empty versioned resource-opportunity registry', () => {
    const state = createInitialState();

    assert.equal(state.resourceOpportunities.version, 1);
    assert.equal(state.resourceOpportunities.nextSequence, 1);
    assert.deepEqual(state.resourceOpportunities.records, []);
    assert.deepEqual(validateResourceOpportunityState(state.resourceOpportunities), []);
});

test('defeated beasts create body opportunities with recovery actions rather than inventory items', () => {
    const state = createInitialState();
    state.currentPlaceId = 'west-elderwood';

    const result = createDefeatedEnemyResourceOpportunity(state, hare(), { battleId: 'battle-test' });

    assert.equal(result.ok, true);
    assert.equal(result.data.opportunity.id, 'resource-000001');
    assert.equal(result.data.opportunity.type, 'body');
    assert.equal(result.data.opportunity.actions[0].id, 'skin');
    assert.equal(result.data.opportunity.outputs[0].itemId, 'wild-rabbit-hide');
    assert.equal(state.player.inventory.length, 0);
    assert.match(describeResourceOpportunities(state), /Test Hare/);
    const [event] = listSemanticEvents(state, { type: 'resource.opportunity-created' });
    assert.equal(event.data.opportunityId, 'resource-000001');
});

test('skinning exposes tool time proficiency condition and persisted outcome hooks before recovery starts', () => {
    const state = createInitialState();
    const created = createDefeatedEnemyResourceOpportunity(state, hare());
    const opportunityId = created.data.opportunity.id;

    const blocked = startResourceRecovery(state, opportunityId, 'skin');
    assert.equal(blocked.ok, false);
    assert.equal(blocked.code, 'resource.tool-required');
    assert.deepEqual(blocked.data.missingTools, ['cutting']);

    const started = startResourceRecovery(state, opportunityId, 'skin', {
        toolTags: ['cutting'],
        proficiencies: { fieldDressing: 0 },
        rng: () => 0.25,
    });
    assert.equal(started.ok, true);
    assert.equal(started.data.task.durationSeconds, 90);
    assert.equal(started.data.opportunity.actions[0].proficiencyId, 'fieldDressing');
    assert.equal(started.data.opportunity.actions[0].minCondition, 0.15);
    assert.deepEqual(started.data.opportunity.actions[0].outputRolls, [{ outputIndex: 0, roll: 0.25 }]);
});

test('completed recovery uses its persisted outcome roll, produces provenance material, and releases its terminal task after the recovery event', () => {
    const state = createInitialState();
    state.currentPlaceId = 'west-elderwood';
    const created = createDefeatedEnemyResourceOpportunity(state, hare());
    const opportunityId = created.data.opportunity.id;
    const started = startResourceRecovery(state, opportunityId, 'skin', { toolTags: ['cutting'], rng: () => 0 });
    const taskId = started.data.task.id;

    advanceWorldTime(state, 89);
    assert.deepEqual(reconcileResourceRecoveries(state, { rng: () => 1 }), []);
    assert.equal(state.player.inventory.length, 0);

    advanceWorldTime(state, 1);
    const completed = reconcileResourceRecoveries(state, { rng: () => 1 });
    assert.equal(completed.length, 1);
    assert.equal(completed[0].items.length, 1);
    const hide = state.player.inventory.find((item) => item.id === 'wild-rabbit-hide');
    assert.ok(hide);
    assert.equal(hide.provenance[0].type, 'body');
    assert.equal(hide.provenance[0].sourceId, 'enemy-test-hare');
    assert.equal(hide.provenance[0].action, 'skin');
    assert.equal(hide.sinks[0].type, 'trade');
    const opportunity = listResourceOpportunities(state)[0];
    assert.equal(opportunity.status, RESOURCE_OPPORTUNITY_STATUSES.EXHAUSTED);
    assert.equal(opportunity.actions[0].taskId, taskId, 'resource action keeps historical task correlation');
    assert.equal(findTimedTask(state, taskId), null);
    const [event] = listSemanticEvents(state, { type: 'resource.recovery-completed' });
    assert.equal(event.data.taskId, taskId);
    assert.deepEqual(event.data.recoveredItemIds, ['wild-rabbit-hide']);
});

test('persisted failed outcome remains failed even if reconciliation receives a successful fallback rng', () => {
    const state = createInitialState();
    const created = createDefeatedEnemyResourceOpportunity(state, hare());
    const started = startResourceRecovery(state, created.data.opportunity.id, 'skin', { toolTags: ['cutting'], rng: () => 0.9 });
    advanceWorldTime(state, 90);

    const [completed] = reconcileResourceRecoveries(state, { rng: () => 0 });

    assert.equal(completed.items.length, 0);
    assert.equal(state.player.inventory.length, 0);
    assert.equal(findTimedTask(state, started.data.task.id), null);
});

test('raider rewards become searchable carried-inventory opportunities', () => {
    const state = createInitialState();
    const created = createDefeatedEnemyResourceOpportunity(state, raider());

    assert.equal(created.data.opportunity.type, 'carriedInventory');
    assert.equal(created.data.opportunity.actions[0].id, 'search');
    const started = startResourceRecovery(state, created.data.opportunity.id, 'search', { rng: () => 0 });
    assert.equal(started.ok, true);
    assert.equal(started.data.task.durationSeconds, 15);
});

test('recovery records storage failure without materializing an item outside inventory rules and still releases the task', () => {
    const state = createInitialState();
    for (let index = 0; index < 30; index += 1) {
        state.player.inventoryState.containers.inventory.items.push({
            id: `filler-${index}`,
            name: `Filler ${index}`,
            kind: 'misc',
            stackable: false,
            quantity: 1,
        });
    }
    const created = createDefeatedEnemyResourceOpportunity(state, hare());
    const started = startResourceRecovery(state, created.data.opportunity.id, 'skin', { toolTags: ['cutting'], rng: () => 0 });
    advanceWorldTime(state, 90);

    const [completed] = reconcileResourceRecoveries(state);

    assert.equal(completed.items.length, 0);
    assert.equal(completed.failedItems.length, 1);
    assert.match(completed.failedItems[0].reason, /Inventory is full/);
    assert.equal(state.player.inventory.length, 30);
    assert.equal(findTimedTask(state, started.data.task.id), null);
});

test('missing resource-opportunity registry initializes lazily without changing save version', () => {
    const state = createInitialState();
    const versionBefore = state.version;
    delete state.resourceOpportunities;

    const created = createDefeatedEnemyResourceOpportunity(state, hare());

    assert.equal(created.ok, true);
    assert.equal(state.resourceOpportunities.version, 1);
    assert.equal(state.version, versionBefore);
});

test('canonical body recovery retains authored sinks and actual encounter provenance', () => {
    const state = createInitialState();
    state.currentPlaceId = 'west-elderwood';
    const enemy = createEnemy({id:'enemy-elderwood-barkboar',name:'Barkboar',family:'barkboar',ecosystem:'beast',lootTableId:'elderwoodBarkboar'});
    const created = createDefeatedEnemyResourceOpportunity(state, enemy);
    const started = startResourceRecovery(state, created.data.opportunity.id, 'skin', {toolTags:['cutting'],rng:()=>0});
    assert.equal(started.ok,true);
    advanceWorldTime(state,90);
    const [completed] = reconcileResourceRecoveries(state);
    assert.equal(completed.items.length,1);
    const item = state.player.inventory.find(i=>i.id==='item-elderwood-barkboar-hide');
    assert.ok(item);
    assert.ok(item.sinks.some(s=>s.type==='processInput'));
    assert.ok(item.sinks.some(s=>s.type==='repair'));
    assert.equal(item.provenance[0].sourceId,enemy.id);
    assert.equal(item.provenance[0].data.opportunityId,created.data.opportunity.id);
});

test('Rootbound Bramble extraction produces two canonical materials with actual recovery provenance', () => {
    const state = createInitialState();
    state.currentPlaceId = 'gloamwood-deep';
    const enemy = createEnemy({id:'enemy-gloamwood-rootbound-bramble',name:'Rootbound Bramble',family:'rootbound-bramble',ecosystem:'plantoid',level:12,lootTableId:'gloamwoodRootbound'});
    const created = createDefeatedEnemyResourceOpportunity(state, enemy);
    assert.equal(created.ok,true);
    assert.equal(created.data.opportunity.type,'body');
    assert.deepEqual(created.data.opportunity.actions.map(a=>a.id),['extract']);
    const started = startResourceRecovery(state,created.data.opportunity.id,'extract',{toolTags:['cutting'],rng:()=>0});
    assert.equal(started.ok,true);
    advanceWorldTime(state,105);
    const [completed] = reconcileResourceRecoveries(state);
    assert.equal(completed.items.length,2);
    for(const id of ['item-gloamwood-bramble-fiber','item-gloamwood-rootbound-sap']){
        const item=state.player.inventory.find(i=>i.id===id);
        assert.ok(item,id);
        assert.equal(item.provenance[0].sourceId,enemy.id);
        assert.equal(item.provenance[0].action,'extract');
        assert.ok(item.sinks.some(s=>s.type==='processInput'));
    }
    assert.deepEqual(reconcileResourceRecoveries(state),[]);
});

test('Miregel extraction retains canonical material sinks and cannot duplicate outputs', () => {
    const state = createInitialState();
    state.currentPlaceId = 'west-starfen';
    const enemy = createEnemy({id:'enemy-starfen-miregel',name:'Miregel Ooze',family:'miregel',ecosystem:'amorphous',level:11,lootTableId:'starfenMiregel'});
    const created = createDefeatedEnemyResourceOpportunity(state,enemy);
    assert.equal(created.ok,true);
    assert.deepEqual(created.data.opportunity.actions.map(a=>a.id),['extract']);
    const started = startResourceRecovery(state,created.data.opportunity.id,'extract',{toolTags:['cutting'],rng:()=>0});
    assert.equal(started.ok,true);
    advanceWorldTime(state,105);
    const [completed] = reconcileResourceRecoveries(state);
    assert.equal(completed.items.length,2);
    for(const id of ['item-starfen-miregel-gel','item-starfen-miregel-membrane']){
        const item=state.player.inventory.find(i=>i.id===id);
        assert.ok(item,id);
        assert.equal(item.provenance[0].sourceId,enemy.id);
        assert.equal(item.provenance[0].action,'extract');
        assert.ok(item.sinks.some(s=>s.type==='processInput'));
    }
    assert.deepEqual(reconcileResourceRecoveries(state),[]);
});

test('Burrowmaw and Ridge Crawler seed recovery is canonical and exactly once', () => {
    for (const [slug, place, action, level, capacity, raw, recipes] of [
        ['crownfields-burrowmaw','crownfields','extract',4,5,['cuticle','soil-gel'],
            ['process-crownfields-burrowmaw-pad','process-crownfields-flax-packing-pad','craft-crownfields-packing-insert']],
        ['slatewater-ridge-crawler','slatewater-foothills','butcher',9,4,['carapace','abrasive-plate'],
            ['process-slatewater-crawler-plate','process-slatewater-mineral-plate','craft-slatewater-tool-case']],
    ]) {
        const enemy = createSeedEnemies().find(entry => entry.id === 'enemy-' + slug);
        assert.ok(enemy, slug);
        assert.equal(enemy.level, level);
        assert.equal(enemy.coinValue, 0);
        assert.equal(getRegionalSpecies('species-' + slug).encounterTemplateId, enemy.id);
        assert.equal(getRegionalPopulation('population-' + slug).capacity, capacity);
        const state = createInitialState();
        state.currentPlaceId = place;
        const created = createDefeatedEnemyResourceOpportunity(state, enemy);
        assert.equal(created.ok, true);
        assert.deepEqual(created.data.opportunity.actions.map(entry => entry.id), [action]);
        const started = startResourceRecovery(state, created.data.opportunity.id, action, {toolTags:['cutting'], rng:()=>0});
        assert.equal(started.ok, true);
        advanceWorldTime(state, started.data.task.durationSeconds);
        const [completed] = reconcileResourceRecoveries(state, {rng:()=>1});
        assert.equal(completed.items.length, 2);
        const ids = raw.map(part => 'item-' + slug + '-' + part);
        for (const id of ids) {
            const item = state.player.inventory.find(entry => entry.id === id);
            assert.ok(item, id);
            assert.equal(item.provenance[0].type, 'body');
            assert.equal(item.provenance[0].sourceId, enemy.id);
            assert.equal(item.provenance[0].placeId, place);
            assert.equal(item.provenance[0].action, action);
            assert.ok(item.sinks.some(sink => sink.type === 'processInput'));
        }
        assert.deepEqual(reconcileResourceRecoveries(state), []);
        const [hunted, ordinary, finished] = recipes.map(getProductionDefinition);
        assert.deepEqual(hunted.inputs.map(entry => entry.itemId), ids);
        assert.deepEqual(hunted.outputs, ordinary.outputs);
        assert.ok(ordinary.inputs.every(entry => !ids.includes(entry.itemId)));
        assert.ok(finished.inputs.some(entry => entry.itemId === hunted.outputs[0].itemId));
        for (const recipe of [hunted, ordinary, finished]) {
            for (const entry of [...recipe.inputs, ...recipe.outputs]) assert.ok(getProductionInputItem(entry.itemId), entry.itemId);
        }
    }
});

test('Amberwing carcass recovery separates chitin and gland without honey or wax', () => {
    const enemy = createSeedEnemies().find(entry => entry.id === 'enemy-elderwood-amberwing');
    assert.ok(enemy);
    assert.equal(enemy.coinValue, 0);
    assert.equal(enemy.level, 8);
    const state = createInitialState();
    state.currentPlaceId = 'west-elderwood';
    const created = createDefeatedEnemyResourceOpportunity(state, enemy);
    assert.equal(created.ok, true);
    assert.deepEqual(created.data.opportunity.actions.map(entry => entry.id).sort(), ['butcher','extract']);
    for (const [action, part] of [['butcher','chitin'],['extract','venom-gland']]) {
        const started = startResourceRecovery(state, created.data.opportunity.id, action, {toolTags:['cutting'], rng:()=>0});
        assert.equal(started.ok, true);
        advanceWorldTime(state, started.data.task.durationSeconds);
        const [completed] = reconcileResourceRecoveries(state, {rng:()=>1});
        assert.equal(completed.items.length, 1);
        const item = state.player.inventory.find(entry => entry.id === 'item-elderwood-amberwing-' + part);
        assert.ok(item);
        assert.equal(item.provenance[0].type, 'body');
        assert.equal(item.provenance[0].sourceId, enemy.id);
        assert.equal(item.provenance[0].action, action);
        assert.deepEqual(reconcileResourceRecoveries(state), []);
    }
    assert.equal(created.data.opportunity.outputs.length, 2);
    assert.ok(created.data.opportunity.outputs.every(entry => !/honey|wax|comb/.test(entry.itemId)));
});

test('Windfang pelt and fang recovery preserve body provenance and separate skin and butcher',()=>{
    const enemy=createSeedEnemies().find(entry=>entry.id==='enemy-coppergrass-windfang');
    assert.equal(enemy.level,14);
    assert.equal(enemy.coinValue,0);
    const state=createInitialState();
    state.currentPlaceId='coppergrass-steppe';
    const opportunity=createDefeatedEnemyResourceOpportunity(state,enemy);
    assert.equal(opportunity.ok,true);
    assert.deepEqual(opportunity.data.opportunity.actions.map(entry=>entry.id).sort(),['butcher','skin']);
    for(const [action,part] of [['skin','pelt'],['butcher','fang']]){
        const started=startResourceRecovery(state,opportunity.data.opportunity.id,action,{toolTags:['cutting'],rng:()=>0});
        assert.equal(started.ok,true);
        advanceWorldTime(state,started.data.task.durationSeconds);
        const [completed]=reconcileResourceRecoveries(state,{rng:()=>1});
        assert.equal(completed.items.length,1);
        const item=state.player.inventory.find(entry=>entry.id==='item-coppergrass-windfang-'+part);
        assert.ok(item);
        assert.equal(item.provenance[0].type,'body');
        assert.equal(item.provenance[0].sourceId,enemy.id);
        assert.equal(item.provenance[0].placeId,'coppergrass-steppe');
        assert.equal(item.provenance[0].action,action);
        assert.deepEqual(reconcileResourceRecoveries(state),[]);
    }
    const leather=getProductionDefinition('process-coppergrass-windfang-leather');
    const grip=getProductionDefinition('craft-coppergrass-windfang-grip');
    const alternative=getProductionDefinition('craft-coppergrass-fiber-grip');
    assert.ok(leather.inputs.some(entry=>entry.itemId==='item-coppergrass-windfang-pelt'));
    assert.ok(grip.inputs.some(entry=>entry.itemId==='item-coppergrass-windfang-fang'));
    assert.ok(grip.inputs.some(entry=>entry.itemId===leather.outputs[0].itemId));
    assert.deepEqual(grip.outputs,alternative.outputs);
    assert.ok(alternative.inputs.every(entry=>!entry.itemId.includes('windfang')));
    for(const recipe of [leather,grip,alternative]){
        for(const entry of [...recipe.inputs,...recipe.outputs])assert.ok(getProductionInputItem(entry.itemId),entry.itemId);
    }
});

test('Cairnveil residue is neither a body nor construct salvage; stored roll is exactly once',()=>{
 const state=createInitialState();state.currentPlaceId='waymeet-south-marches';
 const enemy=createSeedEnemies().find(e=>e.id==='enemy-waymeet-cairnveil-hound');
 const made=createDefeatedEnemyResourceOpportunity(state,enemy);
 assert.equal(made.data.opportunity.type,'spectralResidue');
 assert.deepEqual(made.data.opportunity.actions.map(a=>a.id),['gather']);
 const started=startResourceRecovery(state,made.data.opportunity.id,'gather',{rng:()=>0});
 assert.equal(started.ok,true);
 advanceWorldTime(state,started.data.task.durationSeconds);
 const [result]=reconcileResourceRecoveries(state,{rng:()=>1});
 assert.equal(result.items.length,1);
 assert.equal(result.items[0].provenance[0].type,'spectralResidue');
 assert.equal(result.items[0].provenance[0].sourceId,enemy.id);
 assert.deepEqual(reconcileResourceRecoveries(state),[]);
});

test('Saltglass, Loomspider and Tideplate canonical body recovery uses authored actions and stored rolls',()=>{
 for(const [slug,name,place,level,capacity,actions,parts] of [["emberwash-saltglass-scorpion","Saltglass Scorpion","emberwash-saltpan-verge",26,3,["butcher","extract"],["carapace","venom-gland"]],["deepvein-loomspider","Deepvein Loomspider","lower-deepvein-echoing-shelf",33,3,["extract","butcher"],["silk-sac","chitin"]],["delta-tideplate-crab","Tideplate Crab","starfen-brackish-coast",36,3,["butcher","butcher"],["shell","meat"]]]){
    const state=createInitialState();state.currentPlaceId=place;
    const enemy=createSeedEnemies().find(e=>e.id==='enemy-'+slug);
    assert.equal(enemy.level,level);assert.equal(enemy.coinValue,0);
    const made=createDefeatedEnemyResourceOpportunity(state,enemy);
    assert.equal(made.data.opportunity.type,'body');
    assert.deepEqual(made.data.opportunity.actions.map(a=>a.id).sort(),[...new Set(actions)].sort());
    for(const action of new Set(actions)){
        const started=startResourceRecovery(state,made.data.opportunity.id,action,{toolTags:['cutting'],rng:()=>0});
        assert.equal(started.ok,true);
        advanceWorldTime(state,started.data.task.durationSeconds);
        const [result]=reconcileResourceRecoveries(state,{rng:()=>1});
        assert.equal(result.items.length,actions.filter(a=>a===action).length);
        assert.deepEqual(reconcileResourceRecoveries(state),[]);
    }
    for(let i=0;i<parts.length;i++){
        const item=state.player.inventory.find(e=>e.id==='item-'+slug+'-'+parts[i]);
        assert.ok(item,parts[i]);assert.equal(item.provenance[0].sourceId,enemy.id);
        assert.equal(item.provenance[0].type,'body');assert.equal(item.provenance[0].action,actions[i]);
        if(parts[i]==='meat'){assert.equal(item.consumption.mode,'processRequired');assert.equal(item.consumption.hazard,'pathogenRisk');}
    }
 }
});

test('unseeded advanced templates have deterministic canonical body and construct salvage recovery',()=>{
 for(const [slug,name,place,level,capacity,type,actions,parts] of [["gloamwood-hollowcap-strider","Hollowcap Strider","gloamwood-deep",44,2,"body",["extract","extract"],["spore-pod","mycelium"]],["ironspine-frostmantle-drake","Frostmantle Drake","ironspine-high-meadow",48,2,"body",["skin","butcher"],["hide","claw"]],["redstone-cindervein-sentinel","Cindervein Sentinel","deepvein-mine",56,1,"salvage",["salvage","salvage"],["fitting","core"]],["coppergrass-stormcrest-roc","Stormcrest Roc","coppergrass-steppe",64,1,"body",["pluck","butcher"],["flight-feather","talon"]],["great-mere-siltglass-leviathan","Siltglass Leviathan","reedcrown-isle",72,1,"body",["butcher","butcher"],["scale","oil"]],["starfen-archive-oathbound","Archive Oathbound","sunken-archive",84,1,"salvage",["salvage","salvage"],["plate","seal"]],["ironspine-whiteout-colossus","Whiteout Colossus","ironspine-high-meadow",92,1,"salvage",["salvage","salvage"],["binding-stone","joint"]]]){
    const state=createInitialState();state.currentPlaceId=place;
    const enemy=createDeferredAdvancedEnemies().find(e=>e.id==='enemy-'+slug);
    const made=createDefeatedEnemyResourceOpportunity(state,enemy);
    assert.equal(made.data.opportunity.type,type);
    assert.deepEqual(made.data.opportunity.actions.map(a=>a.id).sort(),[...new Set(actions)].sort());
    for(const action of new Set(actions)){
        const started=startResourceRecovery(state,made.data.opportunity.id,action,{toolTags:['cutting','salvage'],rng:()=>0});
        assert.equal(started.ok,true);
        advanceWorldTime(state,started.data.task.durationSeconds);
        const [result]=reconcileResourceRecoveries(state,{rng:()=>1});
        assert.equal(result.items.length,actions.filter(a=>a===action).length);
        assert.deepEqual(reconcileResourceRecoveries(state),[]);
    }
    for(let i=0;i<parts.length;i++){
        const item=state.player.inventory.find(e=>e.id==='item-'+slug+'-'+parts[i]);
        assert.ok(item,parts[i]);assert.equal(item.provenance[0].sourceId,enemy.id);
        assert.equal(item.provenance[0].type,type);assert.equal(item.provenance[0].action,actions[i]);
        assert.equal(item.provenance[0].placeId,place);
    }
 }
});
