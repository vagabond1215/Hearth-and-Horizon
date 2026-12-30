import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {adaptInlandProfileSite} from './settlementSiteNativeAdapter.mjs';
import {selectSiteMorphology} from './settlementSiteMorphology.mjs';
const context={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming'};
for(const alignment of ['reference','broad-bench','southern-bend']){
 const terrain=generateProfilePilot(5905836,'inland-valley',alignment);
 const site=adaptInlandProfileSite(terrain,context),e=selectSiteMorphology(site);
 assert.equal(e.candidates.some(c=>c.family==='river-crossing'),true);
 assert.deepEqual(e.waterIds,['fixture-river']);
 assert.equal(site.water[0].cells.length,terrain.river.length);
 assert.equal(e.approaches.every(a=>a.routeId==='fixture-route'),true);
 assert.equal(e.legalEdge,false);
 assert.equal(selectSiteMorphology(adaptInlandProfileSite(terrain,{...context,crossingId:undefined})).candidates.some(c=>c.family==='river-crossing'),false);
 assert.deepEqual(adaptInlandProfileSite(terrain,context),site);
}
