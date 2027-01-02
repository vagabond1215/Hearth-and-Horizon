import {densityTiers} from '../../../scripts/settlementDensityField.mjs';
import {generateSeededDeveloperSettlement} from './developerSettlementAdapter.js';
// Editable independent sandbox defaults; not canonical profile facts.
const presets={
 'village-agricultural':{population:40,densityTier:'low',width:32,height:32,cellMeters:20,baseElevationMeters:20,reliefMeters:8,moisture:.45,features:[],temperatureC:15,biomeWeights:{grassland:3,'temperate-forest':1},shares:{residential:.5,commercial:.05,industrial:0,agricultural:.3,civic:.05,open:.1}},
 'capital-industrial':{population:1200,densityTier:'high',width:48,height:48,cellMeters:20,baseElevationMeters:25,reliefMeters:10,moisture:.5,features:[],temperatureC:15,biomeWeights:{grassland:1,'temperate-forest':1},shares:{residential:.6,commercial:.15,industrial:.1,agricultural:0,civic:.05,open:.1}}
};
export function createSandboxPreset(profileId){
 if(!Object.hasOwn(presets,profileId))throw Error('Unsupported sandbox preset');
 return structuredClone(presets[profileId]);
}
export function buildSandboxInput(request,config){
 if(!request||request.instanceId!==null||request.canonical!==false||request.legalEdge!==false||!Object.hasOwn(presets,request.profileId))throw Error('Independent sandbox request required');
 const {population,densityTier,width,height,cellMeters,baseElevationMeters,reliefMeters,moisture,features,temperatureC,biomeWeights,shares}=config;
 if(!Number.isInteger(population)||population<1||population>1000000||!Object.hasOwn(densityTiers,densityTier)||![width,height].every(v=>Number.isInteger(v)&&v>=8&&v<=128))throw Error('Invalid sandbox population, density or frame');
 const district='settlement-core';
 const districtCount=config.districtCount??1,pattern=config.densityPattern??'uniform',fringeTier=config.fringeTier??densityTier,falloff=config.densityFalloff??1;
 if(![1,2].includes(districtCount)||!['uniform','centralized','polycentric','peripheral'].includes(pattern)||!Object.hasOwn(densityTiers,fringeTier)||!Number.isFinite(falloff)||falloff<=0||falloff>8||pattern==='polycentric'&&districtCount<2||pattern==='peripheral'&&densityTiers[densityTier]>=densityTiers[fringeTier])throw Error('Invalid sandbox density distribution');
 const anchors=[{id:district,kind:'outdoor',target:[Math.floor(width*(districtCount===2?.35:.5)),Math.floor(height/2)]}];
 if(districtCount===2)anchors.push({id:'settlement-secondary',kind:'outdoor',target:[Math.floor(width*.65),Math.floor(height/2)]});
 const densityPolicy=pattern==='uniform'?null:{pattern,core:densityTiers[densityTier],fringe:densityTiers[fringeTier],radiusMeters:Math.min(width,height)*cellMeters/2,falloff,distanceMetric:'accessibility-cost-meters',centerDistrictIds:pattern==='polycentric'?anchors.map(a=>a.id):[district]};
 return {terrainConfig:{width,height,cellMeters,baseElevationMeters,reliefMeters,moisture,features:structuredClone(features),biomeConfig:{temperatureC,weights:structuredClone(biomeWeights)}},approachConfig:{revision:1,anchors,connections:districtCount===2?[{from:district,to:'settlement-secondary',roadClass:'local'}]:[],regionalApproaches:[],waterfronts:[]},projectionConfig:{revision:1,districtIds:anchors.map(a=>a.id),expansionDepth:2,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[],thresholdKinds:{},placeSpaces:{},poiThresholds:{}},maximumExpansionDepth:Math.min(34,Math.max(width,height)),maximumFootprintCells:width*height,landPolicy:{population,densityPeoplePerKm2:densityTiers[densityTier],shares:structuredClone(shares),densityPolicy}};
}
export function generateConfiguredSandbox(request,config){
 const input=buildSandboxInput(request,config);
 return {...generateSeededDeveloperSettlement(request,input),sandboxConfig:structuredClone(config),densityTier:config.densityTier,configurationRevision:1};
}
