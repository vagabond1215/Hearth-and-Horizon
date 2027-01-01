// G5c4a: spatial projection of the screened Broad Bench candidate.
// Raster cells are ownership/index samples, not a replacement road alignment.
// No new runtime movement edges, facilities, buildings, or resource grants.
import {generateBrasshavenApproachCandidate,summarizeApproach} from './brasshavenApproachPilot.mjs';
import {projectSettlementSpatial,raster} from './settlementSpatialProjection.mjs';
const ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay'];
const interior='brasshaven-foundry-hall',mine='deepvein-mine',north='north-redstone-reach';
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
export function generateBrasshavenSpatialPilot(canonical,services,seed=5905836){
 const m=generateBrasshavenApproachCandidate(seed,'broad-bench'),t=m.terrain,summary=summarizeApproach(m);
 // Reserved corridors are not extra streets; separate regional route and unresolved shore.
 const c=m.southApproach.crossing;
 const reserved=new Set([...(c?[...raster(t,c.northApproach.points),...raster(t,c.southApproach.points),...c.spanCells,c.northCell,c.southCell,...Array.from({length:Math.abs(xy(t,c.northRamp.groundCell)[1]-xy(t,c.northCell)[1])+1},(_,i)=>c.northCell-i*t.width),...Array.from({length:Math.abs(xy(t,c.southRamp.groundCell)[1]-xy(t,c.southCell)[1])+1},(_,i)=>c.southCell+i*t.width)]:[]),...raster(t,m.waterfront.approach.points)]);
 const [wx,wy]=xy(t,m.waterfront.waterCell),[,by]=xy(t,m.waterfront.bankCell);
 for(let y=by;y<=wy;y++)reserved.add(y*t.width+wx);
 const sharedReservedRoadCells=[...new Set(m.routes.flatMap(r=>raster(t,r.points)))].filter(i=>reserved.has(i));
 const context={revision:1,canonical:false,legalEdge:false,localSeed:seed,profiles:[{id:'capital-industrial',revision:1}],frame:{id:'brasshaven-broad-bench',width:t.width,height:t.height,cellMeters:t.cellMeters,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'pinned-reference',id:'brasshaven-broad-bench',revision:1,provenance:'docs/map-pilots/brasshaven-generation-source-manifest.json'},region:{id:'redstone-reach'},population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:{sourceCommit:canonical.sourceCommit}};
 const {spatialContext,...layout}=projectSettlementSpatial({canonical,services,seed,approach:m,summary,context,config:{revision:1,sharedReservedRoadCells,districtIds:ids,reservedCells:[...reserved],thresholdKinds:{[interior]:'interior-threshold',[mine]:'mine-threshold',[north]:'regional-exit'},placeSpaces:{[interior]:'interior-grid'},poiThresholds:{'poi-bastok-mines-zeruhn-gate':mine},expansionDepth:4,minimumSuitability:45,sectorRoadBudget:8,regionalApproachStatus:m.southApproach.status,kind:'development-brasshaven-spatial-projection'}});
 if(layout.grid.length!==91||layout.pois.length!==19||layout.connections.length!==10||layout.stops.length!==3||layout.stops.filter(s=>s.placement===null).length!==2)throw Error('Incomplete Brasshaven projection');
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
