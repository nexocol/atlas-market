// The poster remains usable when media is paused, off screen, or unavailable.
const AtlasFilm={
  props:{source:String,mobile:String,poster:String,paused:Boolean,retry:Number},
  emits:['attempt-blocked'],
  setup(props,{emit}){
    const video=Vue.ref(null),playingFrame=Vue.ref(false);
    let observer,visible=false,disposed=false,generation=0;
    function sync(){
      const el=video.value;if(!el||disposed)return;
      if(!visible||props.paused||document.hidden){el.pause();return}
      const url=props.mobile&&matchMedia('(max-width:650px)').matches?props.mobile:props.source;
      if(el.getAttribute('src')!==url){playingFrame.value=false;el.src=url}
      el.muted=true;
      const attempt=++generation;
      el.play().catch(error=>{if(!disposed&&attempt===generation&&error.name!=='AbortError')emit('attempt-blocked')});
    }
    Vue.watch(()=>props.retry,sync);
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
const ClubJournal={
  components:{AtlasFilm},props:{full:Boolean,paused:Boolean},emits:['toggle-motion'],setup(){return {wa}},
  template:`<section data-stop="Atlas Club" class="club-print" :class="{'full-club':full}" aria-labelledby="club-name"><div class="club-print-inner">
    <div class="club-art"><img src="/film/entrenamiento.webp" alt="" loading="lazy"><atlas-film source="/film/entrenamiento.mp4" poster="/film/entrenamiento.webp" :paused="paused"></atlas-film>
    <div class="club-photo-frame" aria-hidden="true"><span class="club-signature"><i></i></span></div><button class="clip-toggle" type="button" :aria-label="paused?'Reproducir video del club':'Pausar video del club'" @click="$emit('toggle-motion')"><i class="play-glyph" :class="{play:paused}" aria-hidden="true"></i></button></div>
    <div class="club-manifest"><div class="club-imprint"><img src="/media/symbol.webp" alt=""><span>ATLAS CLUB</span></div>
    <component :is="full?'h1':'h2'" id="club-name">Todo empieza<br><em>entrenando.</em></component>
    <p>Mucho antes del primer pedido, Jorge Acevedo ya acompañaba a personas a entrenar. De ese trabajo nació Atlas Club. La tienda es el siguiente paso.</p>
    <div class="club-ctas"><a class="club-invite" v-if="!full" href="#/club"><i aria-hidden="true"><ico n="mountain"></ico></i>Conoce Atlas Club</a><a class="club-chat" :href="wa('Hola, Jorge. Vi Atlas Club y quisiera conocer tus entrenamientos.')" target="_blank" rel="noopener"><i aria-hidden="true"><ico n="whatsapp"></ico></i>Hablar con Jorge</a></div></div>
    </div></section>`
};
const helpTopics=[
  {tag:'El pedido',icon:'bag',question:'¿Cómo confirmo mi pedido?',answer:'Elige tus productos y completa los datos de entrega en el carrito. Al abrir WhatsApp, revisa el resumen y pulsa enviar. Atlas te responderá para acordar el pago.',action:'Explorar la tienda',href:'#/tienda'},
  {tag:'El envío',icon:'shipping',question:'¿Cuánto cuesta el envío a mi ciudad?',answer:'El valor y el plazo dependen del municipio y la dirección. Atlas confirma la cobertura y el costo de entrega contigo antes del pago.',action:'Consultar mi envío',contact:'Hola, Atlas Market. Quisiera consultar el costo y el tiempo de envío a mi municipio.'},
  {tag:'La cotización',icon:'ticket',question:'¿Puedo incluir un producto por cotizar?',answer:'Sí. Elige sabor y cantidad, y agrégalo junto con los demás productos. En el mensaje aparecerá por separado lo que ya tiene precio y lo que Atlas debe cotizar.',action:'Pedir una cotización',contact:'Hola, Atlas Market. Quisiera cotizar una presentación de la tienda.'}
];
const OrderDesk={setup(){const opened=Vue.ref(-1);return {opened,topics:helpTopics,wa}},
 template:`<section data-stop="Preguntas" class="service-desk"><div class="wrap desk-inner"><div class="desk-title"><span class="desk-mark" aria-hidden="true">↙</span><div><span class="eyebrow">PREGUNTAS FRECUENTES</span><h2>Antes de <em>pedir.</em></h2></div></div>
  <div class="help-tickets"><article v-for="(t,i) in topics" :class="{unfolded:opened===i}">
  <button :aria-expanded="opened===i" :aria-controls="'answer-'+i" @click="opened=opened===i?-1:i"><span class="ticket-tag"><ico :n="t.icon"></ico>{{t.tag}}<b aria-hidden="true">{{opened===i?'−':'+'}}</b></span><strong>{{t.question}}</strong></button>
  <div class="ticket-answer" :id="'answer-'+i" :inert="opened!==i" :aria-hidden="opened!==i"><div><p>{{t.answer}}</p><a :href="t.href||wa(t.contact)" :target="t.href?null:'_blank'" rel="noopener">{{t.action}}</a></div></div></article></div></div></section>`
};
