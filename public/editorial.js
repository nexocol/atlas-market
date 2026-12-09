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
const ClubJournal={
  components:{AtlasFilm},props:{full:Boolean,paused:Boolean},setup(){return {wa}},
  template:`<section data-stop="Atlas Club" class="club-print" :class="{'full-club':full}" aria-labelledby="club-name"><div class="club-print-inner">
    <div class="club-art"><img src="/film/entrenamiento.webp" alt="" loading="lazy"><atlas-film source="/film/entrenamiento.mp4" poster="/film/entrenamiento.webp" :paused="paused"></atlas-film>
    <div class="club-photo-frame" aria-hidden="true"><span class="club-signature"><i></i></span></div></div>
    <div class="club-manifest"><div class="club-imprint"><img src="/media/symbol.webp" alt=""><span>ATLAS CLUB</span></div>
    <component :is="full?'h1':'h2'" id="club-name">Todo empieza<br><em>entrenando.</em></component>
    <p>Mucho antes del primer pedido, Jorge Acevedo ya acompañaba a personas a entrenar. De ese trabajo nació Atlas Club. La tienda es el siguiente paso.</p>
    <div class="club-ctas"><a class="club-invite" v-if="!full" href="#/club"><i aria-hidden="true"><ico n="mountain"></ico></i>Conoce Atlas Club</a><a class="club-chat" :href="wa('Hola, Jorge. Vi Atlas Club y quisiera conocer tus entrenamientos.')" target="_blank" rel="noopener"><i aria-hidden="true"><ico n="whatsapp"></ico></i>Hablar con Jorge</a></div></div>
    </div></section>`
};
const ClubTraining={
  setup(){
    const paths=[
      {name:'Empezar a entrenar',icon:'run',photo:'/film/club-sesion.webp',text:'¿Es tu primera vez? Cuéntale a Jorge dónde te gustaría entrenar y qué tiempo tienes en la semana.',message:'Hola, Jorge. Quiero empezar a entrenar. ¿Hablamos de cómo dar el primer paso?'},
      {name:'Retomar mi ritmo',icon:'timer',photo:'/film/club-preparacion.webp',text:'Si llevas un tiempo sin entrenar, el punto de partida es tu vida de hoy. Habla de lo que disfrutabas y de lo que ha cambiado.',message:'Hola, Jorge. Quiero volver a entrenar después de una pausa. ¿Podemos hablar de mi rutina?'},
      {name:'Trabajar mi fuerza',icon:'proteinas',photo:'/film/entrenamiento.webp',text:'Ya tienes una rutina. Cuéntale qué ejercicios disfrutas, cuáles te cuestan y qué quieres trabajar en tu próxima etapa.',message:'Hola, Jorge. Ya entreno y quiero trabajar mi fuerza. Me gustaría contarte lo que estoy haciendo.'}
    ];
    return {paths,wa};
  },
  template:`<section class="club-training" data-stop="Tu entrenamiento" aria-labelledby="training-title"><div class="wrap">
    <header class="training-title"><div><span class="eyebrow">ENTRENAMIENTO CON JORGE ACEVEDO</span><h2 id="training-title">¿Qué te <em>mueve?</em></h2></div><p>Elige lo que más se parece a tu momento y conversa con Jorge por WhatsApp.</p></header>
    <div class="training-paths"><a v-for="path in paths" :key="path.name" :href="wa(path.message)" target="_blank" rel="noopener">
    <div class="training-image"><img :src="path.photo" alt="" loading="lazy"><span class="training-lanes" aria-hidden="true"></span><i><ico :n="path.icon"></ico></i></div>
    <div class="training-note"><h3>{{path.name}}</h3><p>{{path.text}}</p><span><ico n="whatsapp"></ico>Hablar con Jorge</span></div></a></div>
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
