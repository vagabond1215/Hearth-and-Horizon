import {deriveUrbanFunctions} from './settlementUrbanFunctions.mjs';
import {deriveUrbanSubdivision} from './settlementUrbanSubdivision.mjs';
// A reservation experiment, not new public rights, occupancy, activity or service.
const uses={'market-open-space':'market','threshold-forecourt':'threshold','industrial-yard':'work-yard','freight-staging-yard':'freight-yard'};
export function deriveCommunalSpaces(detail,{policy='equal-rounds'}={}){
 if(!['equal-rounds','open-space-first'].includes(policy))throw Error('Unknown communal reservation policy');
 const base=deriveUrbanFunctions(detail),targets=base.plan.parcelTargets;
 const open=detail.parcels.filter(p=>Object.hasOwn(uses,p.kind));
 const ids=open.map(p=>p.id);
 const plan=policy==='equal-rounds'?base.plan:deriveUrbanSubdivision(detail,{maxCells:base.plan.maxCells,maxDepth:base.plan.maxDepth,parcelTargets:targets,priorityParcelIds:ids});
 const regions=new Map(plan.regions.map(v=>[v.seedParcelId,v]));
 const spaces=open.map(p=>{
  const a=regions.get(p.id),portal=detail.spatial.portals.find(v=>v.id===p.access.routeId);
  if(!a||p.footprint||!portal)throw Error('Invalid open-space evidence');
  return {parcelId:p.id,kind:p.kind,function:uses[p.kind],districtId:a.districtId,seedCell:p.cell,cells:a.cells,requestedCells:targets[p.id],achievedCells:a.cells.length,unmetCells:a.unmetCells,
   approach:{point:p.access.doorPoint,routeId:p.access.routeId,routeScope:portal.kind,protectedCells:p.access.protectedCells,status:'existing-seed-only'},
   publicAccess:null,occupants:null,actionIds:null,status:a.unmetCells?'partial-reservation':'target-met',canonical:false,legalEdge:false};
 });
 return {schema:'development-communal-spaces-v1',policy,sourceCommits:plan.sourceCommits,spaces,plan,canonical:false,legalEdge:false};
}
export function validateCommunalSpaces(detail,result){
 if(!result||JSON.stringify(deriveCommunalSpaces(detail,{policy:result.policy}))!==JSON.stringify(result))throw Error('Communal space evidence mismatch');
 return true;
}
