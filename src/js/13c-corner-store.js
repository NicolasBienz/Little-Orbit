/* ===================== the Intergalactic Corner Store: a cyberpunk desert planet =====================
   A sand planet (about 20% water) with a neon downtown: a plaza ringed by towers wearing giant animated screens (Times
   Square style), more towers dotted over the dunes, cacti, and empty lots of different sizes for sale, where players
   open their own stores. Open to fly to from the start (rocket level 1, like any trip).
   Lots: each has a hologram FOR SALE sign out front; walk up and press E to buy. One lot per player, and you can only
   build on the lot you own: anything else you try to change here is put back (storeCheck, from commit).
   Its items are the city's own (city:1): never in the build menus, never sold or moved */
var SKEY='neon-orbit-store-v1',STORE_POS=new V3(210,-70,150);
var CITY={ads:[],t:0,on:false};
/* ---- the city's look ---- */
const cityCv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;};
const cityTex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
/* tower facades: dark glass with rows of lit windows, one colour scheme per variant. The same picture is its glow */
const TOWER_COL=[['#19f0ff','#0b1d2e'],['#ff3fb8','#25102a'],['#ffc84a','#2a1d0c'],['#9a6bff','#170f2e']];
const TOWER_TEX=TOWER_COL.map(([lit,bg],v)=>{const c=cityCv(128,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);let s=v*97+11;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  for(let r=0;r<4;r++)for(let k=0;k<4;k++){const on=rnd()<.62;x.fillStyle=on?lit:'#05070c';x.globalAlpha=on?.55+.45*rnd():1;x.fillRect(k*32+5,r*32+7,22,16);}
  x.globalAlpha=1;x.fillStyle='rgba(255,255,255,.06)';for(let k=0;k<4;k++)x.fillRect(k*32,0,2,h);});
  const t=cityTex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;});
const TOWER_M=TOWER_TEX.map(t=>new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.85,roughness:.35,metalness:.4}));
const NEON_M=TOWER_COL.map(([c])=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.2),toneMapped:false}));
const ROOF_M=std(0x161925,.6,.5),FRAME_M=std(0x0d0f16,.5,.6),POLE_M=std(0x2a2f3c,.4,.7),CITY_INK=new THREE.MeshBasicMaterial({color:0x07060a,side:THREE.BackSide});
/* a box whose window texture keeps its real size (about 2 m a window) on every face */
function towerBox(g,w,h,d,m,x,y,z){const geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv,n=geo.attributes.normal;
  for(let i=0;i<uv.count;i++){const ax=Math.abs(n.getX(i))>.5?d:w,ay=Math.abs(n.getY(i))>.5?d:h;uv.setXY(i,uv.getX(i)*ax/2.2,uv.getY(i)*ay/2.6);}
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);
  /* its cartoon ink line: a slightly bigger box, back faces only */
  const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(w+.12,h+.12,d+.12);k.position.set(x,y,z);g.add(k);return o;}
/* ---- the giant screens: animated adverts, each a small canvas redrawn a dozen times a second ---- */
const AD_W=320,AD_H=180;
const ADS=[
  (x,t)=>{/* the store itself */const g=x.createLinearGradient(0,0,0,AD_H);g.addColorStop(0,'#2a0a4a');g.addColorStop(1,'#ff3f8a');x.fillStyle=g;x.fillRect(0,0,AD_W,AD_H);
    for(let i=0;i<14;i++){const a=i/14*6.283+t*.6;x.strokeStyle=i%2?'#ffd84a':'#19f0ff';x.lineWidth=6;x.beginPath();x.moveTo(160,90);x.lineTo(160+Math.cos(a)*260,90+Math.sin(a)*260);x.stroke();}
    x.fillStyle='#120a1e';x.fillRect(20,52,280,78);x.fillStyle='#ffd84a';x.font='900 30px system-ui';x.textAlign='center';x.fillText('INTERGALACTIC',160,86);
    x.fillStyle='#19f0ff';x.font='900 26px system-ui';x.fillText('CORNER STORE',160,118);x.globalAlpha=Math.sin(t*6)>0?1:.25;x.fillStyle='#fff';x.font='800 18px system-ui';x.fillText('OPEN 24/7 · ALL GALAXIES',160,160);x.globalAlpha=1;},
  (x,t)=>{/* space cola */x.fillStyle='#d8141e';x.fillRect(0,0,AD_W,AD_H);for(let i=0;i<9;i++){const b=(t*40+i*37)%200;x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(40+i*30,AD_H-b,4+i%3*2,0,7);x.fill();}
    const by=Math.sin(t*3)*8;x.save();x.translate(250,92+by);x.rotate(Math.sin(t*2)*.12);x.fillStyle='#3a1608';x.beginPath();x.roundRect(-22,-60,44,120,16);x.fill();x.fillStyle='#fff';x.fillRect(-22,-12,44,22);x.fillStyle='#d8141e';x.font='900 12px system-ui';x.textAlign='center';x.fillText('COLA',0,4);x.fillStyle='#c8c8c8';x.fillRect(-10,-74,20,16);x.restore();
    x.fillStyle='#fff';x.font='italic 900 40px Georgia,serif';x.textAlign='left';x.fillText('Space',20,70);x.fillText('Cola!',40,115);x.font='700 15px system-ui';x.fillText('Tastes like a supernova',20,150);},
  (x,t)=>{/* neon noodles */x.fillStyle='#0c1a14';x.fillRect(0,0,AD_W,AD_H);x.strokeStyle='#3cff9a';x.lineWidth=4;x.strokeRect(8,8,AD_W-16,AD_H-16);
    for(let i=0;i<3;i++){x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;x.beginPath();const sx=200+i*22;x.moveTo(sx,70);for(let k=0;k<6;k++)x.quadraticCurveTo(sx+10*Math.sin(t*3+k+i),62-k*8,sx,56-k*8);x.stroke();}
    x.fillStyle='#ff9a2e';x.beginPath();x.ellipse(222,110,64,32,0,0,Math.PI);x.fill();x.fillStyle='#ffe08a';x.fillRect(158,100,128,10);x.save();x.translate(250,70);x.rotate(-.6+Math.sin(t*4)*.08);x.fillStyle='#c88a4a';x.fillRect(-2,-60,5,110);x.fillRect(8,-60,5,110);x.restore();
    x.fillStyle='#3cff9a';x.font='900 34px system-ui';x.textAlign='left';x.fillText('NEON',24,72);x.fillStyle='#ff5fd2';x.fillText('NOODLES',24,112);x.fillStyle='#fff';x.font='700 15px system-ui';x.fillText('slurp at light speed',24,146);},
  (x,t)=>{/* buy a lot */x.fillStyle=Math.sin(t*5)>0?'#ffd84a':'#ff7a1a';x.fillRect(0,0,AD_W,AD_H);x.fillStyle='#120a1e';x.font='900 38px system-ui';x.textAlign='center';x.fillText('BUY A LOT',160,62);x.fillText('TODAY!',160,104);
    const ax=40+Math.sin(t*6)*10;x.beginPath();x.moveTo(ax,140);x.lineTo(ax+40,124);x.lineTo(ax+40,156);x.fill();x.font='800 18px system-ui';x.fillText('open your own store · press E at a sign',178,146);},
  (x,t)=>{/* Zorp's parts: an alien that winks */x.fillStyle='#16224a';x.fillRect(0,0,AD_W,AD_H);x.fillStyle='#7cf06a';x.beginPath();x.ellipse(80,96,52,60,0,0,7);x.fill();
    const blink=(t%3)<.18;x.fillStyle='#fff';x.beginPath();x.ellipse(62,86,15,blink?2:18,0,0,7);x.fill();x.beginPath();x.ellipse(100,86,15,18,0,0,7);x.fill();x.fillStyle='#000';if(!blink){x.beginPath();x.arc(64+Math.sin(t)*4,90,7,0,7);x.fill();}x.beginPath();x.arc(102+Math.sin(t)*4,90,7,0,7);x.fill();
    x.strokeStyle='#000';x.lineWidth=4;x.beginPath();x.arc(82,118,18,.2,2.9);x.stroke();x.strokeStyle='#7cf06a';x.lineWidth=5;x.beginPath();x.moveTo(70,40);x.lineTo(60,14+Math.sin(t*4)*4);x.stroke();
    x.fillStyle='#ffd84a';x.font='900 30px system-ui';x.textAlign='left';x.fillText("ZORP'S",156,70);x.fillText('PARTS',156,104);x.fillStyle='#fff';x.font='700 14px system-ui';x.fillText('robots fixed · no questions',156,138);},
  (x,t)=>{/* news ticker */x.fillStyle='#05060c';x.fillRect(0,0,AD_W,AD_H);x.fillStyle='#19f0ff';x.font='900 26px system-ui';x.textAlign='left';x.fillText('ORBIT NEWS',16,40);
    for(let i=0;i<4;i++){const up=Math.sin(t*.7+i*2)>0;x.fillStyle=up?'#3cff9a':'#ff4f6a';x.font='800 18px ui-monospace,monospace';x.fillText(['BIRDSEED','SPACE COLA','ROCKETS','NOODLES'][i]+(up?' ▲ ':' ▼ ')+(3+Math.abs(Math.sin(t*.3+i))*9).toFixed(1)+'%',16,74+i*22);}
    x.fillStyle='#ffd84a';x.fillRect(0,AD_H-30,AD_W,30);x.fillStyle='#05060c';x.font='800 17px system-ui';const msg='  ★ NEW LOTS FOR SALE DOWNTOWN ★ VISIT THE CORNER STORE ★ PIP SAYS HI ★ SANDSTORM ZERO PERCENT ★';const w=x.measureText(msg).width;const o=(t*70)%w;x.fillText(msg,-o,AD_H-9);x.fillText(msg,w-o,AD_H-9);}];
function adMat(i){let a=CITY.ads[i%ADS.length];if(!a){const c=cityCv(AD_W,AD_H,()=>{}),tex=cityTex(c);a={c,x:c.getContext('2d'),tex,draw:ADS[i%ADS.length],m:new THREE.MeshBasicMaterial({map:tex,toneMapped:false})};a.draw(a.x,0);tex.needsUpdate=true;CITY.ads[i%ADS.length]=a;}return a.m;}
/* the screens play while you're on the planet (or looking at it close up) */
function cityTick(dt){if(theme!=='desert'||!CITY.ads.length)return;CITY.t+=dt;CITY.acc=(CITY.acc||0)+dt;if(CITY.acc<.08)return;CITY.acc=0;for(const a of CITY.ads){if(!a)continue;a.draw(a.x,CITY.t);a.tex.needsUpdate=true;}}
function cityScreen(g,w,h,ad,x,y,z,ry){const s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry;g.add(s);
  bx(s,w+.3,h+.3,.25,FRAME_M,0,0,-.13);const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(w+.42,h+.42,.37);k.position.z=-.13;s.add(k);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),adMat(ad));p.position.z=.005;s.add(p);return s;}
/* ---- the city's things ---- */
const CITY_ITEMS=[
  /* a tower: two or three stacked blocks of glowing windows, neon on its corners, an antenna; rec.h its height, rec.v its
     colours, rec.scr the screens on its faces [{side 0 front .. 3, y, w, h, ad}] */
  {id:'ctower',name:'Tower',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group(),v=(rec?.v||0)%4,H=rec?.h||10,W=3.4,m=TOWER_M[v],ne=NEON_M[v];
    const t1=H*.55,t2=H*.3,t3=H-t1-t2;towerBox(g,W,t1,W,m,0,t1/2,0);towerBox(g,W*.8,t2,W*.8,m,0,t1+t2/2,0);towerBox(g,W*.55,t3,W*.55,m,0,t1+t2+t3/2,0);
    for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])bx(g,.12,t1,.12,ne,a*(W/2+.02),t1/2,b*(W/2+.02));
    for(const[w,y]of[[W,t1],[W*.8,t1+t2],[W*.55,H]]){bx(g,w+.1,.12,w+.1,ne,0,y,0);bx(g,w,.06,w,ROOF_M,0,y+.06,0);}
    cy(g,.05,1.6,POLE_M,0,H+.8,0);sp(g,NEON_M[1],0,H+1.65,0,.14);
    for(const s of rec?.scr||[]){const a=[0,Math.PI/2,Math.PI,-Math.PI/2][s.side],r=(s.side%2?W:W)/2+.16+(s.y>t1?-(W-W*.8)/2:0);cityScreen(g,s.w,s.h,s.ad,Math.sin(a)*r,s.y,Math.cos(a)*r,a);}
    return g;}},
  /* a giant billboard on two legs */
  {id:'cboard',name:'Billboard',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group(),w=rec?.w||6,h=rec?.h||3.4,y=rec?.by||4;
    for(const x of[-w*.32,w*.32]){cy(g,.12,y,POLE_M,x,y/2,-.2);const k=new THREE.Mesh(CYL,CITY_INK);k.scale.set(.17,y,.17);k.position.set(x,y/2,-.2);g.add(k);}
    cityScreen(g,w,h,rec?.ad||0,0,y+h/2,0,0);return g;}},
  /* a hologram sign in front of an empty lot: its size and price, glowing */
  {id:'csale',name:'For sale sign',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group();cy(g,.06,1.3,POLE_M,0,.65,0);
    const c=cityCv(256,160,(x,w,h)=>{x.fillStyle='rgba(6,20,26,.92)';x.fillRect(0,0,w,h);x.strokeStyle='#3cff9a';x.lineWidth=6;x.strokeRect(5,5,w-10,h-10);
      x.fillStyle='#3cff9a';x.font='900 36px system-ui';x.textAlign='center';x.fillText('FOR SALE',w/2,50);x.fillStyle='#fff';x.font='800 26px system-ui';
      x.fillText(`${rec?.w||3} × ${rec?.hh||3} lot · ₵${fmt(rec?.price||0)}`,w/2,92);x.fillStyle='#ffd84a';x.font='700 20px system-ui';x.fillText('press E to buy',w/2,130);});
    /* readable from both sides (a double-sided plane would show it mirrored from behind) */const sm=new THREE.MeshBasicMaterial({map:cityTex(c),toneMapped:false,transparent:true,opacity:.95});
    for(const r of[0,Math.PI]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),sm);p.position.set(0,1.75,r?-.045:.005);p.rotation.y=r;g.add(p);}
    const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(1.66,1.06,.03);k.position.set(0,1.75,-.02);g.add(k);return g;}},
  /* a cartoon saguaro */
  {id:'cactus',name:'Cactus',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group(),s=rec?.s||1,m=std(0x3f9a4a,.7,0),h=1.8*s;
    const part=(r,len,x,y,z,rz)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,12),m);o.position.set(x,y,z);o.rotation.z=rz;g.add(o);const k=new THREE.Mesh(o.geometry,CITY_INK);k.position.copy(o.position);k.rotation.copy(o.rotation);k.scale.setScalar(1.08);g.add(k);};
    part(.22*s,h,0,h/2+.1,0,0);part(.14*s,.5*s,.34*s,h*.55,0,0);part(.14*s,.3*s,.2*s,h*.42,0,Math.PI/2);part(.13*s,.45*s,-.3*s,h*.7,0,0);part(.13*s,.22*s,-.18*s,h*.6,0,Math.PI/2);return g;}}];
for(const x of CITY_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
Object.assign(RAD,{ctower:3.3,cboard:.6,csale:.3,cactus:.4});
/* ---- making the planet ---- */
function storeState(){let st=null;try{st=fixUp(JSON.parse(localStorage.getItem(SKEY)||'null'));}catch(e){}if(!st||!st.storeV){st=makeStoreWorld();try{localStorage.setItem(SKEY,JSON.stringify(st));}catch(e){}}return st;}
function LOT_PRICE(w,h){return w*h*120;}
function makeStoreWorld(){const size=40,s={v:2,storeV:1,size,theme:'desert',name:'Intergalactic Corner Store',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},
    water:{v:6,lakes:[],rivers:[],target:.2}},keep=R;R=size/2;
  try{genWater(s);let n=0;const W=s.water,dry=(q,m)=>waterDist(q,W)>m;
    const put=(type,p,f,extra={})=>{const ff=f.clone().addScaledVector(p,-f.dot(p)).normalize();s.items['c'+(n++)]={type,p:p.toArray(),f:ff.toArray(),placed:1,...extra};};
    const move=(p,dirT,m)=>{const ax=new V3().crossVectors(p,dirT).normalize();return p.clone().applyAxisAngle(ax,m/R).normalize();};
    const toward=(p,q)=>{const t=q.clone().sub(p);t.addScaledVector(p,-t.dot(p));return t.lengthSq()<1e-9?basisAt(p)[0]:t.normalize();};
    const dist=(a,b)=>a.angleTo(b)*R;
    /* points spread evenly over the planet to choose from */
    const N=900,pts=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;pts.push(new V3(Math.cos(a)*r,y,Math.sin(a)*r));}
    /* downtown: the driest spot, with room round it */
    let P0=pts[0],best=-1;for(const p of pts){const d=waterDist(p,W);if(d>best){best=d;P0=p;}}
    const towers=[];/* [point, radius] of everything big already standing */
    /* Times Square: seven towers round the plaza, each with a giant screen (or two) facing in; the gap is the way in */
    const ringR=11,ax0=basisAt(P0)[0];
    for(let k=0;k<8;k++){if(k===0)continue;const dirT=ax0.clone().applyAxisAngle(P0,k/8*Math.PI*2),p=move(P0,dirT,ringR),f=toward(p,P0);
      const H=11+((k*5)%4)*2,scr=[{side:0,y:H*.32,w:3.1,h:1.9,ad:k%ADS.length}];if(k%2)scr.push({side:0,y:H*.32+2.6,w:2.5,h:1.5,ad:(k+3)%ADS.length});if(k%3===0)scr.push({side:1,y:H*.45,w:2.8,h:1.7,ad:(k+1)%ADS.length});
      put('ctower',p,f,{v:k%4,h:H,scr});towers.push([p,3]);}
    /* the way in: two billboards flanking the gap, and street things round the plaza */
    {const dirT=ax0.clone(),gate=move(P0,dirT,ringR+1);for(const sgn of[-1,1]){const side=new V3().crossVectors(P0,dirT).normalize().multiplyScalar(sgn),p=move(gate,side,4.2);put('cboard',p,toward(p,P0).negate().applyAxisAngle(p,sgn*.5),{ad:sgn<0?0:3,w:4.6,h:2.6,by:3.2});towers.push([p,1.5]);}
      s.landing=move(P0,dirT,ringR+7).toArray();}
    for(let k=0;k<6;k++){const dirT=ax0.clone().applyAxisAngle(P0,(k+.5)/6*Math.PI*2+.3),p=move(P0,dirT,6.2);put(k%3===0?'vend':k%3===1?'lamp':'holo',p,toward(p,P0));}
    /* the empty lots for sale, biggest first, round downtown: dry all over, clear of each other and of the towers */
    const SIZES=[[5,5],[4,5],[4,4],[3,5],[3,4],[3,4],[3,3],[3,3],[2,4],[2,3],[2,3],[2,2],[2,2]],lots=[];
    const cand=pts.filter(p=>dist(p,P0)>ringR+6).sort((a,b)=>dist(a,P0)-dist(b,P0));let id=0;
    for(const[w,h]of SIZES){const rl=T*Math.hypot(w,h)/2;
      for(const c of cand){if(dist(c,P0)<ringR+4+rl)continue;if(lots.some(([q,r])=>dist(q,c)<r+rl+3.5)||towers.some(([q,r])=>dist(q,c)<r+rl+2))continue;
        const ez=toward(c,P0),ex=new V3().crossVectors(c,ez).normalize();let ok=true;
        for(const a of[-1,-.5,0,.5,1])for(const b of[-1,-.5,0,.5,1]){const q=move(move(c,ex,a*w*T/2),ez,b*h*T/2);if(!dry(q,1.2)){ok=false;break;}}
        const sign=move(c,ez,h*T/2+1.3);if(!ok||!dry(sign,.8))continue;
        const lid='plot'+(++id);s.lots[lid]={c:c.toArray(),ex:ex.toArray(),w,h,sale:1,price:LOT_PRICE(w,h)};lots.push([c,rl]);
        put('csale',sign,ez,{sale:lid,w,hh:h,price:LOT_PRICE(w,h)});break;}}
    /* more towers over the dunes, some with screens */
    let tk=0;for(const p of pts){if(tk>=16)break;if(dist(p,P0)<ringR+5||!dry(p,3.5))continue;if(lots.some(([q,r])=>dist(q,p)<r+4.5)||towers.some(([q,r])=>dist(q,p)<r+4))continue;
      if(((p.x*73+p.z*41)%1+1)%1<.45)continue;const H=7+(tk*3)%8,f=toward(p,P0),scr=tk%3===0?[{side:0,y:H*.4,w:2.6,h:1.6,ad:tk%ADS.length}]:[];put('ctower',p,f,{v:(tk+2)%4,h:H,scr});towers.push([p,3]);tk++;}
    /* nature: cacti instead of trees, a few rocks; palms by the water; nothing in the way of the city */
    genNature(s);
    for(const[k,it]of Object.entries(s.items)){if(it.type==='ctower'||it.type==='cboard'||it.type==='csale'||it.type==='vend'||it.type==='lamp'||it.type==='holo')continue;const p=new V3(...it.p);
      const clash=towers.some(([q,r])=>dist(q,p)<r+1.5)||lots.some(([q,r])=>dist(q,p)<r+1.5)||dist(p,P0)<ringR-2;if(clash){delete s.items[k];continue;}
      if(it.type==='pine'){it.type='cactus';it.placed=1;it.s=.8+((p.x*91+p.y*37)%1+1)%1*.6;}}
    let pk=0;for(const p of pts){if(pk>=10)break;const d=waterDist(p,W);if(d<.6||d>2.2)continue;if(towers.some(([q,r])=>dist(q,p)<r+2)||lots.some(([q,r])=>dist(q,p)<r+2))continue;if((pk*7+Math.round(p.y*50))%3)continue;put('palm',p,basisAt(p)[0]);pk++;}
  }finally{R=keep;}return s;}
/* ---- owning a lot ---- */
function storeHere(){return typeof state!=='undefined'&&!!state&&state.visit==='store';}
function storeMine(){return storeHere()?Object.keys(state.lots||{}).find(k=>state.lots[k].owner==='you')||null:null;}
/* building is only for your own lot here */
function storeBlocks(lot){return storeHere()&&(!lot||state.lots[lot]?.owner!=='you');}
var storeBypass=false,storeLen=0;
/* after each change on this planet: anything that touched something other than your lot is put back */
function storeCheck(){if(!storeHere()||storeBypass){storeLen=undoStack.length;return true;}
  if(undoStack.length<=storeLen){storeLen=undoStack.length;return true;}storeLen=undoStack.length;
  let prev;try{prev=JSON.parse(undoStack[undoStack.length-1]);}catch(e){return true;}
  const mine=storeMine(),lotOfKey=k=>k.split('|')[0],okRec=(r,k,kind)=>{if(!r)return true;if(kind==='lots')return false;
    if(kind==='items'){if(!r.lot){const d=ITEM_BY[r.type];return r.type==='wreck'||(d&&d.cat==='wild'&&!d.city);}return r.lot===mine;}
    return (r.lot||lotOfKey(k))===mine;};
  let bad=false;for(const kind of['lots','walls','floors','items','doors','windows']){const A=prev[kind]||{},B=state[kind]||{};
    for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k],b=B[k];if(JSON.stringify(a)===JSON.stringify(b))continue;
      if(kind==='doors'||kind==='windows'){if(lotOfKey(k)!==mine)bad=true;}else if(!okRec(a,k,kind)||!okRec(b,k,kind))bad=true;if(bad)break;}if(bad)break;}
  if(!bad)return true;
  const visit=state.visit;Object.assign(state,prev,{visit});undoStack.pop();storeLen=undoStack.length;rebuild();
  toast(mine?'You can only build on your own lot':'Buy a lot first · walk up to a FOR SALE sign and press E');return false;}
/* walking up to a FOR SALE sign and pressing E */
function storeSignNear(){if(!storeHere()||!fp)return false;let best=null,bd=3.2;
  for(const[k,it]of Object.entries(state.items)){if(it.type!=='csale')continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=[k,it];}}
  if(!best)return false;const[k,it]=best,L=state.lots[it.sale];if(!L){return false;}
  const mine=storeMine();if(mine){toast(`You already own a lot here · one each (yours is the ${state.lots[mine].w} × ${state.lots[mine].h})`);return true;}
  try{document.exitPointerLock();}catch(e){}
  $('buyTxt').innerHTML=`A <b>${L.w} × ${L.h}</b> lot (${L.w*L.h} tiles) for <b>₵${fmt(L.price)}</b>.<br>You can own one lot on this planet, and build your store on it.`;
  $('buyLot').hidden=false;$('buyYes').onclick=()=>{$('buyLot').hidden=true;storeBuy(it.sale,k);try{lockPointer();}catch(e){}};$('buyNo').onclick=()=>{$('buyLot').hidden=true;try{lockPointer();}catch(e){}};$('buyYes').focus();return true;}
function storeBuy(lid,signKey){const L=state.lots[lid];if(!L||L.owner||storeMine())return;
  if(!DEV_CREDITS&&state.credits<L.price)return toast(`Not enough credits · this lot costs ₵${fmt(L.price)}`);
  storeBypass=true;try{begin();changed();if(!DEV_CREDITS)state.credits-=L.price;L.owner='you';delete L.sale;delete state.items[signKey];removeObj('items',signKey);profile.storeLot=lid;saveProfile();rebuild();commit();}finally{storeBypass=false;storeLen=undoStack.length;}
  try{[523,659,784,1046].forEach((f,i)=>tone(f,f,.14,'square',.05,i*.09));}catch(e){}toast(`The ${L.w} × ${L.h} lot is yours! Press B to build your store on it`,true);}
/* do you own a lot there (for the rocket screen's card), without loading the planet */
function storeLotOwned(){if(storeHere())return!!storeMine();return!!profile.storeLot;}
