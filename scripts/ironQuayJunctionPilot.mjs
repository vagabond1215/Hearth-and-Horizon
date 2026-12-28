// Development-only sampled circular fillets; not a vehicle swept-path certification.
import {roundRoad,inspectCorridor} from './engineeredRoadPilot.mjs';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {screenStagingAccess,nearestRoadPoint} from './ironQuayAccessPilot.mjs';
export function junctionTurns(road,point,cellMeters,radiusMeters){
 const near=nearestRoadPoint(point,road);
 if(!near||near.distance<1e-9)return [];
 const a=road[near.segment],b=road[near.segment+1];
 return [a,b].map((start,direction)=>{
  const rounded=roundRoad([start,near.point,point],cellMeters,radiusMeters,.5);
  return {direction,points:rounded?.points??null,status:rounded?'fillet-candidate':'insufficient-tangent-space'};
 });
}
export function screenJunctions(model,spatial,frontage){
 if(frontage.canonical!==false||frontage.seed!==model.seed||frontage.alignment!==model.alignment)throw Error('Mismatched frontage');
 const access=screenStagingAccess(model,spatial),t=generateProfilePilot(model.seed,'inland-valley',model.alignment);
 const road=spatial.routes.find(r=>r.from==='brasshaven-iron-quay'&&r.to==='north-redstone-reach').points;
 const protectedCells=new Set([...frontage.infrastructureReserveCells,...frontage.accessReserveCells,...frontage.parcels.map(p=>p.cell)]);
 const {width,height,cellMeters}=model.frame,profile=access.profile;
 const results=access.results.map(e=>({...e,approaches:(e.approaches??[]).map(a=>({...a,turns:a.points?junctionTurns(road,a.points[1],cellMeters,profile.preferredRadiusMeters).map(turn=>{
  if(!turn.points)return {...turn,legalEdge:false};
  const hits=new Set();let outside=false;
  // Conservative cell bounding boxes for each segment expanded by corridor half width.
  const margin=profile.widthMeters/(2*cellMeters);
  for(let i=1;i<turn.points.length;i++){
   const [x,y]=turn.points[i-1],[u,v]=turn.points[i];
   for(let cy=Math.ceil(Math.min(y,v)-margin-.5);cy<=Math.floor(Math.max(y,v)+margin+.5);cy++)
   for(let cx=Math.ceil(Math.min(x,u)-margin-.5);cx<=Math.floor(Math.max(x,u)+margin+.5);cx++){
    if(cx<0||cy<0||cx>=width||cy>=height){outside=true;continue;}
    const c=cy*width+cx;if(protectedCells.has(c))hits.add(c);
   }
  }
  const metrics=inspectCorridor(t,turn.points,{maxGrade:profile.maxGradePercent,widthMeters:profile.widthMeters,stepMeters:.5});
  return {...turn,protectedCellHits:[...hits].sort((a,b)=>a-b),outsideFrame:outside,naturalCorridor:metrics?'sampled-pass':'sampled-fail',status:outside||hits.size?'reserve-or-frame-conflict':metrics?'sampled-fillet-candidate':'terrain-or-clearance-fail',legalEdge:false};
 }):[]}))}));
 return {kind:'development-iron-quay-junctions',canonical:false,legalEdge:false,seed:model.seed,alignment:model.alignment,profile,results};
}
