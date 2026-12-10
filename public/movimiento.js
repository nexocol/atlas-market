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
