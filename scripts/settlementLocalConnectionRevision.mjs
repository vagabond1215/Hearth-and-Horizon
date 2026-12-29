export function screen(sp,f,e,n,st){
 if([sp,f,e,n,st].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const {width:w,height:h,cellMeters:k}=sp.terrainSummary;
 const road=new Set(f.roadReserveCells),blocked=new Set([...sp.masks.excluded,...sp.masks.reserved,...f.infrastructureReserveCells,...f.accessReserveCells,...f.parcels.map(p=>p.cell),...st.envelopes.flatMap(a=>a.cells)]);
 const allowed=new Set([...sp.masks.unassignedDry,...n.areas.flatMap(a=>a.cells)]),all=new Set(e.candidates.flatMap(a=>a.groups.flatMap(g=>g.cells)));
 const neighbors=c=>[c%w?c-1:-1,c%w<w-1?c+1:-1,c-w,c+w].filter(n=>n>=0&&n<w*h);
 return {kind:"development-local-connection-revision",canonical:false,legalEdge:false,seed:sp.seed,alignment:sp.alignment,groups:e.candidates.find(a=>a.id==="compact").groups.filter(g=>[2622,3502].includes(g.root)).map(g=>{
 const own=new Set(g.cells),prev=new Map(g.cells.filter(c=>!blocked.has(c)).map(c=>[c,null])),queue=[...prev.keys()];let end=null;
 for(let i=0;i<queue.length&&end===null;i++)for(const c of neighbors(queue[i])){if(prev.has(c)||blocked.has(c))continue;if(road.has(c)){prev.set(c,queue[i]);end=c;break;}if(!allowed.has(c)||all.has(c)&&!own.has(c))continue;prev.set(c,queue[i]);queue.push(c);}
 const path=[];for(let c=end;c!==null;c=prev.get(c))path.push(c);path.reverse();
 return {root:g.root,path,lengthMeters:path.length?(path.length-1)*k:null,status:path.length?"reserve-endpoint-candidate":"unresolved",legalEdge:false};
 })};
}
