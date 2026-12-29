import { discoverAccessibleRecipes, validateRecipeDiscoveries } from '../js/text/systems/recipeDiscoveryEngine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { getPlace } from '../js/text/data/places.js';
import { createNewGameState } from '../js/text/gameState.js';
import { createCommandRouter } from '../js/text/commandRouter.js';
import { getProductionDefinition, listProductionDefinitions } from '../js/text/data/productionCatalog.js';
import { getCanonicalItem } from '../js/text/data/canonicalItemRegistry.js';
import { listRecipeEditions, getRecipeEditionForRecipe } from '../js/text/data/recipeEditionCatalog.js';
import { getPoiReferenceCollection } from '../js/text/data/recipeReferenceCatalog.js';
import { canConsultReferenceCollection, getAccessibleRecipeReferences } from '../js/text/systems/recipeReferenceAccessEngine.js';
import { selectStableReferenceStock } from '../js/text/data/recipeReferenceStock.js';
import { listRecipeAwareness, listRecipeAvailability } from '../js/text/systems/recipeAvailabilityEngine.js';
import { recipeTrade } from '../js/text/data/recipeTrades.js';
import { availableLessons, knowsRecipe, recipeKey, studyRecipeSource, studyRecipeTheory } from '../js/text/systems/recipeKnowledge.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';
import { createUiState, discoverCraftViewRecipes, setActiveView } from '../js/text/ui/uiState.js';
import { claimProductionOutputs, listAvailableProduction, startProductionWork } from '../js/text/systems/productionEngine.js';
import { addItemToContainer, getContainerItemQuantity, setHomeAccess } from '../js/text/systems/inventoryEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { getWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { enterLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { beginHomeInfrastructureProject } from '../js/text/systems/homeInfrastructureEngine.js';
import { startCultivationPreparation } from '../js/text/systems/cultivationEngine.js';
import { validateCurrentGameStateStructure } from '../js/text/systems/currentGameStateSchema.js';
import { exploreTowardFixture, reachPoi } from './helpers/localKnowledgeTestSupport.js';

const studio = 'poi-bastok-markets-reinberta';
const draw = 'process-material-copper-wire';
const ingot = 'item-redstone-copper-ingot';
const wire = 'item-material-copper-wire';
const smelt = 'process-redstone-copper-ingot';
const fresh = () => createNewGameState({ nationId: 'brasshaven' });
function visit(state, poi) {
    referencePoi(state, poi, { learnedName: true });
    assert.ok(exploreTowardFixture(state, { targetPoiId: poi }).ok);
    assert.ok(enterLocalityPoi(state, poi).ok);
}
function craft(state, craftTrade = '', recipeId = null) {
    const ui = createUiState({ screen: 'game', activeView: 'craft' });
    ui.craftTrade = craftTrade;
    ui.craftRecipeId = recipeId;
    return renderGameScreen(createGameViewModel(state, ui), ui);
}

function codexRecipes(state) {
    const ui = createUiState({ screen: 'game', activeView: 'codex', viewSections: { codex: 'recipes' } });
    return renderGameScreen(createGameViewModel(state, ui), ui);
}

test('arrival has no property, manufacturing objectives or inherited patterns', () => {
    const state = fresh();
    const model = createGameViewModel(state);
    assert.equal(listAvailableProduction(state).length, 4);
    assert.ok(knowsRecipe(state, smelt));
    assert.ok(!knowsRecipe(state, draw));
    assert.deepEqual(state.player.inventoryState.home.placedFurniture, []);
    assert.deepEqual(availableLessons(state), []);
    assert.ok(!studyRecipeSource(state, 'book-apprentice-smithing').ok);
    for (const id of ['storage-chest', 'joiners-workbench', 'field-satchel']) assert.ok(!beginHomeInfrastructureProject(state, id).ok);
    assert.deepEqual(state.projects.records, []);
    assert.ok(!startCultivationPreparation(state).ok);
    assert.equal(state.cultivation.plot.phase, 'unprepared');
    const route = createCommandRouter(state);
    assert.match(route('home enter'), /no established storage/i);
    assert.equal(state.player.inventoryState.home.isAtHome, false);
    assert.ok(!model.opportunities.entries.some(e => /satchel|sweetroot bed|storage chest|workbench/i.test(e.title)));
    assert.ok(!model.contextualActions.some(a => /production|cultivation|home\.infrastructure/.test(a.intent)));
    assert.doesNotMatch(craft(state), /Draw Copper Wire|Study · Apprentice Metalworking/);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('studio study is local, idempotent, bounded and independent from proficiency and materials', () => {
    const state = fresh();
    visit(state, studio);
    const lessons = availableLessons(state);
    assert.ok(lessons.some(b => b.kind === 'Specialty tome'));
    for (const source of lessons) for (const id of source.recipes) assert.ok(getProductionDefinition(id), id);
    const before = JSON.stringify(state.player.inventoryState);
    const coin = state.player.wallet.coin;
    assert.match(craft(state), /Study · Apprentice Metalworking/);
    const pattern = lessons.find(source => source.kind === 'Individual pattern');
    assert.ok(pattern);
    assert.ok(studyRecipeSource(state, pattern.id).ok);
    assert.ok(knowsRecipe(state, pattern.recipes[0]));
    assert.ok(studyRecipeSource(state, 'book-apprentice-smithing').ok);
    assert.ok(!studyRecipeSource(state, 'book-apprentice-smithing').ok);
    assert.deepEqual(state.player.progression.recipeFamiliarity[draw], { studySessions: 1, successfulExecutions: 0 });
    assert.equal(state.player.keyItems.filter(id => id === 'book-apprentice-smithing').length, 1);
    assert.ok(knowsRecipe(state, draw));
    assert.ok(!knowsRecipe(state, 'craft-material-silver-setting-kit'));
    assert.ok(studyRecipeSource(state, 'book-fine-metal').ok);
    assert.ok(knowsRecipe(state, 'craft-material-silver-setting-kit'));
    assert.equal(getWorkProficiency(state.player, 'metalworking'), 0);
    const result = startProductionWork(state, draw);
    assert.ok(!result.ok);
    assert.match(result.data.blockers.join(' '), /proficiency/);
    assert.match(result.data.blockers.join(' '), /Copper Ingot/);
    assert.equal(JSON.stringify(state.player.inventoryState), before);
    assert.equal(state.player.wallet.coin, coin);
    assert.match(craft(state, 'Metalworking'), /Draw Copper Wire/);
    assert.doesNotMatch(craft(state, 'Jewelcraft'), /Draw Copper Wire/);
    assert.ok(!createGameViewModel(state).contextualActions.some(a => a.intent.startsWith('production.')));
    leaveLocalityPoi(state);
    assert.match(startProductionWork(state, draw, { stationTags: ['forge'] }).data.blockers.join(' '), /facility/i);
    const evidence = JSON.stringify(state.player.progression.recipeFamiliarity);
    assert.ok(!studyRecipeSource(state, 'book-basic-smithing').ok);
    assert.equal(JSON.stringify(state.player.progression.recipeFamiliarity), evidence);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('reference-backed work needs no study grant and existing work remains collectible once', () => {
    const state = fresh();
    visit(state, studio);
    const bag = state.player.inventoryState;
    assert.ok(addItemToContainer(bag, 'inventory', { ...getCanonicalItem('item-redstone-copper-ore'), quantity: 2 }).ok);
    assert.ok(startProductionWork(state, smelt).ok);
    assert.ok(advanceActiveActivityToCompletion(state).ok);
    assert.equal(getContainerItemQuantity(bag, 'inventory', ingot), 1);
    assert.ok(!knowsRecipe(state, draw));
    assert.match(craft(state, 'Metalworking', draw), /Reference available/);
    const started = startProductionWork(state, draw);
    assert.ok(started.ok);
    assert.equal(state.player.progression.recipeFamiliarity?.[draw], undefined);
    assert.ok(!knowsRecipe(state, draw));
    const old = structuredClone(state);
    old.player.keyItems = old.player.keyItems.filter(id => !id.startsWith('book-'));
    assert.deepEqual(validateCurrentGameStateStructure(old), []);
    const orderUi = createUiState({ screen: 'game', activeView: 'craft' });
    orderUi.craftStatuses = ['practiced'];
    assert.match(renderGameScreen(createGameViewModel(old, orderUi), orderUi), /Finish · Draw Copper Wire/);
    assert.ok(advanceActiveActivityToCompletion(old).ok);
    assert.ok(!claimProductionOutputs(old, started.data.work.id).ok);
    assert.equal(old.player.progression.recipeFamiliarity[draw].successfulExecutions, 1);
    assert.equal(old.player.progression.recipeFamiliarity[smelt].successfulExecutions, 1);
    assert.equal(getContainerItemQuantity(old.player.inventoryState, 'inventory', wire), 2);
    assert.ok(!knowsRecipe(old, draw));
});

test('trade organization preserves authored requirements and distinguishes material processing', () => {
    for (const d of listProductionDefinitions()) {
        const { parent, specialty } = recipeTrade(d);
        assert.ok(parent && specialty, d.id);
        assert.ok(!['mining', 'fishing', 'logging', 'cultivation'].includes(parent.toLowerCase()));
    }
    assert.equal(recipeTrade(getProductionDefinition(draw)).parent, 'Metalworking');
    assert.equal(recipeTrade(getProductionDefinition('craft-elderwood-hide-binding')).parent, 'Leatherworking');
    assert.equal(recipeTrade(getProductionDefinition('craft-material-oak-plank')).parent, 'Woodworking');
    assert.match(startProductionWork(fresh(), 'process-timbercross-clean-bronze-dace').data.blockers.join(' '), /cutting/);
});

test('established storage is local, an old bed is preserved and new soil work needs a spade', () => {
    const state = fresh();
    state.player.inventoryState.home.placedFurniture.push('bronze-bed', 'maple-table');
    assert.ok(setHomeAccess(state, true).ok);
    assert.ok(!startCultivationPreparation(state).ok, 'old furniture is not land tenure');
    state.cultivation.plot.harvestCount = 1;
    assert.match(startCultivationPreparation(state).display.text, /spade/);
    setPositionAndDiscover(state, 'south-redstone-reach', getPlace('south-redstone-reach').coordinateSystem.start);
    assert.equal(state.player.inventoryState.home.isAtHome, false);
    assert.ok(!setHomeAccess(state, true).ok);
    assert.deepEqual(state.player.inventoryState.home.placedFurniture, ['bronze-bed', 'maple-table']);
});

test('neither station nor tool options can authorize generic processing in a commercial district', () => {
    const state = fresh();
    const request = startProductionWork(state, 'process-timbercross-clean-bronze-dace',
        { stationTags: ['kitchen', 'workshop'], toolTags: ['cutting'] });
    assert.ok(!request.ok);
    assert.match(request.data.blockers.join(' '), /workstation/);
    assert.match(request.data.blockers.join(' '), /cutting/);
});

test('grouping recipes into a new edition preserves individually learned patterns', () => {
    const state = fresh();
    const tin = 'process-material-tin-ingot';
    const bronze = 'process-material-bronze-ingot';
    state.player.keyItems.push('pattern-' + tin);
    assert.ok(knowsRecipe(state, tin));
    assert.ok(!knowsRecipe(state, bronze));
    visit(state, studio);
    const tome = availableLessons(state).find(source => source.id === 'book-base-metal-alloys');
    assert.ok(tome);
    assert.equal(tome.recipes.length, 5);
    for (const id of tome.recipes) assert.ok(getProductionDefinition(id), id);
    assert.ok(studyRecipeSource(state, tome.id).ok);
    for (const id of tome.recipes) assert.ok(knowsRecipe(state, id), id);
    assert.ok(!studyRecipeSource(state, tome.id).ok);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('woodworking reference access does not confer the classified woodshop capability', () => {
    const state = fresh();
    const district = 'thornwall-crownward';
    assert.ok(setPositionAndDiscover(state, district, getPlace(district).coordinateSystem.start).ok);
    const support = 'poi-sandoria-n-amarefice';
    const facility = 'poi-sandoria-n-cheupirudaux';
    const recipe = 'craft-elderwood-resin-board';
    const bag = state.player.inventoryState;
    for (const id of ['item-elderwood-hardwood', 'item-elderwood-amber-resin']) {
        assert.ok(addItemToContainer(bag, 'inventory', { ...getCanonicalItem(id), quantity: 1 }).ok);
    }
    // Synthetic fixture only: reach and enter the actual support venue, not the classified shop.
    reachPoi(state, support);
    assert.ok(enterLocalityPoi(state, support).ok);
    assert.ok(studyRecipeSource(state, 'book-basic-wood').ok);
    assert.ok(knowsRecipe(state, recipe));
    const before = JSON.stringify(bag);
    const blocked = startProductionWork(state, recipe);
    assert.ok(!blocked.ok);
    assert.match(blocked.data.blockers.join(' '), /No accessible classified facility/);
    assert.equal(JSON.stringify(bag), before);
    assert.ok(leaveLocalityPoi(state).ok);
    reachPoi(state, facility);
    assert.ok(enterLocalityPoi(state, facility).ok);
    assert.ok(startProductionWork(state, recipe).ok);
    assert.equal(getContainerItemQuantity(bag, 'inventory', 'item-elderwood-hardwood'), 0);
    assert.equal(getContainerItemQuantity(bag, 'inventory', 'item-elderwood-amber-resin'), 0);
    assert.ok(advanceActiveActivityToCompletion(state).ok);
});

test('fixed edition catalog preserves unique canonical membership and immutable study keys', () => {
    const editions = listRecipeEditions();
    assert.ok(Object.isFrozen(editions));
    const expected = [
    [
        "book-basic-smithing",
        "craft-copper-trail-clasp",
        "salvage-copper-trail-clasp",
        "process-copper-scrap-remelt"
    ],
    [
        "book-apprentice-smithing",
        "process-material-copper-wire",
        "craft-material-iron-nail-set",
        "craft-material-iron-hinge-set"
    ],
    [
        "book-journeyman-smithing",
        "process-material-silver-ingot",
        "process-material-silver-wire"
    ],
    [
        "book-master-smithing",
        "craft-material-cloudsilver-spellwire",
        "craft-material-steel-blade-blank"
    ],
    [
        "book-fine-metal",
        "craft-material-silver-setting-kit"
    ],
    [
        "book-basic-leather",
        "process-elderwood-tanned-hide",
        "craft-elderwood-hide-binding",
        "craft-elderwood-forester-gloves"
    ],
    [
        "book-leather-patterns",
        "craft-leather-vest",
        "craft-leather-trousers",
        "craft-elderwood-waywarden-mantle"
    ],
    [
        "book-basic-wood",
        "craft-elderwood-resin-board",
        "process-elderwood-resin-pitch",
        "craft-elderwood-trail-repair-bundle",
        "craft-elderwood-hunters-bracer"
    ],
    [
        "book-basic-provisions",
        "cook-starfen-bluekelp-broth",
        "cook-silverfin-sweetroot-stew"
    ],
    [
        "book-fish-preparation",
        "process-starfen-clean-silverfin",
        "cook-starfen-cleaned-silverfin-broth"
    ],
    [
        "book-base-metal-alloys",
        "process-material-tin-ingot",
        "process-material-lead-ingot",
        "process-material-bronze-ingot",
        "process-material-pewter-ingot",
        "process-material-solder-bar"
    ]
];
    assert.deepEqual(editions.map(book => [book.id, ...book.recipes]), expected);
    assert.equal(new Set(editions.map(book => book.id)).size, editions.length);
    const members = editions.flatMap(book => book.recipes);
    assert.equal(members.length, 30);
    assert.equal(new Set(members).size, members.length);
    for (const book of editions) {
        assert.ok(Object.isFrozen(book));
        assert.ok(Object.isFrozen(book.recipes));
        for (const id of book.recipes) {
            assert.ok(getProductionDefinition(id), id);
            assert.equal(getRecipeEditionForRecipe(id), book);
            assert.equal(recipeKey(id), book.id);
        }
    }
    assert.equal(getRecipeEditionForRecipe(smelt), null);
    assert.equal(recipeKey(smelt), 'pattern-' + smelt);
});

test('reference collections are stable POI-scoped offers, not facilities or owned storage', () => {
    const poi = { id: 'fixture-support', tags: ['woodworking', 'craftSupport'] };
    const first = getPoiReferenceCollection(poi);
    assert.deepEqual(first, getPoiReferenceCollection(structuredClone(poi)));
    assert.equal(first.id, 'reference-collection:fixture-support');
    assert.equal(first.storageKind, 'unspecified');
    assert.ok(Object.isFrozen(first.sources));
    assert.ok(first.sources.some(source => source.id === 'book-basic-wood'));
    assert.ok(!first.sources.some(source => source.id === 'book-basic-smithing'));
    assert.notEqual(first.id, getPoiReferenceCollection({ ...poi, id: 'fixture-other' }).id);
    assert.equal(getPoiReferenceCollection({ id: 'fixture-empty', tags: [] }), null);
    const state = fresh();
    visit(state, studio);
    const before = JSON.stringify(state);
    assert.deepEqual(availableLessons(state), availableLessons(state));
    assert.equal(JSON.stringify(state), before);
    leaveLocalityPoi(state);
    assert.deepEqual(availableLessons(state), []);
});

test('authored reference storage overrides generic edition selection independently of equipment', () => {
    const support = getPoiReferenceCollection({ id: 'poi-sandoria-n-amarefice', tags: [] });
    assert.equal(support.storageKind, 'shelf');
    assert.deepEqual(support.sources.map(source => source.id), ['book-basic-wood']);
    const shop = getPoiReferenceCollection({ id: 'poi-sandoria-n-cheupirudaux', tags: ['woodworking'] });
    assert.equal(shop.storageKind, 'plan-rack');
    assert.notEqual(shop.id, support.id);
    assert.ok(shop.sources.some(source => source.id === 'book-basic-wood'));
    const studioCollection = getPoiReferenceCollection({ id: studio, tags: ['goldsmithing'] });
    assert.equal(studioCollection.sources.filter(source => source.id.startsWith('book-')).length, 6);
    assert.deepEqual(studioCollection, getPoiReferenceCollection({ id: studio, tags: ['goldsmithing'] }));
});

test('reference consultation is local, fail-closed and independent of learned status', () => {
    const state = fresh();
    visit(state, studio);
    const collection = getPoiReferenceCollection({ id: studio, tags: ['goldsmithing'] });
    assert.ok(canConsultReferenceCollection(state, collection));
    assert.ok(!canConsultReferenceCollection(state, { ...collection, accessPolicy: 'private' }));
    assert.ok(!canConsultReferenceCollection(state, { ...collection, accessPolicy: undefined }));
    assert.ok(!canConsultReferenceCollection(state, { ...collection, poiId: 'other' }));
    assert.ok(studyRecipeSource(state, 'book-apprentice-smithing').ok);
    assert.ok(getAccessibleRecipeReferences(state).some(source => source.id === 'book-apprentice-smithing'));
    assert.ok(!availableLessons(state).some(source => source.id === 'book-apprentice-smithing'));
    leaveLocalityPoi(state);
    assert.deepEqual(getAccessibleRecipeReferences(state), []);
    assert.ok(knowsRecipe(state, draw));
});

test('optional reference stock is deterministic, bounded, unique and excludes core texts', () => {
    const request = { collectionId: 'fixture-shelf', poolId: 'fixture-v1',
        eligibleIds: ['a', 'b', 'c', 'd', 'a'], coreIds: ['a'], count: 2 };
    const selected = selectStableReferenceStock(request);
    assert.equal(selected.length, 2);
    assert.equal(new Set(selected).size, 2);
    assert.ok(!selected.includes('a'));
    assert.ok(selected.every(id => request.eligibleIds.includes(id)));
    assert.ok(Object.isFrozen(selected));
    assert.deepEqual(selected, selectStableReferenceStock(structuredClone(request)));
    assert.deepEqual(selected, selectStableReferenceStock({ ...request, eligibleIds: [...request.eligibleIds].reverse() }));
    assert.equal(selectStableReferenceStock({ ...request, count: 99 }).length, 3);
    assert.deepEqual(selectStableReferenceStock({ ...request, count: -1 }), []);
    assert.deepEqual(selectStableReferenceStock({ ...request, count: 0 }), []);
    assert.deepEqual(selectStableReferenceStock({ ...request, poolId: '' }), []);
});

test('recipe-first projection exposes temporary references without granting knowledge', () => {
    const state = fresh();
    assert.equal(listRecipeAvailability(state).length, 4);
    visit(state, studio);
    const before = JSON.stringify(state);
    const entries = listRecipeAvailability(state);
    const entry = entries.find(row => row.recipeId === draw);
    assert.equal(entry.knowledgeMode, 'reference');
    assert.equal(entry.learned, false);
    assert.equal(entry.referenceAvailable, true);
    assert.ok(entry.sources.some(source => source.id === 'book-apprentice-smithing'));
    assert.equal(new Set(entries.map(row => row.recipeId)).size, entries.length);
    assert.deepEqual(entries, listRecipeAvailability(state));
    assert.equal(JSON.stringify(state), before);
    assert.ok(!knowsRecipe(state, draw));
    leaveLocalityPoi(state);
    assert.ok(!listRecipeAvailability(state).some(row => row.recipeId === draw));
    visit(state, studio);
    assert.ok(studyRecipeSource(state, 'book-apprentice-smithing').ok);
    const learned = listRecipeAvailability(state).find(row => row.recipeId === draw);
    assert.equal(learned.knowledgeMode, 'learned');
    assert.equal(learned.referenceAvailable, true);
    leaveLocalityPoi(state);
    const independent = listRecipeAvailability(state).find(row => row.recipeId === draw);
    assert.equal(independent.learned, true);
    assert.equal(independent.referenceAvailable, false);
});

test('remembered recipe awareness persists without granting reference-free execution', () => {
    const state = fresh();
    visit(state, studio);
    const before = JSON.stringify(state);
    const reference = listRecipeAwareness(state).find(entry => entry.recipeId === draw);
    assert.equal(reference.knowledgeMode, 'reference');
    assert.equal(reference.remembered, false);
    assert.equal(JSON.stringify(state), before);
    state.player.progression.recipeFamiliarity = { [draw]: { studySessions: 0, successfulExecutions: 1 } };
    leaveLocalityPoi(state);
    const remembered = listRecipeAwareness(state).find(entry => entry.recipeId === draw);
    assert.equal(remembered.knowledgeMode, 'remembered');
    assert.equal(remembered.referenceAvailable, false);
    assert.equal(remembered.learned, false);
    assert.equal(remembered.familiarity.successfulExecutions, 1);
    assert.ok(Object.isFrozen(remembered.familiarity));
    assert.ok(!listRecipeAvailability(state).some(entry => entry.recipeId === draw));
    const html = codexRecipes(state);
    assert.match(html, /data-codex-recipe="process-material-copper-wire"/);
    assert.match(html, /Reference required for a new start/);
    assert.doesNotMatch(html, /Start · Draw Copper Wire/);
    assert.doesNotMatch(craft(state, 'Metalworking', draw), /data-craft-recipe="process-material-copper-wire"/);
    assert.ok(!startProductionWork(state, draw).ok);
    assert.match(startProductionWork(state, draw).data.blockers.join(' '), /Recipe not learned/);
    assert.deepEqual(validateCurrentGameStateStructure(state), []);
});

test('Craft status filters compatible reference recipes without changing knowledge or work authority', () => {
    const state = fresh();
    visit(state, studio);
    state.player.progression.recipeFamiliarity = { [draw]: { studySessions: 0, successfulExecutions: 1 } };
    const ui = createUiState({ screen: 'game', activeView: 'craft' });
    const render = () => renderGameScreen(createGameViewModel(state, ui), ui);
    const snapshot = () => JSON.stringify({ progression: state.player.progression, keys: state.player.keyItems, inventory: state.player.inventoryState, work: state.work });
    assert.match(render(), /Draw Copper Wire/);
    assert.match(render(), /data-craft-recipe="process-material-copper-wire" data-knowledge-status="discovered"/);
    assert.doesNotMatch(render(), /data-recipe-details="process-material-copper-wire"/);
    ui.craftRecipeId = draw;
    assert.match(render(), /data-recipe-details="process-material-copper-wire"/);
    const before = snapshot();
    ui.craftStatuses = ['learned'];
    assert.doesNotMatch(render(), /Draw Copper Wire/);
    assert.doesNotMatch(render(), /data-recipe-details="process-material-copper-wire"/);
    ui.craftStatuses = ['discovered'];
    assert.match(render(), /Draw Copper Wire/);
    ui.craftStatuses = ['learned', 'discovered'];
    assert.match(render(), /Draw Copper Wire/);
    assert.match(render(), /Smelt Redstone Copper/);
    ui.craftStatuses = ['practiced'];
    assert.doesNotMatch(render(), /Draw Copper Wire/);
    ui.craftStatuses = [];
    assert.match(render(), /Draw Copper Wire/);
    assert.equal(snapshot(), before);
});

test('explicit accessible instruction discovery persists without familiarity or independent execution', () => {
    const state = fresh();
    assert.equal(discoverAccessibleRecipes(state), 0);
    assert.equal(state.player.progression.recipeDiscoveries, undefined);
    visit(state, studio);
    assert.ok(discoverAccessibleRecipes(state) > 0);
    assert.equal(discoverAccessibleRecipes(state), 0);
    assert.equal(state.player.progression.recipeDiscoveries[draw], true);
    assert.equal(state.player.progression.recipeFamiliarity?.[draw], undefined);
    leaveLocalityPoi(state);
    const restored = JSON.parse(JSON.stringify(state));
    assert.deepEqual(validateCurrentGameStateStructure(restored), []);
    const entry = listRecipeAwareness(restored).find(row => row.recipeId === draw);
    assert.equal(entry.remembered, true);
    assert.equal(entry.referenceAvailable, false);
    assert.equal(entry.learned, false);
    assert.deepEqual(entry.familiarity, { studySessions: 0, successfulExecutions: 0 });
    assert.ok(!startProductionWork(restored, draw).ok);
    assert.ok(validateRecipeDiscoveries({ [draw]: false }).length);
    assert.ok(validateRecipeDiscoveries({ 'not-a-recipe': true }).length);
});

test('explicit Craft browsing discovers accessible instructions, not trade views or rendering', () => {
    const state = fresh();
    visit(state, studio);
    const ui = createUiState({ screen: 'game', activeView: 'scene' });
    assert.equal(discoverCraftViewRecipes(state, ui), 0);
    setActiveView(ui, 'craft');
    ui.viewSections.craft = 'trade';
    assert.equal(discoverCraftViewRecipes(state, ui), 0);
    ui.viewSections.craft = 'workshop';
    renderGameScreen(createGameViewModel(state, ui), ui);
    assert.equal(state.player.progression.recipeDiscoveries, undefined);
    assert.ok(discoverCraftViewRecipes(state, ui) > 0);
    assert.equal(discoverCraftViewRecipes(state, ui), 0);
    assert.equal(state.player.progression.recipeDiscoveries[draw], true);
    assert.equal(state.player.progression.recipeFamiliarity?.[draw], undefined);
    leaveLocalityPoi(state);
    assert.equal(discoverCraftViewRecipes(state, ui), 0);
    assert.match(codexRecipes(state), /data-codex-recipe="process-material-copper-wire"/);
    assert.doesNotMatch(craft(state), /data-craft-recipe="process-material-copper-wire"|Start · Draw Copper Wire/);
});

test('recipe command discovers only accessible instructions and retains awareness without learning', () => {
    const state = fresh();
    const route = createCommandRouter(state);
    assert.match(route('recipes'), /Smelt Redstone Copper/);
    assert.doesNotMatch(route('recipes'), /Draw Copper Wire/);
    visit(state, studio);
    assert.match(route('recipes unknown'), /Usage: recipes/);
    assert.equal(state.player.progression.recipeDiscoveries, undefined);
    const keys = [...state.player.keyItems];
    assert.match(route('recipes'), /Draw Copper Wire · Discovered · Reference available/);
    const discoveries = JSON.stringify(state.player.progression.recipeDiscoveries);
    assert.match(route('recipes'), /Draw Copper Wire · Discovered/);
    assert.equal(JSON.stringify(state.player.progression.recipeDiscoveries), discoveries);
    assert.equal(state.player.progression.recipeFamiliarity?.[draw], undefined);
    assert.deepEqual(state.player.keyItems, keys);
    leaveLocalityPoi(state);
    assert.match(route('recipes'), /Draw Copper Wire · Discovered · No reference available/);
    assert.ok(!startProductionWork(state, draw).ok);
});

test('reference command lists titles without discovery and examines only the selected accessible source', () => {
    const state = fresh();
    const route = createCommandRouter(state);
    assert.match(route('references book-apprentice-smithing'), /unavailable/i);
    visit(state, studio);
    assert.match(route('references'), /book-apprentice-smithing/);
    assert.equal(state.player.progression.recipeDiscoveries, undefined);
    assert.match(route('references book-apprentice-smithing'), /Draw Copper Wire/);
    const ids = getRecipeEditionForRecipe(draw).recipes;
    assert.deepEqual(Object.keys(state.player.progression.recipeDiscoveries).sort(), [...ids].sort());
    assert.equal(state.player.progression.recipeFamiliarity?.[draw], undefined);
    assert.ok(!knowsRecipe(state, draw));
    leaveLocalityPoi(state);
    assert.match(route('references book-apprentice-smithing'), /unavailable/i);
    assert.ok(state.player.progression.recipeDiscoveries[draw]);
});

test('Craft exposes accessible reference examination independently of legacy study', () => {
    const state = fresh();
    assert.doesNotMatch(craft(state), /Examine · Apprentice Metalworking/);
    visit(state, studio);
    const before = JSON.stringify(state.player.progression);
    assert.match(craft(state), /Examine · Apprentice Metalworking/);
    assert.equal(JSON.stringify(state.player.progression), before);
    assert.ok(studyRecipeSource(state, 'book-apprentice-smithing').ok);
    assert.match(craft(state), /Examine · Apprentice Metalworking/);
    leaveLocalityPoi(state);
    assert.doesNotMatch(craft(state), /Examine · Apprentice Metalworking/);
});

test('theoretical study records discovery and evidence without granting permanent knowledge', () => {
    const state = fresh();
    const id = 'book-apprentice-smithing';
    assert.ok(!studyRecipeTheory(state, id).ok);
    visit(state, studio);
    const keys = [...state.player.keyItems];
    assert.ok(studyRecipeTheory(state, id).ok);
    assert.deepEqual(state.player.keyItems, keys);
    assert.ok(!knowsRecipe(state, draw));
    assert.ok(state.player.progression.recipeDiscoveries[draw]);
    assert.deepEqual(state.player.progression.recipeFamiliarity[draw], { studySessions: 1, successfulExecutions: 0 });
    assert.ok(!studyRecipeTheory(state, id).ok);
    leaveLocalityPoi(state);
    assert.ok(!studyRecipeTheory(state, id).ok);
    assert.ok(!knowsRecipe(state, draw));
    assert.ok(knowsRecipe(state, smelt));
});


test('Silverfin preparation is learned at the culinary guild and retains both outputs', () => {
    const state = createNewGameState({ nationId: 'mistmere' });
    const clean = 'process-starfen-clean-silverfin';
    const cook = 'cook-starfen-cleaned-silverfin-broth';
    const qty = id => getContainerItemQuantity(state.player.inventoryState, 'inventory', id);
    const add = id => assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', { ...getCanonicalItem(id), quantity: 1 }).ok, true);
    assert.equal(knowsRecipe(state, clean), false);
    assert.equal(studyRecipeSource(state, 'book-fish-preparation').ok, false);
    setPositionAndDiscover(state, 'mistmere-canal-ward', getPlace('mistmere-canal-ward').coordinateSystem.start);
    const poi = reachPoi(state, 'poi-waters-chomo-jinjahl');
    assert.equal(enterLocalityPoi(state, poi.id).ok, true);
    assert.equal(studyRecipeSource(state, 'book-fish-preparation').ok, true);
    assert.equal(knowsRecipe(state, clean), true);
    assert.equal(knowsRecipe(state, cook), true);
    const ui = createUiState({ screen: 'game', activeView: 'character', viewSections: { character: 'inventory' } });
    const actionId = 'information:production:process-starfen-clean-silverfin';
    const projected = () => createGameViewModel(state, ui).information.actions.find(action => action.id === actionId);
    const visible = () => renderGameScreen(createGameViewModel(state, ui), ui).includes('data-information-action="' + actionId + '"');
    add('item-starfen-silverfin');
    add('reed-sickle');
    assert.equal(projected(), undefined);
    assert.equal(visible(), false);
    assert.equal(startProductionWork(state, clean).ok, false);
    assert.equal(qty('item-starfen-silverfin'), 1);
    add('field-knife');
    assert.equal(visible(), true);
    const action = projected();
    assert.equal(action.intent, 'production.start');
    assert.deepEqual(action.payload, { processId: clean, containerId: 'inventory' });
    assert.equal(startProductionWork(state, action.payload.processId, { containerId: action.payload.containerId }).ok, true);
    assert.equal(projected(), undefined);
    assert.equal(visible(), false);
    assert.equal(qty('item-starfen-silverfin'), 0);
    advanceActiveActivityToCompletion(state);
    assert.equal(qty('item-starfen-cleaned-silverfin'), 1);
    assert.equal(qty('item-starfen-fish-trimmings'), 1);
    add('item-starfen-bluekelp');
    assert.equal(startProductionWork(state, cook).ok, true);
    advanceActiveActivityToCompletion(state);
    assert.equal(qty('item-starfen-cleaned-silverfin'), 0);
    assert.equal(qty('item-starfen-bluekelp-broth'), 2);
    assert.equal(qty('item-starfen-fish-trimmings'), 1);
});


test('learned fish preparation works at Westshore but not at an adjacent unapproved coordinate', () => {
    const state = createNewGameState({ nationId: 'mistmere' });
    const clean = 'process-starfen-clean-silverfin';
    const qty = id => getContainerItemQuantity(state.player.inventoryState, 'inventory', id);
    setPositionAndDiscover(state, 'mistmere-canal-ward', getPlace('mistmere-canal-ward').coordinateSystem.start);
    const poi = reachPoi(state, 'poi-waters-chomo-jinjahl');
    assert.equal(enterLocalityPoi(state, poi.id).ok, true);
    assert.equal(studyRecipeSource(state, 'book-fish-preparation').ok, true);
    assert.equal(leaveLocalityPoi(state).ok, true);
    for (const id of ['field-knife', 'item-starfen-silverfin']) {
        assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', { ...getCanonicalItem(id), quantity: 1 }).ok, true);
    }
    assert.equal(setPositionAndDiscover(state, 'great-mere-westshore', { x: 1, y: 4 }).ok, true);
    assert.equal(startProductionWork(state, clean).ok, false);
    assert.equal(qty('item-starfen-silverfin'), 1);
    assert.equal(setPositionAndDiscover(state, 'great-mere-westshore', { x: 0, y: 4 }).ok, true);
    assert.equal(startProductionWork(state, clean).ok, true);
    advanceActiveActivityToCompletion(state);
    assert.equal(qty('item-starfen-silverfin'), 0);
    assert.equal(qty('item-starfen-cleaned-silverfin'), 1);
    assert.equal(qty('item-starfen-fish-trimmings'), 1);
});
