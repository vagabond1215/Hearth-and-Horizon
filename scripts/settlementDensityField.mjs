import {accessibilityDistances} from './settlementAccessibility.mjs';
// Candidate residential density targets; distance is metric Euclidean, not travel time.
export const densityTiers=Object.freeze({sparse:500,low:1500,medium:5000,high:10000,'very-high':20000});
export function createDensityField(layout,policy){
 const t=layout.terrain;
 if(!['uniform','centralized','polycentric','peripheral'].includes(policy?.pattern)||!Number.isFinite(policy.core)||policy.core<=0||!Number.isFinite(policy.fringe)||policy.fringe<=0||!Number.isFinite(policy.radiusMeters)||policy.radiusMeters<=0||!Number.isFinite(policy.falloff)||policy.falloff<=0||!Number.isFinite(t.cellMeters)||t.cellMeters<=0)throw Error('Invalid density policy');
 const centers=policy.centers??[];
 if(!Array.isArray(centers)||centers.some(i=>!Number.isInteger(i)||!t.cells[i]||!Number.isFinite(t.cells[i].x)||!Number.isFinite(t.cells[i].y))||(policy.pattern!=='uniform'&&!centers.length))throw Error('Invalid density centers');
 const metric=policy.distanceMetric??'euclidean-meters';
 if(!['euclidean-meters','accessibility-cost-meters'].includes(metric))throw Error('Invalid density distance metric');
 const distances=metric==='accessibility-cost-meters'&&policy.pattern!=='uniform'?accessibilityDistances(layout,centers,policy.accessibility):null;
 const overrides=policy.districtOverrides??{};
 if(Object.entries(overrides).some(([id,v])=>!layout.districts.some(d=>d.id===id)||!Number.isFinite(v)||v<=0))throw Error('Invalid district density override');
 return (i,id)=>{
  if(Object.hasOwn(overrides,id))return overrides[id];
  if(policy.pattern==='uniform')return policy.core;
  const c=t.cells[i];
  if(distances&&!Number.isFinite(distances[i]))return 0;
  const distance=distances?distances[i]:Math.min(...centers.map(j=>Math.hypot(c.x-t.cells[j].x,c.y-t.cells[j].y)*t.cellMeters));
  const r=Math.min(1,distance/policy.radiusMeters);
  return policy.fringe+(policy.core-policy.fringe)*(1-r)**policy.falloff;
 };
}
