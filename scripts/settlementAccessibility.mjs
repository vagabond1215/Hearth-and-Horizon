// Candidate accessibility cost, not a legal movement graph or travel time.
export function accessibilityDistances(layout,centers,{roadFactor=.65,slopeFactor=.04}={}){
 const t=layout.terrain;
 if(!Number.isInteger(t.width)||!Number.isInteger(t.height)||t.width*t.height!==t.cells.length||!Number.isFinite(roadFactor)||roadFactor<=0||roadFactor>1||!Number.isFinite(slopeFactor)||slopeFactor<0)throw Error('Invalid accessibility frame');
 const reserved=new Set((layout.allReservedCells??layout.masks.reserved)),owned=new Set(layout.districts.flatMap(d=>d.cells));
 const dry=i=>{const c=t.cells[i];return owned.has(i)&&!reserved.has(i)&&c&&Number.isFinite(c.slope)&&c.slope>=0&&c.slope<22&&c.suitability>0&&c.flood===false&&!['sea','river','lake','wetland','cliff'].includes(c.kind);};
 const key=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
 const roads=new Set(layout.roadEdges.map(e=>key(e.a,e.b)));
 const dist=Array(t.cells.length).fill(Infinity),heap=[];
 const push=(i,d)=>{let k=heap.length;heap.push([i,d]);while(k){const p=(k-1)>>1;if(heap[p][1]<=d)break;heap[k]=heap[p];k=p;}heap[k]=[i,d];};
 const pop=()=>{const first=heap[0],last=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let c=k*2+1;if(c+1<heap.length&&heap[c+1][1]<heap[c][1])c++;if(heap[c][1]>=last[1])break;heap[k]=heap[c];k=c;}heap[k]=last;}return first;};
 for(const i of centers){if(!dry(i))throw Error('Infeasible accessibility center');dist[i]=0;push(i,0);}
 while(heap.length){const [i,d]=pop();if(d!==dist[i])continue;const x=i%t.width,y=Math.floor(i/t.width);
  for(const j of [x>0?i-1:-1,x<t.width-1?i+1:-1,y>0?i-t.width:-1,y<t.height-1?i+t.width:-1]){
   if(!dry(j))continue;
   const cost=t.cellMeters*(1+slopeFactor*Math.max(t.cells[i].slope,t.cells[j].slope))*(roads.has(key(i,j))?roadFactor:1);
   if(d+cost<dist[j]){dist[j]=d+cost;push(j,dist[j]);}
  }
 }
 return dist;
}
