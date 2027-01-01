// G5c3: compare development-only inland alignments, with explicit engineered spans.
// No generated edge, landing, resource or facility is a runtime grant.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {bankColumns,landing,screenRegionalApproach} from './settlementInfrastructureScreen.mjs';
import {createAnchorPicker,selectApproachAnchors,connectApproachAnchors} from './settlementApproachCore.mjs';
import {assessLandUse} from './regionalLandEconomyPilot.mjs';
const ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay','brasshaven-foundry-hall','north-redstone-reach','deepvein-mine'];
const kinds=['outdoor','outdoor','outdoor','interior-threshold','regional-approach','mine-threshold'];
const pairs=[[0,1,'freight'],[0,2,'freight'],[0,3,'local'],[2,4,'local'],[1,5,'freight']];
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const ok=r=>r.status==='development-candidate';
export function generateBrasshavenApproachCandidate(seed=5905836,alignment='broad-bench'){
 if(!['broad-bench','southern-bend'].includes(alignment))throw Error('Unknown comparison alignment');
 const t=generateProfilePilot(seed,'inland-valley',alignment),river=bankColumns(t),used=new Set();
 const center=x=>Math.min(...river[x]);
 const north=c=>c.y<center(c.x)-2;
 const elevated=(c,i,t,selected)=>north(c)&&c.elevation>=selected.get(ids[0]).elevation+5;
 const specs=[
  {target:[45,center(45)-20],accept:north},
  {target:[28,center(28)-33],accept:elevated},
  {target:[65,center(65)-9],accept:c=>north(c)&&center(c.x)-c.y<=11},
  {target:[37,center(37)-24],accept:north},
  {target:[70,2],accept:c=>c.y===2&&north(c)},
  {target:[15,center(15)-39],accept:elevated}
 ].map((spec,i)=>({...spec,id:ids[i],kind:kinds[i]}));
 const anchors=selectApproachAnchors(t,specs,used);
 const [market,,quay]=anchors.map(a=>a.cell);
 const south=createAnchorPicker(t,used)(45,t.height-3,c=>c.y===t.height-3&&c.y>Math.max(...river[c.x]));
 const routes=connectApproachAnchors(t,anchors,pairs.map(([a,b,roadClass])=>({from:ids[a],to:ids[b],roadClass})));
 const {approach:southApproach,crossingScreen}=screenRegionalApproach(t,{fromCell:market,toCell:south,identity:{routeId:'route-brasshaven-south-redstone-road',stopId:'stop-brasshaven-market-south-road',coordinate:{x:2,y:4},destination:'south-redstone-reach'},policy:{}});
 const land={farmExcluded:0,farmUnknown:0,ranchExcluded:0,ranchUnknown:0,unassignedCells:t.cells.length-used.size};
 for(const cell of t.cells){const v=assessLandUse(cell);land[v.farmPotential===null?'farmUnknown':'farmExcluded']++;land[v.ranchPotential===null?'ranchUnknown':'ranchExcluded']++;}
 // Potential unknowns stay unknown; no resource production is assigned.
 const {network:ignored,...terrain}=t;
 return {kind:'development-regional-approach-candidate',seed,alignment,terrain,anchors,routes,southApproach,crossingScreen,waterfront:landing(t,river,quay),land,caravanStops:[{id:'stop-brasshaven-iron-quay-caravan',coordinate:null},{id:'stop-brasshaven-iron-quay-eastbound',coordinate:null}],canonical:false};
}
// Stable development artifact precision (10 m samples: 1e-6 cell = 0.01 mm).
// Geometry is screened before export; do not round the road solver itself.
function normalizeExport(value){
 if(typeof value==='number')return Number(value.toFixed(6));
 if(Array.isArray(value))return value.map(normalizeExport);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalizeExport(v)]));
 return value;
}
export function summarizeApproach(m){
 const {terrain,...summary}=m;
 return normalizeExport({...summary,terrainSummary:{width:terrain.width,height:terrain.height,cellMeters:terrain.cellMeters,riverCells:terrain.river.length,uplandCells:terrain.cells.filter(c=>c.kind==='upland').length,seaCells:terrain.cells.filter(c=>c.kind==='sea').length}});
}
export function renderApproachComparison(models){
 const palette={river:'#6492ad',wetland:'#8ea890',cliff:'#77786d',hillside:'#b8a485',upland:'#a6a77d',woodland:'#93a47e',lowland:'#d3c9a3'};
 const labels=['Market Ring','Delvers’ Ward','Iron Quay','Foundry threshold','North approach','Mine threshold'];
 const parts=models.map((m,i)=>{
  const t=m.terrain,p=([x,y])=>[20+(x+.5)*5,60+(y+.5)*5],point=cell=>p(xy(t,cell));
  const grid=[];for(let y=0;y<t.height;y++){let x=0;while(x<t.width){const c=t.cells[y*t.width+x],fill=c.flood&&c.kind!=='river'?'#a4b6a8':palette[c.kind]??'#ddd';let z=x+1;while(z<t.width){const d=t.cells[y*t.width+z],f=d.flood&&d.kind!=='river'?'#a4b6a8':palette[d.kind]??'#ddd';if(f!==fill)break;z++;}grid.push('<rect x="'+(20+x*5)+'" y="'+(60+y*5)+'" width="'+((z-x)*5+.1)+'" height="5.1" fill="'+fill+'"/>');x=z;}}
  const line=(points,color,dash='')=>points&&points.length>1?'<polyline points="'+points.map(v=>p(v).map(n=>n.toFixed(4)).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>':'';
  const roads=m.routes.map(r=>line(r.points,'#57472f')).join('');
  const c=m.southApproach.crossing;
  const south=c?line(c.northApproach.points,'#57472f')+line(c.southApproach.points,'#57472f')+line([xy(t,c.northRamp.groundCell),xy(t,c.northCell),xy(t,c.southCell),xy(t,c.southRamp.groundCell)],'#a33e2e','5 3'):line(m.southApproach.direct.points,'#57472f');
  const shore=m.waterfront.bankCell===undefined?'':line(m.waterfront.approach.points,'#57472f')+line([xy(t,m.waterfront.bankCell),xy(t,m.waterfront.waterCell)],'#346581','3 3');
  const dots=m.anchors.map((a,k)=>{const [x,y]=point(a.cell);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#732c2b"/><text x="'+(x+6)+'" y="'+(y-5)+'" font-size="11" paint-order="stroke" stroke="#f4eddb" stroke-width="2.5" fill="#282a24">'+labels[k]+'</text>';}).join('');
  const [sx,sy]=point(m.southApproach.boundaryCell);
  return '<g transform="translate('+(i*540)+',0)"><text x="20" y="28" font-size="20" font-family="serif">'+m.alignment+'</text><text x="20" y="47" font-size="12">'+m.routes.filter(ok).length+'/5 local roads · south: '+m.southApproach.status+'</text>'+grid.join('')+roads+south+shore+dots+'<circle cx="'+sx+'" cy="'+sy+'" r="4" fill="#732c2b"/><text x="'+(sx+6)+'" y="'+(sy-5)+'" font-size="11" paint-order="stroke" stroke="#f4eddb" stroke-width="2.5">South Quarry approach</text><text x="20" y="560" font-size="12">North ↑ · 960 m square · 10 m samples</text></g>';
 }).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(models.length*540)+' 605"><rect width="100%" height="100%" fill="#eee7d4"/>'+parts+'<text x="20" y="586" font-size="12">Brown: dry road candidate · dashed red: construction span · dashed blue: unresolved shore access · no legal links or accepted canon</text></svg>';
}
