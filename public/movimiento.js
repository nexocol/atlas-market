// A small grid sampled from the alpha channel of the Atlas isotype.
// Each row encodes the occupied columns, left to right from the least significant bit.
const atlasMark = (() => {
  const rows = [16384, 49152, 122880, 122880, 258048, 473088, 473088, 924672, 920576, 1838592, 3720960, 3720960, 7463808, 14807488, 14938560, 29833440, 29825248, 59645040, 119279160, 119279160, 3671808, 7865216, 133170112, 534774270, 1071645183];
  const tones = ['#526f87','#3f83ac','#466780','#207bb2'];
  function mount(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx || !window.IntersectionObserver || !window.ResizeObserver) return;
    const cover = canvas.closest('.market-cover');
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const dots = [];
    rows.forEach((row, y) => {
      for (let x = 0; x < 30; x++) {
        if (!(row & (1 << x))) continue;
        const seed = Math.sin((x + 2) * 31.7 + y * 87.9) * 437.45;
        const t = seed - Math.floor(seed);
        dots.push({x:11+x*5.35, y:11+y*5.35, dx:0, dy:0, t, tint:(x+2*y)%4});
      }
    });
    let frame=0, visible=false, start=null, complete=false, previous=0;
    let pointer=null, width=0, height=0;
    const isStill=() => reduced.matches || root.classList.contains('motion-paused') || navigator.connection?.saveData;
    function paint(now) {
      frame=0;
      if (!visible || document.hidden || !width || root.classList.contains('atlas-arrival')) return;
      const still=isStill();
      if (start===null) start=now;
      if (still || now-start>=1100) complete=true;
      const blend=1-Math.exp(-Math.min(50,Math.max(8,now-previous))/95);
      previous=now;
      let moving=false;
      ctx.clearRect(0,0,178,151);
      for (const dot of dots) {
        const phase=complete?1:Math.max(0,Math.min(1,(now-start-dot.t*280)/820));
        const loose=(1-phase)**3;
        let dx=0, dy=0;
        if (!still && pointer) {
          const vx=dot.x-pointer.x, vy=dot.y-pointer.y, dist=Math.hypot(vx,vy);
          const push=13*Math.max(0,1-dist/38)**2/Math.max(1,dist);
          dx=(vx-.28*vy)*push; dy=(vy+.28*vx)*push;
        }
        dot.dx=still?0:dot.dx+(dx-dot.dx)*blend;
        dot.dy=still?0:dot.dy+(dy-dot.dy)*blend;
        if(Math.abs(dot.dx-dx)+Math.abs(dot.dy-dy)>.05) moving=true;
        const x=dot.x+loose*(dot.t-.5)*94+dot.dx;
        const y=dot.y+loose*(15+dot.t*36)+dot.dy;
        ctx.fillStyle=tones[dot.tint];
        ctx.globalAlpha=(.44+.42*dot.t)*(.33+.67*phase);
        ctx.beginPath(); ctx.arc(x,y,.91+dot.t*.62,0,2*Math.PI); ctx.fill();
      }
      cover.classList.add('has-constellation');
      if(!complete || moving) schedule();
    }
    function schedule() {
      if (!frame && visible && !document.hidden) frame=requestAnimationFrame(paint);
    }
    function size() {
      const box=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
      width=box.width; height=box.height;
      if (!width || !height) return;
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      ctx.setTransform(canvas.width/178,0,0,canvas.height/151,0,0); schedule();
    }
    function move(event) {
      if (!fine.matches || event.pointerType==='touch' || isStill()) return;
      const b=canvas.getBoundingClientRect();
      const x=(event.clientX-b.left)*178/width, y=(event.clientY-b.top)*151/height;
      if (x < -38 || y < -38 || x > 216 || y > 189) { leave();return; }
      pointer={x,y}; schedule();
    }
    function leave() {if(pointer) {pointer=null;schedule()}}
    const visibility=new IntersectionObserver(([item])=>{visible=item.isIntersecting;if(visible)schedule()});
    const resize=new ResizeObserver(size);
    const flags=new MutationObserver(schedule);
    visibility.observe(canvas); resize.observe(canvas); flags.observe(root,{attributes:true,attributeFilter:['class']});
    cover.addEventListener('pointermove',move,{passive:true}); cover.addEventListener('pointerleave',leave);
    document.addEventListener('visibilitychange',schedule);
    canvas.atlasCleanup=()=>{
      cancelAnimationFrame(frame); resize.disconnect(); visibility.disconnect(); flags.disconnect();
      cover.removeEventListener('pointermove',move); cover.removeEventListener('pointerleave',leave);
      document.removeEventListener('visibilitychange',schedule);
    };
  }
  return {mounted:mount, unmounted:canvas=>canvas.atlasCleanup?.()};
})();

// The headline's small, embedded font decodes before its first visible frame.
// A failed font stays on one local face for the rest of that visit.
const coverType = {
  beforeMount(el) { el.dataset.type='waiting'; },
  mounted(el) {
    let finished=false;
    function finish(state) {
      if (finished) return;
      finished=true;
      clearTimeout(timer);
      if (el.isConnected) el.dataset.type=state;
    }
    const timer=setTimeout(()=>finish('fallback'),1200);
    if (!document.fonts) {finish('fallback');return}
    document.fonts.load('400 36px AtlasCover','LA EVOLUCIÓN NUNCA TERMINA.')
      .then(faces=>finish(faces.length?'ready':'fallback'),()=>finish('fallback'));
  }
};

// Only front photographs with a transparent cylindrical silhouette can turn.
// Other catalogue imagery continues to use its regular product presentation.
const jarPhotos=new Set(['/media/nitro.webp','/media/platinum.webp','/media/on300.webp','/media/on600.webp','/media/iso.webp']);

function makeJarSurface(photo,canvas) {
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if (!ctx || !photo.naturalWidth) return null;
  const height=300, width=Math.round(height*photo.naturalWidth/photo.naturalHeight);
  canvas.width=width;canvas.height=height;
  ctx.drawImage(photo,0,0,width,height);
  let original;
  try {original=ctx.getImageData(0,0,width,height)} catch {return null}
  const frame=ctx.createImageData(width,height);
  const pixels=new Uint32Array(original.data.buffer), output=new Uint32Array(frame.data.buffer);
  const rows=[],profiles=new Map();
  for(let y=0;y<height;y++) {
    const start=y*width;let left=0,right=width-1;
    while(left<=right && original.data[(start+left)*4+3]<100) left++;
    while(right>=left && original.data[(start+right)*4+3]<100) right--;
    if(right-left<3) continue;
    const span=right-left;
    if(!profiles.has(span)) {
      const normals=Float32Array.from({length:span+1},(_,x)=>2*x/span-1);
      const depths=normals.map(x=>Math.sqrt(Math.max(0,1-x*x)));
      profiles.set(span,{span,normals,depths,offsets:new Uint16Array(span+1)});
    }
    rows.push({start:start+left,offsets:profiles.get(span).offsets});
  }
  let lastAngle=null;
  return angle=>{
    const yaw=Math.round(angle*1.25)/1.25;
    if (lastAngle===yaw) return;
    lastAngle=yaw;
    if(yaw===0) {ctx.putImageData(original,0,0);return}
    const rad=yaw*Math.PI/180,cosine=Math.cos(rad),sine=Math.sin(rad);
    // Rows of equal width share the same cylindrical projection.
    for(const {span,normals,depths,offsets} of profiles.values()) {
      for(let x=0;x<=span;x++) {
        const n=normals[x],z=depths[x];
        const sample=z*cosine+n*sine>0?n*cosine-z*sine:Math.sign(n);
        offsets[x]=Math.max(0,Math.min(span,Math.round((1+sample)*span*.5)));
      }
    }
    for(const {start,offsets} of rows) {
      for(let x=0;x<offsets.length;x++) {
        output[start+x]=(pixels[start+x]&0xff000000)|(pixels[start+offsets[x]]&0xffffff);
      }
    }
    ctx.putImageData(frame,0,0);
    // Soft side light follows the changing surface without masking the label.
    ctx.save();
    ctx.globalCompositeOperation='source-atop';
    const light=ctx.createLinearGradient(0,0,width,0);
    light.addColorStop(0,'rgba(12,24,36,.11)');
    light.addColorStop(Math.max(.15,Math.min(.85,.50+sine*.4)),'rgba(255,255,255,0)');
    light.addColorStop(1,'rgba(8,18,28,.15)');
    ctx.fillStyle=light;ctx.fillRect(0,0,width,height);ctx.restore();
  };
}

const JarStage={
  props:{products:Array,paused:Boolean},
  setup(props) {
    const stage=Vue.ref(null);
    const surfaces=new Map();
    let observer,visible=false,frame=0,disposed=false;
    function paint() {
      frame=0;
      const el=stage.value;
      if(!el||!visible||document.hidden||props.paused) return;
      const rect=el.getBoundingClientRect();
      // Zero is the entrance; the full turn fits inside the visible banner.
      const travel=Math.max(150,rect.top+scrollY+rect.height-84);
      const t=Math.max(0,Math.min(1,scrollY/travel));
      const phase=t*2-1;
      const slots=el.querySelectorAll('.jar-slot');
      slots.forEach((slot,i)=>{
        const direction=i%2===0?-1:1;
        slot.style.setProperty('--jar-roll',(direction*(phase*10+(i-1.5)*1.2)).toFixed(2)+'deg');
        slot.style.setProperty('--jar-rise',(direction*(2+phase*10)).toFixed(2)+'px');
        slot.style.setProperty('--jar-drift',(phase*direction*6).toFixed(2)+'px');
        const photo=slot.querySelector('img'),canvas=slot.querySelector('canvas');
        if(!photo.complete || !photo.naturalWidth) return;
        if(!surfaces.has(photo)) surfaces.set(photo,makeJarSurface(photo,canvas));
        const draw=surfaces.get(photo);
        if(draw) {draw(direction*phase*28);slot.classList.add('has-surface')}
      });
    }
    function schedule() {
      if(!disposed && visible && !document.hidden && !props.paused && !frame) frame=requestAnimationFrame(paint);
    }
    Vue.onMounted(()=>{
      if(!window.IntersectionObserver) return;
      observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
      observer.observe(stage.value);
      window.addEventListener('scroll',schedule,{passive:true});
      window.addEventListener('resize',schedule,{passive:true});
      document.addEventListener('visibilitychange',schedule);
    });
    Vue.watch(()=>props.paused,schedule,{flush:'post'});
    Vue.watch(()=>props.products.map(p=>p.id+'|'+p.image).join(','),()=>{surfaces.clear();schedule()},{flush:'post'});
    Vue.onBeforeUnmount(()=>{
      disposed=true;cancelAnimationFrame(frame);observer?.disconnect();surfaces.clear();
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
      document.removeEventListener('visibilitychange',schedule);
    });
    return {stage,schedule};
  },
  template:`<nav class="jar-stage" ref="stage" aria-label="Explorar productos de la tienda" :class="{'is-still':paused}">
    <a v-for="p in products" class="jar-slot" :key="p.id+'|'+p.image" :href="'#/producto/'+p.id" :aria-label="'Ver '+p.name">
      <span class="jar-shadow" aria-hidden="true"></span>
      <span class="jar-float"><span class="jar-body"><img :src="p.image" alt="" @load="schedule" decoding="async"><canvas aria-hidden="true"></canvas></span></span>
      <span class="jar-caption" aria-hidden="true">{{p.name}}</span>
    </a>
  </nav>`
};

// The same four photographs travel from the studio into their live catalogue cards.
const FeaturedFlight={
  props:{products:Array,paused:Boolean},
  setup(props) {
    const track=Vue.ref(null),sheet=Vue.ref(null),list=Vue.ref(null),layer=Vue.ref(null);
    const canTurn=Vue.computed(()=>props.products.length>=2 && props.products.every(p=>jarPhotos.has(p.image)));
    const surfaces=new WeakMap();
    const clamp=v=>Math.max(0,Math.min(1,v));
    const ease=v=>{const t=clamp(v);return t*t*(3-2*t)};
    let actors=[],distance=0,header=0,frame=0,sizeFrame=0,near=false,ready=false;
    let displayed=0,previousTime=0,firstSeen=null,disposed=false,resize,intersection;
    let heldSince=0,lastWheel=0,lastDelta=0,touchOrigin=null;
    function clearGestures() {
      heldSince=0;touchOrigin=null;
      document.documentElement.classList.remove('flight-native-stop');
    }
    function leaveStage() {
      clearGestures();
      ready=false;actors=[];firstSeen=null;previousTime=0;
      track.value?.classList.remove('has-flight','flight-landed','light-heading');
      if(list.value) list.value.inert=false;
      if(layer.value) layer.value.inert=true;
    }
    function measure() {
      if(disposed || !sheet.value) return;
      if(props.paused || !canTurn.value || innerHeight<460 || !window.IntersectionObserver || !window.ResizeObserver) {
        leaveStage();return;
      }
      const seats=[...list.value.querySelectorAll('.pack')];
      const figures=[...(layer.value?.querySelectorAll('.flight-jar')||[])];
      if(seats.length!==props.products.length || figures.length!==seats.length) {leaveStage();return}
      if(figures.some(figure=>!figure.querySelector('img').naturalWidth)) {leaveStage();return}
      header=document.querySelector('.top').offsetHeight;
      if(!ready && track.value.getBoundingClientRect().bottom<=header) return;
      // Measure the final, untransformed card boxes rather than their entrance pose.
      track.value.classList.add('has-flight');
      const room=innerHeight-header;
      track.value.style.setProperty('--flight-room',room+'px');
      const shell=sheet.value.getBoundingClientRect();
      const grid=list.value.querySelector('.product-grid');
      const bounds=grid.getBoundingClientRect();
      const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const rows=Math.ceil(seats.length/cols);
      const top=sheet.value.querySelector('.section-line').getBoundingClientRect().bottom-shell.top;
      const bottom=room-Math.min(room*.13,94);
      const rowHeight=Math.max(130,(bottom-top)/rows);
      const next=[];
      for(let i=0;i<seats.length;i++) {
        const pack=seats[i].getBoundingClientRect(),figure=figures[i],photo=figure.querySelector('img');
        if(!photo.complete || !photo.naturalWidth || !pack.width) {leaveStage();return}
        const ratio=photo.naturalWidth/photo.naturalHeight,row=Math.floor(i/cols);
        const rowSize=Math.min(cols,seats.length-row*cols),cell=bounds.width/rowSize;
        const direction=i%2===0?-1:1;
        const startHeight=Math.min(rowHeight*(rows>1?.61:.65),cell*.83/ratio,rows>1?218:325);
        const endHeight=Math.min(pack.height*.75,pack.width*.64/ratio);
        const x0=bounds.left-shell.left+cell*(i%cols+.5);
        const y0=top+rowHeight*(row+.47)+direction*Math.min(rows>1?5:22,rowHeight*.044);
        let draw=surfaces.get(photo);
        if(!draw) {
          draw=makeJarSurface(photo,figure.querySelector('canvas'));
          if(!draw){leaveStage();return}
          surfaces.set(photo,draw);
        }
        const shadow=figure.previousElementSibling,label=figure.nextElementSibling;
        const labelTop=top+rowHeight*(row+.51)+startHeight*.54+6;
        label.style.width=(cell-10)+'px';
        label.style.left=x0+'px';label.style.top=labelTop+'px';
        figure.style.width=(endHeight*ratio)+'px';figure.style.height=endHeight+'px';
        shadow.style.width=(endHeight*ratio*1.2)+'px';
        next.push({figure,shadow,label,endHeight,draw,direction,x0,y0,x1:pack.left-shell.left+pack.width/2,
          y1:pack.top-shell.top+pack.height/2,scale:startHeight/endHeight,arc:Math.min(rows>1?12:27,cell*.075)});
      }
      actors=next;
      distance=Math.round(Math.max(840,Math.min(1880,room*(rows>1?1.58:1.95))));
      track.value.style.setProperty('--flight-distance',distance+'px');
      const firstMeasure=!ready;
      ready=true;paint(performance.now(),firstMeasure);
    }
    function requestMeasure(){
      if(!sizeFrame && !disposed) sizeFrame=requestAnimationFrame(()=>{sizeFrame=0;measure()});
    }
    function paint(time,immediate=false) {
      if(!ready || disposed || document.hidden) return;
      const rect=track.value.getBoundingClientRect();
      const approach=clamp((innerHeight-rect.top)/Math.max(1,innerHeight-header));
      const target=clamp((header-rect.top)/distance);
      if(approach>0 && firstSeen===null) firstSeen=time;
      const entry=firstSeen===null?0:Math.min(approach,clamp((time-firstSeen)/650));
      const dt=Math.min(80,Math.max(0,time-previousTime));
      if(immediate || !previousTime || rect.bottom<header || rect.top>=innerHeight) displayed=target;
      else displayed+=(target-displayed)*(1-Math.exp(-dt/125));
      if(Math.abs(displayed-target)<.0008) displayed=target;
      previousTime=time;
      const progress=displayed,settle=ease((progress-.39)/.46);
      const turn=ease(progress/.66),studio=1-ease((progress-.57)/.31);
      const cards=ease((progress-.65)/.22),photo=ease((progress-.84)/.065);
      const landed=progress>=.905;
      track.value.classList.toggle('flight-landed',landed);
      track.value.classList.toggle('light-heading',studio>.88);
      if(landed && (layer.value.contains(document.activeElement) || document.activeElement===sheet.value.querySelector('.flight-skip'))) {
        const index=actors.findIndex(a=>a.figure===document.activeElement);
        list.value.inert=false;
        list.value.querySelectorAll('.product-link')[Math.max(0,index)]?.focus({preventScroll:true});
      } else if(!landed && list.value.contains(document.activeElement)) {
        const index=[...list.value.querySelectorAll('.product-card')].indexOf(document.activeElement.closest('.product-card'));
        layer.value.inert=false;
        actors[Math.max(0,index)]?.figure.focus({preventScroll:true});
      }
      layer.value.inert=landed;list.value.inert=!landed;
      const css=track.value.style;
      css.setProperty('--flight-cards',cards);
      css.setProperty('--flight-photo',ease((progress-.84)/.035));
      css.setProperty('--flight-curtain-left',((1-studio)*108-3)+'%');
      css.setProperty('--flight-curtain-right',((1-studio)*108-7)+'%');
      css.setProperty('--flight-travel',(.16+.84*progress).toFixed(3));
      if(!landed) actors.forEach((a,i)=>{
        const arrival=ease((entry-i*.045)/.78);
        const wait=(1-arrival)*(1-settle);
        const arc=Math.sin(turn*Math.PI)*(1-settle);
        const x=a.x0+(a.x1-a.x0)*settle+a.direction*a.arc*(arc+wait*.55);
        const y=a.y0+(a.y1-a.y0)*settle+a.arc*.6*arc+36*wait;
        const scale=(a.scale+(1-a.scale)*settle)*(1-.13*wait);
        const roll=a.direction*(-13+31*turn+24*wait)*(1-settle);
        const floorY=y+a.endHeight*scale*.51+12*(1-settle);
        a.shadow.style.transform='translate('+x+'px,'+floorY+'px) translateX(-50%) scaleX('+scale+')';
        a.shadow.style.opacity=arrival*studio;
        a.label.style.opacity=ease((entry-i*.045-.14)/.57)*(1-ease((progress-.52)/.19));
        a.figure.style.opacity=(.15+.85*arrival)*(1-photo);
        a.figure.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate(-50%,-50%) rotate('+roll.toFixed(2)+'deg) scale('+scale.toFixed(4)+')';
        a.draw(a.direction*(-25+63*turn+49*wait)*(1-settle));
      });
      if(near && (displayed!==target || (firstSeen!==null && time-firstSeen<670))) schedule();
    }
    function schedule(){
      if(near && ready && !frame && !document.hidden) frame=requestAnimationFrame(time=>{frame=0;paint(time)});
    }
    function landingOffset() {
      return track.value.getBoundingClientRect().top-header+distance;
    }
    // Catch only the downward gesture crossing the last frame. A new gesture,
    // a reversal, zoom, keyboard navigation and the basket all remain native.
    function onWheel(e) {
      const classes=document.documentElement.classList;
      if(!near || !ready || document.body.classList.contains('locked') || e.defaultPrevented ||
         e.ctrlKey || e.metaKey || e.shiftKey || e.deltaY<=0 || Math.abs(e.deltaX)>e.deltaY) {
        clearGestures();return;
      }
      const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
      const delta=e.deltaY*unit,now=e.timeStamp,remaining=landingOffset();
      const decaying=delta<lastDelta*.94;
      const renewed=now-lastWheel>(decaying?480:170) || (delta>24 && lastDelta<delta*.45);
      const tail=heldSince && Math.abs(remaining)<2 && !renewed &&
        (now-heldSince<620 || (decaying && now-heldSince<1450));
      lastWheel=now;lastDelta=delta;
      // Some momentum streams become non-cancelable once native scrolling starts.
      // Give those streams the same stop used by touch swipes.
      if(!e.cancelable) {
        const approaching=remaining>2 && remaining<distance+innerHeight-header;
        const finishing=classes.contains('flight-native-stop') && !renewed && Math.abs(remaining)<2;
        classes.toggle('flight-native-stop',approaching || finishing || Boolean(tail));
        return;
      }
      if(classes.contains('flight-native-stop')) classes.remove('flight-native-stop');
      if(tail) {e.preventDefault();return}
      heldSince=0;
      if(remaining<=2 || remaining>delta+1 || remaining>distance+innerHeight-header) return;
      e.preventDefault();
      heldSince=now;
      window.scrollTo({top:scrollY+remaining,behavior:'instant'});
      schedule();
    }
    function onTouchStart(e) {
      clearGestures();
      if(!ready || !near || e.touches.length!==1 || document.body.classList.contains('locked')) return;
      const remaining=landingOffset();
      if(remaining>2 && remaining<distance+innerHeight-header) touchOrigin={x:e.touches[0].clientX,y:e.touches[0].clientY};
    }
    function onTouchMove(e) {
      if(e.touches.length!==1) {clearGestures();return}
      if(touchOrigin===null) return;
      const finger=e.touches[0],travel=touchOrigin.y-finger.clientY;
      if(Math.abs(finger.clientX-touchOrigin.x)>Math.abs(travel)+8) {touchOrigin=null;return}
      if(Math.abs(travel)<8) return;
      touchOrigin=null;
      if(travel>0) document.documentElement.classList.add('flight-native-stop');
    }
    function skip() {
      clearGestures();
      const top=scrollY+landingOffset();
      window.scrollTo({top,behavior:'instant'});
      paint(performance.now(),true);
      list.value.querySelector('.product-link')?.focus({preventScroll:true});
    }
    Vue.onMounted(()=>{
      if(!window.IntersectionObserver || !window.ResizeObserver) return;
      intersection=new IntersectionObserver(([e])=>{
        near=e.isIntersecting;
        if(near) window.addEventListener('wheel',onWheel,{passive:false});
        else {window.removeEventListener('wheel',onWheel);clearGestures()}
        if(near && !ready) measure();else if(ready) paint(performance.now());
      },{rootMargin:'150px 0px'});
      intersection.observe(track.value);
      window.addEventListener('keydown',clearGestures);
      window.addEventListener('touchstart',onTouchStart,{passive:true});
      window.addEventListener('touchmove',onTouchMove,{passive:true});
      resize=new ResizeObserver(requestMeasure);resize.observe(sheet.value);resize.observe(document.querySelector('.top'));
      window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',requestMeasure,{passive:true});
      document.addEventListener('visibilitychange',schedule);measure();
    });
    Vue.watch(()=>[props.paused,...props.products.map(p=>p.id+'|'+p.image)],measure,{flush:'post'});
    Vue.onBeforeUnmount(()=>{
      disposed=true;clearGestures();cancelAnimationFrame(frame);cancelAnimationFrame(sizeFrame);intersection?.disconnect();resize?.disconnect();
      window.removeEventListener('keydown',clearGestures);window.removeEventListener('wheel',onWheel);window.removeEventListener('touchstart',onTouchStart);window.removeEventListener('touchmove',onTouchMove);
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',requestMeasure);
      document.removeEventListener('visibilitychange',schedule);
    });
    return {track,sheet,list,layer,canTurn,requestMeasure,skip};
  },
  template:`<section ref="track" class="featured-flight" data-stop="Productos" id="destacados" aria-labelledby="flight-heading">
    <div class="feature-pin"><div class="flight-studio" aria-hidden="true"><div class="flight-lanes"></div></div>
      <div class="wrap home-products" ref="sheet">
        <div class="section-line flight-heading"><h2 id="flight-heading">Productos destacados</h2>
          <slot name="catalogo"></slot>
          <button type="button" class="flight-skip" @click="skip">Ver productos <span aria-hidden="true">↓</span></button>
        </div>
        <div class="featured-list" ref="list"><slot></slot></div>
        <div v-if="canTurn && !paused" ref="layer" class="flight-layer" inert>
          <template v-for="p in products" :key="p.id+'|'+p.image"><i class="flight-foot" aria-hidden="true"></i><a class="flight-jar" :href="'#/producto/'+p.id" :aria-label="'Ver '+p.name"><img :src="p.image" alt="" @load="requestMeasure" @error="requestMeasure"><canvas aria-hidden="true"></canvas></a><div class="flight-label" aria-hidden="true"><small>{{p.brand}}</small><strong>{{p.name}}</strong></div></template>
        </div>
      </div>
    </div><i class="flight-landing-marker" aria-hidden="true"></i>
  </section>`
};
