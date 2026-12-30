'use strict';
// Regenera apenas a mídia de demonstração. Nenhum perfil ou token pessoal é utilizado.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const out = path.join(root, 'docs/img/passos');
const site = 'https://flowtest.github.io/flow-kanban/';
const api = 'https://api.github.com/repos/flowtest/kanban-dados';
const viewport = { width:390, height:844 };

async function phone(browser) {
  const page = await browser.newPage({ viewport, locale:'pt-BR', hasTouch:true, isMobile:true });
  page.setDefaultTimeout(6500);
  page.on('dialog', dialog => dialog.accept());
  return page;
}
async function photo(page, name) {
  await page.waitForTimeout(600);
  // Jamais fotografar segredos preenchidos, nem mesmo os fictícios.
  assert.equal(await page.locator('input[type=password]').evaluateAll(xs => xs.some(x => x.value)), false);
  await page.screenshot({path:path.join(out,name+'.png')});
}
async function example(page) {
  await page.evaluate(()=>{
    const b=makeBoard('Estúdio Aurora');
    const jobs=[
      [0,'Revisar a página inicial','Escolher a foto de capa e ajustar os textos da coleção.','alta','Design','Clara Lima',3],
      [0,'Montar o guia de cores','','media','Identidade','',0],
      [0,'Organizar os arquivos','','baixa','Organização','',0],
      [1,'Fotografar a coleção','Luz natural e fundo neutro para os novos produtos.','media','Produção','Bruno Reis',0],
      [1,'Testar no celular','','alta','Desenvolvimento','',2],
      [3,'Aprovar o conceito visual','','baixa','Planejamento','Ana Silva',0],
      [3,'Definir o calendário','','media','Organização','',0]
    ];
    b.tasks=jobs.map(([i,title,desc,priority,tag,person,n])=>({
      id:uid(),title,desc,priority,tag,person,due:'',column:b.columns[i].id,
      checklist:['Selecionar imagens','Editar a chamada','Conferir no celular'].slice(0,n).map((text,k)=>({text,done:k===0}))
    }));
    state={boards:[b,makeBoard('Ideias'),makeBoard('Viagens')],active:b.id,theme:'light'};
    commit();
  });
  await page.waitForTimeout(1000);
}
async function connect(page, secret, label) {
  await page.click('#menuBtn');
  await page.click('#syncButton');
  if (label) await photo(page,label);
  await page.fill('#syncToken',secret);
  await page.click('#syncNow');
  await page.waitForSelector('#syncUpload:enabled');
}

// A API e todos os arquivos do Pages são interceptados antes da rede.
async function pages(browser) {
  let data = null;
  const secret = 'github_pat_' + randomBytes(12).toString('hex');
  async function device() {
    const page=await phone(browser);
    await page.route('**/*',route=>{
      const req=route.request(), url=req.url();
      if(url.startsWith(site)){
        const file=url.slice(site.length).split('?')[0] || 'index.html';
        if (file==='index.html' || /^assets\/[a-z]+\/[a-z0-9.-]+$/.test(file))
          return route.fulfill({path:path.join(root,file)});
      }
      if(!url.startsWith(api)) return route.abort();
      const headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,PUT','access-control-allow-headers':'content-type,authorization'};
      if(req.method()==='OPTIONS')return route.fulfill({headers,status:204});
      assert(req.headers().authorization==='Bearer '+secret);
      const reply=json=>route.fulfill({headers,json});
      if(url===api)return reply({private:true,full_name:'flowtest/kanban-dados'});
      if(req.method()==='PUT'){
        data=JSON.parse(Buffer.from(req.postDataJSON().content,'base64').toString()).data;
        return reply({content:{sha:'2'}});
      }
      return reply({sha:data?'2':'1',encoding:'base64',
        content:Buffer.from(JSON.stringify({format:'flow-v1',data})).toString('base64')});
    });
    await page.goto(site);
    return page;
  }
  const origin=await device();
  await example(origin);
  await connect(origin,secret,'github');
  await photo(origin,'envio');
  await origin.click('#syncUpload');
  await origin.waitForSelector('#syncBadge[data-status=ok]',{state:'attached'});
  assert.equal(data.boards.length,3);
  const mobile=await device();
  await connect(mobile,secret);
  await photo(mobile,'escolha');
  await mobile.click('#syncDownload');
  await mobile.waitForSelector('#syncBadge[data-status=ok]',{state:'attached'});
  await mobile.keyboard.press('Escape');
  assert.equal(await mobile.innerText('#boardName'),'Estúdio Aurora');
  await origin.close();
  return mobile;
}

async function server(browser) {
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'flow-docs-'));
  const key=()=>randomBytes(32).toString('base64url');
  const token=key();
  const child=spawn(process.execPath,[path.join(root,'server.mjs')],{
    env:{...process.env,PORT:'0',FLOW_HOST:'127.0.0.1',FLOW_DIR:folder,FLOW_KEY:key(),FLOW_TOKEN:token},
    stdio:['ignore','pipe','inherit']
  });
  const done=once(child,'close');
  try {
    const [s]=await Promise.race([once(child.stdout,'data'),done.then(()=>{throw Error('Servidor indisponível')})]);
    const home='http://127.0.0.1:'+s.toString().trim().split(' ').pop()+'/';
    const page=await phone(browser);
    await page.route('**/*',r=>r.request().url().startsWith(home)?r.continue():r.abort());
    await page.goto(home);
    await example(page);
    await connect(page,token,'servidor');
    await photo(page,'inicial');
    await page.click('#syncUpload');
    await page.waitForSelector('#syncBadge[data-status=ok]',{state:'attached'});
    await photo(page,'sucesso');
    await page.close();
  } finally {
    child.kill();
    await done;
    fs.rmSync(folder,{recursive:true,force:true});
  }
}

async function move(page) {
  const cdp=await page.context().newCDPSession(page);
  const y=Math.round((await page.locator('.task').first().boundingBox()).y+86);
  const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
  const frames=[], delays=[];
  const frame=async (delay)=>{
    frames.push(await page.screenshot());
    delays.push(delay);
  };
  await frame(900);
  await touch('touchStart',132);
  await page.waitForSelector('.lifted-card');
  await frame(450);
  for(const x of [144,170,207,254,300,335,358,375]){
    await touch('touchMove',x);
    await frame(70);
  }
  const start=Date.now();
  while(Date.now()-start<2170) {
    await frame(70);
    const dt=Date.now()-start;
    if(dt>=2170)break;
    await page.waitForTimeout(25);
  }
  await touch('touchEnd');
  await page.waitForTimeout(540);
  assert(await page.evaluate(()=>current().tasks.find(t=>t.title==='Revisar a página inicial').column===current().columns[3].id));
  await frame(1800);
  await photo(page,'concluido');
  const rgb=await Promise.all(frames.map(png=>sharp(png).removeAlpha().raw().toBuffer()));
  const {width,height}=viewport;
  await sharp(Buffer.concat(rgb),{raw:{width,height:height*rgb.length,channels:3,pageHeight:height}})
    .webp({quality:85,loop:2,delay:delays}).toFile(path.join(out,'gesto.webp'));
  const meta=await sharp(path.join(out,'gesto.webp'),{animated:true}).metadata();
  assert.equal(meta.pageHeight,height);
  console.log('Demonstração do carrossel:',meta.pages,'quadros');
}
async function main() {
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
  try{
    await server(browser);
    const p=await pages(browser);
    await p.waitForTimeout(650);
    await move(p);
    await p.waitForTimeout(1800);
    await p.click('#boardSettings');
    await p.click('#pinSwitchRow');
    await photo(p,'senha');
    await p.keyboard.press('Escape');
    await p.click('#filterToggle');
    await p.selectOption('#priorityFilter','alta');
    await photo(p,'filtros');
    await p.click('#clearFilters');
    await p.keyboard.press('Escape');
    await p.locator('.stages button').first().click();
    await p.waitForTimeout(650);
    await p.locator('.card-options').first().click();
    await p.click('#menuTrash');
    await p.locator('.stages button').last().click();
    await p.waitForTimeout(650);
    await p.click('#toggleTrash');
    await p.waitForTimeout(2400);
    await p.locator('#trashPanel').scrollIntoViewIfNeeded();
    await photo(p,'lixeira');
    await p.locator('[data-restore]').first().click();
    await p.waitForSelector('#trashPanel [data-restore]',{state:'detached'});
    console.log('Capturas prontas. Envio, recebimento e restauração conferidos.');
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
