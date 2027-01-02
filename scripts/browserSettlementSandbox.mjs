import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

export async function exerciseSettlementSandbox(page,base,dir,viewport){
 const width=viewport.width;
 const snapshot=()=>page.evaluate(async()=>JSON.stringify([
  Object.entries(localStorage).sort(),Object.entries(sessionStorage).sort(),await indexedDB.databases(),document.cookie
 ]));
 await page.goto(base+'/');
 const button=name=>page.getByRole('button',{name,exact:true});
 await button('Developer Tools').waitFor();
 const before=await snapshot();
 await page.evaluate(()=>{
  window.sandboxWrites=0;
  for(const key of ['setItem','removeItem','clear']){
   const original=Storage.prototype[key];
   Storage.prototype[key]=function(...args){window.sandboxWrites++;return original.apply(this,args);};
  }
 });
 if(width<500)await button('Developer Tools').tap();
 else await button('Developer Tools').click();
 page.setDefaultTimeout(8000);
 const form=page.locator('#developer-generator-form'),result=page.locator('.sandbox-result');
 const field=name=>form.locator('[name="'+name+'"]');
 const edit=(name,value)=>field('sandbox-'+name).fill(String(value));
 const choose=(name,value)=>field('sandbox-'+name).selectOption(value);
 const feature=id=>form.locator('[name=sandbox-feature][value="'+id+'"]');
 const map=result.locator('.sandbox-map'),layer=map.locator('[data-map-layer]');
 const screen=async(name,target=map)=>target.screenshot({path:dir+'/'+name+'-'+width+'.png'});
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow');
 const generate=()=>button('Generate Candidate').click();
 const diagnostics=page.locator('#developer-generator-report');
 const timings=[];
 async function measure(label){
  await form.evaluate(f=>{
   f.addEventListener('submit',()=>{
    const start=performance.now();
    window.submitTime=new Promise(resolve=>{
     const observer=new MutationObserver(()=>{
      if(!document.querySelector('.sandbox-result'))return;
      observer.disconnect();
      requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()-start)));
     });
     observer.observe(document.getElementById('app'),{childList:true,subtree:true});
    });
   },{once:true});
  });
  await generate();
  await page.locator('.sandbox-result, #developer-generator-report:not([role=status])').first().waitFor();
  assert.equal(await result.count(),1,await diagnostics.innerText());
  const submitToFrameMs=await page.evaluate(()=>window.submitTime);
  await fits();
  assert.equal(await map.locator('svg').count(),1);
  const elements=await result.locator('*').count();
  assert.ok(elements<500);
  // Independently time the same exported request and renderer in Chromium.
  const metrics=await result.evaluate(async(el)=>{
   const {parseSandboxExport,runSandboxCandidate}=await import('/js/text/ui/developerSandboxRun.js');
   const {renderSandboxResult}=await import('/js/text/ui/developerSandboxResult.js');
   const payload=parseSandboxExport(decodeURIComponent(el.querySelector('a[download]').href.split(',')[1]));
   const a=performance.now(),run=runSandboxCandidate(payload,payload.sandboxConfig),b=performance.now();
   const template=document.createElement('template');
   template.innerHTML=renderSandboxResult(run.result);
   return {generationMs:b-a,markupAndParseMs:performance.now()-b,frame:[payload.sandboxConfig.width,payload.sandboxConfig.height],status:run.result.status};
  });
  timings.push({label,submitToFrameMs,elements,...metrics});
 }
 await fits();
 await field('seed').fill('5905836');
 await button('Inspect Configuration').click();
 assert.match(await diagnostics.innerText(),/Pinned reference/);
 await generate();
 assert.match(await diagnostics.innerText(),/inspection only/);
 assert.equal(await result.count(),0);
 await field('seed').fill('12');
 await field('generator').selectOption('village');
 assert.equal(await field('profileId').inputValue(),'village-agricultural');
 assert.equal(await field('sandbox-population').inputValue(),'40');
 await edit('population',27);await generate();
 assert.match(await result.innerText(),/Population target\s+27/);
 await screen('village');
 await edit('width',8);await edit('height',8);await edit('reliefMeters',0);await edit('population',2);
 assert.equal(await form.locator('.sandbox-density svg').count(),5);
 await form.locator('input[value="high"]').check();
 assert.equal(await form.locator('input[type=radio]:checked').count(),1);
 await edit('share-residential',1);
 await generate();
 assert.match(await diagnostics.innerText(),/total 1/);
 for(const use of ['commercial','industrial','agricultural','civic','open'])await edit('share-'+use,0);
 await measure('small');
 assert.match(await result.innerText(),/population-target-met/);
 assert.equal(await map.locator('svg').getAttribute('viewBox'),'0 0 8 8');
 assert.equal(await map.locator('svg path').evaluateAll(paths=>paths.flatMap(p=>[...p.getAttribute('d').matchAll(/h(\d+)v1/g)]).reduce((n,m)=>n+Number(m[1]),0)),64);
 const first=await result.innerHTML();
 await generate();
 assert.equal(await result.innerHTML(),first);
 await screen('sandbox',result);
 await button('Keep for comparison').click();
 await field('profileId').selectOption('capital-industrial');
 assert.equal(await field('generator').inputValue(),'city');
 assert.equal(await field('sandbox-population').inputValue(),'1200');
 await field('seed').fill('7');
 await edit('width',24);await edit('height',24);await feature('coast').check();
 await generate();
 assert.match(await diagnostics.innerText(),/construction-or-relocation-needed.*one district/);
 assert.equal(await result.count(),0);
 await field('seed').fill('12');
 await edit('width',48);await edit('height',48);await feature('coast').uncheck();
 await form.locator('input[value="very-high"]').check();
 await choose('pattern','polycentric');
 await choose('districtCount','1');
 await generate();
 assert.match(await diagnostics.innerText(),/requires two districts/);
 await choose('districtCount','2');await choose('fringeTier','low');
 await edit('densityFalloff',1.4);await edit('radiusMeters',300);
 await edit('maximumExpansionDepth',18);await edit('maximumFootprintCells',1500);
 await feature('hills').check();await feature('valley').check();
 await edit('biome-grassland',3);await edit('biome-temperate-forest',2);
 await field('sandbox-architecture').check();
 await edit('res-maximumFloors',3);await edit('res-internalLaneWidthMeters',2);
 await edit('nonres-industrial-floors',3);await field('sandbox-nonres-industrial-frontage').check();
 await screen('controls',form);
 await measure('medium');
 assert.match(await result.innerText(),/Previous · village-agricultural/);
 const original=await result.innerHTML();
 const downloadPromise=page.waitForEvent('download');
 await result.getByRole('link',{name:'Export configuration'}).click();
 const download=await downloadPromise;
 const file=dir+'/city-'+width+'.json';
 await download.saveAs(file);
 const source=await readFile(file,'utf8'),doc=JSON.parse(source);
 assert.equal(doc.settings.densityTier,'very-high');
 assert.deepEqual(doc.settings.features,['hills','valley']);
 assert.deepEqual(doc.settings.biomeWeights,{grassland:3,'temperate-forest':2});
 assert.equal(doc.resolvedSettings.landPolicy.densityPolicy.radiusMeters,300);
 assert.equal(doc.resolvedSettings.nonresidentialPolicies.industrial.floors,3);
 assert.equal(doc.resolvedSettings.parcelPolicy.internalLaneWidthMeters,2);
 const layers=await layer.locator('option').evaluateAll(options=>options.map(o=>o.value));
 assert.equal(layers.length,10);
 const held=await result.elementHandle();
 for(const id of layers){
  await layer.selectOption(id);
  assert.equal(await map.locator('svg').count(),1);
  assert.equal(await map.locator('svg').getAttribute('aria-label'),id+' candidate map');
  assert.ok(await map.locator('svg path').count());
  assert.ok(await map.locator('.map-legend span').count());
  assert.ok(await held.evaluate(el=>el.isConnected));
  if(id==='density'||id==='biomes')await screen(id);
  await fits();
 }
 await layer.selectOption('buildings');
 assert.match(await map.innerText(),/envelope/);
 if(width<500)await button('Zoom in').tap();
 else await button('Zoom in').click();
 await button('Zoom in').click();
 const view=()=>map.locator('svg').getAttribute('viewBox');
 assert.equal(await view(),'18 18 12 12');
 await button('Pan east').click();
 assert.equal(await view(),'21 18 12 12');
 await screen('buildings');
 const overlay=map.locator('[data-road-overlay]');
 await overlay.uncheck();
 assert.doesNotMatch(await map.innerText(),/screened road/);
 await overlay.check();
 assert.match(await map.innerText(),/screened road/);
 await button('Reset view').click();
 assert.equal(await view(),'0 0 48 48');
 await page.getByText('Replay exported configuration',{exact:true}).click();
 const replay=page.locator('#sandbox-replay');
 await replay.locator('textarea').fill(JSON.stringify({...doc,version:9}));
 await button('Replay candidate').click();
 assert.match(await replay.innerText(),/version/);
 await edit('population',8);
 await replay.locator('textarea').fill(source);await button('Replay candidate').click();
 assert.equal(await result.innerHTML(),original);
 await field('generator').selectOption('village');
 await edit('width',128);await edit('height',128);
 await edit('population',300);await edit('moisture',.7);
 for(const id of ['river','lake','wetland'])await feature(id).check();
 await edit('minimumCatchmentCells',10);await edit('biome-wetland',1);await edit('biome-tundra',1);
 for(const action of ['edit','tab']){
  const started=page.waitForEvent('worker');
  await generate();
  const firstWorker=await started;
  const cancelled=new Promise(resolve=>firstWorker.once('close',resolve));
  if(action==='edit')await edit('population',301);
  else await button('Database Files').click();
  await cancelled;
  if(action==='tab')await button('Generators').click();
  assert.equal(await diagnostics.count(),0);
  assert.equal(await result.count(),0);
  await edit('population',300);
 }
 await measure('large');
 await page.waitForFunction(()=>!document.querySelector('[role=status]#developer-generator-report'));
 assert.equal(page.workers().length,0);
 assert.match(await result.innerText(),/tundra .*unmet/);
 await layer.selectOption('hydrology');
 assert.match(await map.innerText(),/river/);
 await screen('hydrology');
 await button('Database Files').click();assert.equal(await result.count(),0);
 assert.ok(await page.locator('.developer-file-list a[target="_blank"]').count());
 await fits();await button('Generators').click();await result.waitFor();
 await button('Close Dev Tools').click();await button('Developer Tools').waitFor();
 assert.equal(await result.count(),0);
 assert.equal(await snapshot(),before);
 assert.equal(await page.evaluate(()=>window.sandboxWrites),0);
 // Secondary mounted-app check for state inaccessible through the public page.
 const isolated=await page.evaluate(async()=>{
  const {createDomApp}=await import('/js/text/ui/domApp.js');
  const host=document.createElement('div'),app=createDomApp({host});
  try{
   const snapshot=()=>JSON.stringify([app.state,app.getSession(),app.listCharacters()]);
   const before=snapshot();
   app.dispatch('ui.developerTools.open');
   app.dispatch('ui.developerTools.generate',{generator:'village',profileId:'village-agricultural',seed:'12'});
   const generated=!!app.uiState.developerSandboxResult?.candidate;
   const rejected=!app.dispatch('locality.look').ok;
   app.dispatch('ui.developerTools.close');
   return generated&&rejected&&before===snapshot()&&!app.uiState.developerSandboxResult;
  }finally{app.destroy();}
 });
 assert.ok(isolated);
 return {replay:true,exportReplay:true,storageUnchanged:true,isolated,mapLayers:layers.length,workerCancellation:['edit','tab'],close:true,timings};
}
