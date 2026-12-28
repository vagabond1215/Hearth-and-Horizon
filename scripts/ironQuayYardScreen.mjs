// Development-only preliminary yard screening. No construction or movement grants.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
export function screenStaging(model,{maxGradePercent=8,minSideMeters=30}={}){
 if(model.canonical!==false||model.alignment!=='broad-bench'||!Number.isFinite(maxGradePercent)||maxGradePercent<=0||!Number.isFinite(minSideMeters)||minSideMeters<=0)throw Error('Invalid staging screen');
 const t=generateProfilePilot(model.seed,'inland-valley',model.alignment);
 const {width,height,cellMeters}=model.frame;
 if(t.width!==width||t.height!==height||t.cellMeters!==cellMeters)throw Error('Frame mismatch');
 const side=Math.ceil(minSideMeters/cellMeters);
 const results=model.envelopes.map(e=>{
  const dry=e.cells.filter(i=>{const c=t.cells[i];return c&&c.suitability>0&&!c.flood&&Math.tan(c.slope*Math.PI/180)*100<=maxGradePercent&&!['sea','river','wetland','cliff'].includes(c.kind);});
  const set=new Set(dry),squares=[];
  for(const i of dry){
   if(i%width+side>width||Math.floor(i/width)+side>height)continue;
   const cells=Array.from({length:side*side},(_,k)=>i+Math.floor(k/side)*width+k%side);
   if(!cells.every(c=>set.has(c)))continue;
   const elevations=cells.map(c=>t.cells[c].elevation);
   squares.push({originCell:i,cells,sideMeters:side*cellMeters,reliefMeters:Math.round((Math.max(...elevations)-Math.min(...elevations))*100)/100,frontageContact:cells.some(c=>e.frontageCells.includes(c))});
  }
  return {id:e.id,dryCells:dry.length,rejectedCells:e.cells.length-dry.length,squares,status:squares.some(s=>s.frontageContact)?'preliminary-frontage-candidate':'no-frontage-square',legalEdge:false};
 });
 return {kind:'development-iron-quay-yard-screen',canonical:false,legalEdge:false,profile:'inland-valley',alignment:model.alignment,seed:model.seed,assumptions:{maxGradePercent,minSideMeters},results};
}
