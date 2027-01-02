import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenIntegratedCandidate} from '../scripts/brasshavenIntegratedCandidate.mjs';
import {summarizeBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const canonical=read('brasshaven-canonical-constraints.json'),services=read('brasshaven-service-constraints.json');
const scenario=read('brasshaven-integrated-development-scenario.json');
test('integrated candidate retains pinned frontage and excludes protected cells',()=>{
 const m=generateBrasshavenIntegratedCandidate(canonical,services,scenario);
 assert.deepEqual(summarizeBrasshavenDetail(m.reference),read('brasshaven-frontage-detail.json'));
 assert.deepEqual(m,generateBrasshavenIntegratedCandidate(canonical,services,scenario));
 assert.equal(m.canonical,false);assert.equal(m.legalEdge,false);
 assert.equal(m.population.actual,null);assert.equal(m.population.unmet,null);assert.equal(m.land.unmetPopulation,null);
 const reserved=new Set(m.allReservedCells);
 for(const p of [...m.land.assignments,...m.residential.parcels,...m.nonresidential.plots])assert.ok(!reserved.has(p.cell));
 for(const p of [...m.residential.parcels,...m.nonresidential.plots])assert.equal(p.legalEdge,false);
 assert.throws(()=>generateBrasshavenIntegratedCandidate(canonical,services,{...scenario,population:0}),/capacity-only/);
});

import {summarizeIntegratedCandidate,renderIntegratedOverlay} from '../scripts/brasshavenIntegratedEvidence.mjs';
test('integrated evidence reports protected overlap and deterministic same-frame overlay',()=>{
 const m=generateBrasshavenIntegratedCandidate(canonical,services,scenario);
 const summary=summarizeIntegratedCandidate(m);
 assert.deepEqual(summary.frame,{width:96,height:96,cellMeters:10});
 assert.equal(summary.protectedOverlap,0);
 assert.ok(summary.population.estimatedAdditionalResidentialCapacity>0);
 assert.ok(summary.land.realized.civic>0);
 assert.equal(summary.connectivity.unattachedPlots,0);
 assert.equal(summary.reference.addresses,91);
 assert.ok(m.land.assignments.length>0);
 assert.ok(summary.residential.plots+summary.nonresidential.plots>0);
 assert.ok(summary.residential.frontagePlots<=summary.residential.plots);
 assert.equal(summary.connectivity.componentSizes.reduce((a,b)=>a+b,0),summary.connectivity.roadCells);
 assert.equal(summary.connectivity.unattachedPlots,summary.residential.plots+summary.nonresidential.plots-summary.residential.frontagePlots-summary.nonresidential.frontagePlots);
 assert.ok(summary.connectivity.largestComponentPlots<=summary.residential.frontagePlots+summary.nonresidential.frontagePlots);
 for(const p of [...m.residential.parcels,...m.nonresidential.plots]){
  const x=(p.cell%96)*10,y=Math.floor(p.cell/96)*10;
  assert.ok(p.plot.x>=x-1e-8&&p.plot.y>=y-1e-8&&p.plot.x+p.plot.width<=x+10+1e-8&&p.plot.y+p.plot.height<=y+10+1e-8);
 }
 console.log('Brasshaven integrated comparison '+JSON.stringify(summary));
 assert.match(renderIntegratedOverlay(m),/viewBox="0 0 960 960"/);
 const replay=generateBrasshavenIntegratedCandidate(canonical,services,scenario);
 assert.deepEqual(summary,summarizeIntegratedCandidate(replay));
 assert.equal(renderIntegratedOverlay(m),renderIntegratedOverlay(replay));
});

test('bounded frontage expansion preserves reference and deducts road land',()=>{
 const base=generateBrasshavenIntegratedCandidate(canonical,services,scenario);
 const m=generateBrasshavenIntegratedCandidate(canonical,services,scenario,{maximumEdges:24});
 assert.deepEqual(m.reference,base.reference);
 assert.deepEqual(m,generateBrasshavenIntegratedCandidate(canonical,services,scenario,{maximumEdges:24}));
 const protectedCells=new Set(base.allReservedCells),roads=new Set(base.reference.spatial.roadEdges.flatMap(e=>[e.a,e.b]));
 for(const e of m.expansion.edges){
  assert.ok(roads.has(e.a)&&!roads.has(e.b)&&!protectedCells.has(e.b)&&e.gain>0&&e.maxGrade<=20&&!e.legalEdge);
  roads.add(e.b);
 }
 assert.ok(m.expansion.edges.length<=24);
 assert.ok(m.population.estimatedAdditionalResidentialCapacity>base.population.estimatedAdditionalResidentialCapacity);
 assert.ok(m.expansion.finalFrontage>m.expansion.initialFrontage);
 assert.equal(m.expansion.finalFrontage-m.expansion.initialFrontage,m.expansion.edges.reduce((n,e)=>n+e.gain,0));
 for(const a of m.land.assignments)assert.ok(!roads.has(a.cell));
 const summary=summarizeIntegratedCandidate(m);
 assert.equal(summary.connectivity.componentSizes.length,1);
 assert.equal(summary.protectedOverlap,0);
 assert.equal(summary.connectivity.unattachedPlots,0);
 console.log('Brasshaven expanded comparison '+JSON.stringify(summary));
});
