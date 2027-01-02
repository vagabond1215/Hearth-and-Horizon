// PS2.c.1a.3: additive physical candidate; pinned frontage remains authoritative for comparison.
import {expandCandidateFrontage} from './settlementFrontageExpansion.mjs';
import {generateBrasshavenDetail} from './brasshavenDetailPilot.mjs';
import {allocateSettlementLand} from './settlementLandAllocation.mjs';
import {generateResidentialParcels} from './settlementResidentialParcels.mjs';
import {generateNonresidentialDevelopment} from './settlementNonresidential.mjs';

export function generateBrasshavenIntegratedCandidate(canonical,services,scenario,{maximumEdges=0}={}){
 if(!scenario||scenario.population!==null)throw Error('Explicit capacity-only scenario required');
 const assumptions=structuredClone(scenario);
 const reference=generateBrasshavenDetail(canonical,services,5905836);
 const spatial=reference.spatial;
 const allReservedCells=[...new Set([...spatial.masks.reserved,...reference.roadReserveCells,...reference.infrastructureReserveCells,...reference.accessReserveCells,...reference.parcels.map(p=>p.cell),...spatial.grid.map(p=>p.cell).filter(Number.isInteger),...spatial.anchors.map(a=>a.cell)])].sort((a,b)=>a-b);
 const layout={...spatial,allReservedCells};
 const expansion=expandCandidateFrontage(layout,{maximumEdges});
 layout.roadEdges=[...spatial.roadEdges,...expansion.edges];
 const land=allocateSettlementLand({layout,population:null,densityPeoplePerKm2:assumptions.densityPeoplePerKm2,shares:assumptions.shares,moistureUnit:'percent',frontageBalanced:true});
 const residential=generateResidentialParcels({layout,land,policy:assumptions.parcelPolicy,maximumPlots:50000});
 const nonresidential=generateNonresidentialDevelopment({layout,land,policies:assumptions.nonresidentialPolicies,maximumPlots:50000-residential.parcels.length});
 return {kind:'development-brasshaven-integrated-candidate',revision:1,canonical:false,legalEdge:false,seed:5905836,assumptions,reference,allReservedCells,expansion,land,residential,nonresidential,population:{requested:null,actual:null,unmet:null,status:'population-target-not-evaluated',estimatedAdditionalResidentialCapacity:residential.estimatedOccupancy},unresolved:['authored-population-and-density','freshwater-capacity','regional-economy-and-ecology','waterfront-type','north-approach-orientation','regional-stop-attachment','entrance-and-legal-access-adoption','existing-frontage-occupancy']};
}
