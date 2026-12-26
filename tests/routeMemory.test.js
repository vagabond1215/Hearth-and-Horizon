import test from 'node:test';
import assert from 'node:assert/strict';
import {
    createRouteMemory, creditRouteMemoryVisit, getRouteMemoryChance,
    getRouteMemoryProfile, isValidRouteMemory, routeMemoryDraw,
} from '../js/text/systems/routeMemoryEngine.js';
import { createNewGameState } from '../js/text/gameState.js';
import { getPoisForPlace } from '../js/text/data/pointsOfInterest.js';
import { getConnectionsFrom } from '../js/text/data/places.js';
import {
    recordPoiExposure, recordPoiInteraction, recordConnectorExposure,
    getPoiKnowledge, getConnectorKnowledge, validateLocalKnowledgeState,
} from '../js/text/systems/localKnowledgeEngine.js';
import { exploreLocality, moveWithinLocality, visitLocalityPoi, leaveLocalityPoi, startPacedLocalitySearch, requestLocalityCheckpointPause, resolveLocalityCheckpointDecision, advancePacedLocalityCheckpoint, completePacedLocalitySearch, getLocalitySearchProgress, getPendingLocalitySearch } from '../js/text/systems/localityEngine.js';
import { SECONDS_PER_DAY } from '../js/text/systems/worldTimeEngine.js';
import { createAccountWithPassword, saveGame, loadActiveCharacter } from '../js/text/save.js';
import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';
import { checkProductionRequirements } from '../js/text/systems/productionEngine.js';
import { startTimedTask } from '../js/text/systems/timedTaskEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';

test('route profile is contextual, stable, bounded and independent of encounter draws', () => {
    assert.equal(getRouteMemoryProfile({type:'vendor'}, {crowded:true}), 'obscure');
    assert.equal(getRouteMemoryProfile({type:'guild'}, {crowded:true}), 'business');
    assert.equal(getRouteMemoryProfile({type:'guild',tags:['hidden']}), 'hidden');
    assert.equal(getRouteMemoryProfile({}, {kind:'connection'}), 'public');
    for (const profile of ['public','business','obscure','hidden']) {
        const m = createRouteMemory('character|target', profile);
        assert.deepEqual(m, createRouteMemory('character|target', profile));
        assert.ok(isValidRouteMemory(m));
        assert.ok(m.basePercent >= 1 && m.basePercent <= 50);
        assert.equal(getRouteMemoryChance(m, m.minimumVisits-1),0);
        assert.equal(getRouteMemoryChance(m, m.minimumVisits),m.basePercent/100);
        let previous = 0;
        for (let n=m.minimumVisits+1;n<m.guaranteedVisits;n++) {
            const gain = getRouteMemoryChance(m,n)-getRouteMemoryChance(m,n-1);
            assert.ok(gain >= previous - 1e-12);
            previous = gain;
        }
        assert.equal(getRouteMemoryChance(m,m.guaranteedVisits),1);
    }
    assert.notEqual(routeMemoryDraw('memory-roll|character|target|1'),routeMemoryDraw('discovery|character|target|1'));
});

test('minimum visit days, independent roll, reload protection and cap', () => {
    const m=createRouteMemory('character|target','obscure',{basePercent:10,minimumVisits:5,guaranteedVisits:12});
    let rolls=0;
    const rng=()=>{rolls++;return .999;};
    for(let d=0;d<4;d++) assert.equal(creditRouteMemoryVisit(m,d,{rng}).learned,false);
    assert.equal(rolls,0);
    assert.equal(creditRouteMemoryVisit(m,4,{rng}).learned,false);
    assert.equal(rolls,1);
    const reopened=JSON.parse(JSON.stringify(m));
    assert.equal(creditRouteMemoryVisit(reopened,4,{rng:()=>0}).credited,false);
    assert.equal(reopened.visitDays,5);
    assert.equal(creditRouteMemoryVisit(reopened,5,{rng:()=>0}).learned,true);
    for(let d=5;d<11;d++) assert.equal(creditRouteMemoryVisit(m,d,{rng}).learned,false);
    assert.equal(creditRouteMemoryVisit(m,11,{rng}).learned,true);
    assert.ok(isValidRouteMemory(m));
});

test('sightings and greetings cannot master a settlement route; visits can', () => {
    const state=createNewGameState({startWorldTimeSeconds:100});
    const poi=getPoisForPlace(state.currentPlaceId).find(p=>p.type==='vendor');
    for(let i=0;i<30;i++) {recordPoiExposure(state,poi);recordPoiInteraction(state,poi);}
    const entry=getPoiKnowledge(state,poi.id);
    assert.notEqual(entry.knowledgeState,'familiar');
    assert.equal(entry.routeMemory,undefined);
    recordPoiExposure(state,poi,{qualifyingVisit:true,memoryRng:()=>0});
    assert.equal(entry.routeMemory.visitDays,1);
    for(let i=0;i<20;i++) recordPoiExposure(state,poi,{qualifyingVisit:true,memoryRng:()=>0});
    assert.equal(entry.routeMemory.visitDays,1);
    const m=entry.routeMemory.minimumVisits;
    for(let d=1;d<m;d++) {
        state.worldTime.totalSeconds=d*SECONDS_PER_DAY+100;
        recordPoiExposure(state,poi,{qualifyingVisit:true,memoryRng:()=>0});
    }
    assert.equal(entry.knowledgeState,'familiar');
    assert.equal(entry.routeMemory.visitDays,m);
    assert.deepEqual(validateLocalKnowledgeState(state.localKnowledge),[]);
});

test('failed retrace chooses a local alternate or wandering without crediting the intended target', () => {
    const state=createNewGameState({startWorldTimeSeconds:100});
    const poi=getPoisForPlace(state.currentPlaceId).find(p=>p.type==='vendor');
    recordPoiExposure(state,poi);
    const result=exploreLocality(state,{targetPoiId:poi.id,rng:()=>.999999,memoryRng:()=>{throw Error('miss should not roll memory');}});
    assert.equal(result.ok,true);
    assert.equal(result.data.outcome,'ambient');
    assert.equal(getPoiKnowledge(state,poi.id).routeMemory,undefined);
    assert.equal(state.worldTime.totalSeconds,220);
    assert.equal(state.localKnowledge.explorationSequence,1);
});

test('crossing credits only the traversed direction, not the reverse entrance', () => {
    const state=createNewGameState({startWorldTimeSeconds:100});
    const route=getConnectionsFrom(state.currentPlaceId).find(c=>c.to==='thornwall-crownward');
    recordConnectorExposure(state,route);
    state.localKnowledge.currentAnchor={type:'connection',id:route.id,placeId:state.currentPlaceId};
    assert.equal(moveWithinLocality(state,route.to).ok,true);
    assert.equal(getConnectorKnowledge(state,route.id).routeMemory.visitDays,1);
    const reverse=getConnectionsFrom(route.to).find(c=>c.to===route.from);
    assert.ok(reverse);
    assert.equal(getConnectorKnowledge(state,reverse.id).routeMemory,undefined);
});


test('actual account save and reopen retains route profile and prevents a second same-day credit', () => {
    const originalStorage = globalThis.localStorage;
    const values = new Map();
    globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) };
    try {
        assert.equal(createAccountWithPassword('Memory Auditor', 'local-test', { persistentLogin: true }).ok, true);
        let state = createNewGameState({ name: 'Memory Auditor', startWorldTimeSeconds: 100 });
        const poi = getPoisForPlace(state.currentPlaceId).find(p => p.type === 'vendor');
        recordPoiExposure(state, poi);
        assert.equal(exploreTowardFixture(state, { targetPoiId: poi.id }).data.targetId, poi.id);
        const initial = structuredClone(getPoiKnowledge(state, poi.id).routeMemory);
        assert.equal(initial.visitDays, 1);
        assert.equal(saveGame(state), true);
        state = loadActiveCharacter();
        assert.ok(state);
        assert.deepEqual(getPoiKnowledge(state, poi.id).routeMemory, initial);
        assert.equal(visitLocalityPoi(state, poi.id).ok, true);
        assert.equal(leaveLocalityPoi(state).ok, true);
        assert.deepEqual(getPoiKnowledge(state, poi.id).routeMemory, initial);
        assert.equal(exploreTowardFixture(state, { targetPoiId: poi.id }).data.targetId, poi.id);
        assert.deepEqual(getPoiKnowledge(state, poi.id).routeMemory, initial);
        state.worldTime.totalSeconds += SECONDS_PER_DAY;
        assert.equal(exploreTowardFixture(state, { targetPoiId: poi.id }).data.targetId, poi.id);
        assert.equal(getPoiKnowledge(state, poi.id).routeMemory.visitDays, 2);
        assert.equal(getPoiKnowledge(state, poi.id).routeMemory.key, initial.key);
        assert.equal(saveGame(state), true);
        assert.deepEqual(getPoiKnowledge(loadActiveCharacter(), poi.id).routeMemory, getPoiKnowledge(state, poi.id).routeMemory);
    } finally {
        if (originalStorage === undefined) delete globalThis.localStorage;
        else globalThis.localStorage = originalStorage;
    }
});


test('discovered workshop remains listed after leaving the anchor, without remote production access', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    const tannery = getPoisForPlace(state.currentPlaceId).find(p => p.id === 'poi-sandoria-s-faulpie');
    state.player.keyItems.push('book-basic-leather');
    const recipe = 'craft-elderwood-hide-binding';
    const board = () => createSettlementServiceBoard(state);
    assert.equal(board().workshops.some(row => row.poiId === tannery.id), false);
    recordPoiExposure(state, tannery);
    const workshop = board().workshops.find(row => row.poiId === tannery.id);
    assert.ok(workshop);
    assert.equal(workshop.action.intent, 'locality.explore');
    assert.equal(workshop.action.payload.targetPoiId, tannery.id);
    assert.equal(checkProductionRequirements(state, recipe).ok, false);
    assert.equal(board().production.find(row => row.id === recipe).action.intent, 'locality.explore');
    assert.equal(exploreTowardFixture(state, { targetPoiId: tannery.id }).data.targetId, tannery.id);
    assert.equal(board().workshops.find(row => row.poiId === tannery.id).action.intent, 'locality.poi.enter');
    assert.equal(checkProductionRequirements(state, recipe).ok, false);
});


test('paced exploration has no early discovery, blocks repeated actions and resolves once', () => {
    const state = createNewGameState({ startWorldTimeSeconds: 100 });
    const before = structuredClone(state.localKnowledge);
    assert.equal(startPacedLocalitySearch(state, 'explore', { nowMs: 1000 }).code, 'locality.search-started');
    assert.deepEqual(state.localKnowledge, before);
    assert.equal(state.worldTime.totalSeconds, 100);
    const duration = getPendingLocalitySearch(state).durationSeconds;
    assert.ok(duration >= 60 && duration <= 180);
    assert.equal(getLocalitySearchProgress(state, 6000).progress, 0.5);
    assert.equal(getLocalitySearchProgress(state, 0).displayProgress, 0);
    assert.ok(getLocalitySearchProgress(state, 6000).estimatedElapsedSeconds <= duration / 2);
    assert.ok(getLocalitySearchProgress(state, 6000).displayProgress <= .5);
    assert.ok(getLocalitySearchProgress(state, 11000).displayProgress < 1);
    assert.equal(getLocalitySearchProgress(state, 15000).displayProgress, getLocalitySearchProgress(state, 11000).displayProgress);
    assert.equal(state.worldTime.totalSeconds, 100);
    assert.equal(startPacedLocalitySearch(state, 'look', { nowMs: 6000 }).code, 'locality.search-active');
    assert.equal(exploreLocality(state).ok, false);
    assert.equal(completePacedLocalitySearch(state, 10999).code, 'locality.search-not-ready');
    assert.equal(state.localKnowledge.explorationSequence, 0);
    assert.equal(completePacedLocalitySearch(state, 11000).ok, true);
    assert.equal(state.worldTime.totalSeconds, 100 + duration);
    assert.equal(state.localKnowledge.explorationSequence, 1);
    assert.equal(getPendingLocalitySearch(state), null);
    assert.equal(completePacedLocalitySearch(state, 12000), null);
    assert.equal(state.tasks.records.length, 0);
});

test('pending search survives an actual save and cannot reveal a result early after reopening', () => {
    const previous = globalThis.localStorage;
    const values = new Map();
    globalThis.localStorage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,String(v)), removeItem: k => values.delete(k) };
    try {
        assert.equal(createAccountWithPassword('Search Auditor', 'local-test', { persistentLogin: true }).ok, true);
        let state = createNewGameState({ name:'Search Auditor', startWorldTimeSeconds:100 });
        assert.equal(startPacedLocalitySearch(state, 'look', { nowMs:1000 }).ok,true);
        const id = getPendingLocalitySearch(state).id;
        const duration = getPendingLocalitySearch(state).durationSeconds;
        const label = getPendingLocalitySearch(state).label;
        assert.ok(duration >= 30 && duration <= 90);
        assert.equal(saveGame(state),true);
        state = loadActiveCharacter();
        assert.ok(state);
        assert.equal(getPendingLocalitySearch(state).id,id);
        assert.equal(getPendingLocalitySearch(state).durationSeconds,duration);
        assert.equal(getPendingLocalitySearch(state).label,label);
        assert.ok(getLocalitySearchProgress(state,3500).estimatedElapsedSeconds <= duration / 2);
        assert.equal(completePacedLocalitySearch(state,5999).code,'locality.search-not-ready');
        assert.equal(state.worldTime.totalSeconds,100);
        assert.equal(completePacedLocalitySearch(state,6000).ok,true);
        assert.equal(state.worldTime.totalSeconds,100 + duration);
        assert.equal(state.localKnowledge.explorationSequence,1);
        assert.equal(state.tasks.records.length,0);
    } finally {
        if (previous === undefined) delete globalThis.localStorage;
        else globalThis.localStorage = previous;
    }
});


test('a paced search has no manual finish shortcut and an earlier fictional interrupt releases it without discovery', () => {
    const state = createNewGameState({ startWorldTimeSeconds: 100 });
    assert.equal(startTimedTask(state, { kind:'test.background', channel:'background', durationSeconds: 20 }).ok,true);
    assert.equal(startPacedLocalitySearch(state,'explore',{nowMs:1000}).ok,true);
    assert.equal(advanceActiveActivityToCompletion(state).ok,false);
    assert.equal(state.worldTime.totalSeconds,100);
    const result = completePacedLocalitySearch(state,11000);
    assert.equal(result.code,'locality.search-interrupted');
    assert.equal(state.worldTime.totalSeconds,120);
    assert.equal(state.localKnowledge.explorationSequence,0);
    assert.equal(getPendingLocalitySearch(state),null);
    assert.equal(state.tasks.records.some(task=>task.kind==='locality.search'),false);
});

test('locality duration and prose variation are selected once with independent inputs', () => {
    const first = createNewGameState({ startWorldTimeSeconds: 100 });
    const second = createNewGameState({ startWorldTimeSeconds: 100 });
    assert.equal(startPacedLocalitySearch(first, 'explore', { nowMs: 1000, durationRng: () => 0, proseRng: () => 0 }).ok, true);
    assert.equal(startPacedLocalitySearch(second, 'explore', { nowMs: 1000, durationRng: () => .999, proseRng: () => .999 }).ok, true);
    assert.equal(getPendingLocalitySearch(first).durationSeconds, 60);
    assert.equal(getPendingLocalitySearch(second).durationSeconds, 180);
    assert.notEqual(getPendingLocalitySearch(first).label, getPendingLocalitySearch(second).label);
    assert.equal(first.localKnowledge.explorationSequence, 0);
    assert.equal(second.localKnowledge.explorationSequence, 0);
});

test('locality checkpoint advances actual time once, preserves discovery, and resumes from serialized cursor', () => {
    const state = createNewGameState({ startWorldTimeSeconds: 100 });
    assert.equal(startPacedLocalitySearch(state, 'explore', { nowMs: 1000, durationRng: () => 0 }).ok, true);
    const task = getPendingLocalitySearch(state);
    const first = task.data.checkpointPlan.checkpoints[0];
    const due = 1000 + Math.ceil(10000 * first.offsetSeconds / task.durationSeconds);
    const knowledge = structuredClone(state.localKnowledge);
    assert.equal(advancePacedLocalityCheckpoint(state, due - 1), null);
    const checkpointResult = advancePacedLocalityCheckpoint(state, due);
    assert.equal(checkpointResult.code, 'locality.checkpoint');
    const checkpointEvent = state.events.records.find(event => event.id === checkpointResult.data.eventId);
    assert.equal(checkpointEvent.data.text, checkpointResult.message);
    assert.match(checkpointEvent.data.observationId, /^ambient\./);
    assert.equal(state.worldTime.totalSeconds, 100 + first.offsetSeconds);
    assert.deepEqual(state.localKnowledge, knowledge);
    const restored = JSON.parse(JSON.stringify(state));
    assert.equal(getPendingLocalitySearch(restored).data.checkpointCursor, 1);
    assert.equal(advancePacedLocalityCheckpoint(restored, due), null);
    assert.equal(completePacedLocalitySearch(restored, 11000).ok, true);
    assert.equal(restored.worldTime.totalSeconds, 100 + task.durationSeconds);
    assert.equal(restored.localKnowledge.explorationSequence, 1);
    assert.equal(getPendingLocalitySearch(restored), null);
});

for (const choice of ['continue', 'stop']) test('checkpoint decision ' + choice + ' preserves elapsed time and rejects replay', () => {
    let state = createNewGameState({ startWorldTimeSeconds: 100 });
    assert.equal(startPacedLocalitySearch(state, 'explore', { nowMs: 1000, durationRng: () => 0 }).ok, true);
    const task = getPendingLocalitySearch(state);
    const first = task.data.checkpointPlan.checkpoints[0];
    const due = 1000 + Math.ceil(10000 * first.offsetSeconds / task.durationSeconds);
    assert.equal(requestLocalityCheckpointPause(state, task.id).ok, true);
    assert.equal(requestLocalityCheckpointPause(state, task.id).ok, false);
    assert.equal(advancePacedLocalityCheckpoint(state, due).code, 'locality.decision-pending');
    const elapsed = state.worldTime.totalSeconds;
    const token = getPendingLocalitySearch(state).data.pendingDecision.token;
    state = JSON.parse(JSON.stringify(state));
    assert.equal(advancePacedLocalityCheckpoint(state, 60000), null);
    assert.equal(getLocalitySearchProgress(state, 60000).checkpointDue, false);
    assert.equal(completePacedLocalitySearch(state, 60000).code, 'locality.decision-pending');
    assert.equal(state.worldTime.totalSeconds, elapsed);
    assert.equal(resolveLocalityCheckpointDecision(state, 'wrong-token', choice, 60000).ok, false);
    assert.equal(resolveLocalityCheckpointDecision(state, token, choice, 60000).ok, true);
    assert.equal(resolveLocalityCheckpointDecision(state, token, choice, 60000).ok, false);
    assert.equal(state.worldTime.totalSeconds, elapsed);
    assert.equal(state.localKnowledge.explorationSequence, 0);
    if (choice === 'stop') {
        assert.equal(getPendingLocalitySearch(state), null);
    } else {
        const ready = getPendingLocalitySearch(state).data.readyAtMs;
        assert.equal(ready, 11000 + 60000 - due);
        assert.equal(completePacedLocalitySearch(state, ready - 1).ok, false);
        assert.equal(completePacedLocalitySearch(state, ready).ok, true);
        assert.equal(state.worldTime.totalSeconds, 100 + task.durationSeconds);
        assert.equal(state.localKnowledge.explorationSequence, 1);
    }
});
