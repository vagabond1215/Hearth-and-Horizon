import test from 'node:test';
import assert from 'node:assert/strict';

import { listCanonicalPopulations } from '../js/text/data/ecologyRegistry.js';
import { createInitialState, createNewGameState } from '../js/text/gameState.js';
import { createAccountWithPassword, decodePayload, encodePayload, loadCharacter, saveGame } from '../js/text/save.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { getPopulationAvailability, getGatheringSourceAvailability } from '../js/text/systems/ecologyEngine.js';
import { startGatheringWork, reconcileGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { gainWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { startTravel } from '../js/text/systems/travelEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';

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
