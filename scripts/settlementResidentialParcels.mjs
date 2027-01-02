// Cell-contained metric parcel candidates, not legal lots or occupied buildings.
export function generateResidentialParcels({layout,land,policy,maximumPlots=Infinity}){
 const t=layout.terrain,m=t.cellMeters;
 const {minimumPlotMeters,maximumCoverage,minimumSetbackMeters,maximumFloors,floorAreaPerPerson}=policy;
 if(layout.canonical!==false||land.canonical!==false||!Number.isFinite(m)||m<=0||!Number.isFinite(minimumPlotMeters)||minimumPlotMeters<=0||!Number.isFinite(maximumCoverage)||maximumCoverage<=0||maximumCoverage>1||!Number.isFinite(minimumSetbackMeters)||minimumSetbackMeters<0||!Number.isInteger(maximumFloors)||maximumFloors<1||maximumFloors>20||!Number.isFinite(floorAreaPerPerson)||floorAreaPerPerson<=0)throw Error('Invalid parcel policy');
 const parcels=[],unrealizedCells=[],seen=new Set();let targetOccupancy=0,estimatedOccupancy=0;
 const roadCells=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b]));
 const reserved=new Set([...(layout.allReservedCells??layout.masks.reserved),...roadCells]);
 const frontageRequired=policy.requireStreetFrontage??false;
 if(typeof frontageRequired!=='boolean'||(frontageRequired&&(!Number.isInteger(t.width)||!Number.isInteger(t.height)||t.width*t.height!==t.cells.length)))throw Error('Invalid frontage policy');
 const laneWidth=policy.internalLaneWidthMeters??0;
 if(!Number.isFinite(laneWidth)||laneWidth<0||laneWidth>=m||(laneWidth>0&&(!Number.isInteger(t.width)||!Number.isInteger(t.height)||t.width*t.height!==t.cells.length)))throw Error('Invalid internal lane policy');
 const lanes=[];let frontageOccupancy=0;
 for(const a of land.assignments.filter(v=>v.use==='residential')){
  const c=t.cells[a.cell];
  if(!c||seen.has(a.cell)||reserved.has(a.cell)||!layout.districts.some(d=>d.id===a.districtId&&d.cells.includes(a.cell))||!Number.isFinite(a.density)||a.density<0||c.flood||c.slope>=22||c.suitability<=0||['sea','river','lake','wetland','cliff'].includes(c.kind))throw Error('Invalid residential cell');
  seen.add(a.cell);
  const target=a.density*m*m/1e6;targetOccupancy+=target;
  if(target===0)continue;
  const neighbors=Number.isInteger(t.width)?{north:c.y>0?a.cell-t.width:-1,south:c.y<t.height-1?a.cell+t.width:-1,west:c.x>0?a.cell-1:-1,east:c.x<t.width-1?a.cell+1:-1}:{};
  const entry=Object.entries(neighbors).find(([,i])=>roadCells.has(i));
  // A single straight lane splits a cell into two banks of frontage plots.
  if(laneWidth>0&&entry&&target>4){
   const [direction,roadCell]=entry,vertical=direction==='north'||direction==='south',bank=(m-laneWidth)/2;
   const count=Math.min(32,Math.floor(m/minimumPlotMeters),Math.max(1,Math.ceil(target/8)));
   if(bank>=minimumPlotMeters&&count>=1){
    const length=m/count,bw=Math.min(bank*Math.sqrt(maximumCoverage),bank-2*minimumSetbackMeters),bl=Math.min(length*Math.sqrt(maximumCoverage),length-2*minimumSetbackMeters);
    if(bw>0&&bl>0){
     if(parcels.length+2*count>maximumPlots)throw Error('Plot limit exceeded. Reduce footprint or increase minimum plot size');
     const ox=c.x*m,oy=c.y*m,id='lane-'+a.cell;
     lanes.push({id,cell:a.cell,roadCell,direction,geometry:vertical?{x:ox+bank,y:oy,width:laneWidth,height:m}:{x:ox,y:oy+bank,width:m,height:laneWidth},legalEdge:false});
     const floors=Math.min(maximumFloors,Math.max(1,Math.ceil(target*floorAreaPerPerson/(2*count*bw*bl))));
     const occupancy=Math.min(target,2*count*bw*bl*floors/floorAreaPerPerson);
     for(let b=0;b<2;b++)for(let j=0;j<count;j++){
      const cross=b*(bank+laneWidth),along=j*length;
      const plot=vertical?{x:ox+cross,y:oy+along,width:bank,height:length}:{x:ox+along,y:oy+cross,width:length,height:bank};
      const width=vertical?bw:bl,height=vertical?bl:bw;
      parcels.push({id:'parcel-'+a.cell+'-'+b+'-'+j,cell:a.cell,districtId:a.districtId,plot,building:{x:plot.x+(plot.width-width)/2,y:plot.y+(plot.height-height)/2,width,height,floors},frontage:[{direction:vertical?(b?'west':'east'):(b?'north':'south'),laneId:id}],accessStatus:'internal-lane-adjacent-candidate',estimatedOccupancy:occupancy/(2*count),legalEdge:false});
     }
     estimatedOccupancy+=occupancy;frontageOccupancy+=occupancy;if(occupancy+1e-9<target)unrealizedCells.push(a.cell);continue;
    }
   }
  }
  const maxN=Math.min(32,Math.floor(m/minimumPlotMeters));
  if(maxN<1){unrealizedCells.push(a.cell);continue;}
  const n=Math.min(maxN,Math.max(1,Math.ceil(Math.sqrt(target/4))));
  const side=m/n,buildingSide=Math.min(side*Math.sqrt(maximumCoverage),side-2*minimumSetbackMeters);
  if(buildingSide<=0){unrealizedCells.push(a.cell);continue;}
  if(parcels.length+n*n>maximumPlots)throw Error('Plot limit exceeded. Reduce footprint or increase minimum plot size');
  const floors=Math.min(maximumFloors,Math.max(1,Math.ceil(target*floorAreaPerPerson/(n*n*buildingSide**2))));
  const occupancy=Math.min(target,n*n*buildingSide**2*floors/floorAreaPerPerson);
  let realized=0;

  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const px=c.x*m+x*side,py=c.y*m+y*side,offset=(side-buildingSide)/2;
   const frontage=Object.entries(neighbors).filter(([direction,i])=>roadCells.has(i)&&({north:y===0,south:y===n-1,west:x===0,east:x===n-1})[direction]).map(([direction,roadCell])=>({direction,roadCell}));
   const potential=occupancy/(n*n);
   const occupied=frontageRequired&&!frontage.length?0:potential;
   realized+=occupied;if(frontage.length)frontageOccupancy+=potential;
   parcels.push({frontage,accessStatus:frontage.length?'street-adjacent-candidate':'access-unresolved',id:'parcel-'+a.cell+'-'+y+'-'+x,cell:a.cell,districtId:a.districtId,plot:{x:px,y:py,width:side,height:side},building:{x:px+offset,y:py+offset,width:buildingSide,height:buildingSide,floors},estimatedOccupancy:occupied,legalEdge:false});
  }
  estimatedOccupancy+=realized;if(realized+1e-9<target)unrealizedCells.push(a.cell);
 }
 return {revision:1,canonical:false,legalEdge:false,coordinateSpace:'frame-local-meters',parcels,lanes,targetOccupancy,frontageOccupancy:Math.floor(frontageOccupancy+1e-9),estimatedOccupancy:Math.floor(estimatedOccupancy+1e-9),unrealizedCells};
}
