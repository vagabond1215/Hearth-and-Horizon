import {createSandboxPreset,createSandboxArchitecture,buildSandboxInput} from './developerSettlementConfig.js';
import {densityTiers} from '../../../scripts/settlementDensityField.mjs';
import {SANDBOX_BIOME_IDS} from '../../../scripts/settlementSandboxBiomes.mjs';
export const sandboxFeatures=['coast','hills','valley','lake','river','wetland'];
const frame=[
 ['width','Width (cells)',8,128],['height','Height (cells)',8,128],['cellMeters','Cell size (m)',5,100],
 ['baseElevationMeters','Base elevation (m)',1,4000],['reliefMeters','Relief (m)',0,1000],
 ['moisture','Moisture (0–1)',0,1,.01],['temperatureC','Temperature (°C)',-50,50]
];
const growth=[
 ['population','Population target',1,1000000],['maximumExpansionDepth','Maximum depth (cells)',2,34],
 ['maximumFootprintCells','Footprint limit (cells)',1,16384,1,'Full frame']
];
const gradient=[['densityFalloff','Falloff exponent',.1,8,.1],['radiusMeters','Radius (m)',1,50000,1,'Half short axis']];
const river=[['minimumCatchmentCells','River catchment (cells)',2,16384]];
const residential=[
 ['minimumPlotMeters','Minimum plot side (m)',1,100],['maximumCoverage','Max. coverage',.05,1,.05],
 ['minimumSetbackMeters','Min. setback (m)',0,50,.5],['maximumFloors','Max. floors',1,20],
 ['floorAreaPerPerson','Area per resident (m²)',5,100],['internalLaneWidthMeters','Internal lane (m)',0,99,.5]
];
const nonres=[['plotsPerSide','Plots per side',1,16],['coverage','Coverage',0,1,.05],['setbackMeters','Setback (m)',0,50,.5],['floors','Floors',1,20]];
const uses=['residential','commercial','industrial','agricultural','civic','open'];
const allocations=uses.map(k=>[k,k,0,1,.01]);
const biomes=SANDBOX_BIOME_IDS.map(k=>[k,k,0,100]);
const patterns=['uniform','centralized','polycentric','peripheral'];
const fields=(values,list,prefix='')=>list.map(([k,label,min,max,step=1,placeholder])=>
 `<label ${prefix==='biome-'&&values[k]>0?'data-selected':''}>${label}<input type="number" name="sandbox-${prefix}${k}" min="${min}" max="${max}" step="${step}"
 ${placeholder?'placeholder="'+placeholder+'"':'required'} value="${values[k]??(placeholder?'':0)}"></label>`).join('');
const select=(id,label,options,v)=>`<label>${label}<select name="sandbox-${id}">${options.map(k=>
 `<option value="${k}" ${k===v?'selected':''}>${k}${densityTiers[k]?' · '+densityTiers[k]:''}</option>`).join('')}</select></label>`;
const check=(name,label,on)=>`<label class="sandbox-check"><input type="checkbox" name="sandbox-${name}" ${on?'checked':''}>${label}</label>`;
const total=c=>Object.values(c.shares).reduce((sum,v)=>sum+v,0);
const allocationLabel=sum=>`Allocated ${sum.toFixed(2)} / 1.00${Math.abs(sum-1)>1e-8?' · adjust shares':''}`;

export function renderSandboxControls(profileId,config){
 const c=config??createSandboxPreset(profileId);
 const a=c.architecture??createSandboxArchitecture(profileId);
 return `<div class="sandbox-controls">
 <fieldset><legend>Terrain & geography</legend>
 <div class="sandbox-grid">${fields(c,frame)}</div>
 <div class="sandbox-features">${sandboxFeatures.map(id=>`<label class="sandbox-check"><input type="checkbox" name="sandbox-feature" value="${id}" ${c.features.includes(id)?'checked':''}>${id}</label>`).join('')}</div>
 <fieldset class="river-settings" ${c.features.includes('river')?'':'hidden disabled'}>${fields(c,river)}</fieldset>
 <p class="muted">Rivers require downhill drainage. Wetlands need moist, low banks. Flood screening is provisional.</p></fieldset>
 <fieldset><legend>Biome mix</legend><p>Relative weights · 0 excludes a biome. Climate and elevation limit coverage.</p>
 <div class="sandbox-grid biome-weights">${fields(c.biomeWeights,biomes,'biome-')}</div></fieldset>
 <fieldset><legend>Population & residential density</legend><div class="sandbox-grid">${fields(c,growth)}</div>
 <p id="density-label">Core target · people per residential km²</p>
 <div class="sandbox-density" role="radiogroup" aria-labelledby="density-label">${Object.entries(densityTiers).map(([id,value],i)=>
 `<label><input type="radio" name="sandbox-densityTier" value="${id}" ${c.densityTier===id?'checked':''}>
 <svg aria-hidden="true" viewBox="0 0 60 40">${[6,13,8,16,3,11,18,1,14,5,10,12,0,19,9,2,4,7,15,17].slice(0,[2,4,8,12,20][i]).map(j=>`<rect x="${4+j%5*11}" y="${3+Math.floor(j/5)*9}" width="8" height="7" rx="1" fill="currentColor"/>`).join('')}</svg>
 <span>${id.replace('-',' ')} · ${value.toLocaleString('en-US')}</span></label>`).join('')}</div>
 <div class="sandbox-grid">${select('pattern','Distribution',patterns,c.densityPattern)}${select('districtCount','District count',[1,2],c.districtCount)}</div>
 <fieldset class="gradient-settings" ${c.densityPattern==='uniform'?'hidden disabled':''}><div class="sandbox-grid">
 ${select('fringeTier','Fringe density',Object.keys(densityTiers),c.fringeTier)}${fields(c,gradient)}</div>
 <p>Distance follows terrain and roads. Polycentric needs two districts. Peripheral needs a denser fringe.</p></fieldset>
 <p class="muted">Two districts request a screened connecting road. A single district has no street frontage.</p></fieldset>
 <fieldset><legend>Land use</legend><p>Fractions of eligible cells. These are land envelopes only, without jobs or trade.</p>
 <div class="sandbox-grid">${fields(c.shares,allocations,'share-')}</div><output class="allocation-total">${allocationLabel(total(c))}</output></fieldset>
 <fieldset><legend>Architecture</legend>${check('architecture','Enable physical building envelopes',!!c.architecture)}
 <div class="architecture-settings" ${c.architecture?'':'hidden'}>
 <p>Coverage is a fraction. Internal lanes apply only where adjacent roads, plot sizes and demand allow. Frontage conveys no legal access. Sandbox limit · 50,000 plots.</p>
 ${Object.entries({residential:a.residential,...a.nonresidential}).map(([use,p])=>{
    const home=use==='residential',prefix=home?'res-':'nonres-'+use+'-';
    return `<fieldset ${c.architecture?'':'disabled'}><legend>${use}</legend><div class="sandbox-grid">
    ${fields(p,home?residential:nonres,prefix)}${check(prefix+'frontage','Require street frontage',p.requireStreetFrontage)}</div></fieldset>`;
 }).join('')}</div></fieldset></div>`;
}

export function updateSandboxControls(form,target){
 if(target.name.startsWith('sandbox-biome-'))target.closest('label').toggleAttribute('data-selected',target.valueAsNumber>0);
 const el=name=>form.elements.namedItem('sandbox-'+name);
 if(target.name==='profileId'||target.name==='generator'){
  const profile=form.elements.profileId,generator=form.elements.generator;
  if(target===generator)profile.value=generator.value==='city'?'capital-industrial':'village-agricultural';
  else generator.value=profile.value==='capital-industrial'?'city':'village';
  form.querySelector('.sandbox-controls').outerHTML=renderSandboxControls(profile.value);
 }
 for(const [selector,enabled] of [
  ['.gradient-settings',el('pattern').value!=='uniform'],
  ['.river-settings',form.querySelector('[value="river"]').checked],
  ['.architecture-settings',el('architecture').checked]
 ]){
  const group=form.querySelector(selector);
  group.hidden=!enabled;
  for(const field of group.matches('fieldset')?[group]:group.querySelectorAll('fieldset'))field.disabled=!enabled;
 }
 form.querySelector('.allocation-total').value=allocationLabel(uses.reduce((sum,k)=>sum+Number(el('share-'+k).value),0));
}

export function readSandboxControls(data,profileId,previous){
 if(!data.has('sandbox-population'))return null;
 const c=structuredClone(previous??createSandboxPreset(profileId));
 const read=(obj,list,prefix='')=>{
  for(const [k,,,,,optional] of list){
   const raw=data.get('sandbox-'+prefix+k);
   if(raw!==null)obj[k]=optional&&raw===''?null:Number(raw);
  }
 };
 read(c,[...frame,...growth,...gradient,...river]);
 c.densityTier=data.get('sandbox-densityTier');
 c.features=data.getAll('sandbox-feature');
 if(!c.features.includes('river'))c.minimumCatchmentCells=16;
 c.biomeWeights=Object.fromEntries(SANDBOX_BIOME_IDS.map(id=>[id,Number(data.get('sandbox-biome-'+id))]).filter(([,v])=>v>0));
 if(data.has('sandbox-pattern')){
  c.densityPattern=data.get('sandbox-pattern');
  c.districtCount=Number(data.get('sandbox-districtCount'));
  c.fringeTier=data.get('sandbox-fringeTier')??c.fringeTier;
  if(c.densityPattern==='uniform'){
   c.densityFalloff=1;
   c.radiusMeters=null;
  }
  read(c.shares,allocations,'share-');
  c.architecture=null;
  if(data.has('sandbox-architecture')){
   const a=createSandboxArchitecture(profileId);
   read(a.residential,residential,'res-');
   a.residential.requireStreetFrontage=data.has('sandbox-res-frontage');
   for(const [use,p] of Object.entries(a.nonresidential)){
    read(p,nonres,'nonres-'+use+'-');
    p.requireStreetFrontage=data.has('sandbox-nonres-'+use+'-frontage');
   }
   c.architecture=a;
  }
 }
 return c;
}

export function validateSandboxControls(request,c){
 if(!request||request.instanceId!==null||!['city','village'].includes(request.generator)||!c)return [];
 const errors=[];
 function validate(obj,list){
  for(const [k,label,min,max,step=1,optional] of list){
   const v=obj[k];
   if(optional&&v===null)continue;
   if(!Number.isFinite(v)||v<min||v>max||Math.abs(v/step-Math.round(v/step))>1e-8)errors.push(`${label} must be ${min}–${max} in steps of ${step}.`);
  }
 }
 validate(c,[...frame,...growth,...gradient,...river]);
 if(!Object.keys(c.biomeWeights).length)errors.push('Select at least one positive biome weight.');
 if(Object.keys(c.biomeWeights).some(k=>!SANDBOX_BIOME_IDS.includes(k))||Object.values(c.biomeWeights).some(v=>!Number.isInteger(v)||v<1||v>100))errors.push('Use supported biome weights from 1 to 100.');
 if(!Array.isArray(c.features)||new Set(c.features).size!==c.features.length||c.features.some(k=>!sandboxFeatures.includes(k)))errors.push('Use distinct supported features.');
 validate(c.shares,allocations);
 if(Math.abs(total(c)-1)>1e-8)errors.push('Land-use fractions must total 1.');
 if(c.architecture){
  validate(c.architecture.residential,residential);
  for(const p of Object.values(c.architecture.nonresidential))validate(p,nonres);
  if(c.architecture.residential.internalLaneWidthMeters>=c.cellMeters)errors.push('Lane width must be smaller than cell size.');
 }
 if(c.densityPattern==='polycentric'&&c.districtCount!==2)errors.push('Polycentric density requires two districts.');
 if(c.densityPattern==='peripheral'&&densityTiers[c.densityTier]>=densityTiers[c.fringeTier])errors.push('Peripheral density requires a denser fringe than core.');
 if(!errors.length)try{buildSandboxInput(request,c);}catch(e){errors.push(e.message);}
 return errors;
}
