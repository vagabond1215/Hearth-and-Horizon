import test from 'node:test';
import assert from 'node:assert/strict';
import {listPlaces} from '../js/text/data/places.js';
import {listCanonicalEcologyFamilies,listCanonicalSpecies,listCanonicalPopulations,listCanonicalGatheringSources} from '../js/text/data/ecologyRegistry.js';
import {createSeedEnemies,createDeferredAdvancedEnemies} from '../js/text/data/seedEntities.js';
import {listLootTables} from '../js/text/data/lootTables.js';
import {listCanonicalItems} from '../js/text/data/canonicalItemRegistry.js';
import {listProductionDefinitions} from '../js/text/data/productionCatalog.js';
import {listShopCatalogs} from '../js/text/data/shopCatalogs.js';
import {listPointsOfInterest} from '../js/text/data/pointsOfInterest.js';
import {listRoutes} from '../js/text/data/routeCatalog.js';
import {auditBestiaryBands} from '../scripts/bestiaryBandEvidence.mjs';
import {auditCreatureResources} from '../scripts/creatureResourceEvidence.mjs';
import {auditResourceEvidence} from '../scripts/biomeResourceEvidence.mjs';

test('canonical bestiary band and resource diagnostics report actual authored coverage',()=>{
 const input={places:listPlaces(),families:listCanonicalEcologyFamilies(),species:listCanonicalSpecies(),populations:listCanonicalPopulations(),sources:listCanonicalGatheringSources(),enemies:createSeedEnemies(),lootTables:listLootTables(),items:listCanonicalItems(),processes:listProductionDefinitions(),shops:listShopCatalogs(),pois:listPointsOfInterest(),routes:listRoutes()};
 const bands=auditBestiaryBands(input), creature=auditCreatureResources(input), biome=auditResourceEvidence(input);
 for(const id of ['species-crownfields-burrowmaw','species-slatewater-ridge-crawler','species-elderwood-amberwing','species-coppergrass-windfang','species-great-mere-crayback','species-headwater-reedstalker','species-waymeet-cairnveil-hound','species-emberwash-saltglass-scorpion','species-deepvein-loomspider','species-delta-tideplate-crab','species-emberwash-copperback-giant']){
    const row=creature.species.find(entry=>entry.speciesId===id);
    assert.ok(row?.drops.length,id);
    assert.ok(row.drops.every(drop=>drop.canonical&&drop.sourceMatched&&drop.recipeUses.length),id);
    assert.ok(bands.some(region=>region.bands.some(band=>band.templates.includes(row.encounterTemplateId))),id);
 }
 const stonewisp=creature.species.find(row=>row.speciesId==='species-redstone-stonewisp');
 assert.equal(stonewisp.aggression,'passive');
 assert.equal(stonewisp.encounterTemplateId,null);
 for(const id of ['item-elderwood-amberwing-comb','item-redstone-stonewisp-residue','item-emberwash-copperback-lizard','item-great-mere-blueclaw-crayfish','item-delta-saltflat-mud-crab','item-redstone-sunscale-lizard','item-starfen-reed-crab','item-gloamwood-moss-shell-snail','item-headwater-shed-turtle-scute','item-lower-deepvein-abandoned-silk','item-emberwash-dust-hare','item-emberwash-washrunner-quail','item-starfen-reed-eel','item-great-mere-cloudwater-pearl']){
    const item=biome.items.find(entry=>entry.itemId===id);
    assert.ok(item?.gathering.length&&item.recipeUses.length,id);
    assert.equal(item.recovery.length,0,id);
 }
 const deferred=createDeferredAdvancedEnemies();
 const deferredSpecies=input.species.filter(s=>deferred.some(e=>e.speciesId===s.id)).map(s=>({...s,encounterTemplateId:deferred.find(e=>e.speciesId===s.id).id}));
 const deferredAudit=auditCreatureResources({...input,species:deferredSpecies,families:input.families.filter(f=>deferredSpecies.some(s=>s.familyId===f.id)),populations:input.populations.filter(p=>deferredSpecies.some(s=>s.id===p.speciesId)),enemies:deferred});
 assert.equal(deferredAudit.species.length,7);
 for(const row of deferredAudit.species){
    assert.ok(row.drops.length);
    assert.ok(row.drops.every(d=>d.canonical&&d.sourceMatched&&d.recipeUses.length));
    assert.ok(!input.enemies.some(e=>e.id===row.encounterTemplateId));
 }
 console.log('DEFERRED_ADVANCED_EVIDENCE '+JSON.stringify(deferredAudit.counts));
 const linked=input.sources.filter(s=>s.populationId);
 console.log('WILDLIFE_HARVEST_EVIDENCE '+JSON.stringify({consumptive:linked.filter(s=>s.type!=='wildlifeShed').map(s=>({id:s.id,populationId:s.populationId,type:s.type})),detached:linked.filter(s=>s.type==='wildlifeShed').map(s=>({id:s.id,populationId:s.populationId,type:s.type}))}));
 console.log('BESTIARY_RUNTIME_EVIDENCE '+JSON.stringify({counts:creature.counts,regions:bands.map(r=>({region:r.region,species:r.species.length,families:r.families.length,exclusive:r.regionExclusiveSpecies.length,bands:r.bands.map(b=>b.templates.length)})),sources:input.sources.length,resourceTypes:[...new Set(input.sources.map(s=>s.type))].sort(),items:input.items.length,recipes:input.processes.length}));
});
