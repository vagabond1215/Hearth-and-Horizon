import { startAtWorkshop, returnToPlace } from './helpers/workshopFixtures.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { getCanonicalGatheringSource, getCanonicalPopulation, listCanonicalPopulations } from '../js/text/data/ecologyRegistry.js';
import { createInitialState, createNewGameState } from '../js/text/gameState.js';
import { createAccountWithPassword, decodePayload, encodePayload, loadCharacter, saveGame } from '../js/text/save.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { getPopulationAvailability, getGatheringSourceAvailability } from '../js/text/systems/ecologyEngine.js';
import { startGatheringWork, reconcileGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { gainWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { startTravel } from '../js/text/systems/travelEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { findTimedTask, reconcileTimedTasks } from '../js/text/systems/timedTaskEngine.js';
import { findWorkRecord, cancelWorkTask } from '../js/text/systems/workTaskEngine.js';
import { getCanonicalResourceItem } from '../js/text/data/resourceItemRegistry.js';
import { getNation } from '../js/text/data/nations.js';
import { getPlace } from '../js/text/data/places.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { startProductionWork, reconcileProductionWork } from '../js/text/systems/productionEngine.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { hasEquippedToolTag } from '../js/text/systems/equipmentToolEngine.js';

class MemoryStorage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
}

function stateWithPopulationRecord() {
    const state = createInitialState();
    const population = listCanonicalPopulations()[0];
    assert.ok(population);
    const availability = getPopulationAvailability(state, population.id);
    assert.ok(availability);
    return { state, populationId: population.id };
}

function installAccount(name) {
    globalThis.localStorage = new MemoryStorage();
    assert.equal(createAccountWithPassword(name, 'pwd', { persistentLogin: true }).ok, true);
}

test('current schema accepts a non-empty persisted ecology registry', () => {
    const { state, populationId } = stateWithPopulationRecord();
    assert.ok(state.ecology.populations[populationId]);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('current schema rejects malformed ecology child registries and records', () => {
    const { state, populationId } = stateWithPopulationRecord();
    state.ecology.populations[populationId].availableUnits = -1;
    state.ecology.populations['unknown-population'] = {
        id: 'mismatched-id',
        availableUnits: 1,
        lastUpdatedAtWorldSeconds: -1,
    };
    delete state.ecology.gatheringSources;

    const issues = validateCurrentGameStateStructure(state);
    assert.ok(issues.some((issue) => issue.includes(`${populationId}.availableUnits must be a non-negative integer`)));
    assert.ok(issues.some((issue) => issue.includes('unknown-population references unknown definition')));
    assert.ok(issues.some((issue) => issue.includes('unknown-population.id must match its key')));
    assert.ok(issues.some((issue) => issue.includes('unknown-population.lastUpdatedAtWorldSeconds must be a non-negative integer')));
    assert.ok(issues.some((issue) => issue.includes('ecology.gatheringSources must be an object')));
});

test('non-empty ecology state survives current save and load', () => {
    installAccount('Ecology Registry');
    const { state, populationId } = stateWithPopulationRecord();
    state.player.identity.name = 'Ecologykeeper';
    const before = structuredClone(state.ecology.populations[populationId]);
    assert.equal(saveGame(state), true);

    const loaded = loadCharacter('Ecologykeeper');
    assert.ok(loaded);
    assert.deepEqual(loaded.ecology.populations[populationId], before);
    assert.deepEqual(validateCurrentGameStateStructure(loaded, { requireMeta: true }), []);
});

test('load rejects a malformed current ecology registry without repairing it', () => {
    installAccount('Strict Ecology Registry');
    const { state } = stateWithPopulationRecord();
    state.player.identity.name = 'Ecologywarden';
    assert.equal(saveGame(state), true);

    const key = 'hearthHorizonAccounts';
    const registry = decodePayload(globalThis.localStorage.getItem(key));
    const record = registry.accounts[0].characters[0];
    const malformed = decodePayload(record.encodedState);
    malformed.ecology.version = 99;
    delete malformed.ecology.gatheringSources;
    record.encodedState = encodePayload(malformed);
    globalThis.localStorage.setItem(key, encodePayload(registry));

    assert.equal(loadCharacter('Ecologywarden'), null);
    const unchangedRegistry = decodePayload(globalThis.localStorage.getItem(key));
    const unchanged = decodePayload(unchangedRegistry.accounts[0].characters[0].encodedState);
    assert.equal(unchanged.ecology.version, 99);
    assert.equal(Object.hasOwn(unchanged.ecology, 'gatheringSources'), false);
});

test('renewable hive capacity, material provenance and exhausted work survive save and reopen', () => {
    installAccount('Hive Registry');
    const state = createNewGameState({nationId:'thornwall',name:'Combkeeper'});
    assert.equal(startTravel(state,'west-elderwood').ok,true);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    const id = 'source-west-elderwood-amberwing-surplus-comb';
    const started = startGatheringWork(state,id,{quantity:3});
    assert.equal(started.ok,true);
    advanceWorldTime(state,started.data.task.durationSeconds);
    assert.equal(reconcileGatheringWork(state)[0].ok,true);
    assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
    const record = structuredClone(state.ecology.gatheringSources[id]);
    assert.equal(saveGame(state),true);
    const loaded = loadCharacter('Combkeeper');
    assert.ok(loaded);
    assert.deepEqual(loaded.ecology.gatheringSources[id],record);
    assert.deepEqual(reconcileGatheringWork(loaded),[]);
    assert.equal(getGatheringSourceAvailability(loaded,id).availableUnits,0);
    const comb = loaded.player.inventory.find(item=>item.id==='item-elderwood-amberwing-comb');
    assert.equal(comb.quantity,3);
    assert.equal(comb.provenance[0].type,'hive');
    advanceWorldTime(loaded,14400);
    assert.equal(getGatheringSourceAvailability(loaded,id).availableUnits,1);
});

test('ordinary elemental residue pool and material survive a valid current-schema save', () => {
    installAccount('Stonewisp Registry');
    const state = createNewGameState({nationId:'brasshaven',name:'Tracekeeper'});
    assert.equal(startTravel(state,'south-redstone-reach').ok,true);
    assert.equal(advanceActiveActivityToCompletion(state).ok,true);
    const id='source-south-redstone-stonewisp-residue';
    const work=startGatheringWork(state,id,{quantity:2});
    assert.equal(work.ok,true);
    advanceWorldTime(state,work.data.task.durationSeconds);
    assert.equal(reconcileGatheringWork(state)[0].ok,true);
    assert.equal(getGatheringSourceAvailability(state,id).availableUnits,0);
    assert.equal(saveGame(state),true);
    const loaded=loadCharacter('Tracekeeper');
    assert.ok(loaded);
    assert.equal(getGatheringSourceAvailability(loaded,id).availableUnits,0);
    assert.deepEqual(reconcileGatheringWork(loaded),[]);
    const item=loaded.player.inventory.find(entry=>entry.id==='item-redstone-stonewisp-residue');
    assert.equal(item.quantity,2);
    assert.equal(item.provenance[0].type,'elementalResidue');
    assert.equal(item.provenance[0].exceptional,false);
    advanceWorldTime(loaded,21600);
    assert.equal(getGatheringSourceAvailability(loaded,id).availableUnits,1);
});

test('linked Sunscale population and capture quota persist together across current-schema reopen',()=>{
 installAccount('Wildlife Registry');
 const state=createNewGameState({nationId:'brasshaven',name:'Sunscale Forager'});
 assert.equal(startTravel(state,'south-redstone-reach').ok,true);
 assert.equal(advanceActiveActivityToCompletion(state).ok,true);
 const hour=state.worldTime.totalSeconds%86400;
 advanceWorldTime(state,(8*3600-hour+86400)%86400);
 gainWorkProficiency(state,'gathering',1);
 const source='source-south-redstone-sunscale-handcatch',pop='population-south-redstone-sunscale-lizards';
 const work=startGatheringWork(state,source,{quantity:4});assert.equal(work.ok,true,JSON.stringify(work.data));
 advanceWorldTime(state,work.data.task.durationSeconds);
 assert.equal(reconcileGatheringWork(state)[0].ok,true);
 assert.equal(getPopulationAvailability(state,pop).availableUnits,3);
 assert.equal(getGatheringSourceAvailability(state,source).availableUnits,0);
 const saved=structuredClone(state.ecology);
 assert.equal(saveGame(state),true);
 const loaded=loadCharacter('Sunscale Forager');assert.ok(loaded);
 assert.deepEqual(loaded.ecology,saved);assert.deepEqual(reconcileGatheringWork(loaded),[]);
 const raw=loaded.player.inventory.find(i=>i.id==='item-redstone-sunscale-lizard');
 assert.equal(raw.quantity,4);assert.equal(raw.provenance[0].data.populationId,pop);
 advanceWorldTime(loaded,2400);
 assert.equal(getPopulationAvailability(loaded,pop).availableUnits,5);
 assert.equal(getGatheringSourceAvailability(loaded,source).availableUnits,1);
});


// Real account serialization and load, with deterministic engine fixtures rather than browser navigation.
// startingPlaceId is a relocation fixture, not an alternative canonical origin.
function createHarvestFixture(options) {
    const state = createNewGameState(options);
    state.player.identity.startingCity = getPlace(getNation(options.nationId).startingPlaceId).name;
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
    return state;
}
function reopenHarvest(state) {
    const name = state.player.identity.name;
    const time = state.worldTime.totalSeconds;
    assert.equal(saveGame(state), true);
    const loaded = loadCharacter(name);
    assert.ok(loaded, name);
    assert.equal(loaded.worldTime.totalSeconds, time);
    assert.deepEqual(validateCurrentGameStateStructure(loaded, { requireMeta: true }), []);
    return loaded;
}

function rawQuantity(state, itemId) {
    return state.player.inventory.filter(i => i.id === itemId).reduce((total, i) => total + i.quantity, 0);
}

function assertHarvestProvenance(state, source, quantity) {
    const raw = state.player.inventory.find(i => i.id === source.outputItemId);
    assert.ok(raw);
    assert.equal(rawQuantity(state, source.outputItemId), quantity);
    const provenance = raw.provenance[0];
    assert.equal(provenance.type, source.type);
    assert.equal(provenance.sourceId, source.id);
    assert.equal(provenance.placeId, source.placeId);
    assert.equal(provenance.action, source.action);
    assert.equal(provenance.data.populationId, source.populationId);
    assert.equal(provenance.data.speciesId, getCanonicalPopulation(source.populationId).speciesId);
    assert.equal(provenance.data.units, quantity);
    return structuredClone(raw.provenance);
}

test('all four detached material quotas persist independently of living wildlife and replenish on the original fictional-time boundary', () => {
    for (const id of [
        'source-headwater-detached-turtle-scutes',
        'source-lower-deepvein-abandoned-silk',
        'source-sunken-archive-abandoned-silk',
        'source-emberwash-glasswing-exuviae',
    ]) {
        const source = getCanonicalGatheringSource(id);
        const pop = getCanonicalPopulation(source.populationId);
        installAccount('Detached ' + id);
        let state = createHarvestFixture({ name: 'Material Keeper', startingPlaceId: source.placeId, startWorldTimeSeconds: 8 * 3600 });
        gainWorkProficiency(state, 'gathering', 1);
        assert.equal(getPopulationAvailability(state, pop.id).availableUnits, pop.capacity);
        const work = startGatheringWork(state, id, { quantity: source.capacity });
        assert.equal(work.ok, true, JSON.stringify(work.data));
        const half = Math.floor(work.data.task.durationSeconds / 2);
        advanceWorldTime(state, half);
        const activeTask = structuredClone(findTimedTask(state, work.data.task.id));
        const activeWork = structuredClone(findWorkRecord(state, work.data.work.id));
        state = reopenHarvest(state);
        assert.deepEqual(findTimedTask(state, activeTask.id), activeTask);
        assert.deepEqual(findWorkRecord(state, activeWork.id), activeWork);
        assert.equal(rawQuantity(state, source.outputItemId), 0);
        assert.equal(getGatheringSourceAvailability(state, id).availableUnits, source.capacity);
        assert.deepEqual(reconcileGatheringWork(state), []);
        assert.equal(startGatheringWork(state, id).ok, false, 'duplicate active gathering must be blocked');

        advanceWorldTime(state, work.data.task.durationSeconds - half);
        const completed = reconcileGatheringWork(state);
        assert.equal(completed.length, 1);
        assert.equal(completed[0].ok, true);
        assert.equal(findWorkRecord(state, activeWork.id).status, 'completed');
        assert.equal(findTimedTask(state, activeTask.id), null);
        assert.equal(getGatheringSourceAvailability(state, id).availableUnits, 0);
        assert.equal(getPopulationAvailability(state, pop.id).availableUnits, pop.capacity);
        const provenance = assertHarvestProvenance(state, source, source.capacity);
        const pool = structuredClone(state.ecology.gatheringSources[id]);
        const interval = source.regeneration.everySeconds;
        advanceWorldTime(state, interval - 1);
        state = reopenHarvest(state);
        assert.deepEqual(state.ecology.gatheringSources[id], pool);
        assert.deepEqual(reconcileGatheringWork(state), []);
        assert.equal(getGatheringSourceAvailability(state, id).availableUnits, 0);
        assert.deepEqual(state.player.inventory.find(i => i.id === source.outputItemId).provenance, provenance);
        advanceWorldTime(state, 1);
        assert.equal(getGatheringSourceAvailability(state, id).availableUnits, 1);
        assert.equal(getPopulationAvailability(state, pop.id).availableUnits, pop.capacity);
        assert.equal(rawQuantity(state, source.outputItemId), source.capacity);
    }
});

test('crafted equipped capture kit and due-but-unresolved quail harvest reopen and resolve exactly once', () => {
    installAccount('Capture Kit Registry');
    let state = createHarvestFixture({ nationId: 'brasshaven', name: 'Kit Keeper', startingPlaceId: 'emberwash-north-wash', startWorldTimeSeconds: 8 * 3600 });
    const source = getCanonicalGatheringSource('source-emberwash-washrunner-quail-capture');
    const pop = getCanonicalPopulation(source.populationId);
    gainWorkProficiency(state, 'gathering', 1);
    gainWorkProficiency(state, 'crafting', 1);
    assert.equal(startGatheringWork(state, source.id).ok, false);
    assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', { ...getCanonicalResourceItem('item-emberwash-cinderbrush-fiber'), quantity: 5 }).ok, true);
    state.player.keyItems.push('pattern-process-emberwash-cinderbrush-cord', 'pattern-craft-emberwash-small-game-kit');
    for (const recipe of ['process-emberwash-cinderbrush-cord', 'process-emberwash-cinderbrush-cord', 'craft-emberwash-small-game-kit']) {
        const started = startAtWorkshop(state, recipe, 'workshop');
        assert.equal(started.ok, true, JSON.stringify(started.data));
        advanceWorldTime(state, started.data.task.durationSeconds);
        assert.equal(reconcileProductionWork(state)[0].ok, true);
    }
    assert.equal(startGatheringWork(state, source.id).ok, false, 'carried kit is not an equipped capability');
    assert.match(equipItem(state, 'Small-Game Capture Kit'), /Equipped Small-Game Capture Kit/);
    assert.equal(hasEquippedToolTag(state.player, 'trapping'), true);
    const equipped = structuredClone(state.player.equipment.mainHand);
    state = reopenHarvest(state);
    assert.equal(state.player.equipment.mainHand.id, 'item-emberwash-small-game-kit');
    assert.deepEqual(state.player.equipment.mainHand.provenance, equipped.provenance);
    assert.equal(hasEquippedToolTag(state.player, 'trapping'), true);
    assert.equal(rawQuantity(state, equipped.id), 0);

    returnToPlace(state, 'emberwash-north-wash');
    const started = startGatheringWork(state, source.id, { quantity: source.capacity });
    assert.equal(started.ok, true, JSON.stringify(started.data));
    const workId = started.data.work.id, taskId = started.data.task.id;
    advanceWorldTime(state, started.data.task.durationSeconds);
    reconcileTimedTasks(state);
    assert.equal(findTimedTask(state, taskId).status, 'completed');
    assert.equal(findWorkRecord(state, workId).status, 'active');
    state = reopenHarvest(state);
    assert.equal(findWorkRecord(state, workId).taskId, taskId);
    assert.equal(findTimedTask(state, taskId).status, 'completed');
    assert.equal(hasEquippedToolTag(state.player, 'trapping'), true);
    assert.equal(rawQuantity(state, source.outputItemId), 0);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, pop.capacity);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, source.capacity);

    const finished = reconcileGatheringWork(state);
    assert.equal(finished.length, 1);
    assert.equal(finished[0].ok, true);
    assert.equal(findWorkRecord(state, workId).status, 'completed');
    assert.equal(findTimedTask(state, taskId), null);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 0);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, pop.capacity - source.capacity);
    const provenance = assertHarvestProvenance(state, source, source.capacity);
    const ecology = structuredClone(state.ecology);
    const progression = structuredClone(state.player.progression.workProficiencies);
    state = reopenHarvest(state);
    assert.deepEqual(state.ecology, ecology);
    assert.deepEqual(reconcileGatheringWork(state), []);
    assert.deepEqual(reconcileGatheringWork(state), []);
    assert.deepEqual(state.player.progression.workProficiencies, progression);
    assert.deepEqual(state.player.inventory.find(i => i.id === source.outputItemId).provenance, provenance);
    assert.equal(rawQuantity(state, source.outputItemId), source.capacity);
    assert.equal(findWorkRecord(state, workId).status, 'completed');
    assert.equal(findTimedTask(state, taskId), null);
    advanceWorldTime(state, 3599);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 0);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, 4);
    advanceWorldTime(state, 1);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 1);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, 6);
});

test('Silverfin fishing survives partial and terminal reopen; cancelled retry never debits stocks or creates rewards', () => {
    installAccount('Silverfin Registry');
    let state = createHarvestFixture({ nationId: 'mistmere', name: 'Fish Keeper', startingPlaceId: 'west-starfen', startWorldTimeSeconds: 8 * 3600 });
    const source = getCanonicalGatheringSource('source-west-starfen-silverfin-water');
    const pop = getCanonicalPopulation(source.populationId);
    const toolContext = { toolTags: ['fishing'] };
    const started = startGatheringWork(state, source.id, { ...toolContext, quantity: 2 });
    assert.equal(started.ok, true, JSON.stringify(started.data));
    const elapsed = Math.floor(started.data.task.durationSeconds / 2);
    advanceWorldTime(state, elapsed);
    state = reopenHarvest(state);
    assert.equal(findTimedTask(state, started.data.task.id).completesAtWorldSeconds, started.data.task.completesAtWorldSeconds);
    assert.deepEqual(reconcileGatheringWork(state, toolContext), []);
    assert.equal(rawQuantity(state, source.outputItemId), 0);
    advanceWorldTime(state, started.data.task.durationSeconds - elapsed);
    assert.equal(reconcileGatheringWork(state, toolContext)[0].ok, true);
    const provenance = assertHarvestProvenance(state, source, 2);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, 8);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 8);
    const retry = startGatheringWork(state, source.id, toolContext);
    assert.equal(retry.ok, true, JSON.stringify(retry.data));
    state = reopenHarvest(state);
    assert.equal(cancelWorkTask(state, retry.data.work.id).ok, true);
    state = reopenHarvest(state);
    assert.equal(findWorkRecord(state, retry.data.work.id).status, 'cancelled');
    assert.equal(findTimedTask(state, retry.data.task.id), null);
    assert.deepEqual(reconcileGatheringWork(state, toolContext), []);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, 8);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 8);
    assert.deepEqual(state.player.inventory.find(i => i.id === source.outputItemId).provenance, provenance);
    assert.equal(rawQuantity(state, source.outputItemId), 2);
    advanceWorldTime(state, 1799);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 8);
    advanceWorldTime(state, 1);
    assert.equal(getGatheringSourceAvailability(state, source.id).availableUnits, 10);
    assert.equal(getPopulationAvailability(state, pop.id).availableUnits, 10);
    assert.deepEqual(reconcileGatheringWork(state, toolContext), []);
    assert.equal(rawQuantity(state, source.outputItemId), 2);
});
