import {generateProfilePilot} from './geographyProfilePilot.mjs';
export function expansionCandidates(sp,f,m,t){
 const {width:w,height:h,cellMeters:k}=sp.terrainSummary;
 if([sp,f,m].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment)||t.seed!==sp.seed||t.alignment!==sp.alignment||t.profileId!=="inland-valley"||t.width!==w||t.height!==h||t.cellMeters!==k)throw Error("Mismatched inputs");
 const core=sp.districts.find(d=>d.id==="brasshaven-market-ring").cells,industry=sp.districts.find(d=>d.id==="brasshaven-delvers-ward").cells,roads=f.roadReserveCells;
 const blocked=new Set([...sp.districts.flatMap(d=>d.cells),...sp.masks.excluded,...sp.masks.reserved,...roads,...f.infrastructureReserveCells,...f.accessReserveCells,...m.plots.flatMap(p=>p.cells)]);
 const distance=(c,d)=>Math.abs(c%w-d%w)+Math.abs(Math.floor(c/w)-Math.floor(d/w)),near=(c,arr)=>Math.min(...arr.map(d=>distance(c,d)));
 const eligible=sp.masks.unassignedDry.filter(c=>{const q=t.cells[c];return !blocked.has(c)&&q.suitability>=55&&!q.flood&&!["river","sea","wetland","cliff"].includes(q.kind)&&near(c,industry)>=5&&near(c,roads)<=12});
 const candidates=[];
 for(const [id,min,max] of [["compact",1,5],["separate",6,12]]){
 const free=new Set(eligible.filter(c=>{const d=near(c,core);return d>=min&&d<=max})),groups=[];
 while(free.size){const root=Math.min(...free),cells=[root];free.delete(root);for(let i=0;i<cells.length;i++){const c=cells[i];for(const n of [c%w?c-1:-1,c%w<w-1?c+1:-1,c-w,c+w])if(n>=0&&n<w*h&&free.delete(n))cells.push(n);}if(cells.length>=20){cells.sort((a,b)=>a-b);groups.push({root,cells,areaM2:cells.length*k*k,roadProximityMeters:Math.min(...cells.map(c=>near(c,roads)))*k,meanSuitability:Math.round(cells.reduce((v,c)=>v+t.cells[c].suitability,0)/cells.length),legalEdge:false});}}
 groups.sort((a,b)=>b.areaM2-a.areaM2||a.root-b.root);candidates.push({id,groups,status:"unselected",intendedUses:["residential","civic","public-space"]});
 }
 return {kind:"development-expansion-candidates",canonical:false,legalEdge:false,seed:sp.seed,alignment:sp.alignment,assumptions:{minimumSuitability:55,industrialSeparationMeters:50,maximumRoadProximityMeters:120,minimumCells:20,distance:"Manhattan sample distance, not access"},candidates};
}
export function screenExpansion(sp,f,m){return expansionCandidates(sp,f,m,generateProfilePilot(sp.seed,'inland-valley',sp.alignment));}
