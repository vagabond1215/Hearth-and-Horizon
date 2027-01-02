import test from 'node:test';
import assert from 'node:assert/strict';
import {runSandboxCandidate,parseSandboxExport,sandboxExport} from '../js/text/ui/developerSandboxRun.js';
import {buildSandboxInput,createSandboxPreset,createSandboxArchitecture,generateConfiguredSandbox} from '../js/text/ui/developerSettlementConfig.js';
import {renderSandboxResult} from '../js/text/ui/developerSandboxResult.js';
import {renderSandboxLayer} from '../js/text/ui/developerSandboxMap.js';
import {generateSandboxTerrain} from '../scripts/settlementSandboxTerrain.mjs';
import {selectApproachAnchors} from '../scripts/settlementApproachCore.mjs';
import {practicalRoad} from '../scripts/practicalRoadPilot.mjs';
import {inspectCorridor} from '../scripts/engineeredRoadPilot.mjs';

const village='village-agricultural',city='capital-industrial';
const shares=(residential,commercial,industrial,agricultural,civic,open)=>({residential,commercial,industrial,agricultural,civic,open});
const housing=shares(1,0,0,0,0,0);
const impossible=createSandboxArchitecture(village);
impossible.residential.minimumPlotMeters=25;
const urban=createSandboxArchitecture(city);
urban.residential.internalLaneWidthMeters=2;
urban.nonresidential.industrial.requireStreetFrontage=true;
const fixtures=[
 ['hamlet',village,{densityTier:'sparse',population:6,shares:shares(.35,0,0,.55,0,.1)}],
 ['village',village,{architecture:createSandboxArchitecture(village)}],
 ['riverside',village,{features:['river','valley','wetland'],minimumCatchmentCells:5,moisture:.75}],
 ['coastal',city,{features:['coast'],shares:shares(.5,.35,0,0,.05,.1),population:60}],
 ['mountain',village,{features:['hills'],baseElevationMeters:500,reliefMeters:220,cellMeters:10}],
 ['industrial',city,{architecture:urban,population:180,densityTier:'very-high',shares:shares(.7,.05,.15,0,.05,.05)}],
 ['capital',city,{densityTier:'very-high',densityPattern:'centralized',fringeTier:'sparse',radiusMeters:150,population:900,shares:housing}],
 ['polycentric',city,{densityPattern:'polycentric',radiusMeters:120,fringeTier:'low',population:300}],
 ['mixed',village,{biomeWeights:{grassland:1,'temperate-forest':2},moisture:.6}],
 ['incompatible',village,{biomeWeights:{tundra:1},temperatureC:30}],
 ['excess',village,{population:1000000,maximumFootprintCells:80}],
 ['uninhabitable',village,{architecture:impossible,shares:housing}],
 ['peripheral',village,{densityTier:'sparse',densityPattern:'peripheral',fringeTier:'high',radiusMeters:100,shares:housing}]
];
const seeds=process.env.SANDBOX_SWEEP==='extended'?[0,1,2,3,4,5,6,7,8,9,10,11,12,42,123456789,4294967295]:[0,7,12,4294967295];
function verifyCandidate(r,c){
 const {layout,land,parcels,nonresidential,unmetPopulation,footprintCells}=r.candidate;
 const {terrain:t}=layout;
 assert.equal(t.cells.length,c.width*c.height);
 assert.equal(r.terrainProvenance.seed,t.seed);
 assert.equal(layout.spatialContext.terrainSource.mode,'independent-seeded');
 assert.equal(layout.districts.length,c.districtCount);
 assert.equal(layout.routes.length,c.districtCount-1);
 assert.ok(footprintCells<=r.resolvedSettings.maximumFootprintCells);
 assert.ok(r.attempts.length<=c.maximumExpansionDepth-1);
 const owned=new Set(),roads=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b]));
 for(const d of layout.districts){
  assert.ok(d.cells.includes(d.anchor));
  for(const i of d.cells){
   const v=t.cells[i];
   assert.ok(!owned.has(i)&&v.suitability>0&&!v.flood&&v.slope<22&&!['sea','lake','river','wetland','cliff'].includes(v.kind));
   owned.add(i);
  }
 }
 for(const route of layout.routes){
  assert.equal(route.legalEdge,false);
  assert.ok(route.maxGrade<=20&&route.length>0);
  assert.equal(route.indexCells[0],layout.districts[0].anchor);
  assert.equal(route.indexCells.at(-1),layout.districts[1].anchor);
 }
 for(const e of layout.roadEdges)assert.ok(owned.has(e.a)&&owned.has(e.b)&&e.legalEdge===false);
 for(const [i,j] of t.drainage.downstream.entries())if(j!==null)assert.ok(t.cells[j].elevation<t.cells[i].elevation);
 for(const i of t.rivers?.cells??[]){
  assert.ok(t.drainage.accumulation[i]>=c.minimumCatchmentCells);
  assert.ok(['water','boundary-unresolved'].includes(t.drainage.terminals[t.drainage.outlet[i]]));
 }
 const reserved=new Set([...roads,...layout.allReservedCells]);
 for(const a of land.assignments)assert.ok(owned.has(a.cell)&&!reserved.has(a.cell));
 assert.equal(land.assignments.length,new Set(land.assignments.map(a=>a.cell)).size);
 for(const k of Object.keys(c.shares)){
  assert.equal(land.realized[k],land.assignments.filter(a=>a.use===k).length);
  assert.equal(land.quota[k],land.realized[k]+land.unmet[k]);
 }
 const capacity=parcels?.estimatedOccupancy??land.estimatedCapacity;
 assert.ok(capacity<=land.estimatedCapacity);
 assert.equal(unmetPopulation,Math.max(0,c.population-capacity));
 assert.equal(r.status==='population-target-met',unmetPopulation===0);
 assert.equal(r.canonical,false);assert.equal(r.legalEdge,false);
 for(const p of [...(parcels?.parcels??[]),...(nonresidential?.plots??[])]){
  assert.ok(!reserved.has(p.cell)&&owned.has(p.cell)&&!p.legalEdge);
  const {plot,building:b}=p,cell=t.cells[p.cell];
  for(const [axis,size] of [['x','width'],['y','height']]){
   assert.ok(plot[axis]>=cell[axis]*t.cellMeters-1e-8&&plot[axis]+plot[size]<=(cell[axis]+1)*t.cellMeters+1e-8);
   if(b)assert.ok(b[axis]>=plot[axis]-1e-8&&b[axis]+b[size]<=plot[axis]+plot[size]+1e-8);
  }
  if(p.use==='industrial'&&b)assert.ok(p.frontage.length);
 }
}
for(const [name,profileId,overrides] of fixtures)test('integrated candidate · '+name,()=>{
 const c={...createSandboxPreset(profileId),width:24,height:24,maximumExpansionDepth:10,...overrides};
 const before=structuredClone(c),metrics=[];
 for(const seed of seeds){
  const raw={generator:profileId===city?'city':'village',profileId,seed:String(seed)};
  const start=performance.now(),{result:r,report}=runSandboxCandidate(raw,c);
  const generationMs=performance.now()-start;
  if(name==='coastal'&&!r){
   // A sampled centerline alone cannot qualify a road beside excluded ground.
   const input=buildSandboxInput(report.request,c);
   const t=generateSandboxTerrain({...input.terrainConfig,seed:report.domainSeeds.terrain});
   const [a,b]=selectApproachAnchors(t,input.approachConfig.anchors);
   const road=practicalRoad(t,a.cell,b.cell,'local');
   assert.equal(road.status,'construction-or-relocation-needed');
   assert.ok(road.route?.points.length);
   assert.equal(inspectCorridor(t,road.route.points,{maxGrade:20,widthMeters:2,stepMeters:1}),null);
   assert.match(report.errors.join(' '),/construction-or-relocation-needed.*one district/);
   assert.deepEqual(runSandboxCandidate(raw,c),{report,result:null});
   metrics.push({seed,status:road.status,generationMs});
   continue;
  }
  assert.deepEqual(report.errors,[],name+' seed '+seed+' · '+report.errors);
  const exported=JSON.stringify(sandboxExport(r)),parsed=parseSandboxExport(exported);
  assert.deepEqual(runSandboxCandidate(parsed,parsed.sandboxConfig).result,r);
  assert.deepEqual(c,before);
  verifyCandidate(r,c);
  const {layout,land,parcels}=r.candidate,t=layout.terrain;
  if(name==='hamlet'||name==='village')assert.ok(land.realized.agricultural>0);
  if(name==='riverside')assert.ok(t.rivers.cells.length&&t.diagnostics.floodScreenedAreaM2>0);
  if(name==='coastal')assert.ok(t.diagnostics.featureCells.coast&&land.realized.commercial>0);
  if(name==='mountain')assert.ok(t.cells.some(v=>v.slope>=22));
  if(name==='industrial')assert.ok(land.realized.industrial&&parcels.lanes.length);
  if(['capital','polycentric','peripheral'].includes(name)){
   const values=land.assignments.filter(a=>a.use==='residential').map(a=>a.density);
   assert.ok(Math.max(...values)>Math.min(...values));
   if(name==='capital')assert.equal(Math.min(...values),500);
  }
  if(name==='mixed')assert.ok(t.biomes.metrics.every(b=>b.cells>0)&&!t.biomes.unclassifiedCells);
  if(name==='incompatible')assert.equal(t.biomes.unclassifiedCells,t.biomes.landCells);
  if(name==='excess')assert.equal(r.status,'footprint-limit');
  if(name==='uninhabitable')assert.ok(land.estimatedCapacity>0&&parcels.estimatedOccupancy===0);
  const renderStart=performance.now();
  assert.ok(renderSandboxResult(r).includes(r.status));
  assert.ok(renderSandboxLayer(r.candidate,'buildings').includes('candidate map'));
  metrics.push({seed,status:r.status,generationMs,renderMs:performance.now()-renderStart});
 }
 assert.ok(metrics.some(m=>m.renderMs!==undefined));
 if(process.env.SANDBOX_SWEEP==='extended')console.log(JSON.stringify({name,metrics}));
});

test('replay rejects altered identities, mixed authorities, unsupported keys and unbounded policies',()=>{
 const raw={generator:'village',profileId:village,seed:'15'};
 const doc=sandboxExport(runSandboxCandidate(raw).result);
 for(const change of [
  d=>d.request.legalEdge=true,d=>d.request.instanceId='brasshaven',d=>d.request.profileRevision++,
  d=>d.resolvedSettings.maximumExpansionDepth++,d=>d.terrainSeed++,d=>d.settings.width=129,
  d=>d.settings.densityTier='unknown',d=>d.settings.features.push('ocean'),d=>d.settings.biomeWeights.forest=1,
  d=>d.settings.shares.residential=-1,d=>d.settings.architecture={},d=>d.extra=true,d=>d.version++
 ]){
  const bad=structuredClone(doc);change(bad);assert.throws(()=>parseSandboxExport(JSON.stringify(bad)));
 }
 assert.throws(()=>parseSandboxExport('{'));
 assert.throws(()=>parseSandboxExport(' '.repeat(32769)));
 const tiny={...createSandboxPreset(village),maximumFootprintCells:1};
 const result=runSandboxCandidate(raw,tiny).result;
 assert.equal(result.status,'initial-footprint-exceeds-limit');
 assert.match(renderSandboxResult(result),/Increase the limit/);
});

test('pinned identity cannot be relabeled independent and oversized plots fail explicitly',()=>{
 const forged={generator:'city',profileId:city,profileRevision:1,contractVersion:1,seed:5905836,instanceId:null,legalEdge:false,canonical:false};
 assert.throws(()=>generateConfiguredSandbox(forged,createSandboxPreset(city)),/Pinned/);
 const raw={generator:'village',profileId:village,seed:'42'};
 const c={...createSandboxPreset(village),population:10000,maximumExpansionDepth:11,architecture:createSandboxArchitecture(village),
  shares:shares(.1,0,0,.9,0,0)};
 c.architecture.nonresidential.agricultural.plotsPerSide=16;
 const run=runSandboxCandidate(raw,c);
 assert.equal(run.result,null);
 assert.match(run.report.errors[0],/Plot limit exceeded.*plots per side/);
});

import {generateSeededDeveloperSettlement} from '../js/text/ui/developerSettlementAdapter.js';
test('unknown population detail evaluates initial footprint without claiming target met',()=>{
 const raw={generator:'village',profileId:village,seed:'15'};
 const c={...createSandboxPreset(village),width:24,height:24,maximumExpansionDepth:10};
 const {report}=runSandboxCandidate(raw,c);
 const input=buildSandboxInput(report.request,c);
 const r=generateSeededDeveloperSettlement(report.request,{...input,landPolicy:{...input.landPolicy,population:null}});
 assert.equal(r.status,'population-target-not-evaluated');
 assert.equal(r.attempts.length,1);
 assert.equal(r.candidate.unmetPopulation,null);
 assert.equal(r.candidate.land.unmetPopulation,null);
 assert.equal(r.attempts[0].unmetPopulation,null);
});
