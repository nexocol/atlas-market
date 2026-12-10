// The poster remains usable when media is paused, off screen, or unavailable.
const AtlasFilm={
  props:{source:String,mobile:String,poster:String,paused:Boolean},
  setup(props){
    const video=Vue.ref(null),playingFrame=Vue.ref(false);
    let observer,visible=false,disposed=false;
    function sync(){
      const el=video.value;if(!el||disposed)return;
      if(!visible||props.paused||document.hidden){el.pause();return}
      const url=props.mobile&&matchMedia('(max-width:650px)').matches?props.mobile:props.source;
      if(el.getAttribute('src')!==url){playingFrame.value=false;el.src=url}
      el.muted=true;
      el.play().catch(()=>{}); // Browsers that block autoplay keep the poster.
    }
    Vue.watch(()=>props.paused,sync);
    Vue.onMounted(()=>{
      observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.015});
      observer.observe(video.value);document.addEventListener('visibilitychange',sync);
    });
    Vue.onBeforeUnmount(()=>{disposed=true;observer?.disconnect();document.removeEventListener('visibilitychange',sync);video.value?.pause()});
    return {video,playingFrame};
  },
  template:'<video class="atlas-film" :class="{framed:playingFrame}" ref="video" muted loop playsinline preload="none" aria-hidden="true" :poster="poster" @loadeddata="playingFrame=true"></video>'
};
const CampaignMedia={
  props:{slotName:String,media:Object,paused:Boolean},components:{AtlasFilm},
  setup(props){
    const view=Vue.computed(()=>{
      if(props.media&&props.media.kind!=='default')return props.media;
      return props.slotName==='home'
        ?{kind:'video',url:'/film/movimiento.mp4',mobile:'/film/movimiento-movil.mp4',poster:'/film/movimiento.webp',mobilePoster:'/film/movimiento-movil.webp'}
        :{kind:'video',url:'/film/entrenamiento.mp4',poster:'/film/entrenamiento.webp'};
    });
    return {view};
  },
  template:`<div class="campaign-media"><picture><source v-if="view.mobilePoster" media="(max-width:650px)" :srcset="view.mobilePoster"><img :src="view.kind==='image'?view.url:view.poster" alt="" :loading="slotName==='home'?'eager':'lazy'"></picture><atlas-film v-if="view.kind==='video'" :key="view.url" :source="view.url" :mobile="view.mobile" :poster="view.poster" :paused="paused"></atlas-film></div>`
};
const clubInstagram='https://www.instagram.com/atlasclubco/';
const clubWhatsApp=''; // The club will confirm its dedicated training number.
const clubLink=message=>clubWhatsApp?'https://wa.me/'+clubWhatsApp+'?text='+encodeURIComponent(message):'https://ig.me/m/atlasclubco';
const ClubJournal={
 components:{CampaignMedia}, props:{full:Boolean,paused:Boolean,media:Object},setup(){return {clubLink}},
 template:`<section data-stop="Atlas Club" class="club-dispatch" aria-labelledby="club-name"><div class="wrap club-dispatch-layout"><div class="club-dispatch-copy motion-step" v-reveal><span class="brand-kicker"><i></i>Atlas Club</span><component :is="full?'h1':'h2'" id="club-name">Donde comienza la evolución</component><p>Atlas Club nace de una visión: acompañar a las personas en su proceso de entrenamiento, ayudándolas a construir hábitos, desarrollar su potencial y alcanzar nuevas metas.</p><p>Hoy seguimos impulsando esa filosofía a través de nuestros programas de entrenamiento online y presencial.</p><div class="feature-actions"><a v-if="!full" class="action-black" href="#/club">Conoce Atlas Club</a><a class="action-outline" :href="clubLink('Hola, quiero conocer los programas de entrenamiento de Atlas Club.')" target="_blank" rel="noopener"><ico n="chat"></ico>Hablar con Atlas Club</a></div></div><div class="club-dispatch-art" v-reveal><campaign-media slot-name="club" :media="media" :paused="paused"></campaign-media><span class="club-shutter" aria-hidden="true"><i></i><i></i><i></i></span><img class="club-stamp" src="/media/symbol.webp" alt=""></div></div></section>`
};
const ClubTraining={
 setup(){return {clubLink,clubInstagram,paths:[
 {name:'Empezar a entrenar',icon:'run',photo:'/film/club-sesion.webp',text:'Es tu primera vez o quieres comenzar un nuevo proceso. Cuéntanos tus objetivos y te ayudaremos a encontrar el punto de partida.',message:'Hola, quiero empezar a entrenar con Atlas Club.'},
 {name:'Retomar mi ritmo',icon:'timer',photo:'/film/club-preparacion.webp',text:'¿Llevas tiempo sin entrenar? Cuéntanos cómo ha sido tu proceso y qué te gustaría recuperar o mejorar.',message:'Hola, quiero retomar mi entrenamiento.'},
 {name:'Trabajar mi fuerza',icon:'proteinas',photo:'/film/entrenamiento.webp',text:'Ya tienes una rutina y quieres avanzar. Cuéntanos tus objetivos y qué aspectos deseas fortalecer.',message:'Hola, quiero conocer los planes para trabajar mi fuerza.'}]}},
 template:`<section class="club-training" data-stop="Tu entrenamiento" aria-labelledby="training-title"><div class="wrap">
 <header class="training-title motion-step" v-reveal><div><span class="brand-kicker"><i></i>Atlas Club · Entrenamiento</span><h2 id="training-title">¿Qué te mueve?</h2></div><p>Elige el punto en el que te encuentras y descubre cómo podemos acompañarte en tu proceso de entrenamiento.</p></header>
 <div class="training-paths"><a v-for="path in paths" :key="path.name" :href="clubLink(path.message)" target="_blank" rel="noopener"><div class="training-image"><img :src="path.photo" alt="" loading="lazy"><i><ico :n="path.icon"></ico></i></div><div class="training-note motion-step" v-reveal><h3>{{path.name}}</h3><p>{{path.text}}</p><span><ico n="chat"></ico>Hablar con Atlas Club</span></div></a></div>
 <a class="club-community" :href="clubInstagram" target="_blank" rel="noopener"><ico n="instagram"></ico><div><h3>Conoce nuestra comunidad</h3><p>Descubre nuestro día a día, entrenamientos y novedades de Atlas Club.</p></div><strong>@atlasclubco</strong></a></div></section>`
};
const helpTopics=[
 {tag:'El pedido',icon:'bag',question:'¿Cómo realizo mi pedido?',answer:'Selecciona los productos que deseas, agrégalos al carrito y continúa con la opción de finalizar compra. Serás dirigido a WhatsApp con el resumen de tu pedido para que podamos ayudarte a completar el proceso.',action:'Explorar la tienda',href:'#/tienda'},
 {tag:'La confirmación',icon:'shield',question:'¿Cuándo queda confirmado mi pedido?',answer:'Una vez recibamos tu solicitud por WhatsApp, verificaremos la disponibilidad de los productos, los costos de envío y los datos de entrega. El pedido quedará confirmado cuando Atlas Market valide contigo los detalles y el pago.',action:'Consultar mi pedido',contact:'Hola, quiero consultar la confirmación de mi pedido.'},
 {tag:'El envío',icon:'shipping',question:'¿Cuánto cuesta el envío?',answer:'El costo del envío depende de la ciudad y las características del pedido. Escríbenos por WhatsApp para consultar el valor y el tiempo estimado de entrega.',action:'Consultar mi envío',contact:'Hola, quisiera consultar el costo y tiempo de envío a mi municipio.'}
];
const OrderDesk={setup(){const opened=Vue.ref(-1);const shipping=()=>{opened.value=2};Vue.onMounted(()=>window.addEventListener("atlas:show-shipping",shipping));Vue.onUnmounted(()=>window.removeEventListener("atlas:show-shipping",shipping));return {opened,topics:helpTopics,wa}},
 template:`<section id="preguntas" data-stop="Preguntas" class="service-desk"><div class="wrap desk-inner"><div class="desk-title motion-step" v-reveal><span class="desk-mark" aria-hidden="true">↙</span><div><span class="eyebrow">PREGUNTAS FRECUENTES</span><h2>Antes de comprar</h2></div></div>
  <div class="help-tickets"><article v-for="(t,i) in topics" :class="{unfolded:opened===i}">
  <button :aria-expanded="opened===i" :aria-controls="'answer-'+i" @click="opened=opened===i?-1:i"><span class="ticket-tag"><ico :n="t.icon"></ico>{{t.tag}}<b aria-hidden="true">{{opened===i?'−':'+'}}</b></span><strong>{{t.question}}</strong></button>
  <div class="ticket-answer" :id="'answer-'+i" :inert="opened!==i" :aria-hidden="opened!==i"><div><p>{{t.answer}}</p><a :href="t.href||wa(t.contact)" :target="t.href?null:'_blank'" rel="noopener">{{t.action}}</a></div></div></article></div></div></section>`
};

const CategoryCarousel = {
  props: {items: Array, countIn: Function, photoFor: Function, paused: Boolean},
  setup(props) {
    const cursor = Vue.ref(0), track = Vue.ref(null);
    const count = Vue.computed(() => props.items.length);
    const circular = Vue.computed(() => count.value > 2);
    const wrap = i => (i % count.value + count.value) % count.value;
    const selected = Vue.computed(() => count.value ? wrap(cursor.value) : 0);
    const visible = Vue.ref(false), pageVisible = Vue.ref(!document.hidden);
    const held = Vue.ref(false), focused = Vue.ref(false), stopped = Vue.ref(false);
    const announcement = Vue.ref(''), failedPhotos = Vue.reactive(new Set());
    const photos = Vue.computed(() => Object.fromEntries(props.items.map(item => {
      const src = item.status === 'active' && props.photoFor(item);
      return [item.id, src && !failedPhotos.has(src) ? src : null];
    })));
    Vue.watch(track, (element, previous, cleanup) => {
      visible.value = false;
      if (!element) return;
      const observer = new IntersectionObserver(([entry]) => {
        visible.value = entry.isIntersecting && entry.intersectionRatio >= .15;
      }, {threshold:[0,.15]});
      observer.observe(element);
      cleanup(() => observer.disconnect());
    }, {flush:'post'});
    function onVisibility() { pageVisible.value = !document.hidden; }
    Vue.onMounted(() => document.addEventListener('visibilitychange', onVisibility));
    Vue.onUnmounted(() => document.removeEventListener('visibilitychange', onVisibility));
    Vue.watchEffect(cleanup => {
      if (!circular.value || !visible.value || !pageVisible.value || props.paused || stopped.value || held.value || focused.value) return;
      const delay = props.items[selected.value].status === 'soon' ? 2500 : 6000;
      const timer = window.setTimeout(() => { cursor.value += 1; }, delay);
      cleanup(() => window.clearTimeout(timer));
    });
    const cards = Vue.computed(() => {
      if (!circular.value) return props.items.map((item, i) => ({item, key:i, offset:i}));
      // Two invisible edge positions let a card enter the orbit without flying across its centre.
      return [-2, -1, 0, 1, 2].map(offset => {
        const key = cursor.value + offset;
        return {key, offset, item:props.items[wrap(key)]};
      });
    });
    function move(steps) {
      if (!circular.value) return;
      cursor.value += steps;
      announcement.value = props.items[selected.value].name;
    }
    function select(i) {
      const forward = wrap(i - selected.value);
      move(forward > count.value / 2 ? forward - count.value : forward);
    }
    function keyboard(event) {
      if (!circular.value || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') select(0);
      else if (event.key === 'End') select(count.value - 1);
      else move(event.key === 'ArrowLeft' ? -1 : 1);
      Vue.nextTick(() => track.value?.querySelector('[data-offset="0"]')?.focus({preventScroll:true}));
    }
    let start = null, suppressUntil = 0;
    function pointerDown(event) {
      if (!circular.value || !event.isPrimary || event.button !== 0) return;
      suppressUntil = 0;
      held.value = true;
      start = {id:event.pointerId, x:event.clientX, y:event.clientY, dragging:false};
    }
    function pointerMove(event) {
      if (start?.id !== event.pointerId) return;
      const dx = Math.abs(event.clientX - start.x), dy = Math.abs(event.clientY - start.y);
      if (!start.dragging && dy > 12 && dy > dx) { cancelDrag(); return; }
      if (!start.dragging && dx > 10 && dx > dy * 1.25) {
        start.dragging = true;
        track.value.setPointerCapture(event.pointerId);
      }
    }
    function pointerUp(event) {
      if (start?.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      if (start.dragging) {
        if (Math.abs(dx) >= 30) move(dx < 0 ? 1 : -1);
        suppressUntil = performance.now() + 400;
      }
      cancelDrag();
    }
    function cancelDrag() { start = null; held.value = false; }
    function leaveTrack() { if (!start?.dragging) cancelDrag(); }
    function guardClick(event) {
      if (performance.now() < suppressUntil) {event.preventDefault();event.stopPropagation()}
    }
    Vue.watch(() => props.items.map(c => c.id).join('/'), () => { cursor.value = 0; });
    return {track, cards, circular, selected, move, select, keyboard, pointerDown, pointerMove, pointerUp,
      cancelDrag, leaveTrack, guardClick, photos, failedPhotos, stopped, focused, announcement};
  },
  template: `<section v-if="items.length" data-stop="Categorías" id="colecciones" class="category-section" aria-labelledby="category-title">
    <div class="wrap"><div class="section-line motion-step" v-reveal><h2 id="category-title">Categorías</h2></div>
    <div class="category-stage">
    <div class="category-rail" ref="track" id="category-track" :class="{'static-rail':!circular}" @keydown="keyboard"
      @focusin="focused = $event.target.matches(':focus-visible')" @focusout="focused = false"
      @pointerdown="pointerDown" @pointermove="pointerMove" @pointerup="pointerUp" @pointerleave="leaveTrack" @pointercancel="cancelDrag" @lostpointercapture.self="cancelDrag" @click.capture="guardClick" @dragstart.prevent>
      <a v-for="card in cards" :key="card.key" :href="'#/coleccion/'+card.item.id" draggable="false"
        :class="{'has-packshot':photos[card.item.id]}" :data-offset="card.offset" :tabindex="circular && card.offset!==0 ? -1 : 0" :style="{'--place':card.offset}" :inert="circular && Math.abs(card.offset)>1" :aria-hidden="circular && Math.abs(card.offset)>1 ? 'true':null">
        <span class="category-surface" aria-hidden="true"></span><span class="category-glyph" aria-hidden="true"><ico :n="card.item.id"></ico></span>
        <span v-if="photos[card.item.id]" class="category-packshot" aria-hidden="true"><img :src="photos[card.item.id]" alt="" draggable="false" decoding="async" @error="failedPhotos.add($event.target.getAttribute('src'))"></span>
        <span v-else-if="card.item.status==='soon'" class="category-mystery" aria-hidden="true">?</span>
        <span class="category-caption"><strong>{{card.item.name}}</strong>
          <small v-if="card.item.status==='soon'" class="category-soon"><ico n="timer"></ico>Próximamente</small>
          <small v-else>{{countIn(card.item)}} {{countIn(card.item)===1?'referencia':'referencias'}}</small>
        </span>
      </a>
    </div>
    <div v-if="circular" class="rail-controls"><button type="button" aria-label="Categorías anteriores" aria-controls="category-track" @click="move(-1)"><ico n="chev"></ico></button><button type="button" aria-label="Más categorías" aria-controls="category-track" @click="move(1)"><ico n="chev"></ico></button></div>
    </div>
    <div v-if="circular" class="category-pagination">
      <div class="category-pages" aria-label="Elegir categoría"><button type="button" v-for="(item,i) in items" :key="item.id" :aria-label="'Centrar '+item.name" :aria-pressed="selected===i" @click="select(i)"><i></i></button></div>
      <button v-if="!paused" type="button" class="category-playback" :aria-label="stopped?'Reanudar rotación automática':'Pausar rotación automática'" aria-controls="category-track" @click="stopped=!stopped"><i :class="{'is-stopped':stopped}" aria-hidden="true"></i></button>
    </div>
    <span class="sr-only" role="status">{{announcement}}</span></div></section>`
};
