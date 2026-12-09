const brandLogos = {
  'muscletech': '/marca-muscletech.webp',
  'optimum nutrition': '/marca-optimum.webp',
  'dymatize': '/marca-dymatize.webp'
};

const AtlasSign = {
  props: {route:String, ready:Boolean, paused:Boolean},
  emits: ['section','home'],
  setup(props,{emit}){
    const root=Vue.ref(null),trigger=Vue.ref(null),stops=Vue.ref([]),active=Vue.ref(0),open=Vue.ref(false),fill=Vue.ref(100);
    let sections=[],offsets=[],frame=0,observer,extent=1;
    function locate(){
      frame=0;
      if(!sections.length)return;
      const anchor=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
      const y=window.scrollY+Math.max(anchor,document.querySelector('.top').offsetHeight)+10;
      let i=0;
      while(i+1<offsets.length && offsets[i+1]<=y)i++;
      active.value=i;emit('section',stops.value[i]);
      fill.value=Math.min(100,Math.max(0,Math.round((window.scrollY/extent)*100)));
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(locate)}
    function measure(){
      sections=Array.from(document.querySelectorAll('main [data-stop]'));
      offsets=sections.map(s=>s.getBoundingClientRect().top+window.scrollY);
      stops.value=sections.map(s=>s.dataset.stop);
      extent=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      schedule();
    }
    function jump(index){
      const node=sections[index];if(!node)return;
      open.value=false;node.setAttribute('tabindex','-1');node.focus({preventScroll:true});
      const smooth=!props.paused && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      node.scrollIntoView({behavior:smooth?'smooth':'instant',block:'start'});
    }
    function outside(e){if(!root.value?.contains(e.target))open.value=false}
    function escape(){open.value=false;trigger.value?.focus()}
    Vue.onMounted(()=>{
      measure();observer=new ResizeObserver(measure);observer.observe(document.querySelector('main'));
      window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);
      document.addEventListener('pointerdown',outside);
    });
    Vue.watch(()=>props.ready,()=>Vue.nextTick(measure));
    Vue.onUnmounted(()=>{observer?.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);document.removeEventListener('pointerdown',outside)});
    return {root,trigger,stops,open,active,fill,jump,escape};
  },
  template:`<div class="atlas-sign" ref="root" @focusout="!$event.currentTarget.contains($event.relatedTarget)&&(open=false)" @keydown.esc="escape">
    <a class="identity signature-link" href="#/" aria-label="Atlas Market, inicio" @click="$emit('home')">
      <span class="signature-mark" aria-hidden="true" :class="{reading:stops.length>1}" :style="{'--fill':(paused?100:fill)+'%'}"><img src="/media/symbol.webp" alt=""><i></i></span>
      <img class="brand-name" src="/media/header-wordmark.webp" alt=""></a>
    <button type="button" class="chapter-trigger" ref="trigger" v-if="stops.length>1" @click="open=!open" :aria-expanded="open" aria-controls="chapter-links" :aria-label="'Secciones de la página. Estás en '+stops[active]">
      <span class="chapter-rule" aria-hidden="true"></span><span :key="stops[active]" class="chapter-current">{{stops[active]}}</span><b aria-hidden="true"></b></button>
    <nav v-if="open" id="chapter-links" class="chapter-links" aria-label="Ir a una sección"><button type="button" v-for="(name,i) in stops" :aria-current="i===active?'location':null" @click="jump(i)">{{name}}</button></nav>
  </div>`
};

const SiteNavigation = {
  props:{active:String,mobile:Boolean},emits:['home','collections','navigate'],
  setup(props){
    const items=[{id:'home',label:'Inicio',href:'#/',icon:'mountain'},{id:'shop',label:'Tienda',href:'#/tienda',icon:'bag'},{id:'collections',label:'Colecciones',icon:'grid'},{id:'club',label:'Atlas Club',href:'#/club',icon:'proteinas'}];
    const hover=Vue.ref(-1);
    const highlighted=Vue.computed(()=>hover.value>=0?hover.value:items.findIndex(i=>i.id===props.active));
    return {items,hover,highlighted};
  },
  template:`<nav :class="mobile?'menu-stack atlas-menu':'desk-nav atlas-nav'" :style="{'--nav-index':Math.max(0,highlighted),'--nav-visible':highlighted>=0?1:0}" :aria-label="mobile?'Menú principal':'Navegación principal'" @pointerleave="hover=-1" @focusout="hover=-1">
    <i class="nav-glide" aria-hidden="true"></i><component v-for="(item,i) in items" :key="item.id" :is="item.href?'a':'button'" :href="item.href" :type="item.href?null:'button'"
    :class="{lit:i===highlighted}" :aria-current="active===item.id?(item.id==='collections'?'location':'page'):null" @focus="hover=i" @pointerenter="$event.pointerType==='mouse'&&(hover=i)"
    @click="item.id==='collections'?$emit('collections'):item.id==='home'?$emit('home'):$emit('navigate')"><ico :n="item.icon"></ico><span>{{item.label}}</span></component></nav>`
};

const ProductGuide = {
  props:{product:Object,variant:Object,nutrition:Array,source:String,label:Boolean},emits:['zoom'],
  setup(props){
    const topics=Vue.computed(()=>[
      {id:'contents',icon:'📦',title:'¿Qué incluye?',caption:'Contenido del envase'},
      {id:'benefits',icon:'💪',title:'Beneficios',caption:'Qué aporta a tu rutina',show:!!props.product.benefits},
      {id:'audience',icon:'🎯',title:'¿Para quién es?',caption:'Encuentra tu perfil',show:!!props.product.audience},
      {id:'prep',icon:'🥤',title:'Cómo tomar',caption:'Preparación',show:!!props.product.preparation},
      {id:'nutrition',icon:'🧾',title:'Información nutricional',caption:'Lee la etiqueta',show:!!(props.nutrition.length||props.source||props.label)}
    ].filter(x=>x.show!==false));
    const art=Vue.computed(()=>props.product.gallery?.[2]||props.product.gallery?.[0]);
    return {topics,art};
  },
  template:`<section class="product-guide" data-stop="Guía" :aria-label="'Guía de '+product.name">
    <div class="guide-cover"><img v-if="art" :src="art.src" alt="" loading="lazy"><div><span>{{product.brand}}</span><h2>Conoce tu<br><em>producto.</em></h2><p>{{product.name}} · {{variant.name}}</p></div></div>
    <div class="guide-folds"><details v-for="topic in topics" :key="topic.id" :name="'guia-'+product.id"><summary><i aria-hidden="true">{{topic.icon}}</i><strong>{{topic.title}}</strong><b aria-hidden="true"></b></summary>
       <div class="guide-answer"><template v-if="topic.id==='contents'"><p>{{product.details||product.description||product.name}}</p><div class="contents-label"><b>{{variant.name}}</b><span v-if="variant.servings">{{variant.servings}} porciones por envase</span></div></template>
       <template v-else-if="topic.id==='benefits'||topic.id==='audience'"><ul><li v-for="line in (topic.id==='benefits'?product.benefits:product.audience).split('\\n').filter(Boolean)">{{line}}</li></ul></template>
       <template v-else-if="topic.id==='prep'"><p>{{product.preparation}}</p></template>
       <template v-else><dl class="nutri-list" v-if="nutrition.length"><div v-for="r in nutrition"><dt>{{r.label}}</dt><dd>{{r.value}}</dd></div></dl>
       <p v-if="product.id==='iso100'">En su fórmula de EE. UU., Dymatize declara 2 g de carbohidratos y 1 g de grasa por porción de Cookies &amp; Cream. Consulta el envase de tu lote en Colombia.</p>
       <button class="guide-label" v-if="label" @click="$emit('zoom')"><ico n="zoom"></ico>Ampliar etiqueta</button><a class="manufacturer" v-if="source" :href="source" rel="noopener" target="_blank">Ficha de {{product.brand}}</a></template></div>
    </details></div></section>`
};

const MotionRibbon={
  props:{items:Array,paused:Boolean,kind:String,title:String},
  setup(){
    const localPause=Vue.ref(false);
    return {localPause};
  },
  template:`<section v-if="items.length" :class="['motion-ribbon',kind+'-ribbon',{stopped:localPause,fixed:paused}]" :data-stop="kind==='brand'?'Marcas':null" :aria-label="title">
    <header class="ribbon-head"><h2>{{title}}<em>.</em></h2>
    <button v-if="!paused" class="ribbon-switch" type="button" @click="localPause=!localPause" :aria-label="(localPause?'Reanudar ':'Pausar ')+title.toLowerCase()" :aria-pressed="localPause"><i aria-hidden="true" :class="{play:localPause}"></i><span>{{localPause?'Reanudar':'Pausar'}}</span></button></header>
    <div class="ribbon-window"><div class="ribbon-belt"><div class="ribbon-cycle" v-for="copy in 2" :aria-hidden="copy===2?'true':null" :key="copy">
    <a v-for="item in items" :key="item.name" :href="item.link" :aria-label="kind==='brand'?'Ver productos de '+item.name:item.name" :tabindex="copy===1?0:-1" :target="item.external?'_blank':null" :rel="item.external?'noopener':null">
    <template v-if="kind==='brand'"><img v-if="item.image" :src="item.image" :alt="item.name" loading="lazy"><strong v-else>{{item.name}}</strong></template>
    <template v-else><i class="service-icon"><ico :n="item.icon"></ico></i><span><strong>{{item.name}}</strong><small>{{item.detail}}</small></span></template></a>
    </div></div></div></section>`
};
const StoreRibbon={components:{MotionRibbon},props:{paused:Boolean},setup(){return {items:[
  {name:'Envíos en Colombia',detail:'Consulta la cobertura en tu municipio',icon:'shipping',link:'#/legal/terminos'},
  {name:'Asesoría personalizada',detail:'Habla con el equipo de Atlas',icon:'chat',link:wa('Hola, Atlas. Quiero asesoría para elegir un producto.'),external:true},
  {name:'Múltiples medios de pago',detail:'Acuerda el tuyo por WhatsApp',icon:'payment',link:wa('Hola, Atlas. ¿Qué medios de pago tienen para mi pedido?'),external:true}
]}},template:'<motion-ribbon kind="store" title="Compra con Atlas" :items="items" :paused="paused"></motion-ribbon>'};
const BrandRibbon={components:{MotionRibbon},props:{items:Array,paused:Boolean},template:'<motion-ribbon kind="brand" title="Marcas en Atlas" :items="items" :paused="paused"></motion-ribbon>'};
