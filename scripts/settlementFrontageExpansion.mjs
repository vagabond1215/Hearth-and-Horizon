import {inspectCorridor} from './engineeredRoadPilot.mjs';
// Straight, single-cell local street extensions; no junction/turning or legal grants.
export function expandCandidateFrontage(layout,{maximumEdges=24}={}){
 if(!Number.isInteger(maximumEdges)||maximumEdges<0||maximumEdges>64)throw Error('Invalid frontage expansion budget');
 const t=layout.terrain,owner=new Map(layout.districts.flatMap(d=>d.cells.map(i=>[i,d.id]))),protectedCells=new Set(layout.allReservedCells),roads=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b]));
 const xy=i=>[i%t.width,Math.floor(i/t.width)];
 const near=i=>{const [x,y]=xy(i);return [x>0?i-1:-1,x<t.width-1?i+1:-1,y>0?i-t.width:-1,y<t.height-1?i+t.width:-1].filter(j=>j>=0);};
 const eligible=i=>{const c=t.cells[i];return owner.has(i)&&!protectedCells.has(i)&&!roads.has(i)&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','lake','wetland','cliff'].includes(c.kind);};
 const frontage=()=>new Set([...owner.keys()].filter(i=>eligible(i)&&near(i).some(j=>roads.has(j))));
 const initial=frontage().size,edges=[],rejected=new Set();
 while(edges.length<maximumEdges){
  const before=frontage(),choices=[];
  for(const a of roads)for(const b of near(a)){
   if(!eligible(b)||owner.get(a)!==owner.get(b)||rejected.has(a+':'+b))continue;
   const gain=near(b).filter(i=>eligible(i)&&!before.has(i)).length-Number(before.has(b));
   if(gain>0)choices.push({a,b,gain});
  }
  choices.sort((a,b)=>b.gain-a.gain||a.a-b.a||a.b-b.b);
  let chosen=null;
  for(const c of choices){
   const metrics=inspectCorridor(t,[xy(c.a),xy(c.b)],{maxGrade:20,widthMeters:2,stepMeters:1});
   if(!metrics){rejected.add(c.a+':'+c.b);continue;}
   chosen={...c,points:[xy(c.a),xy(c.b)],widthMeters:2,maxGrade:metrics.maxGrade,legalEdge:false,turningStatus:'unresolved'};break;
  }
  if(!chosen)break;
  edges.push(chosen);roads.add(chosen.b);
 }
 return {canonical:false,legalEdge:false,initialFrontage:initial,finalFrontage:frontage().size,edges,rejectedCorridors:rejected.size,status:edges.length===maximumEdges?'budget-reached':'no-positive-screened-extension'};
}
