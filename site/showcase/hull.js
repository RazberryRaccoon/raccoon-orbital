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
const EB=384,WB=4096,TL=144,R=131;

class H{
 constructor(el,plan){Object.assign(this,{el,plan,cells:[],by:{},wires:[],pulses:[],glows:{},st:{},need:true,seen:false,near:false,lamp:{x:0,y:0,tx:0,ty:0,a:0,ta:0},data:new Float32Array(512*10*4),cd:new Float32Array(256*3*4),W:0,H:0});
  this.c=document.createElement('canvas');this.c.className='hull';this.c.setAttribute('aria-hidden','true');el.prepend(this.c);this.g=this.c.getContext('2d',{alpha:false});all.push(this);
  new ResizeObserver(()=>this.layout()).observe(el);
  new IntersectionObserver(([e])=>{this.near=e.isIntersecting;if(!this.near&&ok){this.free();this.c.width=this.c.height=1;this.blank=true}},{rootMargin:'70% 0px'}).observe(el);
  new IntersectionObserver(([e])=>{this.seen=e.isIntersecting}).observe(el)}
 R(s){const e=typeof s==='string'?this.el.querySelector(s):s,o=this.el.getBoundingClientRect(),r=e.getBoundingClientRect(),l=r.left-o.left,t=r.top-o.top;return{l,t,r:l+r.width,b:t+r.height,w:r.width,h:r.height,cx:l+r.width/2,cy:t+r.height/2,e}}
 RR(s){return[...this.el.querySelectorAll(s)].map(e=>this.R(e))}
 layout(){const W=this.el.clientWidth,h=this.el.clientHeight;if(!W||!h)return;const S=Math.min(devicePixelRatio||1,2);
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
  this.wires.forEach((w,i)=>d.set(w,(WB+i)*4));if(EB+e>WB||this.cells.length>128)console.error('Hull: too many parts',e,this.cells.length);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex.a);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,512,10,gl.RGBA,gl.FLOAT,d);this.packC()}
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
  for(const c of this.cells)if(c.m==='lens'&&c.em>.02&&!c.hid){const b=c.bb,k=c.col||accent,x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;seg(c.ax||(b[3]-b[1]>b[2]-b[0]?[[x,b[1]+4],[x,b[3]-4]]:[[b[0]+4,y],[b[2]-4,y]]),(p,q)=>L.push([...p,...q,-1e4,c.em*.75,1,-1,...k,0]))}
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
