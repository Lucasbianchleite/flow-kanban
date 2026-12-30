'use strict';
// O Markdown é a fonte única dos guias. A versão HTML é um artefato local.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { marked } = require('marked');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const docs = path.join(root, 'docs');
const output = path.join(root, 'manual');
const previews = path.join(docs, 'img/guias');
const repository = 'https://github.com/Lucasbianchleite/flow-kanban';
const chapters = [
  ['uso', 'Primeiro quadro', '#1769d6'],
  ['pages', 'GitHub Pages', '#7047bb'],
  ['servidor', 'Servidor local', '#00745c'],
  ['sincronizacao', 'Sincronização e backup', '#ad5411'],
  ['desenvolvimento', 'Arquitetura e testes', '#1d60a5'],
  ['api', 'API local', '#5f44b2'],
];
const number = n => String(n).padStart(2,'0');

function resolveLink(_, url) {
  if(url==='../README.md')return 'href="'+repository+'"';
  if(url.startsWith('../'))return 'href="'+repository+'/blob/main/'+url.slice(3)+'"';
  if(url==='README.md')return 'href="index.html"';
  return 'href="'+url.replace(/\.md$/,'.html')+'"';
}

function build(id, index) {
  const file = path.join(docs, (id==='index'?'README':id)+'.md');
  const [heading,...body] = fs.readFileSync(file,'utf8').split(/\r?\n/);
  const title = heading.replace(/^# \S+ /u,'');
  const color = chapters[index]?.[2] ?? '#1769d6';
  const nav = chapters.map(([key,label,tone],i)=>`
    <a href="${key}.html" style="--c:${tone}"${index===i?' aria-current="page"':''}><b>${number(i+1)}</b>${label}</a>`).join('');
  const content = marked.parse(body.join('\n'))
    .replace(/href="([^"]+)"/g,resolveLink)
    .replaceAll('<table>', '<div class="table"><table>')
    .replaceAll('</table>', '</table></div>')
    .replace(/<img src="([^"]+)" alt="([^"]+)">/g,(tag,src,alt,offset,source)=>source[offset-1]==='>' && /<a [^>]*>$/.test(source.slice(0,offset)) ? tag : `<a href="${src}" aria-label="Ampliar imagem · ${alt}">${tag}</a>`);
  const page = `<!doctype html>
<html lang="pt-BR" style="--accent:${color}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' file:; base-uri 'none'">
<title>${title} · Flow Kanban</title>
<link rel="stylesheet" href="manual.css">
</head>
<body>
<header><div class="bar">
  <a class="brand" href="index.html"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>Flow</a>
  <span>Manual do projeto</span><a class="project" href="${repository}">Ver no GitHub ↗</a>
</div></header>
<div class="shell">
  <aside><small>Guias</small><nav aria-label="Guias">${nav}</nav><a href="index.html">Índice do manual</a></aside>
  <main>
    <div class="hero"><span class="chapter">${index<0?'Documentação':'Guia '+number(index+1)+' de '+number(chapters.length)}</span><h1>${title}</h1></div>
    <article>${content}</article>
  </main>
</div>
</body></html>`;
  fs.writeFileSync(path.join(output,id+'.html'),page);
}

async function main() {
  fs.mkdirSync(output,{recursive:true});
  fs.mkdirSync(previews,{recursive:true});
  fs.copyFileSync(path.join(__dirname,'manual.css'),path.join(output,'manual.css'));
  fs.copyFileSync(path.join(root,'assets/img/horizonte.svg'),path.join(output,'horizonte.svg'));
  fs.cpSync(path.join(docs,'img'),path.join(output,'img'),{recursive:true});
  chapters.forEach(([id],i)=>build(id,i));
  build('index',-1);
  const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
  try{
    const page=await browser.newPage({locale:'pt-BR',reducedMotion:'reduce'});
    const errors=[];
    page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text())});
    async function check(id,width) {
      await page.setViewportSize({width,height:width===390?844:563});
      await page.goto(pathToFileURL(path.join(output,id+'.html')).href);
      const stats=await page.evaluate(async()=>{
        await document.fonts.ready;
        return {width:document.documentElement.scrollWidth,
          missing:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.alt),
          links:[...document.links].map(a=>a.getAttribute('href')).filter(s=>!s.startsWith('http'))};
      });
      assert.equal(stats.width,width,id+' com rolagem lateral');
      assert.deepEqual(stats.missing,[]);
      for(const file of stats.links)assert(fs.existsSync(path.join(output,file)),id+' → '+file);
    }
    for(const [id] of chapters){
      await check(id,390);
      await check(id,1100);
      // Finalizar a prévia entre o destaque e o próximo título em qualquer sistema.
      const gap=await page.evaluate(()=>({
        end:document.querySelector('blockquote').getBoundingClientRect().bottom,
        next:document.querySelector('h2').getBoundingClientRect().top
      }));
      await page.setViewportSize({width:1100,height:Math.round((gap.end+gap.next)/2)});
      const dest=path.join(previews,id+'.png');
      await page.screenshot({path:dest});
      fs.mkdirSync(path.join(output,'img/guias'),{recursive:true});
      fs.copyFileSync(dest,path.join(output,'img/guias',id+'.png'));
    }
    for(const width of [390,1100]) await check('index',width);
    assert.deepEqual(errors,[]);
    console.log('Manual pronto. Seis guias e índice verificados em duas larguras.');
  } finally {await browser.close()}
}
main().catch(error=>{ console.error(error); process.exitCode=1 });
