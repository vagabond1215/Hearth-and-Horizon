// Development-only raster staging envelopes; not construction geometry.
export function stagingEnvelopes(spatial, frontage) {
 const {width,height,cellMeters}=spatial.terrainSummary;
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||!Number.isFinite(cellMeters)||cellMeters<=0) throw Error('Invalid frame');
 if(spatial.canonical!==false||frontage.canonical!==false||spatial.seed!==frontage.seed||spatial.alignment!==frontage.alignment) throw Error('Mismatched candidate sources');
 const valid=c=>Number.isInteger(c)&&c>=0&&c<width*height;
 const blocked=new Set([...frontage.roadReserveCells,...frontage.infrastructureReserveCells,...frontage.accessReserveCells,...frontage.parcels.map(p=>p.cell)]);
 const neighbors=c=>[...(c%width?[c-1]:[]),...(c%width<width-1?[c+1]:[]),c-width,c+width].filter(valid);
 const envelopes=[];
 for(const sector of spatial.sectors.filter(s=>s.districtId==='brasshaven-iron-quay').sort((a,b)=>a.root-b.root)){
  if(!sector.cells.every(valid)||!sector.routeCells.every(valid)) throw Error('Invalid sector cell');
  const free=new Set(sector.cells.filter(c=>!blocked.has(c))),road=new Set(sector.routeCells);
  while(free.size){
   const seed=Math.min(...free),cells=[seed];free.delete(seed);
   for(let i=0;i<cells.length;i++)for(const n of neighbors(cells[i]))if(free.delete(n))cells.push(n);
   cells.sort((a,b)=>a-b);
   const frontageCells=cells.filter(c=>neighbors(c).some(n=>road.has(n)));
   envelopes.push({id:'staging-'+sector.root+'-'+seed,root:sector.root,seed,cells,frontageCells,areaM2:cells.length*cellMeters**2,legalEdge:false,status:'unscreened-envelope'});
  }
 }
 return {kind:'development-iron-quay-staging',canonical:false,legalEdge:false,seed:spatial.seed,alignment:spatial.alignment,sourceCommits:spatial.sourceCommits,frame:{width,height,cellMeters},envelopes,alternatives:[{id:'shared',seeds:[1315,1309]},{id:'split',seeds:[1315,1309,2077,2083]},{id:'north',seeds:[68]}].map(a=>({id:a.id,envelopeIds:envelopes.filter(e=>a.seeds.includes(e.seed)).map(e=>e.id),status:'requires-engineering-screening'}))};
}
export function stagingSvg(model){
 const {width,height}=model.frame;
 const cells=model.envelopes.flatMap(e=>e.cells);
 if(!cells.length)throw Error('No staging envelopes');
 const x=c=>c%width,y=c=>Math.floor(c/width);
 const minX=Math.min(...cells.map(x)),minY=Math.min(...cells.map(y)),maxX=Math.max(...cells.map(x)),maxY=Math.max(...cells.map(y));
 const rects=model.envelopes.flatMap(e=>e.cells.map(c=>'<rect x="'+(x(c)-minX)+'" y="'+(y(c)-minY)+'" width="1" height="1" fill="'+(e.frontageCells.includes(c)?'#a88746':'#8da58b')+'" stroke="#f5f0e6" stroke-width=".06"/>')).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -3 '+(maxX-minX+3)+' '+(maxY-minY+6)+'"><rect x="-1" y="-3" width="'+(maxX-minX+3)+'" height="'+(maxY-minY+6)+'" fill="#f5f0e6"/><text x="0" y="-1.5" font-size=".8">Iron Quay: unreserved envelopes</text>'+rects+'<text x="0" y="'+(maxY-minY+2)+'" font-size=".65">Not buildable land; engineering pending</text></svg>';
}
