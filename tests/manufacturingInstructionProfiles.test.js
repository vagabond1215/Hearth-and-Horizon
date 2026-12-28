import test from 'node:test';
import assert from 'node:assert/strict';
import { getManufacturingInstructionProfile, listManufacturingInstructionProfileIds } from '../js/text/data/manufacturingInstructionProfiles.js';
import { getProductionDefinition } from '../js/text/data/productionCatalog.js';
import { getManufacturingRecipeRelationship } from '../js/text/data/manufacturingRelationships.js';

test('pilot profiles reference real recipes and existing relationships', () => {
    for (const id of listManufacturingInstructionProfileIds()) {
        assert.ok(getProductionDefinition(id), id);
        assert.ok(getManufacturingRecipeRelationship(id), id);
        const profile = getManufacturingInstructionProfile(id);
        assert.ok(Object.isFrozen(profile.techniqueDemands));
        assert.ok(profile.techniqueDemands.length);
    }
    assert.equal(getManufacturingInstructionProfile('constructor'), null);
    assert.equal(getManufacturingInstructionProfile('craft-timbercross-willowherb-poultice'), null);
    assert.equal(getManufacturingInstructionProfile('craft-bronze-sword').complexity.practicalDemand, 'high');
});
