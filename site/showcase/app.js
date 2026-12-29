{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),still=Hull.still,B=24;
const timers=Kit.timers=[],after=(ms,f)=>{const t={ms:still?0:ms,f};timers.push(t);return t},drop=t=>{const i=timers.indexOf(t);if(i>=0)timers.splice(i,1)},loops=[];

/* ---------- geometry: rectangles, 45 degree corners, openings ---------- */
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const cut=(l,t,r,b,{tl=0,tr=0,br=0,bl=0}={})=>[...(tl?[[l,t+tl],[l+tl,t]]:[[l,t]]),...(tr?[[r-tr,t],[r,t+tr]]:[[r,t]]),...(br?[[r,b-br],[r-br,b]]:[[r,b]]),...(bl?[[l+bl,b],[l,b-bl]]:[[l,b]])];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),plen=p=>p.slice(1).reduce((s,q,i)=>s+dist(q,p[i]),0),shut=p=>[...p,p[0]];
const part=(p,l)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const d=dist(p[i],p[i-1]);if(l<=d){const k=d?l/d:0;o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]);return o}o.push(p[i]);l-=d}return o};
/* both ways round an outline from one corner, meeting on the far side */
const both=(p,i)=>{const q=[...p.slice(i),...p.slice(0,i)],a=shut(q),b=a.slice().reverse(),h=plen(a)/2;return[part(a,h),part(b,h)]};
/* an opening with two cut corners. The cuts carry on across the hull as gaps, so the opening belongs to it */
function bay(w,c,x0,y0,x1,y1,o={}){const{l,t,r,b}=w,p=cut(l,t,r,b,{tl:c,br:c}),k1=l+t+c,k2=r+b-c;
 return{k1,k2,p,left:[l,t+c],top:[l+c,t],end:[r-c,b],
  cells:[{p:[[k1-y0,y0],[x1,y0],[x1,k2-x1],[k2-y1,y1],[x0,y1],[x0,k1-x0]],t:o.t??.06},{p:[[x0,y0],[k1-y0,y0],[x0,k1-x0]],t:(o.t??.06)+.2},{p:[[x1,k2-x1],[x1,y1],[k2-y1,y1]],t:(o.t??.06)+.22},...(o.skip?[]:[{k:'win',p,m:'void',l:-24}])],
  wires:[[[x0,k1-x0],[l,t+c]],[[l+c,t],[k1-y0,y0]],[[r-c,b],[k2-y1,y1]],shut(p)]}}
const frame=(h,t=.42)=>[{p:rect(-B,0,h.W+B,h.H),t:.12},{p:rect(-B,0,h.sx,h.H),t}];
/* a contact: where light leaves a control. It always touches a gap */
const lensR=(k,x,y)=>({k,p:cut(x-12,y-14,x,y+14,{tl:7,bl:7}),m:'lens',c:1.2,gs:.6}),lensB=(k,x,y)=>({k,p:cut(x-15,y-12,x+15,y,{tl:7,tr:7}),m:'lens',c:1.2,gs:.6}),lensT=(k,x,y)=>({k,p:cut(x-15,y,x+15,y+12,{bl:7,br:7}),m:'lens',c:1.2,gs:.6});
const spine=h=>[[h.sx,0],[h.sx,h.H]];
/* a set of controls: stacked beside a gap on wide screens, in a row above one on small screens */
function picks(h,sel='.picks button'){const r=h.RR(sel),s=h.small,x1=s?h.W+B:r[0].r,by=r[0].b,cells=[],at=[];
 r.forEach((q,i)=>{const p=s?rect(i?q.l:h.sx,q.t,i<r.length-1?q.r:x1,q.b):rect(h.sx,q.t,q.r,q.b);cells.push({k:'b'+i,p,t:.05+.05*(i%2)});const c=s?[q.l+Math.min(q.w/2,34),by]:[q.r,q.cy];at.push(c);cells.push(s?lensB('l'+i,...c):lensR('l'+i,...c))});
 return{cells,at,x:r[0].r,by,t:r[0].t,b:r[r.length-1].b}}
/* pressing: the plate sinks under your finger and springs back */
function pressy(h,b,k){const dn=()=>h.set(k,{lvl:-4.5}),up=()=>h.set(k,{lvl:0});b.addEventListener('pointerdown',dn);for(const e of['pointerup','pointerleave','pointercancel'])b.addEventListener(e,up);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')dn()});b.addEventListener('keyup',up);b.addEventListener('blur',up)}
const choose=(h,list,i)=>list.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);h.set('l'+j,{em:j===i?1:0})});
/* sliders are a slot cut in the plate with a metal grip in it */
const slot=q=>rect(q.l,q.cy-5,q.r,q.cy+5),knob=(q,v)=>{const x=q.l+12+v*(q.w-24);return cut(x-12,q.cy-17,x+12,q.cy+17,{tl:7,br:7})};
const val=e=>(e.value-e.min)/(e.max-e.min);
/* touch: a part you can work with keeps the finger, so the page does not scroll away under it */
const keep=el=>{el.classList.add('grab');el.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})};
for(const e of $$('.sl input')){keep(e);const go=v=>{const r=e.getBoundingClientRect(),s=+e.step||1,q=+e.min+cl((v.clientX-r.left-12)/(r.width-24))*(e.max-e.min);e.value=Math.round(q/s)*s;e.dispatchEvent(new Event('input',{bubbles:true}))};let on=false;
 e.addEventListener('pointerdown',v=>{v.preventDefault();on=true;e.setPointerCapture(v.pointerId);e.focus({preventScroll:true});go(v)});e.addEventListener('pointermove',v=>{if(on)go(v)});for(const k of['pointerup','pointercancel'])e.addEventListener(k,()=>{if(on){on=false;e.dispatchEvent(new Event('change'))}})}
for(const e of $$('.win,.wheel'))keep(e);
function sliders(h,sel){return h.RR(sel).flatMap(q=>[{p:slot(q),m:'void',l:-14},{k:'k'+q.e.id,p:knob(q,val(q.e)),m:'metal',l:1.5,t:.3,gs:.6}])}
function slide(h,e){const q=h.R(e),v=val(e);h.move('k'+e.id,knob(q,v));h.glow('s'+e.id,()=>{const q=h.R(e);return[[q.l+2,q.cy],[q.l+12+val(e)*(q.w-24),q.cy]]},.42)}
/* light reaches an opening: it splits, runs both ways round the edge, and the dots start where it came in */
function ignite(h,k,f,pts){const[a,b]=pts;h.send(a,{tail:90});h.send(b,{tail:90});h.glow('win',p=>p.loop,.5);after(520,()=>h.glow('win',null,0));f&&f()}

/* ---------- start ---------- */
const S1=$('#start'),b1=$$('.picks button',S1),d1=new Dots.Swarm($('.dots',S1),{n:2300,start:'heap',turn:true});
const h1=Hull.make(S1,h=>{const{W,H,sx,small}=h,w=h.R('.win'),y=h.R('.mark').t,k=picks(h),c=small?34:60,x0=small?sx:k.x,y0=small?k.by:0,o=bay(w,c,x0,y0,W+B,y),s=H-y,u=small?W*.42:k.x,v=o.k2-y;
 const cells=[...frame(h),{p:rect(sx,0,small?W+B:k.x,k.t),t:0},...k.cells];if(!small&&k.b<y-1)cells.push({p:rect(sx,k.b,k.x,y),t:.16});
 cells.push(...o.cells,{p:[[sx,y],[u,y],[u-s,H],[sx,H]],t:.2},{p:[[u,y],[v,y],[v-s,H],[u-s,H]],t:.1},{p:[[v,y],[W+B,y],[W+B,H],[v-s,H]],t:.24});
 const go=small?p=>[p,[o.k1-k.by,k.by],o.top]:p=>[p,[k.x,o.k1-k.x],o.left],ent=small?o.top:o.left;
 return{cells,wires:[spine(h),...o.wires,small?[[sx,k.by],[W+B,k.by]]:[[k.x,0],[k.x,y]],[[sx,y],[W+B,y]]],paths:{go,at:k.at,ent,loop:shut(o.p),both:both(o.p,small?1:0),src:small?[[sx,k.by],[o.k1-k.by,k.by],o.top]:[[k.x,0],[k.x,o.k1-k.x],o.left]},
  print(g){const a=sx+(small?9:20),z=W-(small?9:20);const m=Kit.span(g,'RATKEY'),q=(z-a)/m.w,ch=m.a*q;g.save();g.translate(a+m.l*q,y+(s+ch)/2);g.scale(q,q);g.fillStyle='#f00';g.fillText('RATKEY',0,0);g.restore();g.strokeStyle='#0f0';g.lineWidth=1.5;for(const[X,Y]of small?[]:[[W-26,26],[k.x+26,y-26]]){g.beginPath();g.moveTo(X-7,Y);g.lineTo(X+7,Y);g.moveTo(X,Y-7);g.lineTo(X,Y+7);g.stroke()}}}});
const lead=(h,sw)=>{const p=h.paths.ent,r=h.R(sw.cv);return[p[0]-r.l,p[1]-r.t]};
function show1(i,src){choose(h1,b1,i);const p=h1.paths;h1.send(src||p.go(p.at[i]),{done(){ignite(h1,'win',()=>d1.become(b1[i].dataset.s,{from:lead(h1,d1)}),p.both)}})}
b1.forEach((b,i)=>{pressy(h1,b,'b'+i);b.onclick=()=>show1(i)});

/* ---------- panels ---------- */
const S2=$('#panels'),bd=$('.board',S2),d2=new Dots.Swarm($('.dots',S2),{n:460,start:'ball',host:bd,sway:false,turn:false});let net=null;
function board(X,Y,w,h){const V=(x,y)=>[X+x,Y+y],a=w*.33,b=w*.69,p=h*.29,q=h*.6,d=Math.min(w,h)*.12,k=Math.min(a*.8,(h-q)*.5),m=Math.min((w-b)*.7,p*.5),s=h*.83;
 const T0=V(0,0),T1=V(a+d,0),T2=V(w,0),A=V(a,d),L1=V(0,p),C=V(a,p),D=V(b,p),Dk=V(b+m,p-m),R1=V(w,p-m),F=V(a,q),Fk=V(a-k,q+k),L2=V(0,q+k),I=V(b,q-d),J=V(b+d,q),R2=V(w,q),K=V(b-d,q),B0=V(0,h),M=V(a,s),B1=V(a,h),N=V(b+d,s),B2=V(b+d,h),B3=V(w,h);
 return{L1,open:[C,D,I,K,F],f:[[T0,T1,A,C,L1],[T1,T2,R1,Dk,D,C,A],[L1,C,F,Fk,L2],[D,Dk,R1,R2,J,I],[L2,Fk,F,M,B1,B0],[F,K,I,J,N,M],[M,N,B2,B1],[J,R2,B3,B2,N]]}}
const plates=Array.from({length:8},(_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Plate '+(i+1));bd.append(b);return b});
const h2=Hull.make(S2,h=>{const{W,H,sx,small}=h,b=h.R('.board'),t=h.R('.tune'),q=h.RR('.pair button'),x=small?sx:b.l,g=small?board(sx,b.t,W+B-sx,b.h):board(x,0,W+B-x,H),r=small?W+B:x,cells=[...frame(h)];
 cells.push({p:rect(sx,0,r,small?b.t:t.t),t:0},{p:rect(sx,small?b.b:t.t,r,q[0].t),t:.14},{k:'b0',p:rect(sx,q[0].t,q[0].r,H),t:.04},{k:'b1',p:rect(q[0].r,q[0].t,r,H),t:.12});
 const tn=[.02,.1,.2,.26,.12,.05,.3,.16];g.f.forEach((p,i)=>cells.push({k:'p'+i,p,t:tn[i],m:i===6?'paint':'ceramic'}));cells.push({k:'win',p:g.open,m:'void',l:-24},...sliders(h,'.sl input'));
 const seen={},E=[],id=p=>p[0].toFixed(1)+','+p[1].toFixed(1);[...g.f,g.open].forEach(p=>p.forEach((a,i)=>{const c=p[(i+1)%p.length],k=[id(a),id(c)].sort().join('|');if(!seen[k]){seen[k]=1;E.push([a,c])}}));net={E,g,id};
 const fy=small?b.t:t.t,on=small?[sx,g.L1[1]]:[x,g.L1[1]];
 return{cells,wires:[spine(h),[[sx,fy],[r,fy]],...E],paths:{src:small?[[sx,0],[sx,on[1]]]:[[sx,0],[sx,fy],[x,fy],on],loop:shut(g.open)}}});
const hit2=document.createElement('i');hit2.className='hit';bd.append(hit2);keep(hit2);
h2.onlayout=()=>{const b=h2.R('.board'),z=Hull.bounds(net.g.open);hit2.style.cssText=`left:${z[0]-b.l}px;top:${z[1]-b.t}px;width:${z[2]-z[0]}px;height:${z[3]-z[1]}px;clip-path:${Kit.css(net.g.open,{l:z[0],t:z[1]})}`;net.g.f.forEach((p,i)=>{const q=Hull.bounds(p),s=plates[i].style;s.left=q[0]-b.l+'px';s.top=q[1]-b.t+'px';s.width=q[2]-q[0]+'px';s.height=q[3]-q[1]+'px';s.clipPath=`polygon(${p.map(v=>v[0]-q[0]+'px '+(v[1]-q[1])+'px')})`});const o=Hull.bounds(net.g.open);d2.stage=()=>({x:(o[0]+o[2])/2-b.l,y:(o[1]+o[3])/2-b.t,s:d2.fitS?1/d2.fitS*.86:Math.min((o[2]-o[0])/2.5,(o[3]-o[1])/2.5)});d2.W=0;d2.fit();for(const e of $$('input',S2))slide(h2,e)};
/* light spreads through the gaps from whatever was pressed */
function ripple(src){const{E,id}=net,D={};src.forEach(p=>D[id(p)]=0);for(let k=0;k<12;k++)for(const[a,b]of E){const l=dist(a,b),i=id(a),j=id(b);if((D[i]??1e9)+l<(D[j]??1e9))D[j]=D[i]+l;if((D[j]??1e9)+l<(D[i]??1e9))D[i]=D[j]+l}
 for(const[a,b]of E){const i=D[id(a)],j=D[id(b)],n=Math.min(i,j);if(n>1100)continue;h2.send(i<=j?[a,b]:[b,a],{wait:n/2.6,power:1.1*Math.exp(-n/420),tail:120,speed:2.6})}}
plates.forEach((b,i)=>{pressy(h2,b,'p'+i);b.addEventListener('pointerdown',()=>ripple(net.g.f[i]));b.addEventListener('click',e=>{if(!e.detail)ripple(net.g.f[i]);const q=h2.R('.board'),c=Hull.bounds(net.g.f[i]);d2.kick((c[0]+c[2])/2-q.l,(c[1]+c[3])/2-q.t,1.5)})});
const base={gap:2,depth:20,angle:-30},sl={gap:$('#gap'),depth:$('#depth'),angle:$('#angle')},say={gap:v=>v+' px',depth:v=>v+' px',angle:v=>v<-10?'the left':v>10?'the right':'above'};
function tune(k,v){sl[k].value=v;sl[k].previousElementSibling.lastElementChild.textContent=say[k](+v);Hull.params({[k]:+v});if(h2.W)slide(h2,sl[k])}
for(const k in sl){sl[k].oninput=()=>tune(k,sl[k].value)}
$$('.pair button').forEach((b,i)=>pressy(h2,b,'b'+i));$('#reset').onclick=()=>{for(const k in base)tune(k,base[k])};
$('#copy').onclick=e=>{const b=e.currentTarget,s=`Gap ${sl.gap.value}, depth ${sl.depth.value}, light angle ${sl.angle.value}, color ${COL[pick].n.toLowerCase()}, ${document.documentElement.dataset.theme} mode`,ok=t=>{b.textContent=t;after(1600,()=>b.textContent='Copy settings')};navigator.clipboard?.writeText(s).then(()=>ok('Copied'),()=>ok(s))};

/* ---------- light ---------- */
const S3=$('#light'),b3=$$('.picks button',S3),st=$('.status',S3),AM=[1,.70,.05],HOT=[1,.25,.1];
const h3=Hull.make(S3,h=>{const{W,H,sx,small}=h,w=h.R('.rings'),k=picks(h),x0=small?sx:k.x,y0=small?k.by:0,c=Math.min(w.w,w.h)*.2,o=bay(w,c,x0,y0,W+B,H,{skip:1,t:.08}),z=Math.min(w.w*.062,w.h*.075,46),cells=[...frame(h),{p:rect(sx,0,small?W+B:k.x,k.t),t:0},...k.cells,...o.cells],R=[],N=3;
 for(let i=0;i<=N;i++){const d=i*z,e=c-d*.586,l=w.l+d,t=w.t+d,r=w.r-d,b=w.b-d;R.push({p:cut(l,t,r,b,{tl:e,br:e}),a:[l+e/2,t+e/2],z:[r-e/2,b-e/2],l,t,r,b,e})}
 for(let i=0;i<N;i++){const q=R[i],n=R[i+1];cells.push({k:'u'+i,p:[q.a,[q.l+q.e,q.t],[q.r,q.t],[q.r,q.b-q.e],q.z,n.z,n.a],t:.10+i*.13,l:-i*1.6},{k:'d'+i,p:[q.a,n.a,n.z,q.z,[q.r-q.e,q.b],[q.l,q.b],[q.l,q.t+q.e]],t:.18+i*.13,l:-i*1.6})}
 cells.push({k:'win',p:R[N].p,m:'void',l:-20});const turn=q=>[q.a,[q.l+q.e,q.t],[q.r,q.t],[q.r,q.b-q.e],[q.r-q.e,q.b],[q.l,q.b],[q.l,q.t+q.e],q.a],full=R.map(turn);
 const inn=R.map(q=>q.a),ent=small?o.top:o.left,go=p=>small?[p,[o.k1-k.by,k.by],o.top,inn[0]]:[p,[k.x,o.k1-k.x],o.left,inn[0]];
 return{cells,wires:[spine(h),...o.wires,...full,inn,R.map(q=>q.z),small?[[sx,k.by],[W+B,k.by]]:[[k.x,0],[k.x,H]]],paths:{at:k.at,go,full,inn,halves:full.map(p=>{const a=plen(p)/2;return[part(p,a),part(p.slice().reverse(),a)]}),src:small?[[sx,0],[sx,k.by],[o.k1-k.by,k.by],o.top,inn[0]]:[[sx,0],[sx,k.t],[k.x,k.t],[k.x,o.k1-k.x],o.left,inn[0]],loop:shut(R[N].p)}}});
const SIG={send:['Sent','One pulse, from the button to here.'],work:['Working','Light keeps moving only while something is.'],done:['Finished','A steady glow. It worked, and it can wait.'],need:['Needs you','A second color, kept only for this.']};let t3=[],beat=0;
function rings(v,col,now){for(let i=0;i<4;i++)h3.glow('r'+i,p=>p.full[i],v[i],col,now)}
function signal(k,src){const i=['send','work','done','need'].indexOf(k),p=h3.paths,amber=pick===1?HOT:AM,col=k==='need'?amber:null;choose(h3,b3,i);t3.forEach(drop);t3=[];beat=0;h3.pulses.forEach(q=>{if(q.loop)q.dead=true});
 h3.st.l3=h3.st.l3||{};h3.set('l3',{col:amber});rings([0,0,0,0],col);
 h3.send(src||p.go(p.at[i]),{col,done(){st.innerHTML=`<strong>${SIG[k][0]}</strong><p>${SIG[k][1]}</p>`;
  if(k==='send'||k==='done'||k==='need')for(let j=0;j<4;j++)t3.push(after(j*85,()=>{if(j<3)h3.send([p.inn[j],p.inn[j+1]],{col,tail:60});p.halves[j].forEach(q=>h3.send(q,{col,tail:150,speed:3.2,power:1.1-j*.1}));if(k==='done')h3.glow('r'+j,p=>p.full[j],.62,null);if(k==='need')h3.glow('r'+j,p=>p.full[j],.85,amber);if(k==='send'&&j===3){h3.glow('r3',p=>p.full[3],.45,null);t3.push(after(1100,()=>h3.glow('r3',null,0)))}}));
  if(k==='need')t3.push(after(600,()=>beat=1));
  if(k==='work'){if(still)rings([.3,.3,.3,.3]);else{p.full.forEach((q,j)=>{const l=plen(q);for(const f of[0,.5])h3.send(q,{loop:true,from:l*((f+j*.13)%1),speed:l/1500,tail:l*.09,power:1})});t3.push(after(5200,()=>signal('done')))}}}})}
loops.push(dt=>{if(beat>0&&!still){beat+=dt;const a=beat>4200?.85:.55+.35*Math.cos((beat/1400)*Math.PI*2);for(let j=0;j<4;j++)h3.glow('r'+j,null,a);if(beat>4200)beat=0}});
b3.forEach((b,i)=>{pressy(h3,b,'b'+i);b.onclick=()=>signal(b.dataset.l)});

/* ---------- dots ---------- */
const S4=$('#dots'),b4=$$('.row button',S4),inp=$('#word'),d4=new Dots.Swarm($('.dots',S4),{n:1150,start:'heap',host:$('.stage',S4)});let side=0,busy4=false;
const h4=Hull.make(S4,h=>{const{W,H,sx,small}=h,s=h.R('.stage'),r=h.RR('.row button'),y=r[0].b,cx=small?sx:r[0].l,f=h.R('#word'),c=small?34:54,o=bay(s,c,sx,y,W+B,H,{skip:1,t:.1}),U=small?s.h:s.w,V=small?s.w:s.h,tw=small?54:60,a=U*.385,b=U*.615,k=tw*.414,dy=Math.min(V*.56-tw,b-a-2*k-10),t1=(V-tw-dy)/2,t2=t1+dy,ua=a+(b-a-dy)/2,mp=(u,v)=>small?[s.l+v,s.t+u]:[s.l+u,s.t+v];
 const p=[[0,c],[c,0],[a,0],[a,t1],[ua,t1],[ua+dy,t2],[b,t2],[b,0],[U,0],[U,V-c],[U-c,V],[b,V],[b,t2+tw],[ua+dy-k,t2+tw],[ua-k,t1+tw],[a,t1+tw],[a,V],[0,V]].map(q=>mp(...q)),xs=small?0:cl(cx,s.l+a+30,s.l+b-30);
 const cells=[...frame(h),{p:rect(sx,0,small?W+B:cx,small?r[0].t:y),t:0},...o.cells];if(!small){cells.push({p:rect(cx,0,W+B,r[0].t),t:.12},{p:[[xs,y],[W+B,y],[W+B,o.k2-W-B],[o.k2-H,H],[xs,H]],t:.2})}
 r.forEach((q,i)=>{cells.push({k:'b'+i,p:rect(i?q.l:cx,q.t,i<2?q.r:W+B,q.b),t:.04+.06*(i%2)},lensB('l'+i,(i<2?q.r:Math.min(q.r,W))-(small?26:42),y))});cells.push({p:cut(f.l,f.t,f.r,f.b,{tl:14,br:14}),m:'void',l:-12},{k:'win',p,m:'void',l:-24});
 const mid=(u,v)=>mp(u,v+tw/2),way=[mid(a-26,t1),mid(a,t1),mid(ua-k/2,t1),mid(ua+dy-k/2,t2),mid(b,t2),mid(b+26,t2)],ent=small?o.top:o.top,X=o.k1-y;
 h.hits=[0,1];h.box=[0,1].map(i=>{const q=mp(i?(U+b)/2:a/2,V/2);return{x:q[0]-s.l,y:q[1]-s.t,w:small?V:a,h:small?a:V}});h.lane=tw*.3;
 return{cells,wires:[spine(h),...o.wires,[[sx,y],[W+B,y]],...(small?[]:[[[cx,0],[cx,y]]])],paths:{at:r.map((q,i)=>[(i<2?q.r:Math.min(q.r,W))-(small?26:42),y]),go:v=>[v,[X,y],o.top],ent,loop:shut(p),both:both(p,1),way:way.map(q=>[q[0]-s.l,q[1]-s.t]),src:[[sx,0],[sx,y],[X,y],o.top]}}});
const hits=[0,1].map(()=>{const e=document.createElement('i');e.className='hit';$('.stage',S4).append(e);keep(e);return e});
h4.onlayout=()=>{hits.forEach((e,i)=>{const b=h4.box[i];e.style.cssText=`left:${b.x-b.w/2}px;top:${b.y-b.h/2}px;width:${b.w}px;height:${b.h}px`});d4.lane=h4.lane;d4.stage=()=>{const b=h4.box[side];return{x:b.x,y:b.y,s:Math.min(b.w/3.9,b.h/2.3)}};d4.W=0;d4.fit()};
const spell=()=>Dots.word(inp.value.trim()||'Hello',d4.n);
function job(i,src){if(busy4&&i!==0)return;choose(h4,b4,i);const p=h4.paths,run=()=>{if(i===0)d4.become(spell(),{from:lead(h4,d4),view:{yaw:0,pitch:0}});
  else if(i===2){d4.wait();d4.after(2600,()=>{d4.become(spell(),{view:{yaw:0,pitch:0}});choose(h4,b4,0)})}
  else{busy4=true;const w=side?p.way.slice().reverse():p.way;side^=1;d4.travel(w,spell(),d4.stage());after(1900,()=>{busy4=false;choose(h4,b4,-1)})}};
 h4.send(src||p.go(p.at[i]),{done(){ignite(h4,'win',run,p.both)}})}
b4.forEach((b,i)=>{pressy(h4,b,'b'+i);b.onclick=()=>job(i)});$('.say').onsubmit=e=>{e.preventDefault();h4.set('b0',{lvl:-4.5});after(110,()=>h4.set('b0',{lvl:0}));job(0)};

/* ---------- motion ---------- */
const S5=$('#motion'),b5=$$('.picks button',S5),tm=$('#time'),d5=new Dots.Swarm($('.dots',S5),{n:1500,start:'gem',turn:true}),END=1200,PH=[['Press',0,110,'The plate sinks under your finger.'],['Light',110,420,'A spark runs through the gaps.'],['Build',420,960,'The dots change shape.'],['Rest',960,END,'Everything is still again.']];
$('.phases').innerHTML=PH.map(p=>`<div><strong>${p[0]}</strong><span>${p[3]}</span></div>`).join('');
const h5=Hull.make(S5,h=>{const{W,H,sx,small}=h,w=h.R('.win'),k=picks(h),ph=h.RR('.phases div'),y=ph[0].t,z=h.R('.time').t,c=small?34:56,x0=small?sx:k.x,y0=small?k.by:0,o=bay(w,c,x0,y0,W+B,y),cells=[...frame(h),{p:rect(sx,0,small?W+B:k.x,k.t),t:0},...k.cells,...o.cells];
 if(!small&&k.b<y-1)cells.push({p:rect(sx,k.b,k.x,y),t:.16});ph.forEach((q,i)=>{const f=small?i%2===0:i===0,l=small?i%2===1:i===3;cells.push({k:'ph'+i,p:rect(f?sx:q.l,q.t,l?W+B:q.r,q.b),t:.06+.07*(i%2)},lensT('pl'+i,(l?Math.min(q.r,W):q.r)-(small?28:46),q.t))});cells.push({p:rect(sx,z,W+B,H),t:.2},...sliders(h,'.sl input'));
 const go=small?p=>[p,[o.k1-k.by,k.by],o.top]:p=>[p,[k.x,o.k1-k.x],o.left],ent=small?o.top:o.left;
 return{cells,wires:[spine(h),...o.wires,[[sx,y],[W+B,y]],small?[[sx,k.by],[W+B,k.by]]:[[k.x,0],[k.x,y]]],paths:{at:k.at,go,ent,loop:shut(o.p),both:both(o.p,small?1:0),src:small?[[sx,0],[sx,k.by],[o.k1-k.by,k.by],o.top]:[[sx,0],[sx,k.t],[k.x,k.t],[k.x,o.k1-k.x],o.left]}}});
h5.onlayout=()=>slide(h5,tm);
const seq=['gem','planet','mech','ship'];let at5=0,pair=['gem','planet'],from5=0,run5=null,man=[];
function scrub(t){const p=h5.paths,i=PH.findIndex(q=>t<q[2]),k=i<0?3:i;tm.value=t;tm.previousElementSibling.lastElementChild.textContent=Math.round(t)+' ms';slide(h5,tm);PH.forEach((q,j)=>h5.set('pl'+j,{em:j===k&&t<END?1:0}));
 h5.set('b'+from5,{lvl:t<110?-4.5*Math.sin(Math.min(1,t/70)*Math.PI/2):0});h5.set('l'+from5,{em:t>40&&t<END?1:0});man.forEach(q=>q.dead=true);man=[];
 if(t>90&&t<760){const a=p.go(p.at[from5]),L=plen(a),d=(t-110)/310*L,sp=L/310;if(d>0)man.push(h5.send(a,{speed:0,from:d}));if(t>420)for(const q of p.both)man.push(h5.send(q,{speed:0,from:(t-420)*Math.max(sp,2.2),tail:90}));man=man.filter(Boolean)}
 d5.scrub(pair[0],pair[1],cl((t-420)/540),h5.paths.ent&&lead(h5,d5))}
function play(v,i=0){if(run5&&run5.t<END-240)return;at5=(at5+1)%4;pair=[pair[1],seq[(at5+1)%4]];from5=i;h5.set('l'+(1-i),{em:0});run5={t:0,v};if(still){run5=null;scrub(END);d5.free()}}
loops.push(dt=>{if(!run5)return;run5.t+=dt*run5.v;if(run5.t>=END){run5=null;scrub(END);d5.free()}else scrub(run5.t)});
tm.oninput=()=>{run5=null;scrub(+tm.value)};tm.onchange=()=>{if(+tm.value>=END)d5.free()};
b5.forEach((b,i)=>{b.onclick=()=>play(+b.dataset.p,i)});

/* ---------- color ---------- */
const COL=[{n:'Orange',c:'#ff4b1f',o:'#160602',d:'Loud and warm. It carries furthest across a room.'},{n:'Yellow',c:'#ffc21a',o:'#171000',d:'Reads as machinery and care. It pairs with stripes.'},{n:'Green',c:'#00b886',o:'#00130d',d:'Calm and settled. Good for something you return to.'},{n:'Blue',c:'#2f62ff',o:'#ffffff',d:'Cool and exact. It feels the most like a tool.'},{n:'Violet',c:'#9466ff',o:'#0d0320',d:'The strangest of the six. Good for games.'},{n:'Red',c:'#f23a55',o:'#1c0008',d:'Urgent. Use it when speed is the point.'}];
const S6=$('#color'),wl=$('.wheel',S6),pt=$('.paint',S6),d6=new Dots.Swarm($('.dots',S6),{n:900,start:'ball',turn:false,size:1.5});let pick=0,pos=0,vel=0,goal=0,docked=true,grab=null;
const h6=Hull.make(S6,h=>{const{W,H,sx,small}=h,q=h.R('.wheel'),p=h.R('.paint'),cp=h.R('.copy'),x=q.cx,y=q.cy,r=q.w/2,c=small?34:54,cells=[...frame(h)];let o,go,src;
 if(small){const a=q.t-14,m=(q.b+p.t)/2;o=bay(p,c,sx,m,W+B,H,{skip:1,t:.12});cells.push({p:rect(sx,0,W+B,a),t:0},{p:rect(sx,a,x,y),t:.06},{p:rect(x,a,W+B,y),t:.14},{p:rect(sx,y,x,m),t:.2},{p:rect(x,y,W+B,m),t:.1},...o.cells);go=[[x,y+r],[x,m],[o.k1-m,m],o.top];src=[[sx,0],[sx,y],[x-r,y]]}
 else{const g=(x+r+cp.l)/2,m=(cp.b+p.t)/2;o=bay(p,c,g,m,W+B,H,{skip:1,t:.12});cells.push({p:rect(sx,0,x,y),t:.04},{p:rect(x,0,g,y),t:.12},{p:rect(sx,y,x,H),t:.18},{p:rect(x,y,g,H),t:.08},{p:rect(g,0,W+B,m),t:0},...o.cells);go=[[x+r,y],[g,y],[g,o.k1-g],o.left];src=[[sx,0],[sx,y],[x-r,y]]}
 cells.push({k:'paint',p:o.p,m:'paint',t:.1});const N=72,dir=small?90:0,ring=(R,f=0,e=360,n=N)=>Array.from({length:n+(e-f===360?0:1)},(_,i)=>{const a=(f+(e-f)*i/n)*Math.PI/180;return[x+Math.cos(a)*R,y+Math.sin(a)*R]});
 cells.push({p:ring(r),t:.34,gr:.1});const r1=r-20,r0=r*.40,L=(R,a)=>{a*=Math.PI/180;return[x+Math.cos(a)*R,y+Math.sin(a)*R]};
 h.sec=i=>{const a=dir+(i-pos)*60;return[...ring(r1,a-30,a+30,10),...ring(r0,a+30,a-30,6)]};h.chip=i=>{const a=dir+(i-pos)*60;return[...ring(r*.845,a-20,a+20,6),...ring(r*.70,a+20,a-20,5)]};
 for(let i=0;i<6;i++)cells.push({k:'s'+i,p:h.sec(i),t:.08+.05*(i%2)});for(let i=0;i<6;i++)cells.push({k:'c'+i,p:h.chip(i),m:'swatch',gs:.55,col:Hull.rgb(COL[i].c)});
 cells.push({k:'hub',p:ring(r0,0,360,48),m:'void',l:-22},{k:'dock',p:[L(r-15,dir-4.5),L(r,dir-4.5),L(r,dir+4.5),L(r-15,dir+4.5)],m:'lens',c:1.2,e:1,gs:.6});for(const s of[45,135,225,315])cells.push({p:[L(r-13,s-1.6+dir),L(r-5,s-1.6+dir),L(r-5,s+1.6+dir),L(r-13,s+1.6+dir)],m:'metal',c:1,t:.2,gs:.5});
 const rim=ring(r),e=small?18:0,w=[...rim.slice(e),...rim.slice(0,e)];
 return{cells,wires:[spine(h),...o.wires,src.slice(1),go],paths:{go,src,ent:go[go.length-1],loop:shut(o.p),both:both(o.p,small?1:0),sec:shut(h.sec(pick)),collar:[ring(r,180,360-(small?270:0),24),ring(r,180,small?90:0,small?14:24)]}}});
h6.onlayout=()=>{d6.stage=(w,h)=>({x:w/2,y:h/2,s:w*.47});d6.W=0;d6.fit();h6.glow('sec',()=>shut(h6.sec(pick)),.5,Hull.rgb(COL[pick].c))};
function spinTo(){for(let i=0;i<6;i++){h6.move('s'+i,h6.sec(i));h6.move('c'+i,h6.chip(i))}h6.glow('sec',()=>shut(h6.sec(pick)),h6.glows.sec.to);d6.by=pos*1.047;d6.yaw=d6.by}
function setColor(i,first){const c=COL[i],r=document.documentElement.style;r.setProperty('--acc',c.c);r.setProperty('--on',c.o);Hull.look({accent:c.c});$('strong',pt).textContent=c.n;$('span',pt).textContent=c.c;$('p',pt).textContent=c.d;wl.setAttribute('aria-valuenow',i+1);wl.setAttribute('aria-valuetext',c.n);if(still)Dots.redraw()}
function dock(){docked=true;const c=Hull.rgb(COL[pick].c),p=h6.paths;h6.set('dock',{em:1,col:c});h6.send(p.go,{col:c,done(){setColor(pick);h6.set('dock',{col:null});for(const q of p.both)h6.send(q,{col:c,tail:140});for(const h of Hull.all)if(h.lit)h.send(spine(h),{speed:5,tail:260,power:.9})}})}
function turnTo(g){goal=g;const n=((Math.round(g)%6)+6)%6;if(n!==pick||docked){pick=n;docked=false;h6.set('dock',{em:0});h6.glow('sec',()=>shut(h6.sec(pick)),.95,Hull.rgb(COL[pick].c))}if(still){pos=goal;spinTo();dock()}}
loops.push(dt=>{if(grab||!h6.W||still)return;const s=Math.min(dt,40)/1000;if(Math.abs(goal-pos)>.0005||Math.abs(vel)>.002){for(let i=0;i<4;i++){vel+=((goal-pos)*210-vel*21)*s/4;pos+=vel*s/4}spinTo();if(!docked&&Math.abs(goal-pos)<.03)dock()}else if(pos!==goal){pos=goal;vel=0;spinTo()}});
const ang=e=>{const r=wl.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
wl.addEventListener('pointerdown',e=>{grab={a:ang(e),p:pos,m:0};wl.setPointerCapture(e.pointerId)});
wl.addEventListener('pointermove',e=>{if(!grab)return;let d=ang(e)-grab.a;if(d>180)d-=360;if(d<-180)d+=360;grab.a+=d;grab.m+=Math.abs(d);if(grab.m>2){vel=0;pos-=d/60;spinTo();const n=((Math.round(pos)%6)+6)%6;if(n!==pick){pick=n;docked=false;h6.set('dock',{em:0});h6.glow('sec',()=>shut(h6.sec(pick)),.95,Hull.rgb(COL[pick].c))}}});
wl.addEventListener('pointerup',e=>{if(!grab)return;const g=grab;grab=null;if(g.m>2)return turnTo(Math.round(pos));let d=(ang(e)-(h6.small?90:0))/60;d=Math.round(d);if(d>3)d-=6;if(d<-2)d+=6;turnTo(Math.round(goal)+d)});
wl.addEventListener('pointercancel',()=>{if(grab){grab=null;turnTo(Math.round(pos))}});
wl.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();turnTo(goal+d)}});

/* ---------- materials ---------- */
const S7=$('#materials'),h7=Hull.make(S7,h=>{const{W,H,sx,small}=h,q=h.RR('.four > div'),M=['ceramic','glass','metal','paint'],y=q[0].t,cells=[...frame(h),{p:rect(sx,0,W+B,y),t:0}],wires=[spine(h),[[sx,y],[W+B,y]]];
 q.forEach((r,i)=>{const j=small?16:34;let p,a;if(small){const x=W*.62,T=i?1:0,E=i<3?1:0;p=[...(T?[[sx,r.t],[x,r.t],[x+j,r.t-j],[W+B,r.t-j]]:[[sx,r.t],[W+B,r.t]]),...(E?[[W+B,r.b-j],[x+j,r.b-j],[x,r.b],[sx,r.b]]:[[W+B,H],[sx,H]])];a=[W-60,r.cy-(T?6:0),36];if(E)wires.push([[W+B,r.b-j],[x+j,r.b-j],[x,r.b],[sx,r.b]])}
  else{const m=y+r.h*.46,l=i?r.l:sx,e=i<3?r.r:W+B;p=[...(i?[[l,H],[l,m+j],[l+j,m],[l+j,y]]:[[sx,H],[sx,y]]),...(i<3?[[e+j,y],[e+j,m],[e,m+j],[e,H]]:[[W+B,y],[W+B,H]])];a=[(Math.max(l,0)+Math.min(e,W))/2+j,y+r.h*.25,Math.min(r.w*.24,r.h*.16)];if(i<3)wires.push([[e+j,y],[e+j,m],[e,m+j],[e,H]])}
  const s=a[2];cells.push({p,m:M[i],t:.1,c:2.6},{p:cut(a[0]-s,a[1]-s,a[0]+s,a[1]+s,{tl:s*.62,br:s*.62}),m:M[i],t:.02,l:2,c:3.4})});
 return{cells,wires,paths:{src:[[sx,0],[sx,y],[W+B,y]]}}});h7.lampR=230;

/* ---------- lettering and markings ---------- */
const S8=$('#markings'),gt=$('.gate',S8),d8=new Dots.Swarm($('.dots',S8),{n:1700,start:'ship',turn:true});let open=0,openTo=0,hold=0,holding=false,away=false,fly=0;
const h8=Hull.make(S8,h=>{const{W,H,sx,small}=h,w=h.R('.win'),g=h.R('.gate'),y=g.t,c=small?34:60,cp=h.R('.copy'),bx=small?sx:(cp.r+w.l)/2,y0=small?cp.b:0,o=bay(w,c,bx,y0,W+B,y),li=h.RR('li'),cells=[...frame(h),{p:rect(sx,0,small?W+B:bx,small?cp.b:y),t:0},...o.cells],gx=sx+(W-sx)*(small?.7:.62),x1=W+B;
 const st=li[0];cells.push({p:cut(st.l,st.cy-15,st.l+54,st.cy+15,{tl:10,br:10}),m:'stripes',gs:.6});
 cells.push({k:'pit',p:rect(gx,y,x1,g.b),m:'void',l:-22});const n=3,ch=g.h*.26,cw=(W-gx)/(n+1.2);for(let i=0;i<n;i++){const Y=g.cy,a=Math.min(ch,cw*.56),b=a*.62,X=gx+cw*(i+.6+.5)-(a+b)/2;cells.push({k:'ch'+i,p:[[X,Y-a],[X+b,Y-a],[X+a+b,Y],[X+b,Y+a],[X,Y+a],[X+a,Y]],m:'lens',c:1.6,ax:[[X+b*.5,Y-a*.8],[X+a*.8+b*.5,Y],[X+b*.5,Y+a*.8]]})}
 h.bar=k=>{const s=(W-gx-(small?10:22))*k;return rect(gx+s,y,x1,g.b)};h.barOff=k=>-(W-gx)*k;cells.push({k:'bar',p:h.bar(open),m:'stripes',off:h.barOff(open),l:.8},{k:'gate',p:rect(sx,y,gx,g.b),m:'hazard',t:.1});const lx=small?h.m+20:bx;cells.push(lensT('gl',lx,y),{p:rect(sx,g.b,W+B,H),t:.2});
 const out=[[lx,y],[gx,y],[gx,g.b],[sx,g.b],[sx,y],[lx,y]];
 return{cells,wires:[spine(h),...o.wires,[[sx,y],[W+B,y]],out,...(small?[]:[[[bx,0],[bx,y]]])],paths:{src:[[sx,0],[sx,y],[lx,y]],go:[[lx,y],[o.k2-y,y],o.end],ent:o.end,loop:shut(o.p),both:both(o.p,3),out},
  print(k){k.strokeStyle=k.fillStyle='#0f0';const a=li[1],b=li[2];for(let i=0;i<3;i++){const X=a.l+4+i*16,Y=a.cy;k.beginPath();[[X,Y-11],[X+7,Y-11],[X+18,Y],[X+7,Y+11],[X,Y+11],[X+11,Y]].forEach(p=>k.lineTo(...p));k.fill()}
   k.lineWidth=2;for(const[X,Y,s]of[[b.l+27,b.cy,12],...(small?[]:[[W-28,28,8],[bx+28,y-28,8],[bx-28,28,8]])]){k.beginPath();k.moveTo(X-s,Y);k.lineTo(X+s,Y);k.moveTo(X,Y-s);k.lineTo(X,Y+s);k.stroke()}}}});
h8.onlayout=()=>{gate8()};
const gate8=()=>{const s=away?['Released','Press to bring the ship back']:openTo?['Released','The ship is on its way']:['Release locked','Hold to open'];$('strong',gt).textContent=s[0];$('span',gt).textContent=s[1]};
d8.by=d8.bp=0;const dockShip=now=>{d8.ox=d8.oy=0;d8.os=1;fly=0;const v={yaw:.78,pitch:.4};now?d8.to('ship',{now:1,view:v}):d8.become('ship',{view:v})};
function release(){if(openTo)return;openTo=1;gate8();const p=h8.paths;h8.set('gl',{em:1});h8.glow('hold',null,0);for(let i=0;i<3;i++)after(260+i*110,()=>h8.set('ch'+i,{em:1}));
 h8.send(p.go,{speed:3,done(){ignite(h8,'win',null,p.both);d8.by=.78;d8.bp=.4;if(still){d8.to('stars',{now:1});away=true;gate8();return}after(260,()=>fly=.001)}});if(still){open=1;h8.move('bar',h8.bar(1),h8.barOff(1))}}
function relock(){away=false;openTo=0;for(let i=0;i<3;i++)h8.set('ch'+i,{em:0});h8.set('gl',{em:0});dockShip(still);gate8();if(still){open=0;h8.move('bar',h8.bar(0),0)}}
loops.push(dt=>{if(holding&&!openTo){hold=Math.min(1,hold+dt/650);if(hold>=1){holding=false;hold=0;h8.set('gate',{lvl:0});release()}}else if(hold>0)hold=Math.max(0,hold-dt/260);
 if(h8.W&&(hold>0||h8.holdOn)){h8.holdOn=hold>0;const p=h8.paths.out;h8.glow('hold',()=>part(p,Math.max(1,plen(p)*hold)),hold>0?1.1:0,undefined,true)}
 if(open!==openTo&&h8.W){const d=openTo-open;open=Math.abs(d)<.003?openTo:open+d*(1-Math.exp(-dt/95));h8.move('bar',h8.bar(open),h8.barOff(open))}
 if(fly>0){fly+=dt;const t=fly/1000,e=t<.35?0:((t-.35)/.8)**3,k=Math.min(t/.35,1)*(1-Math.min(e,1));d8.ox=(Math.random()-.5)*3*k+e*d8.W*.62;d8.oy=(Math.random()-.5)*3*k-e*d8.H*.38;d8.os=1/(1+e*3.2);if(t>1.55){fly=0;d8.ox=d8.oy=0;d8.os=1;d8.arrive('stars');away=true;gate8()}}});
gt.addEventListener('pointerdown',()=>{if(away)return;if(!openTo){holding=true;h8.set('gate',{lvl:-3})}});for(const e of['pointerup','pointerleave','pointercancel'])gt.addEventListener(e,()=>{holding=false;h8.set('gate',{lvl:0})});gt.addEventListener('contextmenu',e=>e.preventDefault());
gt.addEventListener('click',e=>{if(away)return relock();if(!e.detail)release()});

/* dots live inside the opening, so the plates around it always cover them */
for(const[h,d]of[[h1,d1],[h2,d2],[h4,d4],[h5,d5],[h8,d8]]){const f=h.onlayout;h.onlayout=()=>{f&&f();const r=h.R(d.cv);d.cv.style.clipPath=`polygon(${h.by.win.p.map(q=>(q[0]-r.l).toFixed(1)+'px '+(q[1]-r.t).toFixed(1)+'px')})`}}

Object.assign(Kit,{$,$$,cl,still,B,after,drop,loops,rect,cut,dist,plen,shut,part,both,bay,frame,lensR,lensB,lensT,spine,picks,pressy,choose,slot,knob,val,sliders,slide,ignite,lead,keep,setColor,COL,get pick(){return pick}});
Kit.add(S1,h1,()=>show1(0,h1.paths.src));
Kit.add(S2,h2,()=>h2.send(h2.paths.src,{done(){ripple([net.g.L1]);d2.to(grid2(),{from:[0,h2.paths.src.at(-1)[1]],hold:1,speed:10})}}));
Kit.add(S3,h3,()=>signal('send',h3.paths.src));Kit.add(S4,h4,()=>job(0,h4.paths.src));
Kit.add(S5,h5,()=>h5.send(h5.paths.src,{done(){if(!run5)ignite(h5,'win',null,h5.paths.both)}}));
Kit.add(S6,h6,()=>h6.send(h6.paths.src,{done(){h6.paths.collar.forEach(q=>h6.send(q,{}));d6.become('gem');after(330,()=>dock())}}));
Kit.add(S7,h7,()=>h7.send(h7.paths.src,{speed:3.4,tail:200}));
Kit.add(S8,h8,()=>h8.send(h8.paths.src,{done(){h8.set('gl',{em:.6})}}));
const grid2=()=>{const o=net.g.open,q=Hull.bounds(o),k=Math.min(560/(q[2]-q[0]),260/(q[3]-q[1])),x=(q[0]+q[2])/2,y=(q[1]+q[3])/2;d2.fitS=k/170;d2.st.s=1/d2.fitS*.86;return Dots.flat((g,w,h)=>{g.beginPath();o.forEach(p=>g.lineTo(w/2+(p[0]-x)*k,h/2+(p[1]-y)*k));g.fill()},d2.n)};
Kit.lampHull=h7;
/* once fonts are in and everything has been measured */
Kit.start=()=>{for(const k in base)tune(k,base[k]);setColor(0);gate8()};Kit.ready=()=>{dockShip(true);scrub(END);d5.free()};
}
