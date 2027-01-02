import {densityTiers} from '../../../scripts/settlementDensityField.mjs';
import {generateSeededDeveloperSettlement} from './developerSettlementAdapter.js';
// Editable independent sandbox defaults; not canonical profile facts.
const presets={
 'village-agricultural':{population:40,densityTier:'low',width:32,height:32,cellMeters:20,baseElevationMeters:20,reliefMeters:8,moisture:.45,features:[],temperatureC:15,biomeWeights:{grassland:3,'temperate-forest':1},shares:{residential:.5,commercial:.05,industrial:0,agricultural:.3,civic:.05,open:.1}},
 'capital-industrial':{population:1200,densityTier:'high',width:48,height:48,cellMeters:20,baseElevationMeters:25,reliefMeters:10,moisture:.5,features:[],temperatureC:15,biomeWeights:{grassland:1,'temperate-forest':1},shares:{residential:.6,commercial:.15,industrial:.1,agricultural:0,civic:.05,open:.1}}
};
export function createSandboxArchitecture(profileId){
 if(!Object.hasOwn(presets,profileId))throw Error('Unsupported sandbox preset');
 const urban=profileId==='capital-industrial';
 return {residential:{minimumPlotMeters:urban?5:8,maximumCoverage:urban?.65:.4,minimumSetbackMeters:urban?1:2,maximumFloors:urban?4:2,floorAreaPerPerson:25,internalLaneWidthMeters:0,requireStreetFrontage:false},nonresidential:{commercial:{plotsPerSide:2,coverage:.6,setbackMeters:1,floors:2,requireStreetFrontage:false},industrial:{plotsPerSide:1,coverage:.65,setbackMeters:1,floors:1,requireStreetFrontage:false},agricultural:{plotsPerSide:1,coverage:0,setbackMeters:0,floors:1,requireStreetFrontage:false},civic:{plotsPerSide:1,coverage:.4,setbackMeters:1,floors:2,requireStreetFrontage:false}}};
}
export function createSandboxPreset(profileId){
 if(!Object.hasOwn(presets,profileId))throw Error('Unsupported sandbox preset');
 return {
  ...structuredClone(presets[profileId]), districtCount:profileId==='capital-industrial'?2:1,
  densityPattern:'uniform',fringeTier:'sparse',densityFalloff:1,architecture:null,
  maximumExpansionDepth:34,maximumFootprintCells:null,radiusMeters:null,minimumCatchmentCells:16
 };
}
export function buildSandboxInput(request,config){
 if(!request||request.instanceId!==null||request.canonical!==false||request.legalEdge!==false||!Object.hasOwn(presets,request.profileId))throw Error('Independent sandbox request required');
 const {population,densityTier,width,height,cellMeters,baseElevationMeters,reliefMeters,moisture,features,temperatureC,biomeWeights,shares}=config;
 if(!Number.isInteger(population)||population<1||population>1000000||!Object.hasOwn(densityTiers,densityTier)||![width,height].every(v=>Number.isInteger(v)&&v>=8&&v<=128))throw Error('Invalid sandbox population, density or frame');
 const maximumExpansionDepth=config.maximumExpansionDepth??Math.min(34,Math.max(width,height));
 const maximumFootprintCells=config.maximumFootprintCells??width*height;
 const radiusMeters=config.radiusMeters??Math.min(width,height)*cellMeters/2;
 const minimumCatchmentCells=config.minimumCatchmentCells??16;
 if(!Number.isInteger(maximumExpansionDepth)||maximumExpansionDepth<2||maximumExpansionDepth>34)throw Error('Maximum expansion depth must be 2–34 cells.');
 if(!Number.isInteger(maximumFootprintCells)||maximumFootprintCells<1||maximumFootprintCells>width*height)throw Error('Footprint limit must fit the frame. Clear the limit to use the full frame.');
 if(!Number.isFinite(radiusMeters)||radiusMeters<=0||radiusMeters>50000)throw Error('Enter a density radius up to 50,000 m or leave it blank.');
 if(!Number.isInteger(minimumCatchmentCells)||minimumCatchmentCells<2||minimumCatchmentCells>16384)throw Error('River catchment must be 2–16,384 cells.');
 const architecture=config.architecture??null;
 if(architecture!==null){
  const p=architecture.residential;
  if(!p||!Number.isFinite(p.minimumPlotMeters)||p.minimumPlotMeters<=0||!Number.isFinite(p.maximumCoverage)||p.maximumCoverage<=0||p.maximumCoverage>1||!Number.isFinite(p.minimumSetbackMeters)||p.minimumSetbackMeters<0||!Number.isInteger(p.maximumFloors)||p.maximumFloors<1||p.maximumFloors>20||!Number.isFinite(p.floorAreaPerPerson)||p.floorAreaPerPerson<=0||!Number.isFinite(p.internalLaneWidthMeters)||p.internalLaneWidthMeters<0||p.internalLaneWidthMeters>=cellMeters||typeof p.requireStreetFrontage!=='boolean')throw Error('Invalid sandbox architecture');
  if(!architecture.nonresidential||Object.keys(architecture.nonresidential).some(k=>!['commercial','industrial','agricultural','civic'].includes(k)))throw Error('Invalid sandbox nonresidential architecture');
  for(const p of Object.values(architecture.nonresidential))if(!p||!Number.isInteger(p.plotsPerSide)||p.plotsPerSide<1||p.plotsPerSide>16||!Number.isFinite(p.coverage)||p.coverage<0||p.coverage>1||!Number.isFinite(p.setbackMeters)||p.setbackMeters<0||!Number.isInteger(p.floors)||p.floors<1||p.floors>20||typeof p.requireStreetFrontage!=='boolean')throw Error('Invalid sandbox nonresidential architecture');
 }
 const district='settlement-core';
 const districtCount=config.districtCount??1,pattern=config.densityPattern??'uniform',fringeTier=config.fringeTier??densityTier,falloff=config.densityFalloff??1;
 if(![1,2].includes(districtCount)||!['uniform','centralized','polycentric','peripheral'].includes(pattern)||!Object.hasOwn(densityTiers,fringeTier)||!Number.isFinite(falloff)||falloff<=0||falloff>8||pattern==='polycentric'&&districtCount<2||pattern==='peripheral'&&densityTiers[densityTier]>=densityTiers[fringeTier])throw Error('Invalid sandbox density distribution');
 if(['centralized','polycentric'].includes(pattern)&&densityTiers[densityTier]<=densityTiers[fringeTier])throw Error('Choose a higher core density than the fringe for a centered distribution.');
 const anchors=[{id:district,kind:'outdoor',target:[Math.floor(width*(districtCount===2?.35:.5)),Math.floor(height/2)]}];
 if(districtCount===2)anchors.push({id:'settlement-secondary',kind:'outdoor',target:[Math.floor(width*.65),Math.floor(height/2)]});
 const densityPolicy=pattern==='uniform'?null:{pattern,core:densityTiers[densityTier],fringe:densityTiers[fringeTier],radiusMeters,falloff,distanceMetric:'accessibility-cost-meters',centerDistrictIds:pattern==='polycentric'?anchors.map(a=>a.id):[district]};
 return {
  terrainConfig:{width,height,cellMeters,baseElevationMeters,reliefMeters,moisture,features:structuredClone(features),
   minimumCatchmentCells,biomeConfig:{temperatureC,weights:structuredClone(biomeWeights)}},
  approachConfig:{revision:1,anchors,connections:districtCount===2?[{from:district,to:'settlement-secondary',roadClass:'local'}]:[],
   regionalApproaches:[],waterfronts:[]},
  projectionConfig:{revision:1,districtIds:anchors.map(a=>a.id),expansionDepth:2,sectorRoadBudget:4,minimumSuitability:45,
   reservedCells:[],thresholdKinds:{},placeSpaces:{},poiThresholds:{}},
  maximumExpansionDepth,maximumFootprintCells,maximumPlots:50000,
  parcelPolicy:architecture?structuredClone(architecture.residential):null,
  nonresidentialPolicies:architecture?structuredClone(architecture.nonresidential):null,
  landPolicy:{population,densityPeoplePerKm2:densityTiers[densityTier],shares:structuredClone(shares),densityPolicy}
 };
}
export function generateConfiguredSandbox(request,config){
 const input=buildSandboxInput(request,config);
 return {...generateSeededDeveloperSettlement(request,input),request:structuredClone(request),resolvedSettings:input,sandboxConfig:structuredClone(config),densityTier:config.densityTier,configurationRevision:1};
}
