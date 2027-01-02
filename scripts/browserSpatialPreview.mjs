import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const port=4187,base='http://127.0.0.1:'+port,dir='artifacts/browser-spatial-preview';
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['scripts/serve.js'],{env:{...process.env,PORT:String(port),HOST:'127.0.0.1'},stdio:'inherit'});
let browser;const evidence=[];
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 const module=await fetch(base+'/docs/map-pilots/brasshavenKnowledgePreview.mjs');assert.match(module.headers.get('content-type'),/javascript/);
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/docs/map-pilots/brasshaven-knowledge-preview.html');
  await page.getByText('You know 1 sector(s) and 0 point(s) of interest.').waitFor();
  assert.equal(await page.locator('#map circle').count(),1);
  assert.equal(await page.locator('#directory').innerText(),'Nothing learned in this directory yet.');
  await page.screenshot({path:dir+'/arrival-'+viewport.width+'.png',fullPage:true});
  await page.locator('#profile').selectOption('acquainted');
  await page.getByText('You know 4 sector(s) and 1 point(s) of interest.').waitFor();
  assert.equal(await page.locator('#map circle').count(),2);
  await page.locator('#area').click();assert.equal(await page.locator('#directory').innerText(),'Known merchant');
  assert.equal(await page.locator('button[aria-pressed=true]').count(),1);
  assert.ok(!(await page.locator('body').innerText()).includes('Dessa Rivet'));
  await page.locator('#streets').click();assert.equal(await page.locator('#directory p').count(),4);
  await page.locator('#observe').click();assert.match(await page.locator('#inspection').innerText(),/No additional facts learned/);
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:dir+'/acquainted-'+viewport.width+'.png',fullPage:true});
  await page.locator('#profile').selectOption('arrival');assert.equal(await page.locator('#map circle').count(),1);
  assert.equal(await page.locator('#directory p').count(),1);assert.deepEqual(errors,[]);
  const sandbox=await page.evaluate(async()=>{
   const {generateDeveloperSettlement}=await import('/js/text/ui/developerSettlementAdapter.js');
 const terrain={width:4,height:4,cellMeters:10,cells:Array.from({length:16},(_,i)=>({x:i%4,y:Math.floor(i/4),elevation:10,slope:0,suitability:90,moisture:.3,flood:false,kind:'lowland'}))};
 const context={revision:1,canonical:false,legalEdge:false,localSeed:12,profiles:[{id:'village-agricultural',revision:1}],frame:{id:'fixture',width:4,height:4,cellMeters:10,originMeters:[0,0],axis:'x-east-y-south',sampleConvention:'cell-center'},terrainSource:{mode:'independent-seeded',id:'fixture',revision:1,provenance:'test'},region:null,population:null,densityPeoplePerKm2:null,industry:null,landUse:null,authoredConstraints:null};
 const config={revision:1,anchors:[{id:'farm',kind:'outdoor',target:[1,1]}],connections:[],regionalApproaches:[],waterfronts:[]};

 const projection={revision:1,districtIds:['farm'],expansionDepth:1,sectorRoadBudget:4,minimumSuitability:45,reservedCells:[0],thresholdKinds:{},placeSpaces:{},poiThresholds:{}};



 const request={contractVersion:1,generator:'village',profileId:'village-agricultural',profileRevision:1,seed:12,instanceId:null,canonical:false,legalEdge:false};
 const input={terrain,context,approachConfig:config,projectionConfig:projection,maximumExpansionDepth:3,maximumFootprintCells:16,landPolicy:{population:4,densityPeoplePerKm2:10000,shares:{residential:1,commercial:0,industrial:0,agricultural:0,civic:0,open:0}}};

   const before=JSON.stringify(input),result=generateDeveloperSettlement(request,input);
   return {status:result.status,canonical:result.canonical,legalEdge:result.legalEdge,replay:JSON.stringify(result)===JSON.stringify(generateDeveloperSettlement(request,input)),unchanged:before===JSON.stringify(input),storage:localStorage.length+sessionStorage.length};
  });
  assert.deepEqual(sandbox,{status:'population-target-met',canonical:false,legalEdge:false,replay:true,unchanged:true,storage:0});
  assert.deepEqual(errors,[]);
  await page.goto(base+'/');
  await page.getByRole('button',{name:'Developer Tools',exact:true}).click();
  const form=page.locator('#developer-generator-form');
  await form.waitFor();
  const storageBefore=await page.evaluate(()=>JSON.stringify([Object.entries(localStorage).sort(),Object.entries(sessionStorage).sort()]));
  await form.locator('[name="seed"]').fill('12');
  await form.locator('[name="sandbox-width"]').fill('8');
  await form.locator('[name="sandbox-height"]').fill('8');
  await form.locator('[name="sandbox-reliefMeters"]').fill('0');
  await form.locator('[name="sandbox-population"]').fill('2');
  await form.locator('[name="sandbox-densityTier"][value="high"]').check();
  for(const use of ['residential','commercial','industrial','agricultural','civic','open'])await form.locator('[name="sandbox-share-'+use+'"]').fill(use==='residential'?'1':'0');
  await form.getByRole('button',{name:'Generate Candidate',exact:true}).click();
  const result=page.locator('.sandbox-result');
  await result.waitFor();
  assert.match(await result.innerText(),/population-target-met/);
  assert.equal(await result.locator('svg').count(),7);
  assert.equal(await result.locator('svg[aria-label="land-use candidate map"] rect').count(),64);
  const first=await result.innerHTML();
  await page.screenshot({path:dir+'/sandbox-'+viewport.width+'.png',fullPage:true});
  await form.getByRole('button',{name:'Generate Candidate',exact:true}).click();
  assert.equal(await result.innerHTML(),first);
  assert.equal(await page.evaluate(()=>JSON.stringify([Object.entries(localStorage).sort(),Object.entries(sessionStorage).sort()])),storageBefore);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByRole('button',{name:'Database Files',exact:true}).click();
  assert.equal(await result.count(),0);
  await page.getByRole('button',{name:'Generators',exact:true}).click();
  await result.waitFor();
  await page.getByRole('button',{name:'Close Dev Tools',exact:true}).click();
  await page.getByRole('button',{name:'Developer Tools',exact:true}).waitFor();
  assert.equal(await result.count(),0);
  assert.deepEqual(errors,[]);
  evidence.push({viewport,status:'PASS',sandbox,workspace:{replay:true,storageUnchanged:true,mapLayers:7,close:true}});await page.close();
 }
}finally{await writeFile(dir+'/report.json',JSON.stringify(evidence,null,2));await browser?.close();server.kill();}
