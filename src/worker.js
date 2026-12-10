const encoder = new TextEncoder();
const asHex = value => Array.from(new Uint8Array(value), n => n.toString(16).padStart(2,'0')).join('');
const randomKey = () => asHex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async value => asHex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
async function verifier(password, salt) {
  const key = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
  return asHex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:100000,salt:encoder.encode(salt)},key,256));
}
function fixedEqual(a,b) {
  if (a.length!==b.length) return false;
  let diff=0;
  for(let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function reject(message,status=400){throw Object.assign(new Error(message),{status})}
function json(value,status=200,extra={}) {return Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}})}
async function session(req,db){
  const match=(req.headers.get('cookie')||'').match(/(?:^|;\s*)atlas_session=([a-f0-9]{64})(?:;|$)/);
  if(!match)return null;
  return db.prepare('SELECT a.username,a.generation FROM admins a JOIN sessions s ON a.generation=s.generation WHERE s.token=? AND s.expires>?').bind(await digest(match[1]),Date.now()).first();
}
const sessionCookie=(value,age)=>'atlas_session='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
async function issueSession(db,generation){
  const token=randomKey(), age=12*3600;
  await db.prepare('INSERT INTO sessions(token,expires,generation) VALUES (?,?,?)').bind(await digest(token),Date.now()+age*1000,generation).run();
  return json({ok:true},200,{'Set-Cookie':sessionCookie(token,age)});
}
async function throttle(req,db){
  const now=Date.now(),bucket=await digest((req.headers.get('CF-Connecting-IP')||'local')+':'+Math.floor(now/600000));
  await db.batch([db.prepare('DELETE FROM login_limits WHERE expires<?').bind(now),db.prepare('DELETE FROM sessions WHERE expires<?').bind(now),db.prepare('INSERT INTO login_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1').bind(bucket,now+600000)]);
  const bucketInfo=await db.prepare('SELECT count FROM login_limits WHERE bucket=?').bind(bucket).first();
  if(bucketInfo.count>22)reject('Demasiados intentos. Vuelve en diez minutos.',429);
}
function stringField(value,max,required=true){
  if(typeof value!=='string'||value.length>max||(required&&!value.trim()))reject('Revisa los campos del formulario.');
  return value.trim();
}
function credentials(body){
  const username=stringField(body.username,80);
  if(username.length<3||typeof body.password!=='string'||body.password.length<10||body.password.length>160)reject('Usa un usuario de al menos 3 caracteres y una contraseña de 10 a 160 caracteres.');
  return username;
}
function validateCatalog(data) {
  if(!data||!Array.isArray(data.products)||!Array.isArray(data.collections)||data.products.length>700||data.collections.length>100)reject('Catálogo no válido.');
  const safeId=s=>{if(typeof s!=='string'||!/^[-a-zA-Z0-9_]{1,80}$/.test(s))reject('Identificador no válido.')};
  const unique=a=>{const ids=new Set();for(const x of a){safeId(x.id);if(ids.has(x.id))reject('Hay identificadores repetidos.');ids.add(x.id)}return ids};
  const photo=s=>{if(s&&!/^\/(?:(?:media|gallery)\/[a-zA-Z0-9_-]+\.webp|api\/photos\/[a-f0-9-]{36})$/.test(s))reject('Imagen no válida.')};
  const collections=unique(data.collections);unique(data.products);
  for(const c of data.collections){stringField(c.name,100);if(!['active','soon'].includes(c.status))reject('Estado no válido.')}
  for(const p of data.products){stringField(p.name,140);stringField(p.brand,100,false);stringField(p.description,2200,false);if(p.details)stringField(p.details,1800);if(p.preparation)stringField(p.preparation,900);if(p.benefits)stringField(p.benefits,1000);if(p.audience)stringField(p.audience,1000);photo(p.image);photo(p.back);if(!collections.has(p.collection)||!Array.isArray(p.variants)||!p.variants.length||p.variants.length>70)reject('Cada producto necesita colección y presentación.');unique(p.variants);
    if(p.reviewCount!=null&&p.reviewCount!==''&&(!Number.isSafeInteger(p.reviewCount)||p.reviewCount<0))reject('Revisa el número de reseñas.');
    if((p.reviewCount>0||p.stars)&&(!Number.isFinite(p.stars)||p.stars<1||p.stars>5||!p.reviewCount))reject('Indica el promedio de estrellas y el número de reseñas reales.');
    if(p.gallery!==undefined){
      if(!Array.isArray(p.gallery)||p.gallery.length>12)reject('La galería admite hasta 12 fotos.');
      for(const image of p.gallery){
        if(!image?.src)reject('Falta una foto de la galería.');
        photo(image.src);photo(image.thumb);stringField(image.label,100);
      }
    }
    for(const v of p.variants){stringField(v.name,140);if(v.nutrition)stringField(v.nutrition,1200);photo(v.image);photo(v.back);
      for(const field of ['netWeightG','servings']){
        if(v[field]!=null&&(!Number.isSafeInteger(v[field])||v[field]<1||v[field]>1000000))reject('El peso y las porciones deben ser números enteros positivos.');
      }
      if(v.price!==null&&(!Number.isSafeInteger(v.price)||v.price<1||v.price>999999999))reject('Ingresa un precio válido en COP o déjalo en blanco para cotizar.');}}
}
async function catalogState(db){
  const row=await db.prepare('SELECT revision,data FROM catalog WHERE id=1').first();
  const data=row?JSON.parse(row.data):structuredClone(seed);
  for(const product of data.products){
    for(const variant of product.variants)applyLabelFacts(product.id,variant);
    const copy=guideCopy[product.id];
    if(copy && product.benefits===undefined)product.benefits=copy.benefits;
    if(copy && (product.audience===undefined || product.audience===copy.audience)){
      product.audience=[...copy.profiles,copy.audience].join('\n');
    }
    if(product.gallery===undefined)product.gallery=campaignGallery(product.id);
  }
  return {revision:row?.revision||0,data,media:await campaignState(db)};
}
async function api(req,env,path) {
  const db=env.DB,method=req.method;
  if(!['GET','HEAD'].includes(method)&&req.headers.get('origin')!==new URL(req.url).origin)reject('Origen no válido.',403);
  if(path==='/api/catalog'&&method==='GET')return json(await catalogState(db));
  if(path.startsWith('/api/media/')&&['GET','HEAD'].includes(method))return serveCampaign(req,db,path);
  if(path.startsWith('/api/photos/')&&method==='GET'){
    const item=await db.prepare('SELECT data FROM pictures WHERE id=?').bind(path.split('/').pop()).first();
    if(!item)reject('Imagen no encontrada.',404);
    return new Response(new Uint8Array(item.data),{headers:{'Content-Type':'image/webp','Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'}});
  }
  const user=await session(req,db);
  const admin=await db.prepare('SELECT * FROM admins WHERE id=1').first();
  if(path==='/api/session'&&method==='GET')return json({configured:!!admin,username:user?.username||null});
  if(method!=='POST')reject('Ruta no disponible.',404);
  if(!['/api/login','/api/setup'].includes(path)&&!user)reject('Inicia sesión para continuar.',401);
  if(path.startsWith('/api/media/'))return saveCampaign(req,db,path.slice('/api/media/'.length));
  if(path==='/api/upload'){
    if(req.headers.get('content-type')!=='image/webp')reject('Sube una foto WebP.');
    const bytes=new Uint8Array(await req.arrayBuffer());
    if(bytes.length>500000||String.fromCharCode(...bytes.slice(0,4))!=='RIFF'||String.fromCharCode(...bytes.slice(8,12))!=='WEBP')reject('Formato o tamaño de imagen no válido.');
    const id=crypto.randomUUID();await db.prepare('INSERT INTO pictures VALUES(?,?)').bind(id,bytes.buffer).run();return json({url:'/api/photos/'+id});
  }
  if(path==='/api/logout'){
    const token=(req.headers.get('cookie')||'').match(/atlas_session=([a-f0-9]{64})/)?.[1];
    if(token)await db.prepare('DELETE FROM sessions WHERE token=?').bind(await digest(token)).run();
    return json({ok:true},200,{'Set-Cookie':sessionCookie('',0)});
  }
  const raw=await req.text();if(raw.length>650000)reject('Solicitud demasiado grande.',413);
  let body;try{body=JSON.parse(raw)}catch{reject('Formato no válido.')}
  if(!body||typeof body!=='object')reject('Datos no válidos.');
  if(path==='/api/setup'){
    if(admin)reject('Ya existe un administrador.',409);
    await throttle(req,db);
    const key=typeof body.activation==='string'?body.activation.trim():'';
    if(!env.SETUP_HASH||key.length>160||!fixedEqual(await digest(key),env.SETUP_HASH))reject('El código de activación no es válido.',403);
    const name=credentials(body),salt=randomKey();
    const r=await db.prepare('INSERT OR IGNORE INTO admins(id,username,salt,verifier) VALUES(1,?,?,?)').bind(name,salt,await verifier(body.password,salt)).run();
    if(!r.meta.changes)reject('El administrador ya fue configurado.',409);
    return issueSession(db,1);
  }
  if(path==='/api/login'){
    await throttle(req,db);if(!admin||typeof body.password!=='string'||body.password.length>160||!fixedEqual(await verifier(body.password,admin.salt),admin.verifier)||body.username!==admin.username)reject('Revisa el usuario y la contraseña.',401);
    return issueSession(db,admin.generation);
  }
  if(path==='/api/credentials'){
    await throttle(req,db);const name=credentials(body);
    if(typeof body.current!=='string'||body.current.length>160||!fixedEqual(await verifier(body.current,admin.salt),admin.verifier))reject('La contraseña actual no coincide.',403);
    const salt=randomKey(),r=await db.prepare('UPDATE admins SET username=?,verifier=?,salt=?,generation=generation+1 WHERE id=1 AND generation=?').bind(name,await verifier(body.password,salt),salt,admin.generation).run();
    if(!r.meta.changes)reject('Vuelve a iniciar sesión.',409);
    return issueSession(db,admin.generation+1);
  }
  if(path==='/api/catalog'){
    validateCatalog(body.data);const version=body.revision,content=JSON.stringify(body.data);
    if(!Number.isSafeInteger(version)||version<0)reject('Versión no válida.');
    const r=version===0?await db.prepare('INSERT OR IGNORE INTO catalog VALUES(1,1,?)').bind(content).run():await db.prepare('UPDATE catalog SET data=?,revision=revision+1 WHERE id=1 AND revision=?').bind(content,version).run();
    if(!r.meta.changes)reject('El catálogo cambió en otra sesión. Recarga para ver la versión actual.',409);
    return json({revision:version+1});
  }
  reject('Ruta no disponible.',404);
}
function respondError(err) {
  return json({error:err.status?err.message:'No se pudo completar la solicitud. Inténtalo nuevamente.'},err.status||500);
}
function database(storage) {
  const sql=storage.sql;
  function prepare(query,values=[]) {
    return {
      bind:(...args)=>prepare(query,args),
      first:()=>sql.exec(query,...values).toArray()[0]||null,
      run:()=>{
        sql.exec(query,...values);
        return {meta:{changes:sql.exec('SELECT changes() AS n').one().n}};
      }
    };
  }
  return {prepare,batch:statements=>storage.transactionSync(()=>statements.map(statement=>statement.run()))};
}
export class AtlasStore {
  constructor(ctx,env) {
    ctx.storage.sql.exec(schema);
    this.env={DB:database(ctx.storage),SETUP_HASH:env.SETUP_HASH};
  }
  async fetch(req) {
    try {return await api(req,this.env,new URL(req.url).pathname)}
    catch(err){return respondError(err)}
  }
}
export default {async fetch(req,env){
  const url=new URL(req.url);
  try {
    if(url.pathname.startsWith('/api/')){
      if(env.DB)return await api(req,env,url.pathname);
      return await env.ATLAS_STORE.get(env.ATLAS_STORE.idFromName('catalog')).fetch(req);
    }
    return await env.ASSETS.fetch(req);
  }catch(err){return respondError(err)}
}};
