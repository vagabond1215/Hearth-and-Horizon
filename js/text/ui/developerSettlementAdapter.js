import {generateSettlementApproach} from '../../../scripts/settlementApproachGenerator.mjs';
import {generateSettlementDetail} from '../../../scripts/settlementDetailGenerator.mjs';
import {SETTLEMENT_GENERATION_PROFILES} from '../data/settlementGenerationProfiles.js';
// Pure sandbox boundary: supplied terrain and policies only, no account or runtime writes.
export function generateDeveloperSettlement(request,input){
 const profile=SETTLEMENT_GENERATION_PROFILES.find(p=>p.id===request?.profileId&&p.revision===request.profileRevision);
 if(request?.contractVersion!==1||request.canonical!==false||request.legalEdge!==false||!['city','village'].includes(request.generator)||!profile||request.instanceId!=null||!Number.isInteger(request.seed)||request.seed<0||request.seed>0xffffffff)throw Error('Unsupported sandbox request');
 if(!((request.generator==='city'&&['city','capital'].includes(profile.scale))||(request.generator==='village'&&['homestead','hamlet','village'].includes(profile.scale))))throw Error('Sandbox profile scale mismatch');
 const {terrain,context,approachConfig,projectionConfig,landPolicy,parcelPolicy,nonresidentialPolicies,maximumExpansionDepth,maximumFootprintCells}=input;
 if(context?.localSeed!==request.seed||!context.profiles?.some(p=>p.id===profile.id&&p.revision===profile.revision)||context.terrainSource?.mode==='pinned-reference')throw Error('Sandbox provenance mismatch');
 if(!terrain||terrain.cells?.length>16384||terrain.cells?.some(c=>!Number.isFinite(c.moisture)||c.moisture<0||c.moisture>1))throw Error('Sandbox requires bounded terrain with normalized moisture');
 const approach=generateSettlementApproach({terrain,seed:request.seed,context,config:approachConfig});
 const canonical={places:projectionConfig.districtIds.map(id=>({id,width:1,height:1,start:{x:0,y:0}})),links:[],pois:[],sourceCommit:'sandbox-synthetic'};
 const services={facilities:[],shops:[],guilds:[],regionalStops:[],sourceCommit:'sandbox-synthetic'};
 return generateSettlementDetail({approach,canonical,services,config:projectionConfig,landPolicy:{...landPolicy,moistureUnit:'fraction'},parcelPolicy,nonresidentialPolicies,maximumExpansionDepth,maximumFootprintCells});
}
