export function localConnections(sp,f,e){
 if([sp,f,e].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const {width:w,height:h,cellMeters:k}=sp.terrainSummary;
 const road=new Set(f.roadReserveCells),blocked=new Set([...sp.masks.excluded,...sp.masks.reserved,...f.infrastructureReserveCells,...f.accessReserveCells,...f.parcels.map(p=>p.cell),...sp.districts.flatMap(d=>d.cells)]);
 const dry=new Set(sp.masks.unassignedDry),all=new Set(e.candidates.flatMap(a=>a.groups.flatMap(g=>g.cells)));
 const neighbors=c=>[c%w?c-1:-1,c%w<w-1?c+1:-1,c-w,c+w].filter(n=>n>=0&&n<w*h);
 const groups=e.candidates.find(a=>a.id==="compact").groups.filter(g=>[2622,3502].includes(g.root));
 return {kind:"development-local-connection-screen",canonical:false,legalEdge:false,seed:sp.seed,alignment:sp.alignment,groups:groups.map(g=>{
 const own=new Set(g.cells),prev=new Map(g.cells.map(c=>[c,null])),queue=[...g.cells];let end=null;
 for(let i=0;i<queue.length&&end===null;i++){const c=queue[i];for(const n of neighbors(c)){if(prev.has(n)||blocked.has(n)&&!road.has(n))continue;if(road.has(n)){prev.set(n,c);end=n;break;}if(!dry.has(n)||all.has(n)&&!own.has(n))continue;prev.set(n,c);queue.push(n);}}
 const path=[];for(let c=end;c!==null;c=prev.get(c))path.push(c);path.reverse();
 return {root:g.root,path,lengthMeters:path.length? (path.length-1)*k:null,status:path.length?"sample-corridor-candidate":"unresolved",legalEdge:false};
 })};
}
