// Development-only comparison and same-frame SVG; never writes reference assets.
export function summarizeIntegratedCandidate(m){
 const s=m.reference.spatial,t=s.terrain;
 const reserved=new Set(m.allReservedCells),developed=[...m.residential.parcels,...m.nonresidential.plots];
 const edges=[...s.roadEdges,...m.expansion.edges];
 const roadCells=new Set(edges.flatMap(e=>[e.a,e.b]));
 const graph=new Map([...roadCells].map(i=>[i,[]]));
 for(const {a,b} of edges){graph.get(a).push(b);graph.get(b).push(a);}
 const componentBy=new Map(),components=[];
 for(const i of roadCells){if(componentBy.has(i))continue;const q=[i],id=components.length;componentBy.set(i,id);for(let k=0;k<q.length;k++)for(const j of graph.get(q[k]))if(!componentBy.has(j)){componentBy.set(j,id);q.push(j);}components.push(q.length);}
 const lanes=new Map(m.residential.lanes.map(l=>[l.id,l]));
 const attachment=p=>[...new Set(p.frontage.map(f=>componentBy.get(f.roadCell??lanes.get(f.laneId)?.roadCell)).filter(Number.isInteger))];
 const frontage=p=>attachment(p).length>0;
 const largest=components.indexOf(Math.max(...components));
 const connectivity={roadCells:roadCells.size,componentSizes:components,largestComponentPlots:developed.filter(p=>attachment(p).includes(largest)).length,unattachedPlots:developed.filter(p=>!frontage(p)).length,scope:'raster-road-graph-only; no legal movement or engineered crossing validation'};
 return {revision:1,canonical:false,legalEdge:false,seed:m.seed,frame:{width:t.width,height:t.height,cellMeters:t.cellMeters},assumptions:m.assumptions,reference:{districts:s.districts.length,sectors:s.sectors.length,roadEdges:s.roadEdges.length,addresses:s.grid.length,pois:s.pois.length,connections:s.connections.length,parcels:m.reference.parcels.length},connectivity,expansion:m.expansion,protectedCells:reserved.size,protectedOverlap:developed.filter(p=>reserved.has(p.cell)).length,land:{quota:m.land.quota,realized:m.land.realized,unmet:m.land.unmet},residential:{plots:m.residential.parcels.length,frontagePlots:m.residential.parcels.filter(frontage).length,unrealizedCells:m.residential.unrealizedCells.length},nonresidential:{plots:m.nonresidential.plots.length,frontagePlots:m.nonresidential.plots.filter(frontage).length,unrealized:m.nonresidential.unrealized.length,metrics:m.nonresidential.metrics},population:m.population,unresolved:m.unresolved};
}
export function renderIntegratedOverlay(m){
 const s=m.reference.spatial,t=s.terrain,u=t.cellMeters;
 const rect=(x,y,w,h,fill,opacity=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" opacity="'+opacity+'"/>';
 const cell=(i,color,opacity)=>rect((i%t.width)*u,Math.floor(i/t.width)*u,u,u,color,opacity);
 const palette={river:'#729ab4',wetland:'#a4b8a1',upland:'#c5c4a6',hillside:'#cbbba1',woodland:'#a6b59a',lowland:'#e2d8bd',cliff:'#92928a'};
 const terrain=t.cells.map((c,i)=>cell(i,palette[c.kind]??'#ddd')).join('');
 const protectedLayer=m.allReservedCells.map(i=>cell(i,'#aa7650',.45)).join('');
 const uses={residential:'#9ab6cf',commercial:'#e6bd65',industrial:'#b68b85',agricultural:'#a4bd72',civic:'#b6a1cb',open:'#8eb59a',unallocated:'#ddd'};
 const land=m.land.assignments.map(a=>cell(a.cell,uses[a.use],.7)).join('');
 const roads=[...s.routes,...m.expansion.edges].map(r=>'<polyline points="'+r.points.map(([x,y])=>[(x+.5)*u,(y+.5)*u].join(',')).join(' ')+'" fill="none" stroke="#514638" stroke-width="2"/>').join('');
 const old=m.reference.parcels.map(p=>cell(p.cell,'#614c3d',.8)).join('');
 const plots=[...m.residential.parcels,...m.nonresidential.plots].map(p=>rect(p.plot.x,p.plot.y,p.plot.width,p.plot.height,'#fff',.5)+(p.building?rect(p.building.x,p.building.y,p.building.width,p.building.height,'#304b5c'): '')).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+t.width*u+' '+t.height*u+'"><title>Brasshaven development-only overlay; brown protected, blue roofs candidate</title>'+terrain+protectedLayer+land+roads+old+plots+'</svg>';
}
