/* Machines: an iris, a wall of turning shutters and a turntable. They are made of the same plates as everything else, moving */
{
const{$,$$,cl,still,B,after,loops,rect,cut,shut,both,bay,frame,lensT,spine,pressy,keep,clip,css}=Kit,bb=Hull.bounds,TAU=Math.PI*2;
const S=$('#machines'),K=['iris','slats','table'],rig=K.map(k=>$(`[data-r=${k}]`,S)),bed=rig.map(r=>$('.bed',r)),btn=rig.map(r=>$('button',r));
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,at=(x,y,a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
const oct=(x,y,r)=>{const c=r*.5858;return cut(x-r,y-r,x+r,y+r,{tl:c,tr:c,br:c,bl:c})};

/* iris: six straight blades. Each one is the space between two edges of the hole, carried on until they reach the frame */
let eye=0,eyeTo=0;
const ray=(p,d,O)=>{let best=null;O.forEach((a,i)=>{const b=O[(i+1)%O.length],e=[b[0]-a[0],b[1]-a[1]],n=d[0]*e[1]-d[1]*e[0];if(Math.abs(n)<1e-9)return;const w=[a[0]-p[0],a[1]-p[1]],t=(w[0]*e[1]-w[1]*e[0])/n,s=(w[0]*d[1]-w[1]*d[0])/n;if(t>1e-6&&s>=-1e-6&&s<=1+1e-6&&(!best||t<best.t))best={t,i,p:[p[0]+d[0]*t,p[1]+d[1]*t]}});return best};
function iris(g,k){const N=6,r=.6+(g.r*.70-.6)*k,a0=-.2+1.15*k,v=Array.from({length:N},(_,i)=>at(g.x,g.y,a0+i*TAU/N,r)),O=g.oct,w=v.map((p,i)=>{const q=v[(i+N-1)%N];return ray(p,[p[0]-q[0],p[1]-q[1]],O)}),o={eye:v},tilt={};
 for(let i=0;i<N;i++){const a=w[i],b=w[(i+1)%N],p=[v[i],a.p];for(let j=a.i;j!==b.i;j=(j+1)%O.length)p.push(O[(j+1)%O.length]);p.push(b.p,v[(i+1)%N]);o['i'+i]=p;const m=a0+(i+1.05)*TAU/N,c=at(g.x,g.y,m,g.r*.6);tilt['i'+i]=[-Math.sin(m)*.085,Math.cos(m)*.085,...c]}
 return{o,tilt}}
const d9=new Dots.Swarm($('.dots',S),{n:1100,start:'ball',host:bed[0],turn:true});keep(bed[0]);
const eyeClip=()=>{const q=h.R(bed[0]);d9.cv.style.clipPath=css(iris(h.ir,ease(eye)).o.eye,q)};

/* shutters: slats that turn over. Past the halfway point you are looking at the other side, which is glass */
const NS=6,LINES=[['Air','Good'],['Power','Good'],['Doors','Shut'],['Lights','Low'],['Crew','4'],['Next stop','Luna']];let wall=0,wallTo=0;
const slats=LINES.map(l=>{const e=document.createElement('div');e.className='slat';e.innerHTML=`<b aria-hidden="true">Wall</b><span class="scr">${l[0]}<i>${l[1]}</i></span>`;bed[1].append(e);return e});
const angle=i=>Math.PI*ease(cl(wall*1.55-i*.11));
function slat(g,i){const a=angle(i),c=Math.max(.035,Math.abs(Math.cos(a))),y=g.t+(i+.5)*g.p,h=g.p/2*c;return{a,c,p:clip(rect(g.l-2,y-h,g.r+2,y+h),g.reg),tilt:[0,cl(Math.tan(a)*.34,-.75,.75),0,y],m:a<Math.PI/2?'ceramic':'glass'}}
function turnSlats(){const g=h.sl,o={};for(let i=0;i<NS;i++){const s=slat(g,i),c=h.by['f'+i];c.tilt=s.tilt;c.m=s.m;o['f'+i]=s.p;const e=slats[i],b=s.a>=Math.PI/2;e.style.transform=`scaleY(${s.c.toFixed(3)})`;e.firstChild.style.opacity=b?0:1;e.lastChild.style.opacity=b?1:0}h.shift([g.l,g.t,g.r,g.b],o)}

/* turntable: light comes in from below, waits in the groove, rides the turn and leaves on the new line */
const IN=Math.PI/2,OUT=[-3*Math.PI/4,-Math.PI/2,-Math.PI/4];let ta=OUT[2],tw=null,line=2,busy=false;
const arc=(g,a,b,r,n=18)=>Array.from({length:n+1},(_,i)=>at(g.x,g.y,a+(b-a)*i/n,r)),disc=g=>({t0:arc(g,ta,ta+Math.PI,g.r),t1:arc(g,ta+Math.PI,ta+TAU,g.r),hub:arc(g,ta+TAU/16,ta+TAU*15/16,g.r*.2,7)});
const groove=()=>{const g=h.tt;return[at(g.x,g.y,ta,g.r*.2),at(g.x,g.y,ta,g.r)]};
const turn=(a,ms,done)=>{let d=(a-ta)%TAU;if(d>Math.PI+.01)d-=TAU;if(d<-Math.PI-.01)d+=TAU;if(still||Math.abs(d)<.01){ta=a;h.shift(h.tt.bb,disc(h.tt));done();return}tw={a:ta,d,t:0,ms:ms*(.55+.45*Math.abs(d)/Math.PI),done}};

const h=Hull.make(S,h=>{const{W,H,sx,small}=h,R=rig.map(r=>h.R(r)),D=bed.map(r=>h.R(r)),y=R[0].t,cells=[...frame(h),{p:rect(sx,0,W+B,y),t:0}],wires=[spine(h),[[sx,y],[W+B,y]]],cap=[];
 R.forEach((r,i)=>{const l=small||!i?sx:r.l,e=small||i===2?W+B:r.r,y0=D[i].t,y1=D[i].b,b=i===2?H:r.b,X=(Math.max(l,0)+Math.min(e,W))/2,w=Math.min(e,W)-l,k=y1-y0;cap.push([X,y1]);
  if(i===0){const rr=Math.min(w/2-34,k/2-36),Y=(y0+y1)/2,g=h.ir={x:X,y:Y,r:rr,oct:oct(X,Y,rr)},s=iris(g,ease(eye));cells.push({p:rect(l,y0,X,y1),t:.12},{p:rect(X,y0,e,y1),t:.05},{p:oct(X,Y,rr+13),t:.34});for(let j=0;j<6;j++)cells.push({k:'i'+j,p:s.o['i'+j],tilt:s.tilt['i'+j],t:.10+.05*(j%3),l:-3,c:1.6});cells.push({k:'eye',p:s.o.eye,m:'void',l:-24});wires.push([[X,y0],[X,y1]])}
  if(i===1){const m=small?26:30,q={l:l+m,t:y0+30,r:Math.min(e,W)-m,b:y1-30},c=small?26:34,o=bay(q,c,l,y0,e,y1,{skip:1,t:.1}),g=h.sl={...q,p:(q.b-q.t)/NS,reg:o.p,end:o.end,turn:[o.k2-y1,y1],both:both(o.p,3)};cells.push(...o.cells,{p:o.p,m:'void',l:-20});for(let j=0;j<NS;j++){const s=slat(g,j);cells.push({k:'f'+j,p:s.p,m:s.m,tilt:s.tilt,t:.03+.035*(j%2),l:-1,c:1.6})}wires.push(...o.wires)}
  if(i===2){const Y=(y0+y1)/2+6,rr=Math.min(w/2-96,k/2-62),g=h.tt={x:X,y:Y,r:rr,bb:[X-rr-3,Y-rr-3,X+rr+3,Y+rr+3]},u=Y-y0,f=(s,x)=>Math.abs(x-X)>=u?{p:[X+s*u,y0],c:[]}:{p:[x,Y-Math.abs(x-X)],c:[[x,y0]]},a=f(-1,l),b=f(1,e);g.out=[a.p,[X,y0],b.p];g.y0=y0;
   cells.push({p:[[X,Y],a.p,...(a.c.length?[]:[[l,y0]]),[l,y1],[X,y1]],t:.16},{p:[[X,Y],a.p,...a.c,[X,y0]],t:.04},{p:[[X,Y],[X,y0],...b.c,b.p],t:.12},{p:[[X,Y],b.p,...(b.c.length?[]:[[e,y0]]),[e,y1],[X,y1]],t:.22},{p:arc(g,0,TAU*47/48,rr+12,47),t:.34,gr:.1});
   const s=disc(g);cells.push({k:'t0',p:s.t0,t:.02},{k:'t1',p:s.t1,t:.2},{k:'hub',p:s.hub,m:'metal',l:1.5,c:2,t:.3,gs:.6});
   OUT.forEach((a,j)=>{const z=Math.hypot(g.out[j][0]-X,g.out[j][1]-Y),q=(rr+12+z)/2,d=[Math.cos(a),Math.sin(a)],n=j===2?[-d[1],d[0]]:[d[1],-d[0]],P=(s,t)=>[X+d[0]*(q+s)+n[0]*t,Y+d[1]*(q+s)+n[1]*t];cells.push({k:'o'+j,p:[P(-15,0),P(15,0),P(8,12),P(-8,12)],m:'lens',c:1.2,gs:.6,ax:[P(-9,5),P(9,5)]});wires.push([at(X,Y,a,rr+12),g.out[j]])});wires.push([at(X,Y,IN,rr+12),[X,y1]])}
  cells.push({k:'cap'+i,p:rect(l,y1,e,b),t:.06+.05*(i%2)},lensT('cl'+i,X,y1));wires.push([[l,y1],[e,y1]])});
 return{cells,wires,paths:{cap,src:[[sx,0],[sx,D[0].b],cap[0]]}}});
h.onlayout=()=>{const g=h.ir,q=h.R(bed[0]);d9.stage=()=>({x:g.x-q.l,y:g.y-q.t,s:g.r*.52});d9.W=0;d9.fit();eyeClip();
 const s=h.sl,b=h.R(bed[1]),c=document.createElement('canvas').getContext('2d');c.font=Kit.decal;const m=c.measureText('Wall').width,z=300*Math.min((s.r-s.l)*.84/m,(s.b-s.t)*.62/225);slats.forEach((e,i)=>{e.style.left=s.l-b.l+'px';e.style.width=s.r-s.l+'px';e.style.top=s.t-b.t+i*s.p+'px';e.style.height=s.p+'px';const f=e.firstChild.style;f.top=-i*s.p+'px';f.bottom='auto';f.height=s.b-s.t+'px';f.fontSize=z+'px'});turnSlats();
 const t=h.tt,k=h.R(bed[2]),E=$$('em',bed[2]);OUT.forEach((a,j)=>{const z=(t.r+12+Math.hypot(t.out[j][0]-t.x,t.out[j][1]-t.y))/2,p=at(t.x,t.y,a,z),q=j===1?[p[0]-20,p[1]]:[j?Math.min(k.r,h.W)-24:k.l+24,p[1]+40];E[j].style.left=q[0]-k.l+'px';E[j].style.top=q[1]-k.t+'px';E[j].style.translate=j?'-100% -50%':'0 -50%'})};

/* what each button does */
const flash=(i,ms=500)=>{h.set('cl'+i,{em:1});if(ms)after(ms,()=>h.set('cl'+i,{em:0}))};
function goIris(src){flash(0,0);const g=h.ir,c=h.paths.cap[0],O=oct(g.x,g.y,g.r+13),o=[...O,];const j=O.findIndex((p,i)=>{const q=O[(i+1)%8];return Math.abs(p[1]-q[1])<1&&p[1]>g.y});o.splice(j+1,0,[g.x,g.y+g.r+13]);
 h.send(src||[c,o[j+1]],{done(){const f=()=>{both(o,j+1).forEach(p=>h.send(p,{tail:90}));eyeTo=eyeTo?0:1;btn[0].setAttribute('aria-pressed',!!eyeTo);if(eyeTo)after(150,()=>d9.become('planet'));else d9.to('ball',{speed:26});if(!eyeTo)h.set('cl0',{em:0});if(still){eye=eyeTo;h.shift([g.x-g.r,g.y-g.r,g.x+g.r,g.y+g.r],iris(g,eye).o);eyeClip()}};src?h.send([c,o[j+1]],{done:f}):f()}})}
function goWall(){flash(1);const g=h.sl;h.send([h.paths.cap[1],g.turn,g.end],{done(){g.both.forEach(p=>h.send(p,{tail:90}));wallTo=wallTo?0:1;btn[1].setAttribute('aria-pressed',!!wallTo);if(still){wall=wallTo;turnSlats()}}})}
function goTable(){if(busy)return;busy=true;flash(2);const g=h.tt,c=h.paths.cap[2],next=(line+1)%3;let n=2;h.set('o'+line,{em:0});
 const load=()=>{if(--n)return;h.send([at(g.x,g.y,IN,g.r),at(g.x,g.y,IN,g.r*.2)],{tail:60,speed:1.6});h.glow('gv',groove,.95,undefined);after(130,()=>turn(OUT[next],430,()=>{h.glow('gv',null,0);h.send([at(g.x,g.y,ta,g.r*.2),h.tt.out[next]],{done(){}});after(60,()=>{line=next;h.set('o'+line,{em:1});busy=false})}))};
 turn(IN,240,load);h.send([c,at(g.x,g.y,IN,g.r)],{done:load})}
[goIris,goWall,goTable].forEach((f,i)=>{pressy(h,btn[i],'cap'+i);btn[i].onclick=()=>f()});
loops.push(dt=>{if(!h.W)return;
 if(eye!==eyeTo){eye=eyeTo?Math.min(1,eye+dt/520):Math.max(0,eye-dt/420);const g=h.ir,s=iris(g,ease(eye));for(const k in s.tilt)h.by[k].tilt=s.tilt[k];h.shift([g.x-g.r-1,g.y-g.r-1,g.x+g.r+1,g.y+g.r+1],s.o);eyeClip()}
 if(wall!==wallTo){wall=wallTo?Math.min(1,wall+dt/760):Math.max(0,wall-dt/760);turnSlats()}
 if(tw){tw.t=Math.min(1,tw.t+dt/tw.ms);ta=tw.a+tw.d*ease(tw.t);h.shift(h.tt.bb,disc(h.tt));if(h.glows.gv&&h.glows.gv.to)h.glow('gv',groove,h.glows.gv.to);if(tw.t===1){const f=tw.done;tw=null;f()}}});
Kit.add(S,h,()=>{goIris(h.paths.src);after(500,goWall);after(900,goTable)});
Kit.machines={h,goIris,goWall,goTable};
}
