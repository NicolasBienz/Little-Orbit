/* ---------- LED light: every lamp in any colour (13zx-led; the user's wish), strip lights: 13zx-led2 to -led4 ----------
   Customize on a lamp has a row "Bulb": Usual, or LED. With LED: colour (FSETS.LED), mode and brightness; the lamp's own row for its light is hidden then. Nothing changes on a lamp until the player presses LED: le is only kept when it's 'led'.

   ROWS (added by styRows to every lamp in LED.on, they never change the shape): le 'std' 'led' · lc colour · lx mode: s steady, b breathe, c colour change, k candle, m with the music · lb brightness: l n h.
     LED.on: id → 'bulb' (a lamp that gets the choice) or 'neon' (its light is LED or neon already: only mode and brightness, for its own colours), 'strip' (13zx-led2 to -led4: like neon, new things, so their colour also shows on brown walls). A new lamp: LED.on.set('id','bulb') in any file, that's all.
   HOW A LAMP GETS IT: LED.look puts an LED finish in every slot whose finishes shine (kind 'n', or the living light GLO of 13zx-glow), so bulb, shade (ZL.lit), flame and lava follow by themselves; LED.put replaces what shines without a slot (LED.sub: 'st_ikglow', the palette's 'zx_e').
     An LED finish: 'ldred', with a mode or brightness 'ldred~bn'; DFIN[..].ld = 1, .fx mode, .br how bright. LED.id(colour, mode, brightness) makes it when it's first asked for.
   MODES: LED.now(id) = {c colour, p the paler heart of it, k how bright}, worked out once a frame; LED.live(material, id, f) hands it to a material right before it's drawn (13e does the same for the light: styLampOf(rec).fx). Slow and soft on purpose: nothing flashes.
   THE ROOM: its soft glow takes the colour of the lamps that burn in it (LED.rooms → row 255 of RM, 00), so white walls really turn blue.
   Customize lights the lamp while its looks are open, by day too (13e2 lampTick). Two mirrors have a row of their own (rec.led). Test: tools/items/led.js */
var LED={on:new Map([['mlampf','bulb'],['mlampt','bulb'],['mlampa','bulb'],['clight','bulb'],['cspot','bulb'],['lantern','bulb'],['nlamp','bulb'],['mlantern','bulb'],['lulamp','bulb'],['mdlamp','bulb'],['gcandles','bulb'],['pagarland','bulb'],['ndesk','bulb'],['lamp','neon'],['xled','neon'],['xledarch','neon']]),
 T:{value:0},N:new Map(),t:-1,MODE:{s:'Steady',b:'Breathe',c:'Colour change',k:'Candle',m:'With the music'},BRI:{l:'Low',n:'Normal',h:'Bright'},BR:{l:.5,n:1,h:1.45}};
{const PI=Math.PI,TAU=PI*2,C3=c=>new THREE.Color(c),PALE=C3(0xfff4e4),_h=C3(0);
/* ================= colours ================= */
FSETS.LED=[['ldwrm','Warm white',0xffbe74],['ldneu','White',0xfff0dc],['ldcol','Cold white',0xd4e4ff],['ldred','Red',0xff1408],['ldcor','Coral',0xff4a30],['ldora','Orange',0xff6a08],['ldamb','Amber',0xff9c10],['ldyel','Yellow',0xffd414],['ldlim','Lime',0x9cff14],['ldgrn','Green',0x18ff34],['ldmin','Mint',0x38ff9c],['ldtur','Turquoise',0x10f4d4],['ldcya','Cyan',0x12c8ff],['ldsky','Sky blue',0x3a8cff],['ldblu','Blue',0x1238ff],['ldind','Indigo',0x4a1cff],['ldpur','Purple',0x8a1cff],['ldlav','Lavender',0xb080ff],['ldmag','Magenta',0xff18d0],['ldpin','Pink',0xff4c9e]].map(([id,n,c])=>finAdd(id,n,'n',c,{i:2.1,ld:1,fx:'s',br:1,base:id}));
/* its light: nearly the colour itself, and stronger where the eye sees little of a colour (blue, red, violet) */
const lum=c=>.2126*c.r+.7152*c.g+.0722*c.b,pale=(c,o=new THREE.Color())=>o.copy(c).lerp(PALE,.10),kLum=c=>Math.min(1.75,Math.max(1,Math.pow(.45/Math.max(.02,lum(c)),.32)));
const dress=id=>{const f=DFIN[id],c=C3(f.c),hs={};c.getHSL(hs);SHP.zl.LCM[id]=pale(c).getHex();SHP.zl.FLC[id]=[f.c,C3(f.c).lerp(PALE,.62).getHex()];return id;};
FSETS.LED.forEach(dress);
/* a colour with a mode and a brightness. c may be any finish that shines (the neon colours too) */
LED.id=(c,x='s',b='n')=>{if(x==='s'&&b==='n'&&DFIN[c].ld)return c;const id=c+'~'+x+b;if(!DFIN[id]){const f=DFIN[c];finAdd(id,f.name,'n',f.c,{...f,own:1,id,ld:1,fx:x,br:LED.BR[b],i:(f.i||2.2)*LED.BR[b],base:c});dress(id);}return id;};
/* ================= what it looks like now ================= */
/* how strongly the beat is felt, 0..1: the music you hear (jukebox, piano, a cassette); a slow swell without any */
LED.beat=()=>{let b=null;try{if(JB.play&&JB.play.t0!=null)b=(JB.play.A.currentTime-JB.play.t0)*JB_SONGS[JB.play.rec.song|0].bpm/60;if(b==null&&MUS.on){let g=.03;for(const P of MUS.on){if(!(P.g>g))continue;const q=P.beat();if(q>=0){b=q;g=P.g;}}}}catch(e){}
  if(b==null||!(b>=0))return[.5+.5*Math.sin(LED.T.value*1.15),0];return[Math.pow(1-(b%1),1.7),Math.floor(b)];};
LED.now=id=>{if(LED.t!==LED.T.value){LED.t=LED.T.value;for(const q of LED.N.values())q.ok=0;}let q=LED.N.get(id);const f=DFIN[id];if(!q)LED.N.set(id,q={c:C3(f.c),p:C3(0),c0:C3(f.c),hs:C3(f.c).getHSL({}),k:1,ok:0,v:1});if(q.ok)return q;q.ok=1;const t=LED.T.value,b=f.br||1;q.k=b;
  if(f.fx==='b')q.k=b*(.30+.70*Math.pow(.5-.5*Math.cos(t*TAU/5.6),1.25));
  else if(f.fx==='c'){const h=(q.hs.h+t/26)%1;q.c.setHSL(h,1,.5);/* equal steps of hue look like long green and short yellow: even it out a little */_h.setHSL((h+.02*Math.sin(h*TAU*3))%1,1,.5);q.c.lerp(_h,.5);}
  else if(f.fx==='k')q.k=b*(.80+.12*Math.sin(t*5.1)*Math.sin(t*3.3+1)+.08*Math.sin(t*9.7+2)*Math.sin(t*4.1));
  else if(f.fx==='m'){const[a,n]=LED.beat();q.k=b*(.46+.62*a);const h=(q.hs.h+(n%4)*.045-.06+1)%1;if(q.hs.s>.35)q.c.setHSL(h,q.hs.s,q.hs.l);}
  q.p.copy(q.c).lerp(PALE,.55);return q;};
LED.live=(m,id,f)=>{const q=DFIN[id];if(!q||!q.fx||q.fx==='s')return m;const b=Object.prototype.hasOwnProperty.call(m,'onBeforeRender')?m.onBeforeRender:null;m.onBeforeRender=function(...a){if(b)b.apply(this,a);f(LED.now(id));};return m;};
/* the light of the pool (13e litLamps): its colour now; gives back how bright */
LED.light=(id,c)=>{const q=LED.now(id);pale(q.c,c);return q.k/(DFIN[id].br||1);};
LED.tick=dt=>{LED.T.value=(LED.T.value+dt)%3600;if(LED.fxOn&&(LED.fxT=(LED.fxT||0)+dt)>.09){LED.fxT=0;LED.rooms(1);}};
{const l0=lightTick;lightTick=function(dt){safe(LED.tick,dt);return l0(dt);};}
/* ================= materials ================= */
/* off: the milky cover of an LED, a breath of its colour in it */const offs=new Map(),offM=c=>{let m=offs.get(c);if(!m){m=new THREE.MeshStandardMaterial({color:C3(c).lerp(C3(0xffffff),.86).multiplyScalar(.80),roughness:.42});m.name='led_off';m.userData.noInk=1;offs.set(c,m);}return m;};
{const f0=finMat;finMat=function(id){const had=DFM.has(id),m=f0(id);if(!had&&DFIN[id]&&DFIN[id].ld&&m.emissive){lampOffM.set(m,offM(DFIN[DFIN[id].base].c));const i=DFIN[id].i/(DFIN[id].br||1);LED.live(m,id,q=>{m.emissive.copy(q.c);m.emissiveIntensity=i*q.k;});}return m;};}
/* the living light of candles and lanterns (13zx-glow) in an LED's colour */
LED.glo=id=>{const g='gl_'+id;if(!DFIN[g]){const f=DFIN[id],c=C3(f.c),c3=C3(f.c).offsetHSL(.07,0,-.12);MGK.glo(g,f.name,f.c,{c2:C3(f.c).lerp(PALE,.72).getHex(),c3:c3.getHex(),gl:1.15*f.br,live:(m,u)=>LED.live(m,id,q=>{u.uC1.value.copy(q.c);u.uC2.value.copy(q.p).lerp(PALE,.35);u.uGl.value=1.15*q.k;})});}return g;};
/* what shines without a slot of its own. pal: the palette's bright colours keep what's bright and what's dim, all in one colour */
const PM_=new Map();
LED.sub=(m,id)=>{const n=m.name||'';if(/^st_ik(glow|dial)$/.test(n)){if(n==='st_ikglow')return finMat(id);const k='d'+id;let q=PM_.get(k);if(!q){q=m.clone();q.name='led_dial';q.userData.noInk=1;q.emissive.set(DFIN[id].c);const i=m.emissiveIntensity;q.emissiveIntensity=i*DFIN[id].br;LED.live(q,id,e=>{q.emissive.copy(e.c);q.emissiveIntensity=i*e.k;});lampOffM.set(q,lampOff(m));PM_.set(k,q);}return q;}
  if(n==='zx_e'){const k='p'+id;let q=PM_.get(k);if(!q){q=m.clone();q.name='led_pal';q.userData.noInk=1;q.color.set(0);q.emissive.set(DFIN[id].c);const i=2;q.emissiveIntensity=i*DFIN[id].br;q.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','{vec3 e=texture2D(emissiveMap,vEmissiveMapUv).rgb;totalEmissiveRadiance*=.25+.75*max(e.r,max(e.g,e.b));}');};q.customProgramCacheKey=()=>'ledPal';LED.live(q,id,e=>{q.emissive.copy(e.c);q.emissiveIntensity=i*e.k;});lampOffM.set(q,offM(DFIN[DFIN[id].base].c));PM_.set(k,q);}return q;}return null;};
/* ================= the rows ================= */
const lit=(def,st)=>!!(st.lamp??def.sty.lamp),shines=r=>{const f=!r[4]&&DFIN[r[2][0]];return f?f.k==='n'&&!/^l[ec]$/.test(r[0])?1:FSETS.GLO.includes(r[2][0])?2:0:0;};
{const r0=styRows;styRows=function(def,st){const R=r0(def,st);if(R.led||!LED.on.has(def.id))return R;R.led=1;if(!lit(def,st))return R;const bulb=LED.on.get(def.id)==='bulb';if(bulb)R.push(['le','Bulb',['std','led'],'std',{std:'Usual',led:'LED'},1],['lc','LED colour',FSETS.LED,'ldneu']);R.push(['lx',bulb?'LED mode':'Mode',Object.keys(LED.MODE),'s',LED.MODE,1],['lb','Brightness',Object.keys(LED.BRI),'n',LED.BRI,1]);return R;};}
/* which rows have nothing to choose just now */
{const h0=styHid;styHid=function(def,L,k){if(LED.on.get(def.id)==='bulb'){const R=styRows(def,def.sty.by[L.s]);if(R.led&&R.some(r=>r[0]==='le')){if(k==='lc'||k==='lx'||k==='lb')return L.le!=='led';if(L.le==='led'){const r=R.find(r=>r[0]===k);if(r&&shines(r))return true;}}}return h0(def,L,k);};}
/* the look as it's drawn */
LED.look=(def,L)=>{const w=LED.on.get(def.id);if(!w)return L;if(w==='bulb'){if(L.le!=='led')return L;const id=LED.id(L.lc||'ldneu',L.lx,L.lb),N={...L,led:id};for(const r of styRows(def,def.sty.by[L.s])){const q=shines(r);if(q)N[r[0]]=q===2?LED.glo(id):id;}return N;}
  if((L.lx||'s')==='s'&&(L.lb||'n')==='n')return L;const N={...L};for(const r of styRows(def,def.sty.by[L.s]))if(shines(r))N[r[0]]=LED.id(L[r[0]],L.lx,L.lb);N.led=N.n||N.m;return N;};
/* the finished model: what shines without a slot. near: its meshes (12w8b), the far versions take their material from there */
LED.put=(def,L,G,near)=>{if(LED.on.get(def.id)==='bulb')for(const n of near){if(n.p||!n.o.material)continue;const m=LED.sub(n.o.material,L.led);if(m)n.o.material=n.m=m;}const f=LED.PUT[def.id];if(f)f(def,L,G,near);};
LED.PUT={};
/* ================= the light it gives ================= */
/* how coloured (0 = one of the whites): coloured light shows on brown wood and red bricks too (rmTone, 00) */const ck=LED.ck=id=>{const f=DFIN[id];return f.fx==='c'||!/^ld(wrm|neu|col)$/.test(f.base)?1:0;};
const LL=new Map(),neonC=(d,L)=>L.n||L.m;
{const s0=styLampOf;styLampOf=function(rec){const l=s0(rec),w=l&&LED.on.get(rec.type);if(!w)return l;const d=ITEM_BY[rec.type];if(!d.sty)return l;const k=rec.lk;if(w==='bulb'&&(!k||k.le!=='led'))return l;const L=styLook(d,rec),c=w==='bulb'?L.lc:neonC(d,L);if(!c)return l;const id=LED.id(c,L.lx,L.lb),key=id+'|'+l.join();let q=LL.get(key);
  if(!q){const f=DFIN[id],col=C3(f.c);if(LL.size>400)LL.clear();q=[pale(col).getHex(),(w==='bulb'?l[1]*kLum(col):l[1])*f.br,l[2]*(f.br>1?1.12:f.br<1?.88:1),l[3],0,l[5]||0];q.led=id;q.ck=w==='neon'?0:ck(id);if(f.fx!=='s')q.fx=id;LL.set(key,q);}return q;};}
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
