// Development-only extended entrance and nominal ramp diagnostics.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {compareStaging} from './ironQuayCandidateComparison.mjs';
import {screenStagingAccess} from './ironQuayAccessPilot.mjs';
import {junctionTurns} from './ironQuayJunctionPilot.mjs';
export function rampRun(riseMeters,gradePercent){
 if(!Number.isFinite(riseMeters)||!Number.isFinite(gradePercent)||gradePercent<=0)throw Error('Invalid ramp');
 return Math.abs(riseMeters)*100/gradePercent;
}
export function extendedAccess(model,spatial){
 const access=screenStagingAccess(model,spatial),comparison=compareStaging(model),t=generateProfilePilot(model.seed,'inland-valley',model.alignment);
 const road=spatial.routes.find(r=>r.from==='brasshaven-iron-quay'&&r.to==='north-redstone-reach').points;
 const {width,cellMeters}=model.frame;
 const results=access.results.map(e=>{
  const row=comparison.rows.find(r=>r.envelopeId===e.id),pad=e.stage==='natural'?row.lowestRelief:row.lowestNominalCut;
  if(!pad)return {...e,extensions:[]};
  const extensions=e.approaches.filter(a=>a.points).flatMap(a=>{
   const [q,b]=a.points,dx=b[0]-q[0],dy=b[1]-q[1],length=Math.hypot(dx,dy);
   if(length<1e-9)return [];
   return pad.cells.map(c=>[c%width,Math.floor(c/width)]).filter(v=>Math.abs((v[0]-q[0])*dy-(v[1]-q[1])*dx)<1e-8&&((v[0]-b[0])*dx+(v[1]-b[1])*dy)>0).map(v=>{
    const run=Math.hypot(v[0]-q[0],v[1]-q[1])*cellMeters;
    const roadCell=Number.isInteger(q[0])&&Number.isInteger(q[1])?t.cells[q[1]*width+q[0]]:null;
    const rise=e.stage==='prepared'&&roadCell?pad.targetElevationMeters-roadCell.elevation:null;
    return {frontageCell:a.cell,endCell:v[1]*width+v[0],points:[q,v],runMeters:run,turns:junctionTurns(road,v,cellMeters,access.profile.preferredRadiusMeters),ramp:rise===null?null:{riseMeters:rise,preferredRunMeters:rampRun(rise,8),minimumRunMeters:rampRun(rise,15),status:'nominal-only'},status:'clearance-and-transition-unresolved',legalEdge:false};
   });
  });
  return {...e,extensions};
 });
 return {kind:'development-iron-quay-extended-access',canonical:false,legalEdge:false,seed:model.seed,alignment:model.alignment,results};
}
