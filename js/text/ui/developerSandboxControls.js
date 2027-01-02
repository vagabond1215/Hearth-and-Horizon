import {createSandboxPreset,createSandboxArchitecture,buildSandboxInput} from './developerSettlementConfig.js';
import {densityTiers} from '../../../scripts/settlementDensityField.mjs';
import {SANDBOX_BIOME_IDS} from '../../../scripts/settlementSandboxBiomes.mjs';
export const sandboxFeatures=Object.freeze(['coast','hills','valley','lake','river','wetland']);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const numeric=[['population','Target population',1,1000000,1],['width','Grid width',8,128,1],['height','Grid height',8,128,1],['cellMeters','Cell size (m)',5,100,1],['baseElevationMeters','Base elevation (m)',1,4000,1],['reliefMeters','Relief (m)',0,1000,1],['moisture','Moisture (0–1)',0,1,.01],['temperatureC','Temperature (°C)',-50,50,1]];
const residentialFields=[['minimumPlotMeters','Minimum plot (m)',1,100,1],['maximumCoverage','Coverage fraction',.05,1,.05],['minimumSetbackMeters','Setback (m)',0,50,.5],['maximumFloors','Maximum floors',1,20,1],['floorAreaPerPerson','Floor area per person (m²)',5,100,1],['internalLaneWidthMeters','Internal lane width (m)',0,99,.5]];
const nonresFields=[['plotsPerSide','Plots per side',1,16,1],['coverage','Coverage fraction',0,1,.05],['setbackMeters','Setback (m)',0,50,.5],['floors','Floors',1,20,1]];
const uses=['residential','commercial','industrial','agricultural','civic','open'];
const patterns=['uniform','centralized','polycentric','peripheral'];
const numberField=(prefix,values,[k,label,min,max,step])=>`<label>${label}<input type="number" name="${prefix}${k}" min="${min}" max="${max}" step="${step}" required value="${esc(values[k])}"></label>`;
const selectField=(name,label,options,value)=>`<label>${label}<select name="${name}">${options.map(id=>`<option value="${id}" ${String(value)===String(id)?'selected':''}>${id}</option>`).join('')}</select></label>`;
const checkField=(name,label,value)=>`<label class="sandbox-check"><input type="checkbox" name="${name}" ${value?'checked':''}>${label}</label>`;
function renderAdvanced(profileId,c){
 const a=c.architecture??createSandboxArchitecture(profileId);
 return `<fieldset><legend>Density distribution and districts</legend><div class="sandbox-grid">${selectField('sandbox-pattern','Distribution',patterns,c.densityPattern??'uniform')}${selectField('sandbox-districtCount','District count',[1,2],c.districtCount??1)}${selectField('sandbox-fringeTier','Fringe density',Object.keys(densityTiers),c.fringeTier??c.densityTier)}${numberField('sandbox-',{densityFalloff:c.densityFalloff??1},['densityFalloff','Density falloff',.1,8,.1])}</div></fieldset>
 <fieldset><legend>Land use (fractions must total 1)</legend><div class="sandbox-grid">${uses.map(k=>numberField('sandbox-share-',c.shares,[k,k,0,1,.01])).join('')}</div></fieldset>
 <fieldset><legend>Architecture</legend>${checkField('sandbox-architecture','Enable physical building envelopes',!!c.architecture)}<p class="muted">Architecture settings apply only when enabled. Frontage is a candidate constraint, not legal access.</p><div class="sandbox-grid">${residentialFields.map(v=>numberField('sandbox-res-',a.residential,v)).join('')}${checkField('sandbox-res-frontage','Require street frontage',a.residential.requireStreetFrontage)}</div>${Object.entries(a.nonresidential).map(([k,p])=>`<fieldset><legend>${k}</legend><div class="sandbox-grid">${nonresFields.map(v=>numberField('sandbox-nonres-'+k+'-',p,v)).join('')}${checkField('sandbox-nonres-'+k+'-frontage','Require street frontage',p.requireStreetFrontage)}</div></fieldset>`).join('')}</fieldset>`;
}
export function validateSandboxControls(request,c){
 if(!request||request.instanceId!==null||!['city','village'].includes(request.generator)||!c)return [];
 const errors=[];
 if(!Object.keys(c.biomeWeights).length)errors.push('Select at least one positive biome weight.');
 if(Math.abs(Object.values(c.shares).reduce((a,b)=>a+b,0)-1)>1e-6)errors.push('Land-use fractions must total 1.');
 try{buildSandboxInput(request,c);}catch(e){errors.push(e.message);}
 return errors;
}
export function renderSandboxControls(profileId,config){
 const c=config??createSandboxPreset(profileId);
 return `<fieldset class="sandbox-controls"><legend>Independent settlement settings</legend><p class="muted">Edit a preset, inspect settings or generate an independent candidate. Use a non-pinned seed.</p><div class="sandbox-grid">${numeric.map(([k,label,min,max,step])=>`<label>${label}<input type="number" name="sandbox-${k}" min="${min}" max="${max}" step="${step}" required value="${esc(c[k])}"></label>`).join('')}</div>
 <fieldset><legend>Residential density</legend><div class="sandbox-density">${Object.entries(densityTiers).map(([id,value],i)=>`<label><input type="radio" name="sandbox-densityTier" value="${id}" ${c.densityTier===id?'checked':''}><svg aria-hidden="true" viewBox="0 0 60 40">${Array.from({length:[2,4,8,12,20][i]},(_,j)=>`<rect x="${4+j%5*11}" y="${3+Math.floor(j/5)*9}" width="8" height="7" rx="1" fill="currentColor"/>`).join('')}</svg><span>${id.replace('-',' ')} · ${value}</span></label>`).join('')}</div></fieldset>
 <fieldset><legend>Geographical features</legend><div class="sandbox-grid">${sandboxFeatures.map(id=>`<label class="sandbox-check"><input type="checkbox" name="sandbox-feature" value="${id}" ${c.features.includes(id)?'checked':''}>${id}</label>`).join('')}</div></fieldset>
 <fieldset><legend>Biome weights (0 excludes)</legend><div class="sandbox-grid">${SANDBOX_BIOME_IDS.map(id=>`<label>${id}<input type="number" name="sandbox-biome-${id}" min="0" max="100" step="1" value="${esc(c.biomeWeights[id]??0)}"></label>`).join('')}</div></fieldset>${renderAdvanced(profileId,c)}</fieldset>`;
}
export function readSandboxControls(data,profileId,previous){
 if(!data.has('sandbox-population'))return null;
 const c=structuredClone(previous??createSandboxPreset(profileId));
 for(const [k] of numeric)c[k]=Number(data.get('sandbox-'+k));
 c.densityTier=data.get('sandbox-densityTier');
 c.features=data.getAll('sandbox-feature');
 c.biomeWeights=Object.fromEntries(SANDBOX_BIOME_IDS.map(id=>[id,Number(data.get('sandbox-biome-'+id))]).filter(([,v])=>v>0));
 if(data.has('sandbox-pattern')){
  c.densityPattern=data.get('sandbox-pattern');c.districtCount=Number(data.get('sandbox-districtCount'));c.fringeTier=data.get('sandbox-fringeTier');c.densityFalloff=Number(data.get('sandbox-densityFalloff'));
  c.shares=Object.fromEntries(uses.map(k=>[k,Number(data.get('sandbox-share-'+k))]));
  c.architecture=null;
  if(data.has('sandbox-architecture')){const a=createSandboxArchitecture(profileId);for(const [k] of residentialFields)a.residential[k]=Number(data.get('sandbox-res-'+k));a.residential.requireStreetFrontage=data.has('sandbox-res-frontage');for(const [use,p] of Object.entries(a.nonresidential)){for(const [k] of nonresFields)p[k]=Number(data.get('sandbox-nonres-'+use+'-'+k));p.requireStreetFrontage=data.has('sandbox-nonres-'+use+'-frontage');}c.architecture=a;}
 }
 return c;
}
