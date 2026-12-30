// Local, single-workspace service. Run behind HTTPS for access from other devices.
import {createServer} from 'node:http';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve, join} from 'node:path';
import {randomBytes, randomUUID, timingSafeEqual, createCipheriv, createDecipheriv} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';

const root = fileURLToPath(new URL('.',import.meta.url));
const secret = () => randomBytes(32).toString('base64url');
if (process.argv.includes('--init')) {
  writeFileSync(join(root,'.env'), 'FLOW_TOKEN='+secret()+'\nFLOW_KEY='+secret()+'\n', {flag:'wx',mode:0o600});
  console.log('Arquivo .env criado. Guarde uma cópia segura fora do projeto.');
  process.exit(0);
}

const {FLOW_TOKEN, FLOW_KEY, FLOW_DIR = '.data', PORT = '3000', FLOW_HOST = '127.0.0.1'} = process.env;
if (![FLOW_TOKEN,FLOW_KEY].every(value=>/^[A-Za-z0-9_-]{43}$/.test(value||'')) || FLOW_TOKEN===FLOW_KEY)
  throw Error('Configure dois segredos independentes. Na primeira execução, use node server.mjs --init.');
const expected = Buffer.from('Bearer '+FLOW_TOKEN);
const key = Buffer.from(FLOW_KEY,'base64url');
const folder = resolve(root,FLOW_DIR);
mkdirSync(folder,{recursive:true,mode:0o700});
const db = new DatabaseSync(join(folder,'flow.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), version TEXT NOT NULL, payload BLOB NOT NULL)');
const load = db.prepare('SELECT version,payload FROM workspace WHERE id=1');
const update = db.prepare('UPDATE workspace SET version=?, payload=? WHERE id=1 AND version=?');
function encrypt(raw,version) {
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from(version));
  const data=Buffer.concat([cipher.update(raw),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),data]);
}
function read() {
  const {version,payload}=load.get();
  const cipher=createDecipheriv('aes-256-gcm',key,payload.slice(0,12));
  cipher.setAuthTag(payload.slice(12,28));
  cipher.setAAD(Buffer.from(version));
  const raw=Buffer.concat([cipher.update(payload.slice(28)),cipher.final()]);
  return {version,data:JSON.parse(raw.toString())};
}
if (!load.get()) {
  const id=randomUUID();
  db.prepare('INSERT INTO workspace VALUES (1,?,?)').run(id,encrypt('null',id));
}
read(); // Refuse to start if an existing database cannot be opened with this key.

async function boards(req,send) {
  const auth=Buffer.from(req.headers.authorization||'');
  if (auth.length!==expected.length || !timingSafeEqual(auth,expected)) return send(401);
  if (req.method==='GET') return send(200,read());
  if (req.method!=='PUT') return send(405);
  if (req.headers['content-type']!=='application/json') return send(415);
  const chunks=[];
  let size=0;
  for await(const part of req) {
    size+=part.length;
    if (size>1010000) return send(413);
    chunks.push(part);
  }
  let body;
  try { body=JSON.parse(Buffer.concat(chunks).toString()); }
  catch { return send(400); }
  if (typeof body?.version!=='string' || !Array.isArray(body.data?.boards) || !body.data.boards.length ||
      !body.data.boards.every(b=>typeof b?.id==='string' && typeof b.name==='string' &&
        (b.vault ? !b.tasks && !b.columns : Array.isArray(b.tasks) && Array.isArray(b.columns)))) return send(422);
  const raw=Buffer.from(JSON.stringify(body.data));
  if (raw.length>1000000) return send(413);
  const version=randomUUID();
  const {changes}=update.run(version,encrypt(raw,version),body.version);
  return changes ? send(200,{version}) : send(409);
}

const types={css:'text/css',js:'text/javascript',svg:'image/svg+xml',html:'text/html'};
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'");
  const send=(status,data={},type='application/json')=>{
    res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});
    res.end(type==='application/json'?JSON.stringify(data):data);
  };
  try {
    const path=req.url.split('?')[0];
    if(path==='/api/boards') return await boards(req,send);
    if(!['GET','HEAD'].includes(req.method)) return send(405);
    if(path==='/' || path==='/index.html'){
      const html=readFileSync(join(root,'index.html'),'utf8')
        .replace('<html lang="pt-BR">','<html lang="pt-BR" data-server>')
        .replace("connect-src https://api.github.com","connect-src 'self'");
      return send(200,html,types.html);
    }
    const asset=/^\/assets\/(?:css|js|img)\/[a-z0-9-]+\.(css|js|svg)$/.exec(path);
    if(!asset) return send(404);
    send(200,readFileSync(join(root,path)),types[asset[1]]);
  } catch(e) { send(e.code==='ENOENT'?404:500); }
});
server.listen(Number(PORT),FLOW_HOST,()=>console.log('Flow na porta '+server.address().port));
