/* ---------- clothes: trousers, shorts, skirts, socks ----------
   Kit and manual: 13zy-cl-0kit, notes/clothes.md; the jeans are in 13zy-cl-2basics. B holds what the garments here share: waistbands, flies, pocket mouths, turn-ups, creases, belts. */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,ss=CLO.m.ss,mix=CLO.m.mix,OV={y0:.26,y1:.352,leg:.108,top:.110};/* top .110: any lower cuts a hole in his left shoe beside the hem */
const dark=(K,f,t=-.55)=>K.fab('seam',K.shade(f.c,t),{cr:0}),brass=(K,c='#c8944a')=>K.fab('metal',c,{cr:0});
const B={
 /* a light button (K.button costs three times as much): a rim and a thread cross */
 btn(K,q,o={}){const r=o.r??.0072,f=o.f||K.fab('smooth',o.c||'#f4ecd8',{cr:0});K.on(q,()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[r,0],[r,r*.34],[r*.84,r*.46],[r*.66,r*.28]],o.seg||10,f,{cr:36,dome:.02,ink:0});if(o.holes!==0)for(const a of[.8,2.37])K.at(0,r*.29,0,()=>K.box(r*.95,r*.10,r*.16,dark(K,f,-.7),{ink:0,ch:0}),0,a,0);}),o.h??.0012);},
 /* a belt with a frame buckle, holes and the end tucked under a keeper */
 strap(K,y,w,f,o){const h=.0042,o0=o.off??.0046,m=o.m||brass(K,'#d9b45a'),L=K.ringAt(y);K.band(L,[[w/2,o0],[w*.46,o0+h],[-w*.46,o0+h],[-w/2,o0]],f,{cr:34});if(o.stc!==undefined)for(const e of[-1,1])K.stitch(L,{s:e*w*.36,h:o0+h+.0005,c:o.stc});const q=K.spot(y,0),b=o.buckle??'bar',H=w*.74,W=w*.64,t=.0024;
  if(b==='bar')K.on(q,()=>{for(const[a,c,d,e]of[[0,H,W*2+t*2,t*2],[0,-H,W*2+t*2,t*2],[W,0,t*2,H*2],[-W,0,t*2,H*2]])K.at(a,c,0,()=>K.box(d,e,t*2,m,{ch:.0009,ink:e>d?0:1}));K.at(W*.1,0,.0024,()=>K.box(W*1.9,t*1.3,t*1.3,m,{ch:0,ink:0}));},o0+h+.0012);
  if(b==='ring')K.on(q,()=>{for(const x of[-.003,.004])K.at(x,0,x*.2,()=>K.along([0,0,0],[0,0,1],()=>K.ring(H*.95,.0021,m,{n:16,seg:5,ink:x<0?1:0})));},o0+h+.0014);
  if(b==='bar'||b==='ring'){if(b==='bar')for(let i=0;i<3;i++)K.on({...q,...K.laid(q,.028+i*.011,0,0)},()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0015,0],[.0013,.0004]],6,dark(K,f,-.8),{ink:0,dome:0})),o0+h);K.patch({...q,...K.laid(q,.023,0,0)},v=>[-.0028,.0028,-w*.62+w*1.24*v],f,{th:.002,off:o0+h,nu:1,nv:2,ink:0});}return L;},
 /* trousers: K.pants with folds as a function (flat: [side, y, angle, radius] places without folds, for pockets; hem: they are flat below this height) and leg lines that are always closed */
 pants(K,o){K.still();const y0=o.y0,fo=o.folds?K.folds(o.folds):null,own=o.fold,hm=o.hem??0,lw=o.w,FL=(o.flat||[]).map(([sd,y,a,r])=>{const L=CLO.m.legAt(sd,y);return[L[0]+S(a)*.055,y,L[1]+C(a)*.055,r];}),fz=(x,y,z)=>{let k=hm?ss(hm,hm+.014,y):1;for(const q of FL)k*=ss(q[3]*.75,q[3]*1.25,Math.hypot(x-q[0],y-q[1],z-q[2]));return k;};K.cloth({top:{ease:o.ease??.009},leg:{w:(y,q,sd)=>lw(y,q,sd)+.0085*ss(.205,.255,y)*mx(0,S(q)*sd)},folds:fo||own?(x,y,z)=>((fo?fo(x,y,z):0)+(own?own(x,y,z):0))*fz(x,y,z):null,y0:mn(y0(-1,0),y0(1,0),y0(1,PI),y0(-1,PI))-.012,y1:o.y1??.352,h:o.h??.0102,rad:o.rad});
  const lc=K.C.leg(y0),R=K.panel(o.fab,[K.C.y1(o.y1??.352),lc,...(o.clip||[])],{lining:o.lining,th:o.th??.004,sh:o.sh,lind:o.lind??.016}),legs=R[1].map(l=>l.loop?l:K.smooth(l.slice(0,-1).map(q=>q.p),true,lc)).sort((a,b)=>a[0].p[0]-b[0].p[0]);return{waist:R[0],legs,more:R.slice(2)};},
 /* fills the pinch between hip and thigh: the outside hangs straight */
 hip:(y,a,k=.0065)=>k*ss(.335,.268,y)*Math.pow(ab(S(a)),1.5),
 /* q round his leg at a point */
 q(x,y,z){const L=CLO.m.legAt(x<-.028?-1:1,y);return Math.atan2(x-L[0],z-L[1]);},
 /* the band round the waist, w tall; loops at these angles; a button (false: none) */
 waist(K,L,f,o={}){const w=o.w??.0205,h=o.h??.0046,c=o.stc;K.band(L,[[.004,-.004],[-.0015,-.0035],[-.003,.001],[-.0018,h-.0002],[w,h],[w+.0017,h-.0018],[w+.0017,-.0005]],f,{cr:40});if(o.st!==0){K.stitch(L,{s:.0006,h:h+.0007,c});K.stitch(L,{s:w-.0018,h:h+.0008,c});}
  const y=(o.y1??.352)-w/2-.001;for(const a of o.loops||[.62,-.62,1.75,-1.75,PI])K.patch(K.spot(y,a),v=>[-.0040,.0040,-w*.62+w*1.24*v],o.lf||f,{nu:1,nv:4,th:.0024,off:h+(o.lh||0),puff:.0018,stc:c??K.stc,sti:.0016,ink:0});if(o.btn!==0)B.btn(K,K.spot(y,.03),{r:.0078,h:h+.0008,...o.btn});return y;},
 fly(K,f,o={}){const q=K.spot(.300,.02);K.seam(K.line(q,[[0,.030],[0,-.034]]),f,{st:0});if(o.st!==0)K.stitch(K.line(q,[[.017,.027],[.017,-.004],[.010,-.020],[0,-.027]]),{n:o.n||1,gap:.0035,c:o.c});},
 /* the open mouth of a pocket along P (from the top down) at spot q: a dark gap and the lip in front of it; s = to which side the lip lies */
 mouth(K,q,P,f,s,o={}){const l=K.line(q,P),w=o.w??.0075,h=o.h??.0040;K.band(l,[[s*.0045,.0007],[-s*.0008,.0007]],dark(K,f,-.72),{ink:0});K.band(l,[[s*.0008,.0004],[s*.0002,h],[-s*w*.55,h*.95],[-s*w,h*.5],[-s*(w+.0008),.0002]],f,{cr:44,ink:o.ink??0});if(o.st!==0)K.stitch(l,{s:-s*w*.62,h:h+.0002,c:o.c});return l;},
 slant(K,f,o={}){for(const sd of[-1,1]){const q=K.spot(.310,sd*1.0);B.mouth(K,q,o.P?o.P(sd):[[-sd*.024,.021],[-sd*.004,-.004],[sd*.014,-.028]],f,sd,o);if(o.bar!==0)for(const[x,y]of[[-sd*.024,.019],[sd*.014,-.028]])K.band(K.line(q,[[x-.004,y],[x+.004,y]],{step:.004}),[[.0011,.0048],[-.0011,.0048]],K.fab('smooth',o.c??K.stc,{cr:0}),{ink:0,cr:80});}},
 /* back pockets: a slit with two narrow lips and a button */
 welt(K,f,o={}){for(const sd of o.only?[o.only]:[-1,1]){const q=K.spot(o.y??.301,PI-sd*(o.a??.50)),w=o.w??.020,l=K.line(q,[[-w,0],[w,0]]);K.band(l,[[.0052,.0002],[.0046,.0030],[.0010,.0032],[.0006,.0008],[-.0006,.0008],[-.0010,.0032],[-.0046,.0030],[-.0052,.0002]],f,{cr:36});K.band(l,[[.0008,.0012],[-.0008,.0012]],dark(K,f,-.75),{ink:0});if(o.btn!==0){const e=K.laid(q,0,-.0105);B.btn(K,{...q,...e},{r:.0050,h:.0008,...o.btn});K.band(K.line({...q,...e},[[0,.0085],[0,.0035]],{step:.003}),[[.0010,.0010],[-.0010,.0010]],K.fab('smooth',o.c??K.stc,{cr:0}),{ink:0});}}},
 /* a turned-up hem w tall, standing out by h, its fold below the edge */
 cuff(K,L,f,w,o={}){const h=o.h??.0085,e=o.e??.0045;for(const l of L){K.band(l,[[.006,-.0045],[-e*.8,-.0040],[-e-.0014,.0004],[-e,h*.78],[-e*.2,h],[w*.92,h*1.08],[w,h*.86],[w+.0002,.0004]],f,{cr:42});if(o.st)K.stitch(l,{s:w-.0036,h:h*1.08+.0006,c:o.stc});}},
 /* pressed creases down the front and back of each leg */
 crease(K,f,y0,y1,o={}){for(const sd of[-1,1])for(const a of o.a||[.0,PI])K.band(K.legline(sd,a+(a?0:-sd*.0),y1,y0),[[.0075,-.0004],[.0008,o.h??.0040],[-.0008,o.h??.0040],[-.0075,-.0004]],f,{cr:24,ink:0,uv:(x,y)=>[a*.045+sd*.095+(y-.0085)*.75,y1-x]});},
 side(K,f,y0,o={}){for(const sd of[-1,1]){const l=K.legline(sd,sd*PI/2,.250,y0);K.band(l,[[.0008,.0005],[-.0008,.0005]],dark(K,f,-.38),{ink:0});if(o.st!==0)K.stitch(l,{s:sd*.0042,h:.0007,c:o.c});}},
 /* belts over the waistband: leather (bar), woven (ring), rope (knotted, ends hang), chain, plate (big buckle) */
 belt(K,kind,f,o={}){const y=o.y??.3405,off=o.off??.0046,m=o.m||brass(K,'#d9b45a');
  if(kind==='rope'||kind==='sash'){const r=o.r??.0052,P=[];for(let i=0;i<40;i++){const q=K.spot(y+.0016*S(i*1.1),i/40*TAU);P.push(q.p.map((v,k)=>v+q.n[k]*(off+r*.7)));}K.tube(P,r,40,f,{n:7,closed:1,ink:1});const q=K.spot(y,o.a??.30);K.on(q,()=>{K.at(0,-.001,.002,()=>K.ball(r*1.9,f,{seg:9,lat:6}));for(const[x,l]of[[-.007,.052],[.008,.040]])K.sway(p=>ss(y,y-.05,p[1])*.5,()=>{K.tube([[0,0,.002],[x*.7,-.012,.007],[x,-l*.6,.006],[x*1.3,-l,.006]],r*.86,6,f,{n:7});K.at(x*1.3,-l,.006,()=>{K.ball(r*1.25,f,{seg:8,lat:5});K.lathe([[r*.7,0],[r*1.5,-.011],[r*.3,-.012]],8,f,{cap:0,ink:0});});});},off+r*.6);return;}
  if(kind==='chain'){const n=o.n||30,r=o.r??.0062;for(let i=0;i<n;i++){const q=K.spot(y+.0014*S(i*2),i/n*TAU+.05);K.on(q,()=>K.at(0,0,0,()=>K.along([0,0,0],i&1?[0,.35,1]:[0,-.35,1],()=>K.at(0,0,0,()=>K.ring(r,.0017,m,{n:10,seg:5,ink:0}),0,0,0,[1.45,1,.95])),0,0,0),off+.0022);}}
  else B.strap(K,y,o.w??.0165,f,{off,m,...o});
  if(kind==='plate'||kind==='chain')K.on(K.spot(y,0),()=>{const e=K.fab('metal',K.shade(m.c,-.35),{cr:0}),W=.026,H=.0165,ov=(k,a)=>[...Array(20)].map((_,i)=>{const t=i/20*TAU;return[Math.sign(C(t))*Math.pow(ab(C(t)),.75)*W*k,Math.sign(S(t))*Math.pow(ab(S(t)),.75)*H*k];});K.cut(ov(1),.0045,m,{bev:.0012});K.at(0,0,.0034,()=>K.cut(ov(.80),.0012,e,{ink:0}));const s=[...Array(10)].map((_,i)=>{const a=i*PI/5,r=i&1?.0052:.0118;return[S(a)*r,C(a)*r];});K.at(0,0,.0046,()=>K.cut(s,.0026,m,{ink:0}));},off+.0050);}
};
/* braces slipped off his shoulders: a loop of webbing at each hip, buttoned to the band in front and behind */
B.braces=(K,c,mc,lc)=>{const w=K.fab('rib',c,{pat:'bands',s:.0125,c2:K.shade(c,-.35),c3:K.shade(c,.45),sc:.4,cr:0}),me=brass(K,mc),le=K.fab('leather',lc,{cr:.1});for(const sd of[-1,1]){const A=K.spot(.338,sd*.50),E=K.spot(.338,sd*2.45),n=16,Q=t=>{const a=sd*mix(.50,2.45,t),d=S(PI*t),y=.336-.118*Math.pow(d,.8),r=CLO.m.torR(.33,a)+.016+.030*d;return[CLO.m.TX+S(a)*r,y,CLO.m.TZ+C(a)*r];};
  K.sheet((u,v)=>{const p=Q(v),a=sd*mix(.50,2.45,v),e=(u-.5)*.0165,d=S(PI*v),g=mix(1,.25,Math.pow(d,.7));/* its width: along him at the ends, upright below */return[p[0]+C(a)*e*g*(v<.5?1:-1)*0+C(a)*e*g*(v<.5?1:-1),p[1]+e*Math.sqrt(1-g*g)*(1),p[2]-S(a)*e*g*(v<.5?1:-1)];},3,n,w,{th:.0026,from:q=>[CLO.m.TX,q[1],CLO.m.TZ],sw:(u,v)=>.5*S(PI*v),uvs:(u,v)=>[v*.36,(u-.5)*.0165+.004],cr:60});
  for(const[q,a]of[[A,.50],[E,2.45]]){for(const x of[-.0095,.0095]){K.patch({...q,...K.laid(q,x*.55,-.003)},v=>[-.0032,.0032,-.011+.020*v],le,{nu:2,nv:3,th:.0022,off:.0052,ink:0});B.btn(K,{...q,...K.laid(q,x,-.012)},{r:.0042,h:.0052,f:K.fab('smooth',lc,{cr:0}),holes:0,seg:9});}K.on(q,()=>{for(const[x,y,a1,b]of[[0,.0065,.021,.0022],[0,-.0065,.021,.0022],[.0098,0,.0022,.013],[-.0098,0,.0022,.013]])K.at(x,y,0,()=>K.box(a1,b,.0026,me,{ch:.0005,ink:0}));},.0100);}}};
/* ================= chinos ================= */
CLO.add({id:'chinos',n:'Chinos',slot:'bottom',cat:'bottoms',cover:OV,
 styles:[{id:'classic',n:'Classic',c:['#c9a877','#a8875a','#5a3b22']},
  {id:'rolled',n:'Rolled',c:['#2c3a58','#f0e6d0','#c8323a','#8a4f28'],y0:.158,cover:{leg:.150,top:9}},
  {id:'pleated',n:'Pleated',c:['#6f7248','#54562f','#d9c08a']},
  {id:'gurkha',n:'Gurkha',c:['#8a4a34','#7d5f34','#e0b85a']},
  {id:'seer',n:'Seersucker',c:['#f3efe4','#6f9ac8','#d8b480']},
  {id:'check',n:'Checked',c:['#7a6a58','#4a3d34','#c96a3a','#3a2418']}],
 draw(K,s,c){const id=s.id,pt={seer:{pat:'stripes',s:.0105,k:.48,a:PI/2,c2:c[1]},check:{pat:'pane',s:.030,k:.22,c2:c[2]}}[id]||{},f=K.fab(id==='check'?'flannel':id==='seer'?'cotton':'twill',c[0],{cr:.35,...pt}),d=K.fab(id==='seer'?'cotton':id==='check'?'flannel':'twill',K.shade(c[0],id==='check'?-.18:-.10),{cr:.25,...pt}),inn=id==='rolled'?K.fab('cotton',c[1],{pat:'dots',s:.0125,k:.5,c2:c[2],cr:.1}):K.fab('cotton',K.shade(c[0],id==='check'?.35:.25),{cr:.1,...pt}),y0=s.y0||.106,pl=id==='pleated',gk=id==='gurkha',bt=K.fab('smooth',id==='classic'?c[2]:id==='seer'?'#f4ecd8':c[c.length-1],{cr:0});
  K.stc=id==='rolled'?K.shade(c[0],.30):id==='seer'?K.shade(c[1],-.05):K.shade(c[0],-.30);
  /* a straight leg with room; the pleated ones are full at the thigh and narrow at the foot */const LW=(y,q)=>pl||gk?.012+.026*ss(.13,.20,y)*ss(.275,.225,y)*(.55+.45*C(q*2))+.008*ss(.15,.11,y):.013+.013*ss(.20,.12,y)+.004*C(q)*ss(.17,.12,y);
  const cw=id==='rolled'?.030:id==='check'?.026:.023,R=B.pants(K,{fab:f,ease:(y,a)=>.0095+(pl||gk?.010*ss(.350,.300,y)*(.4+.6*ab(C(a))):0)+B.hip(y,a),y1:.352,w:LW,y0:(sd,q)=>y0+.007*C(q),folds:{knee:.55,ankle:id==='rolled'?.2:.7,all:.3},lining:inn,hem:y0+cw});
  B.cuff(K,R.legs,id==='rolled'?inn:id==='seer'||id==='check'?d:f,cw,{h:id==='rolled'?.0092:.0085,st:id==='rolled',stc:K.shade(c[1],-.25)});
  /* waist */if(gk){/* two straps crossing over a high band, each with its buckle */B.waist(K,R.waist[0],d,{w:.030,loops:[],btn:0,y1:.352});const me=brass(K,c[2]);for(const sd of[-1,1]){const l=K.line(K.spot(.337,sd*.34),[[sd*.060,-.001],[0,sd>0?.0062:-.0062],[-sd*.040,sd>0?.0070:-.0070]]);K.band(l,[[.0058,.0042],[.0054,.0082],[-.0054,.0082],[-.0058,.0042]],f,{cr:36});const q=K.spot(.337+sd*.0030,sd*.56);K.on(q,()=>{for(const[x,y,a,b]of[[0,.0088,.017,.0030],[0,-.0088,.017,.0030],[.0075,0,.0030,.019],[-.0075,0,.0030,.019]])K.at(x,y,0,()=>K.box(a,b,.0030,me,{ch:.0006,ink:0}));},.0086);}}
  else{const y=B.waist(K,R.waist[0],d,{btn:id==='rolled'||id==='check'||pl?0:{f:bt},lh:id==='rolled'||id==='check'||pl?.0030:0});
   if(id==='rolled')B.belt(K,'bar',K.fab('leather',c[3],{cr:.15}),{stc:K.shade(c[3],.45),m:brass(K)});if(id==='check')B.belt(K,'bar',K.fab('leather',c[3],{cr:.15}),{stc:K.shade(c[3],.4)});if(pl)B.belt(K,'ring',K.fab('canvas',c[2],{pat:'stripes',s:.0165,k:.30,c2:c[1],a:0,cr:0}),{buckle:'ring',m:brass(K,'#c8ccd0')});}
  B.fly(K,f);B.slant(K,f);B.side(K,f,y0+cw+.004);B.welt(K,d,{btn:{f:bt},only:id==='classic'?0:id==='seer'?1:0});
  if(pl||gk)for(const sd of[-1,1])for(const[a,l]of[[.36,.060],[.60,.044]]){/* pleats let into the band */const q=K.spot(.318,sd*a);K.band(K.line(q,[[0,.010],[sd*.002,-l]]),[[sd*.0052,.0002],[sd*.0010,.0034],[-sd*.0004,.0030],[-sd*.0006,.0002]],f,{ink:0,cr:20});K.band(K.line(q,[[-sd*.0010,.010],[sd*.001,-l*.7]]),[[.0010,.0007],[-.0010,.0007]],dark(K,f,-.5),{ink:0});}
  if(id==='check'||pl)B.crease(K,f,y0+cw+.004,pl?.262:.285,{h:.0026});}});
/* ================= suit trousers ================= */
CLO.add({id:'suitpants',n:'Suit trousers',slot:'bottom',cat:'bottoms',cover:OV,
 styles:[{id:'classic',n:'Charcoal',c:['#4a4c54','#2a2b30']},
  {id:'pin',n:'Pinstripe',c:['#222c4a','#d8dce8','#1a1a22'],cuff:1},
  {id:'dinner',n:'Dinner',c:['#26262d','#474752']},
  {id:'wales',n:'Checked',c:['#b9b2a2','#5a5650','#4a7a9c','#6a3a22'],cuff:1},
  {id:'zoot',n:'Zoot',c:['#7a2c4a','#3a1626','#e0b448']},
  {id:'braces',n:'Braces',c:['#8a7452','#5a4a34','#b8322c','#d9b45a']},
  {id:'cream',n:'Linen',c:['#efe6d0','#c8b48c','#8a5a34']}],
 draw(K,s,c){const id=s.id,z=id==='zoot',kd=id==='cream'?'canvas':id==='zoot'||id==='dinner'?'twill':'flannel',pt=id==='pin'?{pat:'pin',s:.0135,k:.40,c2:c[1]}:id==='wales'?{pat:'hounds',s:.0125,c2:c[1]}:id==='braces'?{pat:'herring',s:.012,k:.5,c2:K.shade(c[0],-.16)}:{},f=K.fab(kd,c[0],{cr:id==='cream'?.7:.15,...pt}),sat=K.fab('satin',c[1],{cr:0}),lin=K.fab('satin',K.shade(id==='wales'?c[2]:c[0],.15),{cr:0}),y0=s.cuff?.104:.098,cw=.022,hem=s.cuff?y0+cw:y0+.012;
  K.stc=K.shade(c[0],id==='pin'||id==='dinner'?.18:-.22);
  /* flat at the sides, sharp in front and behind; it breaks once over the shoe. The zoot: as wide as a balloon, tight at the foot */
  const LW=(y,q)=>{const cq=C(q),e=.0068*Math.pow(ab(cq),5)*ss(.27,.235,y)+.0035*(cq*cq-.5);return z?.018+.040*ss(.112,.195,y)*ss(.285,.235,y)+e*.8:.0125+.010*ss(.21,.13,y)+e+.004*cq*ss(.15,.11,y);};
  const brk=(x,y,zz)=>{if(z||y>.2)return 0;const q=B.q(x,y,zz);const g=(m,w)=>Math.exp(-((y-m)/w)*((y-m)/w));return(.0034*g(.146,.011)-.0030*g(.169,.012))*ss(-.4,.9,C(q));};
  const R=B.pants(K,{fab:f,ease:(y,a)=>.0095+(z?.020*ss(.352,.285,y):.004*ss(.350,.31,y)*ab(C(a)))+B.hip(y,a),w:LW,y0:(sd,q)=>y0+(s.cuff?.006:.010)*C(q),folds:{knee:z?.5:.22,all:.12},fold:brk,hem,lining:lin});
  if(s.cuff)B.cuff(K,R.legs,f,cw,{h:.0076});else K.hem(R.legs,f,{w:.014,h:.0018,st:0});
  B.crease(K,f,hem+.003,z?.300:.306,{h:.0034});
  /* the band: hidden hook, a long tab */const hi=z?.030:.0205,wf=id==='dinner'?sat:f;B.waist(K,R.waist[0],wf,{w:hi,st:0,h:.0042,btn:0,loops:id==='braces'||id==='dinner'||z?[]:undefined,stc:K.stc});
  if(id==='wales'||id==='cream')B.belt(K,'bar',K.fab('leather',c[c.length-1],{cr:.1}),{m:brass(K),off:.0044});
  else{const q=K.spot(.3405,.12);K.patch(q,v=>[-.034,.018,-.0088+.0176*v],wf,{th:.0020,off:.0044,nu:5,nv:2,ink:0});B.btn(K,{...q,...K.laid(q,.010,0)},{r:.0056,h:.0066,f:K.fab('smooth',id==='pin'?c[2]:id==='zoot'?c[2]:K.shade(c[0],-.5),{cr:0})});}
  B.fly(K,f,{st:0});B.slant(K,f,{st:0,bar:0,h:.0032});B.welt(K,f,{btn:{f:K.fab('smooth',K.shade(c[0],-.45),{cr:0})}});
  for(const sd of[-1,1])for(const[a,l]of z?[[.30,.062],[.50,.056],[.72,.046]]:[[.42,.050]]){const q=K.spot(z?.314:.319,sd*a);K.band(K.line(q,[[0,.009],[sd*.002,-l]]),[[sd*.0052,.0002],[sd*.0010,.0036],[-sd*.0004,.0030],[-sd*.0006,.0002]],f,{ink:0,cr:20});K.band(K.line(q,[[-sd*.0010,.009],[sd*.001,-l*.7]]),[[.0010,.0007],[-.0010,.0007]],dark(K,f,-.5),{ink:0});}
  if(id==='dinner')for(const sd of[-1,1]){for(const l of[K.legline(sd,sd*PI/2,.250,y0+.004),K.vline(sd*1.52,.326,.264)])K.band(l,[[.0066,.0002],[.0060,.0022],[-.0060,.0022],[-.0066,.0002]],sat,{cr:36,ink:0});}else B.side(K,f,hem+.002,{st:0});
  if(z){/* a long watch chain, from the band down to the knee and up into the pocket */const m=brass(K,c[2]),A=K.spot(.336,.62).p,E=K.spot(.300,1.32).p,n=26,P=[];for(let i=0;i<=n;i++){const t=i/n,p=A.map((v,k)=>mix(v,E[k],t)),d=4*t*(1-t);P.push([p[0]+.040*d+.004,p[1]-.100*d,p[2]+.062*d+.006]);}P.forEach((p,i)=>{if(!i||i===n)return;const a=P[i-1],b=P[i+1];K.sway(ss(0,1,4*(i/n)*(1-i/n))*.55,()=>K.along(p,b.map((v,k)=>v-a[k]),()=>K.at(0,0,0,()=>K.ring(.0040,.0013,m,{n:8,seg:4,ink:0}),PI/2,0,0,[1,1,1.5]),i&1?PI/2:0));});B.btn(K,K.spot(.336,.62),{f:m,r:.0056,h:.0050,holes:0});}
  if(id==='braces')B.braces(K,c[2],c[3],c[1]);}});
/* ================= cargo trousers ================= */
CLO.add({id:'cargo',n:'Cargo trousers',slot:'bottom',cat:'bottoms',cover:OV,
 styles:[{id:'classic',n:'Classic',c:['#75764f','#4d4e32','#2e2a20']},
  {id:'camo',n:'Camouflage',c:['#8b8a5c','#4a5a38','#5a4430','#33352a'],pat:{pat:'camo',s:.052}},
  {id:'zipoff',n:'Zip-off',c:['#b39a72','#e07a32','#e8e4d8'],zip:1},
  {id:'worker',n:'Worker',c:['#39506e','#e8782c','#e8ecc8','#d9b45a'],k:'canvas'},
  {id:'straps',n:'Straps',c:['#2d2f36','#c8322c','#b8bcc4']},
  {id:'short',n:'Knee-length',c:['#a8885c','#7a5c38','#4a3422'],y0:.178,cover:{leg:.186,top:9}}],
 draw(K,s,c){const id=s.id,kd=s.k||'twill',f=K.fab(kd,c[0],{cr:.55,...(s.pat||{}),c2:c[1],c3:c[2]}),pf=f,d=K.fab(kd,K.shade(c[0],-.12),{cr:.45,...(s.pat||{}),c2:c[1],c3:c[2]}),inn=K.fab('cotton',K.shade(c[0],.12),{cr:0}),y0=s.y0||.100,me=brass(K,id==='worker'?c[3]:'#b9b6aa'),dk=K.fab('smooth',id==='classic'||id==='short'?c[2]:id==='camo'?c[3]:K.shade(c[0],-.55),{cr:0}),sh=id==='short';K.stc=id==='worker'?c[1]:id==='straps'?K.shade(c[0],.25):K.shade(c[0],-.34);
  /* loose all the way, gathered at the foot by a cord */const g=sh?0:1,by=sh?.218:.198,R=B.pants(K,{fab:f,ease:(y,a)=>.0115+.004*ss(.345,.29,y)+B.hip(y,a),w:(y,q)=>.0175+.016*ss(.262,.19,y)-(g?.020*ss(.150,.112,y):0)+(sh?.006*ss(.225,.175,y):0),y0:(sd,q)=>y0+.007*C(q),folds:{knee:1.1,ankle:g*1.2,waist:.25,all:.7},hem:y0+.008,lining:inn,flat:[-1,1].flatMap(d=>[[d,by,d*1.45,.034],...(sh?[]:[[d,.176,-d*.05,.028]])])});
  K.hem(R.legs,d,{w:sh?.017:.014,h:.0026,n:2,gap:.004});const wy=B.waist(K,R.waist[0],d,{w:.0225,btn:s.zip||id==='straps'||id==='worker'||sh?0:{f:dk}});B.fly(K,f,{n:2});B.slant(K,f);B.side(K,f,y0+.016,{st:0});
  const clip=()=>K.on(K.spot(wy,0),()=>{K.box(.040,.021,.0062,K.fab('smooth','#15161a',{cr:0}),{ch:.0022});for(const x of[-.013,.013])K.at(x,0,.0034,()=>K.box(.0040,.013,.0016,me,{ink:0,ch:0}));},.0110);
  /* the pocket on the thigh: a box with sides, a pleat down its middle, a flap with two buttons */const box=(sd,a,y,w,h,o={})=>{const q=K.legSpot(sd,y,a),G=o.g??.0125;
   K.patch(q,v=>[-w,w,-h+2*h*v],o.f||pf,{th:G,nu:8,nv:7,puff:.0075,stc:K.stc});K.band(K.line(q,[[0,-.001],[0,-h+.004]]),[[.0050,G*.8+.0050],[.0046,G+.0088],[-.0046,G+.0088],[-.0050,G*.8+.0050]],d,{ink:0,cr:30});
   K.patch(q,v=>[-w-.0022,w+.0022,u=>h-.0245-.005*(1-ab(2*u-1))+(.0295+.005*(1-ab(2*u-1)))*v],o.ff||d,{th:.0036,nu:7,nv:4,off:G+.0070,puff:.0030,stc:K.stc});for(const x of o.one?[0]:[-w*.62,w*.62])B.btn(K,{...q,...K.laid(q,x,h-.0165)},{r:.0046,h:G+.0110,f:dk,seg:8,holes:0});return q;};
  for(const sd of[-1,1])box(sd,sd*1.45,by,.0265,.0255,id==='worker'?{ff:K.fab('canvas',c[1],{cr:.3})}:id==='straps'&&sd>0?{ff:K.fab('twill',c[1],{cr:.2})}:{});
  /* back pockets with flaps */for(const sd of[-1,1]){const q=K.spot(.297,PI-sd*.48);K.pocket(q,.043,.040,d,{stc:K.stc,pt:.1,flap:{btn:0}});B.btn(K,{...q,...K.laid(q,0,.0065)},{r:.0046,h:.0068,f:dk,seg:8});}
  /* knees of a second layer */if(!sh&&!s.zip&&id!=='straps')for(const sd of[-1,1]){const q=K.legSpot(sd,.176,-sd*.05);K.patch(q,v=>{const e=.0245*Math.pow(mx(.25,1-Math.pow(ab(2*v-1),5)),.5);return[-e,e,-.024+.048*v];},id==='worker'?K.fab('canvas',c[1],{cr:.4}):d,{th:.0024,nu:5,nv:6,stc:K.stc,puff:.001});for(const y of[-.008,.008])K.stitch(K.line(q,[[-.021,y],[.021,y]]),{h:.0036});}
  if(g)for(const sd of[-1,1]){/* cord and stopper at the hem */const q=K.legSpot(sd,.112,sd*1.35);for(const x of[-.004,.004])K.sway(.3,()=>K.on(q,()=>K.tube([[x*.5,0,0],[x,-.006,.006],[x*2.0,-.020,.009],[x*2.4,-.030,.008]],.0013,5,K.fab('cord',id==='zipoff'?c[1]:c[2]||c[1],{cr:0}),{n:5,ink:0}),.003));K.on(q,()=>K.at(0,-.006,.006,()=>K.box(.011,.009,.007,dk,{ch:.002})),.002);}
  if(s.zip){/* a zip round each leg under its own flap, orange */for(const sd of[-1,1]){const l=K.legring(sd,.152);K.band(l,[[.0085,.0004],[.0080,.0034],[.0005,.0036],[0,.0004]],d,{cr:36});K.zip(l,{w:.0050,tc:c[1],c:c[2],pull:0,h:.0016});const q=K.legSpot(sd,.152,sd*.9);K.on(q,()=>{K.box(.008,.009,.004,K.fab('metal',c[2],{cr:0}),{ch:.0014});K.at(0,-.011,.002,()=>K.box(.0055,.014,.0026,K.fab('rubber',c[1],{cr:0}),{ch:.0012}));},.0032);}
   B.belt(K,'ring',K.fab('canvas',c[1],{cr:0,sc:.7}),{buckle:0,y:wy});clip();}
  if(id==='worker'){/* two bright bands with silver, a hammer in its loop, a folding rule */for(const sd of[-1,1])for(const y of[.133])for(const[w,h,m]of[[.0095,.0030,K.fab('canvas',c[1],{cr:.2})],[.0050,.0046,K.fab('smooth',c[2],{cr:0})]])K.band(K.legring(sd,y),[[w,.0003],[w-.0005,h],[-w+.0005,h],[-w,.0003]],m,{ink:0,cr:36});
   const wd=K.fab('wood','#c89a5e',{cr:0}),st=K.fab('metal','#9aa2ac',{cr:0}),q=K.spot(.318,-1.62);K.patch(q,v=>[-.0065,.0065,-.022+.034*v],d,{th:.0030,nu:3,nv:4,off:.0085,stc:K.stc});K.sway(.22,()=>K.on(q,()=>{K.at(0,-.030,.0055,()=>{K.at(0,-.022,0,()=>K.box(.0085,.080,.0075,wd,{ch:.0022}));K.at(0,.024,0,()=>{K.box(.011,.013,.0105,st,{ch:.0020});K.at(.012,0,0,()=>K.along([0,0,0],[1,0,0],()=>K.lathe([[.0050,-.007],[.0050,.001],[.0072,.002],[.0072,.0085],[.0062,.0095]],10,st,{dome:.02})));K.at(-.013,.001,0,()=>K.cut([[-.010,-.0055],[.008,-.0055],[.008,.0050],[-.004,.0030]],.008,st));});});},.006));B.belt(K,'bar',K.fab('leather','#7a4a28',{cr:.2}),{m:brass(K),y:wy,stc:'#e8c890'});}
  if(id==='straps'){/* webbing round the thigh and hanging in loops, clips, a chain-free belt with a plastic buckle */const w=K.fab('canvas',c[1],{cr:0,sc:.6}),bk=K.fab('canvas',K.shade(c[0],.12),{cr:0,sc:.6}),pl=K.fab('smooth','#15161a',{cr:0}),bnd=(l,m,W,h)=>K.band(l,[[W,h*.2],[W*.92,h],[-W*.92,h],[-W,h*.2]],m,{cr:36});
   for(const sd of[-1,1]){bnd(K.legring(sd,.148),bk,.0062,.0044);const q=K.legSpot(sd,.148,-sd*.25);K.on(q,()=>{for(const[x,b]of[[-.0085,.0150],[.0085,.0150],[0,.0150]])K.at(x,0,0,()=>K.box(x?.0035:.013,b,x?.0062:.0048,x?pl:me,{ch:.0012}));},.0066);}
   B.belt(K,'ring',w,{buckle:0,y:wy});clip();
   for(const sd of[-1,1]){const A=K.spot(.330,sd*.95),E=K.spot(.330,sd*2.2);K.sheet((u,v)=>{const a=sd*mix(.95,2.2,v),dd=S(PI*v),r=CLO.m.torR(.33,a)+.018+.022*dd,e=(u-.5)*.0125;return[CLO.m.TX+S(a)*r,.330-(sd>0?.084:.066)*Math.pow(dd,.8)+e,CLO.m.TZ+C(a)*r];},2,14,sd>0?w:bk,{th:.0024,from:q=>[CLO.m.TX,q[1],CLO.m.TZ],sw:(u,v)=>.45*S(PI*v)});for(const q of[A,E])K.on(q,()=>{K.along([0,0,0],[0,0,1],()=>K.ring(.0085,.0018,me,{n:12,seg:5,ink:0}));},.0105);}}
  if(sh)B.belt(K,'bar',K.fab('leather',c[2],{cr:.2}),{m:brass(K),y:wy,stc:c[0]});}});
}
