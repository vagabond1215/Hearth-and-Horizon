import {buildRoadNetwork,metricPoint} from './settlementRoadNetwork.mjs';
import {adaptRoadNetwork} from './settlementRoadMetricsAdapter.mjs';
import {measureSettlementStreets,measureStreetApproach} from './settlementStreetMetrics.mjs';

// Only the two routes previously reviewed in the consolidated Broad Bench
// reference. These are diagnostic classifications, not canonical street rights.
const sourceRevision='40827f10bf71b5cad32773f2357dd3dd46188468';
const evidenceRef='docs/PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#brasshaven-b1b2-scoped-candidate-graph-review-2026-12-29';
const market='brasshaven-market-ring';
// Pin the reviewed polylines, so a stale sourceCommit label cannot authorize changed geometry.
const reviewed=[
 {id:market+'->brasshaven-delvers-ward',to:'brasshaven-delvers-ward',points:[[45,31],[37,24],[40,19],[28,18]]},
 {id:market+'->brasshaven-iron-quay',to:'brasshaven-iron-quay',points:[[45,31],[56.716718,31],[56.809356,31.003581],[56.90144,31.014303],[56.992422,31.032101],[57.081758,31.05687],[57.168916,31.088462],[57.253375,31.126687],[65,35]]}
];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function deriveBrasshavenRoadMetrics(consolidated){
 const f=consolidated?.frame;
 if(consolidated?.kind!=='development-brasshaven-consolidation'||consolidated.canonical!==false||consolidated.legalEdge!==false||consolidated.sourceCommit!==sourceRevision||consolidated.seed!==5905836||consolidated.alignment!=='broad-bench'||f?.width!==96||f.height!==96||f.cellMeters!==10||(f.originMeters!==undefined&&!equal(f.originMeters,[0,0]))||!Array.isArray(consolidated.primaryRoads))throw Error('Unreviewed Brasshaven source or frame');
 const frame={width:f.width,height:f.height,cellMeters:f.cellMeters,originMeters:[0,0],convention:'center'};
 const routes=reviewed.map(v=>{
  const found=consolidated.primaryRoads.filter(p=>p.id===v.id),p=found[0];
  if(found.length!==1||p.from!==market||p.to!==v.to||p.status!=='development-candidate'||p.legalEdge!==false||p.roadClass!=='freight'||!Array.isArray(p.points)||p.points.length<2||!p.points.every(q=>Array.isArray(q)&&q.length===2&&q.every((n,i)=>Number.isFinite(n)&&n>=0&&n<(i===0?f.width:f.height)))||!equal(p.points,v.points))throw Error('Unreviewed district corridor');
  return {id:p.id,roadClass:p.roadClass,level:'candidate-ground',points:p.points.map(q=>metricPoint(frame,q))};
 });
 const network=buildRoadNetwork(routes);
 const classifications=network.segments.map(s=>({segmentId:s.id,kind:'public-street',streetId:null,evidenceRef}));
 const graph=adaptRoadNetwork(network,{scopeId:'brasshaven-primary-district-subset',sourceRevision,coverage:'partial',classifications});
 const metrics=measureSettlementStreets(graph);
 // No new same-level intersection is approved by the earlier review.
 // Overlap ambiguity is handled by the adapter, not forced into a path.
 if(network.status==='candidate'&&(metrics.measured.junctions!==0||metrics.measured.independentLoops!==0||metrics.measured.components!==1||metrics.measured.deadEnds!==2))throw Error('Unreviewed district topology');
 const anchorApproaches=routes.map(route=>{
  const segments=network.segments.filter(s=>s.sourceRouteId===route.id),ids=segments.map(s=>s.id);
  if(graph.segments.some(s=>ids.includes(s.id)&&s.kind!=='public-street'))return {sourceRouteId:route.id,status:'unresolved',forward:null,reverse:null};
  if(segments.length!==route.points.length-1||segments.some((s,i)=>!equal(s.centerlineMeters,[route.points[i],route.points[i+1]])))throw Error('Unreviewed segment splitting');
  return {sourceRouteId:route.id,status:'diagnostic-anchor-to-anchor',forward:measureStreetApproach(graph,segments[0].fromNodeId,ids),reverse:measureStreetApproach(graph,segments.at(-1).toNodeId,[...ids].reverse())};
 });
 return {schema:'development-brasshaven-road-metrics-v1',sourceRevision,frame,levelEvidence:'candidate-ground-assumption',classificationEvidence:evidenceRef,includedRouteIds:routes.map(r=>r.id),excludedRouteIds:consolidated.primaryRoads.filter(r=>!reviewed.some(v=>v.id===r.id)).map(r=>r.id).sort(),network,graph,metrics,anchorApproaches,physicalAttachments:{B1:null,B2:null},canonical:false,legalEdge:false};
}
