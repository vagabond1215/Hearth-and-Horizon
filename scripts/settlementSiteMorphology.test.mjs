import assert from 'node:assert/strict';
import {selectSiteMorphology} from './settlementSiteMorphology.mjs';
const base=()=>({regionId:'r',siteId:'s',sourceRevision:'fixture-v1',generatorRevision:'g1a',seed:5905836,frame:{originMeters:[0,0],cellMeters:10,width:5,height:5,axis:'x-east-y-south',sampleConvention:'cell-center'},cells:Array.from({length:25},()=>({valid:true,elevation:20,slope:2,moisture:.5,suitability:80,flood:false,kind:'grass'})),water:[],approaches:[{id:'a',routeId:'route',cell:10,mode:'land'}],protected:[],anchors:[],requestedPopulation:300,purpose:'farming'});
let s=base();const has=(s,f)=>selectSiteMorphology(s).candidates.some(c=>c.family===f);
assert.equal(has(s,'linear'),true);assert.equal(has(s,'crossroads'),false);
s.approaches.push({id:'b',routeId:'other',cell:2,mode:'land'});
assert.equal(has(s,'crossroads'),false);
s.junctions=[{id:'j',cell:12,paths:[{approachId:'a',cells:[10,11,12]},{approachId:'b',cells:[2,7,12]}]}];
assert.equal(has(s,'crossroads'),true);
s.water=[{id:'river',kind:'river',cells:[2,7,12,17,22]}];
assert.equal(has(s,'crossroads'),false);assert.equal(has(s,'river-crossing'),false);
s.crossings=[{id:'bridge',waterId:'river',cells:[11,12,13],evidence:'surveyed-candidate'}];
assert.equal(has(s,'river-crossing'),true);assert.equal(selectSiteMorphology(s).components.length,2);
s.protected=[{id:'reserve',cell:12}];assert.equal(has(s,'river-crossing'),false);
s=base();s.water=[{id:'sea',kind:'coast',cells:[4,9,14,19,24]}];assert.equal(has(s,'waterfront'),false);
s.landings=[{id:'dock',waterId:'sea',landCell:13,waterCell:14,sheltered:true,evidence:'surveyed-candidate'}];assert.equal(has(s,'waterfront'),true);
s.landings[0].sheltered=false;assert.equal(has(s,'waterfront'),false);
assert.equal(has(s,'dispersed-agricultural'),true);s.purpose='mining';assert.equal(has(s,'dispersed-agricultural'),false);
assert.deepEqual(selectSiteMorphology(s),selectSiteMorphology(s));assert.equal(selectSiteMorphology(s).legalEdge,false);

s=base();s.crossings={};assert.equal(selectSiteMorphology(s).status,'invalid');
s=base();s.landings=null;assert.equal(selectSiteMorphology(s).status,'invalid');
s=base();s.junctions=[{id:'a'}];assert.equal(selectSiteMorphology(s).status,'invalid');
s=base();s.junctions=[{id:'j',cell:12,paths:[null,null]}];assert.equal(selectSiteMorphology(s).rejected.length,1);

s=base();s.water=[{id:'river',kind:'river',cells:[2,7,12,17,22]}];
for(const i of [1,6,11,16,21]){s.cells[i].flood=true;s.cells[i].kind='lowland'}
s.crossings=[{id:'span',waterId:'river',cells:[10,11,12,13],evidence:'native-pilot-candidate'}];
assert.equal(has(s,'river-crossing'),true);
assert.deepEqual(selectSiteMorphology(s).waterIds,['river']);
s.cells[11].valid=false;assert.equal(has(s,'river-crossing'),false);
s.cells[11].valid=true;s.cells[11].kind='cliff';assert.equal(has(s,'river-crossing'),false);
s.cells[11].kind='lowland';s.water.push({id:'lake',kind:'lake',cells:[11]});assert.equal(has(s,'river-crossing'),false);
