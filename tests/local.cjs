'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
 try{
 const {spawn}=require('node:child_process');
 const {randomBytes}=require('node:crypto');
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'flow-test-'));
 const secret=randomBytes(32).toString('base64url');
 const env={...process.env,PORT:'0',FLOW_HOST:'127.0.0.1',FLOW_DIR:dir,FLOW_KEY:randomBytes(32).toString('base64url'),FLOW_TOKEN:secret};
 const srv=spawn(process.execPath,[path.join(__dirname,'../server.mjs')],{env,stdio:['ignore','pipe','inherit']});
 try{
 const port=await new Promise((ok,fail)=>{
   srv.stdout.once('data',s=>ok(s.toString().trim().split(' ').pop()));
   srv.once('exit',()=>fail(Error('Falha ao iniciar servidor')));
 });
 const site='http://127.0.0.1:'+port+'/',errors=[];
 const api=site+'api/boards';
 const headers={Authorization:'Bearer '+secret,'Content-Type':'application/json'};
 assert.equal((await fetch(api)).status,401);
 for(const file of ['.env','server.mjs','flow.sqlite','.git/config','docs/img/quadro.png'])assert.equal((await fetch(site+file)).status,404);
 const empty=await (await fetch(api,{headers})).json();
 assert.equal(empty.data,null);
 const get=async()=> (await fetch(api,{headers})).json();
  const mk=async mobile=>{
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1400,height:980},reducedMotion:'reduce'});
   page.setDefaultTimeout(5500);
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   page.on('dialog',d=>d.accept());

 page.on('request',r=>assert(r.url().startsWith(site)||r.url().startsWith('data:')));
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

 await a.task('Almoço com João');
 await a.connect();await a.click('syncUpload');await a.ok();await a.close();
 const first=await get();
 assert(JSON.stringify(first).includes('Almoço com João'));
 assert(!fs.readFileSync(path.join(dir,'flow.sqlite')).includes('Almoço com João'));
 assert.equal((await fetch(api,{method:'PUT',headers,body:JSON.stringify({...first,version:empty.version})})).status,409);
 const b=await mk(true);await b.connect();await b.click('syncDownload');await b.ok();await b.close();
 await b.page.waitForSelector('.task:has-text("Almoço com João")');
 await b.task('Entrega no celular');
 await b.page.waitForTimeout(2250);
 assert(JSON.stringify(await get()).includes('Entrega no celular'));
 await a.refresh();await a.page.waitForSelector('.task:has-text("Entrega no celular")');await a.close();
 await a.page.reload();await a.ok();
 assert.deepEqual(errors,[]);
 console.log('OK: SQLite, autenticação, arquivos privados, conflito, duas sessões e reconexão.');
 }finally{srv.kill();await new Promise(resolve=>srv.exitCode!==null?resolve():srv.once('close',resolve));fs.rmSync(dir,{recursive:true,force:true})}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
