import {validateBrasshavenDetail} from './brasshavenDetailPilot.mjs';
// Candidate land blocks, not public street faces or new canonical districts.
// Keep sector/address identity independently of the physical subdivision.
export function deriveUrbanBlocks(detail,{respectSectors=false}={}){
 validateBrasshavenDetail(detail);
 const s=detail.spatial,t=s.terrain,w=t.width,h=t.height,m=t.cellMeters;
 if(s.canonical!==false||detail.canonical!==false)throw Error('Expected development geometry');
 const owner=new Map(),sector=new Map();
 for(const d of s.districts)for(const i of d.cells){if(owner.has(i)||!t.cells[i])throw Error('Invalid district coverage');owner.set(i,d.id)}
 for(const a of s.sectors)for(const i of a.cells){if(sector.has(i)||owner.get(i)!==a.districtId)throw Error('Invalid sector coverage');sector.set(i,a.id)}
 if(sector.size!==owner.size)throw Error('Incomplete sector coverage');
 const road=new Set(detail.roadReserveCells),infra=new Set(detail.infrastructureReserveCells),access=new Set(detail.accessReserveCells);
 const near=i=>{const x=i%w,y=Math.floor(i/w);return [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1].filter(j=>j>=0)};
 const suitable=i=>{const c=t.cells[i];return c.suitability>0&&!c.flood&&c.slope<=15&&!['sea','river','wetland','cliff'].includes(c.kind)};
 const eligible=[...owner.keys()].filter(i=>suitable(i)&&!road.has(i)&&!infra.has(i)).sort((a,b)=>a-b);
 const remaining=new Set(eligible),blocks=[],blockBy=new Map();
 for(const start of eligible){
  if(!remaining.delete(start))continue;
  const cells=[start],districtId=owner.get(start);
  for(let k=0;k<cells.length;k++)for(const j of near(cells[k]))if(owner.get(j)===districtId&&(!respectSectors||sector.get(j)===sector.get(start))&&remaining.delete(j))cells.push(j);
  cells.sort((a,b)=>a-b);
  const id='block:'+districtId+':'+start,roadBoundary=[];
  for(const i of cells){
   blockBy.set(i,id);
   for(const j of near(i))if(road.has(j))roadBoundary.push({landCell:i,roadReserveCell:j,routeId:null,legalEdge:false});
  }
  blocks.push({id,districtId,sectorIds:[...new Set(cells.map(i=>sector.get(i)))].sort(),cells,areaM2:cells.length*m*m,accessReserveCells:cells.filter(i=>access.has(i)),roadBoundary,parcelIds:[],frontages:[],canonical:false,legalEdge:false});
 }
 const byId=new Map(blocks.map(b=>[b.id,b]));
 for(const p of detail.parcels){
  const b=byId.get(blockBy.get(p.cell));
  if(!b||!b.sectorIds.includes(p.sectorId))throw Error('Existing parcel outside block');
  b.parcelIds.push(p.id);
  b.frontages.push({parcelId:p.id,sourceRouteId:p.access.routeId,roadPoint:p.access.roadPoint,protectedCells:p.access.protectedCells,legalEdge:false});
 }
 for(const b of blocks)b.status=b.frontages.length?'existing-candidate-frontage':b.roadBoundary.length?'road-adjacency-only':'frontage-unresolved';
 // No unreviewed route identities are derived from reserve adjacency.
 return {schema:'development-urban-blocks-v1',policy:respectSectors?'sector-cut-control':'district-continuity',sourceCommits:s.sourceCommits,seed:s.seed,alignment:s.alignment,blocks,excludedDistrictCells:owner.size-eligible.length,canonical:false,legalEdge:false};
}
export function validateUrbanBlocks(detail,result){
 if(!['sector-cut-control','district-continuity'].includes(result?.policy)||JSON.stringify(deriveUrbanBlocks(detail,{respectSectors:result.policy==='sector-cut-control'}))!==JSON.stringify(result))throw Error('Urban block evidence mismatch');
 return true;
}
