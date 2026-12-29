/* Everyday parts: lists, forms, text and pop-ups. Each section holds a few different answers to the same job,
   and two doors close over the opening while one is swapped for the next */
{
const{$,$$,cl,still,B,after,drop,loops,rect,cut,plen,shut,both,bay,frame,lensR,lensB,lensT,spine,picks,pressy,choose,slot,ignite,keep,clip,css,GONE}=Kit,bb=Hull.bounds,lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t*t*(3-2*t);
const AM=()=>Kit.pick===1?[1,.25,.1]:[1,.70,.05],el=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e};

/* ---------- a section with an opening, a set of choices and doors ---------- */
const J=h=>h.small?14:24,edge=(h,x)=>{const q=h.q,j=J(h);return[[x+j,q.t-2],[x+j,q.cy-j],[x-j,q.cy+j],[x-j,q.b+2]]};
const doors=(h,k)=>{if(k<=0)return[GONE,GONE];const q=h.q,j=J(h)+6,a=lerp(q.l-j,q.cx,k),b=lerp(q.r+j,q.cx,k);return[clip([[q.l-2,q.t-2],...edge(h,a),[q.l-2,q.b+2]],h.reg),clip([...edge(h,b),[q.r+2,q.b+2],[q.r+2,q.t-2]],h.reg)]};
const between=(h,k)=>{if(k<=0)return h.reg;const q=h.q,j=J(h)+6;return k>=1?GONE:clip([...edge(h,lerp(q.l-j,q.cx,k)),...edge(h,lerp(q.r+j,q.cx,k)).reverse()],h.reg)};
/* controls beside a gap. On small screens they can also be two rows of two */
function choices(h){const r=h.RR('.picks button');if(!h.small||r.length<4)return{...picks(h),pre:null};const x1=h.W+B,cells=[],at=[],by=r[3].b;r.forEach((q,i)=>{const o=i%2;cells.push({k:'b'+i,p:rect(o?q.l:h.sx,q.t,o?x1:q.r,q.b),t:.05+.05*((i+(i>>1))%2)});at.push([q.l+34,q.b]);cells.push(lensB('l'+i,q.l+34,q.b))});return{cells,at,by,t:r[0].t,b:by,x:r[0].r,pre:i=>i<2?[at[i],[r[0].r,r[0].b],[r[0].r,by]]:[at[i]]}}
function station(id,modes,o={}){
 const S=$(id),bs=$$('.picks button',S),show=$('.show',S);let cur=0,d=0,to=0,next=0,hold=0;
 const h=Hull.make(S,h=>{const{W,H,sx,small}=h,w=h.q=h.R(show),k=choices(h),c=h.c0=small?28:44,x0=small?sx:k.x,y0=small?k.by:0,b=bay(w,c,x0,y0,W+B,H,{skip:1});h.reg=b.p;const m=modes[cur].plan(h,w),D=doors(h,ease(d)),cells=[...frame(h),{p:rect(sx,0,small?W+B:k.x,k.t),t:0},...k.cells];
  if(!small&&k.b<H-1)cells.push({p:rect(sx,k.b,k.x,H),t:.16});cells.push(...b.cells,...m.cells,{k:'dl',p:D[0],t:.03},{k:'dr',p:D[1],t:.14});
  const go=i=>small?[...(k.pre?k.pre(i):[k.at[i]]),[b.k1-k.by,k.by],b.top]:[k.at[i],[k.x,b.k1-k.x],b.left];
  return{cells,print:m.print,wires:[spine(h),...b.wires,...(m.wires||[]),small?[[sx,k.by],[W+B,k.by]]:[[k.x,0],[k.x,H]]],paths:{go,both:both(b.p,small?1:0),loop:shut(b.p),src:small?[[sx,0],[sx,k.by],[b.k1-k.by,k.by],b.top]:[[sx,0],[sx,k.t],[k.x,k.t],[k.x,b.k1-k.x],b.left],...m.paths}}});
 const mask=()=>{show.style.clipPath=css(between(h,ease(d)),h.q)},face=()=>modes.forEach((m,i)=>m.el&&(m.el.inert=i!==cur));
 /* a lamp behind a door gives no light */
 const cover=()=>{const j=J(h)+6,k=ease(d),a=lerp(h.q.l-j,h.q.cx,k),b=lerp(h.q.r+j,h.q.cx,k);for(const c of h.cells)if(c.m==='lens'){const x=(c.p[0][0]+c.p[2][0])/2,y=c.p[0][1],s=y<h.q.cy?J(h):-J(h);const v=k>0&&x>h.q.l&&x<h.q.r&&y>h.q.t&&(x<a+s+14||x>b+s-14);if(v!==!!c.hid){c.hid=v;h.cdirty=h.reg&&bb(h.reg)}}};
 h.onlayout=()=>{cover();mask();const m=modes[cur];m.fit&&m.fit(h)};
 const ring=()=>h.paths.both.forEach(p=>h.send(p,{tail:90}));
 const swap=()=>{cur=next;face();const f=()=>{h.layout();const m=modes[cur];m.enter&&m.enter(h);hold=70};f()};
 const go=(i,src)=>{next=i;choose(h,bs,i);if(o.point){cur=i;h.send(src||h.paths.go(i),{done(){if(i===next){ring();o.point(h,i)}}});return}h.send(src||h.paths.go(i),{done(){if(i!==next)return;if(i===cur&&!to){ring();if(!d&&!hold)modes[cur].enter&&modes[cur].enter(h);return}const m=modes[cur];if(!to&&m.leave)m.leave(h);if(still){swap();return}to=1}})};
 loops.push(dt=>{if(!h.W)return;const m=modes[cur];m.tick&&m.tick(dt,h);if(hold>0){hold-=dt;if(hold<=0){hold=0;to=0}return}if(d===to)return;d=to?Math.min(1,d+dt/210):Math.max(0,d-dt/280);const D=doors(h,ease(d));h.shift(bb(h.reg),{dl:D[0],dr:D[1]});cover();mask();if(d===1){h.send([[h.q.cx+J(h),h.q.t],[h.q.cx+J(h),h.q.cy-J(h)],[h.q.cx-J(h),h.q.cy+J(h)],[h.q.cx-J(h),h.q.b]],{speed:4});swap()}else if(d===0)ring()});
 bs.forEach((b,i)=>{pressy(h,b,'b'+i);b.onclick=()=>go(i)});face();Kit.add(S,h,()=>go(next,h.paths.src));
 return{h,S,go,set(i){cur=next=i;choose(h,bs,i)},get cur(){return cur}}}

/* ---------- fonts ---------- */
/* one plate for each job. Choosing a job lights the gap around its plate */
{const S=$('#fonts');
const plan=(h,q)=>{const r=h.R('.big'),t=h.R('.head'),y=h.R('.body'),g=h.R('.glass'),s=h.small,L=q.l-2,R=q.r+2,P=[rect(L,q.t-2,R,r.b),rect(L,t.t,s?R:t.r,t.b),rect(s?L:y.l,y.t,R,y.b),rect(L,g.t,R,q.b+2)].map(p=>clip(p,h.reg));
 return{cells:P.map((p,i)=>i===3?{p,m:'glass',l:-5}:{p,t:[.02,.14,.07][i]}),paths:{job:P.map(shut)},print(k){const a=q.l+(s?24:44),b=q.r-(s?20:44),m=Kit.span(k,'Rk 26',.4),z=Math.min((b-a)/m.w,(r.h-(s?40:70))/m.a);k.save();k.translate(a+m.l*z,r.cy+m.a*z/2);k.scale(z,z);k.fillStyle='#f00';k.fillText('Rk 26',0,0);k.restore()}}};
station('#fonts',$$('.picks button',S).map(()=>({plan})),{point(h,i){after(260,()=>h.glow('job',p=>p.job[i],.55))}})}

/* ---------- lists: the same data three ways. Names and years are real launches ---------- */
const DATA='Sputnik 1,1957;Explorer 1,1958;Vostok 1,1961;Mercury-Redstone 3,1961;Mariner 2,1962;Vostok 6,1963;Mariner 4,1964;Luna 9,1966;Surveyor 1,1966;Apollo 8,1968;Apollo 11,1969;Apollo 13,1970;Venera 7,1970;Salyut 1,1971;Mariner 9,1971;Pioneer 10,1972;Apollo 17,1972;Pioneer 11,1973;Skylab,1973;Mariner 10,1973;Viking 1,1975;Voyager 2,1977;Voyager 1,1977;STS-1,1981;Venera 13,1981;Giotto,1985;Mir,1986;Magellan,1989;Galileo,1989;Hubble Space Telescope,1990;Ulysses,1990;SOHO,1995;Mars Pathfinder,1996;Cassini–Huygens,1997;Zarya,1998;Chandra X-ray Observatory,1999;Hayabusa,2003;Spirit,2003;Opportunity,2003;Rosetta,2004;New Horizons,2006;Dawn,2007;Kepler Space Telescope,2009;Juno,2011;Curiosity,2011;Hayabusa2,2014;OSIRIS-REx,2016;Parker Solar Probe,2018;Perseverance,2020;James Webb Space Telescope,2021;Artemis I,2022;Psyche,2023;Europa Clipper,2024'.split(';').map(s=>s.split(','));

/* drum: rows on a roller. It turns under your finger and always stops on one */
function drum(v,data,start){const N=19,rows=Array.from({length:N},()=>{const e=el('div','dr','<b></b><span></span>');v.append(e);e.i=-1;return e});let pos=start,vel=0,goal=start,g=null,h,shown=null,idle=0,free=start;
 const step=()=>(h.small?50:54)/(h.q.h/2);
 const lay=()=>{const q=h.q,R=q.h/2,st=step(),o=[];for(let s=0;s<N;s++){const i=Math.round((pos-s)/N)*N+s,a=(i-pos)*st,lo=a-st/2,hi=a+st/2,y=t=>q.cy+R*Math.sin(cl(t,-1.5708,1.5708));o.push(i<0||i>=data.length||lo>1.42||hi<-1.42?{i:-1,p:GONE}:{i,a,p:clip(rect(q.l-2,y(lo),q.r+2,y(hi)),h.reg),c:Math.max(.02,Math.cos(a)),y:R+R*Math.sin(cl(a,-1.5,1.5)),l:-(1-Math.cos(a))*15,tilt:[0,-.42*Math.sin(a),0,q.cy+R*Math.sin(a)]})}return o};
 const mat=e=>e.i===Math.round(pos)?'paint':'ceramic',text=o=>{o.forEach((e,s)=>{const r=rows[s];if(e.i<0){r.style.opacity=0;return}if(r.i!==e.i){r.i=e.i;r.firstChild.textContent=data[e.i][0];r.lastChild.textContent=data[e.i][1]}r.style.opacity=Math.min(1,e.c*1.5);r.style.transform=`translateY(${e.y.toFixed(1)}px) scaleY(${e.c.toFixed(3)})`;r.classList.toggle('on',e.i===Math.round(pos))});const n=cl(Math.round(pos),0,data.length-1);v.setAttribute('aria-valuenow',n+1);v.setAttribute('aria-valuetext',data[n].join(', '))};
 const draw=()=>{const o=lay(),p={};o.forEach((e,s)=>{const c=h.by['r'+s];p['r'+s]=e.p;if(e.i<0)return;c.tilt=e.tilt;c.lvl=c.lt=e.l;c.m=mat(e);c.t=.05+.06*(e.i%2)});h.shift(bb(h.reg),p);text(o);shown=pos};
 v.setAttribute('aria-valuemin',1);v.setAttribute('aria-valuemax',data.length);keep(v);const lim=x=>cl(x,0,data.length-1);
 v.addEventListener('pointerdown',e=>{g={y:e.clientY,p:pos,t:e.timeStamp,m:0,v:0,ly:e.clientY};vel=0;v.setPointerCapture(e.pointerId)});
 v.addEventListener('pointermove',e=>{if(!g)return;const k=h.q.h/2*step(),d=e.clientY-g.y,dt=Math.max(1,e.timeStamp-g.t);g.m=Math.max(g.m,Math.abs(d));g.v=g.v*.6+(g.ly-e.clientY)/k/dt*.4;g.ly=e.clientY;g.t=e.timeStamp;let p=g.p-d/k;const m=data.length-1;if(p<0)p*=.35;if(p>m)p=m+(p-m)*.35;pos=goal=free=p});
 const up=e=>{if(!g)return;const q=g;g=null;if(q.m<5&&e.type==='pointerup'){const r=v.getBoundingClientRect(),a=Math.asin(cl((e.clientY-r.top)/r.height*2-1,-1,1));goal=lim(Math.round(pos+a/step()))}else goal=lim(Math.round(pos+(e.timeStamp-q.t<60?q.v:0)*230));free=goal;idle=0};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
 v.addEventListener('wheel',e=>{const n=lim(free+e.deltaY*(e.deltaMode?18:1)/(h.q.h/2*step()));if(n===free)return;e.preventDefault();free=goal=n;idle=130},{passive:false});
 v.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowUp:-1,PageDown:6,PageUp:-6,Home:-999,End:999}[e.key];if(k){e.preventDefault();goal=free=lim(Math.round(goal)+k)}});
 return{el:v,plan(H,q){h=H;const o=lay();return{cells:[{k:'win',p:h.reg,m:'void',l:-24},...o.map((e,s)=>({k:'r'+s,p:e.p,t:.05+.06*(Math.abs(e.i)%2),m:e.i>=0?mat(e):'ceramic',l:e.l||0,tilt:e.tilt,c:1.8})),lensR('dm',q.l,q.cy)]}},
  fit(){text(lay())},enter(){h.set('dm',{em:1})},
  tick(dt){if(!h||!h.by.r0)return;if(idle>0){idle-=dt;if(idle<=0)goal=free=lim(Math.round(goal))}if(!g){const s=Math.min(dt,40)/1000;if(still)pos=goal;else if(Math.abs(goal-pos)>.0008||Math.abs(vel)>.004)for(let i=0;i<4;i++){vel+=((goal-pos)*230-vel*27)*s/4;pos+=vel*s/4}else{pos=goal;vel=0}}if(pos!==shown){draw();h.set('dm',{em:Math.abs(pos-Math.round(pos))<.03&&!g?1:.25})}}}}

/* screen: everything on black glass, with a real grip in the frame to move it */
function scan(v,data){const rows=$('.rows',v),f=$('input',v),rail=$('.rail',v);let h,sel=22,list=[],g=null;
 const fill=()=>{const t=f.value.trim().toLowerCase();list=data.map((d,i)=>i).filter(i=>data[i].join(' ').toLowerCase().includes(t));rows.innerHTML=list.length?list.map(i=>`<div role="option" id="o${i}" data-i="${i}" aria-selected="${i===sel}"><b>${data[i][0]}</b><i></i><span>${data[i][1]}</span></div>`).join(''):'<p>Nothing matches. Try a year, like 1977.</p>';rows.scrollTop=0;h&&slide()};
 const val=()=>{const m=rows.scrollHeight-rows.clientHeight;return m>1?rows.scrollTop/m:0},track=()=>{const q=h.R(rail);return{x:q.cx,a:q.t+18,b:q.b-h.c0-6}},grip=k=>{const t=track(),y=lerp(t.a+24,t.b-24,k);return cut(t.x-12,y-24,t.x+12,y+24,{tl:7,br:7})};
 const slide=()=>{if(!h.by.grip)return;h.move('grip',grip(val()));h.glow('sg',()=>{const t=track();return[[t.x,t.a],[t.x,lerp(t.a+24,t.b-24,val())]]},.42)};
 const pick=i=>{sel=i;for(const e of rows.children)e.setAttribute&&e.setAttribute('aria-selected',+e.dataset.i===i);rows.setAttribute('aria-activedescendant','o'+i);const e=$('#o'+i);if(e){const t=e.offsetTop-rows.scrollTop;if(t<4)rows.scrollTop+=t-10;else if(t>rows.clientHeight-e.offsetHeight-8)rows.scrollTop+=t-rows.clientHeight+e.offsetHeight+12}};
 rows.onscroll=()=>h&&slide();f.oninput=fill;rows.onclick=e=>{const r=e.target.closest('div[data-i]');if(r)pick(+r.dataset.i)};rows.onkeydown=e=>{const k={ArrowDown:1,ArrowUp:-1}[e.key];if(k&&list.length){e.preventDefault();pick(list[cl(list.indexOf(sel)+k,0,list.length-1)])}};
 keep(rail);const drag=e=>{const t=track(),r=h.el.getBoundingClientRect();rows.scrollTop=cl((e.clientY-r.top-t.a-24)/(t.b-t.a-48))*(rows.scrollHeight-rows.clientHeight)};rail.addEventListener('pointerdown',e=>{g=1;rail.setPointerCapture(e.pointerId);drag(e)});rail.addEventListener('pointermove',e=>g&&drag(e));for(const k of['pointerup','pointercancel'])rail.addEventListener(k,()=>g=null);fill();
 return{el:v,plan(H,q){h=H;const s=h.R(f),r=h.R(rail),y=q.t+66,t=track();return{cells:[{p:clip(rect(q.l-2,q.t-2,q.r+2,y),h.reg),t:.03},{p:cut(s.l,s.t,s.r,s.b,{tl:10,br:10}),m:'void',l:-12},{p:clip(rect(q.l-2,y,r.l,q.b+2),h.reg),m:'glass',l:-5},{p:clip(rect(r.l,y,q.r+2,q.b+2),h.reg),t:.12},{p:rect(t.x-5,t.a,t.x+5,t.b),m:'void',l:-14},{k:'grip',p:grip(val()),m:'metal',l:1.5,t:.3,gs:.6}]}},fit(){slide()},enter(){pick(sel);slide()},leave(){h.glow('sg',null,0,undefined,true)}}}

/* drawers: only the group names show. Opening one slides the others along */
function drawers(v,groups,pre,first){const n=groups.length,hd=groups.map(g=>{const b=el('button','dh',`<b>${g.t}</b><span>${g.n||''}</span>`);v.append(b);return b}),bd=groups.map(g=>{const b=el('div','db','<div>'+g.h+'</div>');v.append(b);return b});let open=first,a=groups.map((_,i)=>+(i===first)),from=a.slice(),t=1,h;
 const hh=()=>h.small?48:n>6?47:72,lay=()=>{const q=h.q,k=hh(),free=q.h-n*k;let y=q.t;return a.map((m,i)=>{const t=y;y+=k;const b=y;y+=m*free;return{t,b,e:y,free,k}})};
 const polys=o=>{const q=h.q,p={};o.forEach((e,i)=>{p[pre+i]=clip(rect(q.l-2,e.t-(i?0:2),q.r+2,i===n-1&&e.e>=q.b-.5&&e.b>=q.b-.5?q.b+2:e.b),h.reg);p[pre+'l'+i]=clip(lensB('',q.r-(i===n-1?h.c0+34:58),e.b).p,h.reg)});return p};
 const text=o=>o.forEach((e,i)=>{hd[i].style.height=e.k+'px';hd[i].style.transform=`translateY(${e.t-h.q.t}px)`;const s=bd[i].style;s.transform=`translateY(${e.b-h.q.t}px)`;s.height=Math.max(0,e.e-e.b)+'px';bd[i].firstChild.style.height=e.free+'px';s.visibility=e.e-e.b>1?'visible':'hidden'});
 const show=i=>{if(i===open&&t===1){flash(i);return}from=a.slice();open=i;t=0;hd.forEach((b,j)=>{b.setAttribute('aria-expanded',j===i);h.set(pre+'l'+j,{em:j===i?1:0})});if(still){a=a.map((_,j)=>+(j===i));t=1;const o=lay();h.shift(bb(h.reg),polys(o));text(o)}};
 const flash=i=>{const e=lay()[i],q=h.q,x=q.r-(i===n-1?h.c0+34:58);h.send([[x,e.b],[q.l,e.b]],{tail:120});h.send([[x,e.b],[q.r,e.b]],{tail:60})};
 return{el:v,plan(H,q){if(h!==H){h=H;hd.forEach((b,i)=>{pressy(h,b,pre+i);b.setAttribute('aria-expanded',i===open);b.onclick=()=>show(i)})}const o=lay(),p=polys(o);return{cells:[{k:'win',p:h.reg,m:'void',l:-13},...groups.map((_,i)=>({k:pre+i,p:p[pre+i],t:.03+.07*(i%2)})),...groups.map((_,i)=>({k:pre+'l'+i,p:p[pre+'l'+i],m:'lens',c:1.2,gs:.6}))]}},
  fit(){text(lay())},enter(){h.set(pre+'l'+open,{em:1});flash(open)},tick(dt){if(t>=1)return;t=Math.min(1,t+dt/300);const k=ease(t);a=a.map((_,j)=>lerp(from[j],+(j===open),k));const o=lay();h.shift(bb(h.reg),polys(o));text(o);if(t===1)flash(open)}}}
{const D={};DATA.forEach(d=>(D[d[1].slice(0,3)+'0s']||=[]).push(d));const G=Object.entries(D).map(([t,l])=>({t,n:l.length,h:`<ul class="scr">${l.map(d=>`<li><b>${d[0]}</b><span>${d[1]}</span></li>`).join('')}</ul>`}));
station('#lists',[drum($('.drum'),DATA,22),scan($('.scan'),DATA),drawers($('.draw'),G,'g',2)])}

/* ---------- forms ---------- */
/* wired: a line runs down past every answer. When it is unbroken it reaches the button, and the button gets its power */
function wired(v){const fr=$$('.fr',v),name=$('#f0'),mail=$('#f1'),msg=$('#f3'),seg=$$('.seg button',v),sw=$('.sw button',v),go=$('.go',v),em=$$('em',v),hint=$('span',go);let h,about=-1,on=0,k=0,live=false,sent=false;
 const ok=()=>[name.value.trim()?1:0,/^\S+@\S+\.\S+$/.test(mail.value.trim())?1:0,about>=0?1:0,msg.value.trim()?1:0,1],WHY=['Needs a name','Needs a full address','Pick one','Needs a few words'];
 const geo=()=>{const q=h.q,R=fr.map(r=>h.R(r)),b=h.R(go),x=h.small?q.l+22:q.l+R[0].w*.34;return{R,b,x,y:R.map(r=>h.small?Math.max(r.t+22,q.t+h.c0+10):r.cy)}};
 const knob=()=>{const s=h.R(sw),x=lerp(s.l+16,s.r-16,k);return cut(x-15,s.cy-17,x+15,s.cy+17,{tl:7,br:7})};
 const wire=(quiet)=>{const o=ok(),all=o.every(Boolean);o.forEach((a,i)=>{h.glow('fw'+i,()=>{const g=geo();return[[g.x,Math.max(g.R[i].t,h.q.t+1)],[g.x,g.R[i].b]]},a?.5:0);h.set('fl'+i,{em:a?1:0,col:null});if(a&&em[i]&&i<4)em[i].textContent=''});
  if(all!==live){live=all;const f=()=>{if(!live)return;h.remake('go','paint');go.classList.add('live');h.set('fg',{em:1})};if(all){const g=geo();quiet?f():h.send([[g.x,h.q.t],[g.x,g.b.t]],{speed:3.2,done:f})}else{h.remake('go','ceramic');go.classList.remove('live');h.set('fg',{em:0})}}hint.textContent=sent?'Press to start again':live?'Ready':'Fill in the line first'};
 for(const e of[name,mail,msg])e.oninput=()=>{sent=false;$('strong',go).textContent='Send';wire()};
 const pick=i=>{about=i;seg.forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===(i<0?0:i)?0:-1;h.remake('sg'+j,j===i?'dark':'ceramic')});wire()};
 seg.forEach((b,i)=>{b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const n=(i+d+3)%3;pick(n);seg[n].focus()}}});
 sw.onclick=()=>{on^=1;sw.setAttribute('aria-checked',!!on)};
 v.onsubmit=e=>{e.preventDefault();const g=geo(),o=ok(),bad=o.indexOf(0),t=$('strong',go);if(sent){sent=false;t.textContent='Send';for(const e of[name,mail,msg])e.value='';pick(-1);return}
  if(bad<0){sent=true;t.textContent='Sent';wire();const b=g.b,P=[[h.q.l,b.t],[h.q.l,h.q.b]];h.send([[g.x,b.t],...P],{tail:120});h.send([[g.x,b.t],[h.q.r,b.t]],{tail:160,speed:3.4});return}
  /* the light sets off, and stops where the line is broken */
  h.send([[g.x,h.q.t],[g.x,g.y[bad]]],{col:AM(),speed:3,done(){em[bad].textContent=WHY[bad];h.set('fl'+bad,{em:1,col:AM()});const f=[name,mail,seg[0],msg][bad];f.focus({preventScroll:true})}})};
 return{el:v,plan(H,q){const first=h!==H;h=H;const g=geo(),c=[],s=h.small;if(first){pressy(h,go,'go');seg.forEach((b,i)=>pressy(h,b,'sg'+i))}const o=ok(),wires=[];
   g.R.forEach((r,i)=>{const t=i?r.t:q.t-2,T=.03+.05*(i%2);c.push({p:clip(rect(q.l-2,t,g.x,r.b),h.reg),t:s?.2:T+.08},{p:clip(rect(g.x,t,q.r+2,r.b),h.reg),t:T},{...lensR('fl'+i,g.x,g.y[i])});wires.push([[g.x,Math.max(t,q.t)],[g.x,r.b]])});
   for(const e of[name,mail,msg]){const f=h.R(e);c.push({p:cut(f.l,f.t,f.r,f.b,{tl:10,br:10}),m:'void',l:-12})}
   const A=seg.map(b=>h.R(b));A.forEach((b,i)=>c.push({k:'sg'+i,p:s?rect(b.l,b.t,b.r,b.b):clip(rect(i?b.l:g.x,g.R[2].t,i<2?b.r:q.r+2,g.R[2].b),h.reg),m:i===about?'dark':'ceramic',t:.05+.05*(i%2)}));
   const w=h.R(sw);c.push({p:cut(w.l,w.cy-10,w.r,w.cy+10,{tl:6,br:6}),m:'void',l:-14},{k:'sw',p:knob(),m:'metal',l:1.5,t:.3,gs:.6},{k:'go',p:clip(rect(q.l-2,g.b.t,q.r+2,q.b+2),h.reg),m:live?'paint':'ceramic',t:.1},lensT('fg',g.x+(s?14:0),g.b.t));
   return{cells:c,wires}},fit(){const q=h.q;v.style.setProperty('--x','0');h.set('fg',{em:live?1:0});knobGlow()},enter(){wire(true);const g=geo();ok().forEach((a,i)=>{if(!a)h.set('fl'+i,{em:0})})},leave(){for(let i=0;i<5;i++)h.glow('fw'+i,null,0,undefined,true);h.glow('swg',null,0,undefined,true)},
  tick(dt){if(k===on||!h||!h.by.sw)return;k=still?on:on?Math.min(1,k+dt/120):Math.max(0,k-dt/120);h.move('sw',knob());knobGlow()}};
 function knobGlow(){h.glow('swg',()=>{const s=h.R(sw);return[[s.l+3,s.cy],[s.l+16+k*(s.w-32),s.cy]]},on?.6:0)}}

/* terminal: one question at a time, with your answers left above */
function term(v){const log=$('.log',v),ask=$('.ask',v),lb=$('label',ask),inp=$('input',ask),mir=$('.mir',ask),[back,enter]=$$('.keys button',v);let h,i=0,ans=[],typing=null;
 const Q=[{q:'Who is this?',n:'Name'},{q:'Where should the reply go?',n:'Email',ok:t=>/^\S+@\S+\.\S+$/.test(t),no:'That does not look like a full address.'},{q:'What is it about? 1 Work, 2 Games, 3 Other',n:'About',ok:t=>/^(1|2|3|work|games?|other)$/i.test(t),no:'Type 1, 2 or 3.',fix:t=>({1:'Work',2:'Games',3:'Other',w:'Work',g:'Games',o:'Other'})[t[0].toLowerCase()]},{q:'What would you like to say?',n:'Message'}];
 const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),caret=()=>{const t=inp.value,p=inp.selectionStart??t.length;mir.innerHTML=esc(t.slice(0,p))+'<u>'+(esc(t[p]||'')||' ')+'</u>'+esc(t.slice(p+1))};
 const type=t=>{if(typing)drop(typing);if(still||!h){lb.textContent=t;return}let n=0;const f=()=>{n+=2;lb.textContent=t.slice(0,n);typing=n<t.length?after(14,f):null};f()};
 const draw=()=>{const end=i>=Q.length;for(const b of $$('.bad',v))b.remove();log.innerHTML=end?ans.map((a,j)=>`<div class="ld"><span>${Q[j].n}</span><i></i><b>${esc(a)}</b></div>`).join('')+'<p style="margin-top:14px">Done. This was a demo, so nothing was sent.</p>':ans.slice(0,i).map((a,j)=>`<p>${Q[j].q}</p><p class="a">${esc(a)}</p>`).join('');ask.style.display=end?'none':'';back.disabled=!i;enter.textContent=end?'Start again':'Enter';if(!end){type(Q[i].q);inp.value=ans[i]||'';caret()}log.scrollTop=1e6};
 const next=()=>{const e=h.R(enter),q=h.q;h.send([[e.l,e.t],[q.l,e.t],[q.l,q.t+h.c0]],{speed:3.4});if(i>=Q.length){i=0;ans=[];draw();return}const t=inp.value.trim(),c=Q[i];for(const b of $$('.bad',v))b.remove();if(!t||(c.ok&&!c.ok(t))){const b=el('p','bad',t?c.no:'Type something first.');b.setAttribute('role','alert');ask.append(b);log.scrollTop=1e6;return}ans[i]=c.fix?c.fix(t):t;i++;draw()};
 ask.onsubmit=e=>{e.preventDefault();h.set('ke',{lvl:-4.5});after(110,()=>h.set('ke',{lvl:0}));next()};for(const k of['input','keyup','click','select','focus'])inp.addEventListener(k,caret);
 enter.onclick=()=>{next();if(i<Q.length)inp.focus({preventScroll:true})};back.onclick=()=>{i=i>=Q.length?Q.length-1:Math.max(0,i-1);draw();inp.focus({preventScroll:true})};draw();
 return{el:v,plan(H,q){if(h!==H){h=H;pressy(h,back,'kb');pressy(h,enter,'ke')}const e=h.R(enter);return{cells:[{p:clip(rect(q.l-2,q.t-2,q.r+2,e.t),h.reg),m:'glass',l:-5},{k:'kb',p:clip(rect(q.l-2,e.t,e.l,q.b+2),h.reg),t:.12},{k:'ke',p:clip(rect(e.l,e.t,q.r+2,q.b+2),h.reg),m:'paint',t:.1}]}},enter(){draw()}}}
station('#forms',[wired($('.wired')),term($('.term'))]);

/* ---------- text ---------- */
/* printed: one calm plate to read from, with notes and a key line on plates of their own */
const print=v=>({el:v,plan(h,q){const s=h.small,m=h.R('.print .main'),n=h.RR('.print .side>div'),p=h.R('.pull'),x=s?q.r+2:m.r;return{cells:[{p:clip(rect(q.l-2,q.t-2,x,m.b),h.reg),t:.02},...n.map((r,i)=>({p:clip(rect(s?q.l-2:x,i||s?r.t:q.t-2,q.r+2,r.b),h.reg),t:.12+.07*i})),{p:clip(rect(q.l-2,p.t,q.r+2,q.b+2),h.reg),m:'paint',t:.1}]}}});
/* pages: a few big words at a time, with a light for every page */
function pages(v){const pg=$('.pg',v),[back,next]=$$('.keys button',v),P=['Voyager 1 left Earth in 1977 to visit two planets.','It reached Jupiter in 1979 and Saturn in 1980. Then it kept going.','In 1990 it turned around for one last look. Earth was smaller than a single pixel.','In 2012 it became the first thing people have made to reach the space between the stars.'];let h,i=0,rev=1;
 const put=()=>{pg.innerHTML=`<p>${P[i]}</p>`;back.disabled=!i;next.textContent=i===P.length-1?'Start over':'Next';P.forEach((_,j)=>h&&h.set('pg'+j,{em:j===i?1:0}));rev=still?1:0;clipIt()},clipIt=()=>{pg.firstChild.style.clipPath=rev>=1?'none':`inset(0 0 ${(1-rev)*100}% 0)`};
 back.onclick=()=>{if(i){i--;put()}};next.onclick=()=>{i=(i+1)%P.length;put();const y=h.R(next).t,q=h.q;h.send([[h.R(next).l,y],[q.r,y]],{speed:3})};
 return{el:v,plan(H,q){const f=h!==H;h=H;if(f){pressy(h,back,'pb');pressy(h,next,'pn')}const e=h.R(next),w=h.small?40:52,x0=q.r-(h.small?34:46)-(P.length-1)*w;return{cells:[{p:clip(rect(q.l-2,q.t-2,q.r+2,e.t),h.reg),m:'glass',l:-5},{k:'pb',p:clip(rect(q.l-2,e.t,e.l,q.b+2),h.reg),t:.12},{k:'pn',p:clip(rect(e.l,e.t,q.r+2,q.b+2),h.reg),m:'paint',t:.1},...P.map((_,j)=>lensB('pg'+j,x0+j*w,e.t))]}},enter(){put()},tick(dt){if(rev<1&&pg.firstChild){rev=Math.min(1,rev+dt/260);clipIt()}}}}
const FOLD=[['Where it started','Voyager 1 left Earth on September 5, 1977. Its twin, Voyager 2, had launched two weeks earlier on a slower path.'],['What it saw','It passed Jupiter in March 1979 and Saturn in November 1980. With its main job done, engineers kept the power on and let it coast.'],['The photo','On February 14, 1990 it turned its camera around for one last look at home. From about 3.7 billion miles away, Earth was smaller than a single pixel.'],['Where it is now','In August 2012 it became the first thing people have made to reach the space between the stars. It carries a gold-plated record with greetings in 55 languages.']];
station('#text',[print($('.print')),pages($('.pages')),drawers($('.fold'),FOLD.map(([t,b])=>({t,h:`<p>${b}</p>`})),'e',1)]);

/* ---------- pop-ups ---------- */
{const S=$('#popups'),bs=$$('.picks button',S),show=$('.show',S),menu=$('.menu',S),mi=$$('button',menu),qu=$('.quest',S),[no,yes]=$$('button',qu),note=$('.note',S),undo=$('button',note),ds=new Dots.Swarm($('.dots',S),{n:1500,start:'ship',host:show,turn:false});
ds.face('ship');let mk=[0,0,0,0],mt=0,wait=0,qk=0,qt=0,nk=0,nt=0,nw=0,then=null,gone=false,timer=null;keep(show);
const geo=h=>{const q=h.q,s=h.small;return{iw:s?q.w*.56:Math.min(290,q.w*.42),ih:s?52:62,y0:q.t+h.c0,nw:s?q.w-h.c0-34:Math.min(400,q.w*.6),nh:s?54:60,bh:s?72:84,sh:s?18:22,qh:q.h+12}};
const pol=h=>{const q=h.q,g=geo(h),o={},dy=(ease(qk)-1)*g.qh,R=(a,b,c,d)=>clip(rect(a,b+dy,c,d+dy),h.reg),y1=q.b-g.sh-g.bh,y2=q.b-g.sh,up=ease(nk)*g.nh,x1=q.r-h.c0-6,x0=x1-g.nw;
 mk.forEach((k,i)=>o['m'+i]=k<=.01?GONE:clip(rect(q.l-2,g.y0+i*g.ih,q.l+g.iw*ease(k),g.y0+(i+1)*g.ih),h.reg));
 if(qk<=0)o.qa=o.q0=o.q1=o.qs=GONE;else{o.qa=R(q.l-2,q.t-14,q.r+2,y1);o.q0=R(q.l-2,y1,q.cx,y2);o.q1=R(q.cx,y1,q.r+2,y2);o.qs=R(q.l-2,y2,q.r+2,q.b+2)}
 o.nt=nk<=0?GONE:clip(rect(x0,q.b-up,x1,q.b+2),h.reg);o.nl=nk<=0?GONE:clip(lensB('',x1-128,q.b+g.nh-up).p,h.reg);return{o,dy,x0,x1,up,g}};
const h=Hull.make(S,h=>{const{W,H,sx,small}=h,w=h.q=h.R(show),k=picks(h),c=h.c0=small?28:44,x0=small?sx:k.x,y0=small?k.by:0,b=bay(w,c,x0,y0,W+B,H,{skip:1});h.reg=b.p;const{o,dy}=pol(h),cells=[...frame(h),{p:rect(sx,0,small?W+B:k.x,k.t),t:0},...k.cells];if(!small&&k.b<H-1)cells.push({p:rect(sx,k.b,k.x,H),t:.16});
 cells.push(...b.cells,{k:'win',p:b.p,m:'void',l:-24},...mk.map((_,i)=>({k:'m'+i,p:o['m'+i],t:.04+.06*(i%2)})),{k:'nt',p:o.nt,t:.06},{k:'nl',p:o.nl,m:'lens',c:1.2,gs:.6},{k:'qa',p:o.qa,t:.04},{k:'q0',p:o.q0,t:.12},{k:'q1',p:o.q1,m:'paint',t:.1},{k:'qs',p:o.qs,m:'stripes',off:-dy});
 return{cells,wires:[spine(h),...b.wires,small?[[sx,k.by],[W+B,k.by]]:[[k.x,0],[k.x,H]]],paths:{go:i=>small?[k.at[i],[b.k1-k.by,k.by],b.top]:[k.at[i],[k.x,b.k1-k.x],b.left],both:both(b.p,small?1:0),src:small?[[sx,0],[sx,k.by],[b.k1-k.by,k.by],b.top]:[[sx,0],[sx,k.t],[k.x,k.t],[k.x,b.k1-k.x],b.left]}}});
const put=()=>{const{o,dy,x0,x1,up,g}=pol(h),q=h.q;if(h.by.qs)h.by.qs.off=-dy;h.shift(bb(h.reg),o);mi.forEach((b,i)=>b.style.transform=`translate(${(ease(mk[i])-1)*g.iw}px,${i*g.ih}px)`);qu.style.transform=`translateY(${dy}px)`;note.style.transform=`translate(${x0-q.l}px,${q.h-up}px)`;
 /* dots only show where nothing covers them */
 const e=mk.map(k=>q.l+g.iw*ease(k)),P=[[q.l+h.c0,q.t],[q.r,q.t],[q.r,q.b-h.c0],[q.r-h.c0,q.b],[x1,q.b],[x1,q.b-up],[x0,q.b-up],[x0,q.b],[q.l,q.b],[q.l,g.y0+4*g.ih]];for(let i=3;i>=0;i--)P.push([e[i],g.y0+(i+1)*g.ih],[e[i],g.y0+i*g.ih]);P.push([q.l,g.y0]);
 const top=qk>0?q.b+dy:q.t-9;ds.cv.style.clipPath=qk>=1?css(GONE,q):css(clip(P,rect(q.l-9,Math.min(q.b,top),q.r+9,q.b+9)),q);menu.inert=!mt||qt>0;qu.inert=!(qk>.98&&qt);note.inert=!nt;menu.style.visibility=mk.some(k=>k>0)?'':'hidden';qu.style.visibility=qk>0?'':'hidden';note.style.visibility=nk>0?'':'hidden'};
const stage=()=>{const q=h.q,g=geo(h);return{x:mt?(g.iw+q.w)/2:q.w/2,y:q.h/2-(nt&&h.small?18:0),s:Math.min((q.w-(mt?g.iw:0))/3.1,q.h/2.6)}};ds.stage=()=>stage();
h.onlayout=()=>{const g=geo(h),q=h.q;show.style.clipPath=css(h.reg,q);menu.style.cssText=`top:${h.c0}px;width:${g.iw}px;height:${4*g.ih}px`;mi.forEach(b=>{b.style.width=g.iw+'px';b.style.height=g.ih+'px'});note.style.width=g.nw+'px';note.style.height=g.nh+'px';ds.W=0;ds.fit();ds.st=stage();put()};
const menuTo=v=>{mt=v;ds.st=stage();if(still)mk=mk.map(()=>v),put()},quTo=v=>{qt=v;if(still)qk=v,put()},noteTo=(t,back)=>{if(timer)drop(timer);$('span',note).textContent=t;undo.hidden=!back;nt=1;h.set('nl',{em:1});if(still)nk=1,put();timer=after(still?1:back?5200:2600,()=>{if(still)return;nt=0;h.set('nl',{em:0});if(!mt&&!qt)choose(h,bs,-1)})};
const ring=()=>h.paths.both.forEach(p=>h.send(p,{tail:90}));
const ACT=[()=>{menuTo(0);noteTo('Name changed')},()=>{menuTo(0);noteTo('Copied')},()=>{menuTo(0);noteTo('Link ready to share')},()=>{menuTo(0);choose(h,bs,1);quTo(1)}];
let used=false;function go(i,src){if(src&&used)return;used=true;choose(h,bs,i);h.send(src||h.paths.go(i),{done(){ring();if(i===0){if(qt)quTo(0);menuTo(mt?0:1);if(!mt)choose(h,bs,-1)}if(i===1){menuTo(0);quTo(1)}if(i===2){menuTo(0);if(qt)quTo(0);ds.kick(ds.st.x,ds.st.y,1.4);noteTo('Saved')}}})}
bs.forEach((b,i)=>{pressy(h,b,'b'+i);b.onclick=()=>go(i)});mi.forEach((b,i)=>{pressy(h,b,'m'+i);b.onclick=()=>{const g=geo(h),y=g.y0+(i+1)*g.ih;h.send([[h.q.l+g.iw,y],[h.q.l,y]],{speed:3,done(){ACT[i]()}})}});pressy(h,no,'q0');pressy(h,yes,'q1');
no.onclick=()=>{quTo(0);choose(h,bs,-1)};yes.onclick=()=>{quTo(0);after(180,()=>{if(!gone){gone=true;ds.to('heap',{mess:14})}choose(h,bs,2);noteTo('Ship deleted',true)})};undo.onclick=()=>{gone=false;ds.become('ship');noteTo('Ship is back')};
S.addEventListener('keydown',e=>{if(e.key==='Escape'){if(qt)no.click();else if(mt){menuTo(0);choose(h,bs,-1)}}});
loops.push(dt=>{if(!h.W||still)return;let ch=false;for(let i=0;i<4;i++){const lead=mt?(i?mk[i-1]>.28:true):true;if(mk[i]!==mt&&lead){mk[i]=mt?Math.min(1,mk[i]+dt/190):Math.max(0,mk[i]-dt/170);ch=true}}
 if(qk!==qt){qk=qt?Math.min(1,qk+dt/250):Math.max(0,qk-dt/300);ch=true;if(qk===1){ring();if(document.activeElement&&S.contains(document.activeElement))no.focus({preventScroll:true})}}if(nk!==nt){nk=nt?Math.min(1,nk+dt/200):Math.max(0,nk-dt/240);ch=true}if(ch)put()});
Kit.add(S,h,()=>go(0,h.paths.src))}
}
