import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {randomBytes,createHash} from 'node:crypto';
import app from '../dist/server/index.js';
const file=n=>readFileSync(new URL('../'+n,import.meta.url));
const db=new DatabaseSync(':memory:');db.exec(file('drizzle/0000_atlas.sql').toString());db.exec(file('drizzle/0001_campaign_media.sql').toString());
const stmt=(sql,params=[])=>{const s=db.prepare(sql);return {bind:(...args)=>stmt(sql,args.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x)),first:()=>s.get(...params),run:()=>({meta:s.run(...params)})}};
const activation=randomBytes(32).toString('hex');
const env={SETUP_HASH:createHash('sha256').update(activation).digest('hex'),ASSETS:{fetch:req=>{let path=new URL(req.url).pathname;try{return new Response(file('public'+path),{headers:{'Content-Type':'image/webp'}})}catch{return new Response('',{status:404})}}},DB:{prepare:stmt,batch:arr=>arr.map(s=>s.run())}};
const origin='https://atlas.invalid';
let cookie='';
async function run(path,method='GET',body,extra={}){
  const headers={origin,...extra};if(cookie)headers.cookie=cookie;
  const options={method,headers};if(body!==undefined)options.body=JSON.stringify(body);
  return app.fetch(new Request(origin+path,options),env);
}
const initial=await (await run('/api/catalog')).json();assert.equal(initial.data.products.length,4);assert.equal(initial.data.collections.length,5);
const p=initial.data.products;const [nitro,platinum,on,iso]=p;
assert.deepEqual(on.variants.map(v=>v.price),[120000,178000]);assert.equal(platinum.variants[0].price,150000);assert.ok([...nitro.variants,...iso.variants].every(v=>v.price===null));
for(const entry of p){for(const variant of [entry,...entry.variants]){for(const img of [variant.image,variant.back].filter(Boolean)){const r=await run(img);assert.equal(r.status,200);assert.equal(r.headers.get('Content-type'),'image/webp')}}}
const fx=runInNewContext(file('public/order.js').toString()+';makeOrderMessage');
const msg=fx([{p:on,v:on.variants[1],qty:2},{p:nitro,v:nitro.variants[1],qty:1}],{name:'Persona de prueba',city:'Bogotá',address:'Dirección de prueba',note:'Torre B'},x=>String(x));
assert.match(msg,/Subtotal de productos con precio: 356000/);assert.match(msg,/Vainilla\) — por cotizar/);assert.match(msg,/600 g · Sin sabor/);assert.match(msg,/Dirección de prueba/);assert.ok(file('public/app.js').toString().includes('https://wa.me/573014667381?text='));
assert.equal((await run('/api/catalog','POST',initial)).status,401);
const username='usuarioPrueba',password=randomBytes(20).toString('hex');const owner={username,password};
assert.equal((await run('/api/setup','POST',owner)).status,403);
let setup=await run('/api/setup','POST',{...owner,activation});assert.equal(setup.status,200);cookie=setup.headers.get('Set-Cookie').split(';')[0];
assert.equal((await run('/api/setup','POST',{...owner,activation})).status,409);
const data=structuredClone(initial.data);data.collections.push({id:'nueva',name:'Nueva',status:'soon'});data.products.push({...platinum,id:'prueba',name:'Producto de prueba',collection:'nueva'});
assert.deepEqual(await (await run('/api/catalog','POST',{revision:0,data})).json(),{revision:1});assert.equal((await run('/api/catalog','POST',{revision:0,data})).status,409);
assert.equal((await (await run('/api/catalog')).json()).data.products.length,5);
const pic=file('public/media/nitro.webp');const upload=await app.fetch(new Request(origin+'/api/upload',{method:'POST',headers:{origin,cookie,'content-type':'image/webp'},body:pic}),env);assert.equal(upload.status,200);const photo=(await upload.json()).url;assert.deepEqual(Buffer.from(await (await run(photo)).arrayBuffer()),pic);
const campaignForm=(kind,asset)=>{
  const form=new FormData();form.set('kind',kind);
  if(asset)form.set('file',new Blob([asset],{type:kind==='video'?'video/mp4':'image/webp'}),'archivo');
  if(kind==='video')form.set('poster',new Blob([pic],{type:'image/webp'}),'portada.webp');
  return form;
};
const setMedia=(slot,form,version='')=>app.fetch(new Request(origin+'/api/media/'+slot,{
  method:'POST',headers:{origin,cookie,'X-Atlas-Version':version},body:form
}),env);
const clip=file('public/film/movimiento.mp4');
const setHome=await setMedia('home',campaignForm('video',clip));assert.equal(setHome.status,200);
const homeMedia=(await setHome.json()).media.home;
const head=await app.fetch(new Request(origin+homeMedia.url,{method:'HEAD'}),env);
assert.equal(head.status,200);assert.equal(head.headers.get('content-length'),String(clip.length));
const partial=await run(homeMedia.url,'GET',undefined,{range:'bytes=250000-280000'});
assert.equal(partial.status,206);assert.deepEqual(Buffer.from(await partial.arrayBuffer()),clip.subarray(250000,280001));
assert.equal((await run(homeMedia.url,'GET',undefined,{range:'bytes=999999999-'})).status,416);
assert.equal((await setMedia('home',campaignForm('default'))).status,409);
const setClub=await setMedia('club',campaignForm('image',pic));assert.equal(setClub.status,200);
const clubMedia=(await setClub.json()).media.club;
const reset=await setMedia('home',campaignForm('default'),homeMedia.version);assert.equal(reset.status,200);
assert.equal((await reset.json()).media.club.version,clubMedia.version);assert.equal((await run(homeMedia.url)).status,404);
const next=randomBytes(20).toString('hex');const changed=await run('/api/credentials','POST',{username,current:password,password:next});assert.equal(changed.status,200);assert.equal((await (await run('/api/session')).json()).username,null);
cookie=changed.headers.get('Set-Cookie').split(';')[0];assert.equal((await (await run('/api/session')).json()).username,username);
await run('/api/logout','POST',{});assert.equal((await (await run('/api/session')).json()).username,null);assert.equal((await run('/api/login','POST',{username,password:next})).status,200);
console.log('OK: 4 productos y 5 colecciones, imágenes, catálogo editable con conflictos, alta inicial y sesión, cambio de contraseña, foto subida persistente y pedido mixto con subtotal 356000.');
