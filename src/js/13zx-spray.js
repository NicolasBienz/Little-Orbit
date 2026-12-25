/* ---------- the shark spray, and the crafting section Gadgets ----------
   A real little can (GK.extra.dvspray, drawn with the firearms' kit 13zx-guns-0kit: its parts nozzle, fill (the window in its side), ball) with a label. Crafted anywhere (section 'gadgets'), from shells of Atlantis' beach and leaves and small rocks.
   Hold the left button under water: he shakes it first (SPR.SH seconds), then it sprays for as long as you hold (one can = SPR.CAN seconds, profile.sprLeft = what's left in the open one).
   SPR.on = null or {t since the click, sh shaken 0..1, go spraying, ...}. sprUse() tells both views what his hand does ({k,kick,shk,prs,pitch}); other players' avatars get the same as st.tool.
   The cloud: SPRC, inked orange puffs and bubbles in one draw each, that hang in the water. Sharks (13m6b): sprWhiff(G) = the first whiff, sprShark wraps what they do. The buff 'repel' grows while you spray (13m8 BUFFS): no shark looks at you while it lasts. */
var SPR={CAN:8,SH:.62,BUF:10,MAX:90,on:null,k:0};
/* ---- the section ---- */
CRAFT_SECS.splice(CRAFT_SECS.findIndex(s=>s[0]==='armour'),0,['gadgets','Gadgets','#ffd23f','<path d="M9 11h9.500v11.500a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2Z"/><path d="M10.500 11V8h6.500v3M12.500 8V4.500h3.500V8"/><path d="M19.500 5.500h.01M22.500 3.500h.01M22.500 7.500h.01" fill="none" stroke-width="3.200"/>']);
{const d=$('craftTabs');if(d&&!d.querySelector('[data-s="gadgets"]')){const[id,n,col,art]=CRAFT_SECS.find(s=>s[0]==='gadgets'),b=document.createElement('button');b.dataset.s=id;b.title=n;b.setAttribute('aria-label',n);b.style.setProperty('--c',col);b.innerHTML=secSvg(art);d.insertBefore(b,d.querySelector('[data-s="armour"]'));}}
CRAFT_SEC.hoverboard='gadgets';
{const r=RECIPES.find(q=>q.id==='dvspray'),D=OGD.dvspray;if(r){D.need=r.need={seashell:2,leaves:4,pebbles:1};D.c=null;r.n=1;r.name=D.n;delete r.at;r.sec='gadgets';}CRAFT_STAT.dvspray=()=>[SPR.CAN+'s of spray',`sharks stay away for up to ${SPR.MAX}s`];}
/* ---- the can ---- metres: his fist round it at the origin, +y up, +z the way it sprays */
{const R=.036,PI=Math.PI,P=(...a)=>tkP(...a);
const wrap=(K,pts,a0,y0,lift,mat,holes)=>{/* a flat shape laid round the can: x to the right as you look at it, its middle at the angle a0 (0 = ahead, 90 his left) */
  const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));for(const h of holes||[])s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));let T=[];{const g=new THREE.ShapeGeometry(s),A=g.attributes.position,I=g.index.array;for(let i=0;i<I.length;i+=3)T.push([0,1,2].map(k=>[A.getX(I[i+k]),A.getY(I[i+k])]));g.dispose();}
  const lim=.011;for(let n=0;n<7;n++){const N=[];let any=0;for(const t of T){let b=0,m=0;for(let i=0;i<3;i++){const l=Math.abs(t[i][0]-t[(i+1)%3][0]);if(l>m){m=l;b=i;}}if(m<lim){N.push(t);continue;}any=1;const p=t[b],q=t[(b+1)%3],r=t[(b+2)%3],h=[(p[0]+q[0])/2,(p[1]+q[1])/2];N.push([p,h,r],[h,q,r]);}T=N;if(!any)break;}
  lift*=.62;const V=[],F=[];for(const t of T){const i=V.length;for(const[x,y]of t){const a=a0*PI/180+x/R,r=R+lift;V.push([Math.sin(a)*r,y0+y,Math.cos(a)*r]);}F.push([i,i+1,i+2]);}K.raw(V,F,mat,{ink:0,cr:60});};
const poly=(n,f)=>[...Array(n)].map((_,i)=>f(i/n*2*PI,i)),circ=(r,n=26)=>poly(n,a=>[Math.cos(a)*r,Math.sin(a)*r]);
/* a shark with second thoughts, nose to the left */
const SHK=[[-.0265,.0005],[-.0215,.0055],[-.0135,.0088],[-.0060,.0100],[-.0010,.0106],[.0025,.0195],[.0062,.0205],[.0068,.0098],[.0140,.0066],[.0190,.0042],[.0245,.0135],[.0275,.0140],[.0262,.0040],[.0282,-.0070],[.0255,-.0072],[.0195,-.0012],[.0130,-.0045],[.0070,-.0072],[.0050,-.0165],[.0015,-.0168],[-.0015,-.0085],[-.0095,-.0080],[-.0165,-.0062],[-.0225,-.0035]],
 BEL=[[-.0225,-.0032],[-.0165,-.0058],[-.0095,-.0076],[-.0015,-.0081],[.0070,-.0068],[.0130,-.0042],[.0060,-.0022],[-.0060,-.0020],[-.0150,-.0012]],MOU=[[-.0215,-.0020],[-.0180,-.0006],[-.0140,-.0010],[-.0100,-.0026],[-.0125,-.0042],[-.0165,-.0040]];
const make=K=>{const n=K.near,seg=n?34:10,teal=P('enamel','#17a3a8',.05),dk=P('paint','#13222e'),red=P('paint','#e2322b'),ye=P('paint','#ffd43b'),me=P('steel','#dfe4ea',.7),or=P('rubber','#ff7a1c');
  const b0=-.092,b1=.050;
  /* the tin: a rolled rim at the bottom, the body, a cone and a rolled rim at the top */
  K.lathe([[.028,b0+.004],[.0335,b0],[R+.0016,b0+.0015],[R+.0020,b0+.0045],[R+.0004,b0+.0080]],seg,me,{cap:1,dome:0,cr:30});
  K.lathe([[R,b0+.0075],[R,b1-.0045]],seg,teal,{cap:0,dome:0});
  K.lathe([[R+.0004,b1-.0050],[R+.0022,b1-.0028],[R+.0018,b1+.0006],[R-.0022,b1+.0018],[.0300,b1+.0085],[.0215,b1+.0165],[.0205,b1+.0185]],seg,me,{cap:0,dome:0,cr:26});
  K.lathe([[.0200,b1+.0170],[.0222,b1+.0185],[.0222,b1+.0225],[.0196,b1+.0245],[.0120,b1+.0245],[.0085,b1+.0225]],n?26:8,me,{cap:0,dome:0,cr:30});
  if(n){/* two bands round it, and the label: a burst with the shark in a crossed ring */for(const[y,h,m]of[[b0+.0115,.0050,ye],[b1-.0125,.0050,ye],[b0+.0185,.0016,dk],[b1-.0160,.0016,dk]])K.lathe([[R+.0005,y],[R+.0005,y+h]],seg,m,{cap:0,dome:0,ink:0});
   for(const a0 of[128,-52]){const y=-.0215,z=1.02;const S=(p,k)=>p.map(q=>[q[0]*k*z,q[1]*k*z]);
    wrap(K,poly(32,(a,i)=>{const r=(i%2?.0365:.0425)*1.03;return[Math.cos(a)*r,Math.sin(a)*r*.98];}),a0,y,.0006,dk);wrap(K,poly(32,(a,i)=>{const r=(i%2?.0340:.0398)*1.0;return[Math.cos(a)*r,Math.sin(a)*r*.98];}),a0,y,.0010,ye);
    wrap(K,circ(.0312),a0,y,.0013,P('paint','#fff6dd'));
    wrap(K,S(SHK,.92).map(p=>[p[0]*1.07,p[1]*1.10]),a0,y,.0016,dk);wrap(K,S(SHK,.86),a0,y,.0020,P('paint','#4f7fae'));wrap(K,S(BEL,.86),a0,y,.0023,P('paint','#dfeaf2'));wrap(K,S(MOU,.86),a0,y,.0026,dk);
    /* eye: white, a small worried pupil, a brow */const ex=-.0150,ey=.0036;wrap(K,circ(.0036,14).map(p=>[p[0]+ex,p[1]+ey]),a0,y,.0026,dk);wrap(K,circ(.0029,14).map(p=>[p[0]+ex,p[1]+ey]),a0,y,.0029,P('paint','#ffffff'));wrap(K,circ(.0012,8).map(p=>[p[0]+ex-.0008,p[1]+ey-.0006]),a0,y,.0032,dk);wrap(K,[[-.0195,.0078],[-.0120,.0108],[-.0116,.0098],[-.0190,.0066]],a0,y,.0029,dk);
    for(const gx of[-.0062,-.0040,-.0018])wrap(K,[[gx,.0030],[gx+.0008,.0030],[gx+.0002,-.0012],[gx-.0006,-.0012]],a0,y,.0026,dk);
    /* the ring and its bar over him, see-through nowhere: the bar runs behind his head */const c=Math.SQRT1_2,w=.0030,L=.0290,bar=(w,L)=>[[-L*c-w*c,L*c-w*c],[-L*c+w*c,L*c+w*c],[L*c+w*c,-L*c+w*c],[L*c-w*c,-L*c-w*c]];
    wrap(K,circ(.0332),a0,y,.0034,dk,[circ(.0258)]);wrap(K,bar(w+.0008,L),a0,y,.0034,dk);wrap(K,circ(.0324),a0,y,.0038,red,[circ(.0266)]);wrap(K,bar(w,L-.0010),a0,y,.0038,red);}
   /* the window: how much is in it */{const y=-.0215,a0=214,bx=(w,h,r=.0030)=>{const P=[];for(const[sx,sy,q]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<4;i++){const a=(q+i/3)*PI/2;P.push([sx*(w-r)+Math.cos(a)*r,sy*(h-r)+Math.sin(a)*r]);}return P;};
    wrap(K,bx(.0062,.0325),a0,y,.0008,me);wrap(K,bx(.0042,.0302),a0,y,.0012,P('paint','#1a2a36'));K.part('fill',{at:[0,y-.0290,0]},()=>wrap(K,bx(.0032,.0290,.0015),a0,y,.0016,P('paint','#ff8a1f')));for(let i=1;i<4;i++)wrap(K,[[-.0042,-.0004],[-.0012,-.0004],[-.0012,.0004],[-.0042,.0004]],a0,y-.0290+.0145*i,.0021,P('paint','#ffffff'));}
   for(let i=0;i<7;i++)wrap(K,[[-.0010-(i%3===0?.0006:0),-.0040],[.0010,-.0040],[.0010,.0040],[-.0010-(i%3===0?.0006:0),.0040]],52+i*3.6,b0+.0300,.0006,dk);}
  /* the nozzle: pressed down it sinks 4 mm */
  K.part('nozzle',{at:[0,b1+.024,0],mv:[0,-1,0]},()=>{const y=b1+.0215;K.lathe([[.0050,y-.004],[.0050,y+.004]],n?12:6,P('paint','#f4f1ea'),{cap:0,dome:0});
   K.lathe([[.0128,y+.0030],[.0140,y+.0045],[.0140,y+.0150],[.0128,y+.0180],[.0070,y+.0168],[.0001,y+.0158]],n?22:8,or,{cap:1,dome:0,cr:34});
   if(n){for(let i=0;i<12;i++){const a=i/12*2*PI;if(Math.cos(a)>.72)continue;K.at(Math.sin(a)*.0141,y+.0092,Math.cos(a)*.0141,()=>K.box(.0014,.0100,.0016,P('rubber','#d95f0e'),{ink:0}),0,a);}}
   /* its little snout */K.z(0,y+.0100,.0105,()=>K.lathe([[.0052,0],[.0052,.0062],[.0040,.0074],[.0020,.0074],[.0018,.0050],[.0001,.0050]],n?14:6,P('paint','#fff3dc'),{cap:0,dome:0,cr:30}));K.at('spray',0,y+.0100,.0190);});
  K.hand('grip',[0,.003,0],[0,1,0],[0,0,1],{r:R+.001});};
GK.extra.dvspray={make};}
/* the model for both views and the panel: one material, one ink shell */
function sprCan(near=true,ink=.0024){const g=gunModel('dvspray',near,true,ink);g.userData.k='dvspray';return g;}
