import {deriveUrbanFunctions} from './settlementUrbanFunctions.mjs';
import {deriveUrbanSubdivision} from './settlementUrbanSubdivision.mjs';
// Comparison-only normalization. Preserve authored functional budgets and
// adjust the unassigned pool deterministically, never infer economic need.
export function matchedUrbanBudgets(detail){
 const uniform=deriveUrbanFunctions(detail,{policy:'uniform'}),functional=deriveUrbanFunctions(detail);
 const targets={...functional.plan.parcelTargets},total=Object.values(uniform.plan.parcelTargets).reduce((a,b)=>a+b,0);
 const initial=Object.values(targets).reduce((a,b)=>a+b,0);
 const adjustable=functional.roles.filter(r=>['unassigned-yard','unassigned-building-shell'].includes(r.role)).map(r=>r.parcelId).sort();
 let remaining=total-initial;
 const changes=[];
 while(remaining){
  let changed=false;
  for(const id of adjustable){
   const delta=Math.sign(remaining),next=targets[id]+delta;
   if(next<1||next>functional.plan.maxCells)continue;
   targets[id]=next;remaining-=delta;changes.push({parcelId:id,delta});changed=true;
   if(!remaining)break;
  }
  if(!changed)throw Error('Insufficient unassigned budget capacity');
 }
 const plan=deriveUrbanSubdivision(detail,{maxCells:functional.plan.maxCells,maxDepth:functional.plan.maxDepth,parcelTargets:targets});
 const stats=p=>({requested:Object.values(p.parcelTargets).reduce((a,b)=>a+b,0),allocated:p.regions.reduce((n,v)=>n+v.cells.length,0),unresolved:p.interiors.reduce((n,v)=>n+v.cells.length,0),partial:p.regions.filter(v=>v.unmetCells).length});
 return {schema:'development-matched-urban-budgets-v1',seed:detail.seed,uniform:stats(uniform.plan),original:stats(functional.plan),matched:stats(plan),changes,plan,canonical:false,legalEdge:false};
}
