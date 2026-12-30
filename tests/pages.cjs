'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
 try{
 const errors=[],site='https://flowtest.github.io/kanban/',secret='github_pat_'+'mockTestOnly';
 let privateRepo=true,remote={format:'flow-v1',data:null},version=1;
 const mk=async mobile=>{
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1400,height:980},reducedMotion:'reduce'});
   page.setDefaultTimeout(5500);
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   page.on('dialog',d=>d.accept());
   await page.route('**/*',route=>{
     const req=route.request(),url=req.url();
     if(url.startsWith(site)){
       const rel=url.slice(site.length)||'index.html';
       return route.fulfill({path:path.join(__dirname,'..',rel.split('?')[0])});
     }
     if(url.startsWith('https://api.github.com/repos/flowtest/kanban-dados')){
       let headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,PUT','access-control-allow-headers':'content-type,authorization'};
       if(req.method()==='OPTIONS')return route.fulfill({headers,status:204});
       assert.equal(req.headers().authorization,'Bearer '+secret);
       if(!url.endsWith('/contents/dados.json'))return route.fulfill({headers,json:{private:privateRepo,full_name:'flowtest/kanban-dados'}});
       if(req.method()==='PUT'){
         const body=req.postDataJSON();
         assert(privateRepo);
         if(body.sha!==String(version))return route.fulfill({headers,status:409});
         remote=JSON.parse(Buffer.from(body.content,'base64').toString());
         version++;
         return route.fulfill({headers,json:{content:{sha:String(version)}}});
       }
       return route.fulfill({headers,json:{sha:String(version),encoding:'base64',content:Buffer.from(JSON.stringify(remote)).toString('base64')}});
     }
     return route.abort();
   });
   await page.goto(site);
   const click=s=>page.locator('#'+s).first().click();
   const connect=async()=>{
     if(mobile)await click('menuBtn');
     await click('syncButton');
     await page.fill('#syncToken',secret);
     await click('syncNow');
   };
   const ok=()=>page.waitForFunction(()=>document.getElementById('syncBadge').dataset.status==='ok');
   const close=()=>page.keyboard.press('Escape');
   const task=async title=>{await click('newTask');await page.fill('#taskTitle',title);await page.click('#taskForm button[type=submit]');};
   const refresh=async()=>{if(mobile)await click('menuBtn');await click('syncButton');await click('syncNow')};
   return {page,connect,click,ok,close,task,refresh};
 };
 const a=await mk(false);
 privateRepo=false;await a.connect();
 await a.page.waitForFunction(()=>document.getElementById('syncBadge').dataset.status==='error');
 assert.equal(version,1);await a.close();
 privateRepo=true;
 await a.task('Almoço com João');
 await a.connect();await a.click('syncUpload');await a.ok();await a.close();
 assert(JSON.stringify(remote).includes('Almoço com João'));
 const b=await mk(true);await b.connect();await b.click('syncDownload');await b.ok();await b.close();
 await b.page.waitForSelector('.task:has-text("Almoço com João")');
 await b.task('Entrega no celular');
 await b.page.waitForTimeout(2250);assert(JSON.stringify(remote).includes('Entrega no celular'));
 await a.refresh();await a.page.waitForSelector('.task:has-text("Entrega no celular")');await a.close();
 await a.task('Versão local');
 remote.data.boards[0].name='Versão remota';version++;
 await a.page.waitForFunction(()=>document.getElementById('syncInfo').textContent.includes('diferentes'));
 assert(!JSON.stringify(remote).includes('Versão local'));
 assert(!await a.page.evaluate(code=>JSON.stringify(localStorage).includes(code),secret));
 await a.click('syncButton');await a.click('syncUpload');await a.ok();await a.close();
 assert(JSON.stringify(remote).includes('Versão local'));
 await a.click('boardSettings');await a.click('pinSwitchRow');
 await a.page.fill('#newPin','222222');await a.page.fill('#repeatPin','222222');
 await a.page.click('#nameForm button[type=submit]');
 await a.page.waitForSelector('#lockBoard');await a.page.waitForTimeout(2400);
 assert(remote.data.boards[0].vault);
 assert(!JSON.stringify(remote).includes('Versão local'));
 await a.page.reload();
 assert(await a.page.isVisible('#privateBoard'));
 assert.deepEqual(errors,[]);
 console.log('OK: site em /kanban/, integração simulada, bloqueio de envio público, duas cópias, caracteres, atualização automática, conflito sem sobrescrita, sigilo do token e quadro protegido.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
