import {generateNonresidentialDevelopment} from './settlementNonresidential.mjs';
import {generateResidentialParcels} from './settlementResidentialParcels.mjs';
import {projectGeneratedSettlement} from './settlementApproachProjection.mjs';
import {allocateSettlementLand} from './settlementLandAllocation.mjs';
// Bounded development candidate; expansion reruns projection rather than mutating geometry.
export function generateSettlementDetail({approach,canonical,services,config,landPolicy,maximumExpansionDepth=config.expansionDepth,maximumFootprintCells,parcelPolicy=null,nonresidentialPolicies=null,maximumPlots=Infinity}){
 if(!Number.isInteger(config.expansionDepth)||config.expansionDepth<0||!Number.isInteger(maximumExpansionDepth)||maximumExpansionDepth<config.expansionDepth||maximumExpansionDepth>config.expansionDepth+32||!Number.isInteger(maximumFootprintCells)||maximumFootprintCells<1)throw Error('Invalid detail expansion bounds');
 const attempts=[];let best=null,stopReason='expansion-limit';
 for(let depth=config.expansionDepth;depth<=maximumExpansionDepth;depth++){
  const layout=projectGeneratedSettlement({approach,canonical,services,config:{...config,expansionDepth:depth}});
  const footprintCells=layout.districts.reduce((n,d)=>n+d.cells.length,0);
  if(footprintCells>maximumFootprintCells){stopReason='footprint-limit';break;}
  const land=allocateSettlementLand({...landPolicy,layout});
  const parcels=parcelPolicy?generateResidentialParcels({layout,land,policy:parcelPolicy,maximumPlots}):null;
  const capacity=parcels?parcels.estimatedOccupancy:land.estimatedCapacity;
  const unmetPopulation=landPolicy.population===null?null:Math.max(0,landPolicy.population-capacity);
  attempts.push({depth,footprintCells,estimatedCapacity:capacity,unmetPopulation});
  if(!best||unmetPopulation<best.unmetPopulation)best={layout,land,depth,footprintCells,unmetPopulation,...(parcels?{parcels}:{})};
  if(unmetPopulation===null){stopReason='population-target-not-evaluated';break;}
  if(unmetPopulation===0){stopReason='population-target-met';break;}
  if(attempts.length>1&&footprintCells===attempts.at(-2).footprintCells){stopReason='terrain-envelope-exhausted';break;}
 }
 // Nonresidential plots cannot change occupancy. Materialize only the chosen footprint.
 if(best&&nonresidentialPolicies){
  best.nonresidential=generateNonresidentialDevelopment({
   layout:best.layout,land:best.land,policies:nonresidentialPolicies,
   maximumPlots:maximumPlots-(best.parcels?.parcels.length??0)
  });
 }
 return {revision:1,canonical:false,legalEdge:false,status:best?stopReason:'initial-footprint-exceeds-limit',candidate:best,attempts};
}
