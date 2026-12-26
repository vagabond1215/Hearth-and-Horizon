import { createArtisanState } from './helpers/workshopFixtures.js';
import { exploreTowardFixture } from './helpers/localKnowledgeTestSupport.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getPlace } from '../js/text/data/places.js';
import { getProductionDefinition, getProductionInputItem, listProductionDefinitions } from '../js/text/data/productionCatalog.js';
import { listHomeInfrastructureDefinitions } from '../js/text/data/homeInfrastructure.js';
import { getProductionTradeOperation, getProjectTradeOperation, getPoiFacility, validateTradeWorkshopCatalog } from '../js/text/data/tradeWorkshopCatalog.js';

import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { referencePoi } from '../js/text/systems/localKnowledgeEngine.js';
import { enterLocalityPoi, visitLocalityPoi, leaveLocalityPoi } from '../js/text/systems/localityEngine.js';
import { addItemToContainer } from '../js/text/systems/inventoryEngine.js';
import { checkProductionRequirements, startProductionWork } from '../js/text/systems/productionEngine.js';
import { advanceActiveActivityToCompletion } from '../js/text/systems/activityAdvanceEngine.js';
import { getWorkProficiency, gainWorkProficiency } from '../js/text/systems/workProficiencyEngine.js';
import { collectAccessibleFacilities } from '../js/text/systems/facilityEngine.js';
import { createSettlementServiceBoard } from '../js/text/systems/settlementServiceBoardEngine.js';

function seed(state, processId) {
    const recipe = getProductionDefinition(processId);
    gainWorkProficiency(state, recipe.proficiencyId, recipe.minProficiency);
    for (const input of recipe.inputs) assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', { ...getProductionInputItem(input.itemId), quantity: input.quantity }).ok, true);
    if (recipe.requiredToolTags.includes('cutting') && !state.player.inventory.some(item => item.id === 'field-knife')) {
        assert.equal(addItemToContainer(state.player.inventoryState, 'inventory', getProductionInputItem('field-knife')).ok, true);
    }
}
function move(state, placeId) {
    const place = getPlace(placeId);
    assert.equal(setPositionAndDiscover(state, placeId, place.coordinateSystem.start).ok, true);
}
function sight(state, id) {
    referencePoi(state, id, { learnedName: true });
    assert.equal(exploreTowardFixture(state, { targetPoiId: id }).ok, true);
}
function rejectedUnchanged(state, id, reason, options = {}) {
    const before = JSON.stringify(state);
    const result = startProductionWork(state, id, options);
    assert.equal(result.ok, false);
    assert.match(result.data.blockers.join(' '), reason);
    assert.equal(JSON.stringify(state), before);
}
function complete(state, id) {
    const recipe = getProductionDefinition(id);
    const before = getWorkProficiency(state.player, recipe.proficiencyId);
    const start = startProductionWork(state, id);
    assert.equal(start.ok, true, start.display?.text);
    assert.equal(advanceActiveActivityToCompletion(state).ok, true);
    assert.equal(getWorkProficiency(state.player, recipe.proficiencyId), before + recipe.proficiencyGain);
    assert.ok(state.player.inventory.some(item => item.id === recipe.outputs[0].itemId && item.provenance.some(p => p.sourceId === id)));
}

test('T1 classifications reference existing recipe, facility and project authorities; other recipes explicitly unclassified', () => {
    assert.deepEqual(validateTradeWorkshopCatalog(listProductionDefinitions(), listHomeInfrastructureDefinitions()), []);
    assert.equal(getProductionTradeOperation('process-material-silver-ingot').branchId, 'smelting');
    assert.equal(getProductionTradeOperation('process-ironspine-polished-cloud-quartz').branchId, 'gemcutting');
    assert.equal(getProductionTradeOperation('craft-material-oak-plank').branchId, 'timberworking');
    assert.equal(getProductionTradeOperation('craft-elderwood-forester-gloves').tradeId, 'leatherworking');
    assert.equal(getProjectTradeOperation('home.infrastructure.joiners-workbench').tradeId, 'building');
    assert.equal(getProjectTradeOperation('home.infrastructure.joiners-workbench').owner, 'project');
    assert.equal(getProjectTradeOperation('home.infrastructure.field-satchel').classification, 'unclassified');
});

test('T1 grade is independent of specialty; actual entry required and generic station overrides cannot satisfy pilot', () => {
    const state = createArtisanState({ nationId: 'brasshaven' });
    const silver = 'process-material-silver-ingot';
    const setting = 'craft-material-silver-setting-kit';
    const studio = 'poi-bastok-markets-reinberta';
    rejectedUnchanged(state, silver, /No accessible classified facility/); // fresh character: no lazy proficiency write on refusal
    seed(state, silver);
    seed(state, setting);
    const quartz = 'process-ironspine-polished-cloud-quartz';
    seed(state, quartz);
    rejectedUnchanged(state, silver, /No accessible classified facility/, { stationTags: ['forge', 'workshop'] });
    sight(state, studio);
    rejectedUnchanged(state, setting, /No accessible classified facility/);
    const entryAction = createSettlementServiceBoard(state).production.find(row => row.id === setting).action;
    assert.equal(entryAction.intent, 'locality.poi.enter');
    assert.equal(entryAction.payload.poiId, studio);
    assert.equal(enterLocalityPoi(state, studio).ok, true);
    assert.equal(collectAccessibleFacilities(state)[0].grade, 4);
    rejectedUnchanged(state, silver, /lacks the required trade capability/, { stationTags: ['forge'] });
    assert.equal(checkProductionRequirements(state, setting).ok, true);
    const board = createSettlementServiceBoard(state);
    const entry = board.production.find(row => row.id === setting);
    assert.match(entry.tradeLabel, /Jewelcraft/);
    assert.match(entry.facilityRequirement, /Grade 3.*Precision setting/);
    complete(state, setting);
    complete(state, quartz);
    assert.equal(leaveLocalityPoi(state).ok, true);
    move(state, 'brasshaven-foundry-hall');
    const foundry = 'poi-metalworks-cid';
    sight(state, foundry);
    assert.equal(visitLocalityPoi(state, foundry).ok, true);
    assert.equal(checkProductionRequirements(state, silver).facility.facility.id, getPoiFacility(foundry).id);
    complete(state, silver);
});

test('T1 home installation supports grade-two timber work, rejects grade-three work, and is unavailable away from home', () => {
    const state = createArtisanState({ nationId: 'thornwall' });
    const plank = 'craft-material-oak-plank';
    const board = 'craft-material-maple-fine-board';
    seed(state, plank);
    seed(state, board);
    rejectedUnchanged(state, plank, /No accessible classified facility/);
    state.player.inventoryState.home.placedFurniture.push('joiners-workbench'); // installed-furniture fixture; project integration covered separately
    assert.equal(checkProductionRequirements(state, plank).ok, true);
    const knife = state.player.inventory.findIndex(item => item.id === 'field-knife');
    const [tool] = state.player.inventory.splice(knife, 1);
    rejectedUnchanged(state, plank, /Requires tool capability: cutting/, { toolTags: ['cutting'] });
    state.player.inventory.push(tool);
    rejectedUnchanged(state, board, /grade is insufficient/);
    complete(state, plank);
    move(state, 'thornwall-crownward');
    rejectedUnchanged(state, board, /No accessible classified facility/);
    const woodshop = 'poi-sandoria-n-cheupirudaux';
    sight(state, woodshop);
    assert.equal(enterLocalityPoi(state, woodshop).ok, true);
    complete(state, board);
});
