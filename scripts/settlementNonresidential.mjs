// Nonresidential metric envelopes, not operational businesses or legal lots.
export function generateNonresidentialDevelopment({layout,land,policies,maximumPlots=Infinity}){
 const t=layout.terrain,m=t.cellMeters,uses=['commercial','industrial','agricultural','civic'];
 if(layout.canonical!==false||land.canonical!==false||!Number.isFinite(m)||m<=0||!Number.isInteger(t.width)||!Number.isInteger(t.height)||t.width*t.height!==t.cells.length||!policies||Object.keys(policies).some(k=>!uses.includes(k)))throw Error('Invalid nonresidential inputs');
 for(const [k,p] of Object.entries(policies)){
  if(!Number.isInteger(p.plotsPerSide)||p.plotsPerSide<1||p.plotsPerSide>16||!Number.isFinite(p.coverage)||p.coverage<0||p.coverage>1||!Number.isFinite(p.setbackMeters)||p.setbackMeters<0||!Number.isInteger(p.floors)||p.floors<1||p.floors>20||typeof p.requireStreetFrontage!=='boolean')throw Error('Invalid nonresidential policy '+k);
 }
 const roads=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b])),reserved=new Set((layout.allReservedCells??layout.masks.reserved)),seen=new Set(),plots=[],unrealized=[];
 for(const a of land.assignments.filter(v=>uses.includes(v.use))){
  const c=t.cells[a.cell],p=policies[a.use];
  if(!c||seen.has(a.cell)||roads.has(a.cell)||reserved.has(a.cell)||!layout.districts.some(d=>d.id===a.districtId&&d.cells.includes(a.cell))||c.flood||c.slope>=22||c.suitability<=0||['sea','river','lake','wetland','cliff'].includes(c.kind))throw Error('Invalid nonresidential cell');
  seen.add(a.cell);
  if(!p){unrealized.push({cell:a.cell,use:a.use,reason:'policy-unresolved'});continue;}
  const n=p.plotsPerSide,side=m/n,b=Math.min(side*Math.sqrt(p.coverage),side-2*p.setbackMeters);
  if(p.coverage>0&&b<=0){unrealized.push({cell:a.cell,use:a.use,reason:'setback-infeasible'});continue;}
  if(plots.length+n*n>maximumPlots)throw Error('Plot limit exceeded. Reduce footprint or plots per side');
  const neighbors={north:c.y>0?a.cell-t.width:-1,south:c.y<t.height-1?a.cell+t.width:-1,west:c.x>0?a.cell-1:-1,east:c.x<t.width-1?a.cell+1:-1};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const frontage=Object.entries(neighbors).filter(([d,i])=>roads.has(i)&&({north:y===0,south:y===n-1,west:x===0,east:x===n-1})[d]).map(([direction,roadCell])=>({direction,roadCell}));
   const plot={x:c.x*m+x*side,y:c.y*m+y*side,width:side,height:side};
   const reason=p.requireStreetFrontage&&!frontage.length?'frontage-unresolved':null;
   const building=!reason&&p.coverage>0?{x:plot.x+(side-b)/2,y:plot.y+(side-b)/2,width:b,height:b,floors:p.floors}:null;
   plots.push({id:'nonres-'+a.cell+'-'+y+'-'+x,cell:a.cell,districtId:a.districtId,use:a.use,plot,building,frontage,status:reason??(building?'building-envelope-candidate':'open-land-candidate'),legalEdge:false});
   if(reason)unrealized.push({cell:a.cell,use:a.use,plotId:plots.at(-1).id,reason});
  }
 }
 const metrics=Object.fromEntries(uses.map(k=>{const v=plots.filter(p=>p.use===k);return [k,{plotCount:v.length,buildingCount:v.filter(p=>p.building).length,plotAreaM2:v.reduce((s,p)=>s+p.plot.width*p.plot.height,0),floorAreaM2:v.reduce((s,p)=>s+(p.building?p.building.width*p.building.height*p.building.floors:0),0)}];}));
 return {revision:1,canonical:false,legalEdge:false,coordinateSpace:'frame-local-meters',plots,unrealized,metrics};
}
