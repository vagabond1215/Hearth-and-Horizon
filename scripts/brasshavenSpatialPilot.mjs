// G5c4a: spatial projection of the screened Broad Bench candidate.
// Raster cells are ownership/index samples, not a replacement road alignment.
// No new runtime movement edges, facilities, buildings, or resource grants.
import {generateBrasshavenApproachCandidate,summarizeApproach} from './brasshavenApproachPilot.mjs';
import {assessLandUse} from './regionalLandEconomyPilot.mjs';
const ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay'];
const interior='brasshaven-foundry-hall',mine='deepvein-mine',north='north-redstone-reach';
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','wetland','cliff'].includes(c.kind);
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const key=(a,b)=>a<b?a+':'+b:b+':'+a;
const addr=c=>c.x+','+c.y;
const near=(t,i)=>{const [x,y]=xy(t,i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<t.width&&b>=0&&b<t.height).map(([a,b])=>b*t.width+a);};
function raster(t,points){
 const cells=[];
 function add(x,y){const i=y*t.width+x,prev=cells.at(-1);if(i===prev)return;if(!dry(t.cells[i]))throw Error('Unsafe raster sample');if(prev!==undefined&&!near(t,prev).includes(i)){const [a,b]=xy(t,prev);const mid=[b*t.width+x,y*t.width+a].filter(j=>near(t,prev).includes(j)&&near(t,j).includes(i)&&dry(t.cells[j])).sort((a,b)=>a-b)[0];if(mid===undefined)throw Error('No dry raster connector');cells.push(mid);}cells.push(i);}
 for(let k=1;k<points.length;k++){const [x,y]=points[k-1],[a,b]=points[k],n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)*8));for(let j=0;j<=n;j++)add(Math.round(x+(a-x)*j/n),Math.round(y+(b-y)*j/n));}
 if(points.length===1)add(...points[0]);return cells;
}
function boundary(t,cells){
 const e=new Map();for(const i of cells){const [x,y]=xy(t,i),p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],s=a.join(',')+';'+b.join(','),r=b.join(',')+';'+a.join(',');if(e.has(r))e.delete(r);else e.set(s,[a,b]);}}return [...e.values()];
}
function connected(t,cells,root){const own=new Set(cells),seen=new Set([root]),q=[root];if(!own.has(root))return false;for(let k=0;k<q.length;k++)for(const j of near(t,q[k]))if(own.has(j)&&!seen.has(j)){seen.add(j);q.push(j);}return seen.size===own.size;}
export function generateBrasshavenSpatialPilot(canonical,services,seed=5905836){
 const m=generateBrasshavenApproachCandidate(seed,'broad-bench'),t=m.terrain,summary=summarizeApproach(m);
 const anchors=new Map(m.anchors.map(a=>[a.id,a.cell])),owner=new Map(),edges=new Map(),portals=[],routes=[];
 const claim=(i,id)=>{if(owner.has(i)&&owner.get(i)!==id)throw Error('Conflicting road ownership');owner.set(i,id);};
 for(const r of m.routes){
  if(r.status!=='development-candidate')throw Error('Missing screened road');
  const path=raster(t,r.points),isDistrict=ids.includes(r.to),cut=isDistrict?Math.floor(path.length/2):path.length;
  const routeId=r.from+'->'+r.to;
  for(let k=0;k<path.length;k++)claim(path[k],k<cut?r.from:r.to);
  for(let k=1;k<path.length;k++){const a=path[k-1],b=path[k],id=key(a,b);if(!edges.has(id))edges.set(id,{a:Math.min(a,b),b:Math.max(a,b),routeIds:[],legalEdge:false});const e=edges.get(id);if(!e.routeIds.includes(routeId))e.routeIds.push(routeId);}
  const fromCell=isDistrict?path[cut-1]:path.at(-1),toCell=isDistrict?path[cut]:null;
  portals.push({id:routeId,from:r.from,to:r.to,fromCell,toCell,kind:isDistrict?'district-crossing':r.to===interior?'interior-threshold':r.to===mine?'mine-threshold':'regional-exit',legalEdge:false});
  routes.push({...summary.routes.find(v=>v.from===r.from&&v.to===r.to),id:routeId,indexCells:path});
 }
 // Reserved corridors are not extra streets; separate regional route and unresolved shore.
 const c=m.southApproach.crossing;
 const reserved=new Set([...(c?[...raster(t,c.northApproach.points),...raster(t,c.southApproach.points),...c.spanCells,c.northCell,c.southCell,...Array.from({length:Math.abs(xy(t,c.northRamp.groundCell)[1]-xy(t,c.northCell)[1])+1},(_,i)=>c.northCell-i*t.width),...Array.from({length:Math.abs(xy(t,c.southRamp.groundCell)[1]-xy(t,c.southCell)[1])+1},(_,i)=>c.southCell+i*t.width)]:[]),...raster(t,m.waterfront.approach.points)]);
 const [wx,wy]=xy(t,m.waterfront.waterCell),[,by]=xy(t,m.waterfront.bankCell);
 for(let y=by;y<=wy;y++)reserved.add(y*t.width+wx);
 const roadOwner=new Map(owner);
 // Flood expansion from existing owned centerlines, only across dry four-neighbor
 // samples. Keep a small development envelope and reserve other terrain.
 let fringe=[...owner.entries()].sort((a,b)=>a[0]-b[0]);
 for(let depth=0;depth<4;depth++){const next=[];for(const [i,d] of fringe)for(const j of near(t,i)){if(owner.has(j)||reserved.has(j)||!dry(t.cells[j])||t.cells[j].suitability<45)continue;owner.set(j,d);next.push([j,d]);}fringe=next;}
 const districts=ids.map(id=>{const cells=[...owner].filter(([i,d])=>d===id).map(([i])=>i).sort((a,b)=>a-b);if(!connected(t,cells,anchors.get(id)))throw Error('Disconnected district');return {id,anchor:anchors.get(id),cells,boundary:boundary(t,cells)};});
 const adj=new Map();for(const e of edges.values())for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){if(!adj.has(a))adj.set(a,[]);if(roadOwner.get(a)===roadOwner.get(b))adj.get(a).push(b);}
 const sectors=[],sectorOwner=new Map();
 for(const d of districts)for(const root of [d.anchor,...d.cells.filter(i=>roadOwner.has(i))]){
  if(sectorOwner.has(root))continue;
  const id='sector-'+d.id+'-'+root,q=[root];sectorOwner.set(root,id);
  for(let k=0;k<q.length&&q.length<8;k++)for(const j of adj.get(q[k])??[]){if(q.length>=8)break;if(!sectorOwner.has(j)){sectorOwner.set(j,id);q.push(j);}}
  sectors.push({id,districtId:d.id,root,routeCells:[...q].sort((a,b)=>a-b)});
 }
 // Assign every district envelope sample to exactly one connected sector, not just street cells.
 let fronts=[...sectorOwner.entries()].sort((a,b)=>a[0]-b[0]);while(fronts.length){const next=[];for(const [i,id] of fronts)for(const j of near(t,i)){if(sectorOwner.has(j)||owner.get(j)!==owner.get(i))continue;sectorOwner.set(j,id);next.push([j,id]);}fronts=next;}
 for(const s of sectors){s.cells=[...sectorOwner].filter(([i,id])=>id===s.id).map(([i])=>i).sort((a,b)=>a-b);s.boundary=boundary(t,s.cells);if(!connected(t,s.cells,s.root))throw Error('Disconnected sector');}
 const roadEdges=[...edges.values()];
 const sectorPortals=roadEdges.filter(e=>sectorOwner.get(e.a)!==sectorOwner.get(e.b)).map(e=>({fromCell:e.a,toCell:e.b,from:sectorOwner.get(e.a),to:sectorOwner.get(e.b),kind:owner.get(e.a)===owner.get(e.b)?'street':'district-crossing',legalEdge:false}));
 const cross=sectorPortals.filter(p=>p.kind==='district-crossing');
 if(cross.length!==2||cross.some(e=>!portals.some(p=>p.kind==='district-crossing'&&key(e.fromCell,e.toCell)===key(p.fromCell,p.toCell))))throw Error('Unauthorized district crossing');
 const outdoor=(placeId,coordinate,cell)=>({placeId,coordinate,cell,sectorId:sectorOwner.get(cell),space:'outdoor-approach'});
 const other=(placeId,coordinate)=>({placeId,coordinate,cell:null,sectorId:null,space:placeId===interior?'interior-grid':'external-grid'});
 const portalFor=(a,b)=>portals.find(p=>p.from===a&&p.to===b||p.from===b&&p.to===a);
 function endpoint(link,placeId){
  const p=portalFor(link.from,link.to);if(!p)throw Error('Missing portal');
  const coordinate=placeId===link.from?link.departFrom:link.arriveAt;
  if(!ids.includes(placeId))return other(placeId,coordinate);
  const cell=p.from===placeId?p.fromCell:p.toCell;if(owner.get(cell)!==placeId)throw Error('Endpoint ownership');
  return outdoor(placeId,coordinate,cell);
 }
 const connections=canonical.links.map(l=>({...l,portalId:portalFor(l.from,l.to).id,departure:endpoint(l,l.from),arrival:endpoint(l,l.to)}));
 const grid=[];
 for(const p of canonical.places){
  const d=districts.find(d=>d.id===p.id),fixed=new Map();
  for(const l of connections)for(const a of [l.departure,l.arrival])if(a.placeId===p.id&&a.cell!==null){const k=addr(a.coordinate);if(fixed.has(k)&&fixed.get(k)!==a.cell)throw Error('Conflicting address');fixed.set(k,a.cell);}
  if(d&&!fixed.has(addr(p.start)))fixed.set(addr(p.start),d.anchor);
  const streetCells=sectors.filter(s=>s.districtId===p.id).flatMap(s=>s.routeCells);
  const bounds=d?{minX:Math.min(...d.cells.map(i=>xy(t,i)[0])),maxX:Math.max(...d.cells.map(i=>xy(t,i)[0])),minY:Math.min(...d.cells.map(i=>xy(t,i)[1])),maxY:Math.max(...d.cells.map(i=>xy(t,i)[1]))}:null;
  for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
   const coordinate={x,y};if(!d){grid.push(other(p.id,coordinate));continue;}
   const tx=bounds.minX+x/(p.width-1)*(bounds.maxX-bounds.minX),ty=bounds.minY+y/(p.height-1)*(bounds.maxY-bounds.minY);
   const cell=fixed.get(addr(coordinate))??[...streetCells].sort((a,b)=>Math.hypot(xy(t,a)[0]-tx,xy(t,a)[1]-ty)-Math.hypot(xy(t,b)[0]-tx,xy(t,b)[1]-ty)||a-b)[0];
   grid.push(outdoor(p.id,coordinate,cell));
  }
 }
 const lookup=(placeId,coordinate)=>{const a=grid.find(a=>a.placeId===placeId&&addr(a.coordinate)===addr(coordinate));if(!a)throw Error('Missing grid address');return a;};
 const pois=canonical.pois.map(p=>({...p,placement:lookup(p.placeId,p.coordinate),facilityIds:services.facilities.filter(f=>f.poiId===p.id).map(f=>f.id),shopNames:services.shops.filter(f=>f.poiId===p.id).map(f=>f.name),guildNames:services.guilds.filter(f=>f.poiId===p.id).map(f=>f.name)}));
 for(const p of pois)if(p.id==='poi-bastok-mines-zeruhn-gate')p.relatedPortalId=portalFor(p.placeId,mine).id;
 const stops=services.regionalStops.map(s=>({...s,placement:s.coordinate?lookup(s.placeId,s.coordinate):null,status:s.coordinate?'provisional-grid-approach':'unresolved-coordinate',regionalApproach:s.coordinate?{fromCell:anchors.get(s.placeId),status:m.southApproach.status,legalEdge:false}:null}));
 const masks={unassignedDry:[],excluded:[],reserved:[...reserved].filter(i=>!owner.has(i)).sort((a,b)=>a-b),farmUnknown:[],ranchUnknown:[]};
 for(const [i,cell] of t.cells.entries()){
  if(!owner.has(i)&&!reserved.has(i)){(dry(cell)?masks.unassignedDry:masks.excluded).push(i);const v=assessLandUse(cell);if(v.farmPotential===null)masks.farmUnknown.push(i);if(v.ranchPotential===null)masks.ranchUnknown.push(i);}
 }
 const layout={kind:'development-brasshaven-spatial-projection',seed,alignment:m.alignment,canonical:false,terrain:t,anchors:m.anchors,routes,districts,sectors,roadEdges,portals,sectorPortals,grid,pois,connections,stops,masks,waterfront:summary.waterfront,southApproach:summary.southApproach,sourceCommits:[canonical.sourceCommit,services.sourceCommit]};
 if(grid.length!==91||pois.length!==19||connections.length!==10||stops.length!==3||sectorOwner.size!==owner.size||stops.filter(s=>s.placement===null).length!==2)throw Error('Incomplete projection');
 return layout;
}
export function summarizeSpatial(m){const {terrain,...s}=m;return {...s,terrainSummary:{width:terrain.width,height:terrain.height,cellMeters:terrain.cellMeters}};}
export function renderSpatial(m){
 const t=m.terrain,p=([x,y])=>[25+(x+.5)*7,55+(y+.5)*7],point=i=>p(xy(t,i)),palette={river:'#688fa8',wetland:'#829f8d',upland:'#a8aa83',hillside:'#b8a485',woodland:'#93a47e',lowland:'#d3c9a3',cliff:'#77786d'};
 const colors=['#d6a452','#b37e66','#7c9db0'];
 const owner=new Map(m.districts.flatMap((d,k)=>d.cells.map(i=>[i,k])));
 const rect=[];for(let y=0;y<t.height;y++){let x=0;while(x<t.width){const fill=i=>owner.has(i)?colors[owner.get(i)]:t.cells[i].flood&&t.cells[i].kind!=='river'?'#a4b6a8':palette[t.cells[i].kind]??'#ddd';const f=fill(y*t.width+x);let z=x+1;while(z<t.width&&fill(y*t.width+z)===f)z++;rect.push('<rect x="'+(25+x*7)+'" y="'+(55+y*7)+'" width="'+((z-x)*7+.1)+'" height="7.1" fill="'+f+'"/>');x=z;}}
 const line=(pts,color,width,dash='')=>pts&&pts.length>1?'<polyline points="'+pts.map(v=>p(v).map(n=>n.toFixed(4)).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>':'';
 const outlines=m.sectors.flatMap(s=>s.boundary).map(([a,b])=>line([a.map(v=>v-.5),b.map(v=>v-.5)],'#665d47','.65')).join('');
 const roads=m.routes.map(r=>line(r.points,'#493d2a',3)).join('');
 const c=m.southApproach.crossing;
 const south=c?line(c.northApproach.points,'#756049',2)+line(c.southApproach.points,'#756049',2)+line([xy(t,c.northRamp.groundCell),xy(t,c.southRamp.groundCell)],'#a33e2e',3,'5 3'):'';
 const shore=line(m.waterfront.approach.points,'#756049',2)+line([xy(t,m.waterfront.bankCell),xy(t,m.waterfront.waterCell)],'#346581',2,'3 3');
 const portals=m.portals.map(a=>{const [x,y]=point(a.fromCell);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#f7e3a5" stroke="#713b26" stroke-width="1.5"/>';}).join('');
 const groups=new Map();for(const a of m.pois)if(a.placement.cell!==null)groups.set(a.placement.cell,(groups.get(a.placement.cell)??0)+1);
 const marks=[...groups].map(([i,n])=>{const [x,y]=point(i);return '<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="#35595a" stroke="#fff"/><text x="'+x+'" y="'+(y+2.5)+'" text-anchor="middle" font-size="7" fill="#fff">'+n+'</text>';}).join('');
 const names=['Market Ring','Delvers’ Ward','Iron Quay','Foundry threshold','North approach','Mine threshold'];
 const labels=m.anchors.map((a,k)=>{const [x,y]=point(a.cell);return '<text x="'+(x+7)+'" y="'+(y-7)+'" font-size="12" paint-order="stroke" stroke="#f5edd7" stroke-width="3" fill="#302e24">'+names[k]+'</text>';}).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 775"><rect width="920" height="775" fill="#eee7d4"/><text x="25" y="30" font-family="serif" font-size="24">Brasshaven · Broad Bench spatial projection</text>'+rect.join('')+outlines+roads+south+shore+portals+marks+labels+'<g font-size="13" fill="#302e24"><text x="720" y="72">North ↑ · 960 m square</text>'+['Market Ring','Delvers’ Ward','Iron Quay'].map((s,i)=>'<rect x="720" y="'+(92+i*25)+'" width="15" height="15" fill="'+colors[i]+'"/><text x="742" y="'+(104+i*25)+'">'+s+'</text>').join('')+'<text x="720" y="190">Sector boundaries</text><text x="720" y="212">Brown: road candidate</text><text x="720" y="234">Gold: portal</text><text x="720" y="256">Teal: POI count</text><text x="720" y="278">Red dash: proposed span</text><text x="720" y="300">Blue dash: shore unresolved</text><text x="720" y="342">'+m.sectors.length+' sectors</text><text x="720" y="364">'+m.pois.length+' POIs (4 interior)</text><text x="720" y="386">No legal movement grant</text></g><text x="25" y="754" font-size="13">Development only · street ownership samples, not final parcels · Foundry Hall interior remains separate</text></svg>';
}
