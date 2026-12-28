import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../js/text/gameState.js';
import { createAccountWithPassword, decodePayload, encodePayload, loadCharacter, saveGame } from '../js/text/save.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { getRecipeComprehensionPreview } from '../js/text/systems/recipeComprehensionEngine.js';
import { createManufacturingProgression, afterSubjectStudy, afterManufacturingOperation,
    readManufacturingEvidence, validateManufacturingProgression } from '../js/text/systems/manufacturingProgression.js';
import { createArtisanState, startAtWorkshop } from './helpers/workshopFixtures.js';
import { getResourceItem } from '../js/text/data/resourceItems.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { reconcileProductionWork, claimProductionOutputs } from '../js/text/systems/productionEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';

const basics = ['metallurgy-metal-forming-basics', 'book-basic-smithing', 'craft-copper-trail-clasp'];
const copper = 'process-redstone-copper-ingot';
const stew = 'cook-silverfin-sweetroot-stew';
const heat = 'smithing-thermal-control';

test('missing evidence is unavailable, initialized evidence is sparse and previews never award credit', () => {
    const state = createInitialState();
    const record = state.player.progression.manufacturingProgression;
    assert.deepEqual(record, { version: 2, subjects: {}, specialties: {}, techniques: {} });
    assert.equal(readManufacturingEvidence(undefined, copper), null);
    assert.equal(readManufacturingEvidence(record, copper).studies.metallurgy, 0);
    const studied = afterSubjectStudy(record, ...basics);
    assert.deepEqual(studied.subjects, { metallurgy: { completedStudies: 1, score: 400, completedUnitIds: [basics[0]] } });
    assert.equal(afterSubjectStudy(studied, ...basics), null);
    assert.equal(afterSubjectStudy(record, basics[0], basics[1], stew), null);
    assert.deepEqual(record.subjects, {});
    state.player.progression.manufacturingProgression = afterManufacturingOperation(studied, copper);
    const before = JSON.stringify(state);
    const { evidence, decision } = getRecipeComprehensionPreview(state, copper);
    assert.equal(evidence.theoreticalKnowledge.metallurgy, 1);
    assert.equal(evidence.techniqueExperience[heat], 1);
    assert.equal(decision.executionReadiness, 'unevaluated');
    assert.equal(getRecipeComprehensionPreview(state, 'craft-bronze-sword'), null);
    assert.equal(JSON.stringify(state), before);
});

test('direct practice rolls up once, without granting theory or cross-trade technique credit', () => {
    let record = afterManufacturingOperation(createManufacturingProgression(), copper);
    record = afterManufacturingOperation(record, 'process-material-silver-ingot');
    assert.deepEqual(readManufacturingEvidence(record, copper).operations, { copper: 1, smelting: 2 });
    assert.equal(record.specialties.smithing.smelting, undefined);
    assert.deepEqual(readManufacturingEvidence(record, stew).applications, { 'cooking-thermal-control': 0 });
    record = afterManufacturingOperation(record, 'cook-starfen-fen-duck');
    assert.deepEqual(readManufacturingEvidence(record, stew).operations, { 'prepared-meals': 1 });
    assert.equal(record.techniques[heat].completedApplications, 1);
    assert.equal(record.techniques['cooking-thermal-control'].completedApplications, 1);
    assert.deepEqual(record.subjects, {});
});

test('reject malformed shapes, unstable IDs, invalid counters and unsafe ancestry', () => {
    const base = createManufacturingProgression();
    const max = Number.MAX_SAFE_INTEGER;
    for (const invalid of [null, undefined, [], {}, { ...base, version: 1 }, { ...base, totals: {} },
        { ...base, subjects: [] }, { ...base, subjects: { constructor: { completedStudies: 1 } } },
        { ...base, techniques: { 'thermal-control': { completedApplications: 1 } } },
        { ...base, techniques: { [heat]: { completedApplications: 1, xp: 2 } } },
        { ...base, specialties: { unknown: {} } },
        { ...base, specialties: { cooking: { copper: { completedOperations: 1 } } } },
        { ...base, specialties: { smithing: { smelting: { completedOperations: max }, copper: { completedOperations: 1 } } } },
        ...[-1, 1.2, '1', null, Infinity, NaN, max + 1].map(completedStudies =>
            ({ ...base, subjects: { metallurgy: { completedStudies, score: 0, completedUnitIds: [] } } }))]) {
        assert.ok(validateManufacturingProgression(invalid).length);
        assert.equal(readManufacturingEvidence(invalid, copper), null);
    }
    base.techniques[heat] = { completedApplications: max };
    assert.equal(afterManufacturingOperation(base, copper), null);
    assert.deepEqual(base.specialties, {});
});

test('worker identity, pending production and study persist across real save/load without replay', t => {
    const storage = new Map();
    t.after(() => { delete globalThis.localStorage; });
    globalThis.localStorage = {
        getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value),
        removeItem: key => storage.delete(key),
    };
    assert.ok(createAccountWithPassword('Evidence', 'pwd', { persistentLogin: true }).ok);
    let state = createArtisanState({ nationId: 'brasshaven', name: 'Artisan' });
    const progress = () => state.player.progression.manufacturingProgression;
    state.player.progression.manufacturingProgression = afterSubjectStudy(progress(), ...basics);
    assert.ok(addItemToContainer(state.player.inventoryState, 'inventory', { ...getResourceItem('item-redstone-copper-ore'), quantity: 2 }).ok);
    const started = startAtWorkshop(state, copper, 'forge');
    assert.ok(started.ok);
    const id = started.data.work.id;
    assert.equal(saveGame(state), true);
    state = loadCharacter('Artisan');
    assert.deepEqual(progress().specialties, {});
    assert.equal(progress().subjects.metallurgy.completedStudies, 1);
    const work = state.work.records.find(entry => entry.id === id);
    work.data.workerId = 'other';
    assert.ok(validateCurrentGameStateStructure(state).some(issue => issue.includes('participating character')));
    advanceWorldTime(state, started.data.task.durationSeconds);
    assert.equal(reconcileProductionWork(state)[0].code, 'production.worker-mismatch');
    assert.deepEqual(progress().specialties, {});
    work.data.workerId = state.player.id;
    assert.equal(reconcileProductionWork(state, { containerId: 'unavailable' })[0].code, 'production.output-pending');
    const expected = structuredClone(progress());
    assert.equal(expected.techniques[heat].completedApplications, 1);
    assert.equal(saveGame(state), true);
    state = loadCharacter('Artisan');
    assert.deepEqual(progress(), expected);
    assert.deepEqual(reconcileProductionWork(state), []);
    assert.equal(claimProductionOutputs(state, id).code, 'production.completed');
    assert.deepEqual(progress(), expected);
    assert.equal(saveGame(state), true);
    state = loadCharacter('Artisan');
    assert.equal(claimProductionOutputs(state, id).ok, false);
    assert.deepEqual(progress(), expected);
    const key = 'hearthHorizonAccounts';
    const registry = decodePayload(storage.get(key));
    const slot = registry.accounts[0].characters[0];
    const raw = decodePayload(slot.encodedState);
    for (const bad of [undefined, { ...expected, subjects: { invented: { completedStudies: 1 } } }]) {
        raw.player.progression.manufacturingProgression = bad;
        slot.encodedState = encodePayload(raw);
        storage.set(key, encodePayload(registry));
        assert.equal(loadCharacter('Artisan'), null);
    }
    delete state.player.progression.manufacturingProgression;
    assert.equal(saveGame(state), false);
});
