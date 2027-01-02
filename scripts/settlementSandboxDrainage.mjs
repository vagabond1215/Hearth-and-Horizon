// Candidate drainage on sampled terrain. Strict descent avoids cycles; sinks remain unresolved.
export function analyzeSandboxDrainage(terrain){
 const {width,height,cellMeters,cells}=terrain;
 if(!Number.isInteger(width)||width<1||!Number.isInteger(height)||height<1||!Number.isFinite(cellMeters)||cellMeters<=0||cells?.length!==width*height||cells.some(c=>!Number.isFinite(c.elevation)))throw Error('Invalid drainage terrain');
 const water=c=>['sea','lake','river'].includes(c.kind);
 const downstream=Array(cells.length).fill(null),accumulation=cells.map(c=>water(c)?0:1);
 const terminals=Array(cells.length).fill(null);
 for(let i=0;i<cells.length;i++){
  const c=cells[i],x=i%width,y=Math.floor(i/width);
  if(water(c)){terminals[i]='water';continue;}
  let best=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;
   const a=x+dx,b=y+dy;if(a<0||b<0||a>=width||b>=height)continue;
   const j=b*width+a,grade=(c.elevation-cells[j].elevation)/(cellMeters*Math.hypot(dx,dy));
   if(grade>best){best=grade;downstream[i]=j;}
  }
  if(downstream[i]===null)terminals[i]=x===0||y===0||x===width-1||y===height-1?'boundary-unresolved':'interior-sink';
 }
 const order=cells.map((_,i)=>i).sort((a,b)=>cells[b].elevation-cells[a].elevation||a-b);
 for(const i of order){const j=downstream[i];if(j!==null)accumulation[j]+=accumulation[i];}
 const outlet=Array(cells.length).fill(null);
 for(const i of [...order].reverse())outlet[i]=downstream[i]===null?i:outlet[downstream[i]];
 return {revision:1,canonical:false,legalEdge:false,downstream,accumulation,catchmentAreaM2:accumulation.map(n=>n*cellMeters**2),outlet,terminals,diagnostics:{interiorSinks:terminals.filter(v=>v==='interior-sink').length,boundaryTerminals:terminals.filter(v=>v==='boundary-unresolved').length,waterTerminals:terminals.filter(v=>v==='water').length,runoffModel:'uniform-cell-contribution',floodModel:'unresolved'}};
}

 // Only connected downhill channels reaching existing water or a frame boundary.
export function screenSandboxRivers(terrain,drainage,{minimumCatchmentCells,minimumCatchmentAreaM2}={}){
 if(minimumCatchmentCells!==undefined&&minimumCatchmentAreaM2!==undefined)throw Error('Ambiguous river catchment threshold');
 if(minimumCatchmentAreaM2!==undefined&&(!Number.isFinite(minimumCatchmentAreaM2)||minimumCatchmentAreaM2<=0))throw Error('Invalid metric catchment threshold');
 minimumCatchmentCells=minimumCatchmentAreaM2===undefined?(minimumCatchmentCells??16):Math.max(2,Math.ceil(minimumCatchmentAreaM2/terrain.cellMeters**2));
 if(!Number.isInteger(minimumCatchmentCells)||minimumCatchmentCells<2)throw Error('Invalid river catchment threshold');
 const {cells}=terrain,{downstream,accumulation,outlet,terminals}=drainage;
 const channels=[];
 for(let i=0;i<cells.length;i++){
  if(downstream[i]===null||accumulation[i]<minimumCatchmentCells||!['water','boundary-unresolved'].includes(terminals[outlet[i]]))continue;
  channels.push(i);
 }
 return {canonical:false,legalEdge:false,cells:channels,minimumCatchmentCells,minimumCatchmentAreaM2:minimumCatchmentCells*terrain.cellMeters**2,requestedCatchmentAreaM2:minimumCatchmentAreaM2??null,status:channels.length?'connected-channel-candidates':'no-feasible-channel',boundaryContinuity:'unresolved',discharge:'unresolved'};
}
