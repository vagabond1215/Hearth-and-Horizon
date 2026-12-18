// Development-only metric road projection. No runtime grants.
import {inspectCorridor} from './engineeredRoadPilot.mjs';
import {roadClasses} from './practicalRoadPilot.mjs';
const EPS=1e-6;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const len=a=>Math.hypot(...a);
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
export function metricPoint(frame,p,convention='center'){
 if(!point(p)||!point(frame.originMeters)||!Number.isFinite(frame.cellMeters)||frame.cellMeters<=0||!['center','corner'].includes(convention))throw Error('Invalid metric frame');
 return p.map((v,i)=>frame.originMeters[i]+(v+(convention==='center'?.5:0))*frame.cellMeters);
}
export function buildRoadNetwork(routes){
 const ids=new Set(),pieces=[],diagnostics=[];
 for(const r of [...routes].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  if(typeof r.id!=='string'||!r.id||ids.has(r.id)||!Array.isArray(r.points)||r.points.length<2||!r.points.every(point)||!Object.hasOwn(roadClasses,r.roadClass))throw Error('Invalid route');
  ids.add(r.id);
  for(let i=1;i<r.points.length;i++){
   const a=r.points[i-1],b=r.points[i];if(len(sub(b,a))<=EPS)throw Error('Degenerate segment');
   pieces.push({r,i,a,b,cuts:[0,1]});
  }
 }
 for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
  const a=pieces[i],b=pieces[j],u=sub(a.b,a.a),v=sub(b.b,b.a),w=sub(b.a,a.a),d=cross(u,v);
  if(Math.abs(d)<=1e-12*len(u)*len(v)){
   if(Math.abs(cross(w,u))/len(u)<=EPS){
    const t=dot(w,u)/dot(u,u),s=dot(sub(b.b,a.a),u)/dot(u,u);
    if(a.r.level===b.r.level){
     const lo=Math.max(0,Math.min(t,s)),hi=Math.min(1,Math.max(t,s));
     if(hi-lo>EPS/len(u))diagnostics.push({kind:'overlap-unresolved',routes:[a.r.id,b.r.id]});
     for(const f of [t,s])if(f>=0&&f<=1)a.cuts.push(f);
     for(const q of [a.a,a.b]){const f=dot(sub(q,b.a),v)/dot(v,v);if(f>=0&&f<=1)b.cuts.push(f);}
    }
   }continue;
  }
  const t=cross(w,v)/d,s=cross(w,u)/d;
  if(t<0||t>1||s<0||s>1)continue;
  if(a.r.level!==b.r.level){diagnostics.push({kind:'grade-separated-crossing',routes:[a.r.id,b.r.id]});continue;}
  a.cuts.push(t);b.cuts.push(s);
 }
 const nodes=[],segments=[];
 function node(p,level){
  let n=nodes.find(n=>n.level===level&&len(sub(n.pointMeters,p))<=EPS);
  if(!n){n={id:'node-'+nodes.length,pointMeters:p,level,incidentSegmentIds:[],turningStatus:'unresolved'};nodes.push(n);}return n;
 }
 for(const p of pieces){
  const u=sub(p.b,p.a),cuts=p.cuts.sort((a,b)=>a-b).filter((v,i,a)=>!i||(v-a[i-1])*len(u)>EPS);
  for(let k=1;k<cuts.length;k++){
   const a=node(p.a.map((v,i)=>v+cuts[k-1]*u[i]),p.r.level),b=node(p.a.map((v,i)=>v+cuts[k]*u[i]),p.r.level);
   if(a===b)continue;
   const id='segment-'+segments.length;
   segments.push({id,sourceRouteId:p.r.id,fromNodeId:a.id,toNodeId:b.id,centerlineMeters:[a.pointMeters,b.pointMeters],physicalClass:p.r.roadClass,hierarchyRole:p.r.role??'primary',widthMeters:roadClasses[p.r.roadClass].widthMeters,legalEdge:false});
   a.incidentSegmentIds.push(id);b.incidentSegmentIds.push(id);
  }
 }
 return {canonical:false,nodes,segments,diagnostics,status:diagnostics.some(d=>d.kind==='overlap-unresolved')?'unresolved':'candidate'};
}
// Provisional development thresholds. Savings are relative to the previous
// shortest path. The overlap limit excludes short shared junction approaches.
export const shortcutDefaults=Object.freeze({
 minSavingsMeters:10,minSavingsFraction:0.15,maxParallelDegrees:15,minOverlapMeters:10
});

// Clip a candidate against each finite road strip expanded by its own half
// width. Merge intervals in arc length so split roads count only once.
export function corridorOverlap(network,candidate,options={}){
 const {maxParallelDegrees,minOverlapMeters}={...shortcutDefaults,...options};
 if(!Number.isFinite(maxParallelDegrees)||maxParallelDegrees<0||maxParallelDegrees>=90||
    !Number.isFinite(minOverlapMeters)||minOverlapMeters<=0)throw Error('Invalid corridor thresholds');
 const cosine=Math.cos(maxParallelDegrees*Math.PI/180);
 const intervals=[],width=roadClasses[candidate.roadClass].widthMeters;
 const levels=new Map(network.nodes.map(n=>[n.id,n.level]));
 let offset=0;
 for(let i=1;i<candidate.points.length;i++){
  const a=candidate.points[i-1],delta=sub(candidate.points[i],a);
  const length=len(delta),u=delta.map(x=>x/length);
  for(const s of network.segments){
   if(levels.get(s.fromNodeId)!==candidate.level)continue;
   const [b,c]=s.centerlineMeters,v=sub(c,b),span=len(v),axis=v.map(x=>x/span);
   const along=dot(u,axis);
   if(Math.abs(along)+1e-12<cosine||Math.abs(along)<1e-12)continue;
   const w=sub(a,b),radius=(width+s.widthMeters)/2;
   const start=-dot(w,axis)/along,end=start+span/along;
   let lo=Math.max(0,Math.min(start,end)),hi=Math.min(length,Math.max(start,end));
   const side=cross(axis,w),rate=cross(axis,u);
   if(Math.abs(rate)<1e-12){
    if(Math.abs(side)>=radius)continue;
   }else{
    const x=(-radius-side)/rate,y=(radius-side)/rate;
    lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
   }
   if(hi-lo>EPS)intervals.push({start:offset+lo,end:offset+hi,route:s.sourceRouteId});
  }
  offset+=length;
 }
 let start=0,end=0,longestMeters=0;
 for(const interval of intervals.sort((a,b)=>a.start-b.start)){
  if(end===0||interval.start>end+EPS)start=interval.start;
  end=Math.max(end,interval.end);
  longestMeters=Math.max(longestMeters,end-start);
 }
 return {longestMeters,routeIds:[...new Set(intervals.map(i=>i.route))].sort(),redundant:longestMeters>=minOverlapMeters};
}

// Dijkstra on the small, undirected physical graph before inserting the chord.
// Only existing vertices are eligible. A disconnected pair has no savings.
function pathMeters(network,candidate){
 const endpoint=p=>network.nodes.find(n=>n.level===candidate.level&&len(sub(n.pointMeters,p))<=EPS);
 const from=endpoint(candidate.points[0]),to=endpoint(candidate.points.at(-1));
 if(!from||!to)return null;
 const remaining=new Set(network.nodes.map(n=>n.id)),dist=new Map([[from.id,0]]);
 const adjacent=new Map(network.nodes.map(n=>[n.id,[]]));
 for(const {fromNodeId:a,toNodeId:b,centerlineMeters:[p,q]} of network.segments){
  const meters=len(sub(p,q));
  adjacent.get(a).push([b,meters]);adjacent.get(b).push([a,meters]);
 }
 while(remaining.size){
  let id,best=Infinity;
  for(const key of remaining)if(dist.get(key)<best){id=key;best=dist.get(key);}
  if(!id)return null;
  if(id===to.id)return best;
  remaining.delete(id);
  for(const [next,cost] of adjacent.get(id)){
   if(best+cost<(dist.get(next)??Infinity))dist.set(next,best+cost);
  }
 }
 return null;
}

export function assessShortcut(network,candidate,options={}){
 const policy={...shortcutDefaults,...options};
 if(!Number.isFinite(policy.minSavingsMeters)||policy.minSavingsMeters<0||
    !Number.isFinite(policy.minSavingsFraction)||policy.minSavingsFraction<0||policy.minSavingsFraction>1){
  throw Error('Invalid savings thresholds');
 }
 const existingMeters=pathMeters(network,candidate);
 const candidateMeters=candidate.points.slice(1).reduce((sum,p,i)=>sum+len(sub(p,candidate.points[i])),0);
 const savingsMeters=existingMeters===null?null:existingMeters-candidateMeters;
 const savingsFraction=existingMeters?savingsMeters/existingMeters:null;
 const overlap=corridorOverlap(network,candidate,policy);
 const reason=existingMeters===null?'disconnected-endpoints':
  overlap.redundant?'redundant-corridor':
  savingsMeters<policy.minSavingsMeters||savingsFraction<policy.minSavingsFraction?'insufficient-savings':null;
 return {existingMeters,candidateMeters,savingsMeters,savingsFraction,overlap,reason};
}

// Secondary proposals are restricted to a single district. Conservative
// expanded bounding boxes deliberately reject some feasible corridors.
function createProjection(spatial,options){
 const t=spatial.terrain,frame={originMeters:[0,0],cellMeters:t.cellMeters,width:t.width,height:t.height};
 const routes=spatial.routes.map(r=>({id:r.id,roadClass:r.roadClass,level:'ground',points:r.points.map(p=>metricPoint(frame,p))}));
 const rejected=[],owner=new Map(spatial.districts.flatMap(d=>d.cells.map(i=>[i,d.id]))),reserved=new Set(spatial.masks.reserved);
 let network=buildRoadNetwork(routes);
 const accepted=[];
 function consider(r){
  const profile=roadClasses[r.roadClass];let ok=!routes.some(v=>v.id===r.id)&&typeof r.id==='string'&&!!r.id&&Object.hasOwn(roadClasses,r.roadClass)&&Array.isArray(r.points)&&r.points.length>=2&&r.points.every(p=>point(p)&&p[0]>=0&&p[1]>=0&&p[0]<t.width&&p[1]<t.height)&&r.points.slice(1).every((p,i)=>len(sub(p,r.points[i]))>EPS);
  if(ok){
   const pad=.5+profile.widthMeters/(2*t.cellMeters);
   for(let i=1;i<r.points.length&&ok;i++){
    const a=r.points[i-1],b=r.points[i];
    for(let y=Math.ceil(Math.min(a[1],b[1])-pad);y<=Math.floor(Math.max(a[1],b[1])+pad)&&ok;y++)for(let x=Math.ceil(Math.min(a[0],b[0])-pad);x<=Math.floor(Math.max(a[0],b[0])+pad);x++){
     const j=y*t.width+x,c=t.cells[j];
     if(x<0||y<0||x>=t.width||y>=t.height||!c||!r.districtId||owner.get(j)!==r.districtId||reserved.has(j)||c.flood||c.suitability<=0||c.slope>=22||['sea','river','wetland','cliff'].includes(c.kind)){ok=false;break;}
    }
   }
   if(ok)ok=!!inspectCorridor(t,r.points,{maxGrade:profile.maxGrade,widthMeters:profile.widthMeters,stepMeters:1});
  }
  if(!ok){rejected.push({id:r.id,reason:'corridor-or-district-screen'});return false;}
  const candidate={id:r.id,roadClass:r.roadClass,level:'ground',role:'secondary',points:r.points.map(p=>metricPoint(frame,p))};
  const assessment={centerlineMeters:candidate.points,...assessShortcut(network,candidate,options)};
  if(assessment.reason){rejected.push({id:r.id,...assessment});return false;}
  const trial=buildRoadNetwork([...routes,candidate]);
  if(trial.diagnostics.some(d=>d.kind==='overlap-unresolved'&&d.routes.includes(r.id))){
   rejected.push({id:r.id,...assessment,reason:'overlap-unresolved'});return false;
  }
  network=trial;
  routes.push(candidate);
  accepted.push({id:r.id,...assessment});
  return true;
 }
 const finish=()=>({...network,frame,accepted,rejected,sourceRoutes:routes,sourceCommits:spatial.sourceCommits});
 return {consider,finish};
}

export function projectRoadNetwork(spatial,proposals=[],options={}){
 const projection=createProjection(spatial,options);
 for(const proposal of proposals)projection.consider(proposal);
 return projection.finish();
}

// Bounded deterministic chord proposals between existing primary vertices.
// These are optional circulation candidates, not new authored connections.
export function planSecondaryRoads(spatial,{perDistrict=2,maxTrials=40,...options}={}){
 const policy={...shortcutDefaults,...options};
 const projection=createProjection(spatial,policy);
 const t=spatial.terrain,owner=new Map(spatial.districts.flatMap(d=>d.cells.map(i=>[i,d.id]))),out=[];
 const vertices=spatial.routes.flatMap(r=>r.points.map((p,i)=>({p,route:r.id,i})));
 for(const d of spatial.districts){
  const local=vertices.filter(({p})=>owner.get(Math.round(p[1])*t.width+Math.round(p[0]))===d.id);
  const pairs=[];
  for(let i=0;i<local.length;i++)for(let j=i+1;j<local.length;j++){
   const a=local[i],b=local[j],distance=len(sub(a.p,b.p))*t.cellMeters;
   if(a.route===b.route||distance<25||distance>90)continue;
   pairs.push({a,b,distance});
  }
  pairs.sort((a,b)=>a.distance-b.distance);
  let accepted=0;
  for(const [i,pair] of pairs.slice(0,maxTrials).entries()){
   if(accepted>=perDistrict)break;
   const proposal={id:'secondary:'+d.id+':'+i,roadClass:'local',districtId:d.id,points:[pair.a.p,pair.b.p]};
   if(!projection.consider(proposal))continue;
   out.push(proposal);accepted++;
  }
 }
 return {proposals:out,network:projection.finish(),policy};
}

export function proposeSecondaryRoads(spatial,options){
 return planSecondaryRoads(spatial,options).proposals;
}
