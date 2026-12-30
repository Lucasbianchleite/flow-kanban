const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
try{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference',locale:'pt-BR'});
p.setDefaultTimeout(3500);
const errors=[]; p.on('pageerror',e=>{console.log('error',e.message);errors.push(e.message)});
const shot=async n=>{await p.waitForTimeout(410);await p.screenshot({path:path.join(root,'docs/img/'+n+'.png')})};
await p.goto(require('node:url').pathToFileURL(path.join(root,'index.html')).href);
await p.evaluate(()=>{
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
b.tasks=jobs.map(([i,title,desc,priority,tag,person,n])=>({id:uid(),title,desc,priority,tag,person,due:'',column:b.columns[i].id,checklist:['Selecionar imagens','Editar a chamada','Conferir no celular'].slice(0,n).map((text,k)=>({text,done:k===0}))}));
state={boards:[b,makeBoard('Ideias'),makeBoard('Viagens')],active:b.id,theme:'light'};commit();document.body.classList.remove('intro');
});
await p.waitForTimeout(700);await shot('celular');
for (const width of [320,360,390,430,720]){
await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
}
await p.setViewportSize({width:390,height:844});
const client=await p.context().newCDPSession(p);
const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const box=await p.locator('.task').first().boundingBox();

let y=Math.round(box.y+76);
await touch('touchStart',120,y); await p.waitForTimeout(450);
await touch('touchMove',210,y);await touch('touchMove',378,y);await shot('arrasto');
await p.waitForTimeout(1470);
await touch('touchEnd');await p.waitForTimeout(450);
const index=()=>p.evaluate(()=>current().columns.findIndex(c=>c.id===current().tasks.find(t=>t.title.startsWith('Revisar')).column));
assert.equal(await index(),3);
await p.waitForTimeout(2300);
await p.locator('.stages button').nth(2).click();await shot('vazio');
await p.locator('.stages button').nth(1).click();await p.waitForTimeout(550);await p.evaluate(()=>{state.theme='dark';commit()});await shot('noite');
await p.waitForTimeout(500);await p.click('#newTask');assert.equal(await p.locator('#taskColumn option:checked').innerText(),'Em andamento');await p.keyboard.press('Escape');
await p.click('#menuBtn');await shot('menu');await p.click('#closeMenu');
await p.evaluate(()=>{state.theme='light';commit()});
await p.locator('.column').nth(1).locator('.open-card').first().click();await shot('editar');
await p.keyboard.press('Escape');
await p.locator('.column').nth(1).locator('.card-options').first().click();await shot('opcoes');await p.keyboard.press('Escape');
await p.click('#listView');await shot('lista-celular');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
await p.click('#kanbanView');
await p.locator('.stages button').last().click();
await p.waitForTimeout(600);const again=await p.locator('.column').last().locator('.task').first().boundingBox();
y=Math.round(again.y+64);
await touch('touchStart',150,y);await p.waitForTimeout(430);await touch('touchMove',60,y);await touch('touchMove',8,y);
await p.waitForTimeout(2000);await touch('touchEnd');await p.waitForTimeout(510);
assert.equal(await index(),0);
await p.reload();await p.waitForTimeout(300);
await p.evaluate(()=>{const b=current();b.tasks.find(t=>t.title.startsWith('Revisar')).column=b.columns[0].id;b.tasks.sort((a,b)=>Number(b.title.startsWith('Revisar'))-Number(a.title.startsWith('Revisar')));commit()});
await p.setViewportSize({width:1540,height:960});await shot('quadro');
await p.click('#themeBtn');await shot('escuro');await p.click('#listView');await shot('lista');
await p.click('#kanbanView');await p.click('#boardSettings');await p.click('#pinSwitchRow');
await p.fill('#newPin','202020');await p.fill('#repeatPin','202020');await p.click('#nameForm button[type=submit]');
await p.waitForSelector('#lockBoard');await p.click('#lockBoard');await p.waitForSelector('#privateBoard');await p.setViewportSize({width:390,height:844});await shot('protegido');
assert.deepEqual(errors,[]);console.log('OK: 5 larguras, arrasto contínuo nas duas direções, nova tarefa na etapa ativa, lista e menus.');
}finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
