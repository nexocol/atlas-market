const campaignSlots=['home','club'];
const chunkSize=256*1024, maxCampaignSize=16*1024*1024;
async function campaignState(db){
  const entries={};
  for(const slot of campaignSlots){
    const row=await db.prepare('SELECT version,kind FROM campaign_media WHERE slot=?').bind(slot).first();
    if(!row)continue;
    const url='/api/media/'+slot+'/'+row.version;
    entries[slot]={...row,url,poster:row.kind==='video'?url+'/poster':null};
  }
  return entries;
}
function isWebp(bytes){
  return bytes.length>=12 && String.fromCharCode(...bytes.subarray(0,4))==='RIFF' && String.fromCharCode(...bytes.subarray(8,12))==='WEBP';
}
function campaignImageType(bytes){
  if(isWebp(bytes))return 'image/webp';
  return bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'image/jpeg':'';
}
async function saveCampaign(req,db,slot){
  if(!campaignSlots.includes(slot))reject('Sección no disponible.',404);
  if(Number(req.headers.get('content-length'))>maxCampaignSize+650000)reject('El video admite hasta 16 MB.',413);
  const expected=req.headers.get('x-atlas-version')||'';
  if(expected&&!/^[a-f0-9-]{36}$/.test(expected))reject('Versión no válida.');
  const form=await req.formData(),kind=form.get('kind');
  if(!['video','image','default'].includes(kind))reject('Elige un video o una foto.');
  let data=new Uint8Array(0),poster=null,mime='';
  if(kind!=='default'){
    const file=form.get('file');
    if(!file||typeof file.arrayBuffer!=='function'||!file.size||file.size>(kind==='video'?maxCampaignSize:500000))reject('El archivo supera el tamaño permitido o está vacío.',413);
    data=new Uint8Array(await file.arrayBuffer());mime=kind==='video'?'video/mp4':campaignImageType(data);
    if(kind==='image'&&!mime)reject('No se pudo leer la foto.');
    if(kind==='video'){
      if(String.fromCharCode(...data.subarray(4,8))!=='ftyp')reject('Elige un video MP4.');
      const cover=form.get('poster');
      if(!cover?.size||cover.size>500000)reject('El video necesita una portada válida.');
      const pixels=new Uint8Array(await cover.arrayBuffer());
      if(!campaignImageType(pixels))reject('Formato de portada no válido.');
      poster=pixels.buffer;
    }
  }
  const version=crypto.randomUUID();
  const statements=[db.prepare(`INSERT INTO campaign_media(slot,version,kind,mime,size,poster)
    SELECT ?,?,?,?,?,? WHERE ?='' OR EXISTS(SELECT 1 FROM campaign_media WHERE slot=? AND version=?)
    ON CONFLICT(slot) DO UPDATE SET version=excluded.version,kind=excluded.kind,mime=excluded.mime,size=excluded.size,poster=excluded.poster
    WHERE campaign_media.version=?`).bind(slot,version,kind,mime,data.length,poster,expected,slot,expected,expected)];
  for(let offset=0;offset<data.length;offset+=chunkSize){
    statements.push(db.prepare('INSERT INTO campaign_chunks(version,part,data) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM campaign_media WHERE slot=? AND version=?)').bind(version,offset/chunkSize,data.slice(offset,offset+chunkSize).buffer,slot,version));
  }
  if(expected)statements.push(db.prepare('DELETE FROM campaign_chunks WHERE version=? AND EXISTS(SELECT 1 FROM campaign_media WHERE slot=? AND version=?)').bind(expected,slot,version));
  const results=await db.batch(statements);
  if(!results[0].meta.changes)reject('Esta sección cambió en otra sesión. Actualiza el panel antes de publicar.',409);
  return json({media:await campaignState(db)});
}
async function serveCampaign(req,db,path){
  const match=path.match(/^\/api\/media\/(home|club)\/([a-f0-9-]{36})(\/poster)?$/);
  if(!match)reject('Archivo no encontrado.',404);
  const [,slot,version,isPoster]=match;
  const row=await db.prepare('SELECT mime,size,kind FROM campaign_media WHERE slot=? AND version=?').bind(slot,version).first();
  if(!row||row.kind==='default'||(isPoster&&row.kind!=='video'))reject('Archivo no encontrado.',404);
  const headers={'Content-Type':isPoster?'image/webp':row.mime,'X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=86400,immutable'};
  if(isPoster){
    const pic=await db.prepare('SELECT poster FROM campaign_media WHERE slot=? AND version=?').bind(slot,version).first();
    if(!pic)reject('Portada no encontrada.',404);
    const bytes=new Uint8Array(pic.poster);headers['Content-Type']=campaignImageType(bytes);
    return new Response(req.method==='HEAD'?null:bytes,{headers});
  }
  const size=row.size,range=req.headers.get('range');let start=0,end=size-1;
  headers['Accept-Ranges']='bytes';
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
    if(m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}
    else start=Math.max(0,size-Number(m[2]));
    if(start>end||start>=size)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  headers['Content-Length']=String(end-start+1);
  const status=range?206:200;
  if(req.method==='HEAD')return new Response(null,{status,headers});
  const buffer=new Uint8Array(end-start+1);
  for(let part=Math.floor(start/chunkSize);part<=Math.floor(end/chunkSize);part++){
    const piece=await db.prepare('SELECT data FROM campaign_chunks WHERE version=? AND part=?').bind(version,part).first();
    if(!piece)reject('El archivo cambió. Actualiza la página.',404);
    const origin=part*chunkSize;
    buffer.set(new Uint8Array(piece.data).subarray(Math.max(0,start-origin),end-origin+1),Math.max(0,origin-start));
  }
  return new Response(buffer,{status,headers});
}
