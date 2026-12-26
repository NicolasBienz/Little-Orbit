/* ---------- professions (playstyles before): the first Play's cockpit scene ----------
   The first time you press Play (any save that has no profession yet), before the rocket lands, the camera flies in
   through the porthole and you're in the pilot's seat (first person). You look out at space, turn to the screen, your
   gloved right hand reaches out and presses it, you lean in, and the screen becomes the picker (#psPick): choose one of
   the nine professions (PLAYSTYLES, 12zs) for its whole branch, or a mix of two for PS_FREE free points in each (Completionist PS_ALL, anywhere).
   Then you lean back, look out of the porthole, and the landing (or the first crash) plays on.
   PSC is the scene's state; it runs inside introUpdate (wrapped below) while intro.cock is set. intro.menu stays true
   all along, so the menu's galaxy and music go on and Escape does nothing. In Customize it can be changed at any time (psSet). The skill tree side (free points, gold outlines) is in 12zs */
var PSC={on:false,t:0,then:null,mdl:null,inside:false,hid:[],page:'off',rip:-1,sel:[],hand:null,c:0,tip:0,dirty:true};
/* the nine badges: pictures rendered from cartoon scenes in Blender (blender/playstyles → images/ps_<id>.webp) */
function psCol(id){const P=PS_BY[id];return P?(P.all?'#ffd24a':psTreeCol(P.tree)):'#19f0ff';}
function psBadge(id){return`<img src="${imgUri('ps_'+id)}" alt="" draggable="false">`;}
/* the same as an image, for the rocket's screen (a canvas) */
var PS_IMG={};
function psImg(id){if(PS_IMG[id])return PS_IMG[id];const im=new Image();im.onload=()=>{PSC.dirty=true;};ASSET.when('ps_'+id,u=>{im.src=u;});return PS_IMG[id]=im;}
function psNeed(){return !CREATIVE&&!!(typeof profile!=='undefined'&&profile)&&psStyles().length<1;}
/* ---- the pointing glove (the user's 'point' glove, a right hand: the finger along -x, thumb up, palm toward +z) and its rubber-hose arm ---- */
var PSG={geo:null,tip:null,cuff:null};
loadModel('glove_point','glove_point.json',sc=>{const g=invhGeo(sc);if(!g)return;PSG.geo=g;const A=g.attributes.position;let mn=1e9,mx=-1e9,ti=0;
  for(let i=0;i<A.count;i++){const x=A.getX(i);if(x<mn){mn=x;ti=i;}if(x>mx)mx=x;}
  /* the fingertip, and the middle of the cuff */
  PSG.tip=new V3(A.getX(ti),A.getY(ti),A.getZ(ti));const c=new V3();let n=0;for(let i=0;i<A.count;i++)if(A.getX(i)>mx-.03){c.x+=A.getX(i);c.y+=A.getY(i);c.z+=A.getZ(i);n++;}PSG.cuff=c.divideScalar(n||1);});
function psHandMake(){if(PSC.hand)return PSC.hand;if(!PSG.geo||typeof drawnMat!=='function')return null;
  const root=new THREE.Group(),G=new THREE.Group();root.add(G);
  G.add(new THREE.Mesh(PSG.geo,penMat(.0055)),new THREE.Mesh(PSG.geo,drawnMat('#fffdf3',.14)));
  const armM=drawnMat(fpArmRgb()),arm=new THREE.Mesh(new THREE.BufferGeometry(),armM),ak=new THREE.Mesh(arm.geometry,penMat(.0028));arm.add(ak);root.add(arm);
  root.traverse(o=>{o.frustumCulled=false;o.raycast=()=>{};});return PSC.hand={root,G,arm,armM};}
const PS_HS=.27;/* the glove's size in the rocket's model units: the screen is .2 wide */
/* the hand with its fingertip at tip (model units), pointing along F, thumb toward U; the arm runs back to the shoulder */
function psHandPose(tip,F,U){const H=PSC.hand;if(!H)return;const X=F.clone().normalize().negate(),Y=U.clone().addScaledVector(X,-U.dot(X)).normalize(),Z=new V3().crossVectors(X,Y);
  H.G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));H.G.scale.setScalar(PS_HS);
  H.G.position.copy(tip).sub(PSG.tip.clone().multiplyScalar(PS_HS).applyQuaternion(H.G.quaternion));
  const cuff=PSG.cuff.clone().multiplyScalar(PS_HS).applyQuaternion(H.G.quaternion).add(H.G.position),Sh=PSC.shoulder,dir=cuff.clone().sub(Sh).normalize(),
    mid=cuff.clone().lerp(Sh,.5).addScaledVector(PSC.rt,.03).add(new V3(0,-.035,0)),g=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(cuff.clone().addScaledVector(dir,.004),mid,Sh),18,.0085,8,false),a=H.arm;
  if(!a.geometry.attributes.position){a.geometry.dispose();a.geometry=g;a.children[0].geometry=g;return;}
  for(const k of['position','normal']){a.geometry.attributes[k].array.set(g.attributes[k].array);a.geometry.attributes[k].needsUpdate=true;}g.dispose();}
/* a pixel of the rocket's screen canvas → the rocket's model units */
function psScreenPt(X,Y){return new V3((X/1024-.5)*CK_SW,(.5-Y/768)*CK_SH,0).applyQuaternion(PSC.qS).add(PSC.sc);}
const PS_BTN=[512,420,118];/* the screen's touch button: centre and radius in canvas pixels */
/* ---- the rocket's screen during the scene: off, the setup button, the professions, then yours ---- */
function psScreen(u){if(!CK.cv)return;const P=PSC,anim=P.page==='boot'||P.rip>=0;if(!P.dirty&&!anim)return;P.dirty=false;
  const x=CK.cv.getContext('2d'),W=1024,H=768,F=(w,sz)=>`${w} ${sz}px Fredoka,system-ui,sans-serif`;x.setTransform(CK_W/W,0,0,CK_H/H,0,0);if(CK.scr)CK.scr.material.uniforms.uMap.value=0;x.textBaseline='middle';x.textAlign='center';
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,P.page==='off'?'#05080c':'#0e1a2a');bg.addColorStop(1,P.page==='off'?'#020305':'#081019');x.fillStyle=bg;x.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=4){x.fillStyle='rgba(255,255,255,.018)';x.fillRect(0,y,W,1);}
  const badge=(id,cx,cy,r)=>{const im=psImg(id);if(im.complete&&im.naturalWidth)x.drawImage(im,cx-r*1.12,cy-r*1.12,2.24*r,2.24*r);else{x.fillStyle=psCol(id);x.beginPath();x.arc(cx,cy,r*.9,0,7);x.fill();}};
  if(P.page==='off'){x.fillStyle='rgba(127,246,255,.05)';x.fillRect(0,0,W,H*.4);}
  else if(P.page==='boot'){const k=.5+.5*Math.sin(u*4.2),[bx,by,br]=PS_BTN;
    x.font=F(700,48);x.fillStyle='#7ff6ff';x.fillText('PILOT SETUP',W/2,96);x.font=F(500,34);x.fillStyle='#cfe6ff';x.fillText('Welcome aboard!',W/2,160);
    x.fillStyle=`rgba(64,224,160,${.10+.12*k})`;x.beginPath();x.arc(bx,by,br+26+k*14,0,7);x.fill();
    const g=x.createRadialGradient(bx-30,by-36,10,bx,by,br);g.addColorStop(0,'#9fffe0');g.addColorStop(1,'#1fb889');x.fillStyle=g;x.beginPath();x.arc(bx,by,br,0,7);x.fill();
    x.lineWidth=10;x.strokeStyle='#14112b';x.stroke();x.font=F(700,52);x.fillStyle='#0b2a22';x.fillText('TOUCH',bx,by+4);
    x.font=F(600,42);x.fillStyle='#ffffff';x.fillText('Choose your profession',W/2,642);}
  else if(P.page==='pick'){x.font=F(700,58);x.fillStyle='#ffffff';x.fillText('Choose your profession',W/2,72);
    /* two rows: five, then four */PLAYSTYLES.forEach((S,i)=>{const top=i<5,cx=W/2+(top?i-2:i-6.5)*194,cy=top?232:508;badge(S.id,cx,cy,86);x.font=F(600,29);x.fillStyle='#ffffff';x.fillText(S.name,cx,cy+116);});
    x.font=F(500,32);x.fillStyle='#ffd24a';x.fillText('★ its whole skill is yours',W/2,712);}
  else if(P.page==='done'){const s=P.sel;x.font=F(700,58);x.fillStyle='#40e0a0';x.fillText(P.sel.length>1?'✓ Professions saved':'✓ Profession saved',W/2,108);
    s.forEach((id,i)=>{const cx=W/2+(i-(s.length-1)/2)*330,cy=360;badge(id,cx,cy,112);x.font=F(700,46);x.fillStyle='#ffffff';x.fillText(PS_BY[id].name,cx,cy+160);});
    x.font=F(600,38);x.fillStyle='#ffd24a';x.fillText(`${psWhat()} · press K`,W/2,676);}
  if(P.rip>=0){const k=Math.min(1,P.rip/.6),[bx,by]=PS_BTN;x.lineWidth=14*(1-k)+2;x.strokeStyle=`rgba(255,255,255,${(1-k)*.9})`;x.beginPath();x.arc(bx,by,30+k*520,0,7);x.stroke();
    x.fillStyle=`rgba(127,246,255,${(1-k)*.35})`;x.fillRect(0,0,W,H);}
  x.setTransform(1,0,0,1,0,0);CK.tex.needsUpdate=true;}
/* ---- the scene ---- */
function psFadeEl(){let f=$('psFade');if(!f){f=document.createElement('div');f.id='psFade';f.setAttribute('aria-hidden','true');document.body.appendChild(f);}return f;}
function psCockStart(then){const I=intro,mdl=I&&I.rk&&I.rk.getObjectByName('Hull')?.parent;if(!mdl){then();return;}
  const P=PSC;Object.assign(P,{on:true,t:0,then,mdl,inside:false,c:0,shown:false,page:'off',rip:-1,sel:psStyles().slice(),hid:[],touched:false,T_IN:1.7,dirty:true});
  P.cam0=camera.position.clone();P.look0=I.lk?I.lk.clone():I.g.position.clone();P.p=I.g.position.clone();P.q0=I.g.quaternion.clone();P.rad=P.p.clone().normalize();
  /* turn the rocket about its own axis (as it was spinning anyway) until the porthole faces the camera */
  I.g.updateMatrixWorld(true);const o=mdl.localToWorld(new V3()),ax=mdl.localToWorld(new V3(0,1,0)).sub(o).normalize(),d=mdl.localToWorld(new V3(0,0,1)).sub(o),c=P.cam0.clone().sub(o);
  d.addScaledVector(ax,-d.dot(ax)).normalize();c.addScaledVector(ax,-c.dot(ax)).normalize();const ang=Math.atan2(new V3().crossVectors(d,c).dot(ax),d.dot(c));
  P.q1=new THREE.Quaternion().setFromAxisAngle(ax,ang).multiply(P.q0);
  I.cock=true;for(const p of I.parts){I.fx.remove(p.m);p.m.material.dispose();}I.parts=[];
  document.body.classList.add('pscock');$('introCap').textContent='';const f=psFadeEl();f.style.transition='';f.style.opacity=0;
  try{tone(300,520,.5,'sine',.04);}catch(e){}}
function psGoInside(){const P=PSC,I=intro,m=P.mdl;P.inside=true;P.ti=P.t;
  /* the hull goes, the cockpit comes (as when you climb in, 07b) */
  P.hid=[];I.rk.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&o.visible){o.visible=false;P.hid.push(o);}});
  /* before the first crash the ship is still in one piece: the clean cabin */
  try{mountCabin(m,I.first?{fixed:true}:{});}catch(e){console.warn('cabin',e);}
  try{mountScreen(m);}catch(e){console.warn('screen',e);}
  P.sc=CK_P.clone();P.qS=CK.g?CK.g.quaternion.clone():new THREE.Quaternion();P.n=new V3(0,0,1).applyQuaternion(P.qS);
  const dS=P.sc.clone().sub(CK_EYE),gl=GLASS_C.clone().sub(CK_EYE);P.yawS=Math.atan2(dS.x,dS.z);P.pitS=Math.asin(dS.y/dS.length());P.yawF=Math.atan2(gl.x,gl.z);P.pitF=Math.asin(gl.y/gl.length())+.04;
  camera.fov=62;camera.updateProjectionMatrix();
  /* how far to lean in so the screen nearly fills the view */
  P.leanMax=Math.max(0,1-(CK_SW/(2*Math.tan(camera.fov*Math.PI/360)))/dS.length());
  P.page='off';P.dirty=true;
  const H=psHandMake();if(H){RI.mroot.add(H.root);H.root.visible=false;H.armM.uniforms.uCol.value.copy(fpArmRgb());}
  /* your right shoulder and where the hand waits, out of sight: to the right of and below your eyes as you face the screen */
  const fw=new V3(dS.x,0,dS.z).normalize();P.rt=new V3().crossVectors(fw,new V3(0,1,0)).normalize();
  P.shoulder=CK_EYE.clone().addScaledVector(P.rt,.1).add(new V3(0,-.2,0)).addScaledVector(fw,-.05);P.rest=CK_EYE.clone().addScaledVector(P.rt,.06).add(new V3(0,-.27,0)).addScaledVector(fw,.08);
  const T=psScreenPt(PS_BTN[0],PS_BTN[1]);P.Th=T.clone().addScaledVector(P.n,.04);P.Tt=T.clone().addScaledVector(P.n,.004);}
function psGoOutside(go=true){const P=PSC,I=intro;for(const o of P.hid)o.visible=true;P.hid=[];
  if(P.hand)P.hand.root.removeFromParent();try{unmountScreen();}catch(e){}try{unmountCabin();}catch(e){}
  camera.near=.1;camera.fov=50;camera.updateProjectionMatrix();
  P.on=false;P.inside=false;if(I){I.cock=null;I.cp=null;I.lk=null;}document.body.classList.remove('pscock');psPickHide(true);
  const f=psFadeEl();f.style.transition='opacity .8s';setTimeout(()=>{f.style.opacity=0;},60);setTimeout(()=>{f.style.transition='';},1000);
  const then=P.then;P.then=null;if(go&&then)try{then();}catch(e){console.warn(e);}}
function psCockUpdate(I,dt){const P=PSC;dt=Math.min(dt,.05);P.t+=dt;const t=P.t,m=P.mdl;
  if(!I.first){const w=wreckInfo();if(w)w.o.visible=false;}
  I.g.position.copy(P.p).addScaledVector(P.rad,Math.sin(t*.9)*.03);I.g.quaternion.copy(P.q0).slerp(P.q1,sst(0,.9,t));I.g.updateMatrixWorld(true);
  const M=v=>m.localToWorld(v.clone()),up=M(new V3(0,1,0)).sub(M(new V3())).normalize();
  let pos,look,fade=0;
  if(!P.inside){/* the camera flies round to the porthole and in */I.flame.visible=true;I.flame.scale.y=.7+Math.random()*.6;
    const k=sst(0,P.T_IN,t);pos=bez(P.cam0,M(new V3(.45,.85,2.8)),M(new V3(0,.58,.5)),k);look=P.look0.clone().lerp(M(GLASS_C),sst(0,P.T_IN*.75,t));fade=sst(P.T_IN-.4,P.T_IN,t);
    if(t>=P.T_IN)psGoInside();}
  if(P.inside){const u=t-P.ti,c=P.c;
    fade=c?sst(c+1.5,c+1.9,t):1-sst(.05,.55,u);
    /* the head: out of the porthole, round to the screen, lean in; after the choice, back again */
    const kT=sst(1.5,2.4,u)*(c?1-sst(c+.5,c+1.3,t):1),kL=sst(4.15,5.1,u)*(c?1-sst(c+.1,c+.8,t):1);
    const yaw=P.yawF+(P.yawS-P.yawF)*kT+Math.sin(t*.7)*.012,pit=P.pitF+(P.pitS-P.pitF)*kT+Math.sin(t*.9+1)*.008;
    const E=CK_EYE.clone().lerp(P.sc,kL*P.leanMax),d=new V3(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));pos=M(E);look=M(E.clone().add(d));
    /* the screen wakes, the hand reaches out and presses it */
    if(u>.75&&P.page==='off'){P.page='boot';P.dirty=true;try{tone(523,523,.09,'sine',.05);tone(784,784,.14,'sine',.05,.1);}catch(e){}}
    const H=P.hand;if(H){const vis=u>2.45&&u<4.75;H.root.visible=vis;
      if(vis){const mid=P.rest.clone().lerp(P.Th,.5).addScaledVector(P.rt,.03).add(new V3(0,.035,0));let tip;
        if(u<3.4)tip=bez(P.rest,mid,P.Th,sst(2.45,3.4,u));else if(u<3.55)tip=P.Th.clone().lerp(P.Tt,sst(3.4,3.55,u));else if(u<3.68)tip=P.Tt.clone();
        else if(u<3.85)tip=P.Tt.clone().lerp(P.Th,sst(3.68,3.85,u));else tip=bez(P.Th,mid,P.rest,sst(3.85,4.7,u));
        const F=P.n.clone().negate().multiplyScalar(.8).add(P.Tt.clone().sub(P.shoulder).normalize().multiplyScalar(.6));psHandPose(tip,F,new V3(0,1,0));}}
    if(u>=3.55&&!P.touched){P.touched=true;P.rip=0;try{tone(1250,1250,.03,'square',.03);tone(700,1050,.12,'sine',.06,.02);}catch(e){}}
    if(P.rip>=0){P.rip+=dt;if(P.rip>.6)P.rip=-1;}
    if(u>=3.85&&P.page==='boot'){P.page='pick';P.dirty=true;try{tone(880,880,.06,'triangle',.04);tone(1175,1175,.08,'triangle',.04,.07);}catch(e){}}
    psScreen(u);try{cabinUpdate(m);}catch(e){}
    if(u>=5.05&&!P.shown){P.shown=true;psPickShow();}
    if(c&&t>=c+1.95){$('psFade').style.opacity=1;psGoOutside();return I.g.position.clone();}}
  psFadeEl().style.opacity=fade.toFixed(3);
  camera.position.copy(pos);camera.up.copy(up);camera.lookAt(look);
  try{galStep(dt,pos,look,up);}catch(e){}
  return I.g.position.clone();}
/* the way out without finishing (the intro was ended some other way): put everything back */
function psCockAbort(){if(!PSC.on)return;psGoOutside(false);}
/* ---- the picker: the rocket screen, come up big (like the worlds screen, #bigScr) ---- */
function psPickEl(){let el=$('psPick');if(el)return el;el=document.createElement('div');el.id='psPick';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','psH');
  el.innerHTML=`<div class="mon"><header><h2 id="psH">Choose your profession</h2><span id="psCount" aria-live="polite"></span></header>
    <p class="psSub">One profession gives you its whole skill. A mix of two gives you ${PS_FREE} free points for each instead.</p>
    <div class="psCards">${PLAYSTYLES.map(S=>`<button class="psCard" data-ps="${S.id}" aria-pressed="false" style="--ac:${psCol(S.id)}"><i class="psIco">${psBadge(S.id)}</i><div><b>${S.name}</b><span>${S.desc}</span><em>★ ${psGives(S)}</em></div></button>`).join('')}</div>
    <footer><small>You can change it later in Customization.</small><button id="psGo" disabled>Confirm</button></footer></div>`;
  document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('.psCard');if(b)psToggle(b.dataset.ps);});$('psGo').onclick=psConfirm;return el;}
function psToggle(id){const s=PSC.sel,i=s.indexOf(id);
  if(i>=0)s.splice(i,1);else if(s.length<2)s.push(id);else{const c=$('psCount');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');try{tone(220,180,.1,'square',.03);}catch(e){}return;}
  try{sfx('pick');}catch(e){}psPickSync();}
/* the cards say what you'd get: a whole skill, or points once it's a mix */
function psCardsSay(s){const mix=s.length>1;psPickEl().querySelectorAll('.psCard em').forEach((e,i)=>{const S=PLAYSTYLES[i];e.textContent='★ '+(mix&&!S.all&&s.includes(S.id)?`${PS_FREE} free points · ${psTreeName(S.tree)}`:psGives(S));});}
function psPickSync(){const s=PSC.sel;psPickEl().querySelectorAll('.psCard').forEach(b=>{const on=s.includes(b.dataset.ps);b.setAttribute('aria-pressed',on);b.classList.toggle('dim',s.length>=2&&!on);});
  $('psCount').textContent=s.length>1?`Mix · ${s.map(id=>PS_BY[id].name).join(' + ')}`:s.length?PS_BY[s[0]].name:'';$('psGo').disabled=!s.length;psCardsSay(s);}
function psPickShow(){const el=psPickEl();PSC.sel=PSC.sel.filter(id=>PS_BY[id]).slice(0,2);psPickSync();el.classList.remove('out');el.hidden=false;try{document.exitPointerLock();}catch(e){}
  setTimeout(()=>{if(!el.hidden){el.tabIndex=-1;el.style.outline='none';el.focus({preventScroll:true});}/* not the first card: its ring looked like a choice already made */},380);}
function psPickHide(now){const el=$('psPick');if(!el||el.hidden)return;if(now){el.hidden=true;el.classList.remove('out');return;}el.classList.add('out');setTimeout(()=>{el.hidden=true;el.classList.remove('out');},260);}
function psConfirm(){const P=PSC;if(!P.sel.length||!P.on||P.c)return;psSet(P.sel);
  P.page='done';P.dirty=true;P.c=P.t;P.tip=1;psPickHide();try{sample('shimmer-short-soft',{g:.9});}catch(e){}try{canvas.focus();}catch(e){}}
/* after the landing (or the first crash): a reminder of what you got */
function psAfterToast(){if(!PSC.tip)return;PSC.tip=0;setTimeout(()=>{try{toast(`${psWhat()}${psStyles().length===1&&!psAll()?' is yours':''} · press K for the skill tree`,true);}catch(e){}},7000);}
/* the cockpit, its bird and the film's asteroid come right after the title (02): Play waits for them, on the title, and says so */
var PLAY_M=['ck_low','ck_up','roadrunner','asteroid'],playW=0;
function playWait(){if(PLAY_M.every(n=>MODEL[n])){if(playW){playW=0;saveNote('');}return false;}modelAsk(...PLAY_M);if(!playW){playW=1;const f=()=>{if(playW)PLAY_M.every(n=>MODEL[n])?playFromTitle():setTimeout(f,120);};setTimeout(f,120);setTimeout(()=>{if(playW)saveNote('Getting the rocket ready…');},400);}return true;}
{const f0=playFromTitle;playFromTitle=function(){if(playHold(playFromTitle))return;if(playWait())return;{const l=$('lostCard');if(l)l.hidden=true;}if(intro&&intro.menu&&!PSC.on&&psNeed()&&intro.rk&&intro.rk.getObjectByName('Hull')){
    $('title').hidden=true;document.body.classList.remove('title');try{tiCredClose();}catch(e){}psCockStart(f0);return;}return f0.apply(this,arguments);};$('tiPlay').onclick=()=>modeGo(false);$('tiCre').onclick=()=>modeGo(true);}
{const f0=introUpdate;introUpdate=function(dt){if(intro&&intro.cock&&PSC.on)return psCockUpdate(intro,dt);return f0(dt);};}
{const f0=endIntro;endIntro=function(){if(PSC.on)psCockAbort();const r=f0.apply(this,arguments);psAfterToast();return r;};$('introSkip').onclick=function f(){homeFill();if(modelHold()){setTimeout(()=>intro&&f(),200);return;}endIntro();};}
{const f0=finishLanding;finishLanding=function(){const r=f0.apply(this,arguments);psAfterToast();return r;};}
/* ---- Customize: your profession, or a mix of two. Kept on Confirm, dropped on Cancel ---- */
var PSCU={pend:null};
function psCuRender(){const host=$('cuCtl');if(!host)return;host.querySelector('.psCu')?.remove();if(!profile)return;
  const sel=PSCU.pend||(PSCU.pend=psStyles().slice()),d=document.createElement('div');d.className='psCu';
  d.innerHTML=`<h3>Profession</h3><div class="psRow">${PLAYSTYLES.map(S=>`<button class="psChip${sel.length>=2&&!sel.includes(S.id)?' dim':''}" data-ps="${S.id}" aria-pressed="${sel.includes(S.id)}" style="--ac:${psCol(S.id)}" title="${S.desc} · ${psGives(S)}"><i>${psBadge(S.id)}</i>${S.name}</button>`).join('')}</div>`
    +`<p class="psNote">One gives you its whole skill (K). A mix of two gives ${PS_FREE} free points for each instead. When you change it, what the old one gave you goes and your own points stay.</p>`;
  const h=host.querySelector('h3');if(h)host.insertBefore(d,h);else host.prepend(d);}
function psCuCommit(){const s=PSCU.pend;PSCU.pend=null;if(!s||!profile)return;const cur=psStyles();if(s.length===cur.length&&s.every(id=>cur.includes(id)))return;
  if(s.length){psSet(s);setTimeout(()=>toast(`${s.map(id=>PS_BY[id].name).join(' + ')} · ${psWhat()} (K)`,true),60);}
  else setTimeout(()=>toast('Profession not changed: pick one'),60);}
$('cuCtl').addEventListener('click',e=>{const b=e.target.closest('.psChip');if(!b||b.disabled)return;const s=PSCU.pend||(PSCU.pend=psStyles().slice()),id=b.dataset.ps,i=s.indexOf(id);
  if(i>=0)s.splice(i,1);else if(s.length<2)s.push(id);else{const n=$('cuCtl').querySelector('.psNote');if(n){n.classList.remove('shake');void n.offsetWidth;n.classList.add('shake');}return;}
  try{sfx('pick');}catch(e){}psCuRender();});
{const f0=custOpen;custOpen=function(){const r=f0.apply(this,arguments);PSCU.pend=null;psCuRender();return r;};$('custBtn').onclick=custOpen;}
{const f0=custClose;custClose=function(ok){if(ok)psCuCommit();else PSCU.pend=null;return f0.apply(this,arguments);};$('cuOk').onclick=()=>custClose(true);$('cuCancel').onclick=()=>custClose(false);}
