/* Raccoon Orbital design language 2.0.0: the working parts. Use this file exactly as it is, together with orbital.css. How to use it is in orbital-design-guide.md. Free to use under the MIT License, (c) 2026 RazberryRaccoon, https://github.com/RazberryRaccoon/raccoon-orbital */
(()=>{
/* Hull: draws a section as one physical surface.
   Everything is a cell (a polygon). Cells are plates, openings or lenses, and the gaps between them are real:
   the shader works out height, then light and shadow from that height. Light in the gaps is added per frame.
   Three passes: height -> normals, corner shade and shadow -> colour. Only the parts that change are redrawn. */
const Hull=(()=>{
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 o;
float unH(vec4 t){return (t.r*65280.+t.g*255.)/65535.*64.-48.;}
`;
/* pass 1: which cell is here, how high is it */
const GEO=HEAD+`uniform sampler2D tA;uniform float uS,uH,uG,uF;uniform int uN,uM,uE0,uW0;uniform int uL[48];uniform int uK[48];
vec4 D(int i){return texelFetch(tA,ivec2(i&511,i>>9),0);}
void main(){vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y)/uS;float d=1e9,px=1./uS,gs=1.;vec4 A=vec4(0),B=vec4(0,0,0,2);
 for(int k=0;k<uN;k++){int i=uL[k];vec4 h=D(i*3);int s=uE0+int(h.x),c=int(h.y);bool q=false;
  for(int j=0;j<c;j++){vec4 e=D(s+j);vec2 b=e.zw-e.xy,a=p-e.xy;float t=clamp(dot(a,b)/dot(b,b),0.,1.);a-=b*t;float dd=dot(a,a);if(dd<d){d=dd;gs=h.w;}
   if((e.y>p.y)!=(e.w>p.y)&&p.x<(e.z-e.x)*(p.y-e.y)/(e.w-e.y)+e.x)q=!q;}
  if(q){A=h;B=D(i*3+1);vec4 T=D(i*3+2);if(B.z<.5)A.z=max(A.z+dot(T.xy,p-T.zw),uF+2.9);break;}}
 d=sqrt(d);float g=uG*.5*gs;float cov=clamp((d-g)*uS+.5,0.,1.),h,mat=B.x;
 if(B.z>.5)h=mix(uF,A.z,smoothstep(g,g+1.4,d));
 else{float w=.9,c=B.w,u=clamp((d-g-w)/c,0.,1.);h=d<g?uF:d<g+w?mix(uF,A.z-c,(d-g)/w):A.z-c*(1.-u);}
 if(cov<=0.){float m=1e9;for(int k=0;k<uM;k++){vec4 e=D(uW0+uK[k]);vec2 b=e.zw-e.xy,a=p-e.xy;a-=b*clamp(dot(a,b)/dot(b,b),0.,1.);m=min(m,dot(a,a));}
  float wc=clamp((1.05-sqrt(m))*uS+.5,0.,1.);if(wc>0.){mat=15.;cov=wc;h=uF+1.6*wc;}}
 float v=clamp((h+48.)/64.,0.,1.)*65535.,hi=floor(v/256.);o=vec4(hi/255.,floor(v-hi*256.)/255.,B.y/255.,(mat*16.+floor(cov*15.+.5))/255.);}`;
/* pass 2: slope, corner shade, cast shadow */
const DER=HEAD+`uniform sampler2D tG;uniform float uS;uniform vec2 uLd;
float H(ivec2 q){return unH(texelFetch(tG,clamp(q,ivec2(0),textureSize(tG,0)-1),0));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);float h=H(q);
 vec2 n=-vec2(H(q+ivec2(1,0))-H(q-ivec2(1,0)),H(q-ivec2(0,1))-H(q+ivec2(0,1)))*uS*.5;vec3 N=normalize(vec3(n,1.));
 float ao=0.;for(int i=0;i<12;i++){float a=float(i)*.5236+.2;vec2 v=vec2(cos(a),sin(a));for(int j=0;j<3;j++){float r=j==0?2.5:j==1?6.5:15.;ao+=clamp((H(q+ivec2(v*r*uS))-h)/r-.05,0.,1.)*(j==2?.8:1.);}}
 ao=1.-min(ao/22.,.86);
 float sh=1.;for(int i=1;i<=16;i++){float t=float(i)*1.7;float k=H(q+ivec2(vec2(uLd.x,-uLd.y)*t*uS));sh=min(sh,1.-clamp((k-h-t*.8)/2.6,0.,1.));}
 o=vec4(N.xy*.5+.5,ao,sh);}`;
/* pass 3: materials, the lamp, and light in the gaps */
const LIT=HEAD+`uniform sampler2D tG,tD,tP,tC;uniform float uS,uH,uT,uPr,uY;uniform vec3 uAcc;uniform vec2 uLd;uniform vec4 uLamp;uniform int uN;uniform vec4 uA[72],uB[72],uC[72];
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float mx(vec3 c){return max(c.r,max(c.g,c.b));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y)/uS;vec4 G=texelFetch(tG,q,0),E=texelFetch(tD,q,0);
 int am=int(G.a*255.+.5),mat=am/16,id=int(G.b*255.+.5);float cov=float(am-mat*16)/15.;
 vec4 c0=texelFetch(tC,ivec2(id,0),0),c1=texelFetch(tC,ivec2(id,1),0),bb=texelFetch(tC,ivec2(id,2),0);
 vec2 u=(p-bb.xy)/max(bb.zw-bb.xy,vec2(1));vec3 N=vec3(E.xy*2.-1.,0);N.xy*=step(vec2(.006),abs(N.xy));N.z=sqrt(max(0.,1.-dot(N.xy,N.xy)));
 vec2 P=vec2(p.x,p.y+uY);float gr=hs(floor(P*uS)+.5)-.5,mo=vn(P*.55)-.5,lo=vn(P*.012)-.5;
 float g=dot(u,vec2(.42,.58)),t=c1.x+c1.y*g+lo*.05;
 vec3 hi=mix(vec3(.985,.985,.975),vec3(.232,.239,.249),uT),lw=mix(vec3(.70,.703,.68),vec3(.045,.048,.052),uT),cer=mix(hi,lw,t);
 vec3 b=cer;float gl=38.,ga=mix(.035,.05,uT),dif=mix(.05,1.15,uT),grain=mix(.020,.013,uT);vec2 an=vec2(1);
 if(mat==1){vec2 z=(u-.5)*vec2(1.25,1.2);b=mix(vec3(.115,.112,.108),vec3(.026,.026,.028),smoothstep(0.,.78,length(z)));gl=700.;ga=.10;dif=.25;grain=.012;}
 else if(mat==2){b=uAcc*(1.03-.12*g);gl=90.;ga=.12;dif=.16;grain=.018;}
 else if(mat==3){float br=vn(vec2(P.x*.035,P.y*2.4))*.55+vn(vec2(P.x*.012,P.y*7.))*.45-.5;float band=.5+.5*cos((u.x*.9+u.y*.35)*6.+c1.x*9.);b=mix(vec3(.50,.505,.515),vec3(.86,.86,.85),band*.75+.1)*mix(1.,.93,uT)+br*.13;gl=46.;ga=.42;dif=.35;an=vec2(1.9,.22);grain=.012;}
 else if(mat==4){vec3 k=c0.rgb;b=mix(mix(vec3(.10),vec3(.05),uT)+k*.10,mix(k*1.05,vec3(1),.35),clamp(c0.a,0.,1.));gl=300.;ga=.3;dif=.1;grain=.0;}
 else if(mat==5){float s=fract((p.x+p.y+c1.z)/44.);float w=smoothstep(.0,.012,s)*(1.-smoothstep(.5,.512,s));b=mix(vec3(.075,.066,.045),vec3(1.,.765,.12)*(1.02-.08*g),w);gl=80.;ga=.12;dif=.16;}
 else if(mat==6){b=vec3(1.,.765,.12)*(1.03-.10*g);gl=90.;ga=.12;dif=.16;}
 else if(mat==7){float s=smoothstep(.0,.02,fract((u.x+u.y*.55)*1.02+.18)-.46)*(1.-smoothstep(.0,.02,fract((u.x+u.y*.55)*1.02+.18)-.74));b=vec3(.040,.041,.045)+s*.030+(1.-u.y)*.03;gl=1500.;ga=.95;dif=.06;grain=.004;}
 else if(mat==8){b=mix(vec3(.095,.097,.10)-.035*g,vec3(.93,.93,.915)-.10*g,uT);gl=60.;ga=.07;dif=mix(.8,.05,uT);}
 else if(mat==9){b=c0.rgb*(1.03-.12*g);gl=90.;ga=.12;dif=.16;}
 if(uPr>.5){vec4 k=texelFetch(tP,q,0);if(cov>.5&&mat!=15){b=mix(b,uAcc*(1.02-.10*g),k.r);b=mix(b,mix(vec3(.075),vec3(.93),uT),k.g*.92);}}
 b+=gr*grain+mo*grain*.7;
 vec3 fl=mix(vec3(.215,.212,.205),vec3(.030,.031,.034),uT);float isF=0.;
 if(mat==15){b=mix(fl,mix(vec3(.44,.43,.41),vec3(.20,.20,.205),uT),cov*.9);isF=1.;}else{b=mix(fl,b,cov);isF=1.-cov;}
 vec3 L=normalize(vec3(uLd,1.2));float amb=mix(.46,.52,uT),nl=max(dot(N,L),0.)/L.z,s=amb*E.b+(1.-amb)*nl*mix(1.,E.a,.8);
 bool op=mat==1&&isF<.5;vec3 c=b*(op?mix(.45,1.,E.b):s);
 float eg=dot(N.xy,uLd);if(mat!=1)c+=max(eg,0.)*mix(.07,.13,uT)*E.b*(1.-isF);
 /* the lamp that follows the cursor */
 if(uLamp.z>.002){vec3 V=vec3(uLamp.xy-p,150.);float dl=dot(V.xy,V.xy),a=uLamp.z*exp(-dl/(uLamp.w*uLamp.w))*smoothstep(300.,210.,sqrt(dl));
  c+=b*a*max(dot(N,normalize(V)),0.)*dif*mix(1.,E.b,.7);
  vec3 K=normalize(normalize(vec3(V.xy*an,V.z))+vec3(0,0,1));c+=a*ga*pow(max(dot(N,K),0.),gl)*(1.-isF)*(mat==3?.7+gr*.9:1.);}
 /* light in the gaps */
 vec3 sum=vec3(0),cs=vec3(0);float co=0.,wh=0.;
 for(int i=0;i<uN;i++){vec2 a=uA[i].xy,v=uA[i].zw-a,w=p-a;float ln=length(v),k=clamp(dot(w,v)/(ln*ln+.001),0.,1.);vec2 z=w-v*k;float dd=length(z);if(dd>130.)continue;
  float r=uB[i].x-k*ln,I=uB[i].y;float pu=r<0.?exp(r/(7.+dd*.9)):max(exp(-r/uB[i].z),uB[i].w);I+=pu*uC[i].a;if(I<.003)continue;
  vec2 dr=-z/max(dd,.01);float f=isF>.5?exp(-dd/7.)*1.15:op?exp(-dd/26.)*.36:exp(-dd/13.)*.30+exp(-dd/46.)*.09;
  f+=max(dot(N.xy,dr),0.)*exp(-dd/24.)*1.25*(1.-.5*isF);f*=smoothstep(130.,84.,dd);sum+=uC[i].rgb*I*f;
  if((isF>.5||mat==1)&&uB[i].w>-.5){float e=clamp((1.25-dd)*uS+.5,0.,1.)*min(I*1.9,1.5);if(e>co){co=e;cs=uC[i].rgb;wh=pu*uC[i].a;}}}
 float m=mx(sum);if(m>.002){vec3 hu=sum/m;float lum=smoothstep(.22,.7,dot(c,vec3(.33)));c=mix(c+sum*(1.-c),mix(c,hu,clamp(1.-exp(-m*1.25),0.,1.)*.92),lum);}
 c=mix(c,mix(cs,vec3(1),clamp(wh*.8,0.,.85)),clamp(co*1.15,0.,1.));
 if(mat==4)c=mix(c,b,cov*clamp(c0.a*1.2,0.,1.));
 o=vec4(c,1);}`;

const MAT={ceramic:0,void:1,paint:2,metal:3,lens:4,stripes:5,hazard:6,glass:7,dark:8,swatch:9},still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const P={rate:1,gap:2,depth:20,angle:-30},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
let gl,pr={},cv,ok=false,theme=0,accent=rgb('#ff4b1f');const all=[];
function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}}
function boot(){try{cv=document.createElement('canvas');cv.width=cv.height=16;gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)return;
  pr={geo:prog(GEO),der:prog(DER),lit:prog(LIT)};gl.bindVertexArray(gl.createVertexArray());gl.disable(gl.DITHER);ok=true;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{pr={geo:prog(GEO),der:prog(DER),lit:prog(LIT)};gl.bindVertexArray(gl.createVertexArray());ok=true;all.forEach(h=>{h.tex=null;h.need=true})})}catch(e){console.error('Hull: '+e.message);ok=false}}
const tex=(w,h,f=gl.RGBA8)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};
const fbo=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
const bind=(u,t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
const bounds=(p,m=0)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){if(x<a)a=x;if(y<b)b=y;if(x>c)c=x;if(y>d)d=y}return[a-m,b-m,c+m,d+m]},join=(a,b)=>!a?b:!b?a:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const EB=768,WB=4096,TL=144,R=131;

class H{
 constructor(el,plan){Object.assign(this,{el,plan,cells:[],by:{},wires:[],pulses:[],glows:{},st:{},need:true,seen:false,near:false,lamp:{x:0,y:0,tx:0,ty:0,a:0,ta:0},data:new Float32Array(512*10*4),cd:new Float32Array(256*3*4),W:0,H:0});
  this.c=document.createElement('canvas');this.c.className='rk-canvas';this.c.dataset.rkOwn='';this.c.setAttribute('aria-hidden','true');el.prepend(this.c);this.g=this.c.getContext('2d',{alpha:false});all.push(this);
  new ResizeObserver(()=>requestAnimationFrame(()=>el.isConnected&&this.layout())).observe(el);
  new IntersectionObserver(([e])=>{this.near=e.isIntersecting;if(!this.near&&ok){this.free();this.c.width=this.c.height=1;this.blank=true}},{rootMargin:'70% 0px'}).observe(el);
  new IntersectionObserver(([e])=>{this.seen=e.isIntersecting}).observe(el)}
 R(s){const e=typeof s==='string'?this.el.querySelector(s):s,o=this.el.getBoundingClientRect(),r=e.getBoundingClientRect(),l=r.left-o.left,t=r.top-o.top;return{l,t,r:l+r.width,b:t+r.height,w:r.width,h:r.height,cx:l+r.width/2,cy:t+r.height/2,e}}
 RR(s){return[...this.el.querySelectorAll(s)].map(e=>this.R(e))}
 layout(){const W=this.el.clientWidth,h=this.el.clientHeight;if(!W||!h)return;const S=Math.min(devicePixelRatio||1,2,8000/Math.max(W,h));
  if(W!==this.W||h!==this.H||S!==this.S){this.W=W;this.H=h;this.S=S;var ps=this.pulses;this.pulses=[];this.free();this.c.width=Math.round(W*S);this.c.height=Math.round(h*S)}
  this.nx=Math.ceil(W/TL);this.ny=Math.ceil(h/TL);if(!this.tl||this.tl.length!==this.nx*this.ny)this.tl=new Uint8Array(this.nx*this.ny);this.small=W<=900;const cs=getComputedStyle(this.el);this.sx=parseFloat(cs.getPropertyValue('--sx'))||12;this.m=parseFloat(cs.paddingLeft);
  const q=this.plan(this);this.cells=q.cells;this.by={};this.wires=(q.wires||[]).flatMap(w=>w.slice(1).map((p,i)=>[...w[i],...p]));this.print=q.print;
  this.cells.forEach((c,i)=>{c.i=i;if(c.k)this.by[c.k]=c;const s=c.k&&this.st[c.k];c.lvl=c.lt=s&&s.lvl!=null?s.lvl:c.l||0;c.em=c.et=s&&s.em!=null?s.em:c.e||0;if(s&&s.col)c.col=s.col});
  this.paths=q.paths||{};for(const k in this.glows){const g=this.glows[k];if(g.f)g.p=g.f(this.paths)}
  this.need=true;this.onlayout&&this.onlayout(this);if(ps){ps.forEach(q=>q.done&&q.done());if(ok&&this.near&&this.warm)this.tick(0);this.warm=true}}
 free(){if(this.tex&&ok){for(const k of['geo','der','a','c','p'])gl.deleteTexture(this.tex[k]);gl.deleteFramebuffer(this.tex.fg);gl.deleteFramebuffer(this.tex.fd)}this.tex=null;this.need=true}
 alloc(){if(this.c.width<2){this.c.width=Math.round(this.W*this.S);this.c.height=Math.round(this.H*this.S)}const w=this.c.width,h=this.c.height,t=this.tex={geo:tex(w,h),der:tex(w,h),a:tex(512,10,gl.RGBA32F),c:tex(256,3,gl.RGBA32F)};t.fg=fbo(t.geo);t.fd=fbo(t.der);
  if(this.print){const k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d');g.scale(this.S,this.S);this.print(g);t.p=tex(w,h);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,k);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);k.width=0}
  if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}}
 pack(){const d=this.data;let e=0;this.cells.forEach((c,i)=>{c.bb=bounds(c.p);const v=c.v||c.m==='void';d.set([e,c.p.length,v?(c.lvl<=-20?Math.min(c.lvl,-P.depth-2):c.lvl):Math.max(c.lvl,2.9-P.depth),c.gs||1],i*12);d.set([MAT[c.m||'ceramic'],i,v?1:0,c.c||2.2],i*12+4);d.set(c.tilt||[0,0,0,0],i*12+8);c.p.forEach((p,j)=>{const n=c.p[(j+1)%c.p.length];d.set([p[0],p[1],n[0],n[1]],(EB+e+j)*4)});e+=c.p.length});
  this.wires.forEach((w,i)=>d.set(w,(WB+i)*4));if(EB+e>WB||this.cells.length>255)console.error('Raccoon Orbital: too many parts in one hull section. Split it into two.',this.cells.length);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex.a);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,512,10,gl.RGBA,gl.FLOAT,d);this.packC()}
 packC(){const d=this.cd;this.cells.forEach((c,i)=>{d.set([...(c.col||accent),c.em],i*4);d.set([c.t??.1,c.gr??.24,c.off||0,0],(256+i)*4);d.set(c.bb,(512+i)*4)});gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex.c);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,3,gl.RGBA,gl.FLOAT,d)}
 sc(r){const S=this.S,w=this.c.width,h=this.c.height,x0=Math.max(0,Math.floor(r[0]*S)),y0=Math.max(0,Math.floor(r[1]*S)),x1=Math.min(w,Math.ceil(r[2]*S)),y1=Math.min(h,Math.ceil(r[3]*S));return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null}
 bake(r){const{c,S,tex:t}=this,w=c.width,h=c.height,G=pr.geo;gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h);gl.useProgram(G.p);bind(G.u.tA,t.a,0);gl.uniform1f(G.u.uS,S);gl.uniform1f(G.u.uH,h);gl.uniform1f(G.u.uG,P.gap);gl.uniform1f(G.u.uF,-P.depth);gl.uniform1i(G.u.uE0,EB);gl.uniform1i(G.u.uW0,WB);gl.bindFramebuffer(gl.FRAMEBUFFER,t.fg);
  const Z=200;for(let y=Math.max(0,r[1]);y<Math.min(this.H,r[3]);y+=Z)for(let x=Math.max(0,r[0]);x<Math.min(this.W,r[2]);x+=Z){const b=[x,y,Math.min(x+Z,r[2]),Math.min(y+Z,r[3])],s=this.sc(b);if(!s)continue;const T=[b[0]-1,b[1]-1,b[2]+1,b[3]+1],L=[],K=[];
   for(let i=this.cells.length;i--;)if(hit(this.cells[i].bb,T))L.push(i);this.wires.forEach((e,i)=>{if(hit([Math.min(e[0],e[2])-2,Math.min(e[1],e[3])-2,Math.max(e[0],e[2])+2,Math.max(e[1],e[3])+2],T))K.push(i)});
   gl.uniform1i(G.u.uN,Math.min(L.length,48));gl.uniform1iv(G.u.uL,L.slice(0,48));gl.uniform1i(G.u.uM,Math.min(K.length,48));if(K.length)gl.uniform1iv(G.u.uK,K.slice(0,48));gl.scissor(s[0],h-s[1]-s[3],s[2],s[3]);gl.drawArrays(gl.TRIANGLES,0,3)}
  const D=pr.der,s=this.sc([r[0]-30,r[1]-30,r[2]+30,r[3]+30]);if(!s)return;gl.useProgram(D.p);bind(D.u.tG,t.geo,0);gl.uniform1f(D.u.uS,S);const a=P.angle*Math.PI/180;gl.uniform2f(D.u.uLd,Math.sin(a),-Math.cos(a));gl.bindFramebuffer(gl.FRAMEBUFFER,t.fd);gl.scissor(s[0],h-s[1]-s[3],s[2],s[3]);gl.drawArrays(gl.TRIANGLES,0,3)}
 /* only the tiles that changed are drawn, each with just the lights that reach it */
 mark(r,m=0){if(!r)return;const n=this.nx,c=this.ny,a=Math.max(0,(r[0]-m)/TL|0),b=Math.max(0,(r[1]-m)/TL|0),x=Math.min(n-1,(r[2]+m)/TL|0),y=Math.min(c-1,(r[3]+m)/TL|0);if(r[2]+m<0||r[3]+m<0)return;for(let j=b;j<=y;j++)for(let i=a;i<=x;i++)this.tl[j*n+i]=1;this.any=true}
 draw(L){const{c,S,tex:t,nx,ny,tl}=this,w=c.width,h=c.height,G=pr.lit,u=G.u,runs=[],bx=L.map(e=>[Math.min(e[0],e[2])-R,Math.min(e[1],e[3])-R,Math.max(e[0],e[2])+R,Math.max(e[1],e[3])+R]);gl.enable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(G.p);bind(u.tG,t.geo,0);bind(u.tD,t.der,1);bind(u.tC,t.c,2);bind(u.tP,t.p||t.c,3);
  gl.uniform1f(u.uPr,t.p?1:0);gl.uniform1f(u.uS,S);gl.uniform1f(u.uH,h);gl.uniform1f(u.uT,theme);gl.uniform1f(u.uY,this.el.offsetTop%997);gl.uniform3fv(u.uAcc,accent);const a=P.angle*Math.PI/180;gl.uniform2f(u.uLd,Math.sin(a),-Math.cos(a));gl.uniform4f(u.uLamp,this.lamp.x,this.lamp.y,this.lamp.a,this.lampR||190);
  for(let y=0;y<ny;y++){let run=null;for(let x=0;x<nx;x++){if(!tl[y*nx+x]){run=null;continue}const q=[x*TL,y*TL,(x+1)*TL,(y+1)*TL],m=[];for(let i=0;i<L.length&&m.length<72;i++)if(hit(bx[i],q))m.push(i);const k=m.join();if(run&&run.k===k)run.q[2]=q[2];else runs.push(run={q,m,k})}}
  let last=null;for(const e of runs){const s=e.s=this.sc(e.q);if(!s)continue;if(e.k!==last){last=e.k;gl.uniform1i(u.uN,e.m.length);if(e.m.length){const f=(a,b)=>{const o=new Float32Array(e.m.length*4);e.m.forEach((i,j)=>{for(let k=a;k<b;k++)o[j*4+k-a]=L[i][k]});return o};gl.uniform4fv(u.uA,f(0,4));gl.uniform4fv(u.uB,f(4,8));gl.uniform4fv(u.uC,f(8,12))}}
   gl.scissor(s[0],h-s[1]-s[3],s[2],s[3]);gl.drawArrays(gl.TRIANGLES,0,3)}
  const o=cv.height-h;for(const{s}of runs)if(s)this.g.drawImage(cv,s[0],o+s[1],s[2],s[3],s[0],s[1],s[2],s[3]);tl.fill(0);this.any=false}
 /* light: a pulse runs along a path; a glow stays on one */
 send(p,o={}){if(!p||p.length<2){o.done&&o.done();return}if(still||!ok){o.done&&o.done();return}const s=[];let L=0;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(l<.5)continue;s.push({a:p[i-1],b:p[i],o:L,l});L+=l}
  const q={s,L,h:o.from||0,v:o.speed??2.5,tail:o.tail||110,w:o.power||1.15,col:o.col,done:o.done,loop:o.loop,wait:o.wait||0};this.pulses.push(q);return q}
 glow(k,f,l,col,now){const g=this.glows[k]||(this.glows[k]={v:0});if(f){g.f=typeof f==='function'?f:()=>f;g.p=g.f(this.paths)}g.to=l;if(col!==undefined)g.col=col;if(now||still)g.v=l;g.dirty=true;return g}
 set(k,o){const s=this.st[k]||(this.st[k]={}),c=this.by[k];if(!ok)this.need=true;if('em'in o){s.em=o.em;if(c)c.et=o.em}if('lvl'in o){s.lvl=o.lvl;if(c)c.lt=o.lvl}if('col'in o){s.col=o.col;if(c){c.col=o.col;this.cdirty=join(this.cdirty,bounds(c.p,R))}}}
 move(k,p,off){const c=this.by[k];if(!c)return;if(!ok)this.need=true;const o=c.bb||bounds(c.p);c.p=p;if(off!=null)c.off=off;c.bb=bounds(p);this.geo=join(this.geo,join(o,c.bb))}
 /* move several parts under a fixed frame: only what shows through needs redrawing */
 shift(r,o){for(const k in o){const c=this.by[k];if(c){c.p=o[k];c.bb=bounds(c.p)}}if(!ok)this.need=true;this.geo=join(this.geo,r)}
 /* swap what a part is made of */
 remake(k,m,t){const c=this.by[k];if(!c||c.m===m)return;c.m=m;if(t!=null)c.t=t;if(!ok)this.need=true;this.geo=join(this.geo,c.bb||bounds(c.p))}
 tick(dt){if(!this.W||!ok||!this.near)return;const all4=[0,0,this.W,this.H];if(!this.tex){this.alloc();this.need=true}
  if(this.need){this.pack();this.bake(all4);this.need=false;this.geo=null;this.mark(all4)}
  let lv=null,em=false;for(const c of this.cells){if(c.lvl!==c.lt){const d=c.lt-c.lvl;c.lvl=Math.abs(d)<.05||still?c.lt:c.lvl+d*(1-Math.exp(-dt/(d<0?26:60)));lv=join(lv,c.bb)}if(c.em!==c.et){const d=c.et-c.em;c.em=Math.abs(d)<.01||still?c.et:c.em+d*(1-Math.exp(-dt/(d>0?28:130)));em=true;this.mark(c.bb,R)}}
  const ge=join(this.geo,lv);if(ge){this.pack();const r=[ge[0]-8,ge[1]-8,ge[2]+8,ge[3]+8];this.bake(r);this.mark(r,34);this.geo=null}else if(em||this.cdirty)this.packC();this.mark(this.cdirty);this.cdirty=null;
  const L=[],seg=(p,f)=>{for(let i=1;i<p.length;i++)f(p[i-1],p[i])};
  for(const c of this.cells)if(c.m==='lens'&&c.p.length>3&&c.em>.02&&!c.hid){const b=c.bb,k=c.col||accent,x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;seg(c.ax||(b[3]-b[1]>b[2]-b[0]?[[x,b[1]+4],[x,b[3]-4]]:[[b[0]+4,y],[b[2]-4,y]]),(p,q)=>L.push([...p,...q,-1e4,c.em*.75,1,-1,...k,0]))}
  for(const k in this.glows){const g=this.glows[k];if(g.v!==g.to){const d=g.to-g.v;g.v=Math.abs(d)<.004?g.to:g.v+d*(1-Math.exp(-dt/(d>0?90:240)));g.dirty=true}if(!g.p)continue;if(g.dirty){if(g.o&&g.o!==g.p)seg(g.o,(p,q)=>this.mark(bounds([p,q]),R));seg(g.p,(p,q)=>this.mark(bounds([p,q]),R));g.o=g.p;g.dirty=false}if(g.v>.004)seg(g.p,(p,q)=>L.push([...p,...q,-1e4,g.v,1,0,...(g.col||accent),0]))}
  const was=this.pulses;this.pulses=[];const live=was.filter(q=>{if(q.r)q.r.forEach(r=>this.mark(r));q.r=null;if(q.dead)return false;if(q.wait>0){q.wait-=dt;return true}q.h+=q.v*dt;if(q.h>=q.L){if(q.loop){q.h-=q.L}else if(q.done){const f=q.done;q.done=null;f(q.h-q.L)}}
   /* only the lit stretch of the path is sent on: from the end of the tail to just past the head */
   const T=q.tail*4,o=[],add=(e,h)=>{const a=Math.max(0,(h-T-e.o)/e.l),b=Math.min(1,(h+60-e.o)/e.l);if(b<=a)return;const A=[e.a[0]+(e.b[0]-e.a[0])*a,e.a[1]+(e.b[1]-e.a[1])*a],B=[e.a[0]+(e.b[0]-e.a[0])*b,e.a[1]+(e.b[1]-e.a[1])*b];L.push([...A,...B,h-e.o-a*e.l,0,q.tail,0,...(q.col||accent),q.w]);const r=bounds([A,B],R);o.push(r);this.mark(r)};
   for(const e of q.s){add(e,q.h);if(q.loop){add(e,q.h+q.L);add(e,q.h-q.L)}}q.r=o;return q.loop||q.h<q.L+T});this.pulses=live.concat(this.pulses);
  const l=this.lamp;if(Math.abs(l.tx-l.x)+Math.abs(l.ty-l.y)>.4||l.a!==l.ta){const o=l.a>0?[l.x-300,l.y-300,l.x+300,l.y+300]:null,e=1-Math.exp(-dt/55);if(l.a<.02){l.x=l.tx;l.y=l.ty}l.x+=(l.tx-l.x)*e;l.y+=(l.ty-l.y)*e;const d=l.ta-l.a;l.a=Math.abs(d)<.005?l.ta:l.a+d*(1-Math.exp(-dt/140));this.mark(o);this.mark([l.x-300,l.y-300,l.x+300,l.y+300])}
  if(this.full)this.mark(all4);if(this.any&&(this.seen||this.blank)){this.draw(L);this.full=this.blank=false}}
 flat(){const g=this.g,S=this.S,d=theme>.5,C={ceramic:d?'#222427':'#e4e4df',void:'#0d0d0e',glass:'#111',metal:'#9a9b9d',dark:d?'#ecece8':'#17181a',stripes:'#c9971c',hazard:'#ffc31f'};g.setTransform(S,0,0,S,0,0);for(const c of this.cells){g.beginPath();c.p.forEach(p=>g.lineTo(...p));g.closePath();const k=c.m||'ceramic',h=(c.col||accent).map(v=>v*255|0);g.fillStyle=k==='lens'&&c.et<.5?'#151516':C[k]||`rgb(${h})`;g.fill();g.lineWidth=3;g.strokeStyle=d?'#050506':'#2a2a28';g.stroke()}g.setTransform(1,0,0,1,0,0);if(this.print){const k=document.createElement('canvas');k.width=this.c.width;k.height=this.c.height;const q=k.getContext('2d');q.scale(S,S);this.print(q);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.fillStyle=`rgb(${accent.map(v=>v*255|0)})`;q.fillRect(0,0,k.width,k.height);g.drawImage(k,0,0)}}
}
boot();
return{H,P,rgb,still,bounds,get ok(){return ok},get accent(){return accent},all,
 make:(el,plan)=>new H(el,plan),
 params(o){Object.assign(P,o);all.forEach(h=>h.need=true)},
 look(o){if('dark'in o)theme=o.dark?1:0;if(o.accent)accent=rgb(o.accent);all.forEach(h=>{h.cdirty=[0,0,h.W,h.H];h.full=true;if(!ok)h.need=true})},
 tick(dt){dt*=P.rate;for(const h of all){if(ok)h.tick(dt);else if(h.need&&h.W&&h.near){h.flat();h.need=false}}}}
})();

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
 constructor(cv,o={}){const n=this.n=o.n||1300;Object.assign(this,{cv,g:cv.getContext('2d'),o,W:0,H:0,t:R()*9,yaw:0,pitch:0,yt:0,pt:0,fk:1,ex:0,by:0,bp:0,dy:0,mx:-9e3,my:-9e3,spin:0,ang:0,seen:false,q:[],ox:0,oy:0,os:1,acc:0});
  for(const k of['x','y','vx','vy','r','hot','w','u','al'])this[k]=new Float32Array(n);this.home=new Float32Array(n*F);this.nxt=null;this.pend=new Uint8Array(n);this.k=Float32Array.from({length:n},()=>.05+.05*R());this.ln=Float32Array.from({length:n},()=>R()*2-1);
  this.home.set(shape(o.start||'ball',n));new ResizeObserver(()=>this.fit()).observe(cv);new IntersectionObserver(([e])=>{this.seen=e.isIntersecting;if(this.seen)this.draw()}).observe(cv);
  const hv=o.host||cv.parentElement,see=e=>{const r=cv.getBoundingClientRect();this.mx=e.clientX-r.left;this.my=e.clientY-r.top};hv.addEventListener('pointerdown',see);hv.addEventListener('pointermove',e=>{see(e);if(this.drag!=null){this.dy+=(e.clientX-this.drag)*.011;this.drag=e.clientX}});
  if(o.turn){hv.addEventListener('pointerdown',e=>{this.drag=e.clientX;hv.setPointerCapture&&hv.setPointerCapture(e.pointerId)});for(const k of['pointerup','pointercancel'])hv.addEventListener(k,()=>this.drag=null)}
  for(const k of['pointerleave','pointercancel'])hv.addEventListener(k,()=>{this.mx=this.my=-9e3});all.push(this);this.fit()}
 fit(){const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h||(w===this.W&&h===this.H))return;const first=!this.W;this.W=w;this.H=h;const q=Math.min(devicePixelRatio||1,2);this.cv.width=w*q;this.cv.height=h*q;this.g.setTransform(q,0,0,q,0,0);if(!this.stage)this.st={x:w/2,y:h/2,s:Math.min(w/3.05,h/2.35)};else this.st=this.stage(w,h);this.narrow();if(first||still)this.snap();this.draw()}
 /* a word or picture that is wider than its window is shrunk until it fits */
 narrow(){this.fk=this.ex&&this.st&&!this.stage?Math.min(1,this.W*.47/(this.ex*this.st.s)):1}
 at(i,o,H=this.home){const b=i*F,x=H[b],y=H[b+1],z=H[b+2],{cy,sy,cp,sp}=this,s=this.st.s*this.os*this.fk;let X=x*cy+z*sy,Z=-x*sy+z*cy;const Y=y*cp-Z*sp;Z=y*sp+Z*cp;const nx=H[b+3],ny=H[b+4],nz=H[b+5];o.f=ny*sp+(-nx*sy+nz*cy)*cp;const p=1/(1-Z*.16);if(this.ang){const c=Math.cos(this.ang),q=Math.sin(this.ang),k=X;X=k*c-Y*q;o.y=this.st.y+this.oy-(k*q+Y*c)*s*p}else o.y=this.st.y+this.oy-Y*s*p;o.x=this.st.x+this.ox+X*s*p;o.z=Z;return o}
 turn(){this.cy=Math.cos(this.yaw);this.sy=Math.sin(this.yaw);this.cp=Math.cos(this.pitch);this.sp=Math.sin(this.pitch)}
 snap(){this.yaw=this.by+this.dy;this.pitch=this.bp;this.turn();const o={};for(let i=0;i<this.n;i++){this.at(i,o);this.x[i]=o.x;this.y[i]=o.y;this.r[i]=this.home[i*F+6];this.vx[i]=this.vy[i]=0}}
 face(k,v=view(k)){this.by=v.yaw;this.bp=v.pitch;this.dy=0}
 /* change what they are building. from: where the light came in, so the nearest dots move first */
 to(a,o={}){this.q=this.q.filter(e=>e.keep);this.ex=0;if(typeof a!=='string')for(let i=0;i<a.length;i+=F)this.ex=Math.max(this.ex,Math.abs(a[i]));this.narrow();if(typeof a==='string'){this.face(a,o.view);a=shape(a,this.n)}else if(!o.hold){this.by=this.bp=this.dy=0}this.spin=0;this.ang%=TAU;this.angT=0;
  if(still||o.now){this.home.set(a);this.pend.fill(0);this.ang=0;this.st&&this.snap();return this.draw()}
  this.nxt=a;const v=o.speed||17,f=o.from;for(let i=0;i<this.n;i++){this.pend[i]=1;this.w[i]=(f?Math.hypot(this.x[i]-f[0],this.y[i]-f[1])/v:0)+R()*(o.mess??7)}}
 /* gather into a ball, then become the next thing */
 become(k,o={}){if(still)return this.to(k,{now:1});const s=o.view||view(k);this.to(shape('ball',this.n),{from:o.from,speed:26,mess:3,hold:1});this.after(300+(o.from?170:0),()=>{typeof k==='string'?this.to(k,{from:[this.st.x,this.st.y],speed:14,mess:8,view:o.view}):this.to(k,{from:[this.st.x,this.st.y],speed:14})});this.by=s.yaw;this.bp=s.pitch;this.dy=0}
 wait(){this.to(shape('ring',this.n),{mess:10});this.spin=1}
 after(ms,f,keep){this.q.push({ms,f,keep})}
 kick(x,y,s=1){if(still)return;for(let i=0;i<this.n;i++){const dx=this.x[i]-x,dy=this.y[i]-y,d=Math.hypot(dx,dy)||1,f=s*Math.exp(-d/120)*3;this.vx[i]+=dx/d*f;this.vy[i]+=dy/d*f;this.hot[i]=Math.max(this.hot[i],Math.exp(-d/90)*s)}}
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
 draw(){const{g,x,y,r,home,hot,al}=this;if(!this.W)return;g.clearRect(0,0,this.W,this.H);const c=Hull.accent.map(v=>v*255|0),A=sprite('#f6f5f1'),B=sprite(`rgb(${c})`),z=(this.o.size||1)*Math.max(.95,this.st.s*this.fk*.0125);
  for(let q=0;q<5;q++){g.globalAlpha=[.16,.38,.58,.8,1][q];for(let i=0;i<this.n;i++){const a=still?1:al[i],b=a<.29?0:a<.48?1:a<.69?2:a<.9?3:4;if(b!==q)continue;const h=hot[i],s=r[i]*z*this.os**.5*(1+h*.5);if(s<.22)continue;g.drawImage(home[i*F+7]>.5||h>.45?B:A,x[i]-s,y[i]-s,s*2,s*2)}}g.globalAlpha=1}
}
return{font:'800 200px Oxanium, Arial',MODEL,FLAT,face,box,mir,mix,loft,Swarm,shape,word,view,flat,tick(dt){for(const s of all)s.tick(dt)},redraw(){for(const s of all)s.draw()}}
})();

/* ============================================================
   Parts. Reads the page, turns every element marked data-rk into a real part of the hull, and looks after it.
   ============================================================ */
const $=(s,e=document)=>typeof s==='string'?e.querySelector(s):s,$$=(s,e=document)=>[...e.querySelectorAll(s)];
const still=Hull.still,B=24,bb=Hull.bounds,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t*t*(3-2*t),glide=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const make=(tag,cls,html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e},own=e=>{e.dataset.rkOwn='';return e};
const emit=(el,n,detail)=>el.dispatchEvent(new CustomEvent('rk:'+n,{detail,bubbles:true,cancelable:true})),esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
let count=0;const uid=()=>'p'+ ++count+'_',secs=[],parts=new WeakMap(),kinds={},inners={};
const timers=[],after=(ms,f)=>{const t={ms:still?0:ms,f};timers.push(t);return t},drop=t=>{const i=timers.indexOf(t);if(i>=0)timers.splice(i,1)},once=f=>{let d=false;return(...a)=>{if(!d){d=true;f(...a)}}};
const attr=(e,k,v)=>{if(e.getAttribute(k)!==String(v))e.setAttribute(k,v)};

/* ---------- geometry: everything is straight lines and 45 degree cuts ---------- */
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],GONE=[[-60,-60],[-59,-60],[-59,-59]];
const cut=(l,t,r,b,{tl=0,tr=0,br=0,bl=0}={})=>[...(tl?[[l,t+tl],[l+tl,t]]:[[l,t]]),...(tr?[[r-tr,t],[r,t+tr]]:[[r,t]]),...(br?[[r,b-br],[r-br,b]]:[[r,b]]),...(bl?[[l+bl,b],[l,b-bl]]:[[l,b]])];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),plen=p=>p.slice(1).reduce((s,q,i)=>s+dist(q,p[i]),0),shut=p=>[...p,p[0]];
const piece=(p,l)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const d=dist(p[i],p[i-1]);if(l<=d){const k=d?l/d:0;o.push([lerp(p[i-1][0],p[i][0],k),lerp(p[i-1][1],p[i][1],k)]);return o}o.push(p[i]);l-=d}return o};
const both=(p,i)=>{const q=[...p.slice(i),...p.slice(0,i)],a=shut(q),b=a.slice().reverse(),h=plen(a)/2;return[piece(a,h),piece(b,h)]};
/* keep only what lies inside a convex outline */
const clip=(p,R)=>{let o=p;for(let i=0;i<R.length&&o.length;i++){const a=R[i],b=R[(i+1)%R.length],s=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),n=[];o.forEach((q,j)=>{const r=o[(j+1)%o.length],u=s(q),v=s(r);if(u>=0)n.push(q);if((u>0&&v<0)||(u<0&&v>0)){const t=u/(u-v);n.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t])}});o=n}return o.length>2?o:GONE};
const css=(p,q)=>`polygon(${p.map(v=>(v[0]-q.l).toFixed(1)+'px '+(v[1]-q.t).toFixed(1)+'px')})`;
/* the part of an outline on one side of the 45 degree line x + y = k, and where that line crosses it */
const half=(p,k,s)=>{const n=[];p.forEach((q,i)=>{const r=p[(i+1)%p.length],u=s*(q[0]+q[1]-k),v=s*(r[0]+r[1]-k);if(u>=0)n.push(q);if((u>0&&v<0)||(u<0&&v>0)){const t=u/(u-v);n.push([lerp(q[0],r[0],t),lerp(q[1],r[1],t)])}});return n.length>2?n:null};
const hits=(p,k)=>{const o=[];p.forEach((q,i)=>{const r=p[(i+1)%p.length],u=q[0]+q[1]-k,v=r[0]+r[1]-k;if((u>=0)!==(v>=0)){const t=u/(u-v);o.push([lerp(q[0],r[0],t),lerp(q[1],r[1],t)])}});return o.sort((a,b)=>a[0]-b[0])};
/* a lamp always touches a gap, because that is where its light goes */
const LN={m:'lens',c:1.2,gs:.6},lensR=(k,x,y)=>({k,p:cut(x-12,y-14,x,y+14,{tl:7,bl:7}),...LN}),lensB=(k,x,y)=>({k,p:cut(x-15,y-12,x+15,y,{tl:7,tr:7}),...LN}),lensT=(k,x,y)=>({k,p:cut(x-15,y,x+15,y+12,{bl:7,br:7}),...LN});
const slot=q=>rect(q.l,q.cy-5,q.r,q.cy+5),knob=(q,v)=>{const x=q.l+12+v*(q.w-24);return cut(x-12,q.cy-17,x+12,q.cy+17,{tl:7,br:7})};
const spine=h=>[[h.sx,0],[h.sx,h.H]];
/* a part you can drag keeps the finger, so the page does not scroll away under it */
const keep=el=>{if(el.rkKeep)return;el.rkKeep=1;el.classList.add('rk-grab');el.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})};
const amber=()=>{const[r,g,b]=Hull.accent;return r>.8&&g>.55&&b<.4?[1,.25,.1]:[1,.70,.05]};

/* ---------- a section of hull ---------- */
const TONES=[.02,.13,.07,.19,.10,.16,.04,.22],tone=(c,el)=>el.dataset.tone?+el.dataset.tone:TONES[c.sec.n++%8];
class Sec{
 constructor(el){this.el=el;this.on=[];this.watched=new WeakSet;this.ro=new ResizeObserver(()=>this.soon());secs.push(this);this.h=Hull.make(el,h=>this.plan(h));this.h.onlayout=()=>{for(const p of this.on)p.fit&&p.fit();this.sync()}}
 soon(){if(!this.q)this.q=requestAnimationFrame(()=>{this.q=0;if(this.h.W&&this.el.isConnected)this.h.layout()})}
 sync(){for(const p of this.on)p.sync&&p.sync()}
 plan(h){const was=this.on,c={h,sec:this,seen:new Set,cells:[{p:rect(-B,0,h.W+B,h.H),t:.12},{p:rect(-B,0,h.sx,h.H),t:.42}],wires:[],prints:[]};this.on=[];this.n=0;this.net=null;line(c,spine(h));line(c,[[h.sx,0],[h.W,0]]);line(c,[[h.sx,h.H],[h.W,h.H]]);
  walk(this.el,c);
  /* a part that is hidden or removed takes its light with it, and gets it back when it returns */
  for(const p of was)if(!this.on.includes(p)){p.dim={};for(const k in h.glows){const n=+(/^p(\d+)_/.exec(k)||[])[1];if(n>p.id0&&n<=p.id1&&h.glows[k].to>0){p.dim[k]=h.glows[k].to;h.glow(k,null,0)}}}
  for(const p of this.on)if(p.dim){for(const k in p.dim)h.glow(k,null,p.dim[k]);p.dim=null}
  const k=c.prints.map(p=>p.key).join('|');if(k!==this.pk){this.pk=k;h.free()}this.segs=c.wires;
  return{cells:c.cells,wires:c.wires.slice(0,1000),print:c.prints.length?g=>c.prints.forEach(p=>{g.save();p.f(g);g.restore()}):undefined}}
 tick(dt){if(this.h.W)for(const p of this.on)p.tick&&p.tick(dt)}
}
const line=(c,p)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],W=c.h.W+1;if(dist(a,b)<1||(a[0]>W&&b[0]>W)||a[0]<-50)continue;const k=[a,b].map(q=>q.map(v=>Math.round(v)).join()).sort().join('|');if(!c.seen.has(k)){c.seen.add(k);c.wires.push([a,b])}}};
const partOf=t=>{const el=$(t);if(!el)return null;const p=parts.get(el);if(p)return p;const s=el.closest('[data-rk]');return s&&s!==el?partOf(s):null};
const part=(el,sec)=>{let p=parts.get(el);if(!p){const k=el.dataset.rk,F=kinds[k];if(!F){if(!el.rkWarn){el.rkWarn=1;console.warn(`Raccoon Orbital: there is no part called "${k}".`,el)}return null}const id0=count;p=F(el,sec);p.id0=id0;p.id1=count;p.el=el;p.sec=sec;parts.set(el,p)}p.sec=sec;return p};
function walk(root,c){for(const e of root.children){if(!e.dataset||e.dataset.rkOwn!=null)continue;if(e.dataset.rk==null){walk(e,c);continue}const p=part(e,c.sec);if(!p){walk(e,c);continue}const r=c.h.R(e);if(r.w<1||r.h<1)continue;const s=c.sec;s.on.push(p);if(!s.watched.has(e)){s.watched.add(e);s.ro.observe(e)}p.plan&&p.plan(c,r);if(!p.shut)walk(e,c)}}
/* the outline a box gets on the hull. Boxes that reach an edge of the hull run past it, so no gap shows at the edge of the screen */
const box=(c,r)=>{const{h,q}=c;if(c.reg)return clip(rect(r.l<q.l+3?q.l-2:r.l,r.t<q.t+3?q.t-2:r.t,r.r>q.r-3?q.r+2:r.r,r.b>q.b-3?q.b+2:r.b),c.reg);return rect(r.l<h.sx+3?h.sx:r.l,r.t<3?0:r.t,r.r>h.W-3?h.W+B:r.r,r.b>h.H-3?h.H:r.b)};

/* ---------- light: it finds its own way through the gaps ---------- */
function net(s){if(s.net)return s.net;const N=[],A=[],near=p=>{for(let i=0;i<N.length;i++)if(Math.abs(N[i][0]-p[0])<1.6&&Math.abs(N[i][1]-p[1])<1.6)return i;N.push(p);A.push([]);return N.length-1},E=s.segs.map(q=>[near(q[0]),near(q[1])]),had=new Set;
 for(const[a,b]of E){if(a===b)continue;const p=N[a],q=N[b],dx=q[0]-p[0],dy=q[1]-p[1],L=dx*dx+dy*dy,on=[];N.forEach((n,i)=>{const t=((n[0]-p[0])*dx+(n[1]-p[1])*dy)/L;if(t>-.002&&t<1.002&&Math.hypot(p[0]+dx*t-n[0],p[1]+dy*t-n[1])<1.6)on.push([t,i])});on.sort((u,v)=>u[0]-v[0]);
  for(let i=1;i<on.length;i++){const u=on[i-1][1],v=on[i][1],k=Math.min(u,v)+'_'+Math.max(u,v);if(u===v||had.has(k))continue;had.add(k);const l=dist(N[u],N[v]);A[u].push([v,l]);A[v].push([u,l])}}
 return s.net={N,A}}
function spread(s,from,far=1e9){const{N,A}=net(s),D=N.map(()=>1e9),V=N.map(()=>-1),Q=[];let e=null;N.forEach((p,a)=>A[a].forEach(([b,l])=>{if(b<a)return;const q=N[b],t=cl(((from[0]-p[0])*(q[0]-p[0])+(from[1]-p[1])*(q[1]-p[1]))/(l*l)),d=Math.hypot(lerp(p[0],q[0],t)-from[0],lerp(p[1],q[1],t)-from[1]);if(!e||d<e.d-.01)e={d,a,b,t,l,p:[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]}}));
 if(!e)return null;D[e.a]=e.t*e.l;D[e.b]=(1-e.t)*e.l;Q.push(e.a,e.b);while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(D[Q[i]]<D[Q[m]])m=i;const u=Q.splice(m,1)[0];if(D[u]>far)break;for(const[v,l]of A[u])if(D[u]+l<D[v]-.001){D[v]=D[u]+l;V[v]=u;if(!Q.includes(v))Q.push(v)}}return{N,A,D,V,e}}
function route(s,from,goals){const r=spread(s,from);if(!r||r.e.d>70)return null;const{N,D,V,e}=r;let g=-1;N.forEach((p,i)=>{if(D[i]<1e9&&goals.some(q=>Math.abs(q[0]-p[0])<2.5&&Math.abs(q[1]-p[1])<2.5)&&(g<0||D[i]<D[g]))g=i});if(g<0)return null;const o=[];for(let i=g;i>=0;i=V[i])o.unshift(N[i]);return[...(dist(e.p,o[0])>.5?[e.p]:[]),...o]}
const spot=t=>{const el=$(t),p=el&&partOf(el);if(!p)return null;if(p.at)return{sec:p.sec,at:p.at};const r=p.sec.h.R(el);return{sec:p.sec,at:[r.cx,r.b]}};
/* send light from one part to another. Resolves when it gets there, or straight away if light cannot be shown */
function send(from,to,o={}){const a=spot(from),b=partOf(to);return new Promise(res=>{const end=once(()=>res(b)),p=[];if(!a||!b||!b.outline||still||!Hull.ok)return end();const go=(s,path,f)=>{if(!path||path.length<2)return f();const L=plen(path),v=Math.max(2.5,L/460);f=once(f);s.h.send(path,{speed:v,...o,done:f});after(L/v+450,f)};b.from=null;
  if(a.sec===b.sec){const q=route(a.sec,a.at,b.outline());if(q)b.from=q[q.length-1];return go(a.sec,q,end)}
  const l=secs.filter(s=>s.h.W).sort((x,y)=>x.el.compareDocumentPosition(y.el)&4?-1:1),i=l.indexOf(a.sec),j=l.indexOf(b.sec),dn=j>i,S=l.slice(Math.min(i,j),Math.max(i,j)+1);if(!dn)S.reverse();
  S.forEach((s,k)=>{const h=s.h,A=[h.sx,dn?0:h.H],Z=[h.sx,dn?h.H:0];p.push([s,k===0?route(s,a.at,[Z]):k===S.length-1?route(s,A,b.outline()):[A,Z]])});const q=p[p.length-1][1];if(q)b.from=q[q.length-1];const next=()=>{const n=p.shift();n?go(n[0],n[1],next):end()};next()})}
/* light reaches an outline, splits, and runs both ways round it */
const ring=(b,o)=>{const p=b.outline&&b.outline(),h=b.sec.h;if(!p||p[0][0]<-50)return;let i=0,d=1e9;if(b.from)p.forEach((q,j)=>{const e=dist(q,b.from);if(e<d){d=e;i=j}});both(p,i).forEach(q=>h.send(q,{tail:90,...o}))};
const glint=(b,v=.5,ms=520)=>{const k=(b.id||(b.id=uid()))+'ring';b.sec.h.glow(k,()=>{const p=b.outline();return p?shut(p):[]},v);after(ms,()=>b.sec.h.glow(k,null,0))};
/* light spreads through every gap from wherever it starts */
function ripple(s,from,reach=420){const r=spread(s,from,1100);if(!r)return;const{N,A,D}=r;N.forEach((p,a)=>A[a].forEach(([b])=>{if(b<a)return;const n=Math.min(D[a],D[b]);if(n>1100)return;s.h.send(D[a]<=D[b]?[p,N[b]]:[N[b],p],{wait:n/2.6,power:1.1*Math.exp(-n/reach),tail:120,speed:2.6})}))}
async function fire(from,to,verb){const b=partOf(to);if(!b){console.warn(`Raccoon Orbital: data-to="${to}" does not match a part.`);return null}await send(from,to);const f=$(from);if(b.act)b.act(verb,f);else{ring(b);glint(b)}emit(b.el,'arrive',{from:f,verb});return b}

/* ---------- plates and buttons ---------- */
const state=el=>{let s=null;for(const a of['aria-pressed','aria-current','aria-selected','aria-checked','aria-expanded'])if(el.hasAttribute(a))s=s||el.getAttribute(a)!=='false';if(el.dataset.on!=null)s=s||el.dataset.on!=='false';return s};
function pressy(p,b,k){const dn=()=>{if(!b.disabled)p.sec.h.set(k,{lvl:-4.5})},up=()=>p.sec.h.set(k,{lvl:0});b.addEventListener('pointerdown',dn);for(const e of['pointerup','pointerleave','pointercancel','keyup','blur'])b.addEventListener(e,up);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')dn()})}
const MATS={plate:'ceramic',button:'ceramic',paint:'paint',glass:'glass',metal:'metal',dark:'dark',hazard:'hazard',stripes:'stripes'};
function pick(g,b,quiet){const all=$$('[data-rk]',g).filter(e=>e.matches('button,a,[role=button]')&&e.closest('[data-pick]')===g),i=all.indexOf(b);if(g.dataset.pick==='many')attr(b,'aria-pressed',b.getAttribute('aria-pressed')!=='true');else all.forEach(e=>attr(e,'aria-pressed',e===b));const s=partOf(g);s&&s.sec.sync();if(!quiet)emit(g,'pick',{index:i,value:b.value||b.textContent.trim(),button:b,on:b.getAttribute('aria-pressed')==='true'})}
function flat(el){const K=uid(),hot=el.matches('button,a,[role=button]');const P={id:K,plan(c,r){const d=el.dataset,h=c.h,chip=el.tagName==='I';if(chip){c.cells.push({k:K,p:cut(r.l,r.t,r.r,r.b,{tl:10,br:10}),m:MATS[d.rk],gs:.6});return}
   const p=P.p=box(c,r),m=MATS[d.m]||MATS[d.rk];c.cells.push({k:K,p,m,t:d.tone||m==='ceramic'||m==='dark'?tone(c,el):m==='metal'?.3:.1,l:m==='glass'?-5:0});line(c,shut(p));P.at=null;
   if(r.l<h.sx+3&&!c.reg)el.dataset.edge='';else if(el.dataset.edge!=null)delete el.dataset.edge;
   let w=d.lamp||(d.rk==='button'?'auto':'none');if(w==='none'){P.at=[r.cx,Math.min(r.b,h.H)];return}
   if(w==='auto'){const s=[el.previousElementSibling,el.nextElementSibling].some(e=>{if(!e||e.dataset.rk!=='button')return false;const q=h.R(e);return Math.abs(q.l-r.l)<3&&Math.abs(q.t-r.t)>3});w=s&&r.r<h.W-3?'right':'bottom'}
   if(w==='right'&&r.r>h.W-3)w='bottom';if(d.lit!==w)d.lit=w;const x=r.l+Math.min(r.w/2,h.small?34:46);P.at=w==='right'?[r.r,r.cy]:w==='top'?[x,r.t]:[x,r.b];const n=(w==='right'?lensR:w==='top'?lensT:lensB)(K+'L',...P.at);if(c.reg)n.p=clip(n.p,c.reg);c.cells.push(n)},
  sync(){const v=state(el);if(v!==null)P.sec.h.set(K+'L',{em:v?1:0})},outline(){return P.p},act(){ring(P);glint(P)}};
 if(hot){queueMicrotask(()=>pressy(P,el,K));el.addEventListener('click',()=>{if(el.disabled||el.getAttribute('aria-disabled')==='true')return;const g=el.closest('[data-pick]');if(g)pick(g,el);else if(state(el)===null){P.sec.h.set(K+'L',{em:1});after(420,()=>state(el)===null&&P.sec.h.set(K+'L',{em:0}))}if(el.dataset.to)fire(el,el.dataset.to,el.dataset.do)})}
 return P}
for(const k in MATS)kinds[k]=flat;
/* a group only arranges things. With data-pick its buttons become a choice */
kinds.group=el=>{const b=$$(':scope>[data-rk=button]',el),n=b.length;if(n){el.style.setProperty('--n',n);el.classList.toggle('rk-pairs',n>4||b.reduce((s,e)=>s+e.textContent.trim().length,0)>38)}if(el.dataset.pick!=null){if(!el.getAttribute('role'))el.setAttribute('role','group');b.forEach(e=>{if(!e.hasAttribute('aria-pressed'))e.setAttribute('aria-pressed',false)})}return{}};

/* ---------- small controls that sit in a plate ---------- */
kinds.slider=el=>{const e=$('input',el),o=$('output',el),K=uid();let P,q;own(e);keep(e);const val=()=>(e.value-(e.min||0))/((e.max||100)-(e.min||0))||0,say=()=>{if(o)o.textContent=e.value+(el.dataset.unit?' '+el.dataset.unit:'')};
 const slide=()=>{if(!q)return;P.sec.h.move(K+'k',knob(q,val()));P.sec.h.glow(K+'s',()=>[[q.l+2,q.cy],[q.l+12+val()*(q.w-24),q.cy]],.42);say()};
 const go=v=>{const r=e.getBoundingClientRect(),a=+(e.min||0),s=+e.step||1,x=a+cl((v.clientX-r.left-12)/(r.width-24))*((e.max||100)-a);e.value=a+Math.round((x-a)/s)*s;e.dispatchEvent(new Event('input',{bubbles:true}))};let on=false;
 e.addEventListener('pointerdown',v=>{v.preventDefault();on=true;e.setPointerCapture(v.pointerId);e.focus({preventScroll:true});go(v)});e.addEventListener('pointermove',v=>{if(on)go(v)});for(const k of['pointerup','pointercancel'])e.addEventListener(k,()=>{if(on){on=false;e.dispatchEvent(new Event('change',{bubbles:true}))}});for(const k of['input','change'])e.addEventListener(k,slide);say();
 return P={plan(c){q=c.h.R(e);P.at=[q.cx,q.cy];c.cells.push({p:slot(q),m:'void',l:-14},{k:K+'k',p:knob(q,val()),m:'metal',l:1.5,t:.3,gs:.6})},fit:slide,sync:slide}};
kinds.meter=el=>{const K=uid();let P,q,v=null;const to=()=>cl((el.value??+el.getAttribute('aria-valuenow')??0)/(el.max||100));return P={plan(c){const r=c.h.R(el);q={...r,cy:r.cy};c.cells.push({p:slot(q),m:'void',l:-14})},fit(){if(v===null)v=to();P.draw()},draw(){const h=P.sec.h;h.glow(K,()=>[[q.l+3,q.cy],[q.l+3+(q.w-6)*v,q.cy]],v>.002?.75:0)},tick(dt){const t=to();if(v===null||Math.abs(t-v)<.0005)return;v=still?t:v+(t-v)*(1-Math.exp(-dt/160));if(Math.abs(t-v)<.001)v=t;P.draw()}}};
kinds.toggle=el=>{const e=$('input',el),K=uid();let P,s,k=+e.checked;own(e);const kn=()=>{const x=lerp(s.l+16,s.r-16,k);return cut(x-15,s.cy-17,x+15,s.cy+17,{tl:7,br:7})},lit=()=>P.sec.h.glow(K+'g',()=>[[s.l+3,s.cy],[s.l+16+k*(s.w-32),s.cy]],e.checked?.6:0);
 return P={plan(c){s=c.h.R(e);c.cells.push({p:cut(s.l,s.cy-10,s.r,s.cy+10,{tl:6,br:6}),m:'void',l:-14},{k:K,p:kn(),m:'metal',l:1.5,t:.3,gs:.6})},fit:lit,tick(dt){const t=+e.checked;if(k===t||!s)return;k=still?t:t?Math.min(1,k+dt/120):Math.max(0,k-dt/120);P.sec.h.move(K,kn());lit()}}};
kinds.field=el=>{const e=$('input,textarea,select',el);return{plan(c){const f=c.h.R(e);c.cells.push({p:cut(f.l,f.t,f.r,f.b,{tl:10,br:10}),m:'void',l:-12})}}};

/* ---------- markings, printed on the plates ---------- */
const DECAL='800 300px Oxanium',INK={};
/* true size of big lettering. Browsers disagree about it, so it is drawn once out of sight and the ink is measured */
const inkOf=s=>{if(INK[s])return INK[s];const W=Math.min(4000,260*s.length+200),H=440,X=80,Y=340,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});q.font=DECAL;if('letterSpacing'in q)q.letterSpacing='26px';q.fillText(s,X,Y);const d=q.getImageData(0,0,W,H).data;let l=W,r=0,t=H,b=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>127){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}const o=r>l?{l:X-l,t:Y-t,w:r-l+1,h:b-t+1}:{l:0,t:220,w:1200,h:220};if(document.fonts.check(DECAL))INK[s]=o;return o};
const letter=(g,s,x,y,k)=>{const m=inkOf(s);g.font=DECAL;if('letterSpacing'in g)g.letterSpacing='26px';g.translate(x+m.l*k,y+m.t*k);g.scale(k,k);g.fillStyle='#f00';g.fillText(s,0,0)};
kinds.decal=el=>{const P={plan(c,r){const s=el.textContent.trim(),h=c.h,m=inkOf(s),pad=h.small?9:20,max=+el.dataset.max||Math.min(360,Math.max(120,innerHeight*.34)),k=Math.min((r.w-2*pad)/m.w,max/m.h),H=Math.round(m.h*k+(h.small?34:44)),p=P.p=box(c,r),b=bb(p),y=b[1],e=b[3],S=e-y,u=lerp(r.l,r.r,.42),v=lerp(r.l,r.r,.76);if(Math.abs(r.h-H)>1)requestAnimationFrame(()=>el.style.height=H+'px');
  const q=[u+y,v+y],A=half(p,q[0],-1),M=half(half(p,q[0],1),q[1],-1),Z=half(p,q[1],1);for(const[a,t]of[[A,.2],[M,.1],[Z,.24]])if(a){c.cells.push({p:a,t});line(c,shut(a))}
  c.prints.push({key:s+[r.l,r.t,k].map(v=>v.toFixed(1)),f:g=>letter(g,s,r.l+pad,r.t+(r.h-m.h*k)/2,k)})},outline(){return P.p},act(){ring(P);glint(P)}};return P};
kinds.cross=el=>({plan(c,r){c.prints.push({key:'x'+r.l+r.t,f(g){const X=r.cx,Y=r.cy,s=Math.min(r.w,r.h)/2;g.strokeStyle='#0f0';g.lineWidth=2;g.beginPath();g.moveTo(X-s,Y);g.lineTo(X+s,Y);g.moveTo(X,Y-s);g.lineTo(X,Y+s);g.stroke()}})}});
kinds.arrow=el=>({plan(c,r){c.prints.push({key:'a'+r.l+r.t,f(g){g.fillStyle='#0f0';for(let i=0;i<3;i++){const X=r.l+i*16,Y=r.cy;g.beginPath();[[X,Y-11],[X+7,Y-11],[X+18,Y],[X+7,Y+11],[X,Y+11],[X+11,Y]].forEach(p=>g.lineTo(...p));g.fill()}}})}});
/* ============================================================
   Openings. A place where a plate was left out, with two cut corners whose 45 degree cuts carry on across the plate around it.
   The element's own margin decides how much plate shows around it.
   ============================================================ */
const marg=(c,el,r)=>{const s=getComputedStyle(el),m=k=>parseFloat(s['margin'+k])||0;return box(c,{l:r.l-m('Left'),t:r.t-m('Top'),r:r.r+m('Right'),b:r.b+m('Bottom')})};
function surround(c,el,r,c0,own){const hb=marg(c,el,r),k1=r.l+r.t+c0,k2=r.r+r.b-c0,p=cut(r.l,r.t,r.r,r.b,{tl:c0,br:c0}),t=tone(c,el),a=half(hb,k1,-1),z=half(hb,k2,1),M=half(half(hb,k1,1)||hb,k2,-1)||hb;c.cells.push({p:M,t});line(c,shut(hb));if(!own)line(c,shut(p));
 if(a){c.cells.push({p:a,t:Math.min(.42,t+.18)});const[u,v]=hits(hb,k1);if(v){line(c,[u,p[0]]);line(c,[p[1],v])}}if(z){c.cells.push({p:z,t:Math.min(.42,t+.2)});const[u,v]=hits(hb,k2);if(v){line(c,[u,p[4]]);line(c,[p[3],v])}}return p}
class Bay{
 constructor(el,sec,vs){this.el=el;this.sec=sec;this.id=uid();this.shut=true;this.cur=this.next=this.d=this.to=this.hold=0;this.views=vs.map(([e,k])=>{const F=inners[k],v=F(e,this);v.el=e;return v});this.face()}
 get h(){return this.sec.h}get small(){return this.sec.h.small}get v(){return this.views[this.cur]}
 J(){return this.small?14:24}
 edge(x){const q=this.q,j=this.J();return[[x+j,q.t-2],[x+j,q.cy-j],[x-j,q.cy+j],[x-j,q.b+2]]}
 ab(k){const q=this.q,j=this.J()+6;return[lerp(q.l-j,q.cx,k),lerp(q.r+j,q.cx,k)]}
 doors(k){if(k<=0)return[GONE,GONE];const q=this.q,[a,b]=this.ab(k);return[clip([[q.l-2,q.t-2],...this.edge(a),[q.l-2,q.b+2]],this.reg),clip([...this.edge(b),[q.r+2,q.b+2],[q.r+2,q.t-2]],this.reg)]}
 plan(c,r){this.q=r;const v=this.v,small=this.small,c0=this.c0=Math.round(v.corner?v.corner(r,small):Math.min(Math.min(r.w,r.h)*.12,small?(v.big?34:28):(v.big?60:44)));this.reg=this.p=surround(c,this.el,r,c0,!!v.outline);
  v.plan({...c,q:r,reg:this.reg,c0,bay:this});if(this.views.length>1){const D=this.doors(ease(this.d));c.cells.push({k:this.id+'dl',p:D[0],t:.03},{k:this.id+'dr',p:D[1],t:.14})}if(this.over)this.over.plan(c)}
 mask(){const k=ease(this.d),q=this.q;let p=this.reg;if(k>0){const[a,b]=this.ab(k);p=k>=1?GONE:clip([...this.edge(a),...this.edge(b).reverse()],this.reg)}this.el.style.clipPath=css(p,q)}
 /* a lamp behind a door gives no light */
 cover(){if(this.views.length<2)return;const q=this.q,j=this.J(),k=ease(this.d),[a,b]=this.ab(k);for(const c of this.h.cells)if(c.m==='lens'){const x=(c.p[0][0]+c.p[2][0])/2,y=c.p[0][1];if(x<=q.l||x>=q.r||y<=q.t||y>=q.b)continue;const s=y<q.cy?j:-j,v=k>0&&(x<a+s+14||x>b+s-14);if(v!==!!c.hid){c.hid=v;this.h.cdirty=bb(this.reg)}}}
 face(){this.views.forEach((v,i)=>{if(this.views.length>1)v.el.inert=i!==this.cur})}
 fit(){this.cover();this.mask();const v=this.v;v.fit&&v.fit();this.over&&this.over.fit()}
 sync(){const v=this.v;v.sync&&v.sync()}
 outline(){const v=this.v;return v.outline&&v.outline()||this.p}
 wake(){ring(this);glint(this);const v=this.v;this.woke=v.awake=true;v.wake&&v.wake();v.enter&&v.enter()}
 act(verb,from){this.woke=true;ring(this);if(this.views.length>1&&verb!=null)return this.show(verb);glint(this);this.v.act&&this.v.act(verb,from)}
 /* two doors close over the opening while one view is swapped for the next */
 show(n){const i=typeof n==='number'?n:/^\d+$/.test(n)?+n:this.views.findIndex(v=>v.el.id===n||v.el.dataset.name===n);if(i<0||i>=this.views.length)return;this.next=i;if(i===this.cur&&!this.to){ring(this);return}const v=this.v;if(!this.to&&v.leave)v.leave();if(still||!Hull.ok){this.swap();this.to=this.d=this.hold=0;return}this.to=1}
 swap(){this.cur=this.next;this.face();this.h.layout();const v=this.v;if(!v.awake&&v.wake)v.wake();v.awake=true;v.enter&&v.enter();this.hold=70;emit(this.el,'show',{index:this.cur,view:v.el})}
 tick(dt){if(!this.q)return;const v=this.v;v.tick&&v.tick(dt);this.over&&this.over.tick(dt);if(this.hold>0){this.hold-=dt;if(this.hold<=0){this.hold=0;this.to=0}return}if(this.d===this.to)return;this.d=this.to?Math.min(1,this.d+dt/210):Math.max(0,this.d-dt/280);const D=this.doors(ease(this.d)),q=this.q,j=this.J();this.h.shift(bb(this.reg),{[this.id+'dl']:D[0],[this.id+'dr']:D[1]});this.cover();this.mask();if(this.d===1){this.h.send([[q.cx+j,q.t],[q.cx+j,q.cy-j],[q.cx-j,q.cy+j],[q.cx-j,q.b]],{speed:4});this.swap()}else if(this.d===0)ring(this)}
}
const bays=['window','screen','frame','drum','list','drawers','pages','form','terminal','status','shutters','transfer'];
for(const k of bays)kinds[k]=(el,sec)=>new Bay(el,sec,[[el,k]]);
kinds.swap=(el,sec)=>new Bay(el,sec,[...el.children].filter(e=>inners[e.dataset.rk]).map(e=>[e,e.dataset.rk]));

/* ---------- dots and pictures ---------- */
const PIC={},shapeOf=(s,n)=>s.startsWith('word:')?Dots.word(s.slice(5).trim()||' ',n):PIC[s]?Dots.flat(PIC[s],n):s,flatView={yaw:0,pitch:0};
const build=(w,s)=>{if(!s)return;if(s==='wait'||s==='ring')return w.wait();if(s==='heap')return w.to('heap',{mess:14});const a=shapeOf(s,w.n);w.become(a,typeof a==='string'?{}:{view:flatView})};
function swarm(el,b,o={}){const cv=own(make('canvas','rk-dots'));cv.setAttribute('aria-hidden','true');el.prepend(cv);const r=cv.getBoundingClientRect(),n=+el.dataset.count||o.n||Math.round(cl(r.width*r.height/210,420,2300));return new Dots.Swarm(cv,{n,start:o.start||'heap',turn:el.dataset.turn!=='off',host:el,...o})}
/* a picture sits down inside the opening, so the edge throws a shadow on it */
function shade(el,b){let s=$(':scope>.rk-shade',el);if(!s){s=own(make('i','rk-shade','<svg><path fill-rule="evenodd"/></svg>'));el.append(s)}const q=b.q,a=Hull.P.angle*Math.PI/180,D=Hull.P.depth*.7;$('path',s).setAttribute('d',`M-90-90H${q.w+90}V${q.h+90}H-90Z M${b.p.map(p=>(p[0]-q.l).toFixed(1)+' '+(p[1]-q.t).toFixed(1)).join('L')}Z`);$('svg',s).style.transform=`translate(${(-Math.sin(a)*D).toFixed(1)}px,${(Math.cos(a)*D).toFixed(1)}px)`}
/* a picture that will not load leaves its description on the black, never a broken icon */
function lost(el){for(const m of $$('img',el)){if(m.rkSeen)continue;m.rkSeen=true;let d=null;const bad=()=>{m.style.visibility='hidden';if(!d){d=own(make('div','rk-lost'));el.append(d)}d.textContent=m.alt},ok=()=>{m.style.visibility='';if(d)d.remove();d=null};m.addEventListener('error',bad);m.addEventListener('load',ok);if(m.complete&&m.src&&!m.naturalWidth)bad()}}
inners.window=(el,b)=>{const K=uid();let sw=null;const V={big:1,get dots(){return sw},plan(c){c.cells.push({k:K,p:b.reg,m:'void',l:-24})},
 fit(){if(el.dataset.dots!=null&&!sw&&el.clientWidth){sw=swarm(el,b);if(el.dataset.turn!=='off')keep(el);if(still||V.late)build(sw,el.dataset.dots)}if($('img,video,iframe,picture,object',el)){lost(el);shade(el,b)}},
 /* asked for before the window has woken up: remember it, and build it then */
 show(s){if(!V.awake||!sw)el.dataset.dots=s;if(!sw)return V.fit();if(V.awake||still)build(sw,s)},
 wake(){V.awake=true;if(sw)build(sw,el.dataset.dots);else V.late=true},act(v){if(v&&(sw||!$('img,video,iframe,picture,object',el)))V.show(v);else if(sw&&sw.st)sw.kick(sw.st.x,sw.st.y,1.3)}};return V};
/* black glass. Anything that shows information */
inners.screen=(el,b)=>({plan(c){c.cells.push({p:b.reg,m:'glass',l:-5})}});
/* an opening filled with plates of its own. They tile it, and its cut corners trim them */
inners.frame=(el,b)=>({plan(c){c.cells.push({p:b.reg,t:.06});walk(el,c)}});

/* ---------- drum: rows on a roller. It turns under your finger and always stops on one ---------- */
const rowsOf=el=>$$('li',$('ul,ol',el)||el).filter(l=>!l.closest('[data-rk-own]')).map(l=>{const s=$('span',l),t=l.cloneNode(true);const u=$('span',t);if(u)u.remove();return[t.textContent.trim(),s?s.textContent.trim():'',l.dataset.value??t.textContent.trim()]});
inners.drum=(el,b)=>{const K=uid(),ul=$('ul,ol',el),st=()=>(b.small?50:54)/(b.q.h/2);const none=d=>d.length?d:Object.assign([[el.dataset.none||'Nothing here yet','']],{none:1});let data=none(rowsOf(el)),rows=[],N=0,pos=Math.max(0,+el.dataset.start||0),vel=0,goal=pos,free=pos,g=null,shown=null,idle=0,told=Math.round(pos);if(ul)ul.hidden=true;keep(el);
 for(const[k,v]of[['role','slider'],['tabindex',0],['aria-valuemin',1],['aria-valuemax',data.length]])if(!el.hasAttribute(k))el.setAttribute(k,v);
 const lay=()=>{const q=b.q,R=q.h/2,s1=st(),o=[];for(let s=0;s<N;s++){const i=Math.round((pos-s)/N)*N+s,a=(i-pos)*s1,lo=a-s1/2,hi=a+s1/2,y=t=>q.cy+R*Math.sin(cl(t,-1.5708,1.5708));o.push(i<0||i>=data.length||lo>1.42||hi<-1.42?{i:-1,p:GONE}:{i,a,p:clip(rect(q.l-2,y(lo),q.r+2,y(hi)),b.reg),c:Math.max(.02,Math.cos(a)),y:R+R*Math.sin(cl(a,-1.5,1.5)),l:-(1-Math.cos(a))*15,tilt:[0,-.42*Math.sin(a),0,q.cy+R*Math.sin(a)]})}return o};
 const mat=e=>e.i===Math.round(pos)?'paint':'ceramic',text=o=>{o.forEach((e,s)=>{const r=rows[s];if(e.i<0){r.style.opacity=0;return}if(r.i!==e.i){r.i=e.i;r.firstChild.textContent=data[e.i][0];r.lastChild.textContent=data[e.i][1]}r.style.opacity=Math.min(1,e.c*1.5);r.style.transform=`translateY(${e.y.toFixed(1)}px) scaleY(${e.c.toFixed(3)})`;r.classList.toggle('on',e.i===Math.round(pos))});const n=cl(Math.round(pos),0,data.length-1);if(data[n]){attr(el,'aria-valuenow',n+1);attr(el,'aria-valuetext',data[n].slice(0,2).filter(Boolean).join(', '))}};
 const draw=()=>{const o=lay(),p={};o.forEach((e,s)=>{const c=b.h.by[K+s];p[K+s]=e.p;if(!c||e.i<0)return;c.tilt=e.tilt;c.lvl=c.lt=e.l;c.m=mat(e);c.t=.05+.06*(e.i%2)});b.h.shift(bb(b.reg),p);text(o);shown=pos},lim=x=>cl(x,0,data.length-1);
 el.addEventListener('pointerdown',e=>{g={y:e.clientY,p:pos,t:e.timeStamp,m:0,v:0,ly:e.clientY};vel=0;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(!g)return;const k=b.q.h/2*st(),d=e.clientY-g.y,dt=Math.max(1,e.timeStamp-g.t),m=data.length-1;g.m=Math.max(g.m,Math.abs(d));g.v=g.v*.6+(g.ly-e.clientY)/k/dt*.4;g.ly=e.clientY;g.t=e.timeStamp;let p=g.p-d/k;if(p<0)p*=.35;if(p>m)p=m+(p-m)*.35;pos=goal=free=p});
 const up=e=>{if(!g)return;const q=g;g=null;if(q.m<5&&e.type==='pointerup'){const r=el.getBoundingClientRect(),a=Math.asin(cl((e.clientY-r.top)/r.height*2-1,-1,1));goal=lim(Math.round(pos+a/st()))}else goal=lim(Math.round(pos+(e.timeStamp-q.t<60?q.v:0)*230));free=goal;idle=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('wheel',e=>{const n=lim(free+e.deltaY*(e.deltaMode?18:1)/(b.q.h/2*st()));if(n===free)return;e.preventDefault();free=goal=n;idle=130},{passive:false});
 el.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowUp:-1,PageDown:6,PageUp:-6,Home:-1e6,End:1e6}[e.key];if(k){e.preventDefault();goal=free=lim(Math.round(goal)+k)}});
 return{get index(){return Math.round(goal)},plan(c){N=Math.min(35,Math.ceil(2.84/st())+3);while(rows.length<N){const e=own(make('div','rk-dr','<b></b><span></span>'));e.i=-1;el.append(e);rows.push(e)}rows.forEach((r,i)=>r.style.display=i<N?'':'none');const q=b.q,o=lay();c.cells.push({p:b.reg,m:'void',l:-24},...o.map((e,s)=>({k:K+s,p:e.p,t:.05+.06*(Math.abs(e.i)%2),m:e.i>=0?mat(e):'ceramic',l:e.l||0,tilt:e.tilt,c:1.8})),lensR(K+'m',q.l,q.cy))},
  fit(){text(lay())},enter(){b.h.set(K+'m',{em:1})},go(i){goal=free=lim(i)},set(d){data=none(d);told=-1;rows.forEach(r=>r.i=-1);attr(el,'aria-valuemax',data.length);pos=goal=free=lim(Math.round(pos));shown=null},
  tick(dt){if(!b.h.by[K+0]||!data.length)return;if(idle>0){idle-=dt;if(idle<=0)goal=free=lim(Math.round(goal))}if(!g){const s=Math.min(dt,40)/1000;if(still)pos=goal;else if(Math.abs(goal-pos)>.0008||Math.abs(vel)>.004)for(let i=0;i<4;i++){vel+=((goal-pos)*230-vel*27)*s/4;pos+=vel*s/4}else{pos=goal;vel=0}}
   if(pos!==shown){draw();if(b.woke)b.h.set(K+'m',{em:Math.abs(pos-Math.round(pos))<.03&&!g?1:.25})}const n=Math.round(pos);if(!g&&pos===goal&&n!==told&&idle<=0){const f=told;told=n;if((f>=0||b.woke)&&!data.none)emit(el,'pick',{index:n,value:data[n][2],item:data[n]})}}}};

/* ---------- list: everything on black glass, with a real grip in the frame to move it ---------- */
inners.list=(el,b)=>{const K=uid(),ul=$('ul,ol',el),find=el.dataset.find!=='off',L=el.getAttribute('aria-label')||'List';let data=rowsOf(el),sel=+(el.dataset.start??-1),list=[],g=null;if(ul)ul.hidden=true;
 const top=own(make('label','rk-find',`<span>${esc(el.dataset.find&&find?el.dataset.find:'Find')}</span><input autocomplete="off" spellcheck="false" maxlength="40">`)),rows=own(make('div','rk-rowsbox')),rail=own(make('i','rk-rail')),f=$('input',top);if(find)el.append(top);else el.classList.add('rk-nofind');el.append(rows,rail);rows.tabIndex=0;rows.setAttribute('role','listbox');rows.setAttribute('aria-label',L);el.removeAttribute('aria-label');
 const val=()=>{const m=rows.scrollHeight-rows.clientHeight;return m>1?rows.scrollTop/m:0},track=()=>{const q=b.h.R(rail);return{x:q.cx,a:q.t+18,b:q.b-b.c0-6}},grip=k=>{const t=track(),y=lerp(t.a+24,t.b-24,k);return cut(t.x-12,y-24,t.x+12,y+24,{tl:7,br:7})},slide=()=>{if(!b.q||!b.h.by[K])return;b.h.move(K,grip(val()));b.h.glow(K,()=>{const t=track();return[[t.x,t.a],[t.x,lerp(t.a+24,t.b-24,val())]]},.42)};
 const fill=()=>{const t=f.value.trim().toLowerCase();list=data.map((d,i)=>i).filter(i=>data[i].join(' ').toLowerCase().includes(t));rows.innerHTML=list.length?list.map(i=>`<div role="option" id="${K}${i}" data-i="${i}" aria-selected="${i===sel}"><b>${esc(data[i][0])}</b><i></i><span>${esc(data[i][1])}</span></div>`).join(''):`<p>${esc(el.dataset.none||(data.length?'Nothing matches.':'Nothing here yet'))}</p>`;rows.scrollTop=0;slide()};
 const choose=(i,say)=>{sel=i;for(const e of rows.children)if(e.dataset.i)e.setAttribute('aria-selected',+e.dataset.i===i);rows.setAttribute('aria-activedescendant',K+i);const e=document.getElementById(K+i);if(e){const t=e.offsetTop-rows.scrollTop;if(t<4)rows.scrollTop+=t-10;else if(t>rows.clientHeight-e.offsetHeight-8)rows.scrollTop+=t-rows.clientHeight+e.offsetHeight+12}if(say)emit(el,'pick',{index:i,value:data[i][2],item:data[i]})};
 rows.onscroll=slide;f.oninput=fill;rows.onclick=e=>{const r=e.target.closest('div[data-i]');if(r)choose(+r.dataset.i,1)};rows.onkeydown=e=>{const k={ArrowDown:1,ArrowUp:-1}[e.key];if(k&&list.length){e.preventDefault();choose(list[cl(list.indexOf(sel)+k,0,list.length-1)],1)}};
 keep(rail);const drag=e=>{const t=track(),r=b.h.el.getBoundingClientRect();rows.scrollTop=cl((e.clientY-r.top-t.a-24)/(t.b-t.a-48))*(rows.scrollHeight-rows.clientHeight)};rail.addEventListener('pointerdown',e=>{g=1;rail.setPointerCapture(e.pointerId);drag(e)});rail.addEventListener('pointermove',e=>g&&drag(e));for(const k of['pointerup','pointercancel'])rail.addEventListener(k,()=>g=null);fill();
 return{get index(){return sel},plan(c){const q=b.q,r=b.h.R(rail),y=find?q.t+66:q.t-2,t=track();if(find){const s=b.h.R(f);c.cells.push({p:clip(rect(q.l-2,q.t-2,q.r+2,y),b.reg),t:.03},{p:cut(s.l,s.t,s.r,s.b,{tl:10,br:10}),m:'void',l:-12});line(c,[[q.l,y],[q.r,y]])}c.cells.push({p:clip(rect(q.l-2,y,r.l,q.b+2),b.reg),m:'glass',l:-5},{p:clip(rect(r.l,y,q.r+2,q.b+2),b.reg),t:.12},{p:rect(t.x-5,t.a,t.x+5,t.b),m:'void',l:-14},{k:K,p:grip(val()),m:'metal',l:1.5,t:.3,gs:.6})},fit:slide,enter(){if(sel>=0)choose(sel);slide()},leave(){b.h.glow(K,null,0,undefined,true)},go(i){choose(i)},set(d){data=d;sel=-1;fill()}}};

/* ---------- drawers: only the names show. Opening one slides the others along ---------- */
inners.drawers=(el,b)=>{const K=uid(),D=$$(':scope>details',el),n=D.length,hd=[],bd=[];let open=Math.max(0,D.findIndex(d=>d.open)),a=D.map((_,i)=>+(i===open)),from=a.slice(),t=1;
 D.forEach((d,i)=>{const s=$('summary',d),h=own(make('button','rk-dh')),w=own(make('div','rk-db','<div></div>'));h.type='button';h.innerHTML=`<b></b><span></span>`;const x=s.cloneNode(true),y=$('span',x);if(y)y.remove();h.firstChild.textContent=x.textContent.trim();h.lastChild.textContent=y?y.textContent.trim():'';d.hidden=true;[...d.childNodes].forEach(c=>c!==s&&w.firstChild.append(c));w.id=K+'d'+i;h.setAttribute('aria-controls',w.id);h.setAttribute('aria-expanded',i===open);h.onclick=()=>show(i);hd.push(h);bd.push(w)});hd.forEach((h,i)=>el.append(h,bd[i]));queueMicrotask(()=>hd.forEach((h,i)=>pressy(b,h,K+i)));
 const lay=()=>{const q=b.q,k=b.small?48:n>6?47:Math.min(72,q.h*.4/n+20),free=q.h-n*k;let y=q.t;return a.map(m=>{const t=y;y+=k;const u=y;y+=m*free;return{t,b:u,e:y,free,k}})},lx=i=>b.q.r-(i===n-1?b.c0+34:58);
 const polys=o=>{const q=b.q,p={};o.forEach((e,i)=>{p[K+i]=clip(rect(q.l-2,e.t-(i?0:2),q.r+2,i===n-1&&e.b>=q.b-.5?q.b+2:e.b),b.reg);p[K+'l'+i]=clip(lensB('',lx(i),e.b).p,b.reg)});return p};
 const text=o=>o.forEach((e,i)=>{hd[i].style.height=e.k+'px';hd[i].style.transform=`translateY(${e.t-b.q.t}px)`;const s=bd[i].style;s.transform=`translateY(${e.b-b.q.t}px)`;s.height=Math.max(0,e.e-e.b)+'px';bd[i].firstChild.style.height=e.free+'px';s.visibility=e.e-e.b>1?'visible':'hidden'});
 const flash=i=>{const e=lay()[i],q=b.q;b.h.send([[lx(i),e.b],[q.l,e.b]],{tail:120});b.h.send([[lx(i),e.b],[q.r,e.b]],{tail:60})};
 const show=i=>{if(i===open&&t===1){flash(i);return}from=a.slice();open=i;t=0;hd.forEach((h,j)=>{h.setAttribute('aria-expanded',j===i);b.h.set(K+'l'+j,{em:j===i?1:0})});emit(el,'pick',{index:i});if(still){a=a.map((_,j)=>+(j===i));t=1;const o=lay();b.h.shift(bb(b.reg),polys(o));text(o)}};
 return{plan(c){const p=polys(lay());c.cells.push({p:b.reg,m:'void',l:-13},...D.map((_,i)=>({k:K+i,p:p[K+i],t:.03+.07*(i%2)})),...D.map((_,i)=>({k:K+'l'+i,p:p[K+'l'+i],...LN})))},fit(){text(lay())},enter(){b.h.set(K+'l'+open,{em:1});flash(open)},go:show,act(v){if(v!=null&&v!=='')show(+v)},tick(dt){if(t>=1)return;t=Math.min(1,t+dt/300);const k=ease(t);a=a.map((_,j)=>lerp(from[j],+(j===open),k));const o=lay();b.h.shift(bb(b.reg),polys(o));text(o);if(t===1)flash(open)}}};

/* ---------- pages: a few big words at a time, with a light for every page ---------- */
inners.pages=(el,b)=>{const K=uid(),P=[...el.children].filter(e=>e.dataset.rkOwn==null),box1=own(make('div','rk-pg')),keys=own(make('div','rk-keys','<button type="button">Back</button><button type="button">Next</button>')),[back,next]=$$('button',keys);let i=0,rev=1;P.forEach(p=>box1.append(p));box1.setAttribute('aria-live','polite');el.append(box1,keys);queueMicrotask(()=>{pressy(b,back,K+'b');pressy(b,next,K+'n')});
 const mask=()=>{P[i].style.clipPath=rev>=1?'none':`inset(0 0 ${(1-rev)*100}% 0)`},put=()=>{P.forEach((p,j)=>p.hidden=j!==i);back.disabled=!i;next.textContent=i===P.length-1?'Start over':'Next';if(b.sec)P.forEach((_,j)=>b.h.set(K+'l'+j,{em:j===i?1:0}));rev=still?1:0;mask()},go=j=>{i=cl(j,0,P.length-1);put();emit(el,'pick',{index:i})};
 back.onclick=()=>i&&go(i-1);next.onclick=()=>{go((i+1)%P.length);const r=b.h.R(next);b.h.send([[r.l,r.t],[b.q.r,r.t]],{speed:3})};P.forEach((p,j)=>p.hidden=j!==i);back.disabled=true;
 return{plan(c){const q=b.q,e=b.h.R(next),w=Math.min(b.small?40:52,(e.w-90)/P.length),x0=q.r-(b.small?34:46)-(P.length-1)*w;c.cells.push({p:clip(rect(q.l-2,q.t-2,q.r+2,e.t),b.reg),m:'glass',l:-5},{k:K+'b',p:clip(rect(q.l-2,e.t,e.l,q.b+2),b.reg),t:.12},{k:K+'n',p:clip(rect(e.l,e.t,q.r+2,q.b+2),b.reg),m:'paint',t:.1},...P.map((_,j)=>lensB(K+'l'+j,x0+j*w,e.t)))},enter:put,go,act(v){if(v!=null&&v!=='')go(+v)},tick(dt){if(rev<1){rev=Math.min(1,rev+dt/260);mask()}}}};
/* ============================================================
   Forms. The same markup works in both: rows marked data-field, each holding one ordinary control.
   ============================================================ */
const fieldsOf=el=>$$('[data-field]',el).map(r=>{const e=$('input,select,textarea',r),k=e.tagName==='SELECT'?(e.options.length<=4||r.dataset.seg!=null?'pick':'select'):e.type==='checkbox'?'switch':e.tagName==='TEXTAREA'?'long':'text';return{r,e,k,name:r.dataset.field,ask:r.dataset.ask,need:r.dataset.need}});
const lack=f=>{const{e,k}=f;if(k==='switch')return e.required&&!e.checked?f.need||'Needs a yes':'';const v=e.value.trim();if(!v)return e.required?f.need||(k==='pick'||k==='select'?'Pick one':'Needs an answer'):'';return e.checkValidity()?'':f.need||(e.type==='email'?'Needs a full address':'Check this one')};
const answers=F=>Object.fromEntries(F.map(({e,k,name})=>[e.name||name,k==='switch'?e.checked:e.value.trim()]));
const deliver=(el,F)=>{if(emit(el,'submit',{data:answers(F)})&&el.tagName==='FORM'&&el.hasAttribute('action'))el.submit()};
/* wired: a line runs down past every answer. When it is unbroken it reaches the button, and the button gets its power */
inners.form=(el,b)=>{const K=uid(),F=fieldsOf(el),go=$('button:not([data-field] button)',el)||el.appendChild(make('button','','Send')),word=go.textContent.trim(),sentWord=el.dataset.sent||'Sent';let live=false,sent=false,first=true;if(el.tagName==='FORM')el.noValidate=true;
 F.forEach((f,i)=>{const{r,e,k}=f,id=e.id||(e.id=K+'f'+i);r.classList.add('rk-fr');if(k==='long')r.classList.add('rk-tall');const lb=own(make(k==='pick'||k==='switch'?'span':'label','rk-lb',`${esc(f.name)}<em></em>`)),fd=make('div','rk-fd');lb.id=id+'l';if(lb.tagName==='LABEL')lb.htmlFor=id;f.em=$('em',lb);r.append(lb,fd);fd.append(e);
  if(k==='pick'){fd.classList.add('rk-seg');fd.setAttribute('role','radiogroup');fd.setAttribute('aria-labelledby',lb.id);e.hidden=true;f.opts=[...e.options].filter(o=>o.value!=='');if(!e.querySelector('option[selected]'))e.selectedIndex=-1;f.btn=f.opts.map((o,j)=>{const x=own(make('button','',esc(o.textContent)));x.type='button';x.setAttribute('role','radio');x.onclick=()=>choose(f,j);x.onkeydown=v=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[v.key];if(d){v.preventDefault();const n=(j+d+f.opts.length)%f.opts.length;choose(f,n);f.btn[n].focus()}};fd.append(x);return x})}
  if(k==='switch'){fd.classList.add('rk-sw');r.classList.add('rk-swr');e.hidden=true;const x=f.sw=own(make('button'));x.type='button';x.setAttribute('role','switch');x.setAttribute('aria-labelledby',lb.id);x.onclick=()=>{e.checked=!e.checked;x.setAttribute('aria-checked',e.checked);wire()};x.setAttribute('aria-checked',e.checked);f.k01=+e.checked;fd.append(x)}
  for(const ev of['input','change'])e.addEventListener(ev,()=>{sent=false;if(f.sw)attr(f.sw,'aria-checked',e.checked);if(f.btn)paint();wire()})});
 go.className='rk-go';go.innerHTML=`<strong>${esc(word)}</strong><span></span>`;const strong=$('strong',go),hint=$('span',go);own(go);queueMicrotask(()=>{pressy(b,go,K+'go');F.forEach((f,i)=>f.btn&&f.btn.forEach((x,j)=>pressy(b,x,K+'s'+i+'_'+j)))});
 const at=f=>f.opts.findIndex(o=>o.selected),paint=()=>F.forEach((f,i)=>f.btn&&f.btn.forEach((x,j)=>{const s=j===at(f);attr(x,'aria-checked',s);x.tabIndex=s||(at(f)<0&&!j)?0:-1;b.sec&&b.h.remake(K+'s'+i+'_'+j,s?'dark':'ceramic')}));
 function choose(f,j){f.opts[j].selected=true;sent=false;paint();wire();f.e.dispatchEvent(new Event('change',{bubbles:true}))}
 const geo=()=>{const q=b.q,R=F.map(f=>b.h.R(f.r)),g=b.h.R(go),s=b.small;return{R,g,x:s?q.l+22:q.l+q.w*.34,y:R.map(r=>s?Math.max(r.t+22,q.t+b.c0+10):r.cy)}};
 const kn=f=>{const s=b.h.R(f.sw),x=lerp(s.l+16,s.r-16,f.k01);return cut(x-15,s.cy-17,x+15,s.cy+17,{tl:7,br:7})},kg=(f,i)=>b.h.glow(K+'g'+i,()=>{const s=b.h.R(f.sw);return[[s.l+3,s.cy],[s.l+16+f.k01*(s.w-32),s.cy]]},f.e.checked?.6:0);
 function wire(quiet){if(!b.q)return;const o=F.map(f=>!lack(f)),h=b.h,all=o.every(Boolean);strong.textContent=sent?sentWord:word;F.forEach((f,i)=>{h.glow(K+'w'+i,()=>{const g=geo();return[[g.x,Math.max(g.R[i].t,b.q.t+1)],[g.x,g.R[i].b]]},o[i]?.5:0);h.set(K+'l'+i,{em:o[i]?1:0,col:null});if(o[i])f.em.textContent=''});
  if(all!==live){live=all;const f=()=>{if(!live)return;h.remake(K+'go','paint');go.classList.add('live');h.set(K+'lg',{em:1})};if(all){const g=geo();quiet?f():h.send([[g.x,b.q.t],[g.x,g.g.t]],{speed:3.2,done:f})}else{h.remake(K+'go','ceramic');go.classList.remove('live');h.set(K+'lg',{em:0})}}hint.textContent=sent?(el.dataset.again||'Press to start again'):live?'Ready':(el.dataset.hint||'Fill in the line first')}
 const reset=()=>{sent=false;for(const f of F){if(f.k==='switch')f.e.checked=false,f.sw.setAttribute('aria-checked',false);else if(f.k==='pick')f.e.selectedIndex=-1;else if(f.k==='select')f.e.selectedIndex=Math.max(0,[...f.e.options].findIndex(o=>o.defaultSelected));else f.e.value=''}paint();wire()};
 const submit=ev=>{ev.preventDefault();const g=geo(),bad=F.findIndex(lack),h=b.h,q=b.q;if(sent)return reset();if(bad<0){sent=true;wire();h.send([[g.x,g.g.t],[q.l,g.g.t],[q.l,q.b]],{tail:120});h.send([[g.x,g.g.t],[q.r,g.g.t]],{tail:160,speed:3.4});return deliver(el,F)}
  /* the light sets off, and stops where the line is broken */
  h.send([[g.x,q.t],[g.x,g.y[bad]]],{col:amber(),speed:3,done(){const f=F[bad];f.em.textContent=lack(f);h.set(K+'l'+bad,{em:1,col:amber()});(f.btn?f.btn[0]:f.sw||f.e).focus({preventScroll:true})}})};
 if(el.tagName==='FORM')el.addEventListener('submit',submit);else go.onclick=submit;
 return{reset,plan(c){const q=b.q,g=geo(),s=b.small,last=c.cells.length;paint();g.R.forEach((r,i)=>{const t=i?r.t:q.t-2,T=.03+.05*(i%2);c.cells.push({p:clip(rect(q.l-2,t,g.x,r.b),b.reg),t:s?.2:T+.08},{p:clip(rect(g.x,t,q.r+2,r.b),b.reg),t:T},lensR(K+'l'+i,g.x,g.y[i]));line(c,[[g.x,Math.max(t,q.t)],[g.x,r.b]]);line(c,[[q.l,r.b],[q.r,r.b]])});
   F.forEach((f,i)=>{const r=g.R[i];if(f.k==='text'||f.k==='long'||f.k==='select'){const w=b.h.R(f.e);c.cells.push({p:cut(w.l,w.t,w.r,w.b,{tl:10,br:10}),m:'void',l:-12})}
    if(f.btn){const A=f.btn.map(x=>b.h.R(x)),n=A.length;A.forEach((a,j)=>c.cells.push({k:K+'s'+i+'_'+j,p:s?rect(a.l,a.t,a.r,a.b):clip(rect(j?a.l:g.x,r.t,j<n-1?a.r:q.r+2,r.b),b.reg),m:j===at(f)?'dark':'ceramic',t:.05+.05*(j%2)}));c.cells.push(lensR(K+'l'+i,g.x,g.y[i]))}
    if(f.sw){const w=b.h.R(f.sw);c.cells.push({p:cut(w.l,w.cy-10,w.r,w.cy+10,{tl:6,br:6}),m:'void',l:-14},{k:K+'k'+i,p:kn(f),m:'metal',l:1.5,t:.3,gs:.6})}});
   c.cells.push({k:K+'go',p:clip(rect(q.l-2,g.g.t,q.r+2,q.b+2),b.reg),m:live?'paint':'ceramic',t:.1},lensT(K+'lg',g.x+(s?14:0),g.g.t))},
  fit(){b.h.set(K+'lg',{em:live?1:0});F.forEach((f,i)=>f.sw&&kg(f,i));if(!first)wire(true)},enter(){first=false;wire(true)},leave(){F.forEach((f,i)=>{b.h.glow(K+'w'+i,null,0,undefined,true);f.sw&&b.h.glow(K+'g'+i,null,0,undefined,true)})},
  tick(dt){F.forEach((f,i)=>{if(!f.sw)return;const t=+f.e.checked;if(f.k01===t)return;f.k01=still?t:t?Math.min(1,f.k01+dt/120):Math.max(0,f.k01-dt/120);b.h.move(K+'k'+i,kn(f));kg(f,i)})}}};
/* terminal: one question at a time, with your answers left above */
inners.terminal=(el,b)=>{const K=uid(),F=fieldsOf(el),Q=F.map(f=>{const{e,k}=f,O=k==='pick'||k==='select'?[...e.options].filter(o=>o.value!==''):null,base=f.ask||f.name+(/[?:.]$/.test(f.name)?'':'?');return{...f,O,q:O?`${base} ${O.map((o,i)=>`${i+1} ${o.textContent}`).join(', ')}`:k==='switch'?`${base} (yes or no)`:base+(e.required?'':' (press Enter to skip)')}});$$('button',el).forEach(x=>x.hidden=true);F.forEach(f=>f.r.hidden=true);if(el.tagName==='FORM'){el.noValidate=true;el.addEventListener('submit',e=>e.preventDefault())}
 const log=own(make('div','rk-log')),ask=own(make('div','rk-ask',`<label for="${K}i"></label><div class="rk-ln"><span aria-hidden="true"></span><input id="${K}i" maxlength="200" spellcheck="false" autocomplete="off" autocapitalize="off"></div>`)),keys=own(make('div','rk-keys','<button type="button">Back</button><button type="button">Enter</button>')),lb=$('label',ask),inp=$('input',ask),mir=$('span',ask),[back,enter]=$$('button',keys);log.setAttribute('aria-live','polite');el.append(log,ask,keys);let i=0,A=[],typing=null;queueMicrotask(()=>{pressy(b,back,K+'b');pressy(b,enter,K+'e')});
 const caret=()=>{const t=inp.value,p=inp.selectionStart??t.length;mir.innerHTML=esc(t.slice(0,p))+'<u>'+(esc(t[p]||'')||' ')+'</u>'+esc(t.slice(p+1))},type=t=>{if(typing)drop(typing);if(still||!b.sec){lb.textContent=t;return}let n=0;const f=()=>{n+=2;lb.textContent=t.slice(0,n);typing=n<t.length?after(14,f):null};f()},clear=()=>$$('.rk-bad',ask).forEach(e=>e.remove());
 const draw=()=>{const end=i>=Q.length;clear();log.innerHTML=end?A.map((a,j)=>`<div class="rk-ld"><span>${esc(Q[j].name)}</span><i></i><b>${esc(a||'-')}</b></div>`).join('')+`<p class="rk-end">${esc(el.dataset.done||'Done.')}</p>`:A.slice(0,i).map((a,j)=>`<p>${esc(Q[j].q)}</p><p class="rk-a">${esc(a||'-')}</p>`).join('');ask.style.display=end?'none':'';back.disabled=!i;enter.textContent=end?'Start again':'Enter';if(!end){type(Q[i].q);inp.value=A[i]||'';caret()}log.scrollTop=1e6};
 const read=(q,t)=>{const{e,k,O}=q;if(!t)return e.required?[0,q.need||'Type something first.']:[1,''];if(O){const o=O[+t-1]||O.find(o=>o.textContent.trim().toLowerCase().startsWith(t.toLowerCase()));if(!o)return[0,`Type a number from 1 to ${O.length}.`];o.selected=true;return[1,o.textContent.trim()]}if(k==='switch'){const y=/^y/i.test(t),n=/^n/i.test(t);if(!y&&!n)return[0,'Type yes or no.'];e.checked=y;return[1,y?'Yes':'No']}const old=e.value;e.value=t;if(!e.checkValidity()){const m=q.need||(e.type==='email'?'That does not look like a full address.':e.validationMessage);e.value=old;return[0,m]}return[1,t]};
 const next=()=>{const e=b.h.R(enter),q=b.q;b.h.send([[e.l,e.t],[q.l,e.t],[q.l,q.t+b.c0]],{speed:3.4});if(i>=Q.length){i=0;A=[];draw();return}clear();const[ok,v]=read(Q[i],inp.value.trim());if(!ok){const m=make('p','rk-bad',esc(v));m.setAttribute('role','alert');ask.append(m);log.scrollTop=1e6;return}A[i]=v;i++;draw();if(i===Q.length)deliver(el,F)};
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();b.h.set(K+'e',{lvl:-4.5});after(110,()=>b.h.set(K+'e',{lvl:0}));next()}});for(const k of['input','keyup','click','select','focus'])inp.addEventListener(k,caret);enter.onclick=()=>{next();if(i<Q.length)inp.focus({preventScroll:true})};back.onclick=()=>{i=i>=Q.length?Q.length-1:Math.max(0,i-1);draw();inp.focus({preventScroll:true})};draw();
 return{plan(c){const q=b.q,e=b.h.R(enter);c.cells.push({p:clip(rect(q.l-2,q.t-2,q.r+2,e.t),b.reg),m:'glass',l:-5},{k:K+'b',p:clip(rect(q.l-2,e.t,e.l,q.b+2),b.reg),t:.12},{k:K+'e',p:clip(rect(e.l,e.t,q.r+2,q.b+2),b.reg),m:'paint',t:.1})},enter:draw,reset(){i=0;A=[];draw()}}};

/* ---------- status: rings around a dark center. The whole vocabulary of light is here ---------- */
inners.status=(el,b)=>{const K=uid(),N=3;let R=[],full=[],inn=[],T=[],loops=[],beat=0,mode='';if(!$('strong',el))el.prepend(make('strong'));if(!$('p',el))el.append(make('p'));el.setAttribute('role','status');const st=$('strong',el),tx=$('p',el);
 const rings=(v,col)=>{for(let i=0;i<4;i++)b.h.glow(K+i,()=>full[i],v[i],col)},say=(t,x)=>{if(t!=null)st.textContent=t;if(x!=null)tx.textContent=x};
 const set=(k,t,x)=>{T.forEach(drop);T=[];beat=0;loops.forEach(q=>q&&(q.dead=true));loops=[];mode=k;const h=b.h,col=k==='need'?amber():null;if(!full.length)return say(t,x);rings([0,0,0,0],col);say(t,x);
  if(k==='send'||k==='done'||k==='need')for(let j=0;j<4;j++)T.push(after(j*85,()=>{if(j<3)h.send([inn[j],inn[j+1]],{col,tail:60});const a=plen(full[j])/2;for(const p of[piece(full[j],a),piece(full[j].slice().reverse(),a)])h.send(p,{col,tail:150,speed:3.2,power:1.1-j*.1});if(k==='done')h.glow(K+j,()=>full[j],.62,null);if(k==='need')h.glow(K+j,()=>full[j],.85,amber());if(k==='send'&&j===3){h.glow(K+3,()=>full[3],.45,null);T.push(after(1100,()=>h.glow(K+3,null,0)))}}));
  if(k==='need')T.push(after(600,()=>beat=1));if(k==='work')spin()};
 const spin=()=>{if(still||!Hull.ok)return rings([.3,.3,.3,.3],null);loops=full.flatMap((q,j)=>{const l=plen(q);return[0,.5].map(f=>b.h.send(q,{loop:true,from:l*((f+j*.13)%1),speed:l/1500,tail:l*.09,power:1}))})};
 return{big:1,corner:(r,s)=>Math.min(r.w,r.h)*.2,set,get mode(){return mode},plan(c){const w=b.q,cc=b.c0,z=Math.min(w.w*.062,w.h*.075,46),turn=q=>[q.a,[q.l+q.e,q.t],[q.r,q.t],[q.r,q.b-q.e],[q.r-q.e,q.b],[q.l,q.b],[q.l,q.t+q.e],q.a];R=[];for(let i=0;i<=N;i++){const d=i*z,e=cc-d*.586,l=w.l+d,t=w.t+d,r=w.r-d,m=w.b-d;R.push({p:cut(l,t,r,m,{tl:e,br:e}),a:[l+e/2,t+e/2],z:[r-e/2,m-e/2],l,t,r,b:m,e})}
   for(let i=0;i<N;i++){const q=R[i],n=R[i+1];c.cells.push({p:[q.a,[q.l+q.e,q.t],[q.r,q.t],[q.r,q.b-q.e],q.z,n.z,n.a],t:.10+i*.13,l:-i*1.6},{p:[q.a,n.a,n.z,q.z,[q.r-q.e,q.b],[q.l,q.b],[q.l,q.t+q.e]],t:.18+i*.13,l:-i*1.6})}c.cells.push({p:R[N].p,m:'void',l:-20});full=R.map(turn);inn=R.map(q=>q.a);full.forEach(p=>line(c,p));line(c,inn);line(c,R.map(q=>q.z));el.style.padding=`${z*N+14}px ${z*N+cc*.3+12}px`},
  wake(){set(el.dataset.state||'send')},act(v){if(v)set(v)},fit(){if(mode==='work'){loops.forEach(q=>q&&(q.dead=true));spin()}},tick(dt){if(beat>0&&!still){beat+=dt;const a=beat>4200?.85:.55+.35*Math.cos(beat/1400*Math.PI*2);for(let j=0;j<4;j++)b.h.glow(K+j,null,a);if(beat>4200)beat=0}}}};

/* ---------- shutters: slats that turn over. Past the halfway point you are looking at the other side, which is glass ---------- */
inners.shutters=(el,b)=>{const K=uid(),D=rowsOf(el),n=Math.max(3,D.length),word=el.dataset.front||'',ul=$('ul,ol',el);if(ul)ul.classList.add('rk-sr');let w=0,to=0,fz=0;const S=Array.from({length:n},(_,i)=>{const e=own(make('div','rk-slat',`<b></b><span>${esc(D[i]?D[i][0]:'')}<i>${esc(D[i]?D[i][1]:'')}</i></span>`));e.setAttribute('aria-hidden','true');e.firstChild.textContent=word;el.append(e);return e});
 const slat=i=>{const q=b.q,a=Math.PI*glide(cl(w*1.55-i*.55/(n-1))),c=Math.max(.035,Math.abs(Math.cos(a))),p=q.h/n,y=q.t+(i+.5)*p,h=p/2*c;return{a,c,p:clip(rect(q.l-2,y-h,q.r+2,y+h),b.reg),tilt:[0,cl(Math.tan(a)*.34,-.75,.75),0,y],m:a<Math.PI/2?'ceramic':'glass'}},turn=()=>{const o={};S.forEach((e,i)=>{const s=slat(i),c=b.h.by[K+i],k=s.a>=Math.PI/2;if(c){c.tilt=s.tilt;c.m=s.m}o[K+i]=s.p;e.style.transform=`scaleY(${s.c.toFixed(3)})`;e.firstChild.style.opacity=k?0:1;e.lastChild.style.opacity=k?1:0});b.h.shift(bb(b.reg),o)},set=v=>{v=+v;if(v===to)return;to=v;el.dataset.open=!!v;emit(el,v?'open':'close');if(still){w=to;turn()}};
 return{corner:(r,s)=>s?26:34,plan(c){c.cells.push({p:b.reg,m:'void',l:-20});S.forEach((e,i)=>{const s=slat(i);c.cells.push({k:K+i,p:s.p,m:s.m,tilt:s.tilt,t:.03+.035*(i%2),l:-1,c:1.6})})},fit(){const q=b.q,p=q.h/n;if(word){const m=inkOf(word);fz=300*Math.min(q.w*.84/m.w,q.h*.6/m.h)}S.forEach((e,i)=>{e.style.cssText=`top:${i*p}px;height:${p}px`;const f=e.firstChild.style;f.top=-i*p+'px';f.height=q.h+'px';f.fontSize=fz+'px'});turn()},get open(){return!!to},set,act(v){set(v==='open'?1:v==='close'?0:!to)},tick(dt){if(w!==to){w=to?Math.min(1,w+dt/760):Math.max(0,w-dt/760);turn()}}}};

/* ---------- transfer: two rooms and a channel. For anything that goes from here to there ---------- */
inners.transfer=(el,b)=>{const K=uid();let sw=null,side=0,busy=false,p=[],way=[],rooms=[],lane=0;const word=()=>shapeOf(el.dataset.dots||'ball',sw.n);
 return{big:1,get dots(){return sw},outline(){return p.length?p:null},plan(c){const s=b.q,c0=b.c0,sm=s.h>s.w,U=sm?s.h:s.w,V=sm?s.w:s.h,tw=sm?54:60,a=U*.385,z=U*.615,k=tw*.414,dy=Math.max(0,Math.min(V*.56-tw,z-a-2*k-10)),t1=(V-tw-dy)/2,t2=t1+dy,ua=a+(z-a-dy)/2,mp=(u,v)=>sm?[s.l+v,s.t+u]:[s.l+u,s.t+v];
   p=[[0,c0],[c0,0],[a,0],[a,t1],[ua,t1],[ua+dy,t2],[z,t2],[z,0],[U,0],[U,V-c0],[U-c0,V],[z,V],[z,t2+tw],[ua+dy-k,t2+tw],[ua-k,t1+tw],[a,t1+tw],[a,V],[0,V]].map(q=>mp(...q));c.cells.push({k:K,p,m:'void',l:-24});line(c,shut(p));const mid=(u,v)=>{const q=mp(u,v+tw/2);return[q[0]-s.l,q[1]-s.t]};way=[mid(a-26,t1),mid(a,t1),mid(ua-k/2,t1),mid(ua+dy-k/2,t2),mid(z,t2),mid(z+26,t2)];rooms=[0,1].map(i=>{const q=mp(i?(U+z)/2:a/2,V/2);return{x:q[0]-s.l,y:q[1]-s.t,w:sm?V:a,h:sm?a:V}});lane=tw*.3},
  fit(){if(!sw&&el.clientWidth){sw=swarm(el,b,{n:+el.dataset.count||1150,turn:false});if(still)build(sw,el.dataset.dots||'ball')}if(!sw)return;sw.lane=lane;sw.stage=()=>{const r=rooms[side];return{x:r.x,y:r.y,s:Math.min(r.w/3.9,r.h/2.3)}};sw.W=0;sw.fit();sw.cv.style.clipPath=css(p,b.q)},
  wake(){const a=word();typeof a==='string'?sw.become(a):sw.become(a,{view:flatView})},act(v){if(!sw)return;if(v&&v!=='go')return build(sw,v);if(busy)return;busy=true;const w=side?way.slice().reverse():way;side^=1;const a=word();sw.travel(w,typeof a==='string'?Dots.shape(a,sw.n):a,sw.stage());after(1900,()=>{busy=false;emit(el,'moved',{side})})}}};

/* ============================================================
   Pop-ups. Nothing floats above the hull: a menu slides out of the wall, a question comes down like a door, a message rises and sinks.
   They belong to an opening, and cover what is in it.
   ============================================================ */
class Over{
 constructor(b){this.b=b;const e=b.el,K=this.K=uid();this.menu=own(make('div','rk-menu'));this.menu.setAttribute('role','menu');this.q=own(make('div','rk-quest',`<div><strong id="${K}h"></strong><p></p></div><button type="button"></button><button type="button"></button>`));this.q.setAttribute('role','alertdialog');this.q.setAttribute('aria-labelledby',K+'h');this.note=own(make('div','rk-note','<span></span><button type="button"></button>'));this.note.setAttribute('role','status');[this.no,this.yes]=$$('button',this.q);this.undo=$('button',this.note);
  this.kids=()=>[...e.children].filter(x=>![this.menu,this.q,this.note].includes(x)&&!x.hidden);e.append(this.menu,this.q,this.note);this.items=[];this.mk=[];this.mt=this.qk=this.qt=this.nk=this.nt=0;pressy(b,this.no,K+'q0');pressy(b,this.yes,K+'q1');this.no.onclick=()=>this.answer(false);this.yes.onclick=()=>this.answer(true);this.undo.onclick=()=>this.sink('undo');b.el.addEventListener('keydown',x=>{if(x.key==='Escape'){if(this.qt)this.answer(false);else if(this.mt)this.pick(-1)}})}
 geo(){const q=this.b.q,s=this.b.small,n=Math.max(1,this.items.length),c=this.b.c0;return{iw:s?q.w*.6:Math.min(290,q.w*.42),ih:Math.min(s?52:62,(q.h-c-16)/n),y0:q.t+c,nw:s||q.w<460?q.w-c-34:Math.min(400,q.w*.6),nh:s?54:60,bh:s?72:84,sh:s?18:22,qh:q.h+12}}
 pol(){const b=this.b,q=b.q,g=this.geo(),o={},K=this.K,dy=(ease(this.qk)-1)*g.qh,R=(a,t,c,d)=>clip(rect(a,t+dy,c,d+dy),b.reg),y1=q.b-g.sh-g.bh,y2=q.b-g.sh,up=ease(this.nk)*g.nh,x1=q.r-b.c0-6,x0=x1-g.nw,xu=x1-this.undo.offsetWidth-18;
  this.mk.forEach((k,i)=>o[K+'m'+i]=k<=.01?GONE:clip(rect(q.l-2,g.y0+i*g.ih,q.l+g.iw*ease(k),g.y0+(i+1)*g.ih),b.reg));if(this.qk<=0)o[K+'qa']=o[K+'q0']=o[K+'q1']=o[K+'qs']=GONE;else{o[K+'qa']=R(q.l-2,q.t-14,q.r+2,y1);o[K+'q0']=R(q.l-2,y1,q.cx,y2);o[K+'q1']=R(q.cx,y1,q.r+2,y2);o[K+'qs']=R(q.l-2,y2,q.r+2,q.b+2)}
  o[K+'nt']=this.nk<=0?GONE:clip(rect(x0,q.b-up,x1,q.b+2),b.reg);o[K+'nl']=this.nk<=0?GONE:clip(lensB('',xu,q.b+g.nh-up).p,b.reg);return{o,dy,x0,x1,up,g}}
 plan(c){const K=this.K,{o,dy}=this.pol();c.cells.push(...this.mk.map((_,i)=>({k:K+'m'+i,p:o[K+'m'+i],t:.04+.06*(i%2)})),{k:K+'nt',p:o[K+'nt'],t:.06},{k:K+'nl',p:o[K+'nl'],...LN},{k:K+'qa',p:o[K+'qa'],t:.04},{k:K+'q0',p:o[K+'q0'],t:.12},{k:K+'q1',p:o[K+'q1'],m:'paint',t:.1},{k:K+'qs',p:o[K+'qs'],m:'stripes',off:-dy})}
 fit(){const g=this.geo(),n=this.items.length;this.menu.style.cssText=`top:${this.b.c0}px;width:${g.iw}px;height:${n*g.ih}px`;$$('button',this.menu).forEach(x=>{x.style.width=g.iw+'px';x.style.height=g.ih+'px'});this.note.style.width=g.nw+'px';this.note.style.height=g.nh+'px';this.rects=this.kids().map(e=>[e,this.b.h.R(e)]);this.put()}
 put(){const b=this.b,q=b.q,h=b.h,{o,dy,x0,x1,up,g}=this.pol(),K=this.K,n=this.items.length;if(h.by[K+'qs'])h.by[K+'qs'].off=-dy;h.shift(bb(b.reg),o);$$('button',this.menu).forEach((x,i)=>x.style.transform=`translate(${(ease(this.mk[i]||0)-1)*g.iw}px,${i*g.ih}px)`);this.q.style.transform=`translateY(${dy}px)`;this.note.style.transform=`translate(${x0-q.l}px,${q.h-up}px)`;
  /* what is underneath only shows where nothing covers it */
  const on=this.mk.some(k=>k>0)||this.qk>0||this.nk>0,e=this.mk.map(k=>q.l+g.iw*ease(k));for(const[x,r]of this.rects||[]){if(x===b.v.dots?.cv||on){let P=[[q.l+b.c0,q.t],[q.r,q.t],[q.r,q.b-b.c0],[q.r-b.c0,q.b],[x1,q.b],[x1,q.b-up],[x0,q.b-up],[x0,q.b],[q.l,q.b]];if(n){P.push([q.l,g.y0+n*g.ih]);for(let i=n-1;i>=0;i--)P.push([e[i],g.y0+(i+1)*g.ih],[e[i],g.y0+i*g.ih])}P.push([q.l,g.y0]);const top=this.qk>0?q.b+dy:q.t-9;x.style.clipPath=this.qk>=1?css(GONE,r):css(clip(P,rect(q.l-9,Math.min(q.b,top),q.r+9,q.b+9)),r)}else x.style.clipPath='';if(!on&&x===b.v.dots?.cv)x.style.clipPath=''}
  this.menu.inert=!this.mt||this.qt>0;this.q.inert=!(this.qk>.98&&this.qt);this.note.inert=!this.nt;this.menu.style.visibility=this.mk.some(k=>k>0)?'visible':'hidden';this.q.style.visibility=this.qk>0?'visible':'hidden';this.note.style.visibility=this.nk>0?'visible':'hidden'}
 tick(dt){if(still)return;let ch=false;this.mk.forEach((k,i)=>{if(k!==this.mt&&(!this.mt||!i||this.mk[i-1]>.28)){this.mk[i]=this.mt?Math.min(1,k+dt/190):Math.max(0,k-dt/170);ch=true}});if(this.qk!==this.qt){this.qk=this.qt?Math.min(1,this.qk+dt/250):Math.max(0,this.qk-dt/300);ch=true;if(this.qk===1){ring(this.b);this.no.focus({preventScroll:true})}}if(this.nk!==this.nt){this.nk=this.nt?Math.min(1,this.nk+dt/200):Math.max(0,this.nk-dt/240);ch=true}if(ch)this.put()}
 now(){if(still||!Hull.ok){this.mk=this.mk.map(()=>this.mt);this.qk=this.qt;this.nk=this.nt;this.put()}}
 open(items){if(this.mres)this.pick(-1);this.items=items.map(x=>typeof x==='string'?{label:x}:x);this.mk=this.items.map(()=>0);this.menu.innerHTML='';this.items.forEach((x,i)=>{const e=make('button',x.danger?'rk-danger':'',esc(x.label));e.type='button';e.setAttribute('role','menuitem');pressy(this.b,e,this.K+'m'+i);e.onclick=()=>{const g=this.geo(),q=this.b.q,y=g.y0+(i+1)*g.ih;this.b.h.send([[q.l+g.iw,y],[q.l,y]],{speed:3,done:()=>this.pick(i)})};this.menu.append(e)});this.b.h.layout();this.mt=1;this.now();$('button',this.menu)?.focus({preventScroll:true});return new Promise(r=>this.mres=r)}
 pick(i){this.mt=0;this.now();const r=this.mres;this.mres=null;r&&r(i)}
 ask(o){if(this.mt)this.pick(-1);if(this.qres)this.answer(false);$('strong',this.q).textContent=o.title||'Are you sure?';$('p',this.q).textContent=o.text||'';this.no.textContent=o.no||'Cancel';this.yes.textContent=o.yes||'Yes';this.back=document.activeElement;this.qt=1;this.now();return new Promise(r=>this.qres=r)}
 answer(v){this.qt=0;this.now();const r=this.qres;this.qres=null;this.back&&this.back.focus&&this.back.focus({preventScroll:true});r&&r(v)}
 say(t,o={}){if(this.nres)this.nres('gone');if(this.tm)drop(this.tm);$('span',this.note).textContent=t;this.undo.hidden=!o.undo;this.undo.textContent=o.undo===true?'Undo':o.undo||'';this.nt=1;this.b.h.set(this.K+'nl',{em:1});this.b.h.layout();this.now();const ms=o.ms||(o.undo?5200:2600);if(still)setTimeout(()=>this.sink('gone'),ms);else this.tm=after(ms,()=>this.sink('gone'));return new Promise(r=>this.nres=r)}
 sink(v){if(this.tm)drop(this.tm);this.nt=0;this.b.h.set(this.K+'nl',{em:0});this.now();const r=this.nres;this.nres=null;r&&r(v)}
}
const cover=async(to,from)=>{const b=partOf(to);if(!(b instanceof Bay))throw Error('Raccoon Orbital: menus, questions and messages need an opening, such as a window, screen, list or swap.');if(from){await send(from,to);ring(b)}if(!b.over){b.over=new Over(b);if(b.q)b.h.layout()}return b.over};
/* ============================================================
   Machines. Made of the same plates as everything else, moving.
   ============================================================ */
const TAU=Math.PI*2,polar=(x,y,a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r],oct=(x,y,r)=>{const c=r*.5858;return cut(x-r,y-r,x+r,y+r,{tl:c,tr:c,br:c,bl:c})},arc=(g,a,b,r,n=18)=>Array.from({length:n+1},(_,i)=>polar(g.x,g.y,a+(b-a)*i/n,r));
/* iris: six straight blades. Each one is the space between two edges of the hole, carried on until they reach the frame */
const ray=(p,d,O)=>{let best=null;O.forEach((a,i)=>{const b=O[(i+1)%O.length],e=[b[0]-a[0],b[1]-a[1]],n=d[0]*e[1]-d[1]*e[0];if(Math.abs(n)<1e-9)return;const w=[a[0]-p[0],a[1]-p[1]],t=(w[0]*e[1]-w[1]*e[0])/n,s=(w[0]*d[1]-w[1]*d[0])/n;if(t>1e-6&&s>=-1e-6&&s<=1+1e-6&&(!best||t<best.t))best={t,i,p:[p[0]+d[0]*t,p[1]+d[1]*t]}});return best};
kinds.iris=el=>{const K=uid();let g=null,k=0,to=0,sw=null,ring8=null;keep(el);
 const blades=()=>{const N=6,e=glide(k),r=.6+(g.r*.70-.6)*e,a0=-.2+1.15*e,v=Array.from({length:N},(_,i)=>polar(g.x,g.y,a0+i*TAU/N,r)),O=g.oct,w=v.map((p,i)=>{const q=v[(i+N-1)%N];return ray(p,[p[0]-q[0],p[1]-q[1]],O)}),o={[K+'eye']:v},tilt={};for(let i=0;i<N;i++){const a=w[i],b=w[(i+1)%N],p=[v[i],a.p];for(let j=a.i;j!==b.i;j=(j+1)%O.length)p.push(O[(j+1)%O.length]);p.push(b.p,v[(i+1)%N]);o[K+i]=p;const m=a0+(i+1.05)*TAU/N,c=polar(g.x,g.y,m,g.r*.6);tilt[K+i]=[-Math.sin(m)*.085,Math.cos(m)*.085,...c]}return{o,tilt,eye:v}};
 const show=()=>{const s=blades(),h=P.sec.h;for(const i in s.tilt)if(h.by[i])h.by[i].tilt=s.tilt[i];h.shift([g.x-g.r-1,g.y-g.r-1,g.x+g.r+1,g.y+g.r+1],s.o);el.style.clipPath=css(s.eye,g.q)};
 const P={get dots(){return sw},plan(c,r){const p=box(c,r),b=bb(p),X=r.cx,Y=r.cy,rr=Math.max(40,Math.min(r.w/2-34,r.h/2-36)),t=tone(c,el);g={x:X,y:Y,r:rr,oct:oct(X,Y,rr),q:r};ring8=oct(X,Y,rr+13);const s=blades();c.cells.push({p:clip(rect(b[0],b[1],X,b[3]),p),t:t+.06},{p:clip(rect(X,b[1],b[2],b[3]),p),t},{p:ring8,t:.34});for(let j=0;j<6;j++)c.cells.push({k:K+j,p:s.o[K+j],tilt:s.tilt[K+j],t:.10+.05*(j%3),l:-3,c:1.6});c.cells.push({k:K+'eye',p:s.eye,m:'void',l:-24});line(c,shut(p));line(c,shut(ring8));line(c,[[X,b[1]],[X,Y-rr-13]]);line(c,[[X,Y+rr+13],[X,b[3]]])},
  outline(){const O=ring8,o=[];O.forEach((p,i)=>{const q=O[(i+1)%8];o.push(p);if(Math.abs(p[1]-q[1])<1)o.push([g.x,p[1]])});return o},
  fit(){if(el.dataset.dots!=null&&!sw&&el.clientWidth){sw=swarm(el,null,{start:'ball',n:+el.dataset.count||1100});if(still)build(sw,el.dataset.dots)}if(sw){sw.stage=()=>({x:g.x-g.q.l,y:g.y-g.q.t,s:g.r*.52});sw.W=0;sw.fit()}show()},
  set(v){v=+v;if(v===to)return;to=v;el.dataset.open=!!v;if(sw){if(v)after(150,()=>build(sw,el.dataset.dots));else sw.to('ball',{speed:26})}emit(el,v?'open':'close');if(still){k=to;show()}},get open(){return!!to},act(v){ring(P);P.set(v==='open'?1:v==='close'?0:!to)},wake(){if(el.dataset.start==='open')P.set(1)},
  tick(dt){if(k!==to){k=to?Math.min(1,k+dt/520):Math.max(0,k-dt/420);show()}}};return P};
/* turntable: light comes in from below, waits in the groove, rides the turn and leaves on the new line */
kinds.turntable=el=>{const K=uid(),IN=Math.PI/2,OUT=[-3*Math.PI/4,-Math.PI/2,-Math.PI/4],names=(el.dataset.lines||'One,Two,Three').split(',').slice(0,3).map(s=>s.trim()),E=names.map(n=>{const e=own(make('em','rk-line',esc(n)));el.append(e);return e});let g=null,at=OUT[2],tw=null,cur=2,busy=false,reg=null;
 const disc=()=>({[K+'t0']:arc(g,at,at+Math.PI,g.r),[K+'t1']:arc(g,at+Math.PI,at+TAU,g.r),[K+'hub']:arc(g,at+TAU/16,at+TAU*15/16,g.r*.2,7)}),groove=()=>[polar(g.x,g.y,at,g.r*.2),polar(g.x,g.y,at,g.r)];
 const turn=(a,ms,done)=>{let d=(a-at)%TAU;if(d>Math.PI+.01)d-=TAU;if(d<-Math.PI-.01)d+=TAU;if(still||Math.abs(d)<.01){at=a;P.sec.h.shift(g.bb,disc());done();return}tw={a:at,d,t:0,ms:ms*(.55+.45*Math.abs(d)/Math.PI),done}};
 const P={plan(c,r){const p=reg=box(c,r),b=bb(p),[l,y0,e,y1]=b,X=r.cx,Y=r.cy+6,rr=Math.max(36,Math.min(r.w/2-96,r.h/2-62)),u=Y-y0,f=(s,x)=>Math.abs(x-X)>=u?{p:[X+s*u,y0],c:[]}:{p:[x,Y-Math.abs(x-X)],c:[[x,y0]]},a=f(-1,l),z=f(1,e);g={x:X,y:Y,r:rr,bb:[X-rr-3,Y-rr-3,X+rr+3,Y+rr+3],out:[a.p,[X,y0],z.p]};
   c.cells.push({p:[[X,Y],a.p,...(a.c.length?[]:[[l,y0]]),[l,y1],[X,y1]],t:.16},{p:[[X,Y],a.p,...a.c,[X,y0]],t:.04},{p:[[X,Y],[X,y0],...z.c,z.p],t:.12},{p:[[X,Y],z.p,...(z.c.length?[]:[[e,y0]]),[e,y1],[X,y1]],t:.22},{p:arc(g,0,TAU*47/48,rr+12,47),t:.34,gr:.1});const s=disc();c.cells.push({k:K+'t0',p:s[K+'t0'],t:.02},{k:K+'t1',p:s[K+'t1'],t:.2},{k:K+'hub',p:s[K+'hub'],m:'metal',l:1.5,c:2,t:.3,gs:.6});line(c,shut(p));
   OUT.forEach((a,j)=>{const z=dist(g.out[j],[X,Y]),q=(rr+12+z)/2,d=[Math.cos(a),Math.sin(a)],n=j===2?[-d[1],d[0]]:[d[1],-d[0]],P2=(s,t)=>[X+d[0]*(q+s)+n[0]*t,Y+d[1]*(q+s)+n[1]*t];c.cells.push({k:K+'o'+j,p:[P2(-15,0),P2(15,0),P2(8,12),P2(-8,12)],...LN,ax:[P2(-9,5),P2(9,5)]});line(c,[polar(X,Y,a,rr+12),g.out[j]])});line(c,[polar(X,Y,IN,rr+12),[X,y1]])},
  outline(){return reg&&g?[polar(g.x,g.y,IN,g.r+12)]:null},
  fit(){const h=P.sec.h,q=h.R(el);OUT.forEach((a,j)=>{const z=(g.r+12+dist(g.out[j],[g.x,g.y]))/2,p=polar(g.x,g.y,a,z),k=j===1?[p[0]-20,p[1]]:[j?Math.min(q.r,h.W)-24:q.l+24,p[1]+40],e=E[j];if(!e)return;e.style.left=k[0]-q.l+'px';e.style.top=k[1]-q.t+'px';e.style.translate=j?'-100% -50%':'0 -50%'})},
  wake(){P.sec.h.set(K+'o'+cur,{em:1})},get line(){return cur},
  go(n){if(busy)return;n=((n??cur+1)%3+3)%3;busy=true;const h=P.sec.h,h2=Hull.ok&&!still;h.set(K+'o'+cur,{em:0});turn(IN,240,()=>{h.send([polar(g.x,g.y,IN,g.r),polar(g.x,g.y,IN,g.r*.2)],{tail:60,speed:1.6});h.glow(K+'g',groove,.95,undefined);after(h2?130:0,()=>turn(OUT[n],430,()=>{h.glow(K+'g',null,0);h.send([polar(g.x,g.y,at,g.r*.2),g.out[n]]);after(60,()=>{cur=n;h.set(K+'o'+cur,{em:1});busy=false;emit(el,'pick',{index:n,value:names[n]})})}))})},
  act(v){P.go(v==null||v===''?undefined:/^\d+$/.test(v)?+v:Math.max(0,names.indexOf(v)))},
  tick(dt){if(!tw)return;const h=P.sec.h;tw.t=Math.min(1,tw.t+dt/tw.ms);at=tw.a+tw.d*glide(tw.t);h.shift(g.bb,disc());if(h.glows[K+'g']&&h.glows[K+'g'].to)h.glow(K+'g',groove,h.glows[K+'g'].to);if(tw.t===1){const f=tw.done;tw=null;f()}}};return P};
/* wheel: sectors on a ring that turns under your finger and docks. By default it picks the project color */
const COLORS=[{n:'Orange',c:'#ff4b1f',o:'#160602'},{n:'Yellow',c:'#ffc21a',o:'#171000'},{n:'Green',c:'#00b886',o:'#00130d'},{n:'Blue',c:'#2f62ff',o:'#ffffff'},{n:'Violet',c:'#9466ff',o:'#0d0320'},{n:'Red',c:'#f23a55',o:'#1c0008'}];
kinds.wheel=el=>{const K=uid(),L=(el.dataset.colors?el.dataset.colors.split(',').map(s=>{const[c,n]=s.trim().split(/\s+/);return{c,n:n||c}}):COLORS).slice(0,8),n=L.length,step=360/n,mine=!el.dataset.colors;let g=null,pos=0,vel=0,goal=0,pickd=0,docked=true,grab=null,sw=null,quad=null;keep(el);for(const[k,v]of[['role','slider'],['tabindex',0],['aria-valuemin',1],['aria-valuemax',n]])if(!el.hasAttribute(k))el.setAttribute(k,v);if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label','Color');
 const rng=(R,f=0,e=360,m=72)=>Array.from({length:m+(e-f===360?0:1)},(_,i)=>polar(g.x,g.y,(f+(e-f)*i/m)*Math.PI/180,R)),mid=i=>g.dir+(i-pos)*step,sec=i=>{const a=mid(i),w=step/2;return[...rng(g.r-20,a-w,a+w,10),...rng(g.r*.40,a+w,a-w,6)]},chip=i=>{const a=mid(i),w=step/3;return[...rng(g.r*.845,a-w,a+w,6),...rng(g.r*.70,a+w,a-w,5)]},rgb=i=>Hull.rgb(L[i].c);
 const lit=v=>P.sec.h.glow(K+'g',()=>shut(sec(pickd)),v,rgb(pickd)),spin=()=>{const h=P.sec.h;for(let i=0;i<n;i++){h.move(K+'s'+i,sec(i));h.move(K+'c'+i,chip(i))}h.glow(K+'g',()=>shut(sec(pickd)),h.glows[K+'g']?h.glows[K+'g'].to:.5);if(sw)sw.yaw=sw.by=pos*step*Math.PI/180};
 const say=()=>{attr(el,'aria-valuenow',pickd+1);attr(el,'aria-valuetext',L[pickd].n)},dock=()=>{docked=true;const h=P.sec.h,c=rgb(pickd);h.set(K+'d',{em:1,col:c});const go=()=>{if(mine)color(L[pickd].n.toLowerCase());h.set(K+'d',{col:null});emit(el,'pick',{index:pickd,value:L[pickd].c,name:L[pickd].n});if(mine)for(const s of secs)if(s.lit)s.h.send(spine(s.h),{speed:5,tail:260,power:.9})};const t=el.dataset.to&&partOf(el.dataset.to);if(t)send(el,t.el,{col:c}).then(()=>{ring(t,{col:c,tail:140});go()});else go()};
 const change=()=>{const m=((Math.round(grab?pos:goal)%n)+n)%n;if(m!==pickd||(docked&&!grab)){pickd=m;docked=false;say();P.sec.h.set(K+'d',{em:0});lit(.95)}},turnTo=v=>{goal=v;change();if(still){pos=goal;spin();dock()}};
 const ang=e=>{const r=el.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
 el.addEventListener('pointerdown',e=>{grab={a:ang(e),m:0};el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!grab)return;let d=ang(e)-grab.a;if(d>180)d-=360;if(d<-180)d+=360;grab.a+=d;grab.m+=Math.abs(d);if(grab.m>2){vel=0;pos-=d/step;spin();change()}});
 el.addEventListener('pointerup',e=>{if(!grab)return;const q=grab;grab=null;if(q.m>2){docked=false;return turnTo(Math.round(pos))}let d=Math.round((ang(e)-g.dir)/step);while(d>n/2)d-=n;while(d<=-n/2)d+=n;turnTo(Math.round(goal)+d)});el.addEventListener('pointercancel',()=>{if(grab){grab=null;turnTo(Math.round(pos))}});el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();turnTo(goal+d)}});
 const P={plan(c,r){const h=c.h,hb=marg(c,el,r),b=bb(hb),x=r.cx,y=r.cy,R=r.w/2;if(g===null&&mine){const i=L.findIndex(q=>q.n.toLowerCase()===now.color||q.c===now.color);pos=goal=pickd=Math.max(0,i)}g={x,y,r:R,dir:h.small||el.dataset.dock==='bottom'?90:0};quad=hb;const T=[.04,.12,.18,.08],Q=[[b[0],b[1],x,y],[x,b[1],b[2],y],[b[0],y,x,b[3]],[x,y,b[2],b[3]]];Q.forEach((q,i)=>{const p=rect(...q);c.cells.push({p,t:T[i]});line(c,shut(p))});
   c.cells.push({p:rng(R),t:.34,gr:.1});line(c,shut(rng(R,0,360,72)));for(let i=0;i<n;i++)c.cells.push({k:K+'s'+i,p:sec(i),t:.08+.05*(i%2)});for(let i=0;i<n;i++)c.cells.push({k:K+'c'+i,p:chip(i),m:'swatch',gs:.55,col:rgb(i)});const at=(q,a)=>polar(x,y,a*Math.PI/180,q),d=g.dir;c.cells.push({p:rng(R*.4,0,360,48),m:'void',l:-22},{k:K+'d',p:[at(R-15,d-4.5),at(R,d-4.5),at(R,d+4.5),at(R-15,d+4.5)],m:'lens',c:1.2,e:1,gs:.6});for(const s of[45,135,225,315])c.cells.push({p:[at(R-13,s-1.6+d),at(R-5,s-1.6+d),at(R-5,s+1.6+d),at(R-13,s+1.6+d)],m:'metal',c:1,t:.2,gs:.5});P.at=at(R,d)},
  outline(){return[polar(g.x,g.y,Math.PI,g.r),polar(g.x,g.y,-Math.PI/2,g.r)]},
  fit(){if(!sw&&el.clientWidth){sw=swarm(el,null,{n:900,start:'ball',turn:false,size:1.5});sw.cv.classList.add('rk-hub')}lit(.5);say()},act(v){if(/^\d+$/.test(v))turnTo(+v);else ring(P)},
  tick(dt){if(grab||!g||still)return;const s=Math.min(dt,40)/1000;if(Math.abs(goal-pos)>.0005||Math.abs(vel)>.002){for(let i=0;i<4;i++){vel+=((goal-pos)*210-vel*21)*s/4;pos+=vel*s/4}spin();if(!docked&&Math.abs(goal-pos)<.03)dock()}else if(pos!==goal){pos=goal;vel=0;spin()}}};return P};
/* board: loose plates around an opening. Press one and light runs out through every gap */
kinds.board=(el,sec)=>{const K=uid();let sw=null,o=null,F=[],O=null,hit=null;const B8=Array.from({length:8},(_,i)=>{const b=own(make('button','rk-loose'));b.type='button';b.tabIndex=-1;b.setAttribute('aria-hidden','true');el.append(b);return b});queueMicrotask(()=>B8.forEach((b,i)=>{pressy(P,b,K+i);b.addEventListener('click',()=>{const c=bb(F[i]),q=P.sec.h.R(el),x=(c[0]+c[2])/2,y=(c[1]+c[3])/2;ripple(P.sec,F[i][0]);sw&&sw.kick(x-q.l,y-q.t,1.5)})}));
 const P={get dots(){return sw},plan(c,r){const b=bb(box(c,r)),X=b[0],Y=b[1],w=b[2]-X,h=b[3]-Y,V=(x,y)=>[X+x,Y+y],a=w*.33,z=w*.69,p=h*.29,q=h*.6,d=Math.min(w,h)*.12,k=Math.min(a*.8,(h-q)*.5),m=Math.min((w-z)*.7,p*.5),s=h*.83,T0=V(0,0),T1=V(a+d,0),T2=V(w,0),A=V(a,d),L1=V(0,p),C=V(a,p),D=V(z,p),Dk=V(z+m,p-m),R1=V(w,p-m),G=V(a,q),Gk=V(a-k,q+k),L2=V(0,q+k),I=V(z,q-d),J=V(z+d,q),R2=V(w,q),M0=V(z-d,q),B0=V(0,h),M=V(a,s),B1=V(a,h),N=V(z+d,s),B2=V(z+d,h),B3=V(w,h);
   O=[C,D,I,M0,G];F=[[T0,T1,A,C,L1],[T1,T2,R1,Dk,D,C,A],[L1,C,G,Gk,L2],[D,Dk,R1,R2,J,I],[L2,Gk,G,M,B1,B0],[G,M0,I,J,N,M],[M,N,B2,B1],[J,R2,B3,B2,N]];const t=[.02,.1,.2,.26,.12,.05,.3,.16];F.forEach((p,i)=>{c.cells.push({k:K+i,p,t:t[i],m:i===6?'paint':'ceramic'});line(c,shut(p))});c.cells.push({k:K+'w',p:O,m:'void',l:-24});P.p=O},
  outline(){return O},fit(){const q=P.sec.h.R(el),c=bb(O);F.forEach((p,i)=>{const z=bb(p);B8[i].style.cssText=`left:${z[0]-q.l}px;top:${z[1]-q.t}px;width:${z[2]-z[0]}px;height:${z[3]-z[1]}px;clip-path:${css(p,{l:z[0],t:z[1]})}`});if(!sw&&el.clientWidth){sw=swarm(el,null,{n:+el.dataset.count||460,turn:false,sway:false});if(still)build(sw,el.dataset.dots||'ball')}if(sw){sw.stage=()=>({x:(c[0]+c[2])/2-q.l,y:(c[1]+c[3])/2-q.t,s:Math.min((c[2]-c[0])/2.5,(c[3]-c[1])/2.5)});sw.W=0;sw.fit();sw.cv.style.clipPath=css(O,q)}},
  wake(){ripple(P.sec,O[0]);if(sw)build(sw,el.dataset.dots||'ball')},act(v){ripple(P.sec,P.from||O[0]);if(sw&&v)build(sw,v)}};return P};
/* gate: stopped until you hold it. The stripes slide away and arrows show which way it goes */
kinds.gate=el=>{const K=uid(),T=(el.dataset.locked||'Release locked|Hold to open').split('|'),U=(el.dataset.open||'Released|Press to lock again').split('|'),need=+el.dataset.hold||650;el.innerHTML='';const st=own(make('strong')),tx=own(make('span'));el.append(st,tx);let g=null,k=0,to=0,hold=0,down=false,was=false;
 const face=()=>{const s=to?U:T;st.textContent=s[0]||'';tx.textContent=s[1]||''},bar=()=>rect(g.gx+(g.vr-g.gx-(P.sec.h.small?10:22))*k,g.y,g.x1,g.b),off=()=>-(g.vr-g.gx)*k,out=()=>[[g.lx,g.y],[g.gx,g.y],[g.gx,g.b],[g.x0,g.b],[g.x0,g.y],[g.lx,g.y]];face();
 const P={plan(c,r){const h=c.h,p=P.p=box(c,r),b=bb(p),vl=Math.max(b[0],0),vr=Math.min(b[2],h.W),gx=vl+(vr-vl)*(h.small?.7:.62);g={x0:b[0],y:b[1],x1:b[2],b:b[3],gx,vr,lx:r.l+Math.min(r.w*.2,h.small?34:80)};c.cells.push({p:rect(gx,g.y,g.x1,g.b),m:'void',l:-22});const n=3,H=g.b-g.y,cw=(vr-gx)/(n+1.2),Y=(g.y+g.b)/2;for(let i=0;i<n;i++){const a=Math.min(H*.26,cw*.56),e=a*.62,X=gx+cw*(i+1.1)-(a+e)/2;c.cells.push({k:K+'c'+i,p:[[X,Y-a],[X+e,Y-a],[X+a+e,Y],[X+e,Y+a],[X,Y+a],[X+a,Y]],m:'lens',c:1.6,ax:[[X+e*.5,Y-a*.8],[X+a*.8+e*.5,Y],[X+e*.5,Y+a*.8]]})}
   c.cells.push({k:K+'b',p:bar(),m:'stripes',off:off(),l:.8},{k:K,p:rect(g.x0,g.y,gx,g.b),m:'hazard',t:.1},lensT(K+'L',g.lx,g.y));line(c,shut(p));line(c,[[gx,g.y],[gx,g.b]]);P.at=[g.lx,g.y]},
  outline(){return P.p},get open(){return!!to},
  set(v){v=+v;if(v===to)return;to=v;face();const h=P.sec.h;h.set(K+'L',{em:v});h.glow(K+'h',null,0);for(let i=0;i<3;i++)after(v?260+i*110:0,()=>h.set(K+'c'+i,{em:to}));if(still){k=to;h.move(K+'b',bar(),off())}emit(el,v?'open':'close');if(v&&el.dataset.to)fire(el,el.dataset.to,el.dataset.do)},act(v){ring(P);if(v==='open'||v==='close')P.set(v==='open')},
  tick(dt){const h=P.sec.h;if(!g)return;if(down&&!to){hold=Math.min(1,hold+dt/need);if(hold>=1){down=false;hold=0;h.set(K,{lvl:0});P.held=true;P.set(1)}}else if(hold>0)hold=Math.max(0,hold-dt/260);if(hold>0||was){was=hold>0;h.glow(K+'h',()=>{const p=out();return piece(p,Math.max(1,plen(p)*hold))},hold>0?1.1:0,undefined,true)}if(k!==to){const d=to-k;k=Math.abs(d)<.003?to:k+d*(1-Math.exp(-dt/95));h.move(K+'b',bar(),off())}}};
 el.addEventListener('pointerdown',()=>{if(!to&&!el.disabled){P.held=false;down=true;P.sec.h.set(K,{lvl:-3})}});for(const e of['pointerup','pointerleave','pointercancel'])el.addEventListener(e,()=>{down=false;P.sec.h.set(K,{lvl:0})});el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('click',e=>{if(P.held){P.held=false;return}if(to)P.set(0);else if(!e.detail)P.set(1)});return P};

/* ============================================================
   Starting up, and the few things a page needs to call.
   ============================================================ */
const root=document.documentElement,now={theme:'dark',color:'orange'};
const lum=c=>{const v=Hull.rgb(c).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
function color(c){c=(c||'orange').toLowerCase();const q=COLORS.find(x=>x.n.toLowerCase()===c||x.c===c)||(/^#[0-9a-f]{6}$/.test(c)?{c,o:lum(c)>.2?'#120a06':'#ffffff'}:COLORS[0]);now.color=q.n?q.n.toLowerCase():q.c;root.style.setProperty('--acc',q.c);root.style.setProperty('--on',q.o);if(root.dataset.color!==now.color)root.dataset.color=now.color;Hull.look({accent:q.c});if(still)Dots.redraw()}
function theme(t){if(t==='toggle')t=now.theme==='dark'?'light':'dark';now.theme=t==='light'?'light':'dark';if(root.dataset.theme!==now.theme)root.dataset.theme=now.theme;Hull.look({dark:now.theme==='dark'});for(const b of $$('[data-rk-theme]')){attr(b,'aria-label',`Switch to ${now.theme==='dark'?'light':'dark'}`);if(!b.children.length)b.innerHTML='<i></i><span></span>';const s=$('span',b),w=now.theme==='dark'?'Dark':'Light';if(s&&s.textContent!==w)s.textContent=w}}
const scan=()=>{for(const e of $$('[data-rk=hull]'))if(!e.rkSec){e.rkSec=new Sec(e);seen.observe(e)}secs.sort((a,b)=>a.el.compareDocumentPosition(b.el)&4?-1:1)};
/* waking: light runs down the hull and starts each section as you reach it */
let ready=false;const wake=s=>{if(s.lit||!s.h.W)return;s.lit=true;const i=secs.indexOf(s);for(let j=0;j<i;j++){const q=secs[j];if(!q.lit){q.lit=true;q.on.forEach(p=>p.wake&&p.wake())}q.h.glow('spine',()=>spine(q.h),.34)}const w=s.on.filter(p=>p.wake),h=s.h;w.forEach((p,j)=>{const O=p.outline&&p.outline(),r=O&&route(s,[h.sx,0],O),go=once(()=>{if(r)p.from=r[r.length-1];p.wake()});if(!r||still||!Hull.ok)return after(j*140,go);const L=plen(r),v=Math.max(2.5,L/520);h.send(r,{speed:v,wait:j*140,done:go});after(L/v+j*140+450,go)});if(!w.length)h.send(spine(h),{speed:3})};
const seen=new IntersectionObserver(l=>l.forEach(e=>{const s=e.target.rkSec;s.near=e.isIntersecting;if(ready&&s.near)wake(s)}),{rootMargin:'-22% 0px -22% 0px'});
const fonts=async()=>{const got=Promise.all(['800 40px Oxanium','400 40px Oxanium','700 40px "Kode Mono"','400 40px "Kode Mono"'].map(q=>document.fonts.load(q,'ORBITAL aŁ')));let late=false;await Promise.race([got.catch(()=>{}),new Promise(r=>setTimeout(r,2500)).then(()=>late=true)]);if(late)got.then(fonts).catch(()=>{});for(const k in INK)delete INK[k];for(const s of secs){s.h.free();if(s.h.W)s.h.layout()}};
let lx=0,ly=0,lamp=false;const aim=()=>{for(const s of secs){const h=s.h;if(!h.seen)continue;const r=h.el.getBoundingClientRect();h.lamp.tx=lx-r.left;h.lamp.ty=ly-r.top;h.lamp.ta=lamp&&ly>r.top-300&&ly<r.bottom+300?.62:0}};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){lx=e.clientX;ly=e.clientY;lamp=true;aim()}},{passive:true});addEventListener('scroll',aim,{passive:true});root.addEventListener('pointerleave',()=>{lamp=false;aim()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rk-theme]');if(b){theme('toggle');try{localStorage.setItem('rk-theme',now.theme)}catch{}}});
/* the page can change at any time: add parts, change their state, swap what they are made of */
new MutationObserver(ms=>{let add=false;for(const m of ms){const t=m.target;if(t===root){if(m.attributeName==='data-theme'&&root.dataset.theme!==now.theme)theme(root.dataset.theme);if(m.attributeName==='data-color'&&root.dataset.color!==now.color)color(root.dataset.color);continue}if(!t.closest||t.closest('[data-rk-own]'))continue;if(m.type==='childList'&&[...m.addedNodes].every(n=>n.dataset&&n.dataset.rkOwn!=null)&&!m.removedNodes.length)continue;if(m.type==='childList')add=true;const s=t.closest('[data-rk=hull]');if(s&&s.rkSec){if(m.type==='attributes'&&m.attributeName.startsWith('aria'))s.rkSec.sync();else s.rkSec.soon()}}if(add)scan()}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-theme','data-color','data-rk','data-m','data-on','data-lamp','hidden','class','aria-pressed','aria-current','aria-selected','aria-checked','aria-expanded']});
const view=(t,k)=>{const p=partOf(t);if(!p)throw Error(`Raccoon Orbital: nothing matches ${t}.`);return p instanceof Bay?(k?p.views.find(v=>v[k])||p.v:p.v):p};

/* looks over the page and says what is wrong, in plain words */
function check(){const out=[],say=(k,t)=>out.push({k,t}),name=e=>`"${(e.textContent||e.getAttribute('aria-label')||e.id||e.dataset.rk||e.tagName).trim().replace(/\s+/g,' ').slice(0,40)}"`;if(!document.fonts.check('800 40px Oxanium')||!document.fonts.check('400 20px "Kode Mono"'))say('fonts','Oxanium or Kode Mono did not load. Check the fonts link in <head>.');if(root.scrollWidth>root.clientWidth+1)say('width',`The page is ${root.scrollWidth-root.clientWidth}px wider than the screen, so it scrolls sideways.`);
 for(const s of secs){const h=s.h,id=s.el.id?`#${s.el.id}`:`section ${secs.indexOf(s)+1}`;if(!h.W)continue;if(h.cells.length>255)say('size',`${id} has ${h.cells.length} parts. The limit is 255. Split it.`);if(h.H>3200)say('size',`${id} is ${Math.round(h.H)}px tall. Split it into sections of about one screen each.`);const paint=s.on.filter(p=>p.el.dataset.rk==='paint'||p.el.dataset.m==='paint').length;if(paint>2)say('paint',`${id} has ${paint} painted parts. Paint is for the one thing that matters most.`);
  const w=document.createTreeWalker(s.el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(e.closest('[data-rk-own],[data-rk=decal],.rk-sr,[hidden],[inert]')||getComputedStyle(e).visibility==='hidden')continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects()){const o=s.el.getBoundingClientRect(),a=[q.left-o.left+1,q.top-o.top+q.height*.22,q.right-o.left-1,q.bottom-o.top-q.height*.22];if(q.width<3)continue;if(s.segs.some(([u,v])=>{let p=[u,v],t0=0,t1=1;for(const i of[0,1]){const d=v[i]-u[i],lo=a[i],hi=a[i+2];if(Math.abs(d)<.01){if(u[i]<lo||u[i]>hi)return false}else{let x=(lo-u[i])/d,y=(hi-u[i])/d;if(x>y)[x,y]=[y,x];t0=Math.max(t0,x);t1=Math.min(t1,y);if(t0>t1)return false}}return true})){say('gap',`${id}: a gap cuts through the text ${name(e)}. Give the opening its own place in the grid, or move the text.`);break}}
   if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&/hidden|clip/.test(getComputedStyle(e).overflowX)&&getComputedStyle(e).textOverflow!=='ellipsis')say('cut',`${id}: the text ${name(e)} does not fit.`)}
  for(const p of s.on){const e=p.el,t=e.dataset.to&&e.dataset.rk!=='gate'?partOf(e.dataset.to):null;if(e.dataset.to&&!partOf(e.dataset.to))say('link',`${id}: ${name(e)} points to ${e.dataset.to}, which is not a part.`);if(t&&t.sec===s&&p.at&&t.outline&&!route(s,p.at,t.outline()))say('route',`${id}: light cannot get from ${name(e)} to ${e.dataset.to}. Put them in the same grid, with no space between.`);let a=e.parentElement;while(a&&a!==s.el){const o=getComputedStyle(a).overflowY;if(/auto|scroll/.test(o)&&a.scrollHeight>a.clientHeight+2&&!a.dataset.rkOwn){say('scroll',`${id}: ${name(e)} is a plate inside something that scrolls. Plates cannot scroll. Use a list, drum, drawers or pages.`);break}a=a.parentElement}}}
 for(const b of $$('.rk-rowsbox'))if(b.clientWidth){const cut=$$('b',b).filter(e=>e.scrollWidth>e.clientWidth+1);if(cut.length)say('cut',`${name(b)==='""'?'A list':'The list '+JSON.stringify(b.getAttribute('aria-label')||'')} cuts off ${cut.length===1?'a name':cut.length+' names'}, such as ${name(cut[0])}. Make the list wider or the name shorter.`)}
 for(const e of $$('[data-rk=window]'))if(e.dataset.dots==null&&![...e.children].some(k=>k.dataset.rkOwn==null))say('empty',`The window ${e.id?'#'+e.id:name(e)} is empty. Give it data-dots or a picture.`);
 const seenT=new Set,u=out.filter(o=>!seenT.has(o.t)&&seenT.add(o.t));if(u.length)console.warn('Raccoon Orbital check:\n'+u.map(o=>'- '+o.t).join('\n'));else console.info('Raccoon Orbital check: no problems found.');return u.map(o=>o.t)}

const Orbital={version:'2.0.0',Hull,Dots,check,color,theme,colors:COLORS,
 /* runs once everything is in place, even if that already happened */ready:f=>new Promise(r=>{const go=()=>{f&&f();r()};ready?go():document.addEventListener('rk:ready',go,{once:true})}),
 get dark(){return now.theme==='dark'},get still(){return still},
 /* light */send:(from,to)=>fire(from,to),ripple(t){const p=partOf(t);p&&ripple(p.sec,p.at||(p.outline&&p.outline()[0]))},flash(t,o){const p=partOf(t);if(p){ring(p,o);glint(p)}},
 /* dots */dots(t){const v=view(t,'dots'),f=()=>v.dots,go=s=>v.big&&v.show?v.show(s):f()&&build(f(),s);return{show:go,say:s=>go('word:'+s),wait:()=>go('wait'),done:()=>go('check'),scatter:()=>go('heap'),poke:()=>f()&&f().kick(f().st.x,f().st.y,1.4)}},
 shape(name,m){Dots.MODEL[name]=()=>({f:m.faces.flat(),s:m.scale||1,yaw:m.yaw??-.5,pitch:m.pitch??.3})},picture(name,f){PIC[name]=f},box:(x,y,z,w,h,d,taper=1,accent=0)=>Dots.box(x,y,z,w,h,d,taper,+accent),face:(points,accent=0)=>Dots.face(points,+accent),mirror:f=>Dots.mix(f.flat()),
 /* parts */show(t,n){const p=partOf(t);p&&p.show&&p.show(n)},status(t,k,title,text){view(t,'set').set(k,title,text)},open(t,v=true){const p=view(t,'set');p.set(v)},close(t){view(t,'set').set(false)},go(t,n){view(t,'go').go(n)},items(t,a){view(t,'set').set(a.map(x=>Array.isArray(x)?[x[0],x[1]??'',x[2]??x[0]]:typeof x==='string'?[x,'',x]:[x.name,x.note??'',x.value??x.name]))},reset(t){view(t,'reset').reset()},value(t,v){const e=$(t);const Q='input,select,textarea,progress',i=e.matches(Q)?e:$(Q,e);if(i.type==='checkbox')i.checked=!!v;else i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}))},
 /* pop-ups */async ask(t,o={}){return(await cover(t,o.from)).ask(o)},async say(t,text,o={}){return(await cover(t,o.from)).say(text,o)},async menu(t,items,o={}){return(await cover(t,o.from)).open(items)},
 refresh(){scan();secs.forEach(s=>s.h.W&&s.h.layout())}};
window.Orbital=window.Ratkey=Orbital; /* the second name keeps pages made with version 1 working */
const start=()=>{let t=root.dataset.theme;try{t=localStorage.getItem('rk-theme')||t}catch{}theme(t);color(root.dataset.color);scan();let last=performance.now();const loop=t=>{const dt=Math.min(t-last,60);last=t;for(const q of timers.slice()){q.ms-=dt;if(q.ms<=0){drop(q);q.f()}}for(const s of secs)if(s.h.near)s.tick(dt);Dots.tick(dt);Hull.tick(dt);requestAnimationFrame(loop)};requestAnimationFrame(loop);
 fonts().then(function up(){if(secs.some(s=>s.el.isConnected&&s.el.getClientRects().length&&!s.h.W))return requestAnimationFrame(up);ready=true;secs.forEach(s=>s.near&&wake(s));emit(document,'ready');if(/[?&#]rk-check/.test(location.href))setTimeout(()=>{const l=check(),d=own(make('pre','rk-report'));d.textContent=l.length?'Raccoon Orbital check found '+l.length+':\n\n'+l.map(x=>'- '+x).join('\n'):'Raccoon Orbital check: no problems found.';document.body.append(d)},1200)})};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
