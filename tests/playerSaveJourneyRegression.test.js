import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { createAccountWithPassword, saveGame, loadCharacter } from '../js/text/save.js';
import { claimOriginStarterKit } from '../js/text/systems/playerExperienceEngine.js';
import { equipItem } from '../js/text/systems/equipmentEngine.js';
import { acceptCommitment, resolveCommitment } from '../js/text/systems/commitmentEngine.js';
import { startTravel } from '../js/text/systems/travelEngine.js';
import { startGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { startEncounter, performPlayerAttack } from '../js/text/systems/combatActionEngine.js';
import { finalizeCombatState } from '../js/text/systems/combatTurnEngine.js';
import { advanceCombatSimulation } from '../js/text/systems/combatSimulationEngine.js';
import { startCharacterResourceRecovery } from '../js/text/systems/resourceRecoveryWorkAdapter.js';
import { useKnownPoi } from './helpers/localKnowledgeTestSupport.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { validateGameState } from '../js/text/systems/validation.js';

class MemoryStorage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
}

function checkpoint(state, label) {
    assert.deepEqual([...validateCurrentGameStateStructure(state), ...validateGameState(state)], [], label + ': live validation');
    assert.equal(saveGame(state), true, label + ': save refused (see preceding console warning)');
    const reopened = loadCharacter(state.player.identity.name);
    assert.ok(reopened, label + ': reload failed');
    assert.equal(reopened.worldTime.totalSeconds, state.worldTime.totalSeconds, label + ': clock');
    assert.deepEqual(reopened.player.resources, state.player.resources, label + ': resources');
    assert.equal(reopened.player.wallet.coin, state.player.wallet.coin, label + ': wallet');
    return reopened;
}
function travel(state, destination) {
    const started = startTravel(state, destination);
    assert.equal(started.ok, true, started.display?.text);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(state.currentPlaceId, destination);
}
function gather(state, source, quantity) {
    const started = startGatheringWork(state, source, { quantity });
    assert.equal(started.ok, true, started.display?.text);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
}

for (const [label, roll] of [['no-yield', 0.999999], ['yield', 0]]) {
    test('R2 Thornwall combat to supplier save checkpoints: ' + label, () => {
        globalThis.localStorage = new MemoryStorage();
        assert.equal(createAccountWithPassword('Save Regression', 'test-only', { persistentLogin: true }).ok, true);
        let state = createNewGameState({ nationId: 'thornwall', name: 'Bram Regression', includeStartingDisciplineKit: true });
        useKnownPoi(state, 'poi-sandoria-s-alaune', 'talk');
        assert.equal(claimOriginStarterKit(state).ok, true);
        assert.match(equipItem(state, 'field-knife'), /Equipped/);
        assert.match(equipItem(state, 'leather-vest'), /Equipped/);
        assert.equal(acceptCommitment(state, 'commitment-thornwall-sweetroot-return').ok, true);
        travel(state, 'west-elderwood');
        gather(state, 'source-west-elderwood-sweetroot-patch', 2);
        travel(state, 'thornwall-southgate');
        useKnownPoi(state, 'poi-sandoria-s-alaune', 'talk');
        assert.equal(resolveCommitment(state, 'commitment-thornwall-sweetroot-return').ok, true);
        state = checkpoint(state, 'credited Sweetroot');
        assert.equal(state.player.wallet.coin, 20);
        assert.match(equipItem(state, 'bronze-sword'), /Equipped/);
        travel(state, 'west-elderwood');
        assert.equal(startEncounter(state, 'enemy-brush-hare', { source: 'player-opportunity', rng: () => 0 }).ok, true);
        checkpoint(state, 'encounter start');
        for (let turn = 0; turn < 100 && state.activeBattle.phase === 'active'; turn++) {
            performPlayerAttack(state);
            checkpoint(state, 'combat attack ' + turn);
            if (state.activeBattle.phase === 'active') {
                advanceCombatSimulation(state, 3);
                checkpoint(state, 'combat wait ' + turn);
            }
        }
        assert.equal(state.activeBattle.phase, 'victory');
        const victoryPlayer = state.activeBattle.combatants.find(entry => entry.type === 'player');
        assert.equal(state.player.resources.hp, victoryPlayer.resources.hp, 'ordinary victory does not refill health');
        const historicalCombatants = structuredClone(state.activeBattle.combatants);
        checkpoint(state, 'victory');
        assert.equal(state.player.wallet.coin, 20);
        assert.match(equipItem(state, 'field-knife'), /Equipped/);
        checkpoint(state, 'post-victory equipment');
        assert.deepEqual(state.activeBattle.combatants, historicalCombatants, 'equipment must not mutate historical battle');
        const currentResources = structuredClone(state.player.resources);
        finalizeCombatState(state);
        assert.deepEqual(state.player.resources, currentResources, 'repeat finalization must not overwrite current resources');
        assert.equal(state.player.wallet.coin, 20, 'no repeat reward');
        const opportunity = state.resourceOpportunities.records.find(entry => entry.sourceName === 'Brush Hare');
        assert.ok(opportunity);
        assert.equal(state.player.inventory.some(item => item.id === 'wild-rabbit-hide'), false, 'victory creates a body, not raw loot');
        const recovery = startCharacterResourceRecovery(state, opportunity.id, 'skin', { rng: () => roll });
        assert.equal(recovery.ok, true, recovery.display?.text);
        checkpoint(state, 'active skinning');
        assert.equal(advanceActiveActivityToCompletion(state).ok, true);
        const recovered = checkpoint(state, 'completed skinning');
        const hides = recovered.player.inventory.filter(item => item.id === 'wild-rabbit-hide');
        assert.equal(hides.reduce((sum, item) => sum + item.quantity, 0), roll === 0 ? 1 : 0);
        if (roll === 0) assert.ok(hides.some(item => item.provenance.some(source =>
            source.type === 'body' && source.sourceId === 'enemy-brush-hare' &&
            source.placeId === 'west-elderwood' && source.action === 'skin' &&
            source.data.opportunityId === opportunity.id)));
        assert.equal(recovered.resourceOpportunities.records.find(entry => entry.id === opportunity.id).status, 'exhausted');
        assert.equal(startCharacterResourceRecovery(recovered, opportunity.id, 'skin').code, 'resource.exhausted');
        const again = checkpoint(recovered, 'rejected duplicate skinning');
        assert.equal(again.player.inventory.filter(item => item.id === 'wild-rabbit-hide').reduce((sum, item) => sum + item.quantity, 0), roll === 0 ? 1 : 0);
        gather(state, 'source-west-elderwood-amber-resin-grove', 1);
        checkpoint(state, 'resin gathering');
        travel(state, 'thornwall-southgate');
        checkpoint(state, 'return from combat and work');
        useKnownPoi(state, 'poi-sandoria-s-corua', 'talk');
        checkpoint(state, 'Nessa contact');
        assert.equal(acceptCommitment(state, 'commitment-thornwall-forester-gloves').ok, true);
        assert.deepEqual(state.activeBattle.combatants, historicalCombatants, 'field work and social progress must not mutate historical battle');
        const reopened = checkpoint(state, 'accepted glove commitment');
        assert.equal(reopened.player.wallet.coin, 20);
        assert.equal(reopened.commitments.records['commitment-thornwall-forester-gloves'].status, 'active');
    });
}
