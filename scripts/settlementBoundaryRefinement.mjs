export function refineRoadEdges(n,sp){
 if(n.canonical!==false||sp.canonical!==false||n.seed!==sp.seed||n.alignment!==sp.alignment)throw Error("Mismatched candidates");
 const m=sp.terrainSummary.cellMeters,segments=sp.routes.flatMap(r=>r.points.slice(1).map((p,i)=>({id:r.id,a:r.points[i].map(v=>(v+.5)*m),b:p.map(v=>(v+.5)*m)})));
 const areas=n.areas.map(a=>{
 const edits=[];const rings=a.rings.map((ring,ri)=>{
 const v=ring.slice(0,-1),signed=v.reduce((sum,p,i)=>sum+p[0]*v[(i+1)%v.length][1]-p[1]*v[(i+1)%v.length][0],0);
 if(signed<=0||new Set(v.map(p=>p.join(","))).size!==v.length)return ring;
 const out=[];
 for(let i=0;i<v.length;i++){
 const p=v[(i+v.length-1)%v.length],q=v[i],t=v[(i+1)%v.length],dx=q[0]-p[0],dy=q[1]-p[1],ux=t[0]-q[0],uy=t[1]-q[1];
 if(dx*uy-dy*ux<=0||Math.hypot(dx,dy)!==m||Math.hypot(ux,uy)!==m){out.push(q);continue}
 const c=[q[0]-dx*.25,q[1]-dy*.25],d=[q[0]+ux*.25,q[1]+uy*.25],vx=d[0]-c[0],vy=d[1]-c[1];
 const match=segments.find(({a,b})=>{const x=b[0]-a[0],y=b[1]-a[1],len=Math.hypot(x,y);if(len<m||Math.abs(x*vy-y*vx)/(len*Math.hypot(vx,vy))>.2)return false;const z=((q[0]-a[0])*x+(q[1]-a[1])*y)/(len*len);if(z<0||z>1)return false;const dist=Math.abs(x*(q[1]-a[1])-y*(q[0]-a[0]))/len;const side=(vx*(a[1]-c[1])-vy*(a[0]-c[0]));return dist<=2*m&&side<0;});
 if(!match){out.push(q);continue}
 out.push(c,d);edits.push({ring:ri,vertex:i,roadId:match.id,removedAreaM2:m*m/32});
 }
 return [...out,out[0]];
 });
 return {id:a.id,rings,originalAreaM2:a.areaM2,areaM2:a.areaM2-edits.length*m*m/32,edits,status:edits.length?"inward-road-direction-candidate":"original-outline",legalEdge:false};
 });
 return {kind:"development-road-direction-boundaries",canonical:false,legalEdge:false,seed:n.seed,alignment:n.alignment,areas};
}
