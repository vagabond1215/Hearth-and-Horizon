import test from 'node:test';
import assert from 'node:assert/strict';
import {auditCreatureResources} from '../scripts/creatureResourceEvidence.mjs';
test('creature audit separates neutral ecology and linked recovery evidence',()=>{
 const input={families:[{id:'bee'}],species:[{id:'b',familyId:'bee',behavior:{aggression:'passive'},encounterTemplateId:null},{id:'g',familyId:'bee',encounterTemplateId:'e'}],populations:[{id:'p',speciesId:'b',placeId:'forest'}],enemies:[{id:'e',lootTableId:'t'}],lootTables:[{id:'t',drops:[{id:'wax'},{id:'legacy'}]}],items:[{id:'wax',provenance:[{sourceId:'e',type:'body'}],sinks:[{type:'craftIngredient'}]}],processes:[{id:'candle',inputs:[{itemId:'wax'}]}]};
 const report=auditCreatureResources(input);
 assert.equal(report.counts.unassignedEncounter,1);assert.equal(report.counts.tableLinked,1);
 assert.equal(report.species[0].aggression,'passive');assert.ok(report.species[0].flags.includes('no-encounter-assigned'));
 assert.ok(report.species[1].flags.includes('noncanonical-drop-id'));assert.equal(report.species[1].drops[0].sourceMatched,true);
 assert.deepEqual(report.species[1].drops[0].recipeUses,['candle']);
});
