import {createSandboxPreset} from './developerSettlementConfig.js';
import {densityTiers} from '../../../scripts/settlementDensityField.mjs';
import {SANDBOX_BIOME_IDS} from '../../../scripts/settlementSandboxBiomes.mjs';
export const sandboxFeatures=Object.freeze(['coast','hills','valley','lake','river','wetland']);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const numeric=[['population','Target population',1,1000000,1],['width','Grid width',8,128,1],['height','Grid height',8,128,1],['cellMeters','Cell size (m)',5,100,1],['baseElevationMeters','Base elevation (m)',1,4000,1],['reliefMeters','Relief (m)',0,1000,1],['moisture','Moisture (0–1)',0,1,.01],['temperatureC','Temperature (°C)',-50,50,1]];
export function renderSandboxControls(profileId,config){
 const c=config??createSandboxPreset(profileId);
 return `<fieldset class="sandbox-controls"><legend>Independent settlement settings</legend><p class="muted">Edit a preset, then inspect to retain the settings. Generation is not enabled yet.</p><div class="sandbox-grid">${numeric.map(([k,label,min,max,step])=>`<label>${label}<input type="number" name="sandbox-${k}" min="${min}" max="${max}" step="${step}" required value="${esc(c[k])}"></label>`).join('')}</div>
 <fieldset><legend>Residential density</legend><div class="sandbox-density">${Object.entries(densityTiers).map(([id,value],i)=>`<label><input type="radio" name="sandbox-densityTier" value="${id}" ${c.densityTier===id?'checked':''}><svg aria-hidden="true" viewBox="0 0 60 40">${Array.from({length:[2,4,8,12,20][i]},(_,j)=>`<rect x="${4+j%5*11}" y="${3+Math.floor(j/5)*9}" width="8" height="7" rx="1" fill="currentColor"/>`).join('')}</svg><span>${id.replace('-',' ')} · ${value}</span></label>`).join('')}</div></fieldset>
 <fieldset><legend>Geographical features</legend><div class="sandbox-grid">${sandboxFeatures.map(id=>`<label class="sandbox-check"><input type="checkbox" name="sandbox-feature" value="${id}" ${c.features.includes(id)?'checked':''}>${id}</label>`).join('')}</div></fieldset>
 <fieldset><legend>Biome weights (0 excludes)</legend><div class="sandbox-grid">${SANDBOX_BIOME_IDS.map(id=>`<label>${id}<input type="number" name="sandbox-biome-${id}" min="0" max="100" step="1" value="${esc(c.biomeWeights[id]??0)}"></label>`).join('')}</div></fieldset></fieldset>`;
}
export function readSandboxControls(data,profileId,previous){
 if(!data.has('sandbox-population'))return null;
 const c=structuredClone(previous??createSandboxPreset(profileId));
 for(const [k] of numeric)c[k]=Number(data.get('sandbox-'+k));
 c.densityTier=data.get('sandbox-densityTier');
 c.features=data.getAll('sandbox-feature');
 c.biomeWeights=Object.fromEntries(SANDBOX_BIOME_IDS.map(id=>[id,Number(data.get('sandbox-biome-'+id))]).filter(([,v])=>v>0));
 return c;
}
