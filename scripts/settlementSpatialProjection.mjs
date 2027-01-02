// Generic candidate spatial projection of screened settlement approaches.
// Raster cells are ownership/index samples, not a replacement road alignment.
// No new runtime movement edges, facilities, buildings, or resource grants.
import {validateSpatialContext} from './settlementSpatialContext.mjs';
import {assessLandUse} from './regionalLandEconomyPilot.mjs';
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','lake','wetland','cliff'].includes(c.kind);
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const key=(a,b)=>a<b?a+':'+b:b+':'+a;
const addr=c=>c.x+','+c.y;
const near=(t,i)=>{const [x,y]=xy(t,i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<t.width&&b>=0&&b<t.height).map(([a,b])=>b*t.width+a);};
export function raster(t,points){
 if(!Array.isArray(points)||!points.length||points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))throw Error('Invalid raster points');
 const cells=[];
 function add(x,y){if(x<0||y<0||x>=t.width||y>=t.height)throw Error('Raster outside terrain');const i=y*t.width+x,prev=cells.at(-1);if(i===prev)return;if(!dry(t.cells[i]))throw Error('Unsafe raster sample');if(prev!==undefined&&!near(t,prev).includes(i)){const [a,b]=xy(t,prev);const mid=[b*t.width+x,y*t.width+a].filter(j=>near(t,prev).includes(j)&&near(t,j).includes(i)&&dry(t.cells[j])).sort((a,b)=>a-b)[0];if(mid===undefined)throw Error('No dry raster connector');cells.push(mid);}cells.push(i);}
 for(let k=1;k<points.length;k++){const [x,y]=points[k-1],[a,b]=points[k],n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)*8));for(let j=0;j<=n;j++)add(Math.round(x+(a-x)*j/n),Math.round(y+(b-y)*j/n));}
 if(points.length===1)add(...points[0]);return cells;
}
function boundary(t,cells){
 const e=new Map();for(const i of cells){const [x,y]=xy(t,i),p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],s=a.join(',')+';'+b.join(','),r=b.join(',')+';'+a.join(',');if(e.has(r))e.delete(r);else e.set(s,[a,b]);}}return [...e.values()];
}
function connected(t,cells,root){const own=new Set(cells),seen=new Set([root]),q=[root];if(!own.has(root))return false;for(let k=0;k<q.length;k++)for(const j of near(t,q[k]))if(own.has(j)&&!seen.has(j)){seen.add(j);q.push(j);}return seen.size===own.size;}
export function projectSettlementSpatial({canonical,services,seed,approach:m,summary,config,context}){
 const t=m.terrain,ids=config.districtIds;
 if(config.revision!==1||!Number.isInteger(t.width)||!Number.isInteger(t.height)||t.width<1||t.height<1||!Number.isFinite(t.cellMeters)||t.cellMeters<=0||t.cells.length!==t.width*t.height)throw Error('Invalid spatial input');
 for(const [i,c] of t.cells.entries())if(!c||c.x!==i%t.width||c.y!==Math.floor(i/t.width)||![c.elevation,c.slope,c.moisture,c.suitability].every(Number.isFinite)||c.slope<0||c.suitability<0||c.suitability>100||typeof c.flood!=='boolean'||typeof c.kind!=='string'||!c.kind)throw Error('Unknown or invalid terrain sample '+i);
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!id)||!Number.isInteger(config.expansionDepth)||config.expansionDepth<0||!Number.isInteger(config.sectorRoadBudget)||config.sectorRoadBudget<1||!Number.isFinite(config.minimumSuitability)||config.minimumSuitability<0||config.minimumSuitability>100)throw Error('Invalid projection configuration');
 validateSpatialContext(context,t,seed);
 const anchors=new Map(m.anchors.map(a=>[a.id,a.cell])),owner=new Map(),edges=new Map(),portals=[],routes=[];
 const claim=(i,id)=>{if(owner.has(i)&&owner.get(i)!==id)throw Error('Conflicting road ownership');owner.set(i,id);};
 for(const r of m.routes){
  if(r.status!=='development-candidate'||r.legalEdge!==false||!ids.includes(r.from)||!anchors.has(r.to))throw Error('Missing screened road');
  const path=raster(t,r.points),isDistrict=ids.includes(r.to),cut=isDistrict?Math.floor(path.length/2):path.length;
  const routeId=r.from+'->'+r.to;
  for(let k=0;k<path.length;k++)claim(path[k],k<cut?r.from:r.to);
  for(let k=1;k<path.length;k++){const a=path[k-1],b=path[k],id=key(a,b);if(!edges.has(id))edges.set(id,{a:Math.min(a,b),b:Math.max(a,b),routeIds:[],legalEdge:false});const e=edges.get(id);if(!e.routeIds.includes(routeId))e.routeIds.push(routeId);}
  const fromCell=isDistrict?path[cut-1]:path.at(-1),toCell=isDistrict?path[cut]:null;
  portals.push({id:routeId,from:r.from,to:r.to,fromCell,toCell,kind:isDistrict?'district-crossing':config.thresholdKinds[r.to]??'regional-exit',legalEdge:false});
  routes.push({...summary.routes.find(v=>v.from===r.from&&v.to===r.to),id:routeId,indexCells:path,legalEdge:false});
 }
 const reserved=new Set(config.reservedCells);
 if([...reserved].some(i=>!Number.isInteger(i)||i<0||i>=t.cells.length))throw Error('Invalid reserved cell');
 for(const id of ids){const i=anchors.get(id);if(!Number.isInteger(i)||!dry(t.cells[i])||reserved.has(i)&&!owner.has(i))throw Error('Infeasible district anchor '+id);claim(i,id);}
 const shared=new Set(config.sharedReservedRoadCells??[]);
 if([...shared].some(i=>!reserved.has(i)||!owner.has(i))||[...reserved].some(i=>owner.has(i)&&!shared.has(i)))throw Error('Unauthorized reserved road overlap');
 const roadOwner=new Map(owner);
 // Flood expansion from existing owned centerlines, only across dry four-neighbor
 // samples. Keep a small development envelope and reserve other terrain.
 let fringe=[...owner.entries()].sort((a,b)=>a[0]-b[0]);
 for(let depth=0;depth<config.expansionDepth;depth++){const next=[];for(const [i,d] of fringe)for(const j of near(t,i)){if(owner.has(j)||reserved.has(j)||!dry(t.cells[j])||t.cells[j].suitability<config.minimumSuitability)continue;owner.set(j,d);next.push([j,d]);}fringe=next;}
 const districts=ids.map(id=>{const cells=[...owner].filter(([i,d])=>d===id).map(([i])=>i).sort((a,b)=>a-b);if(!connected(t,cells,anchors.get(id)))throw Error('Disconnected district');return {id,anchor:anchors.get(id),cells,boundary:boundary(t,cells)};});
 const adj=new Map();for(const e of edges.values())for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){if(!adj.has(a))adj.set(a,[]);if(roadOwner.get(a)===roadOwner.get(b))adj.get(a).push(b);}
 const sectors=[],sectorOwner=new Map();
 for(const d of districts)for(const root of [d.anchor,...d.cells.filter(i=>roadOwner.has(i))]){
  if(sectorOwner.has(root))continue;
  const id='sector-'+d.id+'-'+root,q=[root];sectorOwner.set(root,id);
  for(let k=0;k<q.length&&q.length<config.sectorRoadBudget;k++)for(const j of adj.get(q[k])??[]){if(q.length>=config.sectorRoadBudget)break;if(!sectorOwner.has(j)){sectorOwner.set(j,id);q.push(j);}}
  sectors.push({id,districtId:d.id,root,routeCells:[...q].sort((a,b)=>a-b)});
 }
 // Assign every district envelope sample to exactly one connected sector, not just street cells.
 let fronts=[...sectorOwner.entries()].sort((a,b)=>a[0]-b[0]);while(fronts.length){const next=[];for(const [i,id] of fronts)for(const j of near(t,i)){if(sectorOwner.has(j)||owner.get(j)!==owner.get(i))continue;sectorOwner.set(j,id);next.push([j,id]);}fronts=next;}
 for(const s of sectors){s.cells=[...sectorOwner].filter(([i,id])=>id===s.id).map(([i])=>i).sort((a,b)=>a-b);s.boundary=boundary(t,s.cells);if(!connected(t,s.cells,s.root))throw Error('Disconnected sector');}
 const roadEdges=[...edges.values()];
 const sectorPortals=roadEdges.filter(e=>sectorOwner.get(e.a)!==sectorOwner.get(e.b)).map(e=>({fromCell:e.a,toCell:e.b,from:sectorOwner.get(e.a),to:sectorOwner.get(e.b),kind:owner.get(e.a)===owner.get(e.b)?'street':'district-crossing',legalEdge:false}));
 const cross=sectorPortals.filter(p=>p.kind==='district-crossing');
 if(cross.length!==portals.filter(p=>p.kind==='district-crossing').length||cross.some(e=>!portals.some(p=>p.kind==='district-crossing'&&key(e.fromCell,e.toCell)===key(p.fromCell,p.toCell))))throw Error('Unauthorized district crossing');
 const outdoor=(placeId,coordinate,cell)=>({placeId,coordinate,cell,sectorId:sectorOwner.get(cell),space:'outdoor-approach'});
 const other=(placeId,coordinate)=>({placeId,coordinate,cell:null,sectorId:null,space:config.placeSpaces[placeId]??'external-grid'});
 const portalFor=(a,b)=>portals.find(p=>p.from===a&&p.to===b||p.from===b&&p.to===a);
 function endpoint(link,placeId){
  const p=portalFor(link.from,link.to);if(!p)throw Error('Missing portal');
  const coordinate=placeId===link.from?link.departFrom:link.arriveAt;
  if(!ids.includes(placeId))return other(placeId,coordinate);
  const cell=p.from===placeId?p.fromCell:p.toCell;if(owner.get(cell)!==placeId)throw Error('Endpoint ownership');
  return outdoor(placeId,coordinate,cell);
 }
 const connections=canonical.links.map(l=>({...l,portalId:portalFor(l.from,l.to).id,departure:endpoint(l,l.from),arrival:endpoint(l,l.to)}));
 const grid=[];
 for(const p of canonical.places){
  const d=districts.find(d=>d.id===p.id),fixed=new Map();
  for(const l of connections)for(const a of [l.departure,l.arrival])if(a.placeId===p.id&&a.cell!==null){const k=addr(a.coordinate);if(fixed.has(k)&&fixed.get(k)!==a.cell)throw Error('Conflicting address');fixed.set(k,a.cell);}
  if(d&&!fixed.has(addr(p.start)))fixed.set(addr(p.start),d.anchor);
  const streetCells=sectors.filter(s=>s.districtId===p.id).flatMap(s=>s.routeCells);
  const bounds=d?{minX:Math.min(...d.cells.map(i=>xy(t,i)[0])),maxX:Math.max(...d.cells.map(i=>xy(t,i)[0])),minY:Math.min(...d.cells.map(i=>xy(t,i)[1])),maxY:Math.max(...d.cells.map(i=>xy(t,i)[1]))}:null;
  for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
   const coordinate={x,y};if(!d){grid.push(other(p.id,coordinate));continue;}
   const tx=bounds.minX+x/Math.max(1,p.width-1)*(bounds.maxX-bounds.minX),ty=bounds.minY+y/Math.max(1,p.height-1)*(bounds.maxY-bounds.minY);
   const cell=fixed.get(addr(coordinate))??[...streetCells].sort((a,b)=>Math.hypot(xy(t,a)[0]-tx,xy(t,a)[1]-ty)-Math.hypot(xy(t,b)[0]-tx,xy(t,b)[1]-ty)||a-b)[0];
   grid.push(outdoor(p.id,coordinate,cell));
  }
 }
 const lookup=(placeId,coordinate)=>{const a=grid.find(a=>a.placeId===placeId&&addr(a.coordinate)===addr(coordinate));if(!a)throw Error('Missing grid address');return a;};
 const pois=canonical.pois.map(p=>({...p,placement:lookup(p.placeId,p.coordinate),facilityIds:services.facilities.filter(f=>f.poiId===p.id).map(f=>f.id),shopNames:services.shops.filter(f=>f.poiId===p.id).map(f=>f.name),guildNames:services.guilds.filter(f=>f.poiId===p.id).map(f=>f.name)}));
 for(const p of pois)if(Object.hasOwn(config.poiThresholds,p.id))p.relatedPortalId=portalFor(p.placeId,config.poiThresholds[p.id]).id;
 const stops=services.regionalStops.map(s=>({...s,placement:s.coordinate?lookup(s.placeId,s.coordinate):null,status:s.coordinate?'provisional-grid-approach':'unresolved-coordinate',regionalApproach:s.coordinate?{fromCell:anchors.get(s.placeId),status:config.regionalApproachStatus,legalEdge:false}:null}));
 const masks={unassignedDry:[],excluded:[],reserved:[...reserved].filter(i=>!owner.has(i)).sort((a,b)=>a-b),farmUnknown:[],ranchUnknown:[]};
 for(const [i,cell] of t.cells.entries()){
  if(!owner.has(i)&&!reserved.has(i)){(dry(cell)?masks.unassignedDry:masks.excluded).push(i);const v=assessLandUse(cell);if(v.farmPotential===null)masks.farmUnknown.push(i);if(v.ranchPotential===null)masks.ranchUnknown.push(i);}
 }
 const layout={kind:config.kind??'development-settlement-spatial-projection',seed,alignment:m.alignment,canonical:false,terrain:t,anchors:m.anchors,routes,districts,sectors,roadEdges,portals,sectorPortals,grid,pois,connections,stops,masks,waterfront:summary.waterfront,southApproach:summary.southApproach,sourceCommits:[canonical.sourceCommit,services.sourceCommit]};
 if(grid.length!==canonical.places.reduce((n,p)=>n+p.width*p.height,0)||pois.length!==canonical.pois.length||connections.length!==canonical.links.length||stops.length!==services.regionalStops.length||sectorOwner.size!==owner.size)throw Error('Incomplete projection');
 return {...layout,spatialContext:structuredClone(context)};
}
