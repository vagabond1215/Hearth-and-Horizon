import {createDensityField} from './settlementDensityField.mjs';
// Development-only capacity accounting. No buildings, inhabitants or legal rights granted.
export function assessSettlementCapacity({layout,population,densityPeoplePerKm2,residentialShare,densityPolicy=null}){
 if(layout.canonical!==false||(population!==null&&(!Number.isFinite(population)||population<0))||!Number.isFinite(densityPeoplePerKm2)||densityPeoplePerKm2<=0||!Number.isFinite(residentialShare)||residentialShare<0||residentialShare>1)throw Error('Invalid capacity inputs');
 const t=layout.terrain;
 if(!Number.isFinite(t.cellMeters)||t.cellMeters<=0)throw Error('Invalid metric frame');
 const densityAt=densityPolicy?createDensityField(layout,densityPolicy):()=>densityPeoplePerKm2;
 const reserved=new Set((layout.allReservedCells??layout.masks.reserved)),roads=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b])),seen=new Set();
 const districts=layout.districts.map(d=>{
  const eligible=d.cells.filter(i=>{
   if(!Number.isInteger(i)||!t.cells[i]||seen.has(i))throw Error('Invalid district ownership');
   seen.add(i);const c=t.cells[i];
   return !reserved.has(i)&&!roads.has(i)&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','lake','wetland','cliff'].includes(c.kind);
  });
  const areaKm2=eligible.length*t.cellMeters**2/1e6;
  const targets=eligible.map(i=>({cell:i,densityPeoplePerKm2:densityAt(i,d.id)}));
  return {id:d.id,eligibleCells:eligible,eligibleAreaKm2:areaKm2,estimatedResidentialAreaKm2:areaKm2*residentialShare,estimatedCapacity:Math.floor(targets.reduce((n,v)=>n+v.densityPeoplePerKm2,0)*t.cellMeters**2/1e6*residentialShare),...(densityPolicy?{densityTargets:targets}:{})};
 });
 const estimatedCapacity=districts.reduce((n,d)=>n+d.estimatedCapacity,0);
 return {revision:1,canonical:false,legalEdge:false,requestedPopulation:population,densityPeoplePerKm2,residentialShare,...(densityPolicy?{densityPolicy:structuredClone(densityPolicy),distanceMetric:densityPolicy.distanceMetric??'euclidean-meters'}:{}),estimatedCapacity,unmetPopulation:population===null?null:Math.max(0,population-estimatedCapacity),status:population===null?'population-target-not-evaluated':estimatedCapacity>=population?'target-within-estimated-capacity':'target-exceeds-estimated-capacity',districts};
}
