import {generateSandboxTerrain} from '../../../scripts/settlementSandboxTerrain.mjs';
import {BRASSHAVEN_GENERATION_INSTANCE,deriveGenerationSeed,SETTLEMENT_GENERATION_PROFILES} from '../data/settlementGenerationProfiles.js';
import {generateSettlementApproach} from '../../../scripts/settlementApproachGenerator.mjs';
import {generateSettlementDetail} from '../../../scripts/settlementDetailGenerator.mjs';
// Pure sandbox boundary: supplied terrain and policies only, no account or runtime writes.
export function generateDeveloperSettlement(request,input){
 const profile=SETTLEMENT_GENERATION_PROFILES.find(p=>p.id===request?.profileId&&p.revision===request.profileRevision);
 if(request?.contractVersion!==1||request.canonical!==false||request.legalEdge!==false||!['city','village'].includes(request.generator)||!profile||request.instanceId!=null||!Number.isInteger(request.seed)||request.seed<0||request.seed>0xffffffff)throw Error('Unsupported sandbox request');
 if(!((request.generator==='city'&&['city','capital'].includes(profile.scale))||(request.generator==='village'&&['homestead','hamlet','village'].includes(profile.scale))))throw Error('Sandbox profile scale mismatch');
 if(profile.id===BRASSHAVEN_GENERATION_INSTANCE.profileId&&request.seed===BRASSHAVEN_GENERATION_INSTANCE.localSeed)throw Error('Pinned Brasshaven is inspection only');
 const {terrain,context,approachConfig,projectionConfig,landPolicy,parcelPolicy,nonresidentialPolicies,maximumExpansionDepth,maximumFootprintCells}=input;
 if(context?.localSeed!==request.seed||!context.profiles?.some(p=>p.id===profile.id&&p.revision===profile.revision)||context.terrainSource?.mode==='pinned-reference')throw Error('Sandbox provenance mismatch');
 if(!terrain||terrain.cells?.length>16384||terrain.cells?.some(c=>!Number.isFinite(c.moisture)||c.moisture<0||c.moisture>1))throw Error('Sandbox requires bounded terrain with normalized moisture');
 const approach=generateSettlementApproach({terrain,seed:request.seed,context,config:approachConfig});
 for(const route of approach.routes){
  if(route.status!=='development-candidate')throw Error('Road '+route.from+' to '+route.to+' · '+route.status);
 }
 const densityPolicy=landPolicy.densityPolicy;
 const resolvedDensityPolicy=densityPolicy?.centerDistrictIds?{...densityPolicy,centers:densityPolicy.centerDistrictIds.map(id=>{const anchor=approach.anchors.find(a=>a.id===id);if(!anchor)throw Error('Unknown density center district');return anchor.cell;})}:densityPolicy;
 const canonical={places:projectionConfig.districtIds.map(id=>({id,width:1,height:1,start:{x:0,y:0}})),links:[],pois:[],sourceCommit:'sandbox-synthetic'};
 const services={facilities:[],shops:[],guilds:[],regionalStops:[],sourceCommit:'sandbox-synthetic'};
 return generateSettlementDetail({approach,canonical,services,config:projectionConfig,landPolicy:{...landPolicy,densityPolicy:resolvedDensityPolicy,moistureUnit:'fraction'},parcelPolicy,nonresidentialPolicies,maximumExpansionDepth,maximumFootprintCells,maximumPlots:input.maximumPlots});
}

 // Seeded entry point: terrain provenance is constructed, not caller asserted.
export function generateSeededDeveloperSettlement(request,input){
 if(!request||request.instanceId!=null||!['city','village'].includes(request.generator)||request.canonical!==false||request.legalEdge!==false)throw Error('Unsupported sandbox request');
 if(!input?.terrainConfig||Object.hasOwn(input.terrainConfig,'seed')||Object.hasOwn(input,'terrain')||Object.hasOwn(input,'context'))throw Error('Ambiguous seeded terrain input');
 const terrainSeed=deriveGenerationSeed(request.seed,'sandbox-'+request.generator,'terrain');
 const terrain=generateSandboxTerrain({...input.terrainConfig,seed:terrainSeed});
 const context={revision:1,canonical:false,legalEdge:false,localSeed:request.seed,profiles:[{id:request.profileId,revision:request.profileRevision}],frame:{id:'sandbox-local',width:terrain.width,height:terrain.height,cellMeters:terrain.cellMeters,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'sandbox-terrain',revision:1,provenance:'derived terrain domain seed '+terrainSeed},region:null,population:input.landPolicy.population,densityPeoplePerKm2:input.landPolicy.densityPeoplePerKm2,industry:null,landUse:{...input.landPolicy.shares},authoredConstraints:null};
 const result=generateDeveloperSettlement(request,{...input,terrain,context});
 return {...result,terrainProvenance:{seed:terrainSeed,config:structuredClone(input.terrainConfig),context},terrainDiagnostics:terrain.diagnostics,...(!result.candidate?{unplacedBiomes:terrain.biomes}:{})};
}
