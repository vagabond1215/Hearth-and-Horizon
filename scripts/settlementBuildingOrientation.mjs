import {validateBrasshavenDetail} from './brasshavenDetailPilot.mjs';
// Sample-center coordinates inherited from the native detail fixture.
// Equal-area orientation study, not architectural approval or an indoor link.
const EPS=1e-8;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const len=a=>Math.hypot(...a);
const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
const norm=a=>a.map(v=>v/len(a));
const area=p=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-a[1]*b[0]},0))/2;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const rnd=n=>Number(n.toFixed(6));
function inside(poly,p){
 if(poly.length<3||area(poly)<=EPS)throw Error('Invalid parcel polygon');
 const turns=poly.map((a,i)=>cross(a,poly[(i+1)%poly.length],poly[(i+2)%poly.length]));
 if(!turns.every(v=>v>EPS)&&!turns.every(v=>v<-EPS))throw Error('Nonconvex parcel polygon');
 return poly.every((a,i)=>cross(a,poly[(i+1)%poly.length],p)*Math.sign(turns[0])>=-EPS);
}
function front(foot,door){
 if(foot.length!==4)throw Error('Unsupported control footprint');
 const edges=foot.map((a,i)=>[a,foot[(i+1)%4]]);
 const found=edges.filter(([a,b])=>len(sub(mid(a,b),door))<EPS);
 if(found.length!==1)throw Error('Missing centered entrance wall');
 const [a,b]=found[0],span=len(sub(b,a)),center=mid(foot[0],foot[2]),back=sub(center,door),depth=2*len(back);
 if(span<=EPS||depth<=EPS||Math.abs(dot(norm(sub(b,a)),norm(back)))>EPS||Math.abs(area(foot)-span*depth)>EPS)throw Error('Invalid control rectangle');
 return {span,depth,normal:norm(back).map(v=>-v)};
}
export function deriveBuildingOrientation(detail,{policy='approach-aligned'}={}){
 if(!['axis-control','approach-aligned'].includes(policy))throw Error('Unknown building orientation policy');
 validateBrasshavenDetail(detail);
 const m=detail.spatial.terrain.cellMeters,structures=[],openPlots=[];
 for(const p of detail.parcels){
  if(!p.footprint){openPlots.push({parcelId:p.id,kind:p.kind,status:'no-source-footprint'});continue}
  const door=p.access.doorPoint,approach=norm(sub(p.access.roadPoint,door)),old=front(p.footprint,door);
  if(!p.footprint.every(v=>inside(p.polygon,v))||dot(old.normal,approach)<=EPS)throw Error('Invalid source entrance geometry');
  const side=[-approach[1],approach[0]];
  const point=(u,v)=>door.map((d,i)=>d+side[i]*u-approach[i]*v);
  const aligned=[point(-old.span/2,0),point(old.span/2,0),point(old.span/2,old.depth),point(-old.span/2,old.depth)];
  const proposed=policy==='axis-control'?p.footprint:aligned;
  const fits=proposed.every(v=>inside(p.polygon,v));
  const footprint=fits?proposed.map(v=>v.map(rnd)):null;
  const angle=policy==='axis-control'?Math.acos(Math.min(1,Math.max(-1,dot(old.normal,approach))))*180/Math.PI:0;
  structures.push({parcelId:p.id,groupId:p.groupId,kind:p.kind,footprint,requestedAreaM2:rnd(old.span*old.depth*m*m),achievedAreaM2:fits?rnd(area(proposed)*m*m):0,entrance:{point:door,sourceRouteId:p.access.routeId,sourceApproach:p.access.points,physicalOpeningWidthM:null,interiorAttachment:null,legalEdge:false},alignmentErrorDegrees:fits?rnd(angle):null,status:fits?'candidate':'parcel-containment-unresolved',occupancy:'unassigned',construction:'unbuilt-candidate',canonical:false,legalEdge:false});
 }
 return {schema:'development-building-orientation-v1',policy,seed:detail.seed,alignment:detail.alignment,frame:{unit:'sample-center',cellMeters:m},structures,openPlots,interiorGroups:detail.groups.filter(g=>g.originalApproach.cell===null).map(g=>({id:g.id,attachment:null})),canonical:false,legalEdge:false};
}
export function validateBuildingOrientation(detail,result){
 if(!result||JSON.stringify(deriveBuildingOrientation(detail,{policy:result.policy}))!==JSON.stringify(result))throw Error('Building orientation evidence mismatch');
 return true;
}
