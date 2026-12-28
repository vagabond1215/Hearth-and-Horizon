export function reviewBoundaries(n,sp,f,st,m,ref){
 if([n,sp,f,st,m,ref].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const {width,height,cellMeters:k}=sp.terrainSummary;
 const layers=[["road-reserve",f.roadReserveCells],["infrastructure-reserve",f.infrastructureReserveCells],["access-reserve",f.accessReserveCells],["excluded-terrain",sp.masks.excluded],["reserved-land",sp.masks.reserved],["staging-reserve",st.envelopes.flatMap(e=>e.cells)],["property",m.plots.flatMap(p=>p.cells)]].map(([name,cells])=>[name,new Set(cells)]);
 const review=(id,rings)=>({id,edges:rings.flatMap((ring,ri)=>ring.slice(1).map((b,i)=>{
 const a=ring[i],dx=(b[0]-a[0])/k,dy=(b[1]-a[1])/k;
 if(Math.abs(dx)+Math.abs(dy)!==1)throw Error("Expected sample edge");
 const x=Math.floor((a[0]+b[0])/(2*k)+dy*.5),y=Math.floor((a[1]+b[1])/(2*k)-dx*.5);
 const outside=x<0||x>=width||y<0||y>=height,cell=outside?null:y*width+x;
 const sources=outside?["frame-edge"]:layers.filter(([,set])=>set.has(cell)).map(([name])=>name);
 return {ring:ri,edge:i,neighborCell:cell,sources:sources.length?sources:["unclassified-land"],precision:"sample-edge"};
 }))});
 const areas=n.areas.map(a=>({...review(a.id,a.rings),directionEdits:ref.areas.find(b=>b.id===a.id).edits.length}));
 return {kind:"development-boundary-provenance",canonical:false,legalEdge:false,seed:n.seed,alignment:n.alignment,areas,plots:n.plots.map(p=>review(p.plotId,p.rings)),featureStatus:{road:"reserve-and-direction-only",riverbank:"unresolved",shoreline:"unresolved",cliff:"unresolved"}};
}
