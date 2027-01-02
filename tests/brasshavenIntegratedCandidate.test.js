import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenIntegratedCandidate} from '../scripts/brasshavenIntegratedCandidate.mjs';
import {summarizeBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const canonical=read('brasshaven-canonical-constraints.json'),services=read('brasshaven-service-constraints.json');
const policy={plotsPerSide:1,coverage:.5,setbackMeters:1,floors:1,requireStreetFrontage:true};
const scenario={population:null,densityPeoplePerKm2:10000,shares:{residential:.5,commercial:.1,industrial:.2,agricultural:0,civic:.1,open:.1},parcelPolicy:{minimumPlotMeters:5,maximumCoverage:.5,minimumSetbackMeters:1,maximumFloors:2,floorAreaPerPerson:25,requireStreetFrontage:true},nonresidentialPolicies:{commercial:policy,industrial:policy,civic:policy}};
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
 assert.equal(summary.reference.addresses,91);
 assert.ok(m.land.assignments.length>0);
 assert.ok(summary.residential.plots+summary.nonresidential.plots>0);
 assert.ok(summary.residential.frontagePlots<=summary.residential.plots);
 assert.match(renderIntegratedOverlay(m),/viewBox="0 0 960 960"/);
 const replay=generateBrasshavenIntegratedCandidate(canonical,services,scenario);
 assert.deepEqual(summary,summarizeIntegratedCandidate(replay));
 assert.equal(renderIntegratedOverlay(m),renderIntegratedOverlay(replay));
});
