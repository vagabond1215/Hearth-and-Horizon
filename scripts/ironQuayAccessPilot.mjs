// Preliminary road-to-pad connector diagnostics, not a legal or engineered junction.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {inspectCorridor} from './engineeredRoadPilot.mjs';
import {roadClasses} from './practicalRoadPilot.mjs';
import {compareStaging} from './ironQuayCandidateComparison.mjs';
export function nearestRoadPoint(point,points){
 let best=null;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;
  if(!den)continue;
  const f=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/den));
  const q=[a[0]+f*dx,a[1]+f*dy],distance=Math.hypot(q[0]-point[0],q[1]-point[1]);
  if(!best||distance<best.distance)best={point:q,distance,segment:i-1};
 }
 return best;
}
export function screenStagingAccess(model,spatial){
 if(spatial.canonical!==false||spatial.seed!==model.seed||spatial.alignment!==model.alignment)throw Error('Mismatched spatial source');
 const t=generateProfilePilot(model.seed,'inland-valley',model.alignment),comparison=compareStaging(model);
 const route=spatial.routes.find(r=>r.from==='brasshaven-iron-quay'&&r.to==='north-redstone-reach');
 if(!route)throw Error('Missing primary alignment');
 const profile=roadClasses.freight;
 const candidates=[['natural','staging-262-68','lowestRelief'],['prepared','staging-1313-1315','lowestNominalCut']];
 const results=candidates.map(([stage,id,key])=>{
  const pad=comparison.rows.find(r=>r.envelopeId===id)?.[key],e=model.envelopes.find(e=>e.id===id);
  if(!pad)return {stage,id,status:'no-pad',legalEdge:false};
  const approaches=pad.cells.filter(c=>e.frontageCells.includes(c)).map(c=>{
   const point=[c%t.width,Math.floor(c/t.width)],near=nearestRoadPoint(point,route.points);
   if(!near||near.distance<1e-9)return {cell:c,status:'degenerate-or-missing',legalEdge:false};
   const metrics=inspectCorridor(t,[near.point,point],{maxGrade:profile.maxGrade,widthMeters:profile.widthMeters,stepMeters:1});
   return {cell:c,points:[near.point,point],lengthMeters:near.distance*t.cellMeters,naturalCorridor:metrics?'sampled-pass':'sampled-fail',maxGradePercent:metrics?.maxGrade??null,turningStatus:'unresolved',reserveStatus:'unresolved',preparedTransitionStatus:stage==='prepared'?'requires-ramp-design':'not-applicable',legalEdge:false};
  });
  return {stage,id,originCell:pad.originCell,approaches,status:'junction-and-reserves-unresolved',legalEdge:false};
 });
 return {kind:'development-iron-quay-access',canonical:false,legalEdge:false,seed:model.seed,alignment:model.alignment,profile:{widthMeters:profile.widthMeters,maxGradePercent:profile.maxGrade,preferredRadiusMeters:profile.radii[0]},results};
}
