import {assessSettlementCapacity} from './settlementCapacity.mjs';
// Candidate land-use quotas. Unmet quotas are reported, never forced onto unsuitable land.
export function allocateSettlementLand({layout,population,densityPeoplePerKm2,densityPolicy=null,shares,moistureUnit='percent',frontageBalanced=false}){
 if(typeof frontageBalanced!=='boolean')throw Error('Invalid frontage allocation policy');
 if(!['fraction','percent'].includes(moistureUnit))throw Error('Invalid moisture unit');
 const uses=['residential','commercial','industrial','agricultural','civic','open'];
 if(!shares||Object.keys(shares).some(k=>!uses.includes(k))||uses.some(k=>!Number.isFinite(shares[k])||shares[k]<0)||Math.abs(uses.reduce((n,k)=>n+shares[k],0)-1)>1e-8)throw Error('Invalid land-use shares');
 const capacity=assessSettlementCapacity({layout,population,densityPeoplePerKm2,densityPolicy,residentialShare:1});
 const t=layout.terrain,roadCells=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b]));
 const candidates=capacity.districts.flatMap(d=>d.eligibleCells.map((i,k)=>({cell:i,districtId:d.id,density:d.densityTargets?.[k].densityPeoplePerKm2??densityPeoplePerKm2})));
 const n=candidates.length,quota=Object.fromEntries(uses.map(k=>[k,Math.floor(n*shares[k])]));
 const remainder=[...uses].sort((a,b)=>(n*shares[b]-quota[b])-(n*shares[a]-quota[a])||uses.indexOf(a)-uses.indexOf(b));
 for(let i=0;i<n-uses.reduce((s,k)=>s+Math.floor(n*shares[k]),0);i++)quota[remainder[i]]++;
 const remaining=new Map(candidates.map(c=>[c.cell,c])),assignments=[],realized=Object.fromEntries(uses.map(k=>[k,0]));
 const nearRoad=i=>{const x=i%t.width,y=Math.floor(i/t.width);return [x>0?i-1:-1,x<t.width-1?i+1:-1,y>0?i-t.width:-1,y<t.height-1?i+t.width:-1].some(j=>roadCells.has(j));};
 const score=(v,k)=>{const c=t.cells[v.cell],road=nearRoad(v.cell)?1:0;
  if(k==='agricultural')return c.slope<=8&&Number.isFinite(c.moisture)&&c.moisture>=(moistureUnit==='fraction'?.2:20)&&c.moisture<=(moistureUnit==='fraction'?.8:80)?c.suitability-c.slope*4:-Infinity;
  if(k==='industrial')return c.slope<=8&&road?c.suitability-v.density/1000:-Infinity;
  if(k==='commercial'||k==='civic')return road&&v.density>0?v.density/100+c.suitability:-Infinity;
  if(k==='residential')return v.density>0&&(!frontageBalanced||road)?v.density/100+c.suitability:-Infinity;
  return 100-c.suitability;
 };
 if(frontageBalanced){
  // Share scarce road-adjacent land proportionally across frontage-dependent uses.
  const frontUses=['industrial','commercial','civic','residential'];
  while(true){
   const choices=frontUses.filter(k=>realized[k]<quota[k]).map(k=>({k,best:[...remaining.values()].map(v=>({v,score:score(v,k)})).filter(v=>Number.isFinite(v.score)).sort((a,b)=>b.score-a.score||a.v.cell-b.v.cell)[0]})).filter(v=>v.best);
   if(!choices.length)break;
   choices.sort((a,b)=>realized[a.k]/quota[a.k]-realized[b.k]/quota[b.k]||frontUses.indexOf(a.k)-frontUses.indexOf(b.k));
   const {k,best:{v}}=choices[0];remaining.delete(v.cell);assignments.push({...v,use:k});realized[k]++;
  }
 }
 for(const k of frontageBalanced?['agricultural','open']:['industrial','agricultural','commercial','civic','residential','open']){
  const ranked=[...remaining.values()].map(v=>({v,score:score(v,k)})).filter(v=>Number.isFinite(v.score)).sort((a,b)=>b.score-a.score||a.v.cell-b.v.cell);
  for(const {v} of ranked.slice(0,quota[k])){remaining.delete(v.cell);assignments.push({...v,use:k});realized[k]++;}
 }
 for(const v of remaining.values())assignments.push({...v,use:'unallocated'});
 assignments.sort((a,b)=>a.cell-b.cell);
 const estimatedCapacity=Math.floor(assignments.filter(v=>v.use==='residential').reduce((s,v)=>s+v.density,0)*t.cellMeters**2/1e6);
 return {revision:1,canonical:false,legalEdge:false,assignments,quota,realized,unmet:Object.fromEntries(uses.map(k=>[k,quota[k]-realized[k]])),estimatedCapacity,unmetPopulation:population===null?null:Math.max(0,population-estimatedCapacity)};
}
