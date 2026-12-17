// G5c4b: candidate street frontage and physical approach detail. Sample-center
// units (10m per cell); no runtime edges, buildings, occupancy or service grants.
import {generateBrasshavenSpatialPilot} from './brasshavenSpatialPilot.mjs';
import {inspectCorridor} from './engineeredRoadPilot.mjs';
import {roadClasses} from './practicalRoadPilot.mjs';
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','wetland','cliff'].includes(c.kind);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const norm=n=>Number(n.toFixed(6)),pt=p=>p.map(norm);
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(pt);
const address=p=>p.placeId+':'+p.coordinate.x+','+p.coordinate.y;
function nearest(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;
 const f=d?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d)):0;
 return pt([a[0]+f*dx,a[1]+f*dy]);
}
// Liang-Barsky segment/closed square intersection; padding conservatively
// reserves a rectangular clearance around the swept segment.
function intersects(a,b,x,y,pad=.5){
 let lo=0,hi=1;
 for(let k=0;k<2;k++){
  const d=b[k]-a[k],c=k?y:x,low=c-pad,high=c+pad;
  if(Math.abs(d)<1e-10){if(a[k]<low||a[k]>high)return false;continue;}
  const u=(low-a[k])/d,v=(high-a[k])/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(lo>hi)return false;
 }
 return true;
}
function touched(t,a,b,pad=.5){
 const out=[];
 for(let y=Math.max(0,Math.ceil(Math.min(a[1],b[1])-pad));y<=Math.min(t.height-1,Math.floor(Math.max(a[1],b[1])+pad));y++)
 for(let x=Math.max(0,Math.ceil(Math.min(a[0],b[0])-pad));x<=Math.min(t.width-1,Math.floor(Math.max(a[0],b[0])+pad));x++)if(intersects(a,b,x,y,pad))out.push(y*t.width+x);
 return out;
}
function segments(routes){
 return routes.flatMap(r=>r.points.slice(1).map((b,i)=>({routeId:r.id,a:r.points[i],b,widthMeters:roadClasses[r.roadClass].widthMeters})));
}
function reserveLine(t,set,points,width=3){
 for(let i=1;i<points.length;i++)for(const c of touched(t,points[i-1],points[i],.5+(width/2+1)/t.cellMeters))set.add(c);
}
function footprint(p,q){
 // Door at the center, with footprint behind it, facing the approach.
 const [x,y]=p,dx=q[0]-x,dy=q[1]-y;
 if(Math.abs(dx)>=Math.abs(dy))return dx>=0?rect(x-.34,y-.29,.34,.58):rect(x,y-.29,.34,.58);
 return dy>=0?rect(x-.29,y-.34,.58,.34):rect(x-.29,y,.58,.34);
}
function frontage(t,center,segment){const q=nearest(center,segment.a,segment.b),d=dist(center,q);if(d<.1||d>3)return null;
 const metrics=inspectCorridor(t,[center,q],{maxGrade:28,widthMeters:1,stepMeters:1});
 return metrics?{routeId:segment.routeId,roadPoint:q,doorPoint:center,points:[center,q],lengthMeters:norm(metrics.length),maxGrade:norm(metrics.maxGrade),widthMeters:1,legalEdge:false}:null;
}
export function generateBrasshavenDetail(canonical,services,seed=5905836){
 const m=generateBrasshavenSpatialPilot(canonical,services,seed),t=m.terrain;
 const sectorBy=new Map(m.sectors.flatMap(s=>s.cells.map(i=>[i,s.id])));
 const streets=segments(m.routes),roadCells=new Set(m.sectors.flatMap(s=>s.routeCells)),reserved=new Set(m.masks.reserved);
 for(const r of m.routes)reserveLine(t,roadCells,r.points,roadClasses[r.roadClass].widthMeters);
 const c=m.southApproach.crossing;
 if(c){reserveLine(t,reserved,c.northApproach.points);reserveLine(t,reserved,c.southApproach.points);reserveLine(t,reserved,[xy(t,c.northRamp.groundCell),xy(t,c.southRamp.groundCell)]);}
 reserveLine(t,reserved,m.waterfront.approach.points);reserveLine(t,reserved,[xy(t,m.waterfront.bankCell),xy(t,m.waterfront.waterCell)]);
 const junctions=m.anchors.filter(a=>m.routes.filter(r=>r.from===a.id||r.to===a.id).length>1).map(a=>({anchorId:a.id,cell:a.cell,point:xy(t,a.cell),routeIds:m.routes.filter(r=>r.from===a.id||r.to===a.id).map(r=>r.id),status:'shared-centerline-junction-turning-unresolved',legalEdge:false}));
 const used=new Set(),access=new Set(),parcels=[],groups=[],unresolved=[];
 function candidates(sectorId,target){
  const s=m.sectors.find(s=>s.id===sectorId);
  return s.cells.filter(i=>!used.has(i)&&!access.has(i)&&!roadCells.has(i)&&!reserved.has(i)&&dry(t.cells[i])&&t.cells[i].slope<=15)
   .sort((a,b)=>dist(xy(t,a),xy(t,target))-dist(xy(t,b),xy(t,target))||a-b);
 }
 function place(sectorId,target,kind,groupId=null){
  for(const i of candidates(sectorId,target)){
   const center=xy(t,i);
   // A site must be dry around the parcel itself, not only at its sample center.
   const polygon=rect(center[0]-.45,center[1]-.45,.9,.9);
   if(!polygon.every((p,k)=>inspectCorridor(t,[p,polygon[(k+1)%4]],{maxGrade:28,widthMeters:.1,stepMeters:1})))continue;
   const ranked=streets.map(s=>({s,q:nearest(center,s.a,s.b)})).sort((a,b)=>dist(center,a.q)-dist(center,b.q)||a.s.routeId.localeCompare(b.s.routeId));
   for(const {s,q} of ranked){
    if(dist(center,q)>3)break;
    const roadCell=Math.round(q[1])*t.width+Math.round(q[0]);
    if(sectorBy.get(roadCell)!==sectorId)continue;
    const f=frontage(t,center,s);if(!f)continue;
    const cells=touched(t,center,q,.55);
    if(cells.some(j=>used.has(j)||reserved.has(j)||sectorBy.get(j)!==sectorId||!dry(t.cells[j])))continue;
    // No access segment may run through any earlier parcel, and all access
    // cells are protected from later footprints; shared paths may overlap.
    const building=['address-frontage','unassigned-building-shell'].includes(kind)?footprint(center,q):null;
    const parcel={id:'parcel-'+i,cell:i,sectorId,kind,groupId,polygon,footprint:building,access:{...f,protectedCells:cells.filter(j=>j!==i)},legalEdge:false,occupancy:'unassigned',construction:'unbuilt-candidate'};
    parcels.push(parcel);used.add(i);for(const j of parcel.access.protectedCells)access.add(j);return parcel;
   }
  }
  return null;
 }
 // Preserve the authored co-location, not an invented individual tenancy.
 const by=new Map();for(const p of m.pois){const k=address(p);if(!by.has(k))by.set(k,[]);by.get(k).push(p);}
 for(const [id,pois] of by){
  const p=pois[0],group={id,placeId:p.placeId,coordinate:p.coordinate,poiIds:pois.map(p=>p.id),facilityIds:pois.flatMap(p=>p.facilityIds),shopNames:pois.flatMap(p=>p.shopNames),guildNames:pois.flatMap(p=>p.guildNames),originalApproach:p.placement,parcelId:null,status:'interior-address-retained',legalEdge:false};
  if(p.placement.cell!==null){
   const kind=pois.some(v=>v.typeKey==='ROUTE_EXIT')?'threshold-forecourt':'address-frontage';
   const parcel=place(p.placement.sectorId,p.placement.cell,kind,id);
   group.parcelId=parcel?.id??null;group.status=parcel?'screened-frontage-candidate':'frontage-unresolved';
   if(!parcel)unresolved.push(id);
  }groups.push(group);
 }
 // Open-use reservations, not established civic institutions or production sites.
 const purposes=[['market-open-space','brasshaven-market-ring'],['industrial-yard','brasshaven-delvers-ward'],['freight-staging-yard','brasshaven-iron-quay']];
 for(const [kind,districtId] of purposes){const d=m.districts.find(d=>d.id===districtId),ss=m.sectors.find(s=>s.cells.includes(d.anchor));place(ss.id,d.anchor,kind);}
 // Modest unassigned shells/yard candidates in each sector; no NPC/household grant.
 for(const s of m.sectors){place(s.id,s.root,'unassigned-building-shell');place(s.id,s.root,'unassigned-yard');}
 const detail={kind:'development-brasshaven-frontage-detail',seed,alignment:m.alignment,canonical:false,spatial:m,junctions,parcels,groups,unresolved,roadReserveCells:[...roadCells].sort((a,b)=>a-b),infrastructureReserveCells:[...reserved].sort((a,b)=>a-b),accessReserveCells:[...access].sort((a,b)=>a-b)};
 validateBrasshavenDetail(detail);return detail;
}
export function validateBrasshavenDetail(m){
 const t=m.spatial.terrain,sectorBy=new Map(m.spatial.sectors.flatMap(s=>s.cells.map(i=>[i,s.id]))),ids=new Set(),occupied=new Set(),roads=new Set(m.roadReserveCells),reserve=new Set(m.infrastructureReserveCells),access=new Set(m.accessReserveCells);
 for(const p of m.parcels){
  if(ids.has(p.id)||occupied.has(p.cell)||roads.has(p.cell)||reserve.has(p.cell)||access.has(p.cell)||sectorBy.get(p.cell)!==p.sectorId||p.legalEdge||p.occupancy!=='unassigned')throw Error('Invalid parcel occupation');
  ids.add(p.id);occupied.add(p.cell);
  const center=xy(t,p.cell),a=p.access;
  if(!dry(t.cells[p.cell])||t.cells[p.cell].slope>15||a.points.length!==2||dist(a.points[0],center)>1e-8||dist(a.points[0],a.doorPoint)>1e-8||dist(a.points[1],a.roadPoint)>1e-8||a.widthMeters!==1)throw Error('Invalid access endpoints');
  if(JSON.stringify(a.protectedCells)!==JSON.stringify(touched(t,center,a.roadPoint,.55).filter(j=>j!==p.cell)))throw Error('Invalid access cells');
  if(!p.polygon.every(v=>Math.abs(v[0]-center[0])<=.5&&Math.abs(v[1]-center[1])<=.5)||p.footprint&&!p.footprint.every(v=>Math.abs(v[0]-center[0])<=.45&&Math.abs(v[1]-center[1])<=.45))throw Error('Invalid footprint');
  const r=m.spatial.routes.find(r=>r.id===a.routeId);
  if(!r||!r.points.slice(1).some((b,i)=>dist(nearest(a.roadPoint,r.points[i],b),a.roadPoint)<.000002)||a.legalEdge||!inspectCorridor(t,a.points,{maxGrade:28,widthMeters:1,stepMeters:1}))throw Error('Invalid frontage approach');
  if(a.protectedCells.some(j=>sectorBy.get(j)!==p.sectorId||reserve.has(j)||!access.has(j)))throw Error('Invalid access reservation');
 }
 const pois=m.groups.flatMap(g=>g.poiIds);if(pois.length!==m.spatial.pois.length||new Set(pois).size!==pois.length)throw Error('Incomplete POI grouping');
 for(const g of m.groups){
  if(g.legalEdge||g.poiIds.some(id=>!m.spatial.pois.some(p=>p.id===id&&address(p)===g.id)))throw Error('Invalid POI address');
  if(g.originalApproach.cell===null&&g.parcelId!==null)throw Error('Interior projected outdoors');
  if(g.parcelId&&!m.parcels.some(p=>p.id===g.parcelId&&p.groupId===g.id&&p.sectorId===g.originalApproach.sectorId))throw Error('Invalid group frontage');
 }
 return true;
}
export function summarizeBrasshavenDetail(m){const {spatial,...s}=m;return {...s,spatialReference:{kind:spatial.kind,seed:spatial.seed,alignment:spatial.alignment,sourceCommits:spatial.sourceCommits}};}
export function renderBrasshavenDetail(m){
 const t=m.spatial.terrain,p=([x,y])=>[30+(x-8)*14,65+(y-0)*14],colors={'brasshaven-market-ring':'#e8cf94','brasshaven-delvers-ward':'#d6aa92','brasshaven-iron-quay':'#a9c4ce'};
 const polygon=(pts,fill,stroke='#6a6556',w='.5')=>'<polygon points="'+pts.map(v=>p(v).map(n=>n.toFixed(4)).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const line=(pts,stroke,w,dash='')=>'<polyline points="'+pts.map(v=>p(v).map(n=>n.toFixed(4)).join(',')).join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
 const terrain=[];const palette={river:'#6f9ab0',wetland:'#9cb19b',upland:'#c2c2a2',hillside:'#c7b79b',woodland:'#a8b59a',lowland:'#d9d0b0',cliff:'#92928a'};
 for(let y=0;y<50;y++)for(let x=8;x<74;x++){const c=t.cells[y*t.width+x];terrain.push(polygon(rect(x-.5,y-.5,1,1),c.flood&&c.kind!=='river'?'#b4c2ac':palette[c.kind]??'#ddd','none',0));}
 const district=m.spatial.districts.map(d=>d.cells.map(i=>{const [x,y]=xy(t,i);return polygon(rect(x-.5,y-.5,1,1),colors[d.id],'none',0);}).join('')).join('');
 const reserves=m.infrastructureReserveCells.filter(i=>{const [x,y]=xy(t,i);return x>=8&&x<74&&y<50;}).map(i=>{const [x,y]=xy(t,i);return polygon(rect(x-.46,y-.46,.92,.92),'#c6936c','#ac7455',.7);}).join('');
 const borders=m.spatial.sectors.flatMap(s=>s.boundary).map(([a,b])=>line([a.map(n=>n-.5),b.map(n=>n-.5)],'#807867','.6')).join('');
 const road=m.spatial.routes.map(r=>line(r.points,'#5c4c38',roadClasses[r.roadClass].widthMeters*1.4)).join('');
 const plots=m.parcels.map(l=>polygon(l.polygon,l.kind.includes('yard')||l.kind.includes('space')||l.kind.includes('forecourt')?'#a9b79b':'#f7e6be')+line(l.access.points,'#875f43','1.4','2 2')+(l.footprint?polygon(l.footprint,l.groupId?'#495c60':'#998374','#3d4947',.7):'')).join('');
 const marks=m.groups.filter(g=>g.parcelId).map(g=>{const lot=m.parcels.find(p=>p.id===g.parcelId),[x,y]=p(xy(t,lot.cell));return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#315d61" stroke="#fff"/><text x="'+(x+6)+'" y="'+(y-4)+'" font-size="10" fill="#223d3f">'+g.poiIds.length+'</text>';}).join('');
 const labels=m.spatial.anchors.map(a=>{const [x,y]=p(xy(t,a.cell));return '<text x="'+(x+8)+'" y="'+(y-10)+'" font-size="13" paint-order="stroke" stroke="#f4edd8" stroke-width="3" fill="#332e25">'+a.id.replace('brasshaven-','')+'</text>';}).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1150 810"><rect width="1150" height="810" fill="#f0ead8"/><text x="30" y="32" font-size="24" font-family="serif">Brasshaven · frontage and parcel candidates</text>'+terrain.join('')+district+reserves+borders+road+plots+marks+labels+'<g font-size="13" fill="#332e25"><text x="1000" y="85">North ↑</text><text x="965" y="116">Dark roofs: POI frontage</text><text x="965" y="138">Brown: anonymous shell</text><text x="965" y="160">Green: open space</text><text x="965" y="182">Dotted: foot approach</text><text x="965" y="204">Tan: infrastructure reserve</text><text x="965" y="250">'+m.parcels.length+' candidate parcels</text><text x="965" y="272">'+m.unresolved.length+' unresolved addresses</text></g><text x="30" y="792" font-size="12">Development only · no new services, occupancy, buildings or legal travel · Foundry interior not shown</text></svg>';
}
