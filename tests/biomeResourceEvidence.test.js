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
