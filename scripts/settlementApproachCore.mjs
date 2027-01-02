import {practicalRoad,roadClasses} from './practicalRoadPilot.mjs';
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','lake','wetland','cliff'].includes(c.kind);
const xy=(t,i)=>[i%t.width,Math.floor(i/t.width)];
const distance=(t,a,b)=>Math.hypot(...xy(t,a).map((v,k)=>v-xy(t,b)[k]))*t.cellMeters;
const round=n=>Math.round(n*100)/100;
const ok=r=>r.status==='development-candidate';
export function shortRoad(t,a,b,roadClass='freight'){
 if(a===b)return {status:'development-candidate',roadClass,points:[xy(t,a)],metrics:{length:0,maxGrade:0},warnings:[]};
 return practicalRoad(t,a,b,roadClass);
}
export function roadSummary(r){return {status:r.status,roadClass:r.roadClass,points:r.points??null,length:r.metrics?round(r.metrics.length):null,maxGrade:r.metrics?round(r.metrics.maxGrade):null,warnings:r.warnings??[]};}
export function createAnchorPicker(t,used=new Set()){
 return function pick(x,y,pred=()=>true){
  if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Unknown anchor target');
  let best=-1,score=Infinity;
  for(const [i,c] of t.cells.entries()){
   if(!dry(c)||used.has(i)||!pred(c,i))continue;
   const v=Math.hypot(c.x-x,c.y-y)+c.slope*.25+(100-c.suitability)*.025;
   if(v<score){best=i;score=v;}
  }
  if(best<0)throw Error('No anchor');used.add(best);return best;
 };
}
export function selectApproachAnchors(t,specs,used=new Set()){
 const pick=createAnchorPicker(t,used),selected=new Map();
 return specs.map(spec=>{
  if(!spec.id||!spec.kind||selected.has(spec.id))throw Error('Invalid anchor identity');
  const [x,y]=typeof spec.target==='function'?spec.target(t,selected):spec.target;
  const cell=pick(x,y,(c,i)=>!spec.accept||spec.accept(c,i,t,selected));
  const anchor={id:spec.id,cell,elevation:t.cells[cell].elevation,kind:spec.kind};selected.set(spec.id,anchor);return anchor;
 });
}
export function connectApproachAnchors(t,anchors,connections){
 const byId=new Map(anchors.map(a=>[a.id,a]));
 return connections.map(({from,to,roadClass})=>{
  if(!byId.has(from)||!byId.has(to)||from===to||!Object.hasOwn(roadClasses,roadClass))throw Error('Invalid approach connection');
  return {from,to,...roadSummary(shortRoad(t,byId.get(from).cell,byId.get(to).cell,roadClass)),legalEdge:false};
 });
}
