const {createApp,ref,onMounted}=Vue;
const copy=o=>JSON.parse(JSON.stringify(o));
const id=()=>crypto.randomUUID();
async function request(path,body){
  const res=await fetch('/api/'+path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const value=await res.json();if(!res.ok)throw Object.assign(new Error(value.error||'No se pudo guardar el cambio.'),{status:res.status});return value;
}
async function resizedPhoto(file){
 if(!file||!file.type.startsWith('image/'))throw Error('Selecciona un archivo de imagen.');
 const bitmap=await createImageBitmap(file);const canvas=document.createElement('canvas');const scale=Math.min(1,1100/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 for(const quality of [.84,.69,.5,.33]){const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));if(blob?.type==='image/webp'&&blob.size<500000)return blob}throw Error('Esta imagen es muy grande. Prueba con una foto más pequeña.');
}
async function campaignImage(source,width,height){
 const canvas=document.createElement('canvas'),factor=Math.min(1,1600/Math.max(width,height));
 canvas.width=Math.max(1,Math.round(width*factor));canvas.height=Math.max(1,Math.round(height*factor));
 canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
 for(const quality of [.85,.7,.55,.4]){
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
   if(blob?.size&&blob.size<=500000)return blob;
 }
 throw Error('No se pudo preparar la imagen. Elige un archivo más pequeño.');
}
async function prepareCampaign(file){
 if(!file)throw Error('Elige un archivo.');
 const isVideo=file.type==='video/mp4'||(!file.type&&/\.mp4$/i.test(file.name));
 if(!isVideo&&!file.type.startsWith('image/'))throw Error('Selecciona una imagen o un video MP4.');
 if(isVideo&&file.size>16*1024*1024)throw Error('El video puede pesar hasta 16 MB.');
 const url=URL.createObjectURL(file),el=document.createElement(isVideo?'video':'img');
 try{
   if(isVideo){el.preload='auto';el.muted=true;el.playsInline=true}
   await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>done(new Error('No se pudo leer el archivo. Prueba una foto JPG o un MP4 en H.264.')),18000);
     function done(error){clearTimeout(timeout);el.onload=el.onloadeddata=el.onerror=null;error?reject(error):resolve()}
     el.onerror=()=>done(new Error('El navegador no pudo leer este archivo. Prueba una foto JPG o un MP4 en H.264.'));
     if(isVideo)el.onloadeddata=()=>done();else el.onload=()=>done();
     el.src=url;
   });
   const image=await campaignImage(el,isVideo?el.videoWidth:el.naturalWidth,isVideo?el.videoHeight:el.naturalHeight);
   return {kind:isVideo?'video':'image',file:isVideo?file:image,poster:isVideo?image:null,name:file.name};
 }finally{if(isVideo){el.removeAttribute('src');el.load()}URL.revokeObjectURL(url)}
}
createApp({setup(){
 const ready=ref(false),configured=ref(true),user=ref(''),data=ref({collections:[],products:[]}),revision=ref(0),busy=ref(false),error=ref(''),notice=ref(''),conflict=ref(false),askDelete=ref('');
 const login=ref({username:'',password:'',confirm:'',activation:''}),account=ref({}),tabs=['Productos','Categorías','Portada y club','Acceso'],tab=ref(tabs[0]),item=ref(null),collection=ref(null),editing=ref(false);
 const media=ref({}),drafts=ref({}),slots=[{id:'home',name:'Portada de Atlas Market',file:'/film/movimiento.mp4',poster:'/film/movimiento.webp'},{id:'club',name:'Atlas Club',file:'/film/entrenamiento.mp4',poster:'/film/entrenamiento.webp'}];
 function discard(slot){
   const d=drafts.value[slot];if(d?.preview)URL.revokeObjectURL(d.preview);
   if(d?.cover)URL.revokeObjectURL(d.cover);delete drafts.value[slot];
 }
 function preview(slot){
   const d=drafts.value[slot.id],stored=media.value[slot.id];
   if(d&&d.kind!=='default')return {kind:d.kind,url:d.preview,poster:d.cover};
   if(!d&&stored&&stored.kind!=='default')return stored;
   return {kind:'video',url:slot.file,poster:slot.poster};
 }
 async function stageMedia(e,slot){
   const file=e.target.files[0];e.target.value='';if(!file)return;
   await run(async()=>{const d=await prepareCampaign(file);discard(slot);
    drafts.value[slot]={...d,version:media.value[slot]?.version||'',preview:URL.createObjectURL(d.file),cover:d.poster?URL.createObjectURL(d.poster):null};
    notice.value='Revisa la vista previa y pulsa Publicar cambio.';
   });
 }
 function restoreMedia(slot){discard(slot);drafts.value[slot]={kind:'default',version:media.value[slot]?.version||''}}
 async function publishMedia(slot){
   const draft=drafts.value[slot];if(!draft)return;
   await run(async()=>{const form=new FormData();form.set('kind',draft.kind);
     if(draft.file)form.set('file',draft.file,draft.kind==='video'?'video.mp4':'foto.jpg');
     if(draft.poster)form.set('poster',draft.poster,'portada.jpg');
     const response=await fetch('/api/media/'+slot,{method:'POST',headers:{'X-Atlas-Version':draft.version},body:form});
     const result=await response.json();
     if(!response.ok)throw Object.assign(new Error(result.error||'No se pudo publicar el archivo.'),{status:response.status});
     media.value=result.media;discard(slot);notice.value='Cambio publicado en la tienda.';
   });
 }
 function clear(){error.value='';notice.value='';conflict.value=false;askDelete.value=''}
 function selectTab(t){clear();tab.value=t;if(t==='Acceso')account.value={username:user.value,password:'',current:'',confirm:''}}
 async function run(fn){if(busy.value)return;busy.value=true;clear();try{await fn()}catch(e){error.value=e.message;conflict.value=e.status===409;if(e.status===401&&user.value){user.value='';login.value.password=''}}finally{busy.value=false}}
 async function readCatalog(){const res=await request('catalog');data.value=res.data;media.value=res.media||{};revision.value=res.revision}
 async function refreshCatalog(){await run(async()=>{await readCatalog();for(const slot of slots)discard(slot.id);selectTab(tab.value==='Portada y club'?tab.value:'Productos');notice.value='Contenido actualizado.'})}
 async function session(){const r=await request('session');configured.value=r.configured;user.value=r.username||'';if(user.value)await readCatalog();ready.value=true}
 onMounted(()=>run(session));
 async function authenticate(){await run(async()=>{if(!configured.value&&login.value.password!==login.value.confirm)throw Error('Las contraseñas deben coincidir.');await request(configured.value?'login':'setup',login.value);login.value.password=login.value.confirm=login.value.activation='';await session();selectTab('Productos')})}
 async function logout(){await run(async()=>{await request('logout',{});user.value='';configured.value=true;for(const slot of slots)discard(slot.id);selectTab('Productos')})}
 async function updateCredentials(){await run(async()=>{if(account.value.password!==account.value.confirm)throw Error('Las contraseñas deben coincidir.');await request('credentials',account.value);await session();selectTab('Acceso');notice.value='Acceso actualizado.'})}
 const collectionName=key=>data.value.collections.find(c=>c.id===key)?.name||'';
 const newVariant=()=>({id:id(),size:'',flavor:'',price:''});
 function editProduct(p){if(!data.value.collections.length){selectTab('Categorías');error.value='Crea una colección antes de agregar productos.';return}selectTab('editorProducto');editing.value=!!p;item.value=p?copy(p):{id:id(),name:'',brand:'',description:'',collection:data.value.collections[0].id,image:'',back:'',variants:[]};
 item.value.gallery??=[];
 if(p)item.value.variants=item.value.variants.map(v=>({...v,size:v.name.split(' · ')[0],flavor:v.name.split(' · ').slice(1).join(' · '),price:v.price??''}));else item.value.variants.push(newVariant());}
 function editCollection(c){selectTab('editorColeccion');editing.value=!!c;collection.value=c?copy(c):{id:id(),name:'',status:'soon'}}
 async function publish(next,end,message){const r=await request('catalog',{data:next,revision:revision.value});revision.value=r.revision;data.value=next;selectTab(end);notice.value=message}
 function replace(items,entry){const index=items.findIndex(p=>p.id===entry.id);if(index<0)items.push(entry);else items.splice(index,1,entry)}
 async function saveProduct(){await run(async()=>{const next=copy(data.value),entry=copy(item.value);
 entry.variants=entry.variants.map(v=>{const {size,flavor,price,...rest}=v;if(!size||size.includes(' · ')||flavor.includes(' · '))throw Error('Revisa la presentación y el sabor de cada variante.');return {...rest,netWeightG:v.netWeightG==null||v.netWeightG===''?null:Number(v.netWeightG),servings:v.servings==null||v.servings===''?null:Number(v.servings),name:size+(flavor?' · '+flavor:''),price:price===''||price===null?null:Number(price)}});
 if(new Set(entry.variants.map(v=>v.name.toLowerCase())).size!==entry.variants.length)throw Error('Cada combinación de presentación y sabor debe ser única.');replace(next.products,entry);await publish(next,'Productos','Producto guardado en la tienda.')})}
 async function saveCollection(){await run(async()=>{const next=copy(data.value),entry=copy(collection.value);if(next.collections.some(c=>c.id!==entry.id&&c.name.toLowerCase()===entry.name.toLowerCase()))throw Error('Ya existe una colección con ese nombre.');replace(next.collections,entry);await publish(next,'Categorías','Colección guardada.')})}
 async function deleteEntry(){const type=askDelete.value;await run(async()=>{const next=copy(data.value);if(type==='product')next.products=next.products.filter(p=>p.id!==item.value.id);else{if(next.products.some(p=>p.collection===collection.value.id))throw Error('Mueve los productos a otra colección antes de eliminar esta.');next.collections=next.collections.filter(c=>c.id!==collection.value.id)}await publish(next,type==='product'?'Productos':'Categorías','Cambio guardado.')})}
 async function upload(e,target,field){const file=e.target.files[0];if(!file)return;await run(async()=>{const photo=await resizedPhoto(file);const res=await fetch('/api/upload',{method:'POST',headers:{'Content-Type':'image/webp'},body:photo});const j=await res.json();if(!res.ok)throw Error(j.error||'No se pudo subir la foto.');if(field==='gallery')target.gallery.push({src:j.url,label:'Foto de '+(target.name||'producto')});else target[field]=j.url;notice.value='Foto preparada. Guarda el producto para publicarla.'});e.target.value=''}
 function movePhoto(i,delta){const photos=item.value.gallery;const next=i+delta;if(next>=0&&next<photos.length)photos.splice(next,0,photos.splice(i,1)[0])}
 return {media,slots,drafts,preview,stageMedia,restoreMedia,publishMedia,discard,movePhoto,ready,configured,user,data,busy,error,notice,conflict,askDelete,login,account,tabs,tab,item,collection,editing,selectTab,authenticate,logout,updateCredentials,collectionName,newVariant,editProduct,editCollection,saveProduct,saveCollection,deleteEntry,upload,refreshCatalog}
}}).mount('#admin');
