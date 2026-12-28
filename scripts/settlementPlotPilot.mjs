export function planPlots(sp,f,st){
 if([sp,f,st].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const {width,height,cellMeters}=sp.terrainSummary;
 const blocked=new Set([...f.roadReserveCells,...f.infrastructureReserveCells,...f.accessReserveCells,...sp.masks.excluded,...sp.masks.reserved,...st.envelopes.flatMap(e=>e.cells),...f.parcels.map(p=>p.cell)]);
 const groups=new Map(f.groups.map(g=>[g.id,g])),sectors=new Map(sp.sectors.map(g=>[g.id,g]));
 const neighbors=c=>[c%width>0?c-1:-1,c%width<width-1?c+1:-1,c-width,c+width].filter(v=>v>=0&&v<width*height);
 const plots=f.parcels.map(p=>{
 const g=groups.get(p.groupId),sector=sectors.get(p.sectorId);
 if(!sector)throw Error("Missing sector");
 const use=p.kind==="address-frontage"?(g?.facilityIds.length||g?.guildNames.length?"workshop-commercial":g?.shopNames.length?"commercial":"service-unresolved"):p.kind==="unassigned-building-shell"?"building-use-unassigned":p.kind==="unassigned-yard"?"open-yard":p.kind;
 const target={"workshop-commercial":4,commercial:3,"market-open-space":4,"industrial-yard":6,"open-yard":2,"building-use-unassigned":2}[use]??1;
 const cells=[p.cell],allowed=new Set(sector.cells);
 while(cells.length<target){
 const next=[...new Set(cells.flatMap(neighbors))].filter(c=>allowed.has(c)&&!blocked.has(c)).sort((a,b)=>a-b)[0];
 if(next===undefined)break;cells.push(next);blocked.add(next);
 }
 return {id:p.id,sectorId:p.sectorId,use,cells,areaEnvelopeM2:cells.length*cellMeters**2,targetCells:target,status:cells.length===target?"candidate":"space-limited",occupancy:"unassigned",legalEdge:false};
 });
 return {kind:"development-differentiated-plots",canonical:false,legalEdge:false,seed:sp.seed,alignment:sp.alignment,frame:sp.terrainSummary,plots};
}
