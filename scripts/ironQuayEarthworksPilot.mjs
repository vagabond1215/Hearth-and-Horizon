// Development-only nominal cut/fill estimates; no terrain mutation or construction grant.
import {generateProfilePilot} from './geographyProfilePilot.mjs';
export function estimateLevelPad(elevations,cellMeters){
 if(!Array.isArray(elevations)||!elevations.length||!elevations.every(Number.isFinite)||!Number.isFinite(cellMeters)||cellMeters<=0)throw Error('Invalid pad samples');
 const target=elevations.reduce((a,b)=>a+b,0)/elevations.length,area=cellMeters**2;
 const cut=elevations.reduce((n,z)=>n+Math.max(0,z-target)*area,0);
 const fill=elevations.reduce((n,z)=>n+Math.max(0,target-z)*area,0);
 const round=n=>Math.round(n*100)/100;
 return {targetElevationMeters:round(target),cutM3:round(cut),fillM3:round(fill),maxCutMeters:round(Math.max(...elevations)-target),maxFillMeters:round(target-Math.min(...elevations))};
}
export function screenEarthworks(model,{maxGradePercent=8,minSideMeters=30}={}){
 if(model.canonical!==false||model.alignment!=='broad-bench'||!Number.isFinite(maxGradePercent)||maxGradePercent<=0||!Number.isFinite(minSideMeters)||minSideMeters<=0)throw Error('Invalid earthworks screen');
 const t=generateProfilePilot(model.seed,'inland-valley',model.alignment),{width,height,cellMeters}=model.frame;
 if(t.width!==width||t.height!==height||t.cellMeters!==cellMeters)throw Error('Frame mismatch');
 const side=Math.ceil(minSideMeters/cellMeters),pads=[];
 for(const e of model.envelopes){
  const dry=new Set(e.cells.filter(i=>{const c=t.cells[i];return c&&c.suitability>0&&!c.flood&&!['sea','river','wetland','cliff'].includes(c.kind);}));
  for(const i of [...dry].sort((a,b)=>a-b)){
   if(i%width+side>width||Math.floor(i/width)+side>height)continue;
   const cells=Array.from({length:side*side},(_,k)=>i+Math.floor(k/side)*width+k%side);
   if(!cells.every(c=>dry.has(c))||!cells.some(c=>e.frontageCells.includes(c)))continue;
   const samples=cells.map(c=>t.cells[c]),maxGrade=Math.max(...samples.map(c=>Math.tan(c.slope*Math.PI/180)*100));
   if(maxGrade<=maxGradePercent)continue;
   pads.push({envelopeId:e.id,originCell:i,cells,sideMeters:side*cellMeters,maxNaturalGradePercent:Math.round(maxGrade*100)/100,...estimateLevelPad(samples.map(c=>c.elevation),cellMeters),status:'earthworks-dependent-unresolved',legalEdge:false});
  }
 }
 return {kind:'development-iron-quay-earthworks',canonical:false,legalEdge:false,seed:model.seed,alignment:model.alignment,assumptions:{maxGradePercent,minSideMeters,target:'mean-sample-elevation',volume:'cell-prism-no-compaction'},pads};
}
