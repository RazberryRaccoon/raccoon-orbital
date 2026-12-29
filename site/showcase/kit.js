/* Shared by every section: the list of sections in page order, and the type */
const Kit={list:[],add(el,hull,wake){this.list.push({el,hull,wake})},
 /* keep only what lies inside a convex outline */
 GONE:[[-60,-60],[-59,-60],[-59,-59]],
 clip(p,R){let o=p;for(let i=0;i<R.length&&o.length;i++){const a=R[i],b=R[(i+1)%R.length],s=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),n=[];o.forEach((q,j)=>{const r=o[(j+1)%o.length],u=s(q),v=s(r);if(u>=0)n.push(q);if((u>0&&v<0)||(u<0&&v>0)){const t=u/(u-v);n.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t])}});o=n}return o.length>2?o:Kit.GONE},
 /* an outline as a CSS clip, measured from a box */
 css:(p,q)=>`polygon(${p.map(v=>(v[0]-q.l).toFixed(1)+'px '+(v[1]-q.t).toFixed(1)+'px')})`};
/* Type. Two stock fonts, two jobs each: Oxanium for big bold lettering and reading, Kode Mono for headers and screens.
   This part looks after the big lettering, which is printed on the hull itself */
Kit.decal='800 300px Oxanium';Kit.track=26;Kit.ink={};
/* true size of big lettering. Browsers disagree about it, so it is drawn once out of sight and the ink is measured */
Kit.span=(g,s,k=1)=>{const set=c=>{c.font=Kit.decal;if('letterSpacing'in c)c.letterSpacing=Kit.track*k+'px'};set(g);if(Kit.ink[s])return Kit.ink[s];
 const W=2100,H=420,X=80,Y=340,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});set(q);q.fillText(s,X,Y);const d=q.getImageData(0,0,W,H).data;let l=W,r=0,t=Y;
 for(let y=0;y<Y;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>127){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y}
 const o=r>l?{l:X-l,a:Y-t,w:r-l+1}:{l:0,a:200,w:1200};if(document.fonts.check(Kit.decal))Kit.ink[s]=o;return o};
/* the name painted across the first hull: the raccoon, then two words the same width, each on its own plates */
Kit.name=['RACCOON','ORBITAL'];Kit.logo={w:248,h:156,d:'M70 62L48 62L64 78L86 78ZM178 62L162 78L184 78L200 62ZM64 0L40 0L28 12L28 44L0 72L0 96L24 120L52 120L88 156L160 156L196 120L224 120L248 96L248 72L220 44L220 12L208 0L184 0L160 24L88 24ZM104 114L144 114L144 126L124 146L104 126ZM90 48L114 72L114 88L76 88L54 110L36 110L12 86L50 48ZM194 110L172 88L134 88L134 72L158 48L198 48L236 86L212 110Z'};
Kit.lines=()=>{const g=document.createElement('canvas').getContext('2d');return Kit.name.reduce((n,s)=>{const m=Kit.span(g,s);return n+m.a/m.w},0)};
Kit.signAt=(sx,y,W,small,B=0)=>{const p=small?9:20,r=Kit.logo.w/Kit.logo.h,a=Kit.lines(),T=(W-sx-4*p-2*p*r)/(1+r*a),g=document.createElement('canvas').getContext('2d'),m=Kit.span(g,Kit.name[0]),lh=a*T+2*p,x=sx+lh*r+2*p,H=y+a*T+4*p,yy=y+m.a/m.w*T+2*p;
 const box=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]],plates=(l,t,r,b,k)=>{const R=box(l,t,r,b),h=b-t,u=l+(r-l)*.42,v=l+(r-l)*.76,far=(r-l)+h;
  return[[[[u-far,t],[u,t],[u-h,b],[u-far-h,b]],.2],[[[u,t],[v,t],[v-h,b],[u-h,b]],.1],[[[v,t],[v+far,t],[v+far-h,b],[v-h,b]],.24]].map(([q,s])=>({p:Kit.clip(q,R),t:s*k})).filter(c=>c.p!==Kit.GONE)};
 return{p,T,lh,x,yy,cells:[...plates(sx,y,x,H,1),...plates(x,y,W+B,yy,.9),...plates(x,yy,W+B,H,1.1)],wires:[[[x,y],[x,H]],[[x,yy],[W+B,yy]]]}};
Kit.sign=(g,sx,y,W,small)=>{const{p,T,lh,x,yy}=Kit.signAt(sx,y,W,small);g.fillStyle='#f00';g.save();g.translate(sx+p,y+p);g.scale(lh/Kit.logo.h,lh/Kit.logo.h);g.fill(new Path2D(Kit.logo.d),'evenodd');g.restore();
 Kit.name.forEach((s,i)=>{const m=Kit.span(g,s),q=T/m.w;g.save();g.translate(x+p+m.l*q,(i?yy:y)+p+m.a*q);g.scale(q,q);g.fillText(s,0,0);g.restore()})};
/* wait for the fonts, then print and measure everything. On a slow connection, start without them and do it again once they arrive */
Kit.type=async()=>{const got=Promise.all(['800 40px Oxanium','400 40px Oxanium','700 40px "Kode Mono"','400 40px "Kode Mono"'].map(q=>document.fonts.load(q,'ORBITAL aŁ')));let late=false;await Promise.race([got.catch(()=>{}),new Promise(r=>setTimeout(r,2500)).then(()=>late=true)]);if(late)got.then(Kit.type).catch(()=>{});
 Kit.ink={};const a=Kit.lines();document.documentElement.style.setProperty('--mk',(a/(1+Kit.logo.w/Kit.logo.h*a)).toFixed(4));for(const h of Hull.all){h.free();h.layout()}};
