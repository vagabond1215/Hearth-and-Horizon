import {deriveUrbanBlocks} from './settlementUrbanBlocks.mjs';
// Development reservation study, not new streets or construction authority.
export function deriveUrbanSubdivision(detail,{maxCells=16,maxDepth=3,parcelTargets=null,priorityParcelIds=null}={}){
 if(!Number.isSafeInteger(maxCells)||maxCells<1||maxCells>64||!Number.isSafeInteger(maxDepth)||maxDepth<0||maxDepth>8)throw Error('Invalid subdivision limits');
 if(parcelTargets!==null&&(!parcelTargets||typeof parcelTargets!=='object'||Array.isArray(parcelTargets)||Object.keys(parcelTargets).length!==detail.parcels.length||detail.parcels.some(p=>!Object.hasOwn(parcelTargets,p.id)||!Number.isSafeInteger(parcelTargets[p.id])||parcelTargets[p.id]<1||parcelTargets[p.id]>maxCells)))throw Error('Invalid parcel targets');
 if(priorityParcelIds!==null&&(!Array.isArray(priorityParcelIds)||new Set(priorityParcelIds).size!==priorityParcelIds.length||priorityParcelIds.some(id=>!detail.parcels.some(p=>p.id===id))))throw Error('Invalid subdivision priority');
 const priority=new Set(priorityParcelIds??[]);
 const parent=deriveUrbanBlocks(detail),t=detail.spatial.terrain,w=t.width,h=t.height;
 const near=i=>[i%w>0?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<(h-1)*w?i+w:-1].filter(j=>j>=0);
 const sector=new Map(detail.spatial.sectors.flatMap(s=>s.cells.map(i=>[i,s.id])));
 const parcels=new Map(detail.parcels.map(p=>[p.id,p])),regions=[],interiors=[],reserved=[];
 for(const b of parent.blocks){
  const access=new Set(b.accessReserveCells),remaining=new Set(b.cells.filter(i=>!access.has(i)));
  reserved.push(...b.accessReserveCells.map(cell=>({cell,blockId:b.id,propertyIds:detail.parcels.filter(p=>p.access.protectedCells.includes(cell)).map(p=>p.id).sort(),legalEdge:false})));
  const seeds=b.parcelIds.map(id=>parcels.get(id)).sort((a,b)=>a.cell-b.cell);
  const groups=seeds.map(p=>{
   if(!remaining.delete(p.cell))throw Error('Invalid subdivision seed');
   return {p,target:parcelTargets?.[p.id]??maxCells,cells:[p.cell],depth:new Map([[p.cell,0]])};
  });
  // Round-robin growth maintains connectivity and bounds depth from seed.
  function grow(batch){
  for(let round=1;round<maxCells;round++){
   let changed=false;
   for(const g of batch){
    if(g.cells.length>=g.target)continue;
    const choices=new Map();
    for(const i of g.cells)if(g.depth.get(i)<maxDepth)for(const j of near(i))if(remaining.has(j)){
     const d=g.depth.get(i)+1;if(d<(choices.get(j)??Infinity))choices.set(j,d);
    }
    const next=[...choices].sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0];
    if(next){remaining.delete(next[0]);g.cells.push(next[0]);g.depth.set(next[0],next[1]);changed=true;}
   }
   if(!changed)break;
  }
  }
  if(priority.size){grow(groups.filter(g=>priority.has(g.p.id)));grow(groups.filter(g=>!priority.has(g.p.id)));}
  else grow(groups);
  for(const g of groups){
   const cells=[...g.cells].sort((a,b)=>a-b);
   regions.push({id:'development:'+g.p.id,blockId:b.id,districtId:b.districtId,sectorIds:[...new Set(cells.map(i=>sector.get(i)))].sort(),seedParcelId:g.p.id,seedCell:g.p.cell,sourceRouteId:g.p.access.routeId,cells,areaM2:cells.length*t.cellMeters**2,unmetCells:g.target-cells.length,status:'seed-frontage-only',canonical:false,legalEdge:false});
  }
  for(const start of [...remaining].sort((a,b)=>a-b)){
   if(!remaining.delete(start))continue;
   const cells=[start];
   for(let k=0;k<cells.length;k++)for(const j of near(cells[k]))if(remaining.delete(j))cells.push(j);
   cells.sort((a,b)=>a-b);
   interiors.push({id:'interior:'+b.id+':'+start,blockId:b.id,districtId:b.districtId,cells,areaM2:cells.length*t.cellMeters**2,status:'unresolved-access-and-use',canonical:false,legalEdge:false});
  }
 }
 return {schema:'development-urban-subdivision-v1',sourceCommits:parent.sourceCommits,seed:parent.seed,alignment:parent.alignment,maxCells,maxDepth,...(parcelTargets===null?{}:{parcelTargets}),...(priorityParcelIds===null?{}:{priorityParcelIds:[...priorityParcelIds]}),regions,interiors,reserved,canonical:false,legalEdge:false};
}
export function validateUrbanSubdivision(detail,plan){
 if(!plan||JSON.stringify(deriveUrbanSubdivision(detail,{maxCells:plan.maxCells,maxDepth:plan.maxDepth,parcelTargets:plan.parcelTargets??null,priorityParcelIds:plan.priorityParcelIds??null}))!==JSON.stringify(plan))throw Error('Urban subdivision evidence mismatch');
 return true;
}
