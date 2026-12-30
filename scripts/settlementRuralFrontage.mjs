import {validateSettlementScalePilot} from './settlementScalePilot.mjs';
// Development geometry only. A gate marker is not a door, a legal edge,
// a road width, or proof of a continuous regional road attachment.
function edge(a,b,w,meters){
 const x=a%w,y=Math.floor(a/w),u=b%w,v=Math.floor(b/w);
 if(Math.abs(x-u)+Math.abs(y-v)!==1)throw Error('Nonadjacent parcel edge');
 const points=x!==u?[[Math.max(x,u),y],[Math.max(x,u),y+1]]:[[x,Math.max(y,v)],[x+1,Math.max(y,v)]];
 return points.map(p=>p.map(n=>n*meters));
}
export function deriveRuralFrontage(model){
 validateSettlementScalePilot(model);
 const t=model.terrain,w=t.width,meters=t.cellMeters;
 const road=new Set(t.network.roads.flatMap(r=>r.cells)),bridge=new Set(t.network.bridge.cells);
 const occupied=new Set([...model.lots.map(l=>l.cell),...model.fields.flatMap(f=>f.cells)]);
 const reserved=new Set(model.reserves),strips=new Map(),properties=[];
 for(const p of [...model.lots,...model.fields]){
  const cells=p.cells??[p.cell],own=new Set(cells),path=p.access,start=path[0],next=path[1],end=path.at(-1);
  if(!own.has(start)||own.has(next)||!road.has(end)||bridge.has(end)||new Set(path).size!==path.length)throw Error('Invalid frontage attachment');
  const gateEdge=edge(start,next,w,meters),roadEdge=edge(path.at(-2),end,w,meters);
  const stripCells=path.slice(1,-1);
  for(const i of stripCells){
   if(occupied.has(i)||reserved.has(i)||road.has(i)||bridge.has(i))throw Error('Blocked frontage strip');
   if(!strips.has(i))strips.set(i,[]);
   strips.get(i).push(p.id);
  }
  properties.push({id:p.id,kind:p.cells?'field':'lot',gateCell:start,gateEdge,gatePoint:gateEdge[0].map((v,i)=>(v+gateEdge[1][i])/2),attachment:stripCells.length?'access-strip':'direct',roadCell:end,roadEdge,stripCells,regionalRouteId:null,canonical:false,legalEdge:false});
 }
 const accessStrips=[...strips.entries()].sort((a,b)=>a[0]-b[0]).map(([cell,users])=>({cell,propertyIds:users.sort(),shared:users.length>1,canonical:false,legalEdge:false}));
 if(JSON.stringify(accessStrips.map(s=>s.cell))!==JSON.stringify(model.accessCells))throw Error('Frontage strip coverage mismatch');
 return {schema:'development-rural-frontage-v1',frame:{axis:'x-east-y-south',unit:'meters',origin:'site-local',cellMeters:meters},properties,accessStrips,canonical:false,legalEdge:false};
}
export function validateRuralFrontage(model,frontage){
 if(JSON.stringify(deriveRuralFrontage(model))!==JSON.stringify(frontage))throw Error('Frontage evidence mismatch');
 return true;
}
