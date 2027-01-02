import {inspectGeneratorConfig} from './developerGeneratorWorkspace.js';
import {createSandboxPreset,generateConfiguredSandbox} from './developerSettlementConfig.js';
import {validateSandboxControls} from './developerSandboxControls.js';
export function runSandboxCandidate(raw,config){
 const report=inspectGeneratorConfig(raw);
 if(report.errors.length)return {report,result:null};
 if(!['city','village'].includes(report.request.generator)||report.request.instanceId!==null){report.errors.push('Choose an independent city or village seed; pinned reference generation is unavailable.');return {report,result:null};}
 const settings=config??createSandboxPreset(report.request.profileId);
 report.errors.push(...validateSandboxControls(report.request,settings));
 if(report.errors.length)return {report,result:null};
 try{return {report,result:generateConfiguredSandbox(report.request,settings)};}catch(e){report.errors.push('Candidate generation failed: '+e.message);return {report,result:null};}
}
