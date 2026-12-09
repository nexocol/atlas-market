// The poster remains usable when media is paused, off screen, or unavailable.
const AtlasFilm={
  props:{source:String,mobile:String,poster:String,paused:Boolean,jump:Object},
  emits:['time','attempt-blocked'],
  setup(props,{emit}){
    const video=Vue.ref(null),playingFrame=Vue.ref(false);
    let observer,visible=false,seekTo=null,disposed=false,generation=0;
    function seek(){
      if(seekTo==null||!video.value?.readyState)return;
      video.value.currentTime=seekTo;seekTo=null;
    }
    function sync(){
      const el=video.value;if(!el||disposed)return;
      if(!visible||props.paused||document.hidden){el.pause();return}
      const url=props.mobile&&matchMedia('(max-width:650px)').matches?props.mobile:props.source;
      if(el.getAttribute('src')!==url){playingFrame.value=false;el.src=url}
      el.muted=true;seek();
      const attempt=++generation;
      el.play().catch(error=>{if(!disposed&&attempt===generation&&error.name!=='AbortError')emit('attempt-blocked')});
    }
    function time(){emit('time',video.value?.currentTime||0)}
    Vue.watch(()=>props.paused,sync);
    Vue.watch(()=>props.jump,request=>{if(request){seekTo=request.at;seek();sync()}});
    Vue.onMounted(()=>{
      observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.015});
      observer.observe(video.value);document.addEventListener('visibilitychange',sync);
    });
    Vue.onBeforeUnmount(()=>{disposed=true;observer?.disconnect();document.removeEventListener('visibilitychange',sync);video.value?.pause()});
    return {video,playingFrame,time,seek};
  },
  template:'<video class="atlas-film" :class="{framed:playingFrame}" ref="video" muted loop playsinline preload="none" aria-hidden="true" :poster="poster" @loadedmetadata="seek" @loadeddata="playingFrame=true" @timeupdate="time"></video>'
};
const clubChapters=[
  {tab:'El origen',title:'Antes de la tienda, el club.',body:'Jorge Acevedo es entrenador. Atlas Club nació para acompañar a las personas que entrena. Ahí empieza la historia de Atlas Market.',film:'club-preparacion',poster:'/film/club-preparacion.webp',link:'Conocer el entrenamiento',contact:'Hola, Jorge. Vi Atlas Club en la tienda y quisiera conocer tus entrenamientos.'},
  {tab:'La sesión',title:'Cada quien tiene su ritmo.',body:'Si estás empezando o quieres retomar, cuéntale a Jorge qué entrenas y qué te gustaría trabajar. Esa conversación es la puerta de entrada al club.',film:'club-sesion',poster:'/film/club-sesion.webp',link:'Hablar con Jorge',contact:'Hola, Jorge. Quisiera contarte qué entreno y conocer Atlas Club.'},
  {tab:'El market',title:'Del entrenamiento a tu casa.',body:'Jorge abrió Atlas Market como la línea deportiva del club. Hoy puedes elegir entre creatinas y proteínas. Hidratación, vitaminas y accesorios son las próximas colecciones.',poster:'/gallery/on-3.webp',link:'Ver la tienda',href:'#/tienda'}
];
const ClubJournal={
  components:{AtlasFilm},props:{full:Boolean,paused:Boolean},emits:['toggle-motion'],
  setup(){const index=Vue.ref(0);return{index,chapters:clubChapters,chapter:Vue.computed(()=>clubChapters[index.value]),wa}},
  template:`<section class="journal" :class="{'journal-full':full}" aria-labelledby="journal-title">
    <div class="wrap journal-inner"><div class="journal-head"><div><span class="journal-kicker"><i></i> ATLAS CLUB</span>
    <component :is="full?'h1':'h2'" id="journal-title">Desde la <em>pista.</em></component></div>
    <a v-if="!full" href="#/club" class="journal-more">Conoce el club ↗</a><a v-else href="#/tienda" class="journal-more">Ir a la tienda ↗</a></div>
    <div class="journal-stage"><div class="journal-visual" :key="chapter.tab"><img :src="chapter.poster" alt="" loading="lazy"><atlas-film v-if="chapter.film" :source="'/film/'+chapter.film+'.mp4'" :poster="chapter.poster" :paused="paused"></atlas-film>
    <button v-if="chapter.film" type="button" class="clip-toggle" :aria-label="paused?'Reproducir video del club':'Pausar video del club'" @click="$emit('toggle-motion')"><i class="play-glyph" :class="{play:paused}" aria-hidden="true"></i></button></div>
    <div class="journal-page" aria-live="polite"><div :key="index"><span class="chapter-label">CUADERNO DE ENTRENAMIENTO <b>{{('0'+(index+1)).slice(-2)}} / 03</b></span><h3>{{chapter.title}}</h3><p>{{chapter.body}}</p>
    <a class="journal-link" :href="chapter.href||wa(chapter.contact)" :target="chapter.href?null:'_blank'" rel="noopener">{{chapter.link}} <span>↗</span></a></div></div></div>
    <div class="journal-tabs" role="group" aria-label="Capítulos de Atlas Club"><button v-for="(c,i) in chapters" type="button" :aria-pressed="index===i" @click="index=i"><small>0{{i+1}}</small> {{c.tab}} <span aria-hidden="true">↗</span></button></div></div></section>`
};
const helpTopics=[
  {tag:'El pedido',icon:'bag',question:'¿Cómo confirmo mi pedido?',answer:'Elige tus productos y completa los datos de entrega en el carrito. Al abrir WhatsApp, revisa el resumen y pulsa enviar. Atlas te responderá para acordar el pago.',action:'Explorar la tienda',href:'#/tienda'},
  {tag:'El envío',icon:'shipping',question:'¿Cuánto cuesta el envío a mi ciudad?',answer:'El valor y el plazo dependen del municipio y la dirección. Atlas confirma la cobertura y el costo de entrega contigo antes del pago.',action:'Consultar mi envío',contact:'Hola, Atlas Market. Quisiera consultar el costo y el tiempo de envío a mi municipio.'},
  {tag:'La cotización',icon:'ticket',question:'¿Puedo incluir un producto por cotizar?',answer:'Sí. Elige sabor y cantidad, y agrégalo junto con los demás productos. En el mensaje aparecerá por separado lo que ya tiene precio y lo que Atlas debe cotizar.',action:'Pedir una cotización',contact:'Hola, Atlas Market. Quisiera cotizar una presentación de la tienda.'}
];
const OrderDesk={setup(){const opened=Vue.ref(0);return {opened,topics:helpTopics,wa}},
 template:`<section class="service-desk"><div class="wrap desk-inner"><div class="desk-title"><span class="desk-mark" aria-hidden="true">↙</span><div><span class="eyebrow">PREGUNTAS FRECUENTES</span><h2>Antes de <em>pedir.</em></h2></div></div>
  <div class="help-tickets"><article v-for="(t,i) in topics" :class="{unfolded:opened===i}">
  <button :aria-expanded="opened===i" :aria-controls="'answer-'+i" @click="opened=opened===i?-1:i"><span class="ticket-tag"><ico :n="t.icon"></ico>{{t.tag}}<b aria-hidden="true">{{opened===i?'−':'+'}}</b></span><strong>{{t.question}}</strong></button>
  <div class="ticket-answer" :id="'answer-'+i" :inert="opened!==i" :aria-hidden="opened!==i"><div><p>{{t.answer}}</p><a :href="t.href||wa(t.contact)" :target="t.href?null:'_blank'" rel="noopener">{{t.action}} ↗</a></div></div></article></div></div></section>`
};
