import test from 'node:test';
import assert from 'node:assert/strict';

import { BACKSTORIES } from '../js/text/data/characterCreationContent.js';
import { createNewGameState } from '../js/text/gameState.js';
import {
    advanceCreatorStep,
    createCreatorGameOptions,
    createGuidedCreatorState,
    describeCreatorOpening,
    getCreatorSummary,
    getRaceOptions,
    getStartingJobOptions,
    selectCreatorRace,
    selectCreatorSex,
    setCreatorName,
    validateCreator,
} from '../js/text/systems/characterCreationModel.js';

test('guided creator exposes meaningful ancestry and starting discipline choices', () => {
    assert.equal(getRaceOptions().length, 5);
    assert.deepEqual(getStartingJobOptions().map((job) => job.id), ['vanguard', 'pugilist', 'lifewarden', 'elementalist', 'spellblade', 'shadowhand']);
});

test('guided creator enforces allowed ancestry sex combinations', () => {
    let creator = createGuidedCreatorState({ raceId: 'human', sex: 'female' });
    creator = selectCreatorRace(creator, 'korren');

    assert.equal(creator.raceId, 'korren');
    assert.equal(creator.sex, 'male');
    assert.equal(selectCreatorSex(creator, 'female').sex, 'male');
});

test('guided creator builds summary and game-state options', () => {
    let creator = createGuidedCreatorState({ nationId: 'brasshaven', mainJobId: 'pugilist', raceId: 'korren' });
    creator = setCreatorName(creator, 'Stone Son');
    creator = advanceCreatorStep(creator, 3);

    assert.deepEqual(validateCreator(creator), []);
    assert.match(getCreatorSummary(creator).startingCity, /Brasshaven Market Ring/);

    const options = createCreatorGameOptions(creator);
    assert.equal(options.includeStartingDisciplineKit, true);
    const state = createNewGameState(options);
    assert.equal(state.player.identity.name, 'Stone Son');
    assert.equal(state.currentPlaceId, 'brasshaven-market-ring');
    assert.equal(state.player.jobs.mainJobId, 'pugilist');
    assert.equal(state.player.inventoryState.containers.inventory.items.length, 2);
});

test('guided creator requires a name before final confirmation', () => {
    const creator = createGuidedCreatorState();
    assert.match(validateCreator(creator).join('\n'), /Name is required/);
    const opening = describeCreatorOpening(setCreatorName(creator, 'Ashen')).join('\n');
    assert.match(opening, /Ashen/);
    assert.match(opening, /Halric Dane|Sera Talwin/);
});

test('formative memories remain independent of ancestry, training and starting power', () => {
    assert.equal(new Set(BACKSTORIES.map(story => story.id)).size, 10);
    for (const nationId of ['thornwall', 'brasshaven', 'mistmere']) {
        for (const story of BACKSTORIES) {
            const draft = createGuidedCreatorState({ name: 'Reed', nationId, backstoryId: story.id });
            const creator = selectCreatorRace(draft, 'korren');
            assert.equal(getCreatorSummary(creator).backstory, story);
            assert.deepEqual(validateCreator(creator), []);
            const options = createCreatorGameOptions(creator);
            const state = createNewGameState(options);
            const baseline = createNewGameState({ ...options, backstoryId: undefined });
            assert.equal(state.player.identity.backstoryId, story.id);
            const before = structuredClone(state.localKnowledge);
            const lines = describeCreatorOpening(creator, state);
            const text = lines.join(' ');
            assert.ok(text.includes(state.location));
            assert.ok(text.includes('Morning'));
            assert.ok(text.includes('Reed'));
            assert.ok(text.includes(state.player.jobs.mainJobName));
            if (story.memory) assert.ok(lines.includes(story.memory));
            assert.equal(text.includes('You grew up'), story.id === 'local');
            assert.doesNotMatch(text, /leaves you at|your ferry|you reach .* with a|night rain/i);
            if (story.id === 'unwritten') assert.equal(lines.length, 5);
            assert.deepEqual(state.localKnowledge, before);
            for (const key of ['wallet', 'progression', 'jobs', 'equipment', 'inventoryState', 'resources', 'keyItems', 'flags']) {
                assert.deepEqual(state.player[key], baseline.player[key], key);
            }
            assert.deepEqual(state.relationships, baseline.relationships);
            assert.deepEqual(state.abilities, baseline.abilities);
        }
    }
});

test('opening reflects the actual inventory and time, and rejects invented backstories', () => {
    const creator = createGuidedCreatorState({ name: 'Reed' });
    assert.equal(creator.backstoryId, 'unwritten');
    const state = createNewGameState({ startWorldTimeSeconds: 22 * 3600 });
    const text = describeCreatorOpening(creator, state).join(' ');
    assert.match(text, /Night in Thornwall Southgate/);
    assert.doesNotMatch(text, /Bronze Sword|Leather Vest/);
    assert.match(validateCreator({ ...creator, backstoryId: 'missing' }).join(' '), /backstory/);
    assert.throws(() => createNewGameState({ backstoryId: 'missing' }), /backstory/);
});
