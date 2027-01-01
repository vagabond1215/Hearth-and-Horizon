// Candidate-only infrastructure reservations, independent of settlement identity.
import {raster,projectSettlementSpatial} from './settlementSpatialProjection.mjs';
export function collectInfrastructureReservations(m){
 const t=m.terrain,reserved=new Set();
 const add=i=>{if(!Number.isInteger(i)||i<0||i>=t.cells.length)throw Error('Invalid infrastructure cell');reserved.add(i);};
 const road=r=>{if(r?.status==='development-candidate'&&r.points?.length)raster(t,r.points).forEach(add);};
 const segment=(a,b)=>{
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=t.cells.length||b>=t.cells.length)throw Error('Invalid infrastructure endpoint');
  const x=a%t.width,y=Math.floor(a/t.width),u=b%t.width,v=Math.floor(b/t.width);
  if(x!==u&&y!==v)throw Error('Unsupported non-cardinal infrastructure segment');
  const n=Math.max(Math.abs(u-x),Math.abs(v-y));
  for(let k=0;k<=n;k++)add((y+k*Math.sign(v-y))*t.width+x+k*Math.sign(u-x));
 };
 for(const r of m.regionalApproaches){
  const a=r.approach,c=a.crossing;
  if(c&&a.status==='explicit-construction-candidate'){
   road(c.northApproach);road(c.southApproach);
   segment(c.northRamp.groundCell,c.northCell);segment(c.southCell,c.southRamp.groundCell);
   c.spanCells.forEach(add);
  }else road(a.direct);
 }
 for(const w of m.waterfronts){
  road(w.approach);
  if(w.approach?.status==='development-candidate'&&Number.isInteger(w.bankCell)&&Number.isInteger(w.waterCell))segment(w.bankCell,w.waterCell);
 }
 return [...reserved].sort((a,b)=>a-b);
}
export function projectGeneratedSettlement({approach,canonical,services,config}){
 if(approach.kind!=='development-settlement-approach-candidate'||approach.canonical!==false)throw Error('Expected development approach candidate');
 const reservedCells=[...new Set([...(config.reservedCells??[]),...collectInfrastructureReservations(approach)])];
 // Sharing is an explicit caller decision; never authorize overlaps automatically.
 const summary={routes:approach.routes,waterfront:null,southApproach:null};
 const layout=projectSettlementSpatial({approach,canonical,services,seed:approach.seed,context:approach.spatialContext,summary,config:{...config,reservedCells}});
 return {...layout,allReservedCells:[...reservedCells].sort((a,b)=>a-b),regionalApproaches:approach.regionalApproaches,waterfronts:approach.waterfronts};
}
