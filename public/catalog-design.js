const brandLogos = {
  'muscletech': '/marca-muscletech.webp',
  'optimum nutrition': '/marca-optimum.webp',
  'dymatize': '/marca-dymatize.webp'
};

const SectionCompass={
  props:{ready:Boolean,paused:Boolean},
  setup(props){
    const root=Vue.ref(null),trigger=Vue.ref(null),stops=Vue.ref([]),active=Vue.ref(0),open=Vue.ref(false),progress=Vue.ref(0);
    const stride=Vue.ref(0);
    let sections=[],tops=[],frame=0,observer,anchor=0,extent=1;
    function locate(){
      frame=0;
      const scroll=Math.max(0,window.scrollY);
      const passed=tops.findIndex(top=>top>scroll+anchor+2);
      active.value=Math.max(0,passed===-1?tops.length-1:passed-1);
      progress.value=Math.min(scroll/extent,1);
      // Tie each stride to distance so the runner rests whenever the reader stops.
      stride.value=props.paused ? .65 : Math.sin(scroll*Math.PI/72+.7);
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(locate)}
    function measure(){
      sections=Array.from(document.querySelectorAll('main [data-stop]'));
      stops.value=sections.map(el=>el.dataset.stop);
      tops=sections.map(el=>el.getBoundingClientRect().top+window.scrollY);
      anchor=document.querySelector('.top').offsetHeight;
      document.documentElement.style.setProperty('--atlas-top',anchor+'px');
      extent=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      schedule();
    }
    function jump(index){
      const node=sections[index];if(!node)return;
      open.value=false;
      node.setAttribute('tabindex','-1');node.focus({preventScroll:true});
      window.scrollTo({top:node.getBoundingClientRect().top+window.scrollY-anchor,behavior:props.paused?'instant':'smooth'});
    }
    function outside(event){if(!root.value?.contains(event.target))open.value=false}
    function escape(){open.value=false;trigger.value?.focus()}
    Vue.onMounted(()=>{
      observer=new ResizeObserver(measure);
      observer.observe(document.querySelector('main'));observer.observe(document.querySelector('.top'));
      measure();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);
      document.addEventListener('pointerdown',outside);
    });
    Vue.watch(()=>props.ready,()=>Vue.nextTick(measure));
    Vue.watch(()=>props.paused,schedule);
    Vue.onUnmounted(()=>{observer?.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);document.removeEventListener('pointerdown',outside)});
    return {root,trigger,stops,active,open,progress,stride,jump,escape};
  },
  template:`<div class="section-compass" v-show="stops.length>1" ref="root" @keydown.esc="escape" @focusout="!$event.currentTarget.contains($event.relatedTarget)&&(open=false)">
    <div class="wrap compass-inner"><button class="chapter-trigger" ref="trigger" type="button" :aria-expanded="open" aria-controls="chapter-links" :aria-label="'Explorar secciones. Estás en '+(stops[active]||'')" @click="open=!open"><b aria-hidden="true"></b><span class="chapter-current">{{stops[active]}}</span></button>
    <div class="compass-course" aria-hidden="true"><i class="course-fill" :style="{transform:'scaleX('+progress+')'}"></i>
      <div class="course-marker" :style="{left:progress*100+'%'}"><svg class="course-runner" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">
        <g class="far-limbs"><g :transform="'rotate('+(-stride*41)+' 14 16)'"><path d="M14 16l1 5"/><path d="m15 21-2 5h2" :transform="'rotate('+(30-stride*22)+' 15 21)'"/></g>
        <path d="m17 10 1 5 4-2" :transform="'rotate('+(stride*36)+' 17 10)'"/></g>
        <path d="m14 16 3-6" stroke-width="3.7"/><circle cx="18.7" cy="5.7" r="2.3" fill="currentColor" stroke="none"/>
        <g :transform="'rotate('+(stride*41)+' 14 16)'"><path d="M14 16l1 5"/><path d="m15 21-2 5h2" :transform="'rotate('+(30+stride*22)+' 15 21)'"/></g>
        <path d="m17 10-3.5 3 4 2" :transform="'rotate('+(-stride*36)+' 17 10)'"/>
      </svg></div></div>
    <nav v-show="open" id="chapter-links" class="chapter-links" aria-label="Ir a una sección"><button v-for="(name,i) in stops" :key="name" type="button" :aria-current="i===active?'location':null" @click="jump(i)">{{name}}</button></nav></div>
  </div>`
};
const SiteNavigation={
  props:{active:String,mobile:Boolean},emits:['home','collections','navigate'],
  setup(props){
    const items=[{id:'home',label:'Inicio',href:'#/',icon:'mountain'},{id:'shop',label:'Tienda',href:'#/tienda',icon:'bag'},{id:'collections',label:'Categorías',icon:'grid'},{id:'about',label:'Quiénes somos',href:'#/quienes-somos',icon:'mountain'},{id:'club',label:'Atlas Club',href:'#/club',icon:'proteinas'}];
    const hover=Vue.ref(-1),keyboard=Vue.ref(-1);
    const highlighted=Vue.computed(()=>hover.value>=0?hover.value:keyboard.value>=0?keyboard.value:items.findIndex(i=>i.id===props.active));
    return {items,hover,keyboard,highlighted};
  },
  template:`<nav :class="mobile?'menu-stack atlas-menu':'desk-nav atlas-nav'" :style="{'--nav-index':Math.max(0,highlighted),'--nav-visible':highlighted>=0?1:0}" :aria-label="mobile?'Menú principal':'Navegación principal'" @pointerleave="hover=-1" @focusout="keyboard=-1">
    <i class="nav-glide" aria-hidden="true"></i><component v-for="(item,i) in items" :key="item.id" :is="item.href?'a':'button'" :href="item.href" :type="item.href?null:'button'"
    :class="{lit:i===highlighted}" :aria-current="active===item.id?'page':null" @focus="keyboard=$event.target.matches(':focus-visible')?i:-1" @pointerenter="$event.pointerType==='mouse'&&(hover=i)"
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
    <div class="guide-cover motion-step" v-reveal><img v-if="art" :src="art.src" alt="" loading="lazy"><div><span>{{product.brand}}</span><h2>Conoce tu<br><em>producto.</em></h2><p>{{product.name}} · {{variant.name}}</p></div></div>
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
    const windowEl=Vue.ref(null),repeats=Vue.ref(2),groupWidth=Vue.ref(1);
    const sports=['proteinas','run','timer'];
    let observer;
    Vue.watch(windowEl,(el,old,onCleanup)=>{
      if(!el)return;
      const group=el.querySelector('.ribbon-cycle');
      function measure(){
        const width=group.getBoundingClientRect().width;
        if(!width)return;
        groupWidth.value=width;repeats.value=Math.ceil(el.clientWidth/width)+2;
      }
      observer=new ResizeObserver(measure);observer.observe(el);observer.observe(group);measure();
      onCleanup(()=>observer.disconnect());
    },{flush:'post'});
    return {windowEl,repeats,groupWidth,sports};
  },
  template:`<section v-if="items.length" :class="['motion-ribbon',kind+'-ribbon',{fixed:paused}]" :data-stop="kind==='brand'?'Marcas':null" :aria-label="title">
    <h2 v-if="kind==='brand'" class="ribbon-title motion-step" v-reveal>{{title}}</h2>
    <div class="ribbon-window" ref="windowEl"><div class="ribbon-belt" :style="{'--cycle-width':groupWidth+'px','--cycle-time':Math.max(8,groupWidth/24)+'s'}"><div class="ribbon-cycle" v-for="copy in repeats" :aria-hidden="copy===1?null:'true'" :key="copy">
    <div class="ribbon-unit" v-for="(item,i) in items" :key="item.name"><a :href="item.link" :aria-label="kind==='brand'?'Ver productos de '+item.name:item.name" :tabindex="copy===1?0:-1" :target="item.external?'_blank':null" :rel="item.external?'noopener':null">
    <template v-if="kind==='brand'"><img v-if="item.image" :src="item.image" :alt="item.name"><strong v-else>{{item.name}}</strong></template>
    <template v-else><ico :n="item.icon"></ico><strong>{{item.name}}</strong></template></a><span class="ribbon-sport" aria-hidden="true"><ico :n="sports[i%sports.length]"></ico></span></div>
    </div></div></div></section>`
};
const StoreRibbon={components:{MotionRibbon},props:{paused:Boolean},setup(){return {items:[
  {name:'Envíos en Colombia',icon:'shipping',link:'#/legal/terminos'},
  {name:'Asesoría personalizada',icon:'chat',link:wa('Hola, Atlas. Quiero asesoría para elegir un producto.'),external:true},
  {name:'Múltiples medios de pago',icon:'payment',link:wa('Hola, Atlas. ¿Qué medios de pago tienen para mi pedido?'),external:true}
]}},template:'<motion-ribbon kind="store" title="Servicios de Atlas Market" :items="items" :paused="paused"></motion-ribbon>'};
const BrandRibbon={components:{MotionRibbon},props:{items:Array,paused:Boolean},template:'<motion-ribbon kind="brand" title="Marcas con las que trabajamos" :items="items" :paused="paused"></motion-ribbon>'};
