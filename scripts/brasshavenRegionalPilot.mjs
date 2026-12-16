// G5c3 inland river candidate; preserve authored identities, no runtime movement grants.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {practicalRoad} from './practicalRoadPilot.mjs';
const ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay','brasshaven-foundry-hall','north-redstone-reach','deepvein-mine'];
const pairs=[[0,1],[0,2],[0,3],[2,4],[1,5]];
const dry=c=>c&&c.suitability>0&&!c.flood&&!['sea','river','wetland','cliff'].includes(c.kind)&&c.slope<22;
export function generateRegionalCandidate(seed=5905836,variant='north-bank'){
 if(!['north-bank','south-bank'].includes(variant))throw Error('Unknown variant');
 const terrain=generateProfilePilot(seed,'inland-valley'),t=terrain,w=t.width,h=t.height;
 // The inland profile's generic farm/bridge network is unrelated to Brasshaven.
 const riverX=new Map();for(const c of t.cells)if(c.kind==='river'){if(!riverX.has(c.x))riverX.set(c.x,[]);riverX.get(c.x).push(c.y);}
 const side=c=>variant==='north-bank'?c.y<Math.min(...riverX.get(c.x)):c.y>Math.max(...riverX.get(c.x));
 const used=new Set();
 function pick(x,y,pred=()=>true,bank=true){const a=t.cells.map((c,i)=>({c,i})).filter(({c,i})=>dry(c)&&!used.has(i)&&(!bank||side(c))&&pred(c)).sort((a,b)=>score(a.c)-score(b.c)||a.i-b.i)[0];function score(c){return Math.hypot(c.x-x,c.y-y)+c.slope*.25+(100-c.suitability)*.025;}if(!a)throw Error('No anchor');used.add(a.i);return a.i;}
 const y=variant==='north-bank'?25:65, market=pick(45,y),delvers=pick(28,y+(variant==='north-bank'?-12:12),c=>c.elevation>=t.cells[market].elevation+5),quay=pick(65,y,c=>Math.min(...riverX.get(c.x).map(v=>Math.abs(v-c.y)))<=10),foundry=pick(37,y-5),north=pick(70,2,c=>c.y===2,false),mine=pick(15,y+(variant==='north-bank'?-15:15),c=>c.elevation>=t.cells[market].elevation+5),south=pick(45,h-3,c=>c.y===h-3,false);
 const anchors=[market,delvers,quay,foundry,north,mine].map((cell,i)=>({id:ids[i],cell,elevation:t.cells[cell].elevation,kind:i===3?'interior-threshold':i===5?'mine-threshold':i===4?'regional-approach':'outdoor'}));
 const routes=pairs.map(([a,b])=>({from:ids[a],to:ids[b],...practicalRoad(t,anchors[a].cell,anchors[b].cell,a===2&&b===4?'local':b===3?'local':'freight')}));
 // South Quarry is an existing regional route, not a sixth local pair. Its
 // approach is assessed independently; no implicit bridge or crossing.
 const southApproach={routeId:'route-brasshaven-south-redstone-road',stopId:'stop-brasshaven-market-south-road',coordinate:{x:2,y:4},destination:'south-redstone-reach',boundaryCell:south,...practicalRoad(t,market,south,'freight')};
 const riverCells=t.cells.map((c,i)=>c.kind==='river'?i:-1).filter(i=>i>=0);
 const q=t.cells[quay],landing=riverCells.filter(i=>t.cells[i].x===q.x).sort((a,b)=>Math.abs(t.cells[a].y-q.y)-Math.abs(t.cells[b].y-q.y)||a-b)[0];
 const waterfront={fromCell:quay,waterCell:landing,distanceMeters:Math.abs(t.cells[landing].y-q.y)*t.cellMeters,status:'river-landing-candidate-unvalidated',navigation:'not-established',legalEdge:false};
 return {kind:'development-regional-candidate',seed,variant,terrain,anchors,routes,southApproach,waterfront,caravanStops:[{id:'stop-brasshaven-iron-quay-caravan',coordinate:null},{id:'stop-brasshaven-iron-quay-eastbound',coordinate:null}],authoredInfrastructure:['lift houses','ore barges'],canonical:false};
}
export function summarizeRegional(m){return {seed:m.seed,variant:m.variant,anchors:m.anchors,waterfront:m.waterfront,routes:m.routes.map(r=>({from:r.from,to:r.to,status:r.status,points:r.points,length:r.metrics?.length,maxGrade:r.metrics?.maxGrade,warnings:r.warnings})),southApproach:{routeId:m.southApproach.routeId,stopId:m.southApproach.stopId,coordinate:m.southApproach.coordinate,destination:m.southApproach.destination,boundaryCell:m.southApproach.boundaryCell,status:m.southApproach.status,points:m.southApproach.points},caravanStops:m.caravanStops,canonical:false};}
