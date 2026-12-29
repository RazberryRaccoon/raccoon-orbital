/* Dots: small cells that build shapes in three dimensions, settle, then breathe.
   A shape is a list of points: x y z, the direction the surface faces, a size and whether it takes the accent colour. */
const Dots=(()=>{
const R=Math.random,TAU=Math.PI*2,F=8,still=Hull.still,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)};

/* ---------- models made of flat faces ---------- */
const face=(p,k=0,o={})=>({p,k,...o});
const box=(x,y,z,w,h,d,tp=1,k=0)=>{w/=2;h/=2;d/=2;const v=(a,b,c)=>{const t=b>0?tp:1;return[x+a*w*t,y+b*h,z+c*d*t]},q=(...i)=>face(i.map(j=>v(j&1?1:-1,j&2?1:-1,j&4?1:-1)),k);return[q(4,5,7,6),q(1,0,2,3),q(5,1,3,7),q(0,4,6,2),q(6,7,3,2),q(0,1,5,4)]};
const mir=f=>f.flatMap(a=>[a,{...a,p:a.p.map(([x,y,z])=>[x,y,-z]).reverse()}]),mix=f=>f.flatMap(a=>[a,{...a,p:a.p.map(([x,y,z])=>[-x,y,z]).reverse()}]);
const loft=st=>{const o=[];for(let i=1;i<st.length;i++){const a=st[i-1],b=st[i],n=a.r.length;for(let j=0;j<n;j++){const k=(j+1)%n;o.push(face([[a.x,a.r[j][1],a.r[j][0]],[b.x,b.r[j][1],b.r[j][0]],[b.x,b.r[k][1],b.r[k][0]],[a.x,a.r[k][1],a.r[k][0]]],0))}}return o};
const hex=(w,h)=>[[w,0],[w*.5,h],[-w*.5,h],[-w,0],[-w*.5,-h*.62],[w*.5,-h*.62]];
const MODEL={
 ship(){const f=loft([{x:-.86,r:hex(.13,.11)},{x:-.5,r:hex(.2,.17)},{x:.02,r:hex(.19,.16)},{x:.5,r:hex(.1,.09)},{x:1.12,r:hex(.012,.012)}]);
  f.push(...mir([face([[.12,.0,.19],[-.62,-.03,.92],[-.92,-.03,.92],[-.72,.0,.19]]),face([[-.56,-.03,.92],[-.8,.2,.98],[-1.04,.2,.98],[-.98,-.03,.92]]),face([[.72,-.0,.06],[.3,-.02,.34],[.16,-.02,.34],[.3,0,.13]]),...box(-.72,.02,.3,.5,.13,.15),face([[-.975,.085,.235],[-.975,.085,.365],[-.975,-.045,.365],[-.975,-.045,.235]],1,{dense:3})]));
  f.push(face([[.46,.1,.03],[.12,.19,.075],[.12,.19,-.075],[.46,.1,-.03]],1,{dense:2.5}));return{f,s:.98,yaw:-.72,pitch:.5,n0:[1,0,0]}},
 mech(){const f=[...box(0,.8,.02,.2,.2,.24,.72),...box(0,.8,.15,.17,.05,.02,1,1),...box(0,.95,-.02,.035,.16,.2,.5),...box(0,.46,0,.5,.36,.32,1.2),...box(0,.2,0,.26,.16,.22),...box(0,.05,0,.38,.14,.26,.85),...mix([...box(.13,.53,.185,.12,.09,.03,1,1),...box(.5,.58,0,.34,.3,.4,.8),...box(.52,.28,0,.15,.26,.18),...box(.54,-.04,.03,.24,.38,.28,.76),...box(.18,-.2,0,.18,.32,.22),...box(.23,-.6,.0,.3,.46,.34,.68),...box(.25,-.92,.07,.3,.15,.52,.72)])];return{f,s:1.04,yaw:-.52,pitch:-.08,e:.62}},
 handheld(){const X=.98,Y=.43,c=.16,z=.075,o=[[-X+c,-Y],[X-c,-Y],[X,-Y+c],[X,Y-c],[X-c,Y],[-X+c,Y],[-X,Y-c],[-X,-Y+c]],q=(x,y,a,b)=>[[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]],inn=(p,a,b)=>Math.abs(p[0])<a&&Math.abs(p[1])<b;
  const f=[face(o.map(([x,y])=>[x,y,z]),0,{hole:p=>inn(p,.57,.35)}),face(o.map(([x,y])=>[x,y,-z]).reverse()),...o.map((a,i)=>{const b=o[(i+1)%8];return face([[...a,-z],[...b,-z],[...b,z],[...a,z]])}),face(q(0,0,.55,.33),0,{bare:1}),face([[-.13,-.17,z+.01],[.2,0,z+.01],[-.13,.17,z+.01]],1,{dense:2.2}),face(q(-.775,.04,.05,.14).map(p=>[p[0],p[1],z+.03]),0,{dense:2.4}),face(q(-.775,.04,.14,.05).map(p=>[p[0],p[1],z+.03]),0,{dense:2.4}),face(q(.7,-.03,.05,.05).map(p=>[p[0],p[1],z+.03]),1,{dense:3}),face(q(.85,.1,.05,.05).map(p=>[p[0],p[1],z+.03]),1,{dense:3})];return{f,s:1.12,yaw:-.42,pitch:.3}},
 gem(){const t=(1+5**.5)/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>p.map(c=>c*.47)),i=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];return{f:i.map((q,j)=>face(q.map(k=>v[k]),j%5===0?1:0,{dense:j%5===0?1.5:.5})),s:1,yaw:.3,pitch:.35}}
};
/* spread n points over a model: about half along the edges, half in neat rows on the faces */
function sample(m,n){const E=new Map(),key=p=>p.map(v=>v.toFixed(3)).join(),fs=m.f.map(q=>{let N=[0,0,0];for(let i=0;i<q.p.length;i++){const a=q.p[i],b=q.p[(i+1)%q.p.length];N[0]+=(a[1]-b[1])*(a[2]+b[2]);N[1]+=(a[2]-b[2])*(a[0]+b[0]);N[2]+=(a[0]-b[0])*(a[1]+b[1])}const A=len(N)/2;N=norm(N);
  q.p.forEach((a,i)=>{const b=q.p[(i+1)%q.p.length],k=[key(a),key(b)].sort().join('|'),e=E.get(k)||{a,b,n:[0,0,0],k:0,l:len(sub(a,b))};e.n=e.n.map((v,j)=>v+N[j]);e.k|=q.k;E.set(k,e)});return{...q,N,A}});
 const el=[...E.values()].reduce((s,e)=>s+e.l,0),fa=fs.reduce((s,q)=>s+(q.bare?0:q.A*(q.dense||1)),0),ef=m.e||.5,es=el/(n*ef),gs=Math.sqrt(fa/(n*(1-ef))),out=[];
 for(const e of E.values()){const c=Math.max(1,Math.round(e.l/es)),nn=norm(e.n);for(let i=0;i<=c;i++){const t=i/c;out.push([...e.a.map((v,j)=>v+(e.b[j]-v)*t),...nn,1,e.k])}}
 for(const q of fs){if(q.bare)continue;const g=gs/Math.sqrt(q.dense||1),U=norm(sub(q.p[1],q.p[0])),V=cross(q.N,U),O=q.p[0],P=q.p.map(p=>[dot(sub(p,O),U),dot(sub(p,O),V)]);let a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)});
  for(let y=b+g/2;y<d;y+=g)for(let x=a+g/2;x<c;x+=g){let s=false;for(let i=0;i<P.length;i++){const[p,r]=P[i],[u,w]=P[(i+1)%P.length];if((r>y)!==(w>y)&&x<(u-p)*(y-r)/(w-r)+p)s=!s}if(!s)continue;const p=O.map((v,j)=>v+U[j]*x+V[j]*y);if(q.hole&&q.hole(p))continue;out.push([...p,...q.N,q.k?.95:.62,q.k])}}
 return pour(out,n,m.s)}
function pour(l,n,s=1){for(let i=l.length;i>1;){const j=R()*i--|0;[l[i],l[j]]=[l[j],l[i]]}const o=new Float32Array(n*F);for(let i=0;i<n;i++){const p=l[i%l.length];o.set([p[0]*s,p[1]*s,p[2]*s,p[3],p[4],p[5],i<l.length?p[6]:0,p[7]],i*F)}return o}
const FLAT={
 planet(n){const l=[],a=n*.52|0;for(let i=0;i<a;i++){const y=1-2*(i+.5)/a,q=i*2.39996,r=Math.sqrt(1-y*y),v=[r*Math.cos(q),y,r*Math.sin(q)];l.push([...v.map(c=>c*.6),...v,.8,0])}const c=Math.cos(.36),s=Math.sin(.36);for(let b=0;b<7;b++){const r=.86+b*.062,m=Math.round((n-a)*r/7.4);for(let i=0;i<m;i++){const q=i/m*TAU+b*.3,x=Math.cos(q)*r,z=Math.sin(q)*r;l.push([x*c,x*s,z,-s*.9,c*.9,.45,b===3?0:.78,b>3?1:0])}}return pour(l,n)},
 ball(n){const l=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y),v=[r*Math.cos(a),y,r*Math.sin(a)];l.push([...v.map(c=>c*.46),...v,.7,i%9===0?1:0])}return pour(l,n)},
 ring(n){const l=[];for(let i=0;i<n;i++){const a=i*2.39996,r=.74+R()*.15;l.push([Math.cos(a)*r,Math.sin(a)*r,(R()-.5)*.1,0,0,1,.5+R()*.6,((a/TAU)%1)<.24?1:0])}return pour(l,n)},
 stars(n){const l=[];for(let i=0;i<n;i++)l.push([(R()*2-1)*1.9,(R()*2-1)*1.15,(R()-.5)*1.2,0,0,1,i<n*.13?.35+R()*.6:0,R()<.06?1:0]);return pour(l,n)},
 heap(n){const l=[];for(let i=0;i<n;i++){const a=R()*TAU,r=Math.sqrt(R());l.push([Math.cos(a)*r*1.5,Math.sin(a)*r*.9,(R()-.5)*.7,0,0,1,.35+R()*.7,R()<.12?1:0])}return pour(l,n)}
};
/* lettering and flat pictures, set in neat rows */
function flat(paint,n,w=640,h=300){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';paint(g,w,h);const d=g.getImageData(0,0,w,h).data;let a=0;for(let i=3;i<d.length;i+=16)if(d[i]>127)a++;let s=Math.sqrt(a*4/n),l;for(let k=0;k<12;k++){l=[];for(let y=s/2;y<h;y+=s)for(let x=s/2;x<w;x+=s){const i=((y|0)*w+(x|0))*4;if(d[i+3]>127)l.push([(x-w/2)/170,(h/2-y)/170,0,0,0,1,cl(s/170/.028,.6,2.6),d[i+1]<120?1:0])}if(l.length<=n)break;s*=1.03}return l.length?pour(l,n):FLAT.ball(n)}
const word=(t,n)=>flat((g,w,h)=>{g.font=Dots.font;g.textAlign='center';g.textBaseline='middle';const m=g.measureText(t).width,k=Math.min(1.25,w*.97/m);g.translate(w/2,h/2+8*k);g.scale(k,k);g.fillText(t,0,0)},n);
const check=n=>flat((g,w,h)=>{g.beginPath();[[180,150],[222,108],[290,176],[430,36],[472,78],[290,260]].forEach(p=>g.lineTo(...p));g.fill()},n);
const memo={},shape=(k,n)=>memo[k+n]||=(MODEL[k]?sample(MODEL[k](),n):k==='check'?check(n):FLAT[k](n)),view=k=>MODEL[k]?MODEL[k]():k==='planet'?{yaw:-.3,pitch:.3}:{yaw:0,pitch:0};

/* ---------- the swarm ---------- */
const SP={},sprite=c=>SP[c]||=(()=>{const k=document.createElement('canvas');k.width=k.height=32;const g=k.getContext('2d');g.fillStyle=c;g.beginPath();g.arc(16,16,15,0,7);g.fill();return k})();
const all=[];
class Swarm{
 constructor(cv,o={}){const n=this.n=o.n||1300;Object.assign(this,{cv,g:cv.getContext('2d'),o,W:0,H:0,t:R()*9,yaw:0,pitch:0,yt:0,pt:0,by:0,bp:0,dy:0,mx:-9e3,my:-9e3,spin:0,ang:0,seen:false,q:[],ox:0,oy:0,os:1,acc:0});
  for(const k of['x','y','vx','vy','r','hot','w','u','al'])this[k]=new Float32Array(n);this.home=new Float32Array(n*F);this.nxt=null;this.pend=new Uint8Array(n);this.k=Float32Array.from({length:n},()=>.05+.05*R());this.ln=Float32Array.from({length:n},()=>R()*2-1);
  this.home.set(shape(o.start||'ball',n));new ResizeObserver(()=>this.fit()).observe(cv);new IntersectionObserver(([e])=>{this.seen=e.isIntersecting;if(this.seen)this.draw()}).observe(cv);
  const hv=o.host||cv.parentElement,see=e=>{const r=cv.getBoundingClientRect();this.mx=e.clientX-r.left;this.my=e.clientY-r.top};hv.addEventListener('pointerdown',see);hv.addEventListener('pointermove',e=>{see(e);if(this.drag!=null){this.dy+=(e.clientX-this.drag)*.011;this.drag=e.clientX}});
  if(o.turn){hv.addEventListener('pointerdown',e=>{this.drag=e.clientX;hv.setPointerCapture&&hv.setPointerCapture(e.pointerId)});for(const k of['pointerup','pointercancel'])hv.addEventListener(k,()=>this.drag=null)}
  for(const k of['pointerleave','pointercancel'])hv.addEventListener(k,()=>{this.mx=this.my=-9e3});all.push(this);this.fit()}
 fit(){const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h||(w===this.W&&h===this.H))return;const first=!this.W;this.W=w;this.H=h;const q=Math.min(devicePixelRatio||1,2);this.cv.width=w*q;this.cv.height=h*q;this.g.setTransform(q,0,0,q,0,0);if(!this.stage)this.st={x:w/2,y:h/2,s:Math.min(w/3.05,h/2.35)};else this.st=this.stage(w,h);if(first||still)this.snap();this.draw()}
 at(i,o,H=this.home){const b=i*F,x=H[b],y=H[b+1],z=H[b+2],{cy,sy,cp,sp}=this,s=this.st.s*this.os;let X=x*cy+z*sy,Z=-x*sy+z*cy;const Y=y*cp-Z*sp;Z=y*sp+Z*cp;const nx=H[b+3],ny=H[b+4],nz=H[b+5];o.f=ny*sp+(-nx*sy+nz*cy)*cp;const p=1/(1-Z*.16);if(this.ang){const c=Math.cos(this.ang),q=Math.sin(this.ang),k=X;X=k*c-Y*q;o.y=this.st.y+this.oy-(k*q+Y*c)*s*p}else o.y=this.st.y+this.oy-Y*s*p;o.x=this.st.x+this.ox+X*s*p;o.z=Z;return o}
 turn(){this.cy=Math.cos(this.yaw);this.sy=Math.sin(this.yaw);this.cp=Math.cos(this.pitch);this.sp=Math.sin(this.pitch)}
 snap(){this.yaw=this.by+this.dy;this.pitch=this.bp;this.turn();const o={};for(let i=0;i<this.n;i++){this.at(i,o);this.x[i]=o.x;this.y[i]=o.y;this.r[i]=this.home[i*F+6];this.vx[i]=this.vy[i]=0}}
 face(k,v=view(k)){this.by=v.yaw;this.bp=v.pitch;this.dy=0}
 /* change what they are building. from: where the light came in, so the nearest dots move first */
 to(a,o={}){this.q=this.q.filter(e=>e.keep);if(typeof a==='string'){this.face(a,o.view);a=shape(a,this.n)}else if(!o.hold){this.by=this.bp=this.dy=0}this.spin=0;this.ang%=TAU;this.angT=0;
  if(still||o.now){this.home.set(a);this.pend.fill(0);this.ang=0;this.st&&this.snap();return this.draw()}
  this.nxt=a;const v=o.speed||17,f=o.from;for(let i=0;i<this.n;i++){this.pend[i]=1;this.w[i]=(f?Math.hypot(this.x[i]-f[0],this.y[i]-f[1])/v:0)+R()*(o.mess??7)}}
 /* gather into a ball, then become the next thing */
 become(k,o={}){if(still)return this.to(k,{now:1});const s=o.view||view(k);this.to(shape('ball',this.n),{from:o.from,speed:26,mess:3,hold:1});this.after(300+(o.from?170:0),()=>{typeof k==='string'?this.to(k,{from:[this.st.x,this.st.y],speed:14,mess:8,view:o.view}):this.to(k,{from:[this.st.x,this.st.y],speed:14})});this.by=s.yaw;this.bp=s.pitch;this.dy=0}
 wait(){this.to(shape('ring',this.n),{mess:10});this.spin=1}
 after(ms,f,keep){this.q.push({ms,f,keep})}
 kick(x,y,s=1){for(let i=0;i<this.n;i++){const dx=this.x[i]-x,dy=this.y[i]-y,d=Math.hypot(dx,dy)||1,f=s*Math.exp(-d/120)*3;this.vx[i]+=dx/d*f;this.vy[i]+=dy/d*f;this.hot[i]=Math.max(this.hot[i],Math.exp(-d/90)*s)}}
 /* leave through a channel and carry on at the other end */
 /* go through the change by hand: t runs from 0 (first shape) to 1 (second) */
 scrub(a,b,t){this.man=true;this.mb=b;this.spin=this.ang=0;const A=shape(a,this.n),C=shape(b,this.n),u=view(a),v=view(b),e=t*t*(3-2*t),p={},q={};this.yaw=u.yaw+(v.yaw-u.yaw)*e;this.pitch=u.pitch+(v.pitch-u.pitch)*e;this.turn();
  for(let i=0;i<this.n;i++){const d=(this.ln[i]+1)*.2,l=cl((t-d)/.6),k=1-(1-l)**3,w=Math.sin(l*Math.PI);this.at(i,p,A);this.at(i,q,C);const mx=(p.x+q.x)/2-this.st.x,my=(p.y+q.y)/2-this.st.y;this.x[i]=p.x+(q.x-p.x)*k-mx*w*.3;this.y[i]=p.y+(q.y-p.y)*k-my*w*.3;this.r[i]=A[i*F+6]+(C[i*F+6]-A[i*F+6])*k;this.hot[i]=l>0&&l<1?w:0;const f=p.f+(q.f-p.f)*k;this.al[i]=f>.3?1:f>0?.72:f>-.35?.4:.2;this.vx[i]=this.vy[i]=0}this.draw()}
 free(){if(!this.man)return;this.man=false;this.home.set(shape(this.mb,this.n));this.pend.fill(0);this.face(this.mb)}
 arrive(k){this.face(k);this.home.set(shape(k,this.n));this.pend.fill(0);this.yaw=this.by;this.pitch=this.bp;this.turn();const o={};for(let i=0;i<this.n;i++){this.at(i,o);this.x[i]=o.x;this.y[i]=o.y;this.r[i]=this.al[i]=this.vx[i]=this.vy[i]=0}}
 travel(path,a,st){if(st)this.st=st;if(still)return this.to(a,{now:1});
  /* ease the corners so nothing swings wide of the channel */
  path=path.flatMap((p,i)=>{const a=path[i-1],b=path[i+1];if(!a||!b)return[p];const l=Math.hypot(a[0]-p[0],a[1]-p[1]),m=Math.hypot(b[0]-p[0],b[1]-p[1]),k=Math.min(34,l*.48,m*.48),s=[p[0]+(a[0]-p[0])*k/l,p[1]+(a[1]-p[1])*k/l],e=[p[0]+(b[0]-p[0])*k/m,p[1]+(b[1]-p[1])*k/m];return[0,.2,.4,.6,.8,1].map(t=>[(1-t)*(1-t)*s[0]+2*t*(1-t)*p[0]+t*t*e[0],(1-t)*(1-t)*s[1]+2*t*(1-t)*p[1]+t*t*e[1]])});this.q=[];this.spin=0;this.ang=0;this.path=path;const L=this.pl=[0];for(let i=1;i<path.length;i++)L.push(L[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));this.nxt=a;this.by=this.bp=this.dy=0;const d=[];for(let i=0;i<this.n;i++)d.push([Math.hypot(this.x[i]-path[0][0],this.y[i]-path[0][1]),i]);d.sort((p,q)=>p[0]-q[0]).forEach(([,i],k)=>{this.pend[i]=2;this.u[i]=0;this.w[i]=k/this.n*62+R()*5})}
 step(n){const{x,y,vx,vy,r,hot,w,home,k}=this,o={},s=this.st.s,mx=this.mx,my=this.my,rad=Math.min(74,s*.5);let left=0;this.t+=n/60;
  if(this.drag==null)this.dy*=.985**n;const over=mx>-1e3&&this.o.turn!==false?1:0,cx=over?cl((mx-this.st.x)/this.W*2,-1,1):0,cyy=over?cl((my-this.st.y)/this.H*2,-1,1):0,e=1-.92**n,sway=this.o.sway===false?0:Math.sin(this.t*.5)*.03;
  this.yaw+=(this.by+this.dy+cx*.42+sway-this.yaw)*e;this.pitch+=(this.bp+cyy*.24-this.pitch)*e;if(this.spin)this.ang+=n*.05;else if(this.ang)this.ang+=(Math.round(this.ang/TAU)*TAU-this.ang)*e;if(!this.spin&&Math.abs(this.ang%TAU)<.002)this.ang=0;this.turn();
  const path=this.path,L=this.pl;
  for(let i=0;i<this.n;i++){const b=i*F;let tx,ty,K=k[i],D=.84;
   if(this.pend[i]===2){left++;if(w[i]>0){w[i]-=n;tx=x[i];ty=y[i];o.f=1}else{if(!this.u[i]){hot[i]=1}this.u[i]+=n*15;const u=this.u[i],E=L[L.length-1];if(u>=E){this.pend[i]=0;home.set(this.nxt.subarray(b,b+F),b);hot[i]=1;this.at(i,o);tx=o.x;ty=o.y}else{let j=1;while(L[j]<u)j++;const t=(u-L[j-1])/(L[j]-L[j-1]),a=path[j-1],q=path[j],dx=(q[0]-a[0])/(L[j]-L[j-1]),dy=(q[1]-a[1])/(L[j]-L[j-1]),h=this.ln[i]*this.lane;tx=a[0]+(q[0]-a[0])*t-dy*h;ty=a[1]+(q[1]-a[1])*t+dx*h;K=.44;D=.44;o.f=1;r[i]+=(.85-r[i])*.2}}}
   else{if(this.pend[i]){if(w[i]>0)w[i]-=n;else{this.pend[i]=0;home.set(this.nxt.subarray(b,b+F),b);hot[i]=1}}this.at(i,o);tx=o.x;ty=o.y;const wv=Math.sin(this.t*1.15-home[b]*2.1+home[b+1]*1.5);tx+=(tx-this.st.x)*.008*wv;ty+=(ty-this.st.y)*.008*wv;r[i]+=(home[b+6]*(1+.15*wv)*(1+o.z*.22)-r[i])*(1-.88**n)}
   for(let j=0;j<n;j++){vx[i]+=(tx-x[i])*K;vy[i]+=(ty-y[i])*K;const dx=x[i]-mx,dy=y[i]-my,d=Math.hypot(dx,dy);if(d<rad){const f=(1-d/rad)*2.1;vx[i]+=dx/(d||1)*f;vy[i]+=dy/(d||1)*f}vx[i]*=D;vy[i]*=D;x[i]+=vx[i];y[i]+=vy[i]}
   hot[i]*=.93**n;const al=o.f>.3?1:o.f>0?.72:o.f>-.35?.4:.16;this.al[i]+=(al-this.al[i])*(1-.8**n)}
  this.busy=left}
 tick(dt){for(const e of this.q)e.ms-=dt;const d=this.q.filter(e=>e.ms<=0);if(d.length){this.q=this.q.filter(e=>e.ms>0);d.forEach(e=>e.f())}if(!this.seen||!this.W||still)return;this.acc=Math.min(this.acc+dt/16.667,5);const n=this.acc|0;if(n){this.acc-=n;if(this.man)return;this.step(n);this.draw()}}
 draw(){const{g,x,y,r,home,hot,al}=this;if(!this.W)return;g.clearRect(0,0,this.W,this.H);const c=Hull.accent.map(v=>v*255|0),A=sprite('#f6f5f1'),B=sprite(`rgb(${c})`),z=(this.o.size||1)*Math.max(.95,this.st.s*.0125);
  for(let q=0;q<5;q++){g.globalAlpha=[.16,.38,.58,.8,1][q];for(let i=0;i<this.n;i++){const a=still?1:al[i],b=a<.29?0:a<.48?1:a<.69?2:a<.9?3:4;if(b!==q)continue;const h=hot[i],s=r[i]*z*this.os**.5*(1+h*.5);if(s<.22)continue;g.drawImage(home[i*F+7]>.5||h>.45?B:A,x[i]-s,y[i]-s,s*2,s*2)}}g.globalAlpha=1}
}
return{font:'800 200px Oxanium, Arial',Swarm,shape,word,view,flat,tick(dt){for(const s of all)s.tick(dt)},redraw(){for(const s of all)s.draw()}}
})();
