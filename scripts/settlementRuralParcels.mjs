import {deriveRuralFrontage} from './settlementRuralFrontage.mjs';
// Connected raster reservations; not cadastral ownership or continuous polygons.
export function deriveRuralParcels(model,{expand=true}={}){
 const frontage=deriveRuralFrontage(model),t=model.terrain,w=t.width,h=t.height,m=t.cellMeters;
 const xy=i=>[i%w,Math.floor(i/w)];
 const near=i=>{const [x,y]=xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<w&&b>=0&&b<h).map(([a,b])=>b*w+a)};
 const dry=i=>{const c=t.cells[i];return c&&!c.flood&&c.suitability>=55&&c.slope<15&&!['sea','river','wetland','cliff'].includes(c.kind)};
 const blocked=new Set([...model.reserves,...model.accessCells,...model.fields.flatMap(f=>f.cells),...t.network.roads.flatMap(r=>r.cells),...t.network.bridge.cells]);
 const claimed=new Set(model.lots.map(l=>l.cell));
 const records=model.lots.map(l=>({id:l.id,seedCell:l.cell,target:expand?(l.kind==='workshop'?4:l.phase==='outer'?6:3):1,cells:new Set([l.cell]),gate:frontage.properties.find(p=>p.id===l.id)}));
 // Round-robin growth avoids allocating an entire large holding before neighbors.
 // Compactness and distance are ordering heuristics, never overrides of exclusions.
 for(let round=1;round<6;round++){
  for(const p of records){
   if(p.cells.size>=p.target)continue;
   const candidates=[...new Set([...p.cells].flatMap(near))].filter(i=>!blocked.has(i)&&!claimed.has(i)&&dry(i));
   const [x,y]=xy(p.seedCell);
   candidates.sort((a,b)=>near(b).filter(i=>p.cells.has(i)).length-near(a).filter(i=>p.cells.has(i)).length||Math.hypot(a%w-x,Math.floor(a/w)-y)-Math.hypot(b%w-x,Math.floor(b/w)-y)||a-b);
   if(candidates.length){p.cells.add(candidates[0]);claimed.add(candidates[0]);}
  }
 }
 function perimeter(cells){
  const edges=new Map();
  for(const i of cells){const [x,y]=xy(i),pts=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(p=>p.map(n=>n*m));
   for(let k=0;k<4;k++){const a=pts[k],b=pts[(k+1)%4],key=a.join(',')+';'+b.join(','),rev=b.join(',')+';'+a.join(',');if(edges.has(rev))edges.delete(rev);else edges.set(key,[a,b]);}
  }
  return [...edges.values()];
 }
 const parcels=records.map(p=>{
  const cells=[...p.cells].sort((a,b)=>a-b),boundary=perimeter(cells);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!boundary.some(e=>same(e,p.gate.gateEdge)||same([...e].reverse(),p.gate.gateEdge)))throw Error('Parcel gate lost');
  return {id:p.id,seedCell:p.seedCell,requestedCells:p.target,achievedCells:cells.length,unmetCells:p.target-cells.length,cells,boundary,areaM2:cells.length*m*m,gateEdge:p.gate.gateEdge,attachment:p.gate.attachment,canonical:false,legalEdge:false};
 });
 return {schema:'development-rural-parcels-v1',policy:expand?'connected-expansion':'single-cell-control',frame:frontage.frame,parcels,canonical:false,legalEdge:false};
}
export function validateRuralParcels(model,plan){
 const expand=plan?.policy==='connected-expansion';
 if(!expand&&plan?.policy!=='single-cell-control')throw Error('Unknown parcel policy');
 if(JSON.stringify(deriveRuralParcels(model,{expand}))!==JSON.stringify(plan))throw Error('Parcel evidence mismatch');
 return true;
}
