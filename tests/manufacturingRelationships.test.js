import test from 'node:test';
import assert from 'node:assert/strict';
import { listProductionDefinitions } from '../js/text/data/productionCatalog.js';
import { MANUFACTURING_RELATIONSHIPS, getManufacturingRecipeRelationship, getSharedManufacturingSubjects, getMasterBreadthContract, validateManufacturingRelationships } from '../js/text/data/manufacturingRelationships.js';

test('E.6A pilot relationships resolve against canonical production definitions', () => {
    assert.deepEqual(validateManufacturingRelationships(listProductionDefinitions()), []);
    assert.equal(Object.keys(MANUFACTURING_RELATIONSHIPS.recipes).length, 15);
    const copper = getManufacturingRecipeRelationship('process-redstone-copper-ingot');
    assert.deepEqual(copper.specialtyIds, ['copper', 'smelting']);
    assert.equal(copper.subjectIds.filter(id => id === 'metallurgy').length, 1);
    assert.ok(Object.isFrozen(copper.subjectIds));
    const salvage = getManufacturingRecipeRelationship('salvage-copper-trail-clasp');
    assert.equal(salvage.currentProficiencyId, 'salvage');
    assert.equal(salvage.tradeProficiencyId, 'metalworking');
    // Transitional cooking proficiency on an alchemical preparation is not a classification grant.
    assert.equal(getManufacturingRecipeRelationship('craft-starfen-marsh-poultice'), null);
    assert.equal(getManufacturingRecipeRelationship('constructor'), null);
});
test('transfer is explicit shared subject identity, not unrelated experience or rank', () => {
    const shared = getSharedManufacturingSubjects('craft-bronze-sword', 'craft-bronze-cap');
    assert.ok(shared.includes('metallurgy'));
    assert.ok(!shared.includes('edge-geometry'));
    assert.ok(!shared.includes('armor-geometry'));
    assert.ok(getSharedManufacturingSubjects('craft-bronze-sword', 'craft-field-knife').includes('edge-geometry'));
    assert.ok(getSharedManufacturingSubjects('cook-crownfields-rye-loaf', 'cook-starfen-fen-duck').includes('food-heat-control'));
    assert.deepEqual(getSharedManufacturingSubjects('craft-bronze-sword', 'cook-crownfields-rye-loaf'), []);
});
test('Master breadth distinguishes required branches and subtypes from optional specialties', () => {
    const smith = getMasterBreadthContract('smithing');
    assert.ok(smith.requiredSpecialtyIds.includes('smelting'));
    assert.ok(smith.requiredSpecialtyIds.includes('armorsmithing'));
    assert.ok(!smith.requiredSpecialtyIds.includes('silver-refining'));
    const cook = getMasterBreadthContract('cooking');
    assert.ok(cook.requiredSpecialtyIds.includes('food-processing'));
    assert.ok(cook.requiredSpecialtyIds.includes('preservation'));
    assert.ok(cook.requiredSpecialtyIds.includes('baking'));
    for (const contract of [smith, cook]) {
        assert.equal(contract.breadthComplete, false);
        assert.deepEqual(contract.evidenceKinds, ['theoreticalKnowledge', 'practicalExperience']);
        assert.equal(contract.requiresAdvancedOverallProficiency, true);
    }
    assert.equal(getMasterBreadthContract('jewelcraft'), null);
});
test('relationship validation rejects broken subject, lineage, recipe and classification links', () => {
    const bad = structuredClone(MANUFACTURING_RELATIONSHIPS);
    bad.trades.smithing.specialties.forging.parentId = 'weaponsmithing';
    bad.trades.cooking.specialties.baking.subjectIds.push('missing');
    bad.recipes['missing-recipe'] = bad.recipes['cook-crownfields-rye-loaf'];
    bad.recipes['craft-bronze-sword'].proficiencyId = 'cooking';
    const issues = validateManufacturingRelationships(listProductionDefinitions(), bad);
    assert.ok(issues.some(issue => issue.includes('lineage')));
    assert.ok(issues.some(issue => issue.includes('subjects')));
    assert.ok(issues.some(issue => issue.includes('Unknown manufacturing recipe')));
    assert.ok(issues.some(issue => issue.includes('authority mismatch')));
});
