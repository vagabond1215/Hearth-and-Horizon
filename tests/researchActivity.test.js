import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { createCommandRouter } from '../js/text/commandRouter.js';
import { createAccountWithPassword, loadCharacter, saveGame } from '../js/text/save.js';
import { getPointOfInterest } from '../js/text/data/pointsOfInterest.js';
import { listProductionDefinitions } from '../js/text/data/productionCatalog.js';
import { RESEARCH_LEARNING_UNITS as units, validateResearchLearningUnits } from '../js/text/data/researchLearningUnits.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { enterLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { reachPoi } from './helpers/localKnowledgeTestSupport.js';
import { getAccessibleRecipeReferences } from '../js/text/systems/recipeReferenceAccessEngine.js';
import { studyRecipeSource } from '../js/text/systems/recipeKnowledge.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { createSimulationAdvanceDriver } from '../js/text/systems/simulationControlEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { startTimedTask, reconcileTimedTasks } from '../js/text/systems/timedTaskEngine.js';
import { advanceActiveActivityToCompletion as finish, reconcileDuePlayerActivity as reconcile,
    getActiveActivityTarget } from '../js/text/systems/activityAdvanceEngine.js';
import { cancelResearch, currentResearch, listResearchOptions, researchSeconds,
    startResearch, subjectTier } from '../js/text/systems/researchEngine.js';

const forge = 'poi-bastok-markets-reinberta';
const kitchen = 'poi-waters-chomo-jinjahl';
const progress = state => state.player.progression.manufacturingProgression;
function visit(id = forge) {
    const state = createNewGameState({ nationId: id === forge ? 'brasshaven' : 'mistmere', name: 'Scholar' });
    const poi = getPointOfInterest(id);
    setPositionAndDiscover(state, poi.placeId, poi.coordinate);
    reachPoi(state, id);
    assert.ok(enterLocalityPoi(state, id).ok);
    return state;
}
function begin(state, index = 0) {
    const option = listResearchOptions(state)[index];
    assert.ok(startResearch(state, option.target).ok);
    return currentResearch(state);
}

test('all five real offers teach only their subject, even with a learned edition', () => {
    const seen = [];
    for (const id of [forge, kitchen]) {
        const state = visit(id);
        const before = JSON.stringify(state);
        const options = listResearchOptions(state);
        assert.equal(JSON.stringify(state), before);
        for (const { target } of options) {
            seen.push(target.unitId);
            assert.ok(studyRecipeSource(state, target.sourceId).ok);
            const snapshot = structuredClone(state.player);
            const original = progress(state);
            assert.ok(startResearch(state, target).ok);
            assert.deepEqual(getAccessibleRecipeReferences(state), []);
            assert.deepEqual(listResearchOptions(state), []);
            assert.equal(startResearch(state, target).ok, false);
            assert.equal(progress(state), original);
            assert.equal(getActiveActivityTarget(state).task.kind, 'research.subject');
            const result = finish(state);
            assert.equal(result.code, 'research.completed');
            assert.equal(result.data.gain, target.unitId === units[1].id ? 500 : 400);
            const entry = progress(state).subjects[target.subjectId];
            assert.ok(entry.completedUnitIds.includes(target.unitId));
            snapshot.progression.manufacturingProgression.subjects[target.subjectId] = entry;
            assert.deepEqual(state.player, snapshot);
            assert.equal(startResearch(state, target).ok, false);
            assert.equal(reconcile(state), null);
            assert.equal(currentResearch(state), null);
        }
        if (id === forge) assert.deepEqual(progress(state).subjects.metallurgy,
            { score: 900, completedStudies: 2, completedUnitIds: [units[0].id, units[1].id] });
    }
    assert.deepEqual(seen, units.map(unit => unit.id));
});

test('another physical copy cannot inherit a session or renew exhausted credit', () => {
    const other = 'poi-bastok-markets-teerth';
    const state = visit();
    const first = listResearchOptions(state)[0];
    begin(state);
    const second = getPointOfInterest(other);
    setPositionAndDiscover(state, second.placeId, second.coordinate);
    state.activePoiId = other;
    assert.equal(finish(state).code, 'research.access-lost');
    assert.equal(startResearch(state, first.target).ok, false);
    const copy = listResearchOptions(state).find(entry => entry.target.unitId === first.target.unitId);
    assert.equal(copy.target.sourceId, first.target.sourceId);
    assert.notEqual(copy.target.collectionId, first.target.collectionId);
    assert.ok(startResearch(state, copy.target).ok);
    assert.equal(finish(state).code, 'research.completed');
    const original = getPointOfInterest(forge);
    setPositionAndDiscover(state, original.placeId, original.coordinate);
    state.activePoiId = forge;
    assert.equal(listResearchOptions(state)[0].completed, true);
    assert.equal(startResearch(state, first.target).ok, false);
    assert.equal(progress(state).subjects.metallurgy.completedStudies, 1);
});

test('timing is fixed at start, with whole seconds, fractional tiers and capped awards', () => {
    assert.deepEqual(units.map(unit => researchSeconds(unit, 10, 0)), [7200, 21600, 7200, 5400, 7200]);
    assert.equal(researchSeconds(units[0], 1, 0), 10800);
    assert.equal(researchSeconds(units[0], 40, 0), 3600);
    assert.equal(researchSeconds(units[0], 10, 1250), 5400);
    assert.equal(researchSeconds(units[0], 13, 10), 5528);
    assert.equal(researchSeconds(units[0], 1, 1425), 7722);
    assert.deepEqual([0, 1, 1999, 2000, 4000, 6000, 8000, 9500, 10000].map(subjectTier),
        ['uneducated', 'novice', 'novice', 'foundational', 'intermediate', 'advanced', 'expert', 'mastery', 'mastery']);
    const state = visit();
    const target = listResearchOptions(state)[0].target;
    progress(state).subjects.metallurgy = { score: 2500, completedStudies: 0, completedUnitIds: [] };
    assert.equal(startResearch(state, target).ok, false);
    progress(state).subjects.metallurgy.score = 2499;
    assert.equal(listResearchOptions(state)[0].gain, 1);
    const duration = begin(state).durationSeconds;
    const result = finish(state);
    assert.equal(result.data.secondsAdvanced, duration);
    assert.equal(result.data.gain, 1);
    assert.equal(progress(state).subjects.metallurgy.score, 2500);
});

test('manual waits, interruption, cancellation and scheduled advancement share a single award boundary', () => {
    const state = visit();
    const startTime = state.worldTime.totalSeconds;
    const first = begin(state);
    startTimedTask(state, { kind: 'test.bell', durationSeconds: 7, channel: 'background' });
    const interruption = finish(state);
    assert.equal(interruption.outcome, 'advanced');
    assert.equal(interruption.data.secondsAdvanced, 7);
    assert.equal(currentResearch(state).id, first.id);
    assert.ok(cancelResearch(state, first.id).ok);
    assert.equal(state.worldTime.totalSeconds, startTime + 7);
    assert.deepEqual(progress(state).subjects, {});
    const second = begin(state);
    assert.equal(cancelResearch(state, first.id).ok, false);
    const wait = createCommandRouter(state);
    wait('wait 1');
    assert.deepEqual(progress(state).subjects, {});
    advanceWorldTime(state, second.durationSeconds - 2);
    assert.match(wait('wait 1'), /Metallurgy \+4/);
    assert.equal(reconcile(state), null);
    const third = begin(state, 1);
    state.simulation.paused = false;
    const driver = createSimulationAdvanceDriver();
    assert.equal(driver.advance(state, third.durationSeconds * 1000).data.research.code, 'research.completed');
    assert.equal(progress(state).subjects.metallurgy.score, 900);
    assert.ok(!state.tasks.records.some(task => task.kind === 'research.subject'));
});

test('stale targets, worker changes, lost access and other blocking tasks fail closed', () => {
    const state = visit();
    const target = listResearchOptions(state)[0].target;
    for (const key of Object.keys(target)) assert.equal(startResearch(state, { ...target, [key]: 'unknown' }).ok, false);
    begin(state);
    assert.ok(leaveLocalityPoi(state).ok);
    assert.equal(currentResearch(state), null);
    assert.deepEqual(progress(state).subjects, {});
    assert.deepEqual(listResearchOptions(state), []);
    assert.equal(startResearch(state, target).ok, false);
    for (const mutate of [
        s => { s.activePoiId = kitchen; },
        s => { s.player.id = 'other'; },
        s => { s.travel = { active: true }; },
        s => { s.activeBattle = { phase: 'active' }; },
        s => { currentResearch(s).data.collectionId = 'another-copy'; },
        s => { currentResearch(s).data.recipeId = units[1].coverage[0].recipeId; },
        s => startTimedTask(s, { kind: 'project.labor', channel: 'other', durationSeconds: 20 }),
    ]) {
        const s = visit();
        const task = begin(s);
        advanceWorldTime(s, task.durationSeconds);
        reconcileTimedTasks(s);
        mutate(s);
        assert.equal(reconcile(s).code, 'research.access-lost');
        assert.equal(reconcile(s), null);
        assert.deepEqual(progress(s).subjects, {});
        assert.equal(currentResearch(s), null);
    }
});

test('research validates and survives active, elapsed and committed account saves without replay', t => {
    const map = new Map();
    globalThis.localStorage = { getItem: key => map.get(key) ?? null, setItem: (k,v) => map.set(k,v), removeItem: k => map.delete(k) };
    t.after(() => { delete globalThis.localStorage; });
    assert.ok(createAccountWithPassword('Research', 'pwd', { persistentLogin: true }).ok);
    let state = visit();
    const task = begin(state);
    const reopen = () => {
        assert.ok(saveGame(state));
        state = loadCharacter('Scholar');
        assert.ok(state);
    };
    advanceWorldTime(state, 30);
    reopen();
    assert.deepEqual(currentResearch(state), task);
    for (const mutate of [
        entry => { entry.data.subjectId = 'unknown'; }, entry => { entry.data.workerId = 'forged'; },
        entry => { entry.data.collectionId = 'wrong'; }, entry => { entry.data.unitId = 'unknown'; },
        entry => { entry.durationSeconds++; entry.completesAtWorldSeconds++; },
        entry => { entry.status = 'completed'; entry.completedAtWorldSeconds = entry.completesAtWorldSeconds; },
    ]) {
        const forged = structuredClone(state);
        mutate(currentResearch(forged));
        assert.ok(validateCurrentGameStateStructure(forged).some(issue => /research/.test(issue)));
    }
    advanceWorldTime(state, task.durationSeconds - 30);
    reconcileTimedTasks(state);
    reopen();
    assert.deepEqual(progress(state).subjects, {});
    assert.equal(finish(state).code, 'research.completed');
    reopen();
    assert.equal(reconcile(state), null);
    assert.equal(finish(state).ok, false);
    assert.equal(progress(state).subjects.metallurgy.score, 400);
    for (const bad of [{ score: -1 }, { score: 10001 }, { score: 4.2 }, { completedStudies: 2 },
        { completedUnitIds: ['unknown'] }, { completedUnitIds: [units[2].id] },
        { completedUnitIds: [units[0].id, units[0].id], completedStudies: 2 }]) {
        const forged = structuredClone(state);
        Object.assign(progress(forged).subjects.metallurgy, bad);
        assert.ok(validateCurrentGameStateStructure(forged).some(issue => /subjects/.test(issue)));
    }
});

test('invalid authored gain, ceiling or time is rejected', () => {
    for (const bad of [{ gain: 0 }, { ceiling: 10001 }, { baseMinutes: 1.5 }, { gain: Infinity },
        { coverage: {} }, { coverage: [null] }, { coverage: [...units[0].coverage, ...units[0].coverage] }]) {
        assert.ok(validateResearchLearningUnits(listProductionDefinitions(), [{ ...units[0], ...bad }]).length);
    }
});
