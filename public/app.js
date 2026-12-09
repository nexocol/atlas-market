const {createApp,ref,computed,watch,onMounted,onUnmounted,nextTick}=Vue;
const paths={
 search:'<circle cx="10.8" cy="10.8" r="6.9"/><path d="m16 16 4.5 4.5"/>',bag:'<path d="M5 7.5h14l1 13H4zM8.5 8V6a3.5 3.5 0 0 1 7 0v2"/>',
 menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',chev:'<path d="m9 5 7 7-7 7"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 rotate:'<path d="M4 9c2-5 14-6 17 0m0-4v4h-4M20 15c-2 5-14 6-17 0m0 4v-4h4"/>',
 creatinas:'<path d="m14 2-10 12h7l-2 8 12-14h-8z"/>',proteinas:'<path d="m4 14 6-6m4 12 6-6M4 9l10 10M9 4l10 10M2 12l10 10M12 2l10 10m-8 2-4-4"/>',
 hidratacion:'<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',vitaminas:'<path d="m9 5-4 4a6.4 6.4 0 0 0 9 9l4-4a6.4 6.4 0 0 0-9-9Zm-2 3 9 9"/>',
 accesorios:'<path d="m5 8 4-4 11 11-4 4zM3 10l3 3m4 4 3 3M11 3l3 3m4 4 3 3"/>',mountain:'<path d="m2 20 10-16 10 16h-5l-5-8-5 8z"/>',zoom:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 whatsapp:'<path d="M20.5 11.6a8.6 8.6 0 0 1-12.7 7.6L3.5 20.5l1.3-4.2a8.7 8.7 0 1 1 15.7-4.7Z"/><path d="M8.2 7.5c-.8.2-.8 1.3-.5 2.3 1 3 3.5 5.3 6.5 5.9 1.1.2 1.8-.3 2.1-1.1l.1-.6-2.4-1.2-.9 1c-1.4-.5-2.7-1.7-3.3-3l.8-1-1-2.2Z" fill="currentColor" stroke="none"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 10v7m4-7v7"/>'
};
const Icon={props:['n'],computed:{shape(){return paths[this.n]||paths.grid}},template:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" v-html="shape"></svg>'};
const money=x=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(x);
const price=x=>x==null?'Precio por cotizar':money(x);
function productPrice(p){const n=p.variants.map(v=>v.price).filter(x=>x!=null);return !n.length?'Por cotizar':(new Set(n).size>1?'Desde ':'')+money(Math.min(...n))}
function variantSummary(p){
 const sizes=[...new Set(p.variants.map(sizeOf))], flavors=[...new Set(p.variants.map(flavorOf).filter(Boolean))];
 if(sizes.length===1&&flavors.length===2)return sizes[0]+' · '+flavors.join(' / ');
 if(sizes.length===2&&flavors.length<=1)return sizes.join(' / ')+(flavors.length?' · '+flavors[0]:'');
 return p.variants.length===1?p.variants[0].name:p.variants.length+' opciones';
}
const Grid={props:['products'],emits:['open','quick'],components:{Ico:Icon},setup:()=>({productPrice,variantSummary}),template:`<div class="product-grid"><article class="product-card" v-for="p in products" :key="p.id"><a :href="'#/producto/'+p.id" class="product-link"><div class="pack"><span aria-hidden="true" class="pack-rail"></span><img loading="lazy" :src="p.image||'/media/symbol.webp'" :alt="p.name"></div><div class="card-info"><small>{{p.brand}}</small><h3>{{p.name}}</h3><p>{{variantSummary(p)}}</p><strong>{{productPrice(p)}}</strong></div></a><button class="quick-add" :aria-label="(p.variants.length>1?'Elegir presentación de ':'Agregar al carrito ')+p.name" @click="p.variants.length>1?$emit('open',p.id):$emit('quick',p)"><span>{{p.variants.length>1?'Elegir opciones':'Agregar al carrito'}}</span><b aria-hidden="true">+</b></button></article></div>`};
const sizeOf=v=>v?.name.split(' · ')[0]||'';
const flavorOf=v=>v?.name.split(' · ').slice(1).join(' · ')||'';
const getBasket=()=>{try{const v=JSON.parse(localStorage.getItem('atlas-market-bag-v1')||'[]');return Array.isArray(v)?v.filter(l=>l&&typeof l.p==='string'&&typeof l.v==='string'&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<=99):[]}catch{return []}};
const wa=(text='Hola, Atlas Market. Quiero conocer sus productos deportivos.')=>'https://wa.me/573014667381?text='+encodeURIComponent(text);
createApp({components:{Ico:Icon,ProductGrid:Grid},setup(){
 const collections=ref([]),products=ref([]),isReady=ref(false),loadError=ref(''),revision=ref(0);
 const route=ref('home'),routeId=ref(''),brand=ref(''),sort=ref(''),variantId=ref(''),qty=ref(1),infoView=ref(false);
 const panel=ref(''),query=ref(''),searchInput=ref(null),dialog=ref(null),returnFocus=ref(null),announcement=ref(''),cart=ref(getBasket()),checking=ref(false),checkoutError=ref('');
 const buyer=ref({name:'',city:'',address:'',note:''});const frame=ref(8),dragging=ref(false);let preloaded=false,startX=0,startFrame=8;
 const activeCollections=computed(()=>collections.value.filter(c=>c.status==='active'));
 const upcoming=computed(()=>collections.value.filter(c=>c.status==='soon'));
 const poster=c=>products.value.find(p=>p.collection===c.id&&p.image)?.image;
 const countIn=c=>products.value.filter(p=>p.collection===c.id).length;
 const currentCollection=computed(()=>collections.value.find(c=>c.id===routeId.value&&route.value==='shop'));
 const available=computed(()=>products.value.filter(p=>collections.value.some(c=>c.id===p.collection&&c.status==='active')));
 const categoryProducts=computed(()=>available.value.filter(p=>!currentCollection.value||p.collection===currentCollection.value.id));
 const brands=computed(()=>[...new Set(categoryProducts.value.map(p=>p.brand).filter(Boolean))].sort());
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const collectionName=id=>collections.value.find(c=>c.id===id)?.name||'';
 const filtered=computed(()=>{const items=categoryProducts.value.filter(p=>!brand.value||p.brand===brand.value);const cp=p=>Math.min(...p.variants.map(v=>v.price??Infinity));
   if(sort.value==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'es'));
   if(['asc','desc'].includes(sort.value))items.sort((a,b)=>{const x=cp(a),y=cp(b);if(x===y)return 0;if(!Number.isFinite(x))return 1;if(!Number.isFinite(y))return -1;return sort.value==='asc'?x-y:y-x});return items});
 const searchResults=computed(()=>available.value.filter(p=>norm(p.name+' '+p.brand+' '+collectionName(p.collection)+' '+p.variants.map(v=>v.name).join(' ')).includes(norm(query.value.trim()))));
 const product=computed(()=>route.value==='product'?available.value.find(p=>p.id===routeId.value):null);
 const variant=computed(()=>product.value?.variants.find(v=>v.id===variantId.value)||product.value?.variants[0]);
 const sizes=computed(()=>[...new Set((product.value?.variants||[]).map(sizeOf))]);
 const flavors=computed(()=>(product.value?.variants||[]).filter(v=>sizeOf(v)===sizeOf(variant.value)&&flavorOf(v)));
 const shownPhoto=computed(()=>infoView.value?(variant.value?.back||product.value?.back):(variant.value?.image||product.value?.image||'/media/symbol.webp'));
 const lines=computed(()=>cart.value.flatMap(l=>{const p=available.value.find(p=>p.id===l.p),v=p?.variants.find(v=>v.id===l.v);return p&&v?[{p,v,qty:l.qty,key:p.id+':'+v.id}]:[]}));
 const total=computed(()=>lines.value.reduce((s,l)=>s+(l.v.price||0)*l.qty,0));const pricedLines=computed(()=>lines.value.some(l=>l.v.price!=null));const pending=computed(()=>lines.value.some(l=>l.v.price==null));
 const count=computed(()=>lines.value.reduce((n,l)=>n+l.qty,0));const panelTitle=computed(()=>({cart:'Tu carrito',checkout:'Datos de entrega',search:'Buscar',menu:'Menú',zoom:'Imagen de producto'}[panel.value]||''));
 async function load(){try{const res=await fetch('/api/catalog',{cache:'no-store'});if(!res.ok)throw Error();const v=await res.json();collections.value=v.data.collections;products.value=v.data.products;revision.value=v.revision;isReady.value=true;loadError.value='';return true}catch{loadError.value='No se pudo cargar el catálogo.';return false}}
 function syncRoute(){const parts=location.hash.replace(/^#\/?/,'').split('/');routeId.value=parts[1]||'';route.value=({tienda:'shop',coleccion:'shop',producto:'product',club:'club','':'home'})[parts[0]]||'missing';brand.value='';sort.value='';infoView.value=false;variantId.value='';qty.value=1;if(panel.value)close(false);window.scrollTo(0,0)}
 watch([route,product,currentCollection],()=>{const piece=product.value?.name||currentCollection.value?.name||({shop:'Tienda deportiva',club:'Atlas Club'}[route.value]);document.title=piece?piece+' | Atlas Market':'Atlas Market by Atlas Club | Tienda deportiva'});
 watch(cart,v=>{try{localStorage.setItem('atlas-market-bag-v1',JSON.stringify(v))}catch{}},{deep:true});
 function show(name){if(!panel.value)returnFocus.value=document.activeElement;panel.value=name;document.body.classList.add('locked');nextTick(()=>{const target=name==='search'?searchInput.value:dialog.value;target?.focus()})}
 function close(restore=true){panel.value='';document.body.classList.remove('locked');if(restore)nextTick(()=>returnFocus.value?.focus?.());}
 function trap(e){if(e.key==='Escape'){close();return}if(e.key!=='Tab')return;const list=[...dialog.value.querySelectorAll('a[href],button:not(:disabled),input,textarea,select,[tabindex="0"]')].filter(x=>x.offsetParent!==null);if(!list.length){e.preventDefault();return}if(e.shiftKey&&(document.activeElement===list[0]||document.activeElement===dialog.value)){e.preventDefault();list.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}}
 function openSearch(){query.value='';show('search')}
 function goProduct(id){close(false);location.hash='/producto/'+id}
 function goCollections(){close(false);if(route.value!=='home')location.hash='/';const scroll=()=>document.getElementById('colecciones')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});requestAnimationFrame(()=>requestAnimationFrame(scroll))}
 function selectVariant(v){variantId.value=v.id;infoView.value=false}
 function selectSize(size){const options=product.value.variants.filter(v=>sizeOf(v)===size);selectVariant(options.find(v=>flavorOf(v)===flavorOf(variant.value))||options[0])}
 function openBag(){checkoutError.value='';show('cart')}
 function addItem(product,variant,amount){const p=product.id,v=variant.id;const existing=cart.value.find(l=>l.p===p&&l.v===v);if(existing)existing.qty=Math.min(99,existing.qty+amount);else cart.value.push({p,v,qty:amount});announcement.value=product.name+' agregado al carrito';openBag()}
 function add(){if(product.value&&variant.value)addItem(product.value,variant.value,qty.value)}
 function quickAdd(p){addItem(p,p.variants[0],1)}
 function remove(l){cart.value=cart.value.filter(x=>!(x.p===l.p.id&&x.v===l.v.id))}
 function cartQty(l,n){const e=cart.value.find(x=>x.p===l.p.id&&x.v===l.v.id);if(!e)return;if(e.qty+n<=0)remove(l);else e.qty=Math.min(99,e.qty+n)}
 async function checkout(){if(checking.value)return;checkoutError.value='';if(!buyer.value.name||!buyer.value.city||!buyer.value.address){checkoutError.value='Completa nombre, ciudad y dirección.';return}
   checking.value=true;const prior=JSON.stringify(lines.value.map(l=>[l.p.id,l.v.id,l.p.name,l.v.name,l.qty,l.v.price]));try{if(!await load()){checkoutError.value='No pudimos verificar el catálogo. Intenta de nuevo.';return}
   if(!lines.value.length||JSON.stringify(lines.value.map(l=>[l.p.id,l.v.id,l.p.name,l.v.name,l.qty,l.v.price]))!==prior){cart.value=lines.value.map(l=>({p:l.p.id,v:l.v.id,qty:l.qty}));show('cart');checkoutError.value='Atlas actualizó el catálogo. Revisa las cantidades y los precios antes de continuar.';return}
   const message=makeOrderMessage(lines.value,buyer.value,money);
   window.location.assign(wa(message));}finally{checking.value=false}}
 const frameSrc=i=>i===8?'/hero/hero.webp':'/hero/f'+String(i).padStart(2,'0')+'.webp';
 function setFrame(n){frame.value=Math.max(0,Math.min(16,Math.round(n)))}
 function dragStart(e){if(e.pointerType==='mouse'&&e.button!==0)return;startX=e.clientX;startFrame=frame.value;dragging.value=true;e.currentTarget.setPointerCapture(e.pointerId);if(!preloaded){preloaded=true;for(let i=0;i<17;i++){const image=new Image();image.src=frameSrc(i)}}}
 function dragMove(e){if(dragging.value)setFrame(startFrame+(e.clientX-startX)/11)}
 function dragEnd(){dragging.value=false}
 function tilt(e){if(e.pointerType!=='mouse'||infoView.value||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--tilt',((e.clientX-b.left)/b.width-.5)*7+'deg')}
 function clearTilt(e){e.currentTarget.style.setProperty('--tilt','0deg')}
 onMounted(()=>{syncRoute();window.addEventListener('hashchange',syncRoute);load()});onUnmounted(()=>window.removeEventListener('hashchange',syncRoute));
 return {route,routeId,collections,activeCollections,upcoming,poster,countIn,products,available,isReady,loadError,load,currentCollection,collectionName,collectionIcon:id=>paths[id]?id:'grid',filtered,brands,brand,sort,panel,dialog,announcement,close,show,trap,goCollections,goProduct,openBag,count,goSearch:openSearch,openSearch,qty,product,variant,sizes,flavors,selectSize,selectVariant,sizeOf,flavorOf,price,money,shownPhoto,infoView,wa,add,quickAdd,lines,total,pricedLines,pending,remove,cartQty,checkout,buyer,checkoutError,checking,query,searchResults,searchInput,panelTitle,frame,frameSrc,dragging,dragStart,dragMove,dragEnd,setFrame,tilt,clearTilt}
}}).mount('#app');
