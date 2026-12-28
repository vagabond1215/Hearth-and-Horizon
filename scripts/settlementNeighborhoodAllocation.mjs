export function allocateNeighborhoods(n,sp,f,m){
 if([n,sp,f,m].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const {width,cellMeters}=sp.terrainSummary,xy=c=>[c%width,Math.floor(c/width)],distance=(a,b)=>{const [x,y]=xy(a),[u,v]=xy(b);return Math.abs(x-u)+Math.abs(y-v)},nearest=(a,b)=>b.length?Math.min(...a.flatMap(c=>b.map(d=>distance(c,d)))):null;
 const heavy=m.plots.filter(p=>p.primary==="industrial").flatMap(p=>p.cells),sectors=new Map(sp.sectors.map(p=>[p.id,p]));
 const areas=n.areas.map(a=>{
 const sector=sectors.get(a.sectorId);if(!sector)throw Error("Unknown sector");
 const road=nearest(a.cells,sector.routeCells),industry=nearest(a.cells,heavy),size=a.cells.length,allowed=[a.primaryPreference,...a.secondaryPreferences];
 let primary=null,reason="reserve-small-or-disconnected";
 if(size>=4&&road!==null&&road<=3){
 if(allowed.includes("residential")&&industry!==null&&industry>=5&&road>=2&&size>=8){primary="residential";reason="away-from-known-industrial-plot";}
 else if(allowed.includes("commercial")&&road<=2){primary="commercial";reason="near-road";}
 else if(allowed.includes("industrial")&&industry!==null&&industry<=3&&size>=12){primary="industrial";reason="near-known-industrial-plot";}
 else if(allowed.includes("artisan")){primary="artisan";reason="compatible-district-use";}
 }
 return {id:a.id,sectorId:a.sectorId,primary,secondary:primary==="commercial"&&allowed.includes("artisan")?["artisan"]:[],reason,roadDistanceMeters:road===null?null:road*cellMeters,knownIndustrialDistanceMeters:industry===null?null:industry*cellMeters,areaM2:a.areaM2,status:primary?"proposed-use":"unallocated",legalEdge:false};
 });
 return {kind:"development-neighborhood-allocation",canonical:false,legalEdge:false,seed:n.seed,alignment:n.alignment,areas};
}
