import test from 'node:test';
import assert from 'node:assert/strict';
import { createActivityCheckpointPlan, createLocalityCheckpointPlan, validateActivityCheckpointPlan, checkpointRoll, LOCALITY_CHECKPOINT_POLICIES } from '../js/text/systems/activityCheckpointPlanner.js';

const fixture = { sequenceId: 'activity-1', activityKind: 'wander', durationSeconds: 120, seed: 'character-1:activity-1' };

test('locality plans are deterministic, immutable, serializable and outcome-free', () => {
    const input = Object.freeze({ ...fixture });
    const plan = createLocalityCheckpointPlan(input);
    assert.deepEqual(plan, createLocalityCheckpointPlan(input));
    assert.deepEqual(validateActivityCheckpointPlan(JSON.parse(JSON.stringify(plan))), []);
    assert.ok(Object.isFrozen(plan) && Object.isFrozen(plan.checkpoints));
    assert.ok(plan.checkpoints.every(Object.isFrozen));
    assert.equal(plan.checkpoints.at(-1).eventFamily, 'locality-resolution');
    assert.ok(plan.checkpoints.slice(0, -1).every(entry => entry.eventFamily === 'ambient'));
    assert.ok(plan.checkpoints.every(entry => !Object.hasOwn(entry, 'outcome')));
});

test('all locality policies produce strictly ordered positive boundaries ending at the chosen duration', () => {
    for (const [activityKind, policy] of Object.entries(LOCALITY_CHECKPOINT_POLICIES)) {
        const observed = new Set();
        for (let seed = 0; seed < 100; seed++) {
            for (const durationSeconds of [1, 2, 30, 60, 90, 120, 180, Number.MAX_SAFE_INTEGER]) {
                const plan = createLocalityCheckpointPlan({ ...fixture, activityKind, durationSeconds, seed });
                assert.deepEqual(validateActivityCheckpointPlan(plan), []);
                assert.ok(plan.checkpoints.length >= Math.min(policy.minimum, durationSeconds));
                assert.ok(plan.checkpoints.length <= Math.min(policy.maximum, durationSeconds));
                assert.equal(plan.checkpoints.at(-1).offsetSeconds, durationSeconds);
                if (durationSeconds === 120) observed.add(plan.checkpoints.length);
            }
        }
        assert.ok(observed.size > 1);
    }
});

test('generic planner supports other activity families without resolving them', () => {
    const plan = createActivityCheckpointPlan({ ...fixture, activityKind: 'travel', durationSeconds: 3600,
        minimum: 4, maximum: 4, intermediateFamily: 'route-observation', finalFamily: 'arrival' });
    assert.equal(plan.checkpoints.length, 4);
    assert.equal(plan.checkpoints.at(-1).eventFamily, 'arrival');
    assert.deepEqual(validateActivityCheckpointPlan(plan), []);
});

test('random streams are stable and separate from one another', () => {
    const streams = ['count', 'offset', 'prose', 'candidate', 'memory'];
    const rolls = streams.map(stream => checkpointRoll(fixture.seed, stream));
    assert.equal(new Set(rolls).size, streams.length);
    assert.deepEqual(rolls, streams.map(stream => checkpointRoll(fixture.seed, stream)));
    assert.ok(rolls.every(roll => roll >= 0 && roll < 1));
    assert.notEqual(checkpointRoll(fixture.seed, 'offset', 0), checkpointRoll(fixture.seed, 'offset', 1));
    assert.throws(() => checkpointRoll(null, 'count'), TypeError);
});

test('planner rejects invalid input and validator rejects corrupted serialized plans', () => {
    for (const durationSeconds of [0, -1, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
        assert.throws(() => createLocalityCheckpointPlan({ ...fixture, durationSeconds }), TypeError);
    }
    assert.throws(() => createLocalityCheckpointPlan({ ...fixture, activityKind: 'unknown' }), TypeError);
    assert.throws(() => createActivityCheckpointPlan({ ...fixture, minimum: 5, maximum: 2 }), TypeError);
    assert.throws(() => createActivityCheckpointPlan({ ...fixture, minimum: 1, maximum: 65 }), TypeError);
    const original = createLocalityCheckpointPlan(fixture);
    for (const corrupt of [
        p => { p.version = 99; },
        p => { p.checkpoints = []; },
        p => { p.checkpoints[0].offsetSeconds = 0; },
        p => { p.checkpoints.at(-1).offsetSeconds--; },
        p => { p.checkpoints[0].id = 'duplicate'; },
        p => { p.checkpoints[0].kind = 'final'; },
        p => { p.checkpoints[1].offsetSeconds = p.checkpoints[0].offsetSeconds; },
        p => { p.checkpoints[0].eventFamily = ' '; },
    ]) {
        const copy = JSON.parse(JSON.stringify(original));
        corrupt(copy);
        assert.ok(validateActivityCheckpointPlan(copy).length > 0);
    }
    assert.ok(validateActivityCheckpointPlan(null).length);
});
