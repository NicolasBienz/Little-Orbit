/* ---------- looks for the melee weapons ----------
   A look is earned, never bought: the same weapon (grip, length, strokes and numbers stay), dressed anew. The first look of each weapon is the weapon as it was.
   WPL.add(id,look,name,{map,more})   one look of a weapon. look = a dress of WPL.D (bronze crystal neon ink wax coral toy): what opens it, what its materials turn into (map(role,paint) → paint) and the colour of the trail
     map  this weapon's own wishes: {role: paint, or null = those shapes are left out}. roles: blade metal (dark fittings) gold hide wood cloth gem body (painted or enamelled things)
     map2  the same for the left one of a pair, where it differs
     more(K,near,part,side)  what's drawn on top of the weapon's own shapes, in the weapon's own space (13zx-weapons-0: grip at the origin, +y to the tip, +x the edge)
   WPL.fx  shapes for `more`: for a blade B={y0,y1,w(s),c(s),th,tip,tp}, and for round things (a head, a barrel, a glove) V={y0,y1,r(y)→[x,z],z}
   How it works: every shape of the kit ends in K.raw, so a dressed kit changes the paint there; the weapon's file knows nothing of it. Shapes are kept under the weapon's key + '~' + look.
   Choosing, pictures, saving (profile.toolLook), friends (`tl`): 13zx-tools6, the same as for the tools. An avatar of somebody else shows its owner's look (st.toolLook or T.toolLook). */
var WPL={D:{},ctx:null,cur:null};
{
const P=tkP,PI=Math.PI,C=Math.cos,S=Math.sin,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
/* ================= what a paint is for ================= */
const _c=new THREE.Color(),_h={},MT=[5,6,17,27,29];const lum=c=>{_c.set(c);_c.getHSL(_h,THREE.SRGBColorSpace);return _h.l;};
const role=m=>{const k=m.m;if(k===11)return'gold';if(MT.includes(k))return lum(m.c)>.5?'blade':'metal';if(k===1||k===2||k===19)return'wood';if(k===3||k===28||k===26)return'hide';if(k===9||k===10||k===23)return'cloth';if(k===7||k===8||k===13||k===21)return'gem';return'body';};
/* ================= the seven dresses ================= */
const rk=(w,n)=>()=>PW.rank(w)>=n,D=WPL.D;
const dress=(id,o)=>{D[id]={id,...o};};
dress('bronze',{open:rk('sparta',5),why:'War Zone rank 5',trail:'#ffcf8a',map:{blade:P('bronze','#d79a45',.9,.2),metal:P('bronze','#8a5a26',.55,.5),gold:P('gold','#f3c65a',.9),hide:P('leather','#6d1a18',.4,.2),wood:P('wood','#5a3018',.6,.3),cloth:P('cloth','#b01e22',0,.2),gem:P('enamel','#a31a1f',.05),body:P('bronze','#c08237',.8,.1)}});
dress('crystal',{open:rk('mining',6),why:'Mine rank 6',trail:'#d9b8ff',map:{blade:P('crystal','#a77bff',.6,.2),metal:P('stone','#4d4560',.35,.3),gold:P('steel','#cfd3e6',.8,.2),hide:P('leather','#3a2c55',.4,.2),wood:P('stone','#5c5470',.3,.6),cloth:P('cloth','#6a4bb0',0,.3),gem:P('crystal','#6ff0ff',.9,.5),body:P('crystal','#8d6af0',.4,.7)}});
dress('neon',{open:rk('store',4),why:'City rank 4',trail:'#58f3ff',map:{blade:P('carbon','#2a3350',.4),metal:P('enamel','#161b2c',.05),gold:P('glow','#ff3fb4',1,.1,.2),hide:P('checker','#20263a',.2,0,.4),wood:P('carbon','#222a42',.3),cloth:P('glow','#ff3fb4',1,.2),gem:P('glow','#ffe14a',.2,.4,.5),body:P('enamel','#1b2140',.05,.2)}});
dress('ink',{open:rk('noir',4),why:'Inkwell rank 4',trail:'#ffffff',map:{blade:P('paint','#f1ede2',0,.2),metal:P('paint','#2a2725',0,.4),gold:P('paint','#d8d2c4',0,.6),hide:P('paint','#1d1b1a',0,.1),wood:P('paint','#b9b3a6',0,.3),cloth:P('paint','#141211',0,.5),gem:P('paint','#faf8f2',0,.7),body:P('paint','#e4dfd2',0,.8)}});
dress('wax',{open:rk('magic',4),why:'Lumbra rank 4',trail:'#ffd98a',map:{blade:P('skin','#f4dfa8',0,.2),metal:P('gold','#b98a3c',.4,.3),gold:P('gold','#e9bd57',.8),hide:P('cloth','#7a3b2a',0,.2),wood:P('skin','#e7c987',0,.4),cloth:P('cloth','#d97b2e',0,.4),gem:P('glow','#ffb13d',.2,.1,.6),body:P('skin','#f0d594',0,.6)}});
dress('coral',{open:rk('atlantis',4),why:'Atlantis rank 4',trail:'#a8fff0',map:{blade:P('bone','#f2e4d6',.9,.1),metal:P('coral','#e0605a',0,.3),gold:P('gold','#e6c26a',.7),hide:P('rope','#3c8a86',0,.2),wood:P('bark','#8a7360',0,.3),cloth:P('cloth','#1f9a94',0,.4),gem:P('bone','#fff6ee',1,.5),body:P('coral','#ef7a62',0,.6)}});
dress('toy',{open:rk('bolon',4),why:'Bolon rank 4',trail:'#ffe95c',map:{blade:P('paint','#ffd23c',0,.2),metal:P('paint','#2f7fe0',0,.3),gold:P('paint','#ff5a4a',0,.4),hide:P('rubber','#37b56a',0,.1),wood:P('paint','#ff8f3a',0,.3),cloth:P('cloth','#ff5a4a',0,.3),gem:P('paint','#ffffff',0,.6),body:P('paint','#46b8f0',0,.7)}});
/* ================= shapes to put on them ================= */
const hw=(B,s)=>{const t=B.tip??.16,q=s>1-t?(s-1+t)/t:0;return B.w(s)*(q>0?Math.max(.012,Math.sqrt(Math.max(0,1-Math.pow(q,B.tp||1.7)))):1);},cx=(B,s)=>{const t=B.tip??.16,q=B.off&&s>1-t?(s-1+t)/t:0;return(B.c?B.c(s):0)+(q>0?B.off(q)*B.w(s):0);},by=(B,s)=>B.y0+(B.y1-B.y0)*s,ht=(B,s)=>B.th*(1-.35*s)*(s>1-(B.tip??.16)?.62:1);
const FX=WPL.fx={hw,cx,by,ht,
 /* a point on a round thing: height, angle (0 = +x, PI/2 = +z), out → [point, direction out] */
 on:(V,y,a,o=0)=>{const[x,z]=V.r(y);return[[(V.x||0)+C(a)*(x+o),y,(V.z||0)+S(a)*(z+o)],[C(a)/x,0,S(a)/z]];},
 /* light along both edges of a blade */
 edges:(K,near,B,m,r=.0026)=>{const n=near?22:7;for(const s of[1,-1]){const L=[];for(let i=0;i<=n;i++){const q=.01+.985*i/n;L.push([cx(B,q)+s*hw(B,q)*.985,by(B,q),0]);}K.tube(L,r,near?6:4,m,{n:near?44:9,ink:0});}},
 /* one edge only (e 1 or -1), or a line inside the blade (e between), lifted off it by out on face z */
 side:(K,near,B,e,m,r=.0026,s0=.01,s1=.995,z=0)=>{const n=near?22:7,L=[];for(let i=0;i<=n;i++){const q=s0+(s1-s0)*i/n;L.push([cx(B,q)+e*hw(B,q)*.985,by(B,q),z?z*(ht(B,q)*.96+.0005):0]);}K.tube(L,r,near?6:4,m,{n:near?44:9,ink:0});},
 /* the outline of a curved one-edged blade (BL.kat) */
 kat:o=>({y0:o.y0,y1:o.y1,w:s=>o.w*(1-.22*s),c:s=>o.sori*(1-(2*s-1)*(2*s-1)),th:o.th||.0085,tip:o.tip||.085,tp:1.5,off:q=>-Math.pow(q,1.8)*.72}),
 /* a line of marks up the middle of a blade, on both faces: f(i,side) draws one lying flat, +y up the blade, +z out */
 up:(K,B,s0,s1,n,f,out=0)=>{for(const z of[1,-1])for(let i=0;i<n;i++){const s=s0+(s1-s0)*(n>1?i/(n-1):0);K.at(cx(B,s),by(B,s),z*(ht(B,s)*.92+out),()=>f(i,z,hw(B,s)),0,z>0?0:PI,0);}},
 star:(K,r,m,d=.003)=>K.cut([...Array(10)].map((_,k)=>{const a=PI/2+k*PI/5,q=k%2?r*.45:r;return[C(a)*q,S(a)*q];}),d,m,{ink:0}),
 /* a clump of crystals growing along d */
 gems:(K,near,p,d,r,h,m,n=5)=>K.along(p,d,()=>{K.gem(r,h,m,{n:6});for(let i=0;i<(near?n-1:2);i++){const a=i*2.4+.5,q=.45+.4*K.rnd();K.at(C(a)*r*.9,0,S(a)*r*.9,()=>K.gem(r*(.42+.25*K.rnd()),h*q,m,{n:5}),S(a)*.62,0,-C(a)*.62);}}),
 /* a little tree of coral: a stem that forks, round ends */
 branch:(K,near,p,d,L,r,m,lv=2)=>{const go=(p,d,L,r,lv)=>{const e=p.map((v,i)=>v+d[i]*L),b=[p[0]+(e[0]-p[0])*.5+(K.rnd()-.5)*L*.22,p[1]+(e[1]-p[1])*.5+(K.rnd()-.5)*L*.22,p[2]+(e[2]-p[2])*.5+(K.rnd()-.5)*L*.22];K.tube([p,b,e],u=>r*(1-.32*u),near?7:4,m,{n:near?6:2,cap:0});K.at(...e,()=>K.ball(r*.80,m,{seg:near?8:4,lat:near?5:3}));if(lv<=0)return;
   for(const s of near||lv>1?[1,-1]:[1]){const v=new V3(d[0]+s*(.55+.3*K.rnd()),d[1]+(K.rnd()-.35)*.5,d[2]+(K.rnd()-.5)*.8).normalize();go(lv>1?b:e,[v.x,v.y,v.z],L*(.58+.14*K.rnd()),r*.74,lv-1);}};const v=new V3(...d).normalize();go(p,[v.x,v.y,v.z],L,r,lv);},
 barnacle:(K,near,p,d,r,m)=>K.along(p,d,()=>{K.lathe([[r,0],[r*.82,r*.5],[r*.5,r*.85],[r*.36,r*.72]],near?9:5,m,{dome:-.4,cr:20,ink:near?1:0});}),
 pearl:(K,near,p,r,m)=>K.at(...p,()=>K.ball(r,m,{seg:near?14:6,lat:near?8:4})),
 /* a scallop, its hinge at the origin, opening along +y, lying in x,y */
 shell:(K,near,r,m)=>{const n=near?28:8;for(const z of[1,-1])K.sheet((s,t)=>{const a=(t-.5)*2.5,q=r*(.10+.90*s)*(1-.10*Math.pow(Math.abs(2*t-1),3)),rg=near?C(t*PI*14):0;return[S(a)*q,C(a)*q*(1+.03*rg*s),r*.02,z*r*(.20*S(s*2.5)+.028*rg*s)*(1-Math.pow(Math.abs(2*t-1),4))];},near?8:3,n,m,{cr:50,ink:z>0?1:0});K.box(r*.62,r*.16,r*.26,m,{ch:r*.05});},
 /* wax that ran down: L = points from where it began to where it hangs */
 run:(K,near,L,r,m)=>{K.tube(L,u=>r*(.55+.45*u),near?8:4,m,{n:near?10:3,cap:0,ink:near?1:0});const e=L[L.length-1];K.at(...e,()=>K.ball(r*1.45,m,{seg:near?10:5,lat:near?6:3,sy:1.35}));},
 /* a wick and its flame, standing up from here */
 flame:(K,near,p,h)=>K.at(...p,()=>{K.tube([[0,-.004,0],[.002,h*.22,0]],h*.045,5,P('paint','#241a14'),{ink:0,n:2});K.at(0,h*.12,0,()=>{K.lathe([[h*.06,0],[h*.20,h*.16],[h*.22,h*.32],[h*.13,h*.62],[h*.002,h]],near?12:6,P('glow','#ff9a2a',.3,.3,1),{dome:.1,ink:0});K.at(h*.02,h*.05,h*.05,()=>K.lathe([[h*.03,0],[h*.11,h*.12],[h*.10,h*.28],[h*.001,h*.60]],near?8:4,P('glow','#fff0a0',0,.3,.6),{ink:0}));});}),
 /* hatching on a blade: slanting strokes from its back edge, longer and shorter by turns */
 hatch:(K,near,B,m,s0=.05,s1=.90,n=30,e=-1)=>{if(!near)n=Math.round(n/3);for(const z of[1,-1])for(let i=0;i<n;i++){const s=s0+(s1-s0)*i/n,w=hw(B,s),L=w*(i%3===0?1.15:i%3===1?.62:.85),x0=cx(B,s)+e*w*.90,y=by(B,s),q=ht(B,s)*.95+.0006;K.tube([[x0,y,z*q*.62],[x0-e*L*.5,y+L*.24,z*q*.98],[x0-e*L,y+L*.55,z*q]],u=>.0016*(1-.85*u)*(near?1:1.8),4,m,{n:near?4:2,ink:0,cap:0});}},
 /* the same round something: strokes along its shadow side from angle a0 to a1 */
 hatchV:(K,near,V,m,y0,y1,n,a0,a1,r=.0018)=>{if(!near)n=Math.round(n/2);for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n,k=i%3===0?1:i%3===1?.60:.80,L=[],q=near?9:4;for(let j=0;j<=q;j++)L.push(FX.on(V,y+.010*j/q,a0+(a1-a0)*k*j/q,.0006)[0]);K.tube(L,u=>r*(1-.8*u)*(near?1:1.7),4,m,{n:q,ink:0,cap:0});}},
 /* a blot: a drop with arms, lying in x,y */
 blot:(K,r,m)=>{const n=26,L=[];for(let i=0;i<n;i++){const a=i/n*2*PI,q=r*(i%4===0?1.15+.5*K.rnd():.62+.12*K.rnd());L.push([C(a)*q,S(a)*q]);}K.cut(L,.0022,m,{ink:0,bev:.0006});},
 ringV:(K,near,V,y,m,r,o=0)=>{const n=near?34:10,L=[];for(let i=0;i<n;i++)L.push(FX.on(V,y,i/n*2*PI,o)[0]);K.tube(L,r,near?6:4,m,{loop:1,n,ink:0,ref:[0,1,0]});},
 /* a key to wind it up: its shaft along +y */
 key:(K,near,h,m)=>{K.lathe([[h*.10,-.004],[h*.10,h*.42]],near?10:5,m,{});K.at(0,h*.70,0,()=>{for(const s of[1,-1])K.at(s*h*.30,0,0,()=>K.ring(h*.24,h*.085,m,{n:near?18:7,seg:near?7:4}),PI/2);K.ball(h*.13,m,{seg:near?10:5,lat:near?6:3});});},
 screw:(K,near,r,m,d)=>{K.lathe([[r,0],[r,r*.30],[r*.72,r*.52]],near?16:6,m,{ink:near?1:0});if(near)for(const a of[0,PI/2])K.at(0,r*.52,0,()=>K.box(r*1.15,r*.10,r*.24,d,{ink:0,ch:r*.02}),0,a);},
 /* the running key pattern of the Greeks, up a blade between s0 and s1 */
 meander:(K,near,B,m,s0,s1,w,n)=>{if(!near)return;const u=[[-1,0],[-1,.86],[1,.86],[1,.28],[-.12,.28],[-.12,.58],[.45,.58]];for(const z of[1,-1])for(let i=0;i<n;i++){const h=(s1-s0)/n,pt=q=>{const s=s0+h*(i+q[1]);return[cx(B,s)+q[0]*w*z,by(B,s),z*(ht(B,s)*.95+.0004)];};for(let j=0;j<u.length-1;j++)K.tube([pt(u[j]),pt(u[j+1])],.0015,4,m,{n:1,ink:0});}},
 /* pairs of laurel leaves along a line: at(i) → [x,y,z], n pairs, growing smaller */
 laurel:(K,near,at,n,l,m,rz=0)=>{for(let i=0;i<(near?n:Math.ceil(n/2));i++){const p=at(near?i:i*2),k=l*(1-.45*i/n);for(const s of[1,-1])K.at(...p,()=>K.at(0,k*.62,0,()=>K.ball(k*.62,m,{seg:near?8:4,lat:near?6:3,sx:.36,sz:.16,ink:0}),0,0,0),0,0,rz-s*.62);}},
 /* a round shield with the Spartans' letter, facing +y */
 shield:(K,near,r,a,b)=>{K.lathe([[r,0],[r,r*.12],[r*.84,r*.20],[r*.80,r*.14],[r*.40,r*.24]],near?26:9,a,{dome:.10});if(near){const y=r*.27;for(const s of[1,-1])K.tube([[0,y,-r*.52],[s*r*.42,y-.0006,r*.42]],r*.085,5,b,{n:1,ink:0});K.round(12,()=>K.at(r*.92,r*.17,0,()=>K.ball(r*.055,b,{seg:6,lat:4,ink:0})));}}};
/* paints the looks share */
WPL.P={FL:P('coral','#f0705e',0,.2),FL2:P('coral','#ffb0a0',0,.4),SHELL:P('bone','#ffe1cf',1,.3),SAND:P('bone','#d9c4a4',.4,.6),PRL:P('gold','#fff4ec',1),INK:P('paint','#141211'),PAP:P('paint','#f6f2e8'),WAX:P('skin','#f8e6b6'),BRZ:P('bronze','#e8b25c',1),SHB:P('bronze','#c88d3e',.9),SHR:P('enamel','#8e1518',.02),RED:P('cloth','#b01e22'),CY:P('glow','#35e8ff',.7),PK:P('glow','#ff3fb4',.8),YE:P('glow','#ffe14a',.7),IC:P('crystal','#7df3ff',.9,.5),VI:P('crystal','#b58bff',.8,.3),HAIR:P('fur','#a01a20')};
/* ================= one look of one weapon ================= */
WPL.add=(id,look,name,o={})=>{const W=WPN.W[id],d=D[look];if(!TGL.T[id]){tkDef(id,'base',W.n,null,'#5a4030',()=>{});if(!TK_LOOKS.includes(id)){TK_LOOKS.push(id);PROF_TOOLS.push(id);PROF_TOOL_NAME[id]=W.n;Object.defineProperty(ICON,id,{configurable:true,enumerable:true,get:()=>tkIcon(id),set(){}});}}
  if(W.draws&&!W.lkd){W.lkd=1;const d0=W.draws;W.draws=c=>{const u=c.g&&c.g.userData,g=u&&(u.near||c.g),w=g&&g.userData.lk;return WPL.as(id,()=>d0.call(W,c),w&&w!=='base'?tkOf(id,w):null);};}
  const kd={...d.map,...(o.map||{})};tkDef(id,look,name,null,'#5a4030',()=>{},{open:d.open,why:d.why,trail:o.trail||d.trail,more:o.more,paint:kd,paint2:o.map2?{...kd,...o.map2}:kd});for(const M of[WPN.GEO,WPB.geo])for(const k of[...M.keys()])if(k.endsWith('~'+id+look))M.delete(k);};
/* a kit whose paints are changed on the way in */
const dressed=(K,L,left)=>{const raw=K.raw,pt=left?L.paint2:L.paint,vc=new Map();let on=1;const to=m=>{/* eyes and mouths stay black and white */if(m.m===0){const l=lum(m.c);if(l<.12||l>.92)return m;}const q=pt[role(m)];return q===null?null:q?{...q,t:m.t||q.t,_:1}:m;};
  K.raw=(p,f,m,o={})=>{if(!on||m._)return raw(p,f,m,o);const q=to(m);if(!q)return K;if(o.vc){const f0=o.vc;o={...o,vc:(a,i)=>{const c=f0(a,i);if(c==null)return null;let r=vc.get(c);if(r===undefined){r=(to({...m,c})||m).c;vc.set(c,r);}return r;}};}return raw(p,f,q,o);};
  K.plain=f=>{on=0;f();on=1;};return K;};
WPL.of=id=>{if(WPL.ctx&&id in WPL.ctx)return WPL.ctx[id];return TGL.T[id]?tkLook(id):null;};
const lookNow=id=>{const L=TGL.T[id]&&WPL.of(id);return L&&L!=='base'?tkOf(id,L):null;};
/* what is made while a weapon's model is put together goes into its look's own drawer. part: the piece's name, or 0/1 for the thing itself (its side) */
{const g0=WPN.geo;WPN.geo=(key,f)=>{const c=WPL.cur;if(!c||!c.L)return g0(key,f);return g0(key+'~'+c.id+c.L.id,K=>{const q=key.startsWith(c.id)?key.slice(c.id.length).replace(/^[01]/,''):key,sd=c.side||(/^saya.*1$/.test(q)?1:0);dressed(K,c.L,sd);f(K);if(c.L.more)K.plain(()=>c.L.more(K,c.near,!q||/^[01]$/.test(q)?'body':q,sd));});};
 const b0=wpbGeo;wpbGeo=(id,near,part)=>{const c=WPL.cur;if(!c||!c.L)return b0(id,near,part);const k=id+':'+(near?1:0)+':'+part+'~'+c.id+c.L.id;let G=WPB.geo.get(k);if(!G){const K=dressed(tkKit(id.length*71+id.charCodeAt(0)),c.L);WPB.d[id].d(K,!!near,part);if(c.L.more)K.plain(()=>c.L.more(K,near?1:0,part,c.side));G=K.done();WPB.geo.set(k,G);}return G;};window.wpbGeo=wpbGeo;
 const m0=WPN.model;WPN.model=(id,near=1,own=0,side=0)=>{const c0=WPL.cur,L=lookNow(id);WPL.cur=L?{id,L,near:near?1:0,side}:null;try{const g=m0(id,near,own,side);g.userData.lk=L?L.id:'base';return g;}finally{WPL.cur=c0;}};}
/* f run as if this weapon's look were being drawn: for what is made later (sheaths, chains, what flies) */
WPL.as=(id,f,L=lookNow(id))=>{const c0=WPL.cur;WPL.cur=L?{id,L,near:1,side:0}:null;try{return f();}finally{WPL.cur=c0;}};
WPL.tint=W=>{const L=lookNow(W.id);return L&&L.trail;};
/* ================= in the hand ================= the model is made again when the look changes */
{const t0=WPN.fpTick;WPL.fp=id=>{const V=WPN.VM,I=id&&V.it[id];if(I&&I.g.userData.lk!==(lookNow(id)||{id:'base'}).id){for(const g of[I.g,I.g2])if(g)g.removeFromParent();delete V.it[id];V.id=null;}};WPN.fpTick=(dt,id)=>{WPL.fp(id);return t0(dt,id);};}
{const h0=littleHeld;littleHeld=function(T,dt,st){const c0=WPL.ctx,L=T===TOON.av?null:st.toolLook||T.toolLook||c0;if(L){const c={};for(const k in L)if(TGL.T[k]&&WPN.W[k])c[k]=tkValid(k,L[k])?L[k]:'base';WPL.ctx=c;}
  try{h0(T,dt,st);const o=T.held&&T.held.o,id=o&&o.userData.wpn;if(!id||!TGL.T[id])return;const g=o.userData.g,w=(lookNow(id)||{id:'base'}).id;if(g.userData.near.userData.lk===w)return;const n=lhMake(id);o.clear();for(const k in o.userData)delete o.userData[k];Object.assign(o.userData,n.userData);for(const c of[...n.children])o.add(c);}finally{WPL.ctx=c0;}};}
/* a picture for the row and the bag */
WPL.pic=(id,look)=>{const c0=WPL.ctx;WPL.ctx={[id]:look};try{return lhMake(id);}finally{WPL.ctx=c0;}};
}
