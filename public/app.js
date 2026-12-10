const {createApp,ref,computed,watch,onMounted,onUnmounted,nextTick}=Vue;
const paths={
 filter:'<path d="M3 6h18M6 12h12m-9 6h6"/>',
 original:'<path d="m12 2 3 3 4 1 1 4 2 3-3 3-1 4-4 1-3 1-3-3-4-1-1-4-2-3 3-3 1-4 4-1zM8 12l3 3 5-6"/>',
 run:'<circle cx="15.5" cy="4.4" r="2"/><path d="m4 12 4-1 3-4 4 1 2 5h4M12 9l-2 5 4 3-1 5m-3-8-3 5-5 1"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m5.5 1.9 2-2M12 14l3-4"/>',
 down:'<path d="m5 9 7 7 7-7" stroke-width="2.3"/>',
 sheet:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h4"/>',
 payment:'<rect x="2" y="5" width="20" height="15" rx="3"/><path d="M3 10h18M6 16h4"/>',
 arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
 heart:'<path d="M20.7 5.3a5 5 0 0 0-7.1 0L12 6.9l-1.6-1.6a5 5 0 0 0-7.1 7.1L12 21l8.7-8.6a5 5 0 0 0 0-7.1z"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.9" r="1" fill="currentColor" stroke="none"/>',
 chat:'<path d="M3 4h14v10H9l-4 3v-3H3zM9 18h6l4 3v-3h2V9"/>',
 shield:'<path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5zM8.5 11.5l2.4 2.6 4.8-5"/>',
 search:'<circle cx="10.8" cy="10.8" r="6.9"/><path d="m16 16 4.5 4.5"/>',bag:'<path d="M5 7.5h14l1 13H4zM8.5 8V6a3.5 3.5 0 0 1 7 0v2"/>',
 menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',chev:'<path d="m9 5 7 7-7 7"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 rotate:'<path d="M4 9c2-5 14-6 17 0m0-4v4h-4M20 15c-2 5-14 6-17 0m0 4v-4h4"/>',
 creatinas:'<path d="m14 2-10 12h7l-2 8 12-14h-8z"/>',proteinas:'<path d="m4 14 6-6m4 12 6-6M4 9l10 10M9 4l10 10M2 12l10 10M12 2l10 10m-8 2-4-4"/>',
 hidratacion:'<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',vitaminas:'<path d="m9 5-4 4a6.4 6.4 0 0 0 9 9l4-4a6.4 6.4 0 0 0-9-9Zm-2 3 9 9"/>',
 accesorios:'<path d="m5 8 4-4 11 11-4 4zM3 10l3 3m4 4 3 3M11 3l3 3m4 4 3 3"/>',mountain:'<path d="m2 20 10-16 10 16h-5l-5-8-5 8z"/>',zoom:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 whatsapp:'<path d="M20.5 11.6a8.6 8.6 0 0 1-12.7 7.6L3.5 20.5l1.3-4.2a8.7 8.7 0 1 1 15.7-4.7Z"/><path d="M8.2 7.5c-.8.2-.8 1.3-.5 2.3 1 3 3.5 5.3 6.5 5.9 1.1.2 1.8-.3 2.1-1.1l.1-.6-2.4-1.2-.9 1c-1.4-.5-2.7-1.7-3.3-3l.8-1-1-2.2Z" fill="currentColor" stroke="none"/>',
 shipping:'<path d="M2 5h12v12H2zM14 9h4l4 5v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
 ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 7v2m0 2v2m0 2v2"/>',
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
const Grid={props:{products:Array,favorites:Array,store:Boolean},emits:['open','quick','save'],components:{Ico:Icon},setup:()=>({productPrice,variantSummary,cover:p=>p.gallery?.[0]}),template:`<div class="product-grid"><article class="product-card" v-for="(p,index) in products" :key="p.id"><button type="button" class="save-heart" :aria-label="(favorites.includes(p.id)?'Quitar de favoritos ':'Guardar en favoritos ')+p.name" :aria-pressed="favorites.includes(p.id)" @click="$emit('save',p.id)"><ico n="heart"></ico></button><a :href="'#/producto/'+p.id" class="product-link"><div class="pack" v-reveal="store ? false : (index % 4) * 65"><img v-if="!store&&cover(p)" class="card-scene" :src="cover(p).thumb||cover(p).src" loading="lazy" alt=""><img :class="{'alternate-pack':!store&&cover(p)}" loading="lazy" :src="p.image||'/media/symbol.webp'" :alt="p.name"></div><div class="card-info"><small>{{p.brand}}</small><h3>{{p.name}}</h3><p>{{variantSummary(p)}}</p><div v-if="store" class="rating" :aria-label="p.reviewCount>0?'Calificación '+p.stars+' de 5':'Sin valoraciones'"><span aria-hidden="true">{{p.reviewCount>0?'★'.repeat(Math.round(p.stars))+'☆'.repeat(5-Math.round(p.stars)):'☆☆☆☆☆'}}</span><small>{{p.reviewCount>0?p.stars+'/5 · '+p.reviewCount:'Sin reseñas'}}</small></div><strong>{{productPrice(p)}}</strong></div></a><button class="quick-add" :aria-label="(!store&&p.variants.length>1?'Elegir presentación de ':'Agregar al carrito ')+p.name" @click="!store&&p.variants.length>1?$emit('open',p.id):$emit('quick',p)"><span>{{!store&&p.variants.length>1?'Elegir opciones':'Agregar al carrito'}}</span><b aria-hidden="true">+</b></button></article></div>`};
const sizeOf=v=>v?.name.split(' · ')[0]||'';
const flavorOf=v=>v?.name.split(' · ').slice(1).join(' · ')||'';
const getBasket=()=>{try{const v=JSON.parse(localStorage.getItem('atlas-market-bag-v1')||'[]');return Array.isArray(v)?v.filter(l=>l&&typeof l.p==='string'&&typeof l.v==='string'&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<=99):[]}catch{return []}};
const wa=(text='Hola, Atlas Market. Quiero conocer sus productos deportivos.')=>'https://wa.me/573014667381?text='+encodeURIComponent(text);
for(const item of [SiteNavigation,MotionRibbon,ProductGuide])item.components={...item.components,Ico:Icon};
OrderDesk.components={Ico:Icon};
ClubJournal.components.Ico=Icon;
ClubTraining.components={Ico:Icon};
const reveal = {
 mounted(el, binding) {
   if (binding.value === false || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData || !('IntersectionObserver' in window)) return;
   el.dataset.reveal = 'waiting';
   el.style.setProperty('--reveal-delay', (Number(binding.value) || 0) + 'ms');
   const observer = new IntersectionObserver(([entry]) => {
     if (!entry.isIntersecting) return;
     observer.disconnect();
     el.dataset.reveal = 'entered';
   },{threshold:.08});
   observer.observe(el); el.atlasReveal = observer;
 },
 unmounted(el) { el.atlasReveal?.disconnect(); }
};
for (const component of [Grid, ClubJournal, ClubTraining, OrderDesk, CategoryCarousel, ProductGuide, MotionRibbon]) {
  component.directives = {...component.directives, reveal};
}
const disclose = {
 mounted(el) {
   const summary = el.querySelector('summary'), body = el.querySelector('.identity-answer');
   const motion = matchMedia('(prefers-reduced-motion: reduce)');
   let animation;
   function toggle(event) {
     if (event.defaultPrevented || !body.animate) return;
     const instant = motion.matches || navigator.connection?.saveData;
     if (instant && !animation) return;
     event.preventDefault();
     const opening = !el.open || el.classList.contains('is-closing');
     const from = el.open ? body.getBoundingClientRect().height : 0;
     const opacity = el.open ? getComputedStyle(body).opacity : 0;
     if (animation) { animation.onfinish = null; animation.cancel(); }
     el.open = true;
     el.classList.toggle('is-closing', !opening);
     function finish() {
       el.open = opening;
       el.classList.remove('is-closing');
       animation?.cancel();
       animation = null;
     }
     if (instant) { finish(); return; }
     animation = body.animate([
       {height:from+'px', opacity},
       {height:(opening ? body.scrollHeight : 0)+'px', opacity:opening ? 1 : 0}
     ], {duration:opening ? 380 : 295, easing:'cubic-bezier(.25,.7,.24,1)',fill:'both'});
     animation.onfinish = finish;
   }
   summary.addEventListener('click', toggle);
   el.atlasStopDisclosure = () => {
     summary.removeEventListener('click', toggle);
     animation?.cancel();
   };
 },
 unmounted(el) { el.atlasStopDisclosure?.(); }
};
CategoryCarousel.components={Ico:Icon};
createApp({directives:{reveal,disclose,atlasMark,coverType},components:{FeaturedFlight,JarStage,CategoryCarousel,CookieNotice,CampaignMedia,Ico:Icon,ProductGrid:Grid,AtlasFilm,ClubJournal,ClubTraining,OrderDesk,SectionCompass,SiteNavigation,ProductGuide,StoreRibbon,BrandRibbon},setup(){
 const collections=ref([]),products=ref([]),isReady=ref(false),loadError=ref(''),revision=ref(0);
 const route=ref('home'),routeId=ref(''),brand=ref(''),sort=ref(''),variantId=ref(''),qty=ref(1),infoView=ref(false);
 const panel=ref(''),query=ref(''),searchInput=ref(null),dialog=ref(null),returnFocus=ref(null),announcement=ref(''),cart=ref(getBasket()),checking=ref(false),checkoutError=ref('');
 const cookieNotice=ref(null);
 const media=ref({}),chosenCats=ref([]),chosenBrands=ref([]),maxPrice=ref(null),filtersOpen=ref(false);
 const pendingProduct=ref(null),quickVariant=ref('');
 const shopSteps=[['Explora la tienda','Encuentra los productos y categorías que se ajusten a lo que buscas.'],['Selecciona tus productos','Elige la presentación, sabor y cantidad disponibles. Agrégalos al carrito.'],['Revisa tu pedido','Verifica los productos seleccionados, sus cantidades y el valor correspondiente.'],['Finaliza por WhatsApp','Envía tu pedido y recibe atención para confirmar disponibilidad, envío y pago.']];
 const shopBenefits=[['shipping','Envíos a toda Colombia'],['shield','Compra segura'],['chat','Asesoría personalizada'],['payment','Múltiples medios de pago'],['original','Productos originales']];
 const activeNav=computed(()=>{
   if(route.value==='shop'&&routeId.value)return 'collections';
   if(route.value==='product'||route.value==='shop')return 'shop';
   return route.value;
 });
 function goHome(){if(route.value==='home')backToTop()}
 const aboutVisit=ref(0);
 function revisitAbout(event){
   if(route.value!=='about'||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
   if(!event.target.closest('a[href="#/quienes-somos"]')) return;
   event.preventDefault();
   aboutVisit.value++;
   window.scrollTo({top:0,behavior:'instant'});
 }
 const socialRoot=ref(null),contactToggle=ref(null),socialOpen=ref(false);
 const directPick=ref(null),favOnly=ref(false);
 let contactPinned=false,leaveTimer;
 function dismissContact(restoreFocus=false){
   clearTimeout(leaveTimer);
   contactPinned=false;
   socialOpen.value=false;
   if(restoreFocus)contactToggle.value?.focus({preventScroll:true});
 }
 function contactEnter(event){
   if(event.pointerType!=='mouse')return;
   clearTimeout(leaveTimer);
   socialOpen.value=true;
 }
 function contactLeave(event){
   if(event.pointerType!=='mouse'||contactPinned||socialRoot.value?.contains(document.activeElement))return;
   clearTimeout(leaveTimer);
   leaveTimer=setTimeout(()=>dismissContact(),140);
 }
 function contactFocusOut(event){
   if(!socialRoot.value?.contains(event.relatedTarget))dismissContact();
 }
 function toggleContact(){
   clearTimeout(leaveTimer);
   if(contactPinned){dismissContact();return}
   contactPinned=true;
   socialOpen.value=true;
 }
 function outsideContact(event){if(!socialRoot.value?.contains(event.target))dismissContact()}
 let storedFavorites=[];
 try{const saved=JSON.parse(localStorage.getItem('atlas-favoritos')||'[]');if(Array.isArray(saved))storedFavorites=saved.filter(id=>typeof id==='string')}catch{}
 const favorites=ref(storedFavorites);
 function saveFavorite(id){favorites.value=favorites.value.includes(id)?favorites.value.filter(v=>v!==id):[...favorites.value,id];try{localStorage.setItem('atlas-favoritos',JSON.stringify(favorites.value))}catch{}}
 const buyer=ref({name:'',city:'',address:'',note:''});
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 const paused=ref(motionPreference.matches || !!navigator.connection?.saveData);
 function syncMotion(){
   paused.value=motionPreference.matches || !!navigator.connection?.saveData;
   document.documentElement.classList.toggle('motion-paused',paused.value);
 }
 function backToTop(){
   window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches||paused.value?'instant':'smooth'});
   document.querySelector('.top a')?.focus({preventScroll:true});
 }
 const compared=ref([]);
 const compareProducts=computed(()=>{
   const all=available.value;
   if(all.length<2)return [];
   const first=all.find(p=>p.id===compared.value[0])||all.find(p=>p.id==='platinum')||all[0];
   const others=all.filter(p=>p.id!==first.id);
   const second=others.find(p=>p.id===compared.value[1])||others.find(p=>p.collection===first.collection)||others[0];
   return [first,second];
 });
 function selectCompare(index,id){
   const pair=compareProducts.value.map(p=>p.id);
   if(id===pair[1-index])pair[1-index]=pair[index];
   pair[index]=id;compared.value=pair;
 }
 const pickedVariants=ref({});
 const compareChoices=computed(()=>compareProducts.value.map(p=>p.variants.find(v=>v.id===pickedVariants.value[p.id])||p.variants[0]));
 function compareLink(i){return '#/producto/'+compareProducts.value[i].id+'?variante='+encodeURIComponent(compareChoices.value[i].id)}
 const compareRows=computed(()=>{
   const unknown='Por confirmar';
   const row=(title,read)=>({title,values:compareChoices.value.map(read)});
   return [row('Peso neto',v=>v.netWeightG?v.netWeightG+' g':unknown),row('Porciones por envase',v=>v.servings||unknown),
     row('Sabor',v=>flavorOf(v)||unknown),row('Precio del envase',v=>v.price==null?'Por cotizar':money(v.price)),
     row('Precio aprox. por porción',v=>v.price&&v.servings?money(Math.round(v.price/v.servings)):unknown)];
 });
 function variantChip(product,variant){
   const sizes=product.variants.map(sizeOf);
   if(new Set(sizes).size===sizes.length)return sizeOf(variant);
   const flavors=product.variants.map(flavorOf);
   return flavors.every(Boolean)&&new Set(flavors).size===flavors.length?flavorOf(variant):variant.name;
 }
 function collectionPhotos(c){return products.value.find(p=>p.collection===c.id&&p.gallery?.length)?.gallery||[]}
 function collectionCover(c){return collectionPhotos(c)[0]?.src}
 function collectionAlternate(c){return collectionPhotos(c)[2]?.src}
 const activeCollections=computed(()=>collections.value.filter(c=>c.status==='active'));
 const upcoming=computed(()=>collections.value.filter(c=>c.status==='soon'));
 const poster=c=>products.value.find(p=>p.collection===c.id&&p.image)?.image;
 const countIn=c=>products.value.filter(p=>p.collection===c.id).length;
 const currentCollection=computed(()=>collections.value.find(c=>c.id===routeId.value&&route.value==='shop'));
 const available=computed(()=>products.value.filter(p=>collections.value.some(c=>c.id===p.collection&&c.status==='active')));
 const jarSelection=computed(()=>available.value.filter(p=>jarPhotos.has(p.image)).slice(0,4));
 const brands=computed(()=>[...new Set(available.value.map(p=>p.brand).filter(Boolean))].sort());
 const priceCeiling=computed(()=>Math.max(1,...available.value.flatMap(p=>p.variants.map(v=>v.price||0))));
 function toggleCategory(id){
   chosenCats.value=chosenCats.value.includes(id)?chosenCats.value.filter(c=>c!==id):[...chosenCats.value,id];
   if(routeId.value){history.replaceState(null,'','#/tienda');routeId.value=''}
 }
 function resetFilters(){chosenCats.value=[];chosenBrands.value=[];maxPrice.value=null;favOnly.value=false;sort.value='';if(routeId.value||location.hash.includes('marca=')){history.replaceState(null,'','#/tienda');routeId.value=''}}
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const collectionName=id=>collections.value.find(c=>c.id===id)?.name||'';
 const filtered=computed(()=>{
   const items=available.value.filter(p=>(!chosenCats.value.length||chosenCats.value.includes(p.collection)) &&
     (!chosenBrands.value.length||chosenBrands.value.includes(p.brand)) && (!favOnly.value||favorites.value.includes(p.id)) &&
     (maxPrice.value===null||p.variants.some(v=>v.price!=null&&v.price<=maxPrice.value)));
   const lowest=p=>Math.min(...p.variants.map(v=>v.price??Infinity));
   if(sort.value==='new')items.reverse(); // New references are appended to the catalog.
   if(sort.value==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'es'));
   if(['asc','desc'].includes(sort.value))items.sort((a,b)=>{const x=lowest(a),y=lowest(b);if(x===y)return 0;if(!Number.isFinite(x))return 1;if(!Number.isFinite(y))return -1;return sort.value==='asc'?x-y:y-x});
   return items;
 });
 const searchResults=computed(()=>available.value.filter(p=>norm(p.name+' '+p.brand+' '+collectionName(p.collection)+' '+p.variants.map(v=>v.name).join(' ')).includes(norm(query.value.trim()))));
 const product=computed(()=>route.value==='product'?available.value.find(p=>p.id===routeId.value):null);
 const variant=computed(()=>product.value?.variants.find(v=>v.id===variantId.value)||product.value?.variants[0]);
 const sizes=computed(()=>[...new Set((product.value?.variants||[]).map(sizeOf))]);
 const flavors=computed(()=>(product.value?.variants||[]).filter(v=>sizeOf(v)===sizeOf(variant.value)&&flavorOf(v)));
 const policy=computed(()=>route.value==='legal'?storePolicies[routeId.value]:null);
 const related=computed(()=>!product.value?[]:available.value.filter(p=>p.id!==product.value.id).sort((a,b)=>Number(b.collection===product.value.collection)-Number(a.collection===product.value.collection)).slice(0,3));
 const nutrition=computed(()=>(variant.value?.nutrition||'').split('\n').filter(x=>x.trim()).map(line=>{
    const parts=line.split('|');return {label:parts[0].trim(),value:parts.slice(1).join('|').trim()};
 }));
 const brandItems=computed(()=>[...new Set(available.value.map(p=>p.brand).filter(Boolean))].map(name=>({
   name,image:brandLogos[name.toLowerCase()],link:'#/tienda?marca='+encodeURIComponent(name)
 })));
 const formulaFacts=computed(()=>{
   const values=nutrition.value.filter(row=>row.value&&/por porci[oó]n/i.test(row.label)).slice(0,2).map(row=>({
     label:row.label.replace(/ monohidratada/i,'').replace(/ por porción/i,' / porción'),value:row.value,icon:/creatina/i.test(row.label)?'⚡':'💪'
   }));
   if(variant.value?.servings)values.push({label:'Porciones',value:variant.value.servings,icon:'🥄'});
   if(variant.value?.netWeightG&&values.length<3)values.push({label:'Peso neto',value:variant.value.netWeightG+' g',icon:'📦'});
   return values;
 });
 const sourceLinks={'iso100':'https://dymatize.com/products/iso100-cookies-cream','nitro-tech':'https://www.muscletech.com/products/nitro-tech','platinum':'https://www.muscletech.com/products/platinum-100-creatine','on-powder':'https://www.optimumnutrition.com/en-us/products/creatine-monohydrate-micronized-powder'};
 const photoIndex=ref(0);
 const labelPhoto=computed(()=>{const src=variant.value?.back||product.value?.back;return product.value?.id==='iso100'&&src==='/media/iso-info.webp'?'':src});
 const hasLabel=computed(()=>!!labelPhoto.value);
 const galleryItems=computed(()=>{
   const p=product.value;
   if(!p)return [];
   const src=variant.value?.image||p.image||'/media/symbol.webp';
   const reference=src==='/media/nitro.webp'?'1.5 lb · Vainilla':variant.value?.image?variant.value.name:p.name;
   const front={src,label:'Envase · '+reference};
   const entries=[front,...(p.gallery||[])];
   if(hasLabel.value)entries.push({src:variant.value?.back||p.back,label:'Etiqueta · '+(variant.value?.name||p.name),kind:'label'});
   return entries;
 });
 const currentPhoto=computed(()=>galleryItems.value[photoIndex.value]||galleryItems.value[0]);
 const shownPhoto=computed(()=>currentPhoto.value?.src||'');
 const photoCaption=computed(()=>currentPhoto.value?.label||'');
 const sceneSelected=computed(()=>photoIndex.value>0&&!infoView.value);
 function choosePhoto(index){
   if(!galleryItems.value.length)return;
   photoIndex.value=(index+galleryItems.value.length)%galleryItems.value.length;
   infoView.value=galleryItems.value[photoIndex.value].kind==='label';
 }
 function advancePhoto(step){choosePhoto(photoIndex.value+step)}
 let touchStart=null;
 function swipeStart(e){touchStart=[e.touches[0].clientX,e.touches[0].clientY]}
 function swipeEnd(e){
   if(!touchStart)return;
   const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1];
   if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5)advancePhoto(dx<0?1:-1);
   touchStart=null;
 }
 const lines=computed(()=>cart.value.flatMap(l=>{const p=available.value.find(p=>p.id===l.p),v=p?.variants.find(v=>v.id===l.v);return p&&v?[{p,v,qty:l.qty,key:p.id+':'+v.id}]:[]}));
 const purchaseLines=computed(()=>{
   if(!directPick.value)return lines.value;
   const {p:id,v:variantId,qty}=directPick.value;
   const p=available.value.find(item=>item.id===id),v=p?.variants.find(item=>item.id===variantId);
   return v?[{p,v,qty,key:id+':'+variantId}]:[];
 });
 const purchaseCount=computed(()=>purchaseLines.value.reduce((n,l)=>n+l.qty,0));
 const purchaseTotal=computed(()=>purchaseLines.value.reduce((n,l)=>n+(l.v.price||0)*l.qty,0));
 const purchasePriced=computed(()=>purchaseLines.value.some(l=>l.v.price!=null));
 const purchasePending=computed(()=>purchaseLines.value.some(l=>l.v.price==null));
 function buyDirect(){if(!product.value||!variant.value)return;directPick.value={p:product.value.id,v:variant.value.id,qty:qty.value};checkoutError.value='';show('checkout')}
 function startBasketCheckout(){directPick.value=null;show('checkout')}
 const total=computed(()=>lines.value.reduce((s,l)=>s+(l.v.price||0)*l.qty,0));const pricedLines=computed(()=>lines.value.some(l=>l.v.price!=null));const pending=computed(()=>lines.value.some(l=>l.v.price==null));
 const count=computed(()=>lines.value.reduce((n,l)=>n+l.qty,0));const panelTitle=computed(()=>({variants:'Elige tu presentación',cart:'Tu carrito',checkout:'Datos de entrega',search:'Buscar',menu:'Menú',zoom:'Imagen de producto'}[panel.value]||''));
 async function load(){try{const res=await fetch('/api/catalog',{cache:'no-store'});if(!res.ok)throw Error();const v=await res.json();media.value=v.media||{};collections.value=v.data.collections;products.value=v.data.products;revision.value=v.revision;isReady.value=true;loadError.value='';return true}catch{loadError.value='No se pudo cargar el catálogo.';return false}}
 function syncRoute(){const [pathname,queryString]=location.hash.replace(/^#\/?/,'').split('?');const parts=pathname.split('/');routeId.value=parts[1]||'';route.value=({'quienes-somos':'about',tienda:'shop',coleccion:'shop',producto:'product',club:'club',legal:'legal','':'home'})[parts[0]]||'missing';const params=new URLSearchParams(queryString);brand.value=route.value==='shop'?params.get('marca')||'':'';chosenBrands.value=brand.value?[brand.value]:[];chosenCats.value=route.value==='shop'&&routeId.value?[routeId.value]:[];maxPrice.value=null;filtersOpen.value=false;sort.value='';favOnly.value=false;dismissContact();photoIndex.value=0;infoView.value=false;variantId.value=new URLSearchParams(queryString).get('variante')||'';qty.value=1;if(panel.value)close(false);
   if(route.value==='about'){
     // Position the newly mounted story after the browser restores hash history.
     nextTick(()=>requestAnimationFrame(()=>{if(route.value==='about')window.scrollTo({top:0,behavior:'instant'})}));
   }else{
     window.scrollTo(0,0);nextTick(scrollDestination);
   }
 }
 watch([route,product,currentCollection,policy],()=>{const piece=policy.value?.title||product.value?.name||currentCollection.value?.name||({shop:'Tienda deportiva',club:'Atlas Club',about:'Quiénes somos'}[route.value]);document.title=piece?piece+' | Atlas Market':'Atlas Market by Atlas Club | Tienda deportiva'});
 watch(cart,v=>{try{localStorage.setItem('atlas-market-bag-v1',JSON.stringify(v))}catch{}},{deep:true});
 function show(name){dismissContact();if(!panel.value)returnFocus.value=document.activeElement;panel.value=name;document.body.classList.add('locked');nextTick(()=>{const target=name==='search'?searchInput.value:dialog.value;target?.focus()})}
 function close(restore=true){directPick.value=null;panel.value='';document.body.classList.remove('locked');if(restore)nextTick(()=>returnFocus.value?.focus?.());}
 function trap(e){if(panel.value==='zoom'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advancePhoto(e.key==='ArrowLeft'?-1:1);return}if(e.key==='Escape'){close();return}if(e.key!=='Tab')return;const list=[...dialog.value.querySelectorAll('a[href],button:not(:disabled),input,textarea,select,[tabindex="0"]')].filter(x=>x.offsetParent!==null);if(!list.length){e.preventDefault();return}if(e.shiftKey&&(document.activeElement===list[0]||document.activeElement===dialog.value)){e.preventDefault();list.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}}
 function openSearch(){query.value='';show('search')}
 function goProduct(id){close(false);location.hash='/producto/'+id}
 function scrollDestination(){
   const key=new URLSearchParams(location.hash.split('?')[1]).get('ir'),id={destacados:'destacados',categorias:'colecciones',preguntas:'preguntas',envios:'preguntas','como-comprar':'como-comprar'}[key];
   if(!id)return;
   const el=document.getElementById(id);if(el){el.scrollIntoView({behavior:'instant'});if(key==='envios')window.dispatchEvent(new Event('atlas:show-shipping'))}
 }
 function repeatJump(){requestAnimationFrame(scrollDestination)}
 function goCollections(){close(false);if(location.hash==='#/?ir=categorias')scrollDestination();else location.hash='/?ir=categorias'}
 function shopQuick(p){if(p.variants.length===1){quickAdd(p);return}pendingProduct.value=p;quickVariant.value=p.variants[0].id;show('variants')}
 function confirmQuick(){const p=pendingProduct.value,v=p?.variants.find(v=>v.id===quickVariant.value);if(v)addItem(p,v,1)}

 function selectVariant(v){variantId.value=v.id;choosePhoto(0)}
 function selectSize(size){const options=product.value.variants.filter(v=>sizeOf(v)===size);selectVariant(options.find(v=>flavorOf(v)===flavorOf(variant.value))||options[0])}
 function openBag(){directPick.value=null;checkoutError.value='';show('cart')}
 function addItem(product,variant,amount){const p=product.id,v=variant.id;const existing=cart.value.find(l=>l.p===p&&l.v===v);if(existing)existing.qty=Math.min(99,existing.qty+amount);else cart.value.push({p,v,qty:amount});announcement.value=product.name+' agregado al carrito';openBag()}
 function add(){if(product.value&&variant.value)addItem(product.value,variant.value,qty.value)}
 function quickAdd(p){addItem(p,p.variants[0],1)}
 function remove(l){cart.value=cart.value.filter(x=>!(x.p===l.p.id&&x.v===l.v.id))}
 function cartQty(l,n){const e=cart.value.find(x=>x.p===l.p.id&&x.v===l.v.id);if(!e)return;if(e.qty+n<=0)remove(l);else e.qty=Math.min(99,e.qty+n)}
 async function checkout(){if(checking.value)return;checkoutError.value='';if(!buyer.value.name||!buyer.value.city||!buyer.value.address){checkoutError.value='Completa nombre, ciudad y dirección.';return}
   checking.value=true;const prior=JSON.stringify(purchaseLines.value.map(l=>[l.p.id,l.v.id,l.p.name,l.v.name,l.qty,l.v.price]));try{if(!await load()){checkoutError.value='No pudimos verificar el catálogo. Intenta de nuevo.';return}
   if(!purchaseLines.value.length||JSON.stringify(purchaseLines.value.map(l=>[l.p.id,l.v.id,l.p.name,l.v.name,l.qty,l.v.price]))!==prior){if(!directPick.value){cart.value=purchaseLines.value.map(l=>({p:l.p.id,v:l.v.id,qty:l.qty}));show('cart')}checkoutError.value='Atlas actualizó el catálogo. Revisa las cantidades y los precios antes de continuar.';return}
   const message=makeOrderMessage(purchaseLines.value,buyer.value,money);
   window.location.assign(wa(message));}finally{checking.value=false}}
 function tilt(e){if(e.pointerType!=='mouse'||infoView.value||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--tilt',((e.clientX-b.left)/b.width-.5)*7+'deg')}
 function clearTilt(e){e.currentTarget.style.setProperty('--tilt','0deg')}
 onMounted(()=>{syncMotion();motionPreference.addEventListener('change',syncMotion);navigator.connection?.addEventListener('change',syncMotion);document.addEventListener('pointerdown',outsideContact);syncRoute();window.addEventListener('hashchange',syncRoute);load().then(()=>nextTick(scrollDestination))});onUnmounted(()=>{motionPreference.removeEventListener('change',syncMotion);navigator.connection?.removeEventListener('change',syncMotion);clearTimeout(leaveTimer);window.removeEventListener('hashchange',syncRoute);document.removeEventListener('pointerdown',outsideContact)});
 return {media,chosenCats,chosenBrands,priceCeiling,maxPrice,filtersOpen,toggleCategory,resetFilters,pendingProduct,quickVariant,shopQuick,confirmQuick,shopBenefits,shopSteps,repeatJump,cookieNotice,activeNav,goHome,revisitAbout,aboutVisit,brandItems,formulaFacts,socialRoot,contactToggle,dismissContact,contactEnter,contactLeave,contactFocusOut,toggleContact,storePolicies,related,nutrition,sourceLinks,policy,socialOpen,favorites,favOnly,saveFavorite,buyDirect,directPick,purchaseLines,purchaseCount,purchaseTotal,purchasePending,purchasePriced,startBasketCheckout,route,routeId,collections,activeCollections,upcoming,poster,countIn,products,available,jarSelection,isReady,loadError,load,currentCollection,collectionName,collectionIcon:id=>paths[id]?id:'grid',filtered,brands,brand,sort,panel,dialog,announcement,close,show,trap,goCollections,goProduct,openBag,count,goSearch:openSearch,openSearch,qty,product,variant,sizes,flavors,selectSize,selectVariant,sizeOf,flavorOf,price,money,shownPhoto,infoView,wa,add,quickAdd,lines,total,pricedLines,pending,remove,cartQty,checkout,buyer,checkoutError,checking,query,searchResults,searchInput,panelTitle,paused,backToTop,compareProducts,selectCompare,pickedVariants,compareChoices,compareRows,compareLink,variantChip,collectionCover,collectionAlternate,productPrice,galleryItems,photoIndex,photoCaption,sceneSelected,choosePhoto,advancePhoto,swipeStart,swipeEnd,hasLabel,tilt,clearTilt}
}}).mount('#app');
