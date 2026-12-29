export function blocks(e,c,sp){
 if([e,c,sp].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched inputs");
 const {width:w,cellMeters:k}=sp.terrainSummary;
 const nb=i=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w].filter(j=>j>=0);
 return {kind:"development-expansion-blocks",canonical:false,legalEdge:false,seed:e.seed,alignment:e.alignment,groups:c.groups.map(g=>{
 const source=e.candidates.find(a=>a.id==="compact").groups.find(a=>a.root===g.root),own=new Set(source.cells),entry=g.path[0];if(!own.has(entry))throw Error("Missing entry");
 const distance=new Map([[entry,0]]),queue=[entry];for(let i=0;i<queue.length;i++)for(const j of nb(queue[i]))if(own.has(j)&&!distance.has(j)){distance.set(j,distance.get(queue[i])+1);queue.push(j);}
 if(queue.length!==own.size)throw Error("Disconnected envelope");
 const far=queue.reduce((a,b)=>distance.get(b)>distance.get(a)?b:a,entry),street=[far];while(street.at(-1)!==entry){const p=street.at(-1);street.push(nb(p).find(j=>distance.get(j)===distance.get(p)-1));}street.reverse();
 const free=new Set(source.cells.filter(i=>!street.includes(i))),parts=[];
 while(free.size){const root=Math.min(...free),cells=[root];free.delete(root);for(let i=0;i<cells.length;i++)for(const j of nb(cells[i]))if(free.delete(j))cells.push(j);cells.sort((a,b)=>a-b);parts.push({root,cells,areaM2:cells.length*k*k,frontageCells:cells.filter(i=>nb(i).some(j=>street.includes(j)))});}
 parts.sort((a,b)=>b.cells.length-a.cells.length||a.root-b.root);
 return {root:g.root,streetCells:street,streetReserveM2:street.length*k*k,blocks:parts.map((p,i)=>({...p,use:!p.frontageCells.length?"unallocated":p.cells.length<4?"public-space":i===1?"civic-mixed-use":"residential-mixed-use",legalEdge:false})),status:"layout-candidate-access-unresolved",legalEdge:false};
 })};
}
