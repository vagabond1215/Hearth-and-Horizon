import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {adaptInlandProfileSite} from './settlementSiteNativeAdapter.mjs';
import {selectSiteMorphology} from './settlementSiteMorphology.mjs';
import {generateSettlementScalePilot,validateSettlementScalePilot,settlementProfiles} from './settlementScalePilot.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming'};
const rows=[];
const distance=(a,b)=>10*Math.hypot(a%96-b%96,Math.floor(a/96)-Math.floor(b/96));
for(const seed of [5905836,17,2026])for(const alignment of ['reference','broad-bench','southern-bend']){
 const t=generateProfilePilot(seed,'inland-valley',alignment);
 for(const scale of ['hamlet','village','town']){
  const cfg=settlementProfiles[scale],row={seed,alignment,scale,requested:[cfg.core+cfg.outer,cfg.fields,cfg.shops+cfg.workshops]};
  for(const [policy,context] of [['control',{...ctx,crossingId:undefined}],['single',ctx],['hybrid',{...ctx,placementPolicy:'hybrid-crossing'}]]){
   const m=generateSettlementScalePilot(seed,scale,t,context);
   const commercial=m.lots.filter(l=>l.kind!=='house');
   assert.equal(validateSettlementScalePilot(m),true);
   assert.equal(m.sitePlacement.legalEdge,false);
   assert.ok(m.lots.length<=row.requested[0]&&m.fields.length<=row.requested[1]&&commercial.length<=row.requested[2]);
   row[policy]={lots:m.lots.length,fields:m.fields.length,commercial:commercial.length,access:m.accessCells.length,meanCommercialMeters:commercial.length?commercial.reduce((s,l)=>s+distance(l.cell,t.network.bridge.from),0)/commercial.length:null,family:m.sitePlacement.family};
  }
  rows.push(row);
 }
}
const full=(r,p)=>r[p].lots===r.requested[0]&&r[p].fields===r.requested[1]&&r[p].commercial===r.requested[2];
const summarize=policy=>rows.reduce((a,r)=>{
 const x=r[policy];a.lotShortfall+=r.requested[0]-x.lots;a.fieldShortfall+=r.requested[1]-x.fields;a.commercialShortfall+=r.requested[2]-x.commercial;
 if(full(r,policy))a.full++;
 if(x.meanCommercialMeters<r.control.meanCommercialMeters-1e-9)a.closer++;
 if(x.meanCommercialMeters>r.control.meanCommercialMeters+1e-9)a.farther++;
 return a;
},{full:0,lotShortfall:0,fieldShortfall:0,commercialShortfall:0,closer:0,farther:0});
const policies=['control','single','hybrid'];
const summary=Object.fromEntries(policies.map(p=>[p,summarize(p)]));
assert.equal(rows.length,27);
assert.equal(summary.hybrid.full,24);
assert.equal(summary.hybrid.lotShortfall,0);
assert.equal(summary.hybrid.fieldShortfall,7);
assert.equal(summary.hybrid.commercialShortfall,0);
assert.equal(summary.hybrid.farther,0);
const t=generateProfilePilot(5905836,'inland-valley','reference');
const missing={...ctx,crossingId:undefined,approaches:[],placementPolicy:'hybrid-crossing'};
const e=selectSiteMorphology(adaptInlandProfileSite(t,missing));
assert.equal(e.approaches.length,0);
assert.equal(e.candidates.some(c=>['linear','crossroads','river-crossing'].includes(c.family)),false);
assert.equal(generateSettlementScalePilot(5905836,'village',t,missing).sitePlacement.family,'market-bank-control');
const unknown={...ctx,crossingId:undefined,approaches:ctx.approaches.map(a=>({...a,mode:'unknown'}))};
const u=selectSiteMorphology(adaptInlandProfileSite(t,unknown));
assert.ok(u.approaches.every(a=>a.status==='unresolved'));
assert.equal(u.candidates.some(c=>['linear','crossroads','river-crossing'].includes(c.family)),false);
assert.throws(()=>generateSettlementScalePilot(5905836,'village',t,{...ctx,placementPolicy:'hybrid-crossing',protected:[{id:'conflict',cell:t.network.bridge.from}]}),/Protected feature conflicts/);
const shortfalls=rows.filter(r=>!full(r,'hybrid')).map(r=>({seed:r.seed,alignment:r.alignment,scale:r.scale,requested:r.requested,hybrid:r.hybrid}));
const byScale=Object.fromEntries(['hamlet','village','town'].map(s=>[s,Object.fromEntries(policies.map(p=>[p,rows.filter(r=>r.scale===s&&full(r,p)).length]))]));
console.log(JSON.stringify({summary,shortfalls,byScale}));
