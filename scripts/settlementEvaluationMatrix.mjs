import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot} from './settlementScalePilot.mjs';
import {ruralComparisonMetrics} from './settlementRuralComparison.mjs';
import {generateBrasshavenDetail} from './brasshavenDetailPilot.mjs';
import {urbanComparison} from './settlementUrbanComparison.mjs';
import {structuralComparison} from './settlementStructuralComparison.mjs';
// Development evidence only. Compare policies on identical inputs within
// each family, never normalize unlike metrics into a universal score.
const seeds=[5905836,2026],alignments=['reference','broad-bench','southern-bend'],scales=['hamlet','village','town'];
const context=()=>({regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing'});
function evidence(m){
 const d=m.siteDiagnostics;
 return {family:m.sitePlacement.family,requested:d.requested,achieved:d.achieved,unmet:d.unmet,eligibleCells:d.eligibleCells,requestedPopulation:d.requestedPopulation,achievedPopulation:d.achievedPopulation,unresolved:d.unresolved.map(v=>v.kind),...ruralComparisonMetrics(m)};
}
export function ruralEvaluationMatrix(){
 const pairs=[];
 for(const seed of seeds)for(const alignment of alignments){
  const t=generateProfilePilot(seed,'inland-valley',alignment);
  for(const scale of scales){
   const ctx=context(),a=generateSettlementScalePilot(seed,scale,t,ctx),b=generateSettlementScalePilot(seed,scale,t,{...ctx,ruralPolicy:'frontage-first'});
   if(JSON.stringify(a.siteDiagnostics.requested)!==JSON.stringify(b.siteDiagnostics.requested)||JSON.stringify(a.terrain)!==JSON.stringify(b.terrain)||a.siteDiagnostics.eligibleCells!==b.siteDiagnostics.eligibleCells)throw Error('Unmatched rural evidence');
   pairs.push({seed,alignment,scale,control:evidence(a),frontage:evidence(b)});
  }
 }
 const sums=(rows,policy)=>{
  const metrics=['lots','fields','unmetFields','directLots','directFields','accessCells','sharedCells','fieldAreaM2','requestedParcelCells','achievedParcelCells','partialParcels','reachableFields','ambiguousFields','nearestMetersSum','assignedFields'];
  const total=Object.fromEntries(metrics.map(k=>[k,rows.reduce((n,r)=>n+r[policy][k],0)]));
  return {...total,requestedLots:rows.reduce((n,r)=>n+r[policy].requested.coreLots+r[policy].requested.outerLots,0),requestedFields:rows.reduce((n,r)=>n+r[policy].requested.fields,0),meanNearestMeters:total.reachableFields?Number((total.nearestMetersSum/total.reachableFields).toFixed(2)):null};
 };
 const byScale=scales.map(scale=>{const rows=pairs.filter(p=>p.scale===scale);return {scale,pairs:rows.length,control:sums(rows,'control'),frontage:sums(rows,'frontage')}});
 const seed=seeds[0],t=generateProfilePilot(seed,'inland-valley'),ctx=context();
 const missing=generateSettlementScalePilot(seed,'village',t,{...ctx,crossingId:undefined,approaches:[]});
 const unknown=generateSettlementScalePilot(seed,'village',t,{...ctx,approaches:ctx.approaches.map(a=>({...a,mode:'unknown'}))});
 let coastal;
 try{generateSettlementScalePilot(seed,'village',generateProfilePilot(seed,'coastal-upland'),ctx);throw Error('Unexpected supported coastal layout')}catch(e){if(e.message!=='Unsupported settlement site terrain')throw e;coastal={status:'unsupported',reason:e.message,metrics:null}}
 return {schema:'development-rural-evaluation-v1',pairs,byScale,coverage:{profile:'inland-valley',seeds:[...seeds],alignments:[...alignments],scales:[...scales],populationMapping:'unmodeled',purposeSpecificPlacement:'unmodeled',coastal,missingApproach:evidence(missing),unknownMode:evidence(unknown)},canonical:false,legalEdge:false};
}
export function urbanEvaluationCase(detail,source){
 const u=urbanComparison(detail),s=structuralComparison(detail,source);
 return {schema:'development-urban-evaluation-v1',seed:detail.seed,alignment:detail.alignment,metrics:u.metrics,functionBudgetMatch:u.metrics.uniform.requested===u.metrics.functional.requested,structuralRows:s.rows,classifications:s.classifications,context:{groups:s.contexts.length,pois:s.contexts.flatMap(g=>g.contacts).length,unattachedGroups:s.unattachedContextGroupIds.length,actionIds:s.actionIds,actualAvailability:'runtime-resolved'},coverage:{fixture:'Brasshaven',status:'one-seed-of-native-fixture',continuousPropertyGeometry:'unmodeled',legalCirculation:'unresolved'},canonical:false,legalEdge:false};
}

export function urbanEvaluationMatrix(canonical,services,source){
 const cases=[5905836,2026,17].map(seed=>urbanEvaluationCase(generateBrasshavenDetail(canonical,services,seed),source));
 return {schema:'development-urban-evaluation-matrix-v1',cases,coverage:{fixture:'Brasshaven',alignment:'broad-bench',seeds:cases.map(c=>c.seed),distinctAuthoredSettlements:1,otherAlignments:'not-supported-by-native-detail-generator',otherSettlements:'not-tested'},canonical:false,legalEdge:false};
}
