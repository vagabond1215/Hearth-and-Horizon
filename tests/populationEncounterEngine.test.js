import test from 'node:test';
import assert from 'node:assert/strict';

import { createDeferredAdvancedEnemies, createSeedEnemies } from '../js/text/data/seedEntities.js';
import { getCanonicalSpecies, getCanonicalPopulation } from '../js/text/data/ecologyRegistry.js';
import { getPlace } from '../js/text/data/places.js';
import { createNewGameState } from '../js/text/gameState.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { performPlayerAttack } from '../js/text/systems/combatActionEngine.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { consumePopulationUnits, getPopulationAvailability } from '../js/text/systems/ecologyEngine.js';
import {
    listPopulationEncounterOptions,
    startPopulationEncounter,
} from '../js/text/systems/populationEncounterEngine.js';

function elderwoodState() {
    const state = createNewGameState({ nationId: 'thornwall' });
    const place = getPlace('west-elderwood');
    const moved = setPositionAndDiscover(state, place.id, place.coordinateSystem.start);
    assert.equal(moved.ok, true, moved.reason);
    return state;
}

test('deliberate wildlife tracking exposes non-hostile encounter-backed populations without converting hostile ecology into hunt targets', () => {
    const state = elderwoodState();
    const options = listPopulationEncounterOptions(state, { includeInactive: true, includeDepleted: true });

    assert.ok(options.some((entry) => entry.speciesId === 'species-brush-hare'));
    assert.ok(options.some((entry) => entry.speciesId === 'species-elderwood-barkboar'));
    assert.equal(options.some((entry) => entry.speciesId === 'species-mossback-goblin'), false);
    assert.ok(options.every((entry) => ['passive', 'wary', 'territorial'].includes(entry.aggression)));
});

test('starting a population encounter records its ecology source without depleting the population before victory', () => {
    const state = elderwoodState();
    const before = getPopulationAvailability(state, 'population-west-elderwood-brush-hare');
    assert.equal(before.availableUnits, 8);

    const started = startPopulationEncounter(state, 'Brush Hare', { rng: () => 0 });

    assert.equal(started.ok, true, started.display?.text);
    assert.equal(state.activeBattle.source, 'population');
    assert.equal(state.activeBattle.sourcePopulationId, 'population-west-elderwood-brush-hare');
    assert.equal(state.activeBattle.sourceSpeciesId, 'species-brush-hare');
    assert.equal(state.activeBattle.sourcePopulationConsumed, false);
    assert.equal(getPopulationAvailability(state, 'population-west-elderwood-brush-hare').availableUnits, 8);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('victory consumes one population unit exactly once and still creates ordinary body recovery', () => {
    const state = elderwoodState();
    const started = startPopulationEncounter(state, 'population-west-elderwood-brush-hare', { rng: () => 0 });
    assert.equal(started.ok, true, started.display?.text);

    const coinBefore = state.player.wallet.coin;
    const enemy = state.activeBattle.combatants.find((entry) => entry.type === 'enemy');
    enemy.resources.hp = 1;

    const result = performPlayerAttack(state);
    assert.match(result, /Battle: victory/);
    assert.equal(state.activeBattle.sourcePopulationConsumed, true);
    assert.equal(state.activeBattle.rewards.coin, 0);
    assert.equal(state.player.wallet.coin, coinBefore);
    assert.equal(state.activeBattle.rewards.populationConsumption.populationId, 'population-west-elderwood-brush-hare');
    assert.equal(state.activeBattle.rewards.populationConsumption.remaining, 7);
    assert.equal(getPopulationAvailability(state, 'population-west-elderwood-brush-hare').availableUnits, 7);
    assert.equal(state.activeBattle.rewards.resourceOpportunities.length, 1);
    assert.equal(state.activeBattle.rewards.resourceOpportunities[0].type, 'body');

    const afterFirstResolution = getPopulationAvailability(state, 'population-west-elderwood-brush-hare').availableUnits;
    assert.equal(afterFirstResolution, 7);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('depleted populations cannot create new deliberate wildlife encounters', () => {
    const state = elderwoodState();
    const depleted = consumePopulationUnits(state, 'population-west-elderwood-brush-hare', 8);
    assert.equal(depleted.ok, true);
    assert.equal(getPopulationAvailability(state, 'population-west-elderwood-brush-hare').availableUnits, 0);

    const started = startPopulationEncounter(state, 'Brush Hare', { rng: () => 0 });
    assert.equal(started.ok, false);
    assert.equal(started.code, 'population-encounter.depleted');
    assert.equal(state.activeBattle, null);
});

test('malformed optional population source metadata is rejected by active-battle persistence validation', () => {
    const state = elderwoodState();
    const started = startPopulationEncounter(state, 'Brush Hare', { rng: () => 0 });
    assert.equal(started.ok, true);
    state.activeBattle.sourcePopulationConsumed = 'no';

    const issues = validateCurrentGameStateStructure(state);
    assert.ok(issues.some((issue) => issue.includes('sourcePopulationConsumed must be boolean')));
});

test('Windfang is an explicitly named hostile hunt, not a forced road spawn or default hunt',()=>{
    const state=createNewGameState({nationId:'brasshaven'});
    const place=getPlace('coppergrass-steppe');
    assert.equal(place.spawnRules.length,0);
    assert.equal(setPositionAndDiscover(state,place.id,place.coordinateSystem.start).ok,true);
    const options=listPopulationEncounterOptions(state);
    const windfang=options.find(entry=>entry.speciesId==='species-coppergrass-windfang');
    assert.equal(windfang.aggression,'hostile');
    assert.equal(windfang.availableUnits,4);
    assert.equal(startPopulationEncounter(state,'').ok,false);
    assert.equal(state.activeBattle,null);
    const result=startPopulationEncounter(state,'Coppergrass Windfang',{rng:()=>0});
    assert.equal(result.ok,true,result.display?.text);
    assert.equal(state.activeBattle.sourcePopulationId,windfang.populationId);
    assert.equal(getPopulationAvailability(state,windfang.populationId).availableUnits,4);
    const enemy=state.activeBattle.combatants.find(entry=>entry.type==='enemy');
    enemy.resources.hp=1;
    assert.match(performPlayerAttack(state),/Battle: victory/);
    assert.equal(state.activeBattle.rewards.coin,0);
    assert.equal(getPopulationAvailability(state,windfang.populationId).availableUnits,3);
    assert.equal(state.activeBattle.rewards.resourceOpportunities[0].type,'body');
});

test('Mereplate is a named optional shore hunt, not a default or island encounter',()=>{
    const state=createNewGameState({nationId:'mistmere'});
    const shore=getPlace('great-mere-westshore');
    assert.equal(shore.spawnRules.length,0);
    assert.equal(setPositionAndDiscover(state,shore.id,shore.coordinateSystem.start).ok,true);
    assert.ok(listPopulationEncounterOptions(state).some(entry=>entry.speciesId==='species-great-mere-crayback'));
    assert.equal(startPopulationEncounter(state,'').ok,false);
    assert.equal(state.activeBattle,null);
    const started=startPopulationEncounter(state,'Mereplate Crayback',{rng:()=>0});
    assert.equal(started.ok,true,started.display?.text);
    assert.equal(state.activeBattle.sourcePopulationId,'population-great-mere-crayback');
    assert.equal(getPopulationAvailability(state,'population-great-mere-crayback').availableUnits,3);
    state.activeBattle.combatants.find(entry=>entry.type==='enemy').resources.hp=1;
    assert.match(performPlayerAttack(state),/Battle: victory/);
    assert.equal(state.activeBattle.rewards.coin,0);
    assert.equal(getPopulationAvailability(state,'population-great-mere-crayback').availableUnits,2);
    const island=createNewGameState({nationId:'mistmere'});
    const place=getPlace('reedcrown-isle');
    assert.equal(setPositionAndDiscover(island,place.id,place.coordinateSystem.start).ok,true);
    assert.equal(startPopulationEncounter(island,'Mereplate Crayback').ok,false);
});

test('four mid-band creatures are deliberate named hunts only, with no automatic travel spawn',()=>{
 for(const [slug,name,placeId,level,capacity] of [["waymeet-cairnveil-hound","Cairnveil Hound","waymeet-south-marches",28,2],["emberwash-saltglass-scorpion","Saltglass Scorpion","emberwash-saltpan-verge",26,3],["deepvein-loomspider","Deepvein Loomspider","lower-deepvein-echoing-shelf",33,3],["delta-tideplate-crab","Tideplate Crab","starfen-brackish-coast",36,3]]){
    const state=createNewGameState({nationId:'thornwall'});
    const place=getPlace(placeId);
    assert.equal(place.spawnRules.length,0);
    assert.equal(setPositionAndDiscover(state,place.id,place.coordinateSystem.start).ok,true);
    const option=listPopulationEncounterOptions(state).find(e=>e.speciesId==='species-'+slug);
    assert.ok(option,slug);assert.equal(option.availableUnits,capacity);
    assert.equal(startPopulationEncounter(state,'').ok,false);
    assert.equal(state.activeBattle,null);
    assert.equal(startPopulationEncounter(state,name,{rng:()=>0}).ok,true);
    assert.equal(state.activeBattle.sourcePopulationId,option.populationId);
    state.activeBattle.combatants.find(e=>e.type==='enemy').resources.hp=1;
    assert.match(performPlayerAttack(state),/Battle: victory/);
    assert.equal(state.activeBattle.rewards.coin,0);
    assert.equal(getPopulationAvailability(state,option.populationId).availableUnits,capacity-1);
    assert.equal(state.activeBattle.rewards.resourceOpportunities[0].type,slug.includes('cairnveil')?'spectralResidue':'body');
 }
});

test('advanced reserved habitats never expose deferred enemies through current travel or hunts',()=>{
 for(const [slug,name,placeId,level,capacity] of [["gloamwood-hollowcap-strider","Hollowcap Strider","gloamwood-deep",44,2,"body",["extract","extract"],["spore-pod","mycelium"]],["ironspine-frostmantle-drake","Frostmantle Drake","ironspine-high-meadow",48,2,"body",["skin","butcher"],["hide","claw"]],["redstone-cindervein-sentinel","Cindervein Sentinel","deepvein-mine",56,1,"salvage",["salvage","salvage"],["fitting","core"]],["coppergrass-stormcrest-roc","Stormcrest Roc","coppergrass-steppe",64,1,"body",["pluck","butcher"],["flight-feather","talon"]],["great-mere-siltglass-leviathan","Siltglass Leviathan","reedcrown-isle",72,1,"body",["butcher","butcher"],["scale","oil"]],["starfen-archive-oathbound","Archive Oathbound","sunken-archive",84,1,"salvage",["salvage","salvage"],["plate","seal"]],["ironspine-whiteout-colossus","Whiteout Colossus","ironspine-high-meadow",92,1,"salvage",["salvage","salvage"],["binding-stone","joint"]]]){
    const state=createNewGameState({nationId:'thornwall'});
    const place=getPlace(placeId);
    assert.equal(setPositionAndDiscover(state,place.id,place.coordinateSystem.start).ok,true);
    const species=getCanonicalSpecies('species-'+slug);
    const population=getCanonicalPopulation('population-'+slug);
    assert.equal(species.encounterTemplateId,null);
    assert.equal(population.capacity,capacity);
    assert.equal(getPopulationAvailability(state,population.id).active,false);
    assert.ok(!createSeedEnemies().some(e=>e.id==='enemy-'+slug));
    assert.ok(!place.spawnRules.some(e=>e.enemyId==='enemy-'+slug));
    assert.ok(!listPopulationEncounterOptions(state,{includeInactive:true,includeDepleted:true}).some(e=>e.speciesId===species.id));
    assert.equal(startPopulationEncounter(state,name).ok,false);
    assert.equal(state.activeBattle,null);
    const template=createDeferredAdvancedEnemies().find(e=>e.id==='enemy-'+slug);
    assert.equal(template.level,level);
    assert.equal(template.coinValue,0);
    assert.equal(template.identity.zoneId,null);
 }
});

test('larger Copperback is optional and separate from ordinary hand-catch wildlife',()=>{
 const state=createNewGameState({nationId:'brasshaven'});
 const place=getPlace('emberwash-north-wash');
 assert.equal(setPositionAndDiscover(state,place.id,place.coordinateSystem.start).ok,true);
 state.worldTime.totalSeconds=8*3600;
 assert.ok(!place.spawnRules.some(e=>e.enemyId==='enemy-emberwash-copperback-giant'));
 const options=listPopulationEncounterOptions(state);
 assert.ok(options.some(e=>e.speciesId==='species-emberwash-copperback-giant'));
 assert.ok(!options.some(e=>e.speciesId==='species-emberwash-copperback-lizard'));
 assert.equal(startPopulationEncounter(state,'Copperback Sun Lizard').ok,false);
 assert.equal(startPopulationEncounter(state,'').ok,false);
 assert.equal(startPopulationEncounter(state,'Copperback Ridge Lizard',{rng:()=>0}).ok,true);
 state.activeBattle.combatants.find(e=>e.type==='enemy').resources.hp=1;
 assert.match(performPlayerAttack(state),/Battle: victory/);
 assert.equal(state.activeBattle.rewards.coin,0);
 assert.equal(getPopulationAvailability(state,'population-emberwash-copperback-giant').availableUnits,2);
 assert.equal(getPopulationAvailability(state,'population-emberwash-copperback-lizards').availableUnits,7);
});
