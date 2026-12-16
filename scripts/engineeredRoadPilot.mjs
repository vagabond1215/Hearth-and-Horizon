// G5c2b experimental road search and circular fillets. No runtime topology changes.
import {inspectAlignment,auditTurns} from './roadAlignmentPilot.mjs';
const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const norm=(x,y)=>{const d=Math.hypot(x,y);return [x/d,y/d]};
const add=(p,v,d)=>[p[0]+v[0]*d,p[1]+v[1]*d];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function searchContinuousRoad(t,start,end,{maxGrade=8,preferredGrade=5}={}){
 if(!Number.isFinite(maxGrade)||maxGrade<=0||!Number.isFinite(preferredGrade)||preferredGrade<0||preferredGrade>maxGrade)throw Error('Invalid grade');
 const w=t.width,h=t.height,xy=i=>[i%w,Math.floor(i/w)];
 if(!Number.isInteger(start)||!Number.isInteger(end)||!t.cells[start]||!t.cells[end]||start===end)return null;
 const sign=Math.sign(t.cells[end].elevation-t.cells[start].elevation),target=sign*preferredGrade;
 const n=t.cells.length*9,d=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),edges=new Map(),heap=[];
 function push(v){let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][0]<=v[0])break;heap[i]=heap[p];i=p;}heap[i]=v;}
 function pop(){const top=heap[0],v=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=v[0])break;heap[i]=heap[j];i=j;}heap[i]=v;}return top;}
 function edge(i,j){const k=i+':'+j;if(!edges.has(k))edges.set(k,inspectAlignment(t,[xy(i),xy(j)],{maxGrade,stepMeters:t.cellMeters}));return edges.get(k);}
 const root=start*9+8;d[root]=0;push([0,root]);let goal=-1;
 while(heap.length){const [g,s]=pop();if(g!==d[s])continue;const i=Math.floor(s/9),heading=s%9;if(i===end){goal=s;break;}const [x,y]=xy(i);
 for(let k=0;k<8;k++){const [dx,dy]=dirs[k],a=x+dx,b=y+dy;if(a<0||b<0||a>=w||b>=h)continue;const j=b*w+a,m=edge(i,j);if(!m)continue;
 const bend=heading===8?0:Math.min(Math.abs(k-heading),8-Math.abs(k-heading));if(bend===4)continue;
 const reverse=sign>0?m.descent:sign<0?m.ascent:0;
 let change=0;if(heading!==8){const [px,py]=dirs[heading],p=(y-py)*w+x-px;change=Math.abs(m.meanGrade-edge(p,i).meanGrade);}
 const cost=m.length*(1+.6*((m.meanGrade-target)/maxGrade)**2+.2*m.gradeDeviation/maxGrade)+reverse*15+bend*bend*3+change;
 const next=j*9+k;if(g+cost<d[next]){d[next]=g+cost;prev[next]=s;push([d[next],next]);}
 }}
 if(goal<0)return null;const points=[];for(let s=goal;s>=0;s=prev[s])points.push(xy(Math.floor(s/9)));points.reverse();
 return {points,metrics:inspectAlignment(t,points,{maxGrade})};
}
export function roundRoad(points,cellMeters,radiusMeters=12,stepMeters=.5){
 if(points.length<2||!Number.isFinite(cellMeters)||cellMeters<=0||!Number.isFinite(stepMeters)||stepMeters<=0||points.some((p,i)=>i&&dist(p,points[i-1])<1e-9))return null;
 const audit=auditTurns(points,cellMeters,radiusMeters);if(!audit.feasible)return null;
 const r=radiusMeters/cellMeters,vertices=[points[0]],arcs=[];
 for(const turn of audit.turns){const i=turn.index,a=points[i-1],b=points[i],c=points[i+1],u=norm(b[0]-a[0],b[1]-a[1]),v=norm(c[0]-b[0],c[1]-b[1]),sign=Math.sign(u[0]*v[1]-u[1]*v[0]);if(!sign)return null;
 const entry=add(b,u,-turn.tangentMeters/cellMeters),exit=add(b,v,turn.tangentMeters/cellMeters),center=add(entry,[-u[1]*sign,u[0]*sign],r),angle=Math.atan2(entry[1]-center[1],entry[0]-center[0]),sweep=sign*turn.angleDegrees*Math.PI/180;
 if(dist(vertices.at(-1),entry)>1e-9)vertices.push(entry);
 const count=Math.ceil(Math.abs(sweep)*radiusMeters/stepMeters);for(let k=1;k<=count;k++){const theta=angle+sweep*k/count;vertices.push(k===count?exit:[center[0]+r*Math.cos(theta),center[1]+r*Math.sin(theta)]);}
 arcs.push({entry,exit,center,radiusMeters,sweepDegrees:sweep*180/Math.PI,switchback:turn.switchback});
 }
 if(dist(vertices.at(-1),points.at(-1))>1e-9)vertices.push(points.at(-1));
 return {points:vertices,arcs};
}
export function inspectCorridor(t,points,{maxGrade=8,widthMeters=3,stepMeters=.5}={}){
 if(!Number.isFinite(widthMeters)||widthMeters<=0)return null;
 const center=inspectAlignment(t,points,{maxGrade,stepMeters});if(!center)return null;
 // Sample parallel strips, including the outer edges; conservative natural-ground
 // screening only, not a surveyed road deck or exact swept polygon.
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],u=norm(b[0]-a[0],b[1]-a[1]),normal=[-u[1],u[0]],count=Math.ceil(widthMeters/stepMeters);
 for(let k=0;k<=count;k++){const offset=(widthMeters*(k/count-.5))/t.cellMeters;if(!inspectAlignment(t,[add(a,normal,offset),add(b,normal,offset)],{maxGrade:1000,stepMeters}))return null;}
 }
 return center;
}
export function engineerRoad(t,start,end,options={}){
 const route=searchContinuousRoad(t,start,end,options);if(!route)return {status:'no-continuous-route'};
 // Remove collinear vertices only; arbitrary shortcutting could introduce grade reversals.
 const p=route.points,knots=[p[0]];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1];if((b[0]-a[0])*(c[1]-b[1])!==(b[1]-a[1])*(c[0]-b[0]))knots.push(b);}knots.push(p.at(-1));
 const rounded=roundRoad(knots,t.cellMeters,options.radiusMeters??12,options.stepMeters??.5);
 if(!rounded)return {status:'turn-space-unresolved',route,knots};
 const metrics=inspectCorridor(t,rounded.points,options);
 return metrics?{status:'sampled-corridor-pass',route,knots,rounded,metrics}:{status:'rounded-grade-or-clearance-failed',route,knots,rounded};
}
