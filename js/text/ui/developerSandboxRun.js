import {inspectGeneratorConfig} from './developerGeneratorWorkspace.js';
import {buildSandboxInput,createSandboxPreset,createSandboxArchitecture,generateConfiguredSandbox} from './developerSettlementConfig.js';
import {validateSandboxControls} from './developerSandboxControls.js';

export function runSandboxCandidate(raw,config){
 const report=inspectGeneratorConfig(raw);
 if(report.errors.length)return {report,result:null};
 if(!report.adapterAvailable){
  report.errors.push('Choose an independent city or village seed. The pinned Brasshaven reference is inspection only.');
  return {report,result:null};
 }
 const settings=config??createSandboxPreset(report.request.profileId);
 report.errors.push(...validateSandboxControls(report.request,settings));
 if(report.errors.length)return {report,result:null};
 try{
  return {report,result:generateConfiguredSandbox(report.request,settings)};
 }catch(e){
  const hint=/road|raster|crossing|corridor/i.test(e.message)
   ?'No screened connection. Try one district, different terrain or another seed.'
   :/anchor/i.test(e.message)?'No suitable dry anchor. Review relief, water and frame size.':'Review terrain and policy limits.';
  report.errors.push('Candidate generation failed · '+e.message+'. '+hint);
  return {report,result:null};
 }
}

export function sandboxExport(result){
 const {request,sandboxConfig,terrainProvenance,resolvedSettings}=result;
 return {format:'hearth-settlement',version:1,request,settings:sandboxConfig,terrainSeed:terrainProvenance.seed,resolvedSettings};
}

// Check JSON against our own shape. No imported policy or identity is trusted
// as generation input until it matches the locally resolved contract.
function matches(value,expected,shapeOnly=false){
 if(expected===null||typeof expected!=='object')return shapeOnly?typeof value===typeof expected:value===expected;
 if(!value||typeof value!=='object'||Array.isArray(value)!==Array.isArray(expected))return false;
 const keys=Object.keys(expected);
 return keys.length===Object.keys(value).length&&keys.every(k=>Object.hasOwn(value,k)&&matches(value[k],expected[k],shapeOnly));
}

export function parseSandboxExport(source){
 if(source.length>32768)throw Error('Configuration exceeds 32 KiB of text.');
 let doc;
 try{doc=JSON.parse(source);}catch{throw Error('Paste the complete exported JSON configuration.');}
 const report=inspectGeneratorConfig(doc?.request??{});
 if(!report.adapterAvailable||!matches(doc.request,report.request))throw Error('Expected an independent city or village request at the current profile revision.');
 const {request}=report,c=doc.settings;
 const shape=createSandboxPreset(request.profileId);
 if(!c||!Array.isArray(c.features)||!c.biomeWeights||Array.isArray(c.biomeWeights)||typeof c.biomeWeights!=='object')throw Error('Missing feature or biome settings.');
 shape.features=c.features.map(()=>'');
 shape.biomeWeights=Object.fromEntries(Object.keys(c.biomeWeights).map(k=>[k,1]));
 shape.architecture=c.architecture===null?null:createSandboxArchitecture(request.profileId);
 for(const key of ['radiusMeters','maximumFootprintCells'])if(c[key]!==null)shape[key]=0;
 if(!matches(c,shape,true))throw Error('Unexpected settings or missing fields.');
 const errors=validateSandboxControls(request,c);
 if(errors.length)throw Error(errors.join(' '));
 const expected=sandboxExport({request,sandboxConfig:c,terrainProvenance:{seed:report.domainSeeds.terrain},resolvedSettings:buildSandboxInput(request,c)});
 if(!matches(doc,expected))throw Error('Unknown format, version or inconsistent resolved settings. Use an unchanged export.');
 return {...report.config,sandboxConfig:c};
}
