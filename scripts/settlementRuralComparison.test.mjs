import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot} from './settlementScalePilot.mjs';
import {renderRuralComparison,ruralComparisonMetrics} from './settlementRuralComparison.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing'};
const rows=[];
for(const seed of [5905836,2026])for(const alignment of ['reference','broad-bench','southern-bend']){
 const t=generateProfilePilot(seed,'inland-valley',alignment);
 const a=generateSettlementScalePilot(seed,'village',t,ctx),b=generateSettlementScalePilot(seed,'village',t,{...ctx,ruralPolicy:'frontage-first'});
 const snapshot=JSON.stringify([a,b]),svg=renderRuralComparison(a,b);
 assert.equal(svg,renderRuralComparison(a,b));
 assert.equal(JSON.stringify([a,b]),snapshot);
 for(const layer of ['terrain','reserves','fields','parcels','roads','access','buildings','gates'])assert.equal(svg.split('data-layer="'+layer+'"').length-1,2);
 assert.ok(svg.startsWith('<svg')&&svg.endsWith('</svg>')&&!/NaN|Infinity|undefined/.test(svg));
 const control=ruralComparisonMetrics(a),frontage=ruralComparisonMetrics(b);
 assert.equal(control.assignedFields+frontage.assignedFields,0);
 assert.ok(frontage.directLots>control.directLots&&frontage.accessCells<control.accessCells);
 rows.push({seed,alignment,control,frontage});
}
const total=(p,k)=>rows.reduce((n,r)=>n+r[p][k],0);
for(const [k,a,b] of [['lots',204,204],['fields',43,44],['directLots',91,166],['directFields',23,35],['accessCells',225,76],['achievedParcelCells',848,822],['partialParcels',62,62],['nearestMetersSum',2340,1710],['ambiguousFields',12,17]]){
 assert.equal(total('control',k),a);assert.equal(total('frontage',k),b);
}
const t=generateProfilePilot(5905836,'inland-valley'),a=generateSettlementScalePilot(5905836,'village',t,ctx);
assert.throws(()=>renderRuralComparison(a,a),/Unmatched rural comparison/);
const b=generateSettlementScalePilot(5905836,'village',t,{...ctx,purpose:'mining',ruralPolicy:'frontage-first'});
assert.throws(()=>renderRuralComparison(a,b),/Unmatched rural site context/);
console.log(JSON.stringify(rows));
