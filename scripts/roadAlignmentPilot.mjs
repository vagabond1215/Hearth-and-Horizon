// Development-only terrain-following alignment. Coordinates are sample-center units.
import {routeGradeAware} from './roadGradePilot.mjs';
const EPS=1e-8;
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['river','sea','lake','wetland','cliff'].includes(c.kind);
function sample(t,x,y){
 const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
 if(x<0||y<0||x>t.width-1||y>t.height-1)return null;
 const points=[[a,b,(1-u)*(1-v)],[a+1,b,u*(1-v)],[a,b+1,(1-u)*v],[a+1,b+1,u*v]].filter(p=>p[2]>EPS);
 if(points.some(([i,j])=>i>=t.width||j>=t.height||!dry(t.cells[j*t.width+i])))return null;
 return points.reduce((z,[i,j,w])=>z+t.cells[j*t.width+i].elevation*w,0);
}
export function inspectAlignment(t,points,{maxGrade=8,stepMeters=1}={}){
 if(!Number.isFinite(maxGrade)||maxGrade<=0||!Number.isFinite(stepMeters)||stepMeters<=0||!Number.isFinite(t.cellMeters)||t.cellMeters<=0||points.length<2)return null;
 const profile=[];let length=0,ascent=0,descent=0,peak=0,weighted=0,squares=0,gradeChange=0,lastGrade=null;
 for(let k=1;k<points.length;k++){
 const [x,y]=points[k-1],[a,b]=points[k],run=t.cellMeters*Math.hypot(a-x,b-y);
 if(!Number.isFinite(run)||run<=EPS)return null;
 // Split at every crossed grid line; along each piece bilinear elevation is
 // quadratic, so its derivative extrema occur at the endpoints.
 const cuts=[0,1];for(const [p,q] of [[x,a],[y,b]])if(p!==q)for(let n=Math.floor(Math.min(p,q))+1;n<Math.max(p,q);n++)cuts.push((n-p)/(q-p));
 const count=Math.ceil(run/stepMeters);for(let j=1;j<count;j++)cuts.push(j/count);
 cuts.sort((a,b)=>a-b);const unique=cuts.filter((v,i)=>!i||v-cuts[i-1]>EPS);
 const z=f=>sample(t,x+(a-x)*f,y+(b-y)*f);
 if(!profile.length){const e=z(0);if(e===null)return null;profile.push({distance:0,elevation:e});}
 for(let j=1;j<unique.length;j++){const f=unique[j-1],g=unique[j],e0=z(f),e1=z(g),mid=z((f+g)/2);if([e0,e1,mid].some(e=>e===null))return null;
 const d=run*(g-f),rise=e1-e0,grade=100*rise/d;
 const left=100*(4*mid-3*e0-e1)/d,right=100*(3*e1+e0-4*mid)/d;
 const local=Math.max(Math.abs(left),Math.abs(right));if(local>maxGrade+EPS)return null;
 peak=Math.max(peak,local);ascent+=Math.max(0,rise);descent+=Math.max(0,-rise);weighted+=grade*d;squares+=d*(grade*grade+(right-left)**2/12);
 if(lastGrade!==null)gradeChange+=Math.abs(left-lastGrade);gradeChange+=Math.abs(right-left);lastGrade=right;
 length+=d;profile.push({distance:length,elevation:e1});
 }
 }
 const meanGrade=weighted/length;
 return {length,ascent,descent,maxGrade:peak,meanGrade,gradeDeviation:Math.sqrt(Math.max(0,squares/length-meanGrade**2)),gradeChange,profile};
}
function turn(a,b,c){const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))));}
export function auditTurns(points,cellMeters,radiusMeters=12){
 if(!Number.isFinite(radiusMeters)||radiusMeters<=0)throw Error('Invalid radius');
 const turns=[];let previous=0,feasible=true;
 for(let i=1;i<points.length-1;i++){const angle=turn(points[i-1],points[i],points[i+1]),tangent=radiusMeters*Math.tan(angle/2),span=cellMeters*Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);if(previous+tangent>span+EPS)feasible=false;previous=tangent;if(angle>EPS)turns.push({index:i,angleDegrees:angle*180/Math.PI,tangentMeters:tangent,switchback:angle>=Math.PI/2});}
 if(points.length>1&&previous>cellMeters*Math.hypot(points.at(-1)[0]-points.at(-2)[0],points.at(-1)[1]-points.at(-2)[1])+EPS)feasible=false;
 return {radiusMeters,feasible,turns};
}
export function simplifyAlignment(t,points,options={}){
 const baseline=inspectAlignment(t,points,options);if(!baseline)return null;
 const result=[points[0]];let i=0;
 while(i<points.length-1){let j=points.length-1;for(;j>i+1;j--){const direct=inspectAlignment(t,[points[i],points[j]],options);if(!direct)continue;const old=inspectAlignment(t,points.slice(i,j+1),options);if(direct.ascent+direct.descent<=old.ascent+old.descent+EPS&&direct.gradeDeviation<=old.gradeDeviation+EPS)break;}result.push(points[j]);i=j;}
 const metrics=inspectAlignment(t,result,options);return {points:result,metrics,turns:auditTurns(result,t.cellMeters,options.radiusMeters??12)};
}
export function compareAlignment(t,start,end,options={}){
 const raw=routeGradeAware(t,start,end,options.maxGrade??8);
 if(!raw)return {status:'no-grid-route'};
 const points=raw.cells.map(i=>[i%t.width,Math.floor(i/t.width)]);
 const candidate=simplifyAlignment(t,points,options);
 return candidate?{status:candidate.turns.feasible?'radius-space-available':'turn-radius-unresolved',...candidate}:{status:'interpolated-grade-or-clearance-failed',grid:raw};
}
