// Local conservative screening, not a hydraulic model or flood recurrence estimate.
export function screenSandboxWetGround(terrain,{wetlands=false,minimumMoisture=.65,maximumSlope=5,maximumBankRiseMeters=2}={}){
 if(typeof wetlands!=='boolean'||!Number.isFinite(minimumMoisture)||minimumMoisture<0||minimumMoisture>1||!Number.isFinite(maximumSlope)||maximumSlope<0||maximumSlope>22||!Number.isFinite(maximumBankRiseMeters)||maximumBankRiseMeters<0)throw Error('Invalid wet ground policy');
 const {width,height,cells}=terrain,water=c=>['sea','lake','river'].includes(c.kind),floodCells=[],wetlandCells=[];
 for(let i=0;i<cells.length;i++){
  const c=cells[i];if(water(c)||c.slope>maximumSlope)continue;
  const x=i%width,y=Math.floor(i/width);let nearWater=false;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;
   const a=x+dx,b=y+dy;if(a<0||b<0||a>=width||b>=height)continue;
   const n=cells[b*width+a];if(water(n)&&c.elevation-n.elevation<=maximumBankRiseMeters)nearWater=true;
  }
  if(nearWater)floodCells.push(i);
  if(wetlands&&nearWater&&c.moisture>=minimumMoisture)wetlandCells.push(i);
 }
 return {canonical:false,legalEdge:false,floodCells,wetlandCells,status:wetlands?(wetlandCells.length?'wetland-candidates':'no-feasible-wetland'):'not-requested',model:'provisional-adjacent-water-screen'};
}
