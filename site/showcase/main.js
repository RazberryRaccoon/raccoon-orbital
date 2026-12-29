{
const{$,$$,after,loops,spine,still}=Kit,timers=Kit.timers;
/* ---------- waking: light runs down the hull and starts each section as you reach it ---------- */
const S=Kit.list.sort((a,b)=>a.el.compareDocumentPosition(b.el)&4?-1:1);
function wake(i){const s=S[i],h=s.hull;if(h.lit||!h.W)return;for(let j=0;j<i;j++)if(!S[j].hull.lit){S[j].hull.lit=true;S[j].wake()}h.lit=true;for(let j=0;j<i;j++)S[j].hull.glow('spine',()=>spine(S[j].hull),.34);s.wake()}
const links=$$('.links a');let ready=false,now=0;
const io=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;const i=S.findIndex(s=>s.el===e.target);now=i;if(ready)wake(i);links.forEach((a,j)=>j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));const a=links[i],p=a.parentElement;p.scrollTo({left:a.offsetLeft-p.clientWidth/2+a.offsetWidth/2,behavior:still?'auto':'smooth'})}),{rootMargin:'-42% 0px -42% 0px'});S.forEach(s=>io.observe(s.el));

/* ---------- the lamp, themes and the clock ---------- */
const hs=Kit.lampHull,touch=matchMedia('(hover:none)').matches;let lx=0,ly=0,lamp=false;
const aim=()=>{for(const h of Hull.all){if(!h.seen)continue;const r=h.el.getBoundingClientRect();
 /* with no cursor, the lamp over the materials follows your scrolling instead */
 if(touch&&!lamp&&h===hs){const q=h.RR('.four > div'),t=q[0].t,k=Math.max(0,Math.min(1,(innerHeight*.62-r.top-t)/(r.height-t)));h.lamp.tx=h.W*(.86-.5*Math.abs(Math.sin(k*Math.PI*4)));h.lamp.ty=t+k*(r.height-t);h.lamp.ta=k>0&&k<1?.95:0;continue}
 h.lamp.tx=lx-r.left;h.lamp.ty=ly-r.top;h.lamp.ta=lamp&&ly>r.top-300&&ly<r.bottom+300?h===hs?.95:.62:0}};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||hs.el.contains(e.target)){lx=e.clientX;ly=e.clientY;lamp=true;aim()}},{passive:true});addEventListener('scroll',aim,{passive:true});document.documentElement.addEventListener('pointerleave',()=>{lamp=false;aim()});for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerType!=='mouse'){lamp=false;aim()}});
const root=document.documentElement,theme=t=>{root.dataset.theme=t;$('#theme span').textContent=t==='dark'?'Dark':'Light';Hull.look({dark:t==='dark'})};
theme(root.dataset.theme==='light'?'light':'dark');$('#theme').onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark');
Kit.start();let last=performance.now();const tick=t=>{const dt=Math.min(t-last,60)*Hull.P.rate;last=t;for(const q of timers.slice()){q.ms-=dt;if(q.ms<=0){Kit.drop(q);q.f()}}for(const f of loops)f(dt);Dots.tick(dt);Hull.tick(dt/Hull.P.rate);requestAnimationFrame(tick)};requestAnimationFrame(tick);
Kit.type().then(()=>{Kit.ready();ready=true;wake(now);aim()});
}
