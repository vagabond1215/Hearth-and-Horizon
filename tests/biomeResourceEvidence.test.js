import test from 'node:test';
import assert from 'node:assert/strict';
import { auditResourceEvidence } from '../scripts/biomeResourceEvidence.mjs';
test('biome audit separates species presence, sources, recipes, trade and recovery',()=>{
 const input={places:[{id:'farm',region:'Lowland'}],sources:[{id:'rye-patch',placeId:'farm',outputItemId:'rye',biomeTags:['field'],type:'flora',action:'gather'}],populations:[{id:'sheep-flock',speciesId:'sheep',placeId:'farm',biomeTags:['pasture']}],species:[{id:'sheep',name:'Sheep'}],items:[{id:'rye',name:'Rye'},{id:'wool',name:'Wool'}],processes:[{id:'mill',inputs:[{itemId:'rye'}],outputs:[{itemId:'flour'}]}],lootTables:[],shops:[{poiId:'shop',items:[{id:'flour'}]}],pois:[{id:'shop',placeId:'farm'}],routes:[{id:'road',stops:[{placeId:'farm'}]}]};
 const report=auditResourceEvidence(input);
 assert.deepEqual(report.regions[0].biomeTags,['field','pasture']);
 assert.deepEqual(report.items.find(i=>i.itemId==='wool').gathering,[]);
 assert.deepEqual(report.items.find(i=>i.itemId==='rye').recipeUses,['mill']);
 assert.deepEqual(report.items.find(i=>i.itemId==='flour').recipes,['mill']);
 assert.deepEqual(report.items.find(i=>i.itemId==='flour').vendors,['shop']);
 assert.deepEqual(report.regions[0].routes,['road']);
 assert.deepEqual(report,auditResourceEvidence(input));
});

import { listPlaces } from '../js/text/data/places.js';
import { listCanonicalGatheringSources,listCanonicalPopulations,listCanonicalSpecies } from '../js/text/data/ecologyRegistry.js';
import { listCanonicalItems } from '../js/text/data/canonicalItemRegistry.js';
import { listProductionDefinitions } from '../js/text/data/productionCatalog.js';
import { listLootTables } from '../js/text/data/lootTables.js';
import { listShopCatalogs } from '../js/text/data/shopCatalogs.js';
import { listPointsOfInterest } from '../js/text/data/pointsOfInterest.js';
import { listRoutes } from '../js/text/data/routeCatalog.js';
test('canonical registry audit inventories actual source and process evidence',()=>{
 const report=auditResourceEvidence({places:listPlaces(),sources:listCanonicalGatheringSources(),populations:listCanonicalPopulations(),species:listCanonicalSpecies(),items:listCanonicalItems(),processes:listProductionDefinitions(),lootTables:listLootTables(),shops:listShopCatalogs(),pois:listPointsOfInterest(),routes:listRoutes()});
 const rye=report.items.find(i=>i.itemId==='item-crownfields-crown-rye');
 assert.ok(rye.gathering.includes('source-crownfields-crown-rye-strip'));
 assert.ok(rye.recipeUses.includes('process-crownfields-rye-flour'));
 assert.ok(report.regions.some(r=>r.populations.some(p=>p.id==='population-crownfields-whitefleece-sheep')));
 assert.ok(report.items.find(i=>i.itemId==='item-redstone-iron-ore').gathering.length>0);
});
