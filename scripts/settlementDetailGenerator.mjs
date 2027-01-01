import {projectGeneratedSettlement} from './settlementApproachProjection.mjs';
import {allocateSettlementLand} from './settlementLandAllocation.mjs';
// Bounded development candidate; expansion reruns projection rather than mutating geometry.
export function generateSettlementDetail({approach,canonical,services,config,landPolicy,maximumExpansionDepth=config.expansionDepth,maximumFootprintCells}){
 if(!Number.isInteger(config.expansionDepth)||config.expansionDepth<0||!Number.isInteger(maximumExpansionDepth)||maximumExpansionDepth<config.expansionDepth||maximumExpansionDepth>config.expansionDepth+32||!Number.isInteger(maximumFootprintCells)||maximumFootprintCells<1)throw Error('Invalid detail expansion bounds');
 const attempts=[];let best=null,stopReason='expansion-limit';
 for(let depth=config.expansionDepth;depth<=maximumExpansionDepth;depth++){
  const layout=projectGeneratedSettlement({approach,canonical,services,config:{...config,expansionDepth:depth}});
  const footprintCells=layout.districts.reduce((n,d)=>n+d.cells.length,0);
  if(footprintCells>maximumFootprintCells){stopReason='footprint-limit';break;}
  const land=allocateSettlementLand({...landPolicy,layout});
  attempts.push({depth,footprintCells,estimatedCapacity:land.estimatedCapacity,unmetPopulation:land.unmetPopulation});
  if(!best||land.unmetPopulation<best.land.unmetPopulation)best={layout,land,depth,footprintCells};
  if(land.unmetPopulation===0){stopReason='population-target-met';break;}
  if(attempts.length>1&&footprintCells===attempts.at(-2).footprintCells){stopReason='terrain-envelope-exhausted';break;}
 }
 return {revision:1,canonical:false,legalEdge:false,status:best?stopReason:'initial-footprint-exceeds-limit',candidate:best,attempts};
}
