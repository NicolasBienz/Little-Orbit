/* ---------- LED light: every lamp in any colour (13zx-led; the user's wish), strip lights: 13zx-led2 to -led4 ----------
   Customize on a lamp has a row "Bulb": Normal, or LED. With LED: colour (FSETS.LED), mode and brightness; the lamp's own row for its light is hidden then. Nothing changes on a lamp until the player presses LED: le is only kept when it's 'led'.

   ROWS (added by styRows to every lamp in LED.on, they never change the shape): le 'std' 'led' · lc colour · lx mode: s steady, b breathe, c colour change, k candle, m with the music · lb brightness: l n h.
     LED.on: id → 'bulb' (a lamp that gets the choice) or 'neon' (its light is LED or neon already: only mode and brightness, for its own colours), 'strip' (13zx-led2 to -led4: like neon, new things, so their colour also shows on brown walls). A new lamp: LED.on.set('id','bulb') in any file, that's all.
   HOW A LAMP GETS IT: LED.look puts an LED finish in every slot whose finishes shine (kind 'n', or the living light GLO of 13zx-glow), so bulb, shade (ZL.lit), flame and lava follow by themselves; LED.put replaces what shines without a slot (LED.sub: 'st_ikglow', the palette's 'zx_e').
     An LED finish: 'ldred', with a mode or brightness 'ldred~bn'; DFIN[..].ld = 1, .fx mode, .br how bright. LED.id(colour, mode, brightness) makes it when it's first asked for.
   MODES: LED.now(id) = {c colour, e what a glowing body sends (LED.body, LED.em: see at FSETS.LED), p a paler heart, k how bright}, worked out once a frame; LED.live(material, id, f) hands it to a material right before it's drawn (13e does the same for the light: styLampOf(rec).fx). Slow and soft on purpose: nothing flashes.
   THE ROOM: its soft glow takes the colour of the lamps that burn in it (LED.rooms → row 255 of RM, 00), so white walls really turn blue.
   Customize lights the lamp while its looks are open, by day too (13e2 lampTick). Two mirrors have a row of their own (rec.led). Test: tools/items/led.js */
var LED={on:new Map([['mlampf','bulb'],['mlampt','bulb'],['mlampa','bulb'],['clight','bulb'],['cspot','bulb'],['lantern','bulb'],['nlamp','bulb'],['mlantern','bulb'],['lulamp','bulb'],['mdlamp','bulb'],['gcandles','bulb'],['pagarland','bulb'],['ndesk','bulb'],['lamp','neon'],['xled','neon'],['xledarch','neon']]),
 T:{value:0},N:new Map(),t:-1,MODE:{s:'Steady',b:'Breathe',c:'Colour change',k:'Candle',m:'With the music'},BRI:{l:'Low',n:'Normal',h:'Bright'},BR:{l:.5,n:1,h:1.45}};
{const PI=Math.PI,TAU=PI*2,C3=c=>new THREE.Color(c),PALE=C3(0xfff4e4),_h=C3(0),lum=c=>.2126*c.r+.7152*c.g+.0722*c.b;
/* ================= colours ================= */
/* id, name, colour (its light, its picture), e: what a glowing body sends, as light. The picture's last step (ACES) turns strong red orange, strong green yellow and every bright colour pale; e is worked out backwards from the colour that's to be seen */
FSETS.LED=[['ldwrm','Warm white',0xffbe74,[2.3,.82,.22]],['ldneu','White',0xfff0dc,[1.9,1.6,1.12]],['ldcol','Cold white',0xd4e4ff,[.80,1.15,2.4]],['ldred','Red',0xff1408,[1.04,0,0]],['ldcor','Coral',0xff4a30,[1.16,.077,.062]],['ldora','Orange',0xff6a08,[1.21,.124,0]],['ldamb','Amber',0xff9c10,[1.40,.30,0]],['ldyel','Yellow',0xffd414,[1.7,1.0,0]],['ldlim','Lime',0x9cff14,[.24,.85,0]],['ldgrn','Green',0x18ff34,[0,.62,.07]],['ldmin','Mint',0x38ff9c,[0,.80,.34]],['ldtur','Turquoise',0x10f4d4,[0,.66,.58]],['ldcya','Cyan',0x12c8ff,[0,.46,1.1]],['ldsky','Sky blue',0x3a8cff,[0,.25,1.8]],['ldblu','Blue',0x1238ff,[0,.055,1.4]],['ldind','Indigo',0x4a1cff,[.01,.024,2.1]],['ldpur','Purple',0x8a1cff,[.10,.02,2.5]],['ldlav','Lavender',0xb080ff,[.34,.25,2.6]],['ldmag','Magenta',0xff18d0,[1.14,.008,.72]],['ldpin','Pink',0xff4c9e,[1.22,.074,.33]]].map(([id,n,c,e])=>finAdd(id,n,'n',c,{i:1,e,ld:1,fx:'s',br:1,base:id}));
/* its light: nearly the colour itself, and stronger where the eye sees little of a colour (blue, red, violet) */
const pale=(c,o=new THREE.Color())=>o.copy(c).lerp(PALE,.10),kLum=c=>Math.min(1.75,Math.max(1,Math.pow(.45/Math.max(.02,lum(c)),.32)));
const dress=id=>{const f=DFIN[id],c=C3(f.c),hs={};c.getHSL(hs);SHP.zl.LCM[id]=pale(c).getHex();SHP.zl.FLC[id]=[f.c,C3(f.c).lerp(PALE,.62).getHex()];return id;};
FSETS.LED.forEach(dress);
/* a colour with a mode and a brightness. c may be any finish that shines (the neon colours too) */
LED.id=(c,x='s',b='n')=>{if(x==='s'&&b==='n'&&DFIN[c].ld)return c;const id=c+'~'+x+b;if(!DFIN[id]){const f=DFIN[c];finAdd(id,f.name,'n',f.c,{...f,own:1,id,ld:1,fx:x,br:LED.BR[b],i:f.e?1:(f.i||2.2)*LED.BR[b],base:c});dress(id);}return id;};
/* ================= what it looks like now ================= */
/* how strongly the beat is felt, 0..1: the music you hear (jukebox, piano, a cassette); a slow swell without any */
LED.beat=()=>{let b=null,v=120;try{if(JB.play&&JB.play.t0!=null){v=JB_SONGS[JB.play.rec.song|0].bpm;b=(JB.play.A.currentTime-JB.play.t0)*v/60;}if(b==null&&MUS.on){let g=.03;for(const P of MUS.on){if(!(P.g>g))continue;const q=P.beat();if(q>=0){b=q;g=P.g;v=60/P.spb;}}}}catch(e){}
  if(b==null||!(b>=0))return[.5+.5*Math.sin(LED.T.value*1.15),0];/* a fast song counts every other beat: never more than three swells a second */while(v>165){v/=2;b/=2;}return[Math.pow(1-(b%1),1.7),Math.floor(b)];};
LED.now=id=>{if(LED.t!==LED.T.value){LED.t=LED.T.value;for(const q of LED.N.values())q.ok=0;}let q=LED.N.get(id);const f=DFIN[id];if(!q)LED.N.set(id,q={c:C3(f.c),p:C3(0),e:LED.body(id),c0:C3(f.c),hs:C3(f.c).getHSL({}),k:1,ok:0,v:1});if(q.ok)return q;q.ok=1;const t=LED.T.value,b=f.br||1;q.k=b;
  if(f.fx==='b')q.k=b*(.30+.70*Math.pow(.5-.5*Math.cos(t*TAU/5.6),1.25));
  else if(f.fx==='c'){const h=(q.hs.h+t/26)%1;q.c.setHSL(h,1,.5);/* equal steps of hue look like long green and short yellow: even it out a little */_h.setHSL((h+.02*Math.sin(h*TAU*3))%1,1,.5);q.c.lerp(_h,.5);}
  else if(f.fx==='k')q.k=b*(.80+.12*Math.sin(t*5.1)*Math.sin(t*3.3+1)+.08*Math.sin(t*9.7+2)*Math.sin(t*4.1));
  else if(f.fx==='m'){const[a,n]=LED.beat();q.k=b*(.46+.62*a);const h=(q.hs.h+(n%4)*.045-.06+1)%1;if(q.hs.s>.35)q.c.setHSL(h,q.hs.s,q.hs.l);}
  if(f.fx==='c'||f.fx==='m')f.e?LED.em(q.c,q.e):q.e.copy(q.c).multiplyScalar(f.i/b);q.p.copy(q.c).lerp(PALE,.55);return q;};
/* the same for any colour (while a mode changes it): between the two nearest of the full colours, towards white as far as it's pale */
const RIM=FSETS.LED.filter(i=>!/^ld(wrm|neu|col|cor|lav|pin)$/.test(i)).map(i=>[C3(DFIN[i].c).getHSL({}).h,DFIN[i].e]).sort((a,b)=>a[0]-b[0]),_hs={};
LED.em=(c,o)=>{c.getHSL(_hs);const h=_hs.h,n=RIM.length;let i=0;while(i<n&&RIM[i][0]<=h)i++;const a=RIM[(i+n-1)%n],b=RIM[i%n],d=(b[0]-a[0]+1)%1||1,t=((h-a[0]+1)%1)/d,w=Math.max(0,1-_hs.s*Math.min(1,2.2*(1-Math.abs(2*_hs.l-1))));const E=j=>(a[1][j]+(b[1][j]-a[1][j])*t)*(1-w)+[1.9,1.6,1.12][j]*w;return o.setRGB(E(0),E(1),E(2),THREE.LinearSRGBColorSpace);};
/* what a glowing body in this finish sends, without its brightness */
LED.body=(id,o=new THREE.Color())=>{const f=DFIN[id];return f.e?o.setRGB(...f.e,THREE.LinearSRGBColorSpace):o.set(f.c).multiplyScalar(f.i/(f.br||1));};
LED.live=(m,id,f)=>{const q=DFIN[id];if(!q||!q.fx||q.fx==='s')return m;const b=Object.prototype.hasOwnProperty.call(m,'onBeforeRender')?m.onBeforeRender:null;m.onBeforeRender=function(...a){if(b)b.apply(this,a);f(LED.now(id));};return m;};
/* the light of the pool (13e litLamps): its colour now; gives back how bright */
LED.light=(id,c)=>{const q=LED.now(id);pale(q.c,c);return q.k/(DFIN[id].br||1);};
LED.tick=dt=>{LED.T.value=(LED.T.value+dt)%3600;if(LED.fxOn&&(LED.fxT=(LED.fxT||0)+dt)>.09){LED.fxT=0;LED.rooms(1);}};
{const l0=lightTick;lightTick=function(dt){safe(LED.tick,dt);return l0(dt);};}
/* ================= materials ================= */
/* off: the milky cover of an LED, a breath of its colour in it */const offs=new Map(),offM=c=>{let m=offs.get(c);if(!m){m=new THREE.MeshStandardMaterial({color:C3(c).lerp(C3(0xffffff),.86).multiplyScalar(.80),roughness:.42});m.name='led_off';m.userData.noInk=1;offs.set(c,m);}return m;};
{const f0=finMat;finMat=function(id){const had=DFM.has(id),m=f0(id);if(!had&&DFIN[id]&&DFIN[id].ld&&m.emissive){lampOffM.set(m,offM(DFIN[DFIN[id].base].c));LED.body(id,m.emissive);m.emissiveIntensity=DFIN[id].br;LED.live(m,id,q=>{m.emissive.copy(q.e);m.emissiveIntensity=q.k;});}return m;};}
/* the living light of candles and lanterns (13zx-glow) in an LED's colour */
const HOT=LED.HOT=C3(0).setRGB(1.25,1.1,.85,THREE.LinearSRGBColorSpace);
LED.glo=id=>{const g='gl_'+id;if(!DFIN[g]){const f=DFIN[id];MGK.glo(g,f.name,f.c,{gl:f.br,live:(m,u)=>{const set=(e,k)=>{u.uC1.value.copy(e);u.uC2.value.copy(e).lerp(HOT,.13);u.uC3.value.copy(e).multiplyScalar(.6);u.uGl.value=k;};set(LED.body(id),f.br||1);LED.live(m,id,q=>set(q.e,q.k));}});}return g;};
/* what shines without a slot of its own. pal: the palette's bright colours keep what's bright and what's dim, all in one colour */
const PM_=new Map();
LED.sub=(m,id)=>{const n=m.name||'';if(/^st_ik(glow|dial)$/.test(n)){if(n==='st_ikglow')return finMat(id);const k='d'+id;let q=PM_.get(k);if(!q){q=m.clone();q.name='led_dial';q.userData.noInk=1;LED.body(id,q.emissive);const i=1.25;q.emissiveIntensity=i*DFIN[id].br;LED.live(q,id,e=>{q.emissive.copy(e.e);q.emissiveIntensity=i*e.k;});lampOffM.set(q,lampOff(m));PM_.set(k,q);}return q;}
  if(n==='zx_e'){const k='p'+id;let q=PM_.get(k);if(!q){q=m.clone();q.name='led_pal';q.userData.noInk=1;q.color.set(0);LED.body(id,q.emissive);const i=1.1;q.emissiveIntensity=i*DFIN[id].br;q.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','{vec3 e=texture2D(emissiveMap,vEmissiveMapUv).rgb;totalEmissiveRadiance*=.25+.75*max(e.r,max(e.g,e.b));}');};q.customProgramCacheKey=()=>'ledPal';LED.live(q,id,e=>{q.emissive.copy(e.e);q.emissiveIntensity=i*e.k;});lampOffM.set(q,offM(DFIN[DFIN[id].base].c));PM_.set(k,q);}return q;}return null;};
/* ================= the rows ================= */
const lit=(def,st)=>!!(st.lamp??def.sty.lamp),shines=r=>{const f=!r[4]&&DFIN[r[2][0]];return f?f.k==='n'&&!/^l[ec]$/.test(r[0])?1:FSETS.GLO.includes(r[2][0])?2:0:0;};
{const r0=styRows;styRows=function(def,st){const R=r0(def,st);if(R.led||!LED.on.has(def.id))return R;R.led=1;if(!lit(def,st))return R;const bulb=LED.on.get(def.id)==='bulb';const X=[['lx',bulb?'LED mode':'Mode',Object.keys(LED.MODE),'s',LED.MODE,1],['lb','Brightness',Object.keys(LED.BRI),'n',LED.BRI,1]];if(bulb)/* first of all rows, so that it's seen without scrolling */R.unshift(['le','Bulb',['std','led'],'std',{std:'Normal',led:'LED'},1],['lc','LED colour',FSETS.LED,'ldneu'],...X);else{let i=0;R.forEach((r,j)=>{if(shines(r))i=j+1;});R.splice(i||R.length,0,...X);}return R;};}
/* which rows have nothing to choose just now */
{const h0=styHid;styHid=function(def,L,k){if(LED.on.get(def.id)==='bulb'){const R=styRows(def,def.sty.by[L.s]);if(R.led&&R.some(r=>r[0]==='le')){if(k==='lc'||k==='lx'||k==='lb')return L.le!=='led';if(L.le==='led'){const r=R.find(r=>r[0]===k);if(r&&shines(r))return true;}}}return h0(def,L,k);};}
/* the look as it's drawn */
LED.look=(def,L)=>{const w=LED.on.get(def.id);if(!w)return L;if(w==='bulb'){if(L.le!=='led')return L;const id=LED.id(L.lc||'ldneu',L.lx,L.lb),N={...L,led:id};for(const r of styRows(def,def.sty.by[L.s])){const q=shines(r);if(q)N[r[0]]=q===2?LED.glo(id):id;}return N;}
  if((L.lx||'s')==='s'&&(L.lb||'n')==='n')return L;const N={...L};for(const r of styRows(def,def.sty.by[L.s]))if(shines(r))N[r[0]]=LED.id(L[r[0]],L.lx,L.lb);N.led=N.n||N.m;return N;};
/* the finished model: what shines without a slot. near: its meshes (12w8b), the far versions take their material from there */
LED.put=(def,L,G,near)=>{if(LED.on.get(def.id)==='bulb')for(const n of near){if(n.p||!n.o.material)continue;const m=LED.sub(n.o.material,L.led);if(m){n.o.material=m;/* the palette's far shape has its colours painted in: such a thing keeps its full shape from afar (12w8b2, ok) */if(m.name!=='led_pal')n.m=m;}}const f=LED.PUT[def.id];if(f)f(def,L,G,near);};
LED.PUT={};
/* Mecharis' bent street lamp is one piece with its bulb painted on: an LED sits round it */{const L0=LIT_LAMP.mdlamp;zxStyled('mdlamp',{ink:0,lamp:L0,styles:[{id:'was',name:'As it was',ink:0,...zxOld(zxMake('mdlamp'))}]});let ge=null;LED.PUT.mdlamp=(def,L,G)=>{ge=ge||new THREE.SphereGeometry(1,20,14);const m=new THREE.Mesh(ge,finMat(L.led));m.scale.set(.178,.209,.178);m.position.set(.80,2.623,0);m.userData.ink=0;m.raycast=()=>{};G.children[0].add(m);};}
/* ================= the light it gives ================= */
/* how coloured (0 = one of the whites): coloured light shows on brown wood and red bricks too (rmTone, 00) */const ck=LED.ck=id=>{const f=DFIN[id];return f.fx==='c'||!/^ld(wrm|neu|col)$/.test(f.base)?1:0;};
const LL=new Map(),neonC=(d,L)=>L.n||L.m;
{const s0=styLampOf;styLampOf=function(rec){const l=s0(rec),w=l&&LED.on.get(rec.type);if(!w)return l;const d=ITEM_BY[rec.type];if(!d.sty)return l;const k=rec.lk;if(w==='bulb'&&(!k||k.le!=='led')||w==='neon'&&(!k||(k.lx||'s')==='s'&&(k.lb||'n')==='n'))return l;const L=styLook(d,rec),c=w==='bulb'?L.lc:neonC(d,L);if(!c)return l;const id=LED.id(c,L.lx,L.lb),key=id+'|'+l.join();let q=LL.get(key);
  if(!q){const f=DFIN[id],col=C3(f.c);if(LL.size>400)LL.clear();q=[w==='neon'?l[0]:pale(col).getHex(),(w==='bulb'?l[1]*kLum(col):l[1])*f.br,l[2]*(f.br>1?1.12:f.br<1?.88:1),l[3],0,l[5]||0];q.led=id;q.ck=w==='neon'?0:ck(id);if(f.fx!=='s')q.fx=id;LL.set(key,q);}return q;};}
/* the soft glow in every room: the mean colour of what burns in it, its neighbours' through the openings */
const now=new Float32Array(1280),own=new Float32Array(1280),WARM=[1,.78,.52],_c=C3(0);
LED.rooms=(fx=0)=>{if(!RM.b[0])return;let any=0,live=0;own.fill(0);for(const q of ROOM.lamps.values()){if(q.k<.5||!q.gid||q.gid>255)continue;const i=q.gid*5,L=q.L,w=L[1]*(q.sz||1);let r=WARM[0],g=WARM[1],b=WARM[2],k=w;if(L.led){any=1;_c.set(L[0]);if(L.fx){live=1;k*=Math.min(1,LED.light(L.fx,_c));}const m=1/Math.max(.05,_c.r,_c.g,_c.b);r=_c.r*m;g=_c.g*m;b=_c.b*m;}own[i]+=r*k;own[i+1]+=g*k;own[i+2]+=b*k;own[i+3]+=w;own[i+4]+=(L.ck||0)*w;}
  LED.fxOn=live;if(!any&&!LED.any)return;LED.any=any;now.set(own);for(const[k,v]of ROOM.conn){const a=Math.floor(k/1000),b=k%1000;if(!a||!b||a>255||b>255)continue;for(let j=0;j<5;j++){now[a*5+j]+=own[b*5+j]*v*.3;now[b*5+j]+=own[a*5+j]*v*.3;}}
  let ch=0;const put=(t,v)=>{v=Math.round(255*v);if(RM.px[t]!==v){RM.px[t]=v;ch=1;}};for(let r=1;r<256;r++){const w=now[r*5+3],t=(255*256+r)*4;for(let j=0;j<3;j++)put(t+1+j,w>0?Math.min(1,now[r*5+j]/w):WARM[j]);put(t-1024+1,w>0?now[r*5+4]/w:0);}if(ch)RM.tex.needsUpdate=true;};
/* ================= two mirrors that shine: a row of their own ================= */
finAdd('ldmir','Soft white','n',0xf4f1ff,{i:1.5});finAdd('ldbul','Warm bulbs','n',0xffcf94,{i:1.2});
for(const[id,d,re]of[['mirled','ldmir',/^mir_halo$/],['mirvan','ldbul',/^mir_bulb$/]]){const it=ITEM_BY[id];if(!it||!it.fpop)continue;it.fpop=[...it.fpop,['led','Light',[d,...FSETS.LED],d]];const m0=it.make;it.make=function(rec,...a){const G=m0.call(this,rec,...a),c=rec&&rec.led;if(c&&c!==d&&DFIN[c])G.traverse(o=>{if(o.isMesh&&o.material&&re.test(o.material.name||''))o.material=finMat(c);});return G;};}
{const s0=styLampOf;styLampOf=function(rec){const l=s0(rec),c=l&&rec.led;if(!c||!DFIN[c]||!DFIN[c].ld||rec.type!=='mirled'&&rec.type!=='mirvan')return l;const key=c+'|'+l.join();let q=LL.get(key);if(!q){const col=C3(DFIN[c].c);q=[pale(col).getHex(),l[1]*kLum(col),l[2],l[3],0,l[5]||0];q.led=c;q.ck=ck(c);LL.set(key,q);}return q;};}
}
