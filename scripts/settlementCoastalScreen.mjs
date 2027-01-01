// Cardinal shore screening; no navigation, flood design or legal access inferred.
import {shortRoad,roadSummary} from './settlementApproachCore.mjs';
export function screenCoastalRoadhead(t,fromCell){
 const from=t.cells[fromCell];
 if(!from)throw Error('Unknown coastal anchor');
 const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','wetland','cliff'].includes(c.kind);
 const candidates=[];
 for(const [i,c] of t.cells.entries()){
  if(!dry(c))continue;
  for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]]){
   const x=c.x+dx,y=c.y+dy;
   if(x<0||x>=t.width||y<0||y>=t.height)continue;
   const j=y*t.width+x;
   if(t.cells[j].kind==='sea')candidates.push({bankCell:i,waterCell:j,distance:Math.hypot(c.x-from.x,c.y-from.y)});
  }
 }
 candidates.sort((a,b)=>a.distance-b.distance||a.bankCell-b.bankCell||a.waterCell-b.waterCell);
 const base={fromCell,navigation:'not-established',floodClearance:'not-established',legalEdge:false,built:false};
 for(const c of candidates.slice(0,8)){
  const road=shortRoad(t,fromCell,c.bankCell);
  if(road.status==='development-candidate')return {...base,status:'coastal-roadhead-candidate-landing-unresolved',bankCell:c.bankCell,waterCell:c.waterCell,approach:roadSummary(road)};
 }
 return {...base,status:candidates.length?'coastal-roadhead-unresolved':'no-coastal-bank-candidate'};
}
