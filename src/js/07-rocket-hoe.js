/* ---------- the player's rocket: its level (0-100) decides how big a new planet can be ----------
   Level 0: floating where it crashed. Level 1: a boat pushes it to shore. Then upgrades cost wood, stone and food. */
const PKEY='neon-orbit-profile',MAXLEVEL=10;
let profile=(()=>{try{const p=JSON.parse(localStorage.getItem(PKEY)||'null');if(p&&p.res){p.level=Math.min(p.level||0,MAXLEVEL);return p;}}catch(e){}return{level:0,res:{wood:0,stone:0,food:0},introDone:0,savedAt:0};})();
const maxPlanet=()=>Math.min(100,20+10*Math.max(0,profile.level-1));
const upCost=n=>n<=1?{wood:10,stone:0,food:0}:{wood:4+3*(n-1),stone:2+2*(n-1),food:3+3*(n-1)};
let profT=null;
function saveProfile(){profile.savedAt=Date.now();try{localStorage.setItem(PKEY,JSON.stringify(profile));}catch(e){}renderLevel();
  clearTimeout(profT);profT=setTimeout(()=>{if(cloudReady)writeChain=writeChain.then(()=>cloud.doc(`data/users/${uid}/profile`).set({p:JSON.stringify(profile),savedAt:profile.savedAt})).catch(()=>{});},2000);}
function renderLevel(){if(!$('rocket').hidden)renderRocket();}
/* ---------- inside the rocket: sit behind the porthole; the ship asks for birdseed ---------- */
const FUEL_MAX=10;let rkInside=null;
function rocketObj(){const k=Object.keys(state.items).find(k=>state.items[k].type==='wreck');return k?{k,o:objs.items.get(k),rec:state.items[k]}:null;}
function enterRocket(){const R0=rocketObj();if(!R0?.o||!fp)return;const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl)return toast('The rocket is still loading');
  rkInside={mdl,p:fp.p.clone(),y:fp.y,o:R0.o};fp.inRocket=1;camera.near=.01;camera.updateProjectionMatrix();
  /* from inside: hide the ink shells (they'd paint the cabin black) and the empty seat */
  R0.o.traverse(m=>{if(m.isMesh&&(m.userData.ink||m.name==='Seat'||m.name==='Cabin')){m.userData.hidIn=m.visible;m.visible=false;}});
  document.body.classList.add('inrocket');try{document.exitPointerLock();}catch(e){}rkInside.pitch=-.5;mountScreen(mdl);renderCock();toast('Click the screen to fly · drag to look around · P outside view · E climb out',true);
  try{tone(880,880,.12,'square',.05);tone(660,660,.12,'square',.05,.16);tone(880,880,.2,'square',.05,.32);}catch(e){}}
function exitRocket(){if(!rkInside)return;unmountScreen();rkInside.o.traverse(m=>{if(m.isMesh&&m.userData.hidIn!=null){m.visible=m.userData.hidIn;delete m.userData.hidIn;}});
  fp.p.copy(rkInside.p);fp.y=rkInside.y;fp.vy=0;fp.inRocket=0;rkInside=null;camera.near=.1;camera.updateProjectionMatrix();document.body.classList.remove('inrocket');$('rcock').hidden=true;canvas.focus();}
function rocketCam(){const m=rkInside.mdl,R0=rkInside;m.updateMatrixWorld(true);const out=!!fp.tp;
  if(out!==R0.out){R0.out=out;R0.o.traverse(o=>{if(o.isMesh&&o.userData.hidIn!=null)o.visible=out?o.userData.hidIn:false;});camera.near=out?.1:.01;camera.updateProjectionMatrix();}
  const yw=R0.yaw||0,pt=R0.pitch||0,up=m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3(0,0,0))).normalize();
  if(out){/* outside: orbit the rocket */const c=m.localToWorld(new V3(0,.75,0)),off=new V3(Math.sin(yw)*5.5,2+pt*6,Math.cos(yw)*5.5),pos=m.localToWorld(off.add(new V3(0,0,0)));camera.position.copy(pos);camera.up.copy(up);camera.lookAt(c);return;}
  const eye=m.localToWorld(CK_EYE.clone()),dir=new V3(Math.sin(yw)*Math.cos(pt),Math.sin(pt),Math.cos(yw)*Math.cos(pt)),look=m.localToWorld(CK_EYE.clone().add(dir));
  camera.position.copy(eye);camera.up.copy(up);camera.lookAt(look);}
function rocketLook(dx,dy){if(!rkInside)return;const k=.004,out=!!fp.tp;rkInside.yaw=out?(rkInside.yaw||0)-dx*k:Math.max(-.55,Math.min(.55,(rkInside.yaw||0)-dx*k));rkInside.pitch=Math.max(out?-.3:-.95,Math.min(out?.6:.35,(rkInside.pitch||0)-dy*k));}
let rkDest=null;
/* ---------- the rocket's computer: a little screen under the porthole, drawn on a canvas and clicked in the world ---------- */
const CK_EYE=new V3(0,.6,.18),CK={cv:null,tex:null,g:null,scr:null,btns:[],hover:null};
function mountScreen(mdl){if(!CK.cv){CK.cv=document.createElement('canvas');CK.cv.width=800;CK.cv.height=500;CK.tex=new THREE.CanvasTexture(CK.cv);CK.tex.colorSpace=THREE.SRGBColorSpace;CK.tex.anisotropy=4;}
  unmountScreen();const g=new THREE.Group(),W=.2,H=.125;g.position.set(0,.39,.36);
  const bez=new THREE.Mesh(new THREE.BoxGeometry(W+.02,H+.02,.015),new THREE.MeshStandardMaterial({color:0x2a2f38,roughness:.5,metalness:.4}));bez.position.z=-.009;g.add(bez);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:CK.tex,toneMapped:false}));g.add(scr);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.02,.06,.02),new THREE.MeshStandardMaterial({color:0x2a2f38}));arm.position.set(0,-.07,-.01);g.add(arm);
  /* face the seat, upright in the rocket's own frame */const z=CK_EYE.clone().sub(g.position).normalize(),y=new V3(0,1,0).addScaledVector(z,-z.y).normalize(),x=new V3().crossVectors(y,z);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  mdl.add(g);CK.g=g;CK.scr=scr;}
function unmountScreen(){if(CK.g){CK.g.parent?.remove(CK.g);CK.g=null;CK.scr=null;}}
function renderCock(){if(!CK.cv||!rkInside)return;const x=CK.cv.getContext('2d'),W=800,H=500,S=rinv(),B=profile.res.birdseed||0,Hs=S.birdseed||0,L=profile.level,dests=['home','pip','noir'].filter(id=>id!==here()).map(id=>[id,worldName(id).toUpperCase(),WORLDS[id]?.req||1]);
  if(rkDest&&!dests.some(d=>d[0]===rkDest&&L>=d[2]))rkDest=null;const can=L>=1&&rkDest&&(B+Hs)>0;CK.btns=[];
  x.fillStyle='#06140c';x.fillRect(0,0,W,H);for(let y=0;y<H;y+=4){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,y,W,2);}
  const G='#6dff9c',D='#2f7a4a',A='#ffd24a';x.textBaseline='middle';
  const txt=(t,X,Y,sz=26,c=G,al='left')=>{x.font=`700 ${sz}px ui-monospace,Menlo,Consolas,monospace`;x.fillStyle=c;x.textAlign=al;x.fillText(t,X,Y);};
  const btn=(id,label,X,Y,w,h,on=true,hot=false)=>{const hv=CK.hover===id&&on;x.strokeStyle=on?(hot?A:G):D;x.lineWidth=4;x.fillStyle=hv?(hot?'rgba(255,210,74,.25)':'rgba(109,255,156,.2)'):hot&&on?'rgba(255,210,74,.08)':'rgba(0,0,0,0)';
    x.fillRect(X,Y,w,h);x.strokeRect(X,Y,w,h);txt(label,X+w/2,Y+h/2,24,on?(hot?A:G):D,'center');if(on)CK.btns.push({id,X,Y,w,h});};
  txt('ROCKET OS 1.0',28,34,28);txt(`BIRDSEED  BAG ${B}  HOLD ${Hs}`,W-28,34,22,G,'right');x.fillStyle=D;x.fillRect(28,58,W-56,3);
  const msg=L<1?'ENGINE OFFLINE · REPAIR TO LEVEL 1':rkDest?'DESTINATION SET · FEED THE ENGINE':'WHERE TO? · CHOOSE A DESTINATION';txt('> '+msg+(Math.floor(Date.now()/500)%2?'_':''),28,92,24,A);
  txt('1. DESTINATION',28,140,22,D);let bx_=28;for(const[k,n,req]of dests){const ok=L>=req,lab=ok?(rkDest===k?'▶ ':'')+n:`${n} · LVL ${req}`,w=Math.min(360,Math.max(200,lab.length*14+40));btn('d:'+k,lab,bx_,160,w,58,ok,rkDest===k);bx_+=w+14;}
  txt('2. FEED THE ENGINE · 1 BIRDSEED PER TRIP',28,252,22,D);btn('feed','FEED ROADRUNNER & LAUNCH',28,272,W-56,70,!!can,true);
  if(!(B+Hs))txt('NO BIRDSEED · GROW SUNFLOWERS OR DIG WITH A HOE',28,366,20,A);
  btn('repair','REPAIRS',28,400,230,62);btn('store','STORAGE',274,400,230,62);btn('out','CLIMB OUT',520,400,252,62);
  CK.tex.needsUpdate=true;}
/* clicks and hover on the screen: a ray from the mouse onto it */
function screenHit(cx,cy){if(!CK.scr)return null;ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObject(CK.scr,false)[0];if(!h||!h.uv)return null;
  const X=h.uv.x*800,Y=(1-h.uv.y)*500;return CK.btns.find(b=>X>=b.X&&X<=b.X+b.w&&Y>=b.Y&&Y<=b.Y+b.h)||{id:null};}
function screenHover(cx,cy){const b=screenHit(cx,cy),id=b?.id||null;canvas.style.cursor=id?'pointer':'';if(id!==CK.hover){CK.hover=id;renderCock();}}
function screenClick(cx,cy){const b=screenHit(cx,cy);if(!b?.id)return;const k=b.id,S=rinv();try{tone(660,880,.06,'square',.04);}catch(e){}
  if(k.startsWith('d:')){rkDest=k.slice(2);renderCock();return;}
  if(k==='feed'){if(profile.level<1||!rkDest)return;const src=(profile.res.birdseed||0)>0?profile.res:(S.birdseed||0)>0?S:null;if(!src)return toast('No birdseed');src.birdseed--;saveProfile();renderInv();
    const dest=rkDest;prepareDest(dest);playRoadrunner(()=>startFlight(dest));return;}
  if(k==='repair'){$('rocket').hidden=false;renderRocket();return;}if(k==='store'){openRinv();return;}if(k==='out'){canvas.style.cursor='';exitRocket();}}
setInterval(()=>{if(rkInside&&!flight)renderCock();},500);
/* ---------- the engine: a tiny cartoon roadrunner in a running wheel. Hand it birdseed and it runs the rocket into space ---------- */
const RR_SVG=`<svg viewBox="0 0 400 300" class="rrS" aria-label="A tiny roadrunner in the rocket's engine wheel">
 <defs><radialGradient id="rrBg" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#3a3f4a"/><stop offset="1" stop-color="#15171c"/></radialGradient></defs>
 <circle cx="200" cy="150" r="146" fill="url(#rrBg)" stroke="#c9d2da" stroke-width="8"/>
 ${Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return`<circle cx="${200+Math.cos(a)*138}" cy="${150+Math.sin(a)*138}" r="3.5" fill="#8d99a4"/>`;}).join('')}
 <g class="rrWheel" style="transform-origin:230px 160px"><circle cx="230" cy="160" r="92" fill="none" stroke="#c87a2a" stroke-width="7"/><circle cx="230" cy="160" r="84" fill="none" stroke="#7a4a1a" stroke-width="2" stroke-dasharray="6 10"/>
  ${Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return`<line x1="230" y1="160" x2="${230+Math.cos(a)*88}" y2="${160+Math.sin(a)*88}" stroke="#a8692a" stroke-width="3"/>`;}).join('')}<circle cx="230" cy="160" r="9" fill="#5a3a1a"/></g>
 <g class="rrLines">${[0,1,2,3].map(i=>`<line x1="${110-i*8}" y1="${178+i*14}" x2="${60-i*8}" y2="${178+i*14}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`).join('')}</g>
 <ellipse cx="110" cy="236" rx="24" ry="8" fill="#6b4a2a"/><path d="M86 232 Q110 250 134 232" fill="#8a5a32"/><g class="rrSeedsBowl" opacity="0">${[0,1,2,3,4].map(i=>`<ellipse cx="${100+i*5}" cy="${231-(i%2)*2}" rx="3" ry="2" fill="#e8c86a"/>`).join('')}</g>
 <g class="rrBird" style="transform-origin:230px 230px">
  <g class="rrLegs"><path d="M222 206 L214 236 L204 240 M214 236 L222 241" stroke="#e8a04a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M236 206 L242 236 L232 241 M242 236 L252 240" stroke="#e8a04a" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <ellipse class="rrBlur" cx="228" cy="228" rx="26" ry="14" fill="none" stroke="#e8a04a" stroke-width="5" stroke-dasharray="10 6" opacity="0"/>
  <path d="M250 182 Q300 150 316 112 Q300 150 262 196 Z" fill="#5a4a3a"/><path d="M252 186 Q296 162 306 128" stroke="#e8dcc8" stroke-width="3" fill="none"/>
  <ellipse cx="230" cy="190" rx="34" ry="22" fill="#8a6a48"/><ellipse cx="226" cy="198" rx="22" ry="12" fill="#efe4cc"/>
  ${[[218,180],[232,176],[244,184],[226,188],[240,192],[212,190]].map(([x,y])=>`<path d="M${x} ${y} l5 3 l-5 3" stroke="#3a2a1a" stroke-width="2" fill="none"/>`).join('')}
  <g class="rrHead" style="transform-origin:208px 172px">
   <path d="M212 176 Q200 150 198 132" stroke="#8a6a48" stroke-width="16" fill="none" stroke-linecap="round"/>
   <circle cx="196" cy="124" r="20" fill="#8a6a48"/><path d="M186 108 L180 88 L192 104 L194 82 L200 104 L210 88 L206 108 Z" fill="#3a2a1a"/>
   <path d="M180 126 L132 132 L180 134 Z" fill="#3a2a1a"/><path d="M180 128 L140 131" stroke="#6a5a4a" stroke-width="1.5"/>
   <ellipse cx="194" cy="121" rx="9" ry="10" fill="#fff"/><circle class="rrPupil" cx="191" cy="122" r="4.5" fill="#111"/><circle cx="189" cy="120" r="1.5" fill="#fff"/>
   <path d="M202 126 q6 2 8 8" stroke="#4a8ad8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M206 134 q4 2 4 6" stroke="#e0503a" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>
 <g class="rrHand"><path d="M-10 170 L60 162 Q78 158 86 166 Q94 176 84 184 L60 190 L-10 196 Z" fill="#fbfbf6" stroke="#1a1412" stroke-width="3"/>
  <path d="M62 168 q8 -10 18 -6" stroke="#1a1412" stroke-width="2" fill="none"/><g class="rrSeedsHand">${[0,1,2,3,4].map(i=>`<ellipse cx="${70+i*5}" cy="${160-(i%2)*3}" rx="3" ry="2" fill="#e8c86a"/>`).join('')}</g></g>
 <g class="rrSay" opacity="0"><path d="M120 60 h120 a12 12 0 0 1 12 12 v26 a12 12 0 0 1 -12 12 h-80 l-16 16 l2 -16 h-26 a12 12 0 0 1 -12 -12 v-26 a12 12 0 0 1 12 -12z" fill="#fff" stroke="#1a1412" stroke-width="3"/><text x="180" y="92" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="22" fill="#1a1412">Coo-coo-coo!</text></g>
</svg>`;
function playRoadrunner(done){const el=$('rrV');el.innerHTML=RR_SVG+'<div class="cap">Feeding the engine…</div>';el.hidden=false;el.className='';
  const step=(c,ms)=>new Promise(r=>setTimeout(()=>{el.classList.add(c);r();},ms));
  (async()=>{await step('s1',50);try{noise(.25,2500,1,.05,'highpass');}catch(e){}await step('s2',900);await step('s3',600);try{[0,.3,.6].forEach(t=>tone(1400,900,.06,'square',.03,t));}catch(e){}
    await step('s4',1300);try{tone(700,1100,.12,'triangle',.08);tone(700,1100,.12,'triangle',.08,.18);tone(700,1100,.16,'triangle',.08,.36);}catch(e){}el.querySelector('.cap').textContent='The roadrunner is running!';
    await step('s5',900);try{noise(2.2,300,.8,.4,'lowpass');tone(120,520,2,'sawtooth',.05);}catch(e){}await step('s6',2000);el.hidden=true;el.innerHTML='';done();})();}
$('rcOut').onclick=exitRocket;
/* ---------- the hoe: dig open ground (or a dirt floor); sometimes there's birdseed in it ---------- */
const tilled=[],TILL_GEO=(()=>{const g=new THREE.CircleGeometry(.3,14),P=g.attributes.position;for(let k=1;k<P.count;k++){const f=.8+Math.random()*.35;P.setXY(k,P.getX(k)*f*1.25,P.getY(k)*f*.85);}return g.rotateX(-Math.PI/2);})(),TILL_MAT=new THREE.MeshStandardMaterial({color:0x6e4a2c,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function hoeDig(){aimCenter();const h=ray.intersectObject(planet,false)[0];if(!h||h.distance>4.5)return toast('Aim the hoe at the ground in front of you');const d=h.point.clone().normalize();
  if(waterDist(d)<.25)return toast('Too wet to dig here');
  for(const[id,F]of LF){if(!insideLot(F,d,0))continue;const L=lotLocal(F,d),fl=state.floors[fk(id,Math.floor(L.X/T+F.w/2),Math.floor(L.Z/T+F.h/2),0)];if(fl&&fl.style!=='dirt')return toast('Dig on open ground or a dirt floor');}
  const now=Date.now();if(tilled.some(t=>now-t.t<300000&&t.d.angleTo(d)*R<.75))return toast('Already dug here · try a fresh spot');
  hotUse('hoe');spearThrust=.35;sfx('leaf');const m=new THREE.Mesh(TILL_GEO,TILL_MAT);freeFrame(m,d,basisAt(d)[0],groundH(d)+.015);scene.add(m);tilled.push({d,t:now,m});
  const r=Math.random();if(r<.3){const n=r<.08?2:1;profile.res.birdseed=(profile.res.birdseed||0)+n;saveProfile();renderInv();toast(`Found ${n} birdseed! 🌻`,true);sfx('pick');}
  while(tilled.length>40){const t=tilled.shift();scene.remove(t.m);}}
function tillStep(){const now=Date.now();while(tilled.length&&now-tilled[0].t>300000){scene.remove(tilled.shift().m);}}
function renderRocket(){
  const L=profile.level,r=profile.res,c=upCost(L+1),can=c.wood<=r.wood&&c.stone<=r.stone&&c.food<=r.food,need=Object.entries(c).filter(([,v])=>v).map(([k,v])=>`${v} ${k}`).join(' · ');
  $('rkBody').innerHTML=`<p><b>Level ${L}</b> of ${MAXLEVEL} · new planets up to <b>${maxPlanet()} m</b>${L<4?' · the neon city unlocks at level 4':''}</p><p>You have ${r.wood} wood, ${r.stone} stone and ${r.food} food. Chop pine trees, mine boulders and harvest crops to collect more.</p>`+
    (L>=MAXLEVEL?'<p>Your rocket is fully upgraded.</p>':L===0?`<p>Your rocket is stuck out in the water. Build a boat to push it ashore.</p><button class="go" data-r="up" ${can?'':'disabled'}>Craft a boat and push it ashore · ${need}</button>`
      :`<button class="go" data-r="up" ${can?'':'disabled'}>Upgrade to level ${L+1} · ${need}</button>`);}
function upgradeRocket(){const L=profile.level,c=upCost(L+1),r=profile.res;if(L>=MAXLEVEL||c.wood>r.wood||c.stone>r.stone||c.food>r.food)return toast('Not enough resources yet');
  r.wood-=c.wood;r.stone-=c.stone;r.food-=c.food;profile.level=L+1;saveProfile();
  if(L===0){const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w){const p=new V3(...w[1].p),s=nearestShore(p,1.6);if(s){w[1].p=s.toArray();const f=p.clone().sub(s);f.addScaledVector(s,-f.dot(s)).normalize();w[1].f=f.toArray();w[1].land=1;removeObj('items',w[0]);addObj('items',w[0],w[1]);save();}}
    toast('Rocket pushed ashore · level 1',true);}
  else toast(`Rocket level ${L+1} · new planets up to ${maxPlanet()} m`+(L+1===4?' · neon city unlocked':''),true);renderRocket();}
$('rkX').onclick=()=>{$('rocket').hidden=true;canvas.focus();};
$('rkBody').addEventListener('click',e=>{if(e.target.closest('[data-r="up"]'))upgradeRocket();});
/* what a harvest gives: crops give credits and food, wild trees and boulders give wood and stone */
