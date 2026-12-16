import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { startTimedTask, suspendTimedTask, resumeTimedTask, cancelTimedTask, releaseTimedTask, getTimedTaskProgress, findTimedTask, validateTimedTaskState } from '../js/text/systems/timedTaskEngine.js';
import { advanceSimulationUntilInterrupt } from '../js/text/systems/simulationInterruptEngine.js';

function fixture() {
    const state = createNewGameState({ startWorldTimeSeconds: 100 });
    const parent = startTimedTask(state, { kind: 'test.parent', durationSeconds: 60, data: { allowSuspension: true } }).data.task.id;
    advanceSimulationUntilInterrupt(state, 20);
    return { state, parent };
}
test('suspension excludes parent from interrupt candidates and preserves effort through serialization', () => {
    let { state, parent } = fixture();
    assert.equal(suspendTimedTask(state, parent).ok, true);
    assert.equal(suspendTimedTask(state, parent).ok, false);
    assert.equal(releaseTimedTask(state, parent).ok, false);
    const child = startTimedTask(state, { kind: 'test.child', durationSeconds: 90 }).data.task.id;
    const advance = advanceSimulationUntilInterrupt(state, 90);
    assert.equal(advance.data.interrupt.data.taskId, child);
    assert.equal(state.worldTime.totalSeconds, 210);
    assert.equal(getTimedTaskProgress(state, parent).elapsedSeconds, 20);
    assert.equal(getTimedTaskProgress(state, parent).due, false);
    assert.equal(releaseTimedTask(state, child).ok, true);
    state = JSON.parse(JSON.stringify(state));
    assert.deepEqual(validateTimedTaskState(state.tasks), []);
    assert.equal(resumeTimedTask(state, parent).ok, true);
    assert.equal(resumeTimedTask(state, parent).ok, false);
    assert.equal(findTimedTask(state, parent).startedAtWorldSeconds, 100);
    assert.equal(findTimedTask(state, parent).completesAtWorldSeconds, 250);
    assert.equal(getTimedTaskProgress(state, parent).remainingSeconds, 40);
    assert.equal(advanceSimulationUntilInterrupt(state, 40).data.interrupt.data.taskId, parent);
    assert.equal(getTimedTaskProgress(state, parent).elapsedSeconds, 60);
    assert.equal(releaseTimedTask(state, parent).ok, true);
    assert.equal(state.tasks.records.length, 0);
});
test('cancel suspended parent retains only committed effort and permits terminal release', () => {
    const { state, parent } = fixture();
    assert.equal(suspendTimedTask(state, parent).ok, true);
    advanceSimulationUntilInterrupt(state, 90);
    assert.equal(cancelTimedTask(state, parent).ok, true);
    assert.equal(getTimedTaskProgress(state, parent).elapsedSeconds, 20);
    assert.equal(resumeTimedTask(state, parent).ok, false);
    assert.equal(releaseTimedTask(state, parent).ok, true);
});
test('ordinary tasks do not gain implicit suspension and malformed suspension is rejected', () => {
    const { state, parent } = fixture();
    const ordinary = startTimedTask(state, { kind: 'test.ordinary', durationSeconds: 50 }).data.task.id;
    assert.equal(suspendTimedTask(state, ordinary).ok, false);
    assert.equal(suspendTimedTask(state, parent).ok, true);
    const malformed = JSON.parse(JSON.stringify(state.tasks));
    delete malformed.records.find(task => task.id === parent).suspendedAtWorldSeconds;
    assert.ok(validateTimedTaskState(malformed).length);
});
