export function outline(cells,width,meters){
 const edges=new Map(),key=p=>p.join(",");
 for(const c of cells){const x=c%width,y=Math.floor(c/width),v=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let i=0;i<4;i++){const a=v[i],b=v[(i+1)%4],k=key(a)+":"+key(b),rev=key(b)+":"+key(a);if(edges.has(rev))edges.delete(rev);else edges.set(k,[a,b]);}}
 const rings=[];
 while(edges.size){const [k,[a,b]]=edges.entries().next().value;edges.delete(k);const ring=[a,b];while(key(ring.at(-1))!==key(a)){const p=ring.at(-1),prev=ring.at(-2),dx=p[0]-prev[0],dy=p[1]-prev[1];const options=[...edges].filter(([,e])=>key(e[0])===key(p));if(!options.length)throw Error("Open outline");options.sort(([,e],[,g])=>{const rank=v=>{const ux=v[1][0]-p[0],uy=v[1][1]-p[1],cross=dx*uy-dy*ux;return cross>0?0:dx*ux+dy*uy>0?1:cross<0?2:3};return rank(e)-rank(g)});const [next,e]=options[0];edges.delete(next);ring.push(e[1]);}rings.push(ring.map(p=>p.map(n=>n*meters)));}
 return rings;
}
export function neighborhoods(sp,f,m,st){
 if([sp,f,m,st].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const {width,height,cellMeters}=sp.terrainSummary,blocked=new Set([...f.roadReserveCells,...f.infrastructureReserveCells,...f.accessReserveCells,...sp.masks.excluded,...sp.masks.reserved,...st.envelopes.flatMap(e=>e.cells),...m.plots.flatMap(p=>p.cells)]);
 const profiles=new Map(m.profiles.map(p=>[p.districtId,p])),areas=[];
 for(const sector of sp.sectors){const free=new Set(sector.cells.filter(c=>!blocked.has(c)));while(free.size){const root=Math.min(...free),cells=[root];free.delete(root);for(let i=0;i<cells.length;i++){const c=cells[i];for(const n of [c%width?c-1:-1,c%width<width-1?c+1:-1,c-width,c+width])if(n>=0&&n<width*height&&free.delete(n))cells.push(n);}cells.sort((a,b)=>a-b);const profile=profiles.get(sector.districtId);areas.push({id:"neighborhood:"+sector.id+":"+root,sectorId:sector.id,primaryPreference:profile?.primary??null,secondaryPreferences:profile?.secondary??[],cells,rings:outline(cells,width,cellMeters),areaM2:cells.length*cellMeters**2,status:"unallocated-land-use-envelope",legalEdge:false});}}
 return {kind:"development-neighborhood-outlines",canonical:false,legalEdge:false,seed:sp.seed,alignment:sp.alignment,areas,plots:m.plots.map(p=>({plotId:p.plotId,rings:outline(p.cells,width,cellMeters)}))};
}
