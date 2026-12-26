/* ---------- where Play lands, and flying through space until you choose ----------
   profile.playAt = nothing (your own planet, as always), a world's id, or 'space' (stay in the rocket). Chosen on the rocket's screen: the button "Play lands on" (07b draws it and calls PLD.draw,
   PLD.click) and the same choice in the worlds menu (#bigPlay). Creative has its own (another profile).
   At the start (homeEnter, 14) a chosen world you've been to is simply the one that's loaded: the menu's rocket is over it and Play lands there without a cut (PLD.boot).
   PLD.on = you're in the rocket, out in space round the world that's loaded: from Play with 'space', or when the chosen world isn't the one that's loaded (War Zone and The Maze are made anew on arrival, a world
     never seen before, or you came to the menu from somewhere else): then the pilot launches by himself (PLD.go). It's the same cockpit, screen and launch as on the ground:
     PLD.g is the rocket out there (rocketObj gives it to 07), the parked one is hidden, fp stands beside it on the ground. Choosing the world below = PLD.land, the menu's own landing.
     Anything that would put you outside (the window, Unstuck, build mode) is refused; the main menu and a flight end it (PLD.end). */
{
const own=()=>profile.homeBoom&&WORLDS.nhome?'nhome':'home',ANEW=id=>id==='sparta'||id==='maze',V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
PLD.can=id=>id===own()||id!=='home'&&id!=='nhome'&&worldHave(id)&&(profile.level||0)>=(WORLDS[id]?.req||1);
PLD.list=()=>['space',own(),...ORB_ORDER.filter(id=>id!==own()&&PLD.can(id))];
/* what's chosen, if it's still possible; null = your own planet */
PLD.at=()=>{const p=profile.playAt;return!p||(profile.level||0)<1||!homeLeft()?null:p==='space'||PLD.can(p)?p:null;};
PLD.name=id=>id==='space'?'Stay in the rocket':worldName(id);
PLD.set=id=>{profile.playAt=id;saveProfile();try{sfx('pick');}catch(e){}try{renderCock();}catch(e){}};
PLD.boot=()=>{const p=PLD.at();return p&&p!=='space'&&p!==own()&&!ANEW(p)&&been(p)&&WORLDS[p]?p:null;};
/* ================= the choice on the cockpit's screen ================= */
PLD.draw=(x,F,tx,rr,INK,hv)=>{const W=CK_W,L=PLD.list(),cur=PLD.at()||own();tx('PLAY LANDS ON',506,178,F(700,40),'#ffffff');
  const bw=364,bh=Math.min(100,Math.floor((560-(Math.ceil(L.length/2)-1)*10)/Math.ceil(L.length/2)));
  L.forEach((id,i)=>{const X=500+(i%2)*(bw+10),Y=214+(i/2|0)*(bh+10),on=hv==='pl:'+id,me=id===cur;rr(X,Y,bw,bh,22,me?'rgba(255,210,74,.2)':on?'rgba(64,224,160,.24)':'rgba(255,255,255,.07)',me?'#ffd24a':on?'#40e0a0':'rgba(127,246,255,.35)',me||on?6:3);
    const cx=X+50,cy=Y+bh/2,r=Math.min(38,bh*.38),th=id!=='space'&&typeof wmThumb==='function'?wmThumb(id):null;
    if(id==='space'){x.save();x.translate(cx,cy);x.rotate(.6);x.scale(r/30,r/30);x.fillStyle='#ff5a4a';x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(-12,6);x.lineTo(-20,22);x.lineTo(20,22);x.lineTo(12,6);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(0,-30);x.quadraticCurveTo(17,-9,12,18);x.lineTo(-12,18);x.quadraticCurveTo(-17,-9,0,-30);x.fill();x.stroke();x.fillStyle='#4fb8ff';x.beginPath();x.arc(0,-4,6,0,7);x.fill();x.stroke();x.restore();}
    else if(th)x.drawImage(th,cx-r*1.35,cy-r*1.35,r*2.7,r*2.7);else{const c=WORLD_DOT[id]||['#ccc','#666'],g=x.createRadialGradient(cx-10,cy-12,3,cx,cy,r);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();}
    let z=30;x.font=F(700,z);const nm=PLD.name(id);while(z>21&&x.measureText(nm).width>bw-(me?150:112))x.font=F(700,--z);tx(nm,X+98,cy+2,F(700,z),'#ffffff','left',bw-(me?150:112));
    if(me){x.strokeStyle='#ffd24a';x.lineWidth=7;x.beginPath();x.moveTo(X+bw-44,cy);x.lineTo(X+bw-33,cy+11);x.lineTo(X+bw-14,cy-13);x.stroke();}
    CK.btns.push({id:'pl:'+id,X,Y,w:bw,h:bh});});};
PLD.click=k=>{if(k==='play'){PLD.pick=!PLD.pick;renderCock();return true;}if(k.startsWith('pl:')){PLD.pick=false;PLD.set(k.slice(3));return true;}return false;};
{const f0=renderBigScreen;renderBigScreen=function(){const r=f0.apply(this,arguments);let el=$('bigPlay');if(!el){el=document.createElement('label');el.id='bigPlay';el.innerHTML='<span>Play lands on</span><select></select>';$('bigCust').before(el);
    const s=el.querySelector('select');s.onchange=()=>PLD.set(s.value);for(const n of['keydown','keyup'])s.addEventListener(n,e=>{if(e.code!=='Escape')e.stopPropagation();});}
  el.hidden=!homeLeft()||(profile.level||0)<1;const s=el.querySelector('select'),h=PLD.list().map(id=>`<option value="${id}">${esc(PLD.name(id))}</option>`).join('');if(s._h!==h){s._h=h;s.innerHTML=h;}s.value=PLD.at()||own();return r;};}
/* ================= Play ================= */
const play0=playFromTitle;
playFromTitle=function(){const p=PLD.at(),I=intro;
  if(!p||p!=='space'&&p===here()||!I||!I.menu||I.first||I.cock||psNeed())return play0.apply(this,arguments);
  if(playHold(playFromTitle)||playWait())return;const W=wreckInfo();if(!W||!W.ok||!(I.rk&&I.rk.getObjectByName('Hull')))return play0.apply(this,arguments);
  const l=$('lostCard');if(l)l.hidden=true;$('title').hidden=true;document.body.classList.remove('title');try{tiCredClose();}catch(e){}
  PLD.want={go:p==='space'?null:p};psCockStart(()=>{});};
/* the first Play's flight to the porthole (13j) ends here instead of in its own scene */
{const f0=psGoInside;psGoInside=function(){if(!PLD.want)return f0.apply(this,arguments);const w=PLD.want;PLD.want=null;PSC.on=false;document.body.classList.remove('pscock');
  try{enter(w.go);}catch(e){console.error('space',e);PLD.end();if(intro){intro.cock=null;endIntro({quiet:true});}else if(fp&&fp.inRocket)exitRocketQuiet();}
  const f=psFadeEl();setTimeout(()=>{f.style.transition='opacity .7s';f.style.opacity=0;},90);setTimeout(()=>{f.style.transition='';},900);};}
const TILT=.42,_a=V(),_b=V(),_c=V(),_m=new THREE.Matrix4();
/* a round track over the planet, clear of the other worlds */
const track=P=>{const rr=Math.max(R*3.4,R+34),B=skyBalls(here(),null);let best=null,bq=-1e9;for(let i=0;i<16;i++){const ax=basisAt(P)[0].applyAxisAngle(P,i*Math.PI/8);let q=1e9;for(let k=0;k<20;k++){_a.copy(P).applyAxisAngle(ax,k*.12).multiplyScalar(rr);for(const o of B)q=Math.min(q,_a.distanceTo(o.c)-o.r);}
    q=Math.min(q,60);/* rather with the sun on the side you see */q+=_a.copy(P).applyAxisAngle(ax,.5).dot(sunDir)*6;if(q>bq){bq=q;best=ax;}}return{rr,ax:best};};
const enter=go=>{const I=intro,W=wreckInfo();homeFill();scene.remove(I.g,I.ast,I.fx);I.parts.forEach(p=>p.m.material.dispose());intro=null;document.body.classList.remove('intro','rkTrans');
  let spot=W.P.clone().applyAxisAngle(basisAt(W.P)[1],2.6/R);if(waterDist(spot)<.3){const s=nearestShore(spot,1);if(s)spot=s;}enterFP(spot,W.P.clone().multiplyScalar(R+1.2));fp.y=groundH(spot);
  const g=new THREE.Group(),rk=rocketModel('intact'),fl=new THREE.Mesh(CONE,addM(0xff8a2a,2.2));fl.position.y=-.38;fl.rotation.x=Math.PI;fl.userData.keep=1;rk.add(fl);swapMyRocket(rk);g.add(rk);scene.add(g);
  Object.assign(PLD,{on:true,g,I:{rk,flame:fl},st:state,k:0,t:0,W,go,busy:false,pick:false,...track(W.P)});place(0);
  enterRocketNow();if(!rkInside)throw new Error('no cockpit');
  if(go){RI.tr=null;RI.deck=0;RI.seat='pilot';rkInside.yaw=0;rkInside.pitch=-.1;setTimeout(()=>{if(PLD.on&&rkInside&&PLD.go){const d=PLD.go;PLD.go=null;launchTo(d);}},1300);}
  renderCock();};
/* where it is: nose the way it flies, the window towards the planet and the stars beside it */
const place=dt=>{const P=PLD;P.t+=dt;P.k+=dt*Math.min(.02,1.6/P.rr);const u=_a.copy(P.W.P).applyAxisAngle(P.ax,P.k),t=_b.crossVectors(P.ax,u).normalize();
  const z=_c.crossVectors(t,u).normalize().multiplyScalar(Math.sin(TILT)).addScaledVector(u,-Math.cos(TILT)).normalize(),x=V().crossVectors(t,z);
  P.g.quaternion.setFromRotationMatrix(_m.makeBasis(x,t,z));P.g.rotateZ(.02*Math.sin(P.t*.6));P.g.position.copy(u).multiplyScalar(P.rr+.35*Math.sin(P.t*.5));P.g.updateMatrixWorld(true);};
/* specks that stream past, so you see that you're moving */
const dust=()=>{const N=90,p=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*6.283,r=2.2+Math.random()*9;p[i*3]=Math.cos(a)*r;p[i*3+1]=Math.random()*24-12;p[i*3+2]=Math.sin(a)*r;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uH:{value:600}},
    vertexShader:'uniform float uT,uH;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*2.6*(1.+.5*fract(p.x*7.))+12.,24.)-12.;vA=smoothstep(12.,8.,abs(p.y));vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(uH*.022/max(.2,-q.z),1.,7.);}',
    fragmentShader:'varying float vA;void main(){float r=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(vec3(.75,.88,1.),smoothstep(1.,.1,r)*.55*vA);}'});const o=new THREE.Points(G,m);o.frustumCulled=false;o.raycast=()=>{};return o;};
const tick=dt=>{const P=PLD;if(!P.on||flight)return;if(state!==P.st||!fp||!rkInside){P.end();return;}place(dt);FILM.lit=1;if(!P.du)P.du=dust();if(P.du.parent!==P.g)P.g.add(P.du);const U=P.du.material.uniforms;U.uT.value=P.t;U.uH.value=innerHeight*renderer.getPixelRatio()/2;
  const o=objs.items.get(P.W.k);if(o)o.visible=false;P.I.flame.visible=true;P.I.flame.scale.y=1.02+.1*Math.sin(P.t*2.3)+(ENG.cine&&ENG.cine.t>ENG_RUN?.4:0);PLM.tick(P.I,dt);};
{const u0=updateCamera;updateCamera=function(dt){safe(tick,Math.min(dt,.05));return u0(dt);};}
PLD.end=()=>{if(!PLD.on)return;PLD.on=false;PLD.go=null;FILM.lit=0;scene.remove(PLD.g);const du=PLD.du;if(du){du.geometry.dispose();du.material.dispose();PLD.du=null;}const o=PLD.st===state&&objs.items.get(PLD.W.k);if(o)o.visible=true;};
/* ================= the same cockpit, out there ================= */
{const f0=rocketObj;rocketObj=function(){return PLD.on?{k:PLD.W.k,o:PLD.g,rec:PLD.W.rec}:f0();};}
{const f0=riTargets;riTargets=function(){const L=f0();return PLD.on?L.filter(q=>q[0]!=='window'):L;};}
{const f0=worldRow;worldRow=function(id){return PLD.on&&id===here()?{ok:true,note:'Land ▶'}:f0(id);};}
{const f0=exitRocket;exitRocket=function(){if(PLD.on)return;return f0.apply(this,arguments);};}
{const f0=exitFP;exitFP=function(){if(PLD.on&&!PLD.busy)return;return f0.apply(this,arguments);};}
{const f0=unstuck;unstuck=function(){if(PLD.on)return toast('Not while you’re in space');return f0.apply(this,arguments);};}
{const f0=upFilm;upFilm=function(from,done){if(PLD.on){if(done)done();return false;}return f0.apply(this,arguments);};}
{const f0=enterWorld;enterWorld=function(){if(PLD.on){if(rkInside)exitRocketQuiet();PLD.end();}return f0.apply(this,arguments);};}
{const f0=startFlight;startFlight=function(){const r=f0.apply(this,arguments);if(flight)PLD.end();return r;};}
/* out of the cockpit and into the menu's own film: with land, straight on to the landing */
const film=land=>{const n=V(0,1,0).applyQuaternion(PLD.g.quaternion),q=PLD.g.quaternion.clone(),z=V(0,0,1).applyQuaternion(q),p=PLD.g.position.clone();PLD.busy=true;try{exitRocketQuiet();exitFP(true);}finally{PLD.busy=false;}PLD.end();
  if(!land){startTitle();return;}startIntro();const I=intro;if(!I)return enterFP();I.menu=true;I.ast.visible=false;I.flame.userData.keep=1;swapMyRocket(I.rk);const h=FILM.ry==null?-.85:FILM.ry;I.rk.position.y=h;I.g.position.copy(p).addScaledVector(n,-h);I.g.quaternion.copy(q);
  const e=p.clone().addScaledVector(z,5.2).addScaledVector(n,2.4).addScaledVector(p.clone().normalize(),2.2);/* if not everything on the ground is ready yet it flies on from right here (titleHold) */I.S0=p.clone();I.C=p.clone().addScaledVector(n,R*3);FILM.on=0;I.cp=e.clone();I.lk=p.clone().addScaledVector(n,.6);camera.position.copy(e);camera.up.copy(p).normalize();camera.lookAt(I.lk);camera.updateMatrixWorld();play0();};
const dark=f=>{const el=psFadeEl();el.style.transition='opacity .25s';el.style.opacity=1;setTimeout(()=>{try{f();}catch(e){console.error('space',e);}el.style.transition='opacity .6s';el.style.opacity=0;setTimeout(()=>{el.style.transition='';},700);},280);};
PLD.land=()=>{if(PLD.on)dark(()=>film(true));};
{const f0=goMainMenu;goMainMenu=function(){if(!PLD.on)return f0.apply(this,arguments);closeMenu();dark(()=>film(false));};}
{const f0=launchTo;launchTo=function(dest){if(!PLD.on||dest!==here())return f0.apply(this,arguments);if(ENG.cine)return false;PLD.go=null;
  if(rkInside&&!rkInside.out&&RI.on&&RI.seat!=='pilot'){RI.dest=dest;renderCock();try{tone(880,880,.07,'triangle',.05);tone(1320,1320,.12,'triangle',.05,.08);}catch(e){}toast(`${worldName(dest)} it is · sit in the pilot's chair to land`,true);return true;}
  RI.dest=null;saveProfile();rkDest=dest;playEngine(PLD.land);renderCock();return true;};}
}
