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
  evidence.push({viewport,status:'PASS'});await page.close();
 }
}finally{await writeFile(dir+'/report.json',JSON.stringify(evidence,null,2));await browser?.close();server.kill();}
