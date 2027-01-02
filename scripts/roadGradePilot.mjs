// G5c isolated road feasibility pilot; no canonical or runtime changes.
export function routeGradeAware(t,start,end,maxGrade=8){
 const {width:w,height:h,cellMeters:m,cells}=t;
 if(!Number.isFinite(maxGrade)||maxGrade<=0||!Number.isFinite(m)||m<=0)throw Error('Invalid road parameters');
 const dry=i=>{const c=cells[i];return c&&c.suitability>0&&!c.flood&&c.slope<22&&!['river','sea','lake','wetland','cliff'].includes(c.kind)};
 if(!dry(start)||!dry(end))return null;
 const d=new Float64Array(cells.length).fill(Infinity),prev=new Int32Array(cells.length).fill(-1),pending=new Set([start]);d[start]=0;
 while(pending.size){let i=-1,g=Infinity;for(const j of pending)if(d[j]<g){i=j;g=d[j]}pending.delete(i);if(i===end)break;
 const x=i%w,y=Math.floor(i/w);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy;if(a<0||a>=w||b<0||b>=h)continue;const j=b*w+a;if(!dry(j)||dx&&dy&&(!dry(y*w+a)||!dry(b*w+x)))continue;
 const length=m*Math.hypot(dx,dy),grade=100*Math.abs(cells[j].elevation-cells[i].elevation)/length;if(grade>maxGrade+1e-9)continue;
 const cost=length*(1+2*(grade/maxGrade)**2+.15*(cells[i].slope+cells[j].slope)/44);
 if(g+cost<d[j]){d[j]=g+cost;prev[j]=i;pending.add(j)}
 }}
 if(!Number.isFinite(d[end]))return null;
 const path=[];for(let i=end;i!==-1;i=prev[i])path.push(i);path.reverse();
 return {cells:path,...measureRoad(t,path)};
}
export function measureRoad(t,path){
 let length=0,ascent=0,descent=0,maxGrade=0,diagonals=0;
 for(let k=1;k<path.length;k++){const a=t.cells[path[k-1]],b=t.cells[path[k]],dx=b.x-a.x,dy=b.y-a.y,run=t.cellMeters*Math.hypot(dx,dy),rise=b.elevation-a.elevation;length+=run;ascent+=Math.max(0,rise);descent+=Math.max(0,-rise);maxGrade=Math.max(maxGrade,100*Math.abs(rise)/run);if(dx&&dy)diagonals++}
 return {length,ascent,descent,maxGrade,diagonals};
}
export function auditRoads(coast){
 return coast.routes.map(r=>({from:r.from,to:r.to,original:measureRoad(coast.terrain,r.cells),alternatives:[5,8,12,20].map(limit=>({limit,route:routeGradeAware(coast.terrain,r.cells[0],r.cells.at(-1),limit)}))}));
}
