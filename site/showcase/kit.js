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
 const W=1500,H=420,X=80,Y=340,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});set(q);q.fillText(s,X,Y);const d=q.getImageData(0,0,W,H).data;let l=W,r=0,t=Y;
 for(let y=0;y<Y;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>127){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y}
 const o=r>l?{l:X-l,a:Y-t,w:r-l+1}:{l:0,a:200,w:1200};if(document.fonts.check(Kit.decal))Kit.ink[s]=o;return o};
/* wait for the fonts, then print and measure everything. On a slow connection, start without them and do it again once they arrive */
Kit.type=async()=>{const got=Promise.all(['800 40px Oxanium','400 40px Oxanium','700 40px "Kode Mono"','400 40px "Kode Mono"'].map(q=>document.fonts.load(q,'RATKEY aŁ')));let late=false;await Promise.race([got.catch(()=>{}),new Promise(r=>setTimeout(r,2500)).then(()=>late=true)]);if(late)got.then(Kit.type).catch(()=>{});
 Kit.ink={};const m=Kit.span(document.createElement('canvas').getContext('2d'),'RATKEY');document.documentElement.style.setProperty('--mk',(m.a/m.w).toFixed(4));for(const h of Hull.all){h.free();h.layout()}};
