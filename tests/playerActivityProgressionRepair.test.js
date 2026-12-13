import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { createCommandRouter } from '../js/text/commandRouter.js';
import { useKnownPoi } from './helpers/localKnowledgeTestSupport.js';
import { claimOriginStarterKit } from '../js/text/systems/playerExperienceEngine.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { acceptCommitment } from '../js/text/systems/commitmentEngine.js';
import { startTravel } from '../js/text/systems/travelEngine.js';
import { startGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { reconcileTimedTasks } from '../js/text/systems/timedTaskEngine.js';
import { getWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { advanceWorldTime, ensureWorldTimeState } from '../js/text/systems/worldTimeEngine.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';

const source = 'source-west-elderwood-sweetroot-patch';
const contractId = 'commitment-thornwall-sweetroot-return';
const count = state => state.player.inventory.filter(i => i.id === 'item-elderwood-sweetroot' || i.templateId === 'item-elderwood-sweetroot').reduce((n,i) => n + Math.max(1, Number(i.quantity) || 1), 0);
const now = state => ensureWorldTimeState(state).totalSeconds;
function prepared() {
    const state = createNewGameState({ nationId: 'thornwall' });
    assert.equal(useKnownPoi(state, 'poi-sandoria-s-alaune', 'talk').ok, true);
    assert.equal(claimOriginStarterKit(state).ok, true);
    assert.match(equipItem(state, 'field-knife'), /Equipped/);
    assert.equal(acceptCommitment(state, contractId).ok, true);
    return state;
}
function gathering() {
    const state = prepared();
    assert.equal(startTravel(state, 'west-elderwood').ok, true);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(startGatheringWork(state, source, { quantity: 2 }).ok, true);
    return state;
}
test('travel exposes finish before other choices and uses canonical arrival', () => {
    const state = prepared();
    assert.equal(startTravel(state, 'west-elderwood').ok, true);
    const view = createGameViewModel(state);
    assert.equal(view.contextualActions[0].intent, 'activity.advanceToCompletion');
    assert.equal(view.contextualActions[0].label, 'Finish Journey');
    const html = renderGameScreen(view, { activeView: 'journal' });
    const finishIndex = html.indexOf('Finish Journey');
    const journalIndex = html.indexOf('class="panel primary-view journal-view"');
    assert.ok(finishIndex >= 0 && journalIndex >= 0 && finishIndex < journalIndex);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(state.currentPlaceId, 'west-elderwood');
});
test('manual wait resolves Sweetroot work exactly once at boundary, not before', () => {
    const state = gathering();
    const cmd = createCommandRouter(state);
    const before = now(state);
    const view = createGameViewModel(state);
    assert.equal(view.contextualActions[0].intent, 'activity.advanceToCompletion');
    assert.equal(view.contextualActions.length, 1);
    const commitment = view.opportunities.entries.find(e => e.id === 'commitment-' + contractId);
    assert.equal(commitment.status, 'active');
    assert.equal(commitment.action.intent, 'activity.advanceToCompletion');
    const seconds = view.activity.remainingSeconds;
    assert.ok(seconds > 1);
    cmd('wait ' + (seconds - 1));
    assert.equal(now(state), before + seconds - 1);
    assert.equal(count(state), 0);
    assert.match(cmd('wait 1'), /Completed forage/i);
    assert.equal(now(state), before + seconds);
    assert.equal(count(state), 2);
    assert.equal(getWorkProficiency(state.player, 'foraging'), 2);
    assert.equal(createGameViewModel(state).activity, null);
    cmd('wait 1');
    assert.equal(count(state), 2);
    assert.equal(getWorkProficiency(state.player, 'foraging'), 2);
});
test('already elapsed gathering stays finishable after timed-task reconciliation', () => {
    const state = gathering();
    advanceWorldTime(state, createGameViewModel(state).activity.remainingSeconds);
    reconcileTimedTasks(state);
    const before = now(state);
    const view = createGameViewModel(state);
    assert.equal(view.activity.remainingSeconds, 0);
    assert.equal(view.contextualActions[0].intent, 'activity.advanceToCompletion');
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(now(state), before);
    assert.equal(count(state), 2);
    assert.equal(advanceActiveActivityToCompletion(state).ok, false);
    assert.equal(count(state), 2);
});
