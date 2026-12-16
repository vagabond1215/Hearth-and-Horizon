// Development-only infrastructure economics. All costs and capacities are scenario inputs,
// not authored prices or technology claims. Compare alternatives over a common horizon.
export function compareInfrastructure({demand,years,budget,technologies,alternatives}){
 if(![demand,years,budget].every(Number.isFinite)||demand<0||years<=0||budget<0)throw Error('Invalid scenario');
 const available=new Set(technologies);
 return alternatives.map(a=>{
  if(![a.capital,a.capacity,a.fixedAnnual,a.unitCost].every(Number.isFinite)||[a.capital,a.capacity,a.fixedAnnual,a.unitCost].some(v=>v<0))throw Error('Invalid alternative');
  const blockers=[];if(a.capital>budget)blockers.push('capital');if(a.capacity<demand)blockers.push('throughput');if(a.requires.some(v=>!available.has(v)))blockers.push('technology');if(a.terrainFeasible!==true)blockers.push('terrain');
  const delivered=Math.min(demand,a.capacity)*years;
  return {id:a.id,blockers,delivered,lifecycleCost:a.capital+years*a.fixedAnnual+delivered*a.unitCost,feasible:!blockers.length};
 }).sort((a,b)=>Number(b.feasible)-Number(a.feasible)||a.lifecycleCost-b.lifecycleCost||(a.id<b.id?-1:a.id>b.id?1:0));
}
export const demonstrationAlternatives=[
 {id:'manual-pack',capital:100,capacity:120,fixedAnnual:30,unitCost:5,requires:[],terrainFeasible:true},
 {id:'inclined-winch',capital:2500,capacity:1000,fixedAnnual:180,unitCost:1,requires:['winch','guideway'],terrainFeasible:true}
];
