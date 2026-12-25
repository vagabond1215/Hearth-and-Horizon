import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGameState } from '../js/text/gameState.js';
import { getPlace } from '../js/text/data/places.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { startGatheringWork } from '../js/text/systems/gatheringWorkEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { advanceWorldTime } from '../js/text/systems/worldTimeEngine.js';
import { grantCapability } from '../js/text/systems/capabilityEngine.js';
import { startEncounter } from '../js/text/systems/combatActionEngine.js';
import { listLocalityDestinations, listLocalityPoints } from '../js/text/systems/localityEngine.js';
import { listTrainingOptionsAtPoi } from '../js/text/systems/trainingServiceEngine.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { createUiState } from '../js/text/ui/uiState.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';
import { learnLocality, useKnownPoi } from './helpers/localKnowledgeTestSupport.js';

function checkMenu(state) {
    const model = createGameViewModel(state);
    const { quick, groups } = model.actionMenu;
    const all = [...quick, ...groups.flatMap(group => group.actions)];
    assert.equal(all.length, model.contextualActions.length);
    assert.equal(new Set(all.map(action => action.id)).size, all.length);
    assert.deepEqual(new Set(all), new Set(model.contextualActions));
    for (const group of groups) {
        assert.ok(group.actions.length);
        const html = renderGameScreen(model, createUiState({ screen: 'game', actionCategory: group.id }));
        assert.ok(html.includes(`data-action-group="${group.id}" aria-expanded="true"`));
        for (const action of group.actions) assert.equal(html.split(`data-context-action="${action.id}"`).length, 2);
    }
    return model;
}

test('quick controls and expanded places cover all learned addresses and crossings without discovering them', () => {
    const state = createNewGameState();
    const fresh = checkMenu(state);
    assert.ok(!fresh.contextualActions.some(action => action.intent === 'locality.poi.visit'));
    learnLocality(state);
    const knowledge = structuredClone(state.localKnowledge);
    const model = checkMenu(state);
    assert.equal(model.scene.nearby.length, 8);
    assert.ok(model.scene.nearbyTotal > 8);
    assert.deepEqual(model.contextualActions.filter(a => a.intent === 'locality.poi.visit').map(a => a.payload.poiId),
        listLocalityPoints(state, { limit: Infinity }).map(p => p.id));
    assert.deepEqual(new Set(model.contextualActions.filter(a => a.intent === 'locality.move').map(a => a.payload.destinationId)),
        new Set(listLocalityDestinations(state).map(p => p.id)));
    assert.deepEqual(state.localKnowledge, knowledge);
});

test('venue services, instruction requirements, commitments and Leave coexist', () => {
    const state = createNewGameState({ nationId: 'brasshaven' });
    const id = 'poi-bastok-markets-rabid-wolf';
    assert.ok(useKnownPoi(state, id, 'talk').ok);
    const model = checkMenu(state);
    assert.ok(model.actionMenu.quick.some(a => a.label === 'Leave'));
    assert.ok(model.contextualActions.some(a => a.intent === 'commitment.accept'));
    assert.deepEqual(model.contextualActions.filter(a => a.intent === 'locality.poi').map(a => a.payload.action), listLocalityPoints(state)[0].actions);
    const training = model.contextualActions.filter(a => a.intent === 'training.learn');
    assert.equal(training.length, listTrainingOptionsAtPoi(state).filter(t => !t.known).length);
    assert.ok(training.some(a => a.blocker.includes('Vanguard Lv.3')));
    const npc = state.npcs.find(npc => npc.id === listLocalityPoints(state)[0].trainingNpcId);
    npc.identity.locationId = 'thornwall-southgate';
    assert.deepEqual(checkMenu(state).contextualActions.map(a => a.label), ['Leave']);
});

test('field controls project trackable animals, active gathering quantities and tool restrictions', () => {
    const state = createNewGameState();
    setPositionAndDiscover(state, 'west-elderwood', getPlace('west-elderwood').coordinateSystem.start);
    const model = checkMenu(state);
    assert.ok(model.contextualActions.length > 6);
    assert.ok(model.contextualActions.some(a => a.intent === 'population.encounter' && a.label.includes('Brush Hare')));
    assert.ok(model.contextualActions.some(a => a.intent === 'gathering.start' && !a.blocker && a.maxQuantity > 1));
    assert.ok(model.contextualActions.some(a => a.intent === 'gathering.start' && a.blocker.includes('tool')));
    assert.ok(model.contextualActions.every(a => !/population-|source-|resource-/.test(a.label)));
    assert.ok(model.contextualActions.every(a => !a.label.includes('Silverfin')));
});

test('combat retains every learned combat choice and ordinary utilities', () => {
    const state = createNewGameState({ mainJobId: 'elementalist' });
    for (const id of ['spell-ember-dart', 'spell-mending-thread', 'spell-stone-ward', 'technique-guarded-cut']) grantCapability(state.player, id);
    startEncounter(state, 'Brush Hare');
    const model = checkMenu(state);
    assert.ok(model.contextualActions.filter(a => a.intent === 'ability.activate').length >= 3);
    assert.ok(model.contextualActions.length > 6);
    assert.ok(model.actionMenu.quick.some(a => a.intent === 'combat.wait'));
    assert.ok(model.contextualActions.some(a => a.label === 'Spellbook'));
    assert.ok(!model.contextualActions.some(a => a.intent === 'gathering.start'));
});

test('trade scopes retain a complete catalog and independent selling and transfer controls', () => {
    const state = createNewGameState({ includeStartingDisciplineKit: true });
    advanceWorldTime(state, 8 * 3600);
    setPositionAndDiscover(state, 'crownfields', { x: 5, y: 1 });
    assert.ok(startGatheringWork(state, 'source-crownfields-field-pea-row', { quantity: 2 }).ok);
    assert.ok(advanceActiveActivityToCompletion(state).ok);
    setPositionAndDiscover(state, 'crownfields-grange', getPlace('crownfields-grange').coordinateSystem.start);
    learnLocality(state);
    const id = 'poi-crownfields-grange-exchange';
    useKnownPoi(state, id, 'shop');
    const model = checkMenu(state);
    const trade = model.settlementServices.trade;
    assert.ok(trade.buyOffers.length > 8);
    const peas = trade.sellOffers.find(offer => offer.itemId === 'item-crownfields-field-pea');
    assert.equal(peas.quantity, 2);
    assert.ok(peas.action);
    const ui = createUiState({ screen: 'game', activeView: 'craft', viewSections: { craft: 'trade' } });
    ui.tradeShop = id;
    for (const scope of ['all', 'buy', 'sell']) {
        ui.tradeScope = scope;
        const html = renderGameScreen(model, ui);
        assert.equal(html.includes('<h3>Sell</h3>'), scope !== 'buy');
        assert.equal(html.includes(trade.buyOffers.at(-1).name), scope !== 'sell');
    }
    const bag = state.player.inventoryState.containers.inventory.items;
    bag.push(structuredClone(bag.find(item => item.id === peas.itemId)));
    const duplicate = checkMenu(state);
    const lots = duplicate.settlementServices.trade.sellOffers.filter(offer => offer.itemId === peas.itemId);
    assert.deepEqual(lots.map(lot => !!lot.action), [true, false]);
    assert.ok(renderGameScreen(duplicate, ui).includes('Sell or move the earlier stack first.'));
    assert.ok(model.information.actions.some(a => a.payload.command?.startsWith('transfer bronze-sword from inventory to wardrobe1')));
});