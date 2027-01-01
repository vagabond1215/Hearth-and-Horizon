// Cell-contained metric parcel candidates, not legal lots or occupied buildings.
export function generateResidentialParcels({layout,land,policy}){
 const t=layout.terrain,m=t.cellMeters;
 const {minimumPlotMeters,maximumCoverage,minimumSetbackMeters,maximumFloors,floorAreaPerPerson}=policy;
 if(layout.canonical!==false||land.canonical!==false||!Number.isFinite(m)||m<=0||!Number.isFinite(minimumPlotMeters)||minimumPlotMeters<=0||!Number.isFinite(maximumCoverage)||maximumCoverage<=0||maximumCoverage>1||!Number.isFinite(minimumSetbackMeters)||minimumSetbackMeters<0||!Number.isInteger(maximumFloors)||maximumFloors<1||maximumFloors>20||!Number.isFinite(floorAreaPerPerson)||floorAreaPerPerson<=0)throw Error('Invalid parcel policy');
 const parcels=[],unrealizedCells=[],seen=new Set();let targetOccupancy=0,estimatedOccupancy=0;
 const reserved=new Set([...layout.masks.reserved,...layout.roadEdges.flatMap(e=>[e.a,e.b])]);
 for(const a of land.assignments.filter(v=>v.use==='residential')){
  const c=t.cells[a.cell];
  if(!c||seen.has(a.cell)||reserved.has(a.cell)||!layout.districts.some(d=>d.id===a.districtId&&d.cells.includes(a.cell))||!Number.isFinite(a.density)||a.density<0||c.flood||c.slope>=22||c.suitability<=0||['sea','river','wetland','cliff'].includes(c.kind))throw Error('Invalid residential cell');
  seen.add(a.cell);
  const target=a.density*m*m/1e6;targetOccupancy+=target;
  if(target===0)continue;
  const maxN=Math.min(32,Math.floor(m/minimumPlotMeters));
  if(maxN<1){unrealizedCells.push(a.cell);continue;}
  const n=Math.min(maxN,Math.max(1,Math.ceil(Math.sqrt(target/4))));
  const side=m/n,buildingSide=Math.min(side*Math.sqrt(maximumCoverage),side-2*minimumSetbackMeters);
  if(buildingSide<=0){unrealizedCells.push(a.cell);continue;}
  const floors=Math.min(maximumFloors,Math.max(1,Math.ceil(target*floorAreaPerPerson/(n*n*buildingSide**2))));
  const occupancy=Math.min(target,n*n*buildingSide**2*floors/floorAreaPerPerson);
  estimatedOccupancy+=occupancy;
  if(occupancy+1e-9<target)unrealizedCells.push(a.cell);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const px=c.x*m+x*side,py=c.y*m+y*side,offset=(side-buildingSide)/2;
   parcels.push({id:'parcel-'+a.cell+'-'+y+'-'+x,cell:a.cell,districtId:a.districtId,plot:{x:px,y:py,width:side,height:side},building:{x:px+offset,y:py+offset,width:buildingSide,height:buildingSide,floors},estimatedOccupancy:occupancy/(n*n),legalEdge:false});
  }
 }
 return {revision:1,canonical:false,legalEdge:false,coordinateSpace:'frame-local-meters',parcels,targetOccupancy,estimatedOccupancy:Math.floor(estimatedOccupancy+1e-9),unrealizedCells};
}
