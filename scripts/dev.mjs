import {createHash} from 'node:crypto';
import {extname,resolve,sep} from 'node:path';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['scripts/build.mjs']);
const {default:worker}=await import('../dist/server/index.js');
mkdirSync('.local',{recursive:true});
const db=new DatabaseSync(process.env.ATLAS_TEST_DB||'.local/preview.sqlite');
if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='admins'").get())db.exec(readFileSync('drizzle/0000_atlas.sql','utf8'));
db.exec(readFileSync('drizzle/0001_campaign_media.sql','utf8'));
function statement(query,params=[]) {const stmt=db.prepare(query);return {bind:(...args)=>statement(query,args.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v)),first:async()=>stmt.get(...params),run:async()=>({meta:{changes:stmt.run(...params).changes}})}}
const DB={prepare:statement,batch:async(stmts)=>{db.exec('BEGIN');try{const values=await Promise.all(stmts.map(s=>s.run()));db.exec('COMMIT');return values}catch(e){db.exec('ROLLBACK');throw e}}};
const root=resolve('public');
const types={'.mp4':'video/mp4','.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff'};
const ASSETS={fetch(req){const path=new URL(req.url).pathname;const name=path==='/'?'index.html':['/admin','/admin/'].includes(path)?'admin.html':decodeURIComponent(path.slice(1));const file=resolve(root,name);if(!file.startsWith(root+sep))return new Response(null,{status:404});try{return new Response(readFileSync(file),{headers:{'Content-Type':types[extname(file)]||'text/plain'}})}catch{return new Response(null,{status:404})}}};
const SETUP_HASH=process.env.ATLAS_ACTIVATION?createHash('sha256').update(process.env.ATLAS_ACTIVATION).digest('hex'):'';
const portArg=process.argv.indexOf('--port');const port=Number(portArg>=0?process.argv[portArg+1]:process.env.PORT||5173);
const server=http.createServer(async(incoming,outgoing)=>{
  try{const chunks=[];for await(const c of incoming)chunks.push(c);
    const url='http://'+(incoming.headers.host||'localhost')+incoming.url;
    const headers=new Headers(incoming.headers);
    const opts={headers,method:incoming.method};if(!['GET','HEAD'].includes(opts.method))opts.body=Buffer.concat(chunks);
    const result=await worker.fetch(new Request(url,opts),{DB,ASSETS,SETUP_HASH});outgoing.writeHead(result.status,Object.fromEntries(result.headers));outgoing.end(Buffer.from(await result.arrayBuffer()));
  }catch{outgoing.writeHead(500);outgoing.end('Error de vista previa.')}
});server.listen(port,'0.0.0.0',()=>console.log('Atlas Market http://localhost:'+port));
