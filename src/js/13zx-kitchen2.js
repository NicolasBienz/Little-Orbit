/* ---------- worktop, corner cupboard, oven with hob and microwave, in styles ----------
   What they do is in 12v7 (kit, KC_ST), cooking is in 12v8*: here are only their looks. Worktop, corner and oven share the style ids and names, so a whole kitchen matches (KS: one row a style: cn draws a cupboard w wide with n bays, ov the oven).
   The same in every style, because the cooking films reach for it:
     cupboards 1.3333 and .6667 wide, .6667 deep, KC_H high, ends flat and flush · the drawer 'drw' in the last bay, middle at y .632, its front's back at z .263 · doors and drawers at most to z .30 (handles .325)
     oven: OV (12v7) the space, the door 'door' hinged at its foot, its window .47 x .245 round y .225 · rings KC_RING, pans stand at y .845 whatever the hob is · knobs k0..k3 (k1, k2 the rings, k3 the light) · embers at EM
     microwave: MW_, all in part 'B' (1.15 times as big, on its trolley or on the worktop): door, dial, b0..b3, tray, pl
   Helpers: xs a cross section [z,y] drawn along x · wtop a worktop from its front edge (EDGE) · drws the row of drawers · oface the oven's body · odoor its door · hob.* the rings · KP.after what moves and glows (KO: per style gas, coil, lid, glass; emb: has a fire) */
{const PI=Math.PI,TAU=PI*2,{V,ell,rr,arc,rod,swp,ball,dome}=SHP,DK=BX.DK,both=f=>{f(1);f(-1);},W2=1.3333,W1=.6666,ZB=-.3333,ZF=.2645;
const P=(K,k,c,o)=>K.mat('kq'+k,{color:c,roughness:.6,...o}),dk=K=>P(K,'dk',0x1b191f,{roughness:.9});
for(const[id,n,c]of[['kpsea','Sea green',0x5fae9b],['kpred','Kitchen red',0xd9584a],['kpcre','Custard',0xfff0d0],['kpblu','Kitchen blue',0x5b86c4],['kpsla','Stove grey',0x5b616e]]){finAdd(id,n,'e',c,{r:.5});(FSETS.KPA=FSETS.KPA||[]).push(id);}
const isW=id=>!!(DFIN[id]&&DFIN[id].ramp),wk=(r,L)=>isW(L.b)?'w':'s';
/* a cross section [[z, y]...] drawn along x, len long */
const xs=(K,g,O,len,m,x,y,z,b=.0015,gr='h')=>{let a=0;O.forEach((p,i)=>{const q=O[(i+1)%O.length];a+=p[0]*q[1]-q[0]*p[1];});const l=O.map(p=>[-p[0],p[1]]);return K.put(g,K.plate(a>0?l.reverse():l,len,[],b),m,x,y,z,{ry:PI/2,gr});};
/* front edges, from the top down: [z back from the front, y down] */
const arcp=(cx,cy,r,a0,a1,n=6)=>[...Array(n+1)].map((_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a)];});
const EDGE={round:t=>[...arcp(-.012,-.012,.012,PI/2,0,4),[0,-t+.004],[-.004,-t]],sq:t=>[[-.002,0],[0,-.002],[0,-t+.002],[-.002,-t]],bull:t=>arcp(-t/2,-t/2,t/2,PI/2,-PI/2,8),ogee:t=>[[-.012,0],[-.010,-.004],[-.003,-.005],[0,-.010],[0,-.018],[-.004,-.024],[-.014,-t*.72],[-.017,-t*.80],[-.017,-t]]};
/* a worktop w wide round x, its top at KC_H; wood is laid in strips: 'b' blocks from front to back, 'p' planks from end to end */
const wtop=(K,m,w,x,t,edge,wood)=>{const F=K.F,E=EDGE[edge](t),fr=E.map(([a,b])=>[-ZB+a,b]);
  if(wood==='b'){const n=Math.max(2,Math.round(w/.111)),s=w/n;for(let i=0;i<n;i++)xs(K,F,[[ZB,-t],[ZB,0],...fr],s,m,x-w/2+s*(i+.5),KC_H,0,.0007,'z');}
  else if(wood==='p'){const n=4,s=.6666/n;for(let i=0;i<n;i++){const z0=ZB+s*i;xs(K,F,i===n-1?[[z0,-t],[z0,-.0008],[z0+.0012,0],...fr]:[[z0,-t],[z0,-.0008],[z0+.0012,0],[z0+s-.0012,0],[z0+s,-.0008],[z0+s,-t]],w,m,x,KC_H,0,.0008);}}
  else xs(K,F,[[ZB,-t],[ZB,0],...fr],w,m,x,KC_H,0,.0006);};
const bays=(w,n,f)=>{const c=w/n;for(let i=0;i<n;i++)f(-w/2+c*(i+.5),i,c);};
/* the drawers: front(g,i) draws one round 0,0, its back at z 0. The last one opens and has things in it */
const drws=(K,w,n,front,o={})=>bays(w,n,(x,i)=>{if(o.only&&i<n-1)return;const l=i===n-1,g=l?K.part('drw',x,.632,.263):K.grp(K.F,x,.632,.263);front(g,i);if(!l)return;K.box(K.F,.57,.110,.004,dk(K),x,.626,ZF+.0005,{b:0});const m=P(K,'box',0xc79058),s=K.fin('bsteel');
   for(const q of[-1,1])K.box(g,.012,.085,.40,m,q*.269,-.022,-.200,{b:.001});K.box(g,.526,.085,.012,m,0,-.022,-.394,{b:.001});K.box(g,.526,.010,.39,m,0,-.055,-.195,{b:0});for(const q of[-.09,.09])K.box(g,.006,.050,.38,m,q,-.030,-.195,{b:.001});
   /* knives and forks, spoons of wood, a ladle */for(let k=0;k<3;k++){const X=-.215+k*.045;K.box(g,.014,.007,.11,s,X,-.040,-.255,{b:.002});K.box(g,k?.020:.024,.005,.075,s,X,-.040,-.165,{b:.002});}for(const q of[-.045,.005,.050]){K.rod(g,[[q,-.036,-.34],[q+.008,-.036,-.12]],.0065,m,{n:1,s:6});const e=K.put(g,ball(.020,8,6),m,q+.010,-.034,-.095);e.scale.set(1,.4,1.35);}K.rod(g,[[.17,-.036,-.34],[.17,-.036,-.14]],.005,s,{n:1,s:6});K.put(g,dome(.032),s,.17,-.046,-.10);});
/* plinth: set back under the doors */
const plin=(K,w,m,h=.09,z=.215,x=0)=>K.box(K.F,w,h,z-ZB-.02,m,x,h/2,(z+ZB+.02)/2,{b:.001});
/* a cupboard's body, closed */
const carc=(K,w,m,x=0,y0=.09,y1=.76)=>K.box(K.F,w,y1-y0,.585,m,x,(y0+y1)/2,-.028,{b:.0012});
/* one with an open bay from x0 to x1: boards round it */
const bay=(K,m,x0,x1,o={})=>K.case(K.F,x1-x0,(o.y1??.76)-(o.y0??.09),.585,m,(x0+x1)/2,o.y0??.09,-.028,{t:.020,...o});

/* ================= the oven's pieces ================= */
/* its body: a front with the hole of the oven in it (and holes of your own), sides, back */
const oface=(K,m,o={})=>{const F=K.F,y0=o.y0??.09,y1=o.y1??.76,c=(y0+y1)/2,x0=-W2/2+.0002,x1=o.x1??-x0,cx=(x0+x1)/2,H=[rr(OV.cw,OV.ch,.012,2,OV.x-cx,OV.y-c),...(o.holes||[]).map(h=>h.map(([a,b])=>[a-cx,b-c]))];K.put(F,K.plate(K.rectP(x1-x0,y1-y0),.020,H,.0012),m,cx,c,ZF-.010,{gr:o.gr});const zm=(ZF-.02-.3205)/2,d=ZF-.02+.3205;for(const x of[x0+.008,x1-.008])K.box(F,.016,y1-y0,d,m,x,c,zm,{b:0});K.box(F,x1-x0-.032,y1-y0,.012,m,cx,c,-.3145,{b:0});K.box(F,x1-x0-.032,.012,d-.012,dk(K),cx,y0+.006,zm+.006,{b:0});};
/* its door: outline O, window N, both round the door's middle; d thick */
const odoor=(K,m,O,N,o={})=>{const g=K.part('door',OV.x,OV.y-OV.h/2,.268),d=o.d||.036;K.put(g,K.plate(O,d,[N],o.b??.006),m,0,.23,d/2);if(o.rim)K.put(g,swp(N,[[-.002,0],[.001,.008],[.010,.010],[.017,.006],[.019,0]].reverse()),o.rim,0,.23,d-.001);return g;};
/* a handle across the door at y .415 */
const ohand=(K,g,m,o={})=>{const z=o.z||.080,w=o.w||.52;K.rod(g,[[-w/2,.415,z],[w/2,.415,z]],o.r||.0125,o.m2||m,{n:1,s:12});both(s=>{K.put(g,ball((o.r||.0125)*1.25,10,8),m,s*w/2,.415,z);K.rod(g,[[s*(w/2-.02),.415,.034],[s*(w/2-.02),.415,z]],.0085,m,{n:1,s:8});});};
const WIN=(r=.03,w=.47,h=.245,y=-.005)=>rr(w,h,r,5,0,y);
/* the four knobs */
const knobs=(K,f)=>{for(let i=0;i<4;i++)f(K.part('k'+i,-.52+.19*i,.690,.268),i);};
const hot=i=>stMat('khot'+i,{color:new THREE.Color(0x2a2a2e).lerp(new THREE.Color(0xff6a28),i/8),emissive:new THREE.Color(0xff3c0c),emissiveIntensity:i/8*1.7,roughness:.5});
const hob={/* the plate under it: x -.6666 .. .1334 */
  plate:(K,m,y0=.76,y1=KC_H,b=.004)=>K.box(K.F,.7998,y1-y0,.6666,m,-.2666,(y0+y1)/2,0,{gr:'h',b}),
  /* gas: burner, cap and a cross to stand on; sq: square grates that run on from ring to ring */
  gas:(K,m,sq)=>{const F=K.F,c=P(K,'burn',0x8b8f98,{metalness:.6,roughness:.4});for(const[x,z]of KC_RING){K.put(F,DK.LAT([[0,0],[.060,0],[.060,.004],[.050,.010],[.046,.020],[.050,.022],[0,.022]],20),c,x,KC_H,z);K.put(F,DK.LAT([[0,.022],[.034,.022],[.034,.028],[.028,.032],[0,.033]],18),m,x,KC_H,z);
     if(sq){const a=.172,b=.27;for(const s of[-1,1]){K.box(F,a*2,.014,.014,m,x,KC_H+.038,z+s*b*.93,{b:.003});K.box(F,.014,.014,b*2*.93,m,x+s*(a-.007),KC_H+.038,z,{b:.003});for(const e of[-1,1])K.box(F,.016,.034,.016,m,x+s*(a-.008),KC_H+.016,z+e*b*.93,{b:.002});K.box(F,.011,.013,b*.72,m,x,KC_H+.0385,z+s*b*.57,{b:.003});K.box(F,a*.66,.013,.011,m,x+s*a*.60,KC_H+.0385,z,{b:.003});K.box(F,a*2,.012,.010,m,x,KC_H+.0385,z+s*b*.55,{b:.003});}}
     else{K.put(F,new THREE.TorusGeometry(.128,.0085,8,36),m,x,KC_H+.0365,z,{rx:PI/2});for(let q=0;q<4;q++){const e=q*PI/2+PI/4;K.box(F,.092,.012,.012,m,x+.092*Math.cos(e),KC_H+.0385,z+.092*Math.sin(e),{ry:-e,b:.003});K.put(F,DK.CYL(.0065,.036,8),m,x+.128*Math.cos(e),KC_H+.018,z+.128*Math.sin(e));}}}},
  /* a thick iron plate with round lids in rings, for a wood fire */
  lid:(K,m,h)=>{const F=K.F;K.box(F,.7998,.040,.6666,m,-.2666,KC_H+.018,0,{b:.006});for(const[x,z]of KC_RING){K.put(F,DK.LAT([[0,.0385],[.018,.0385],[.020,.0405],[.024,.0385],[.052,.0385],[.0535,.036],[.055,.036],[.0565,.0435],[.092,.0435],[.0935,.038],[.095,.038],[.0965,.0445],[.133,.0445],[.138,.0380]],36),m,x,KC_H,z);both(s=>K.box(K.fine,.014,.0012,.007,dk(K),x+s*.112,KC_H+.0448,z,{b:0}));}},
  /* electric coils in chrome bowls */
  coil:(K,m)=>{KC_RING.forEach(([x,z],j)=>{K.put(K.F,DK.LAT([[0,.004],[.060,.005],[.118,.012],[.134,.022],[.144,.022],[.148,.016],[.146,0]],30),m,x,KC_H,z);const q=[],n=64;for(let i=0;i<=n;i++){const u=i/n,a=u*TAU*3.6,r=.030+.086*u;q.push([r*Math.cos(a),0,r*Math.sin(a)]);}q.push([.135,-.006,q[n][2]+.01]);const g=K.part('r'+j,x,KC_H+.0375,z);K.rod(g,q,.0072,hot(0),{n:120,s:6});K.put(g,DK.CYL(.016,.006,14),hot(0),0,.002,0);});},
  /* a slab of black glass on a dark foot, rings that shine through it */
  glass:(K,m,gm,ring,r=.012)=>{const F=K.F;K.box(F,.70,.020,.52,dk(K),-.2805,KC_H+.010,.010,{b:0});K.top(F,[.755,.575],.022,m,-.2805,KC_H+.0395,.010,{edge:'sq',r});K.top(F,[.745,.565],.004,gm,-.2805,KC_H+.0435,.010,{edge:'sq',r});KC_RING.forEach(([x,z],j)=>{const g=K.part('r'+j,x,KC_H+.0437,z);for(const e of[.055,.090,.125])K.put(g,new THREE.RingGeometry(e-.0045,e+.0045,44),ring||hot(0),0,.0004,0,{rx:-PI/2,gr:'u'});});}};
const EM=[.392,.467,.214];
/* logs stacked in a hole: [x, y, radius] at z, l long */
const logs=(K,g,m,L,z,l=.16)=>{for(const[x,y,r]of L){K.put(g,DK.CYL(r,l,10),m,x,y,z-l/2,{rx:PI/2});K.disc(g,ell(r*.96,r*.96,12),K.fin('cutlt'),x,y,z+.0015,{rx:PI/2,r});}};
/* flames of one's own colours */
const flam=(g,r,a,b)=>{const G=new THREE.Group(),ge=new THREE.ConeGeometry(.017,.058,7).translate(0,.022,0),L=[];for(let i=0;i<12;i++){const q=i/12*TAU,o=new THREE.Mesh(ge,i%2?a:b);o.position.set(r*Math.cos(q),0,r*Math.sin(q));o.rotation.set(0,-q,-.45,'YXZ');o.castShadow=false;o.raycast=()=>{};G.add(o);L.push(o);}G.visible=false;g.add(G);return(k,t)=>{G.visible=k>.02;if(G.visible)L.forEach((o,i)=>o.scale.set(1,k*(.9+.4*Math.sin(t*19+i*2.3)+.2*Math.sin(t*31+i*4.1))+.05,1));};};
const KP=window.KPQ={gm:null};
const KO={};
/* what isn't drawn once: the space inside, panes, flames, embers, and how it all moves */
KP.oven=(g,rec,L,G)=>{const o=KO[L.s]||{},p=G.userData.parts;if(STY.thin){const q=new THREE.Mesh(KP.pl||(KP.pl=new THREE.PlaneGeometry(.5,.27)),stMat('kqdk',{color:0x1b191f,roughness:.9}));q.position.set(OV.x,OV.y,.264);g.add(q);return;}
  const inn=supMesh(g,'kovin',K=>{const z0=-.29,D=.546;K.b(OV.cw,.012,D,0x6a625e,OV.x,OV.y0-.012,z0+D/2);K.b(OV.cw,.012,D,0x57504d,OV.x,OV.y0+OV.ch+.03,z0+D/2);K.b(OV.cw,OV.ch+.04,.012,0x7d736c,OV.x,OV.y0+OV.ch/2,z0);for(const s of[-1,1])K.b(.012,OV.ch+.04,D,0x6f6660,OV.x+s*(OV.cw/2+.003),OV.y0+OV.ch/2,z0+D/2);for(let i=0;i<9;i++)K.c(.004,OV.cw,0xc9ced8,OV.x,OV.y0+.045,-.24+.058*i,0,0,Math.PI/2);for(const s of[-1,1])K.c(.006,.50,0xc9ced8,OV.x+s*.285,OV.y0+.045,-.01,Math.PI/2);},{ink:.004});
  kcPane(p.door,o.pw||.475,o.ph||.25,0,.225,o.pz||.018);
  let em=null;if(o.emb){em=new THREE.Mesh(KP.em||(KP.em=new THREE.PlaneGeometry(1,1)),KCG.em||(KCG.em=addM(0xff6a1c,1.3)));em.position.set(EM[0],o.emb[2]??EM[1],o.emb[3]??EM[2]);em.scale.set(o.emb[0],o.emb[1],1);em.castShadow=false;em.userData.noShadow=1;em.raycast=()=>{};g.add(em);}
  const F=o.fl?KC_RING.map(([x,z])=>{const q=new THREE.Group();q.position.set(x,KC_H+(o.fy||.022),z);g.add(q);return o.fl===2?flam(q,.06,KP.f1||(KP.f1=addM(0x4aff7a,1.4)),KP.f2||(KP.f2=addM(0xb45cff,1.3))):kcFlames(q,o.fr||.058);}):null;
  const R=[p.r0,p.r1].map(q=>{const l=[];q&&q.traverse(m=>{if(m.isMesh&&!m.userData.ink&&!m.userData.sty&&/^st_khot|^fin_ne|^kqr/.test(m.material.name))l.push(m);});return{l,k:-1};});let lit=null;
  kcLive(G,{door:0,light:0,fire0:0,fire1:0,emb:.35,t:{door:0,light:0,fire0:0,fire1:0,emb:.35}},[(S,t)=>{p.door.rotation.x=1.50*S.door;if(p.k2){p.k2.rotation.z=-1.9*S.fire0;p.k1.rotation.z=-1.9*S.fire1;p.k3.rotation.z=-2.3*S.light;}
     [S.fire0,S.fire1].forEach((f,i)=>{if(F)F[i](f,t);const r=R[i];if(!r.l.length)return;const k=Math.round(Math.max(0,Math.min(1,f))*8);if(k!==r.k){r.k=k;for(const m of r.l)m.material=o.ring?o.ring(k):hot(k);}});
     if(em){const e=S.emb*(1+.18*Math.sin(t*9)+.1*Math.sin(t*23));if(o.emb[4])em.material.color.setRGB(.10*e,1.3*e+.10,.35*e+.03);else em.material.color.setRGB(1.5*e+.12,.42*e+.03,.05*e);}
     const l=S.light>.03,m=l?kcLit(S.light*(1+.06*Math.sin(t*17))):machMats().toon;if(l!==lit){lit=l;inn.traverse(q=>{if(q.isMesh&&!q.userData.ink)q.material=m;});}}],{door:8,light:5,fire0:7,fire1:7,emb:2});};

/* ================= the styles ================= */
const KS=[];
const HM='MET,PF';
/* ---- 1: painted, as they were: moulded fronts with round corners, brass cups, a butcher's block; the range on brass feet ---- */
{const fr=(K,g,w,h,x,y,z,hd)=>{K.put(g,K.plate(rr(w,h,.018,4),.022,[],.005),K.a,x,y,z+.011);K.put(g,swp(rr(w-.052,h-.052,.012,4),[[-.016,0],[-.012,.006],[-.005,.0085],[0,.006],[.002,0]].reverse(),{f:null}),K.a,x,y,z+.0215);K.put(g,K.plate(rr(w-.084,h-.084,.008,3),.006,[],.001),K.a,x,y,z+.0235);
  if(hd==='cup')K.pull(g,'cup',K.M,x,y-.004,z+.026,{w:.10,fine:g});else if(hd)K.pull(g,'knob',K.M,x+hd,y+h*.22,z+.021,{r:1.05,fine:g});};
KS.push({id:'plain',name:'Painted',d:{a:'kpsea',b:'honey',h:'brass'},od:{a:'kpsla'},fins:[['a','Fronts','KPA,PF,W','kpsea'],['b','Worktop','WF,ROCK,TIL','honey'],['h','Handles',HM,'brass']],
 cn(K,L,w,n){plin(K,w,dk(K));carc(K,w,K.a);wtop(K,K.b,w,0,.040,'round',isW(L.b)&&'b');bays(w,n,(x,i,c)=>both(s=>fr(K,K.F,c/2-.026,.405,x+s*(c/4-.004),.315,.263,-s*(c/4-.055))));if(n>1)K.box(K.F,.010,.62,.006,K.a,0,.41,ZF+.002,{b:.001});drws(K,w,n,g=>fr(K,g,.633,.165,0,0,0,'cup'));},
 ov(K,L){const F=K.F,a=K.a,M=K.M,I=K.fin('cast');K.box(F,W2-.05,.09,.50,dk(K),0,.050,-.05,{b:.002});oface(K,a,{holes:[rr(.30,.15,.03,4,EM[0],EM[1]),K.rectP(.33,.125).map(p=>[p[0]+EM[0],p[1]+.245])]});for(const y of[.150,.632])K.rod(F,[[-W2/2+.004,y,ZF+.003],[W2/2-.004,y,ZF+.003]],.0055,M,{n:1,s:8});
   both(s=>{K.put(F,DK.LAT([[0,0],[.034,0],[.040,.010],[.036,.026],[.026,.040],[.034,.060],[.046,.082],[.048,.098],[0,.100]],18),M,s*.60,0,.215);K.put(F,DK.LAT([[0,0],[.030,0],[.030,.09],[0,.09]],12),dk(K),s*.60,0,-.26);});
   {const g=odoor(K,a,rr(OV.w,OV.h,.035,5),WIN(.045),{rim:M});ohand(K,g,M,{m2:K.fin('honey')});K.put(g,DK.LAT([[0,0],[.026,0],[.028,.004],[.026,.010],[0,.010]],18),K.fin('cewht'),0,.052,.035,{rx:PI/2});K.box(g,.004,.022,.002,K.fin('enred'),.004,.057,.0465,{rz:-.5,b:0});}
   /* the fire: bars before the embers, below it the logs */for(let i=0;i<5;i++)K.rod(F,[[EM[0]-.10+.05*i,EM[1]-.082,ZF],[EM[0]-.10+.05*i,EM[1]+.082,ZF]],.0065,I,{n:1,s:7});K.put(F,swp(rr(.30,.15,.03,4),[[-.002,0],[.002,.008],[.012,.010],[.022,.006],[.024,0]].reverse()),I,EM[0],EM[1],ZF-.001);K.put(F,swp(K.rectP(.33,.125),[[-.002,0],[.001,.006],[.010,.007],[.013,0]].reverse()),I,EM[0],.245,ZF-.001);
   K.box(F,.46,.02,.30,dk(K),EM[0],.35,.08,{b:0});logs(K,F,K.fin('bkoak'),[[.27,.215,.030],[.335,.212,.027],[.395,.216,.031],[.462,.213,.028],[.518,.213,.026],[.302,.265,.028],[.365,.267,.030],[.430,.268,.030],[.492,.264,.027]],.246,.20);
   hob.plate(K,P(K,'hob',0x3a3d46,{metalness:.5,roughness:.45}));hob.gas(K,I);wtop(K,K.b,.5334,.4,.040,'round',isW(L.b)&&'b');knobs(K,g=>{K.put(g,DK.LAT([[0,0],[.034,0],[.034,.006],[.026,.010],[.024,.030],[.020,.034],[0,.034]],20),M,0,0,0,{rx:PI/2});K.box(g,.008,.044,.008,M,0,.001,.035,{b:.002});});}});KO.plain={fl:1,emb:[.32,.17]};}

/* ---- 2: farmhouse: frame and panel, a bay with baskets, long planks; an enamel range with a towel on its rail ---- */
{const fr=(K,g,kind,w,h,x,y,z,hd,o={})=>{K.front(g,kind,w,h,K.a,x,y,z,{t:.022,s:.046,...o});if(hd==='bar')K.pull(g,'bar',K.M,x,y,z+.022,{w:.11,fine:g});else if(hd)K.pull(g,'knob',K.M,x+hd,y+h*.30,z+.022,{fine:g});};
const door=(K,x,w,h,y,s)=>{const G=K.F,sw=.046;fr(K,G,'shaker',w,h,x,y,.263,s*(w/2-.026));/* tongue and groove in the frame */const n=Math.max(2,Math.round((w-2*sw)/.045)),b=(w-2*sw)/n;for(let i=0;i<n;i++)K.box(G,b-.0012,h-2*sw,.006,K.a,x-(w/2-sw)+b*(i+.5),y,.263+.0125,{b:.0022});};
KS.push({id:'farm',name:'Farmhouse',d:{a:'cream',b:'oak',h:'iron',e:'wirat'},od:{a:'enwht',b:'oak',e:'gired'},fins:[['a','Fronts','PF,ENA,W','cream'],['b','Worktop','WF,ROCK,TIL','oak'],['e','Baskets','WIC','wirat'],['h','Handles',HM,'iron']],
 ofins:[['a','Enamel','ENA,PF','enwht'],['b','Worktop','WF,ROCK,TIL','oak'],['e','Towel','GIN,STR,LIN','gired'],['h','Handles',HM,'iron']],
 cn(K,L,w,n){const F=K.F,a=K.a;K.skirt(F,'feet',w,.10,.020,a,0,0,.232,{f:.07,fh:.052});K.box(F,w,.05,.50,a,0,.072,-.06,{b:0});K.box(F,w,.05,.02,dk(K),0,.025,-.2,{b:0});wtop(K,K.b,w,0,.046,'round',isW(L.b)&&'p');
   if(n>1){carc(K,W1,a,W1/2,.09,.754);bay(K,a,-W1,0,{y1:.754,y0:.09,sh:[.45],back:1});K.box(F,W1-.04,.205,.58,a,-W1/2,.651,-.03,{b:0});K.box(F,W1,.030,.020,a,-W1/2,.535,.264,{gr:'h',b:.002});K.box(F,W1-.044,.018,.56,a,-W1/2,.321,-.03,{gr:'h',b:.001});
     for(const[y,h]of[[.110,.17],[.330,.15]])both(s=>KX.basket(K,F,-W1/2+s*.153,y,-.01,.285,h,.46,K.e));both(s=>door(K,W1/2+s*.155,.304,.42,.312,-s));}
   else{carc(K,w,a,0,.09,.754);door(K,0,.62,.42,.312,-1);}
   drws(K,w,n,g=>fr(K,g,'shaker',.633,.165,0,0,0,'bar',{s:.036}));},
 ov(K,L){const F=K.F,a=K.a,M=K.M,I=K.fin('cast');for(const x of[-1,1])for(const z of[-1,1])K.leg(F,'taper',.115,M,x*.61,z*.23-.02,{t:.055});oface(K,a,{y0:.11});K.box(F,W2-.004,.018,.012,M,0,.120,ZF+.004,{b:.003});
   {const g=odoor(K,a,rr(OV.w,OV.h,.022,4),WIN(.02),{rim:M});ohand(K,g,M,{r:.011});}
   /* a warming drawer and a cupboard, the towel on its rail */K.put(F,K.plate(rr(.455,.405,.018,4),.020,[],.005),a,.398,.415,.273);K.put(F,swp(rr(.390,.340,.010,3),[[-.003,0],[0,.004],[.003,0]].reverse()),a,.398,.415,.283);K.put(F,K.plate(rr(.455,.060,.012,4),.018,[],.004),a,.398,.170,.272);K.rod(F,[[.25,.172,.293],[.546,.172,.293]],.006,M,{n:1,s:8});for(const s of[-.14,.14])K.rod(F,[[.398+s,.172,.278],[.398+s,.172,.293]],.005,M,{n:1,s:6});
   K.rod(F,[[.205,.575,.316],[.592,.575,.316]],.0085,M,{n:1,s:10});for(const s of[-.180,.180]){K.put(F,ball(.0125,10,8),M,.398+s*1.07,.575,.316);K.rod(F,[[.398+s,.575,.275],[.398+s,.575,.316]],.007,M,{n:1,s:8});}
   xs(K,F,[[.302,.345],[.3055,.345],[.3065,.575],[.311,.5855],[.321,.5855],[.3262,.575],[.3272,.285],[.3305,.285],[.3305,.577],[.324,.5895],[.308,.5895],[.3022,.577]],.205,K.e,.375,0,0,.0006,'v');
   hob.plate(K,a);hob.gas(K,I);wtop(K,K.b,.5334,.4,.046,'round',isW(L.b)&&'p');knobs(K,g=>{K.put(g,DK.LAT([[0,0],[.030,0],[.030,.005],[.022,.008],[.026,.022],[.027,.034],[.020,.040],[0,.041]],20),M,0,0,0,{rx:PI/2});K.box(g,.005,.018,.002,K.fin('enwht'),0,.013,.041,{b:0});});}});KO.farm={fl:1};}

/* ---- 3: smooth: no handles, a gap to put your fingers in; deep drawers, a thin slab; black glass ---- */
{const sl=(K,g,w,h,x,y,z)=>K.box(g,w,h,.022,K.a,x,y,z+.011,{gr:'h',b:.0016});
KS.push({id:'modern',name:'Without handles',d:{a:'greige',b:'mawht',h:'gunm'},fins:[['a','Fronts','PF,ENA,W,stcon','greige'],['b','Worktop','ROCK,WF,MET','mawht'],['h','Gaps and trim',HM,'gunm']],
 cn(K,L,w,n){const F=K.F,M=K.M;plin(K,w,M,.085,.205);K.box(F,w-.03,.66,.55,M,0,.415,-.045,{b:0});both(q=>K.box(F,.016,.691,.583,K.a,q*(w/2-.008),.4305,-.0275,{b:.0005}));wtop(K,K.b,w,0,.024,'sq');K.box(F,w-.032,.034,.56,M,0,.761,-.04,{b:0});
   bays(w,n,(x,i,c)=>{const W=c-.005;if(i||n<2)sl(K,F,W,.216,x,.420,.263),sl(K,F,W,.205,x,.1905,.263);else{/* two tall doors */both(s=>sl(K,F,W/2-.0035,.440,x+s*(W/4+.0012),.308,.263));}});
   drws(K,w,n,g=>{sl(K,g,W1-.005,.165,0,.001,0);});},
 ov(K,L){const F=K.F,M=K.M,gl=P(K,'gls',0x101116,{roughness:.08,metalness:.3});plin(K,W2,M,.085,.205);oface(K,M,{y0:.085,y1:.778});both(q=>K.box(F,.004,.693,.584,K.a,q*(W2/2-.002),.4315,-.028,{b:0}));wtop(K,K.b,W2,0,.024,'sq');
   K.box(F,.700,.112,.018,gl,OV.x,.690,.268,{b:.002});K.box(F,.068,.112,.022,K.a,-.6315,.690,.274,{b:.0016});K.box(F,.068,.460,.022,K.a,-.6315,.385,.274,{b:.0016});K.box(F,.700,.055,.022,K.a,OV.x,.1185,.274,{gr:'h',b:.0016});K.box(F,.068,.055,.022,K.a,-.6315,.1185,.274,{b:.0016});
   {const g=odoor(K,gl,rr(OV.w-.004,OV.h-.004,.006,2),WIN(.012),{d:.026,b:.002});K.box(g,.62,.016,.014,M,0,.418,.060,{gr:'h',b:.004});both(s=>K.box(g,.016,.014,.036,M,s*.27,.418,.040,{b:.002}));}
   /* a tall pull-out and a drawer */K.box(F,.543,.165,.022,K.a,.394,.632+.031,.274,{gr:'h',b:.0016});K.box(F,.543,.480,.022,K.a,.394,.331,.274,{gr:'h',b:.0016});
   hob.glass(K,M,gl);knobs(K,g=>{K.put(g,DK.LAT([[0,0],[.024,0],[.024,.018],[.022,.020],[0,.020]],24),M,0,0,.010,{rx:PI/2});K.box(g,.003,.014,.001,K.fin('enwht'),0,.013,.0305,{b:0});});}});KO.modern={pz:.012};}
/*KSTYLES*/

/* ================= giving them out ================= */
const vs=(f)=>KS.filter(f).map(s=>s),pick=(s,o)=>({id:s.id,name:s.name,from:s.from,d:s.d,fins:s.fins,key:s.key||wk,...o});
styled('kcounter',{ink:.008,near:9,grain:1.5,styles:KS.map(s=>pick(s,{build(K,L){s.cn(K,L,W2,2);}}))});
styled('kcounter1',{ink:.008,near:9,grain:1.5,styles:KS.map(s=>pick(s,{build(K,L){s.cn(K,L,W1,1);}}))});
styled('stove',{ink:.008,near:9,grain:1.5,after:KP.oven,styles:KS.map(s=>pick(s,{d:{...s.d,...s.od},fins:s.ofins||s.fins,build(K,L){s.ov(K,L);}}))});
/*KMICRO*/
}
