import {validateBrasshavenDetail} from './brasshavenDetailPilot.mjs';
// Route-chainage diagnostics. Join only explicitly identified common anchors;
// never join intersecting geometry or extend an outdoor threshold indoors.
const EPS=0.000002;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const round=n=>Math.round(n*100)/100;
function chainage(points,q){
 let start=0,hits=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=distance(a,b);
  if(d<=0)throw Error('Degenerate route segment');
  const f=Math.max(0,Math.min(1,((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/(d*d)));
  if(distance(q,[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])])<EPS)hits.push(start+d*f);
  start+=d;
 }
 const distinct=hits.sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>EPS);
 return distinct.length===1?distinct[0]:null;
}
function graph(routes,destinations,allowed){
 const links=new Map(),nodes=new Map();
 const add=(a,b,d,id)=>{if(!links.has(a))links.set(a,[]);if(!links.has(b))links.set(b,[]);links.get(a).push({to:b,d,id});links.get(b).push({to:a,d,id});};
 for(const r of routes.filter(r=>allowed(r))){
  const points=[{s:0,id:'anchor:'+r.from},{s:r.length,id:'anchor:'+r.to},...destinations.filter(d=>d.routeId===r.id&&d.chainageMeters!==null).map(d=>({s:d.chainageMeters,id:d.id}))].sort((a,b)=>a.s-b.s||a.id.localeCompare(b.id));
  const distinct=[];
  for(const p of points){
   const prior=distinct.at(-1);
   if(prior&&Math.abs(p.s-prior.s)<EPS){nodes.set(p.id,prior.id);continue}
   distinct.push(p);nodes.set(p.id,p.id);
  }
  // A destination coincident with an endpoint must resolve to the anchor ID
  // even if its lexical ID sorts first.
  for(const p of points.filter(p=>p.id.startsWith('anchor:'))){
   const d=distinct.find(d=>Math.abs(d.s-p.s)<EPS);
   if(d.id!==p.id){for(const [k,v] of nodes)if(v===d.id)nodes.set(k,p.id);d.id=p.id;}
  }
  for(let i=1;i<distinct.length;i++)add(distinct[i-1].id,distinct[i].id,distinct[i].s-distinct[i-1].s,r.id);
 }
 return {links,nodes};
}
function path(g,a,b){
 const start=g.nodes.get(a),end=g.nodes.get(b);
 if(start===undefined||end===undefined)return null;
 const best=new Map([[start,0]]),prev=new Map(),count=new Map([[start,1]]),pending=new Set([start]);
 while(pending.size){
  let i=null;for(const j of pending)if(i===null||best.get(j)<best.get(i))i=j;
  pending.delete(i);
  for(const e of g.links.get(i)??[]){
   const d=best.get(i)+e.d,old=best.get(e.to)??Infinity;
   if(d<old-EPS){best.set(e.to,d);prev.set(e.to,{from:i,id:e.id});count.set(e.to,count.get(i));pending.add(e.to)}
   else if(Math.abs(d-old)<EPS)count.set(e.to,Math.min(2,(count.get(e.to)??0)+count.get(i)));
  }
 }
 if(!best.has(end))return null;
 const ids=[];for(let i=end;i!==start;){const p=prev.get(i);ids.unshift(p.id);i=p.from;}
 const routeIds=ids.filter((id,i)=>i===0||id!==ids[i-1]);
 return {roadMeters:round(best.get(end)),routeIds,turningUnresolved:routeIds.length>1,equalShortestCandidates:count.get(end)>1};
}
export function deriveUrbanCirculation(detail){
 validateBrasshavenDetail(detail);
 const s=detail.spatial,t=s.terrain,m=t.cellMeters;
 const anchors=new Map(s.anchors.map(a=>[a.id,[a.cell%t.width,Math.floor(a.cell/t.width)]]));
 const portals=new Map(s.portals.map(p=>[p.id,p]));
 const routes=s.routes.map(r=>{
  const p=portals.get(r.id);
  if(!p||p.from!==r.from||p.to!==r.to||p.legalEdge!==false||r.legalEdge!==false||!anchors.has(r.from)||!anchors.has(r.to)||distance(r.points[0],anchors.get(r.from))>EPS||distance(r.points.at(-1),anchors.get(r.to))>EPS)throw Error('Invalid route anchor evidence');
  return {...r,scope:p.kind,length:r.points.slice(1).reduce((n,b,i)=>n+distance(r.points[i],b)*m,0)};
 });
 const byId=new Map(routes.map(r=>[r.id,r]));
 const destinations=detail.parcels.filter(p=>p.groupId!==null||['market-open-space','industrial-yard','freight-staging-yard'].includes(p.kind)).map(p=>{
  const r=byId.get(p.access.routeId),c=r?chainage(r.points,p.access.roadPoint):null;
  return {id:p.id,kind:p.kind,groupId:p.groupId,routeId:p.access.routeId,scope:r?.scope??null,chainageMeters:c===null?null:c*m,localMeters:p.access.lengthMeters,status:c===null?'attachment-unresolved':'screened-seed-approach',legalEdge:false};
 });
 // Keep the outdoor endpoint separate from the destination beyond it.
 for(const r of routes.filter(r=>r.scope!=='district-crossing'))destinations.push({id:'threshold:'+r.to,kind:r.scope,groupId:null,routeId:r.id,scope:r.scope,chainageMeters:r.length,localMeters:0,status:'outdoor-threshold-only',legalEdge:false});
 const raw=graph(routes,destinations,()=>true),scoped=graph(routes,destinations,r=>r.scope==='district-crossing');
 const pairs=[];
 for(let i=0;i<destinations.length;i++)for(let j=i+1;j<destinations.length;j++){
  const a=destinations[i],b=destinations[j],missing=a.chainageMeters===null||b.chainageMeters===null;
  const full=missing?null:path(raw,a.id,b.id),limited=missing?null:path(scoped,a.id,b.id);
  const outOfScope=a.scope!=='district-crossing'||b.scope!=='district-crossing';
  const result=p=>p?{...p,localMeters:round(a.localMeters+b.localMeters),totalMeters:round(p.roadMeters+a.localMeters+b.localMeters)}:null;
  pairs.push({from:a.id,to:b.id,raw:result(full),scoped:result(limited),status:missing?'attachment-unresolved':outOfScope?'outside-district-scope':limited?'district-approach-candidate':'no-scoped-path',canonical:false,legalEdge:false});
 }
 return {schema:'development-urban-circulation-v1',sourceCommits:s.sourceCommits,seed:s.seed,alignment:s.alignment,coverage:'partial',destinations,pairs,interiorGroups:detail.groups.filter(g=>g.originalApproach.cell===null).map(g=>({id:g.id,placeId:g.placeId,poiIds:g.poiIds,attachment:null,status:'interior-connection-unresolved'})),unattachedGroups:detail.groups.filter(g=>g.originalApproach.cell!==null&&g.parcelId===null).map(g=>g.id),canonical:false,legalEdge:false};
}
export function validateUrbanCirculation(detail,p){
 if(JSON.stringify(deriveUrbanCirculation(detail))!==JSON.stringify(p))throw Error('Urban circulation evidence mismatch');
 return true;
}
