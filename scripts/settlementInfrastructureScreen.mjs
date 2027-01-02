import {roadClasses} from './practicalRoadPilot.mjs';
import {shortRoad,roadSummary} from './settlementApproachCore.mjs';
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','lake','wetland','cliff'].includes(c.kind);
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const distance=(t,a,b)=>Math.hypot(...xy(t,a).map((v,k)=>v-xy(t,b)[k]))*t.cellMeters;
const round=n=>Math.round(n*100)/100;
const ok=r=>r.status==='development-candidate';
export function bankColumns(t){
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
export function crossingCandidates(t,river,market,south,{edgeMargin=8,columnStep=2,clearanceMeters=2,maxRaiseMeters=4}={}){
 if(!Number.isInteger(edgeMargin)||edgeMargin<0||!Number.isInteger(columnStep)||columnStep<1||![clearanceMeters,maxRaiseMeters].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid crossing policy');
 if(!Array.isArray(t.river))return [];
 const heads=new Map(t.river.map(v=>[v.cell,v.head])),candidates=[];
 for(let x=edgeMargin;x<t.width-edgeMargin;x+=columnStep){
  const ends=endpoints(t,river,x);if(!ends)continue;
  const {a,b,n,s}=ends,spanCells=Array.from({length:s-n-1},(_,k)=>(n+k+1)*t.width+x);
  if(!spanCells.some(i=>t.cells[i].kind==='river')||spanCells.some(i=>['sea','lake','cliff'].includes(t.cells[i].kind)))continue;
  const z0=t.cells[a].elevation,z1=t.cells[b].elevation,span=(s-n)*t.cellMeters,grade=Math.abs(z1-z0)/span*100;
  const deck=i=>z0+(z1-z0)*(t.cells[i].y-n)/(s-n);
  if(spanCells.some(i=>t.cells[i].kind==='river'&&!Number.isFinite(heads.get(i))))continue;
  const clearance=Math.min(...spanCells.filter(i=>heads.has(i)).map(i=>deck(i)-heads.get(i)));
  const groundMargin=Math.min(...spanCells.map(i=>deck(i)-t.cells[i].elevation));
  // This is only a straight deck screening assumption, not flood or structural engineering.
  const raise=Math.ceil(Math.max(0,clearanceMeters-clearance,-groundMargin)*100)/100;
  const northRamp=ramp(t,a,z0+raise,-1),southRamp=ramp(t,b,z1+raise,1);
  const screened=grade<=roadClasses.freight.maxGrade&&raise<=maxRaiseMeters&&!!northRamp&&!!southRamp;
  const blockers=[grade>roadClasses.freight.maxGrade?'deck-grade':null,raise>maxRaiseMeters?'outside-illustrative-raise-budget':null,!northRamp?'north-ramp':null,!southRamp?'south-ramp':null].filter(Boolean);
  candidates.push({type:'bridge-or-raised-causeway',northCell:a,southCell:b,spanCells,spanMeters:span,deckGrade:round(grade),deckRaiseMeters:round(raise),headClearance:round(clearance+raise),groundMargin:round(groundMargin+raise),northRamp,southRamp,screened,blockers,legalEdge:false,built:false,score:distance(t,market,northRamp?.groundCell??a)+span+distance(t,southRamp?.groundCell??b,south)+raise*10});
 }
 return candidates.sort((a,b)=>Number(b.screened)-Number(a.screened)||a.score-b.score||a.northCell-b.northCell);
}
export function landing(t,river,quay){
 const q=t.cells[quay],ys=river[q.x];
 if(!ys.length)return {status:'no-waterway-candidate',fromCell:quay,waterCell:null,navigation:'not-established',legalEdge:false,built:false};
 const waterCell=Math.min(...ys)*t.width+q.x;
 const bank=endpoints(t,river,q.x);
 if(!bank)return {status:'no-bank-candidate',fromCell:quay,waterCell,navigation:'not-established',legalEdge:false,built:false};
 const head=t.river?.find(v=>v.cell===waterCell)?.head;
 if(!Number.isFinite(head))return {status:'hydrology-unresolved',fromCell:quay,waterCell,bankCell:bank.a,navigation:'not-established',legalEdge:false,built:false};
 const approach=shortRoad(t,quay,bank.a);
 return {status:ok(approach)?'roadhead-candidate-landing-unresolved':'roadhead-unresolved',fromCell:quay,bankCell:bank.a,waterCell,approach:roadSummary(approach),shoreRunMeters:distance(t,bank.a,waterCell),bankAboveConditionedHead:round(t.cells[bank.a].elevation-head),navigation:'not-established',floodClearance:'not-established',legalEdge:false,built:false};
}
// Transpose the screening frame only; road solving stays in original terrain.
export function transposeCrossingFrame(t){
 const toOriginal=i=>(i%t.height)*t.width+Math.floor(i/t.height);
 const toTransposed=i=>(i%t.width)*t.height+Math.floor(i/t.width);
 const terrain={...t,width:t.height,height:t.width,cells:Array.from({length:t.cells.length},(_,i)=>{const c=t.cells[toOriginal(i)];return {...c,x:c.y,y:c.x};}),river:t.river?.map(r=>({...r,cell:toTransposed(r.cell)}))};
 return {terrain,toOriginal,toTransposed};
}
export function orientedCrossingCandidates(t,from,to,policy){
 const orientation=policy.orientation??'north-south';
 if(!['north-south','east-west','auto'].includes(orientation))throw Error('Unsupported crossing orientation');
 const result=[];
 for(const axis of orientation==='auto'?['north-south','east-west']:[orientation]){
  const frame=axis==='east-west'?transposeCrossingFrame(t):{terrain:t,toOriginal:i=>i,toTransposed:i=>i};
  const a=frame.toTransposed(from),b=frame.toTransposed(to),reverse=Math.floor(a/frame.terrain.width)>Math.floor(b/frame.terrain.width);
  const ramp=r=>r&&({...r,groundCell:frame.toOriginal(r.groundCell),abutmentCell:frame.toOriginal(r.abutmentCell)});
  for(const c of crossingCandidates(frame.terrain,bankColumns(frame.terrain),reverse?b:a,reverse?a:b,policy)){
   const first=reverse?c.southRamp:c.northRamp,last=reverse?c.northRamp:c.southRamp;
   result.push({...c,orientation:axis,northCell:frame.toOriginal(reverse?c.southCell:c.northCell),southCell:frame.toOriginal(reverse?c.northCell:c.southCell),spanCells:(reverse?[...c.spanCells].reverse():c.spanCells).map(frame.toOriginal),northRamp:ramp(first),southRamp:ramp(last)});
  }
 }
 return result.sort((a,b)=>Number(b.screened)-Number(a.screened)||a.score-b.score||a.northCell-b.northCell||a.southCell-b.southCell);
}

export function screenRegionalApproach(t,{fromCell:market,toCell:south,identity={},policy=null,maxEvaluations=4}){
 if(!dry(t.cells[market])||!dry(t.cells[south]))throw Error('Infeasible regional approach endpoints');
 if(!Number.isInteger(maxEvaluations)||maxEvaluations<0)throw Error('Invalid crossing evaluation budget');
 const river=bankColumns(t);
 const direct=shortRoad(t,market,south);
 const crossingOptions=policy===null?[]:policy.orientation?orientedCrossingCandidates(t,market,south,policy):crossingCandidates(t,river,market,south,policy);
 const evaluated=[];let crossing=null;
 if(!ok(direct))for(const c of crossingOptions.filter(v=>v.screened).slice(0,maxEvaluations)){
  const before=shortRoad(t,market,c.northRamp.groundCell),after=shortRoad(t,c.southRamp.groundCell,south);
  const candidate={...c,northApproach:roadSummary(before),southApproach:roadSummary(after),status:ok(before)&&ok(after)?'explicit-construction-candidate':'approach-unresolved'};
  evaluated.push(candidate);
  if(candidate.status==='explicit-construction-candidate'){crossing=candidate;break;}
 }
 const southApproach={...identity,boundaryCell:south,status:ok(direct)?'development-candidate':crossing?'explicit-construction-candidate':'construction-or-relocation-needed',direct:roadSummary(direct),crossing,legalEdge:false};
 return {approach:southApproach,crossingScreen:{screened:crossingOptions.filter(v=>v.screened).length,considered:crossingOptions.length,evaluated,rejected:crossingOptions.filter(v=>!v.screened).slice(0,3)}};
}
