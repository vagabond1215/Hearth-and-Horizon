// G5c3: compare development-only inland alignments, with explicit engineered spans.
// No generated edge, landing, resource or facility is a runtime grant.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {practicalRoad,roadClasses} from './practicalRoadPilot.mjs';
import {assessLandUse} from './regionalLandEconomyPilot.mjs';
const ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay','brasshaven-foundry-hall','north-redstone-reach','deepvein-mine'];
const kinds=['outdoor','outdoor','outdoor','interior-threshold','regional-approach','mine-threshold'];
const pairs=[[0,1,'freight'],[0,2,'freight'],[0,3,'local'],[2,4,'local'],[1,5,'freight']];
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','wetland','cliff'].includes(c.kind);
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const distance=(t,a,b)=>Math.hypot(...xy(t,a).map((v,k)=>v-xy(t,b)[k]))*t.cellMeters;
const round=n=>Math.round(n*100)/100;
const ok=r=>r.status==='development-candidate';
function shortRoad(t,a,b,roadClass='freight'){
 if(a===b)return {status:'development-candidate',roadClass,points:[xy(t,a)],metrics:{length:0,maxGrade:0},warnings:[]};
 return practicalRoad(t,a,b,roadClass);
}
function roadSummary(r){return {status:r.status,roadClass:r.roadClass,points:r.points??null,length:r.metrics?round(r.metrics.length):null,maxGrade:r.metrics?round(r.metrics.maxGrade):null,warnings:r.warnings??[]};}
function bankColumns(t){
 const out=Array.from({length:t.width},()=>[]);
 for(const c of t.cells)if(c.kind==='river')out[c.x].push(c.y);
 return out;
}
function endpoints(t,river,x){
 const ys=river[x];if(!ys.length)return null;
 let n=Math.min(...ys)-1,s=Math.max(...ys)+1;
 while(n>1&&!dry(t.cells[n*t.width+x]))n--;
 while(s<t.height-2&&!dry(t.cells[s*t.width+x]))s++;
 // One extra dry cell inland for corridor sampling at abutments.
 n--;s++;
 const a=n*t.width+x,b=s*t.width+x;
 if(n<1||s>=t.height-1||!dry(t.cells[a])||!dry(t.cells[b]))return null;
 return {a,b,n,s};
}
// A raised deck is an explicit construction proposal. Ramps are screened separately
// on dry terrain, with grade and no below-ground segment; no flood design is implied.
function ramp(t,abutment,deckHeight,direction){
 const [x,y]=xy(t,abutment);
 for(let count=2;count<=8;count++){
  const endY=y+direction*count;if(endY<1||endY>=t.height-1)continue;
  const end=endY*t.width+x,ground=t.cells[end].elevation;
  if(!Array.from({length:count+1},(_,k)=>t.cells[(y+direction*k)*t.width+x]).every(dry))continue;
  const grade=Math.abs(deckHeight-ground)/(count*t.cellMeters)*100;
  if(grade>roadClasses.freight.maxGrade)continue;
  const margin=Math.min(...Array.from({length:count+1},(_,k)=>deckHeight+(ground-deckHeight)*k/count-t.cells[(y+direction*k)*t.width+x].elevation));
  if(margin<-.01)continue;
  return {groundCell:end,abutmentCell:abutment,lengthMeters:count*t.cellMeters,grade:round(grade),deckHeight:round(deckHeight),minimumGroundMargin:round(margin)};
 }
 return null;
}
function crossingCandidates(t,river,market,south){
 const heads=new Map(t.river.map(v=>[v.cell,v.head])),candidates=[];
 for(let x=8;x<t.width-8;x+=2){
  const ends=endpoints(t,river,x);if(!ends)continue;
  const {a,b,n,s}=ends,spanCells=Array.from({length:s-n-1},(_,k)=>(n+k+1)*t.width+x);
  if(!spanCells.some(i=>t.cells[i].kind==='river')||spanCells.some(i=>['sea','cliff'].includes(t.cells[i].kind)))continue;
  const z0=t.cells[a].elevation,z1=t.cells[b].elevation,span=(s-n)*t.cellMeters,grade=Math.abs(z1-z0)/span*100;
  const deck=i=>z0+(z1-z0)*(t.cells[i].y-n)/(s-n);
  const clearance=Math.min(...spanCells.filter(i=>heads.has(i)).map(i=>deck(i)-heads.get(i)));
  const groundMargin=Math.min(...spanCells.map(i=>deck(i)-t.cells[i].elevation));
  // This is only a straight deck screening assumption, not flood or structural engineering.
  const raise=Math.ceil(Math.max(0,2-clearance,-groundMargin)*100)/100;
  const northRamp=ramp(t,a,z0+raise,-1),southRamp=ramp(t,b,z1+raise,1);
  const screened=grade<=roadClasses.freight.maxGrade&&raise<=4&&!!northRamp&&!!southRamp;
  const blockers=[grade>roadClasses.freight.maxGrade?'deck-grade':null,raise>4?'outside-illustrative-raise-budget':null,!northRamp?'north-ramp':null,!southRamp?'south-ramp':null].filter(Boolean);
  candidates.push({type:'bridge-or-raised-causeway',northCell:a,southCell:b,spanCells,spanMeters:span,deckGrade:round(grade),deckRaiseMeters:round(raise),headClearance:round(clearance+raise),groundMargin:round(groundMargin+raise),northRamp,southRamp,screened,blockers,legalEdge:false,built:false,score:distance(t,market,northRamp?.groundCell??a)+span+distance(t,southRamp?.groundCell??b,south)+raise*10});
 }
 return candidates.sort((a,b)=>Number(b.screened)-Number(a.screened)||a.score-b.score||a.northCell-b.northCell);
}
function landing(t,river,quay){
 const q=t.cells[quay],ys=river[q.x],waterCell=Math.min(...ys)*t.width+q.x;
 const bank=endpoints(t,river,q.x);
 if(!bank)return {status:'no-bank-candidate',fromCell:quay,waterCell,navigation:'not-established',legalEdge:false,built:false};
 const approach=shortRoad(t,quay,bank.a),head=t.river.find(v=>v.cell===waterCell).head;
 return {status:ok(approach)?'roadhead-candidate-landing-unresolved':'roadhead-unresolved',fromCell:quay,bankCell:bank.a,waterCell,approach:roadSummary(approach),shoreRunMeters:distance(t,bank.a,waterCell),bankAboveConditionedHead:round(t.cells[bank.a].elevation-head),navigation:'not-established',floodClearance:'not-established',legalEdge:false,built:false};
}
export function generateBrasshavenApproachCandidate(seed=5905836,alignment='broad-bench'){
 if(!['broad-bench','southern-bend'].includes(alignment))throw Error('Unknown comparison alignment');
 const t=generateProfilePilot(seed,'inland-valley',alignment),river=bankColumns(t),used=new Set();
 const center=x=>Math.min(...river[x]);
 function pick(x,y,pred=()=>true){
  let best=-1,score=Infinity;
  for(const [i,c] of t.cells.entries()){
   if(!dry(c)||used.has(i)||!pred(c,i))continue;
   const v=Math.hypot(c.x-x,c.y-y)+c.slope*.25+(100-c.suitability)*.025;
   if(v<score){best=i;score=v;}
  }
  if(best<0)throw Error('No anchor');used.add(best);return best;
 }
 const north=c=>c.y<center(c.x)-2;
 const market=pick(45,center(45)-20,north);
 const delvers=pick(28,center(28)-33,c=>north(c)&&c.elevation>=t.cells[market].elevation+5);
 const quay=pick(65,center(65)-9,c=>north(c)&&center(c.x)-c.y<=11);
 const foundry=pick(37,center(37)-24,north);
 const northExit=pick(70,2,c=>c.y===2&&north(c));
 const mine=pick(15,center(15)-39,c=>north(c)&&c.elevation>=t.cells[market].elevation+5);
 const south=pick(45,t.height-3,c=>c.y===t.height-3&&c.y>Math.max(...river[c.x]));
 const anchors=[market,delvers,quay,foundry,northExit,mine].map((cell,i)=>({id:ids[i],cell,elevation:t.cells[cell].elevation,kind:kinds[i]}));
 const routes=pairs.map(([a,b,klass])=>({from:ids[a],to:ids[b],...roadSummary(shortRoad(t,anchors[a].cell,anchors[b].cell,klass)),legalEdge:false}));
 const direct=shortRoad(t,market,south);
 const crossingOptions=crossingCandidates(t,river,market,south);
 const evaluated=[];let crossing=null;
 if(!ok(direct))for(const c of crossingOptions.filter(v=>v.screened).slice(0,4)){
  const before=shortRoad(t,market,c.northRamp.groundCell),after=shortRoad(t,c.southRamp.groundCell,south);
  const candidate={...c,northApproach:roadSummary(before),southApproach:roadSummary(after),status:ok(before)&&ok(after)?'explicit-construction-candidate':'approach-unresolved'};
  evaluated.push(candidate);
  if(candidate.status==='explicit-construction-candidate'){crossing=candidate;break;}
 }
 const southApproach={routeId:'route-brasshaven-south-redstone-road',stopId:'stop-brasshaven-market-south-road',coordinate:{x:2,y:4},destination:'south-redstone-reach',boundaryCell:south,status:ok(direct)?'development-candidate':crossing?'explicit-construction-candidate':'construction-or-relocation-needed',direct:roadSummary(direct),crossing,legalEdge:false};
 const land={farmExcluded:0,farmUnknown:0,ranchExcluded:0,ranchUnknown:0,unassignedCells:t.cells.length-used.size};
 for(const cell of t.cells){const v=assessLandUse(cell);land[v.farmPotential===null?'farmUnknown':'farmExcluded']++;land[v.ranchPotential===null?'ranchUnknown':'ranchExcluded']++;}
 // Potential unknowns stay unknown; no resource production is assigned.
 const {network:ignored,...terrain}=t;
 return {kind:'development-regional-approach-candidate',seed,alignment,terrain,anchors,routes,southApproach,crossingScreen:{screened:crossingOptions.filter(v=>v.screened).length,considered:crossingOptions.length,evaluated,rejected:crossingOptions.filter(v=>!v.screened).slice(0,3)},waterfront:landing(t,river,quay),land,caravanStops:[{id:'stop-brasshaven-iron-quay-caravan',coordinate:null},{id:'stop-brasshaven-iron-quay-eastbound',coordinate:null}],canonical:false};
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
