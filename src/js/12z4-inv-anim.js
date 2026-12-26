/* ---------- opening the inventory (I) is something your character does ----------
   First person (the user's script): his right hand opens and lets go of whatever it held, which tumbles away to the right; the same hand,
   in view all the time, moves over to the right end of the hotbar's top edge while the left one comes in from the left of the screen to the
   left end (your open and grab gloves, models/glove_open|grab, blender/gloves). They grab it together, press down a touch, and pull it up:
   the hotbar rises with the inventory under it, both hands on it until it's nearly up; then they let go and drop away, each to its own side.
   With nothing in hand the right one comes up from the lower right instead. Closing: both catch the bar on its way down, see it home and let
   go; the right hand goes down and comes back with the tool. The hands are drawn on their own little canvas above the page (INVH.cv), so
   they can sit in front of the hotbar; the tool's drop and pick-up move the view model itself (invaVMProj, called just before it's drawn).
   No hitch (the user's rule): everything the first opening needs (this canvas, the character picture's, their shaders, the slots) is made beforehand,
   a piece at a time at quiet moments (invWarmTick), and nothing is made while it plays.
   Third person (and how others will see you, through st.inv): a sack pops up in front of him and he digs in it with both
   hands until the inventory closes. INVA.k is that sack's 0..1 */
var INVA={k:0,want:false,wt:0,k0:0};
function invaFirst(){return !!(typeof fp!=='undefined'&&fp&&!fp.tp&&!fp.inRocket&&!fp.dive&&!fp.hs&&!intro);}
/* ---- first person ---- */
var INVH={cv:null,r:null,sc:null,cam:null,hands:null,geo:{},wrist:{},raf:0,seq:null,vm:null,frozen:[],tid:0,size:''};
const D2R=Math.PI/180,INVH_POSE={open:{p:0,r:30},grab:{p:-20,r:35}},INVH_D=.5,INVH_DROP=.42,INVH_PICK=.3;
function invhGeo(sc){let g=null;sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!g){g=floatGeo(o.geometry.clone());g.applyMatrix4(o.matrixWorld);g.computeVertexNormals();}});return g;}
loadModel('glove_open','glove_open.json',sc=>{INVH.geo.open=invhGeo(sc);});
loadModel('glove_grab','glove_grab.json',sc=>{INVH.geo.grab=invhGeo(sc);});
/* the overlay: a transparent canvas over everything (hotbar included), its own small renderer, a camera like the view model's */
function invhSetup(){if(INVH.r)return true;if(!INVH.geo.open||!INVH.geo.grab||typeof drawnMat!=='function')return false;
  const cv=document.createElement('canvas');cv.id='invHandsCv';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9;pointer-events:none;display:none';document.body.appendChild(cv);
  let r;try{r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){cv.remove();return false;}
  r.setClearColor(0x000000,0);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.01,10);sc.add(cam);
  const white=drawnMat('#fffdf3',.14),ink=penMat(.0055),armM=drawnMat(fpArmRgb()),armInk=penMat(.0050);INVH.armM=armM;
  /* where each pose's wrist (the cuff) is, in the hand's own frame: the middle of the lowest few millimetres of the glove */
  const _m=new THREE.Matrix4(),_v=new V3();
  for(const pn of['open','grab']){const q=INVH_POSE[pn],P=new THREE.Object3D();P.rotation.order='ZXY';P.rotation.set(q.p*D2R,0,q.r*D2R);P.updateMatrix();
    _m.copy(P.matrix).multiply(new THREE.Matrix4().makeRotationY(Math.PI));const A=INVH.geo[pn].attributes.position,pts=[];let lo=1e9;
    for(let k=0;k<A.count;k++){_v.fromBufferAttribute(A,k).applyMatrix4(_m);pts.push(_v.clone());lo=Math.min(lo,_v.y);}
    const low=pts.filter(p=>p.y<lo+.03);INVH.wrist[pn]=low.reduce((a,p)=>a.add(p),new V3()).divideScalar(low.length).add(new V3(0,.012,0));}
  INVH.hands=[0,1].map(i=>{const H=new THREE.Group(),Mir=new THREE.Group();Mir.scale.x=i?-1:1;H.add(Mir);const P={};
    for(const pn of['open','grab']){const q=INVH_POSE[pn],G=new THREE.Group();G.rotation.order='ZXY';G.rotation.set(q.p*D2R,0,q.r*D2R);const M=new THREE.Group();M.rotation.y=Math.PI;
      M.add(new THREE.Mesh(INVH.geo[pn],ink),new THREE.Mesh(INVH.geo[pn],white));G.add(M);G.visible=false;Mir.add(G);P[pn]=G;}
    const arm=new THREE.Mesh(invhHose(),armM),ak=new THREE.Mesh(arm.geometry,armInk);arm.add(ak);
    cam.add(H);cam.add(arm);H.traverse(o=>{o.frustumCulled=false;});arm.frustumCulled=ak.frustumCulled=false;
    return {H,Mir,P,arm,side:i?-1:1,pose:'open',at:null};});
  Object.assign(INVH,{cv,r,sc,cam});r.compile(sc,cam);return true;}
/* screen pixels → the overlay camera's space at depth d */
function invhAt(px,py,d=INVH_D){const t=Math.tan(31*D2R);return new V3((px/innerWidth*2-1)*d*t*(innerWidth/innerHeight),(1-py/innerHeight*2)*d*t,-d);}
function invhPx(d=INVH_D){return innerHeight/2/(d*Math.tan(31*D2R));}   /* pixels per unit at depth d */
/* a hose with fixed points that are only moved: HOSE_N rings of HOSE_M along a curve, nothing made anew while it plays */
const HOSE_N=26,HOSE_M=14;
function invhHose(){const g=new THREE.BufferGeometry(),n=(HOSE_N+1)*(HOSE_M+1),ix=[];for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  for(let i=0;i<HOSE_N;i++)for(let j=0;j<HOSE_M;j++){const a=i*(HOSE_M+1)+j,b=a+HOSE_M+1;ix.push(a,a+1,b,b,a+1,b+1);}g.setIndex(ix);return g;}/* facing outwards: the outline round it is its inside */
const _ho=[...Array(6)].map(()=>new V3());
/* along the cubic A,B,C,D, r0 thick at the hand, r1 at the far end */
function invhHoseSet(g,A,B,C,D,r0,r1){const P=g.attributes.position,Q=g.attributes.normal,[p,t,n,b,q]=_ho;n.set(0,0,1);let k=0;
  for(let i=0;i<=HOSE_N;i++){const u=i/HOSE_N,v=1-u,r=r0+(r1-r0)*u;p.set(0,0,0).addScaledVector(A,v*v*v).addScaledVector(B,3*v*v*u).addScaledVector(C,3*v*u*u).addScaledVector(D,u*u*u);
    t.set(0,0,0).addScaledVector(q.subVectors(B,A),v*v).addScaledVector(q.subVectors(C,B),2*v*u).addScaledVector(q.subVectors(D,C),u*u).normalize();if(!i&&Math.abs(t.z)>.9)n.set(0,1,0);b.crossVectors(t,n).normalize();n.crossVectors(b,t).normalize();
    for(let j=0;j<=HOSE_M;j++){const a=j/HOSE_M*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=n.x*c+b.x*s,y=n.y*c+b.y*s,z=n.z*c+b.z*s;P.setXYZ(k,p.x+x*r,p.y+y*r,p.z+z*r);Q.setXYZ(k++,x,y,z);}}
  P.needsUpdate=Q.needsUpdate=true;}
/* how big his gloves are on screen: about as big as they look holding a tool, never wider than the hotbar has room for */
function invhSize(hb){return Math.max(96,Math.min(innerHeight*.235,innerWidth*.34,(hb.width||340)*.66));}
/* one hand: its glove centred on screen point (px,py), in a pose, gpx pixels tall, stretched sq, tilted rz (outwards +). Its rubber-hose arm runs out of the cuff
   and round to (sx,sy), off the bottom of the screen on its own side; the longer it stretches the thinner it gets */
const _hh=[...Array(6)].map(()=>new V3());
function invhHand(h,px,py,pose,gpx,sq,rz,sx,sy){const s=gpx/(.27*invhPx()),[w,S,d,B,C]=_hh;h.at=[px,py,sx,sy];
  if(h.pose!==pose){h.P[h.pose].visible=false;h.pose=pose;}h.P[pose].visible=true;h.H.visible=true;
  h.H.position.copy(invhAt(px,py));const wd=s/Math.sqrt(sq);h.H.scale.set(wd,s*sq,wd);const a=-(rz||0)*h.side,ca=Math.cos(a),sa=Math.sin(a);h.H.rotation.z=a;
  const W=INVH.wrist[pose],x=W.x*h.side*wd,y=W.y*s*sq;w.set(x*ca-y*sa,x*sa+y*ca,W.z*wd).add(h.H.position);S.copy(invhAt(sx,sy,INVH_D+.03));
  const L=w.distanceTo(S),k=Math.max(.72,Math.min(1.12,Math.sqrt(.42/Math.max(.05,L)))),r=.047*s*k;d.set(sa-.12*h.side,-ca,-.05).normalize();
  B.copy(w).addScaledVector(d,L*.38);C.copy(S);C.y+=L*.22;C.x+=(w.x-S.x)*.12;w.addScaledVector(d,-.022*s);
  invhHoseSet(h.arm.geometry,w,B,C,S,r,r*1.25);h.arm.visible=true;}
/* the arms are your character's skin colour (Customize), read each time they're drawn */
function fpArmCol(){return (typeof TOON!=='undefined'&&TOON.cfg.lskin)||'#28272b';}
/* for the hand-drawn material (drawnMat), which goes to the screen as it is: the colour exactly as chosen */
var _fpRgb=null;function fpArmRgb(){return (_fpRgb||(_fpRgb=new THREE.Color())).set(fpArmCol()).convertLinearToSRGB();}
function invhHide(){if(INVH.hands)for(const h of INVH.hands){h.H.visible=false;h.arm.visible=false;h.at=null;}if(INVH.cv)INVH.cv.style.display='none';}
function invhDraw(){if(INVH.armM)INVH.armM.uniforms.uCol.value.copy(fpArmRgb());const r=INVH.r,q=Math.min(2,devicePixelRatio||1,Math.max(1,renderer.getPixelRatio()),Math.max(1,2560/innerWidth))/* no finer than the game itself, nor than a big screen needs */,k=innerWidth+'x'+innerHeight+'x'+q;if(INVH.size!==k){INVH.size=k;r.setPixelRatio(q);r.setSize(innerWidth,innerHeight,false);INVH.cam.aspect=innerWidth/innerHeight;INVH.cam.updateProjectionMatrix();}
  if(INVH.cv.style.display!=='block')INVH.cv.style.display='block';r.render(INVH.sc,INVH.cam);}
/* the tool in your hand (a view model other than the arms and the water-shot hand), its gloves, and where its hands are on screen */
/* what he's holding: g its view model, it = the thing itself, gl = the gloves and arms on it (hidden while the hands of this canvas stand in for them), at = [right, left]:
   where on the page a glove of it shows, or null. userData.fpHand marks a hand and all that's in it, userData.vmThing a thing that sits inside such a hand (12s5, 12v4) */
function invhHeld(){if(typeof vmCam==='undefined')return null;for(const g of vmCam.children){if(!g.visible||g===VMSM.g||(typeof FPA!=='undefined'&&FPA.arms.includes(g))||(typeof WGUN!=='undefined'&&g===WGUN.vm))continue;
    const H={g,it:[],gl:[],at:[null,null]},b=new THREE.Box3();vmCam.updateMatrixWorld(true);
    const walk=(o,hand,thing)=>{if(!o.visible)return;if(o.userData.vmThing){hand=false;thing=true;}else if(o.userData.fpHand&&!thing)hand=true;
      if(o.isMesh){(hand?H.gl:H.it).push(o);if(hand&&o.material!==ARM_M&&o.material.side!==THREE.BackSide&&!b.setFromObject(o).isEmpty()){const n=b.getCenter(new V3()).project(vmCam),i=n.x>0?0:1;if(!H.at[i])H.at[i]=[(n.x+1)/2*innerWidth,(1-n.y)/2*innerHeight];}}
      for(const c of o.children)walk(c,hand,thing);};
    walk(g,false,false);return H;}return null;}
/* the middle of the thing itself (camera space): it tumbles about that */
function invhCentre(H){const b=new THREE.Box3(),q=new THREE.Box3();H.g.updateWorldMatrix(true,true);for(const o of H.it)b.union(q.setFromObject(o));return b.isEmpty()?new V3(.25,-.25,-.5):vmCam.worldToLocal(b.getCenter(new V3()));}
/* ---- the sequence ---- */
/* both hands' ways in and out, for the hotbar as it is now (hb): the grip points over its top edge near each end, and where each arm comes from */
function invhPts(hb,g){const H=innerHeight,cx=hb.left+hb.width/2,o=Math.max(g*.52,hb.width*.40);return{grip:[[cx+o,hb.top+g*.10],[cx-o,hb.top+g*.10]],root:[[cx+o+H*.62,H*1.22],[cx-o-H*.62,H*1.22]]};}
const INVH_Q={let:.055,held:.13,reach:.27,grab:.075,pull:.29,off:.27};   /* seconds: his hand opens, sets off for the bar, gets there, grips and presses, pulls it up, drops away */
function invaOpen(){if(!invaFirst()||!invhSetup()){if(invaFirst()){const H=invhHeld();if(H)invhVM('away',H);}requestAnimationFrame(()=>document.body.classList.add('invopen'));return;}
  const was=INVH.hands.map(h=>h.at);invhCancel(true);clearTimeout(INVH.tid);INVH.tid=0;
  /* opened again before the tool was back in hand: it stays away and the hands come up from below */
  const away=INVH.vm&&INVH.vm.mode==='away';if(INVH.vm&&INVH.vm.mode==='pick'){invhGlovesBack();INVH.vm=null;}
  const now=performance.now(),H=away?null:invhHeld(),at=H?H.at:[null,null];
  if(H){invhVM('drop',H);INVH.vm.dt0=INVH_Q.let;try{noise(.18,1300,.8,.05,'bandpass',INVH_Q.let);tone(520,240,.22,'triangle',.03,INVH_Q.let);noise(.14,260,.8,.07,'lowpass',.42);}catch(e){}}
  const hb=$('hotbar').getBoundingClientRect(),g=invhSize(hb),W=innerWidth,h=innerHeight,{grip,root}=invhPts(hb,g),up=!!(was[0]&&was[1]);
  /* where each hand starts: where it is if they're still up; at the glove that holds the thing, if you see it there (that one lets go first); else the right one comes
     from below the lower right, the left one from off the left side of the screen */
  const lx=Math.max(-g*.7,grip[1][0]-h*1.05),low=y=>Math.min(h-g*.18,y);
  const start=[was[0]||(at[0]?[Math.min(W-g*.2,Math.max(at[0][0],grip[0][0]-g*.2)),low(at[0][1]),...root[0]]:[Math.min(W+g*.7,grip[0][0]+h*.55),h+g*.75,root[0][0]+h*.1,root[0][1]]),
    was[1]||(at[1]?[Math.max(g*.2,Math.min(at[1][0],grip[1][0]+g*.2)),low(at[1][1]),...root[1]]:[lx,h*.80,lx-h*.42,h*1.08])];
  INVH.seq={mode:'open',t0:now,start,from:[!was[0]&&!!at[0],!was[1]&&!!at[1]],held:!!H,quick:up,stage:0,rel:null,g};invhStep(now);}
function invaClose(){const S=INVH.seq,was=INVH.hands?INVH.hands.map(h=>h.at):[null,null],opened=!S||S.mode!=='open'||S.stage>=2;invhCancel(true);if(!invaFirst())return;
  /* the inventory slides down; the hands catch its bar on the way and see it home; then the right one comes back up with the tool */
  if(INVH.hands){const hb=$('hotbar').getBoundingClientRect(),g=invhSize(hb),h=innerHeight,{grip,root}=invhPts(hb,g);
    INVH.seq={mode:'close',t0:performance.now(),start:[0,1].map(i=>was[i]||[grip[i][0]+(i?-1:1)*h*.30,h+g*.7,root[i][0],root[i][1]]),skip:opened?0:.36,stage:0,g};invhLoop();}
  const H=invhHeld();if(!H){INVH.vm=null;invhGlovesBack();return;}const mid=INVH.vm;if(!mid||mid.mode!=='away')invhVM('away',H);clearTimeout(INVH.tid);
  INVH.tid=setTimeout(()=>{INVH.tid=0;invhPick();},opened?540:200);}
function invhPick(){const H=invhHeld();if(!H){INVH.vm=null;invhGlovesBack();return;}invhGlovesBack();invhVM('pick',H);try{noise(.14,1500,.8,.04,'bandpass');tone(300,520,.12,'triangle',.03,.16);}catch(e){}}
function invhBar(tf,tr){const s=$('hotbar').style;if(s.transform!==tf)s.transform=tf;if(s.transition!==tr)s.transition=tr;}
function invhCancel(keepVM){const S=INVH.seq;INVH.seq=null;cancelAnimationFrame(INVH.raf);INVH.raf=0;invhHide();if($('hotbar'))invhBar('','');
  if(S&&S.mode==='open'&&S.stage<2&&!$('inv').hidden)document.body.classList.add('invopen');}
function invhVM(mode,H){const prev=INVH.vm;const c=invhCentre(H);INVH.vm={mode,t0:performance.now(),g:H.g,c,dir:c.x<-.06?-1:1,gl:(prev&&prev.gl||[]).concat(H.gl)};
  if(mode!=='pick')for(const o of H.gl)o.visible=false;}
function invhGlovesBack(){const S=INVH.vm;if(S)for(const o of S.gl)o.visible=true;}
const invhEase=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,invhMix=(a,b,k)=>a+(b-a)*k;
function invhLoop(){INVH.raf=requestAnimationFrame(invhStep);}
function invhStep(now){INVH.raf=0;const S=INVH.seq;if(!S||!INVH.hands)return;const t=INVH.tFix!=null?INVH.tFix:Math.max(0,(now-S.t0)/1000),hb=$('hotbar').getBoundingClientRect(),g=S.g,{grip,root}=invhPts(hb,g),H=innerHeight,on=S.mode==='open'?invhOpenAt(S,t,hb,g,grip,root,H):invhCloseAt(S,t+S.skip,hb,g,grip,root,H);
  if(!on){INVH.seq=null;invhHide();invhBar('','');return;}invhDraw();INVH.raf=requestAnimationFrame(invhStep);}
/* let go of the bar: the fingers spring open, a small hop, then down and away to its own side. u 0..1 */
function invhAway(i,u,rel,g,H){const h=INVH.hands[i],[x,y,sx,sy]=rel,q=Math.pow(u,2.3);invhHand(h,x+h.side*(g*.35*Math.sqrt(u)+H*.20*q),y-H*.075*Math.sin(Math.min(1,u*2.2)*Math.PI)+(H*1.12+g-y)*q,'open',g*(1+.12*Math.sin(Math.min(1,u*3)*Math.PI)),1+.16*Math.sin(Math.min(1,u*2.6)*Math.PI),.30*Math.min(1,u*3),sx+h.side*H*.1*u,sy);}
function invhOpenAt(S,t,hb,g,grip,root,H){const Q=INVH_Q,q=S.quick?.6:1,t0=S.held?Q.held:0,t1=t0+Q.reach*q,t2=t1+Q.grab,t3=t2+Q.pull,t4=t3+Q.off;
  for(const i of[0,1]){const h=INVH.hands[i],[ax,ay,arx,ary]=S.start[i],[gx,gy]=grip[i],[rx,ry]=root[i];
    if(t<t1){/* on the way. A hand that held the thing first flicks open and lets go of it; the other sets off meanwhile */
      const fr=S.from[i],sd=h.side,s0=fr||!i?t0:Math.max(0,t0-.09);
      if(t<s0){const u=t/s0,o=t>=Q.let,k=o?(t-Q.let)/Math.max(.01,s0-Q.let):0,f=o?Math.sin(Math.min(1,k*1.15)*Math.PI*.62):0;
        if(!fr)invhHand(h,ax,ay,'open',g,1,0,arx,ary);else invhHand(h,ax+sd*(g*.30*f-g*.10*Math.sin(Math.min(1,t/Q.let)*Math.PI/2)*(o?1-k:1)),ay-g*.20*f,o?'open':'grab',g,o?1+.24*Math.sin(Math.min(1,k*1.2)*Math.PI):1-.10*Math.sin(t/Q.let*Math.PI),.5*f,arx,ary);}
      else{const u=(t-s0)/(t1-s0),e=u<.75?invhEase(u/.75)*1.035:1.035-.035*invhEase((u-.75)/.25),sp=Math.sin(u*Math.PI),x0=fr?ax+sd*g*.30*.93:ax,y0=fr?ay-g*.20*.93:ay,f0=fr?.46:0;
        invhHand(h,invhMix(x0,gx,e),invhMix(y0,gy,e)-H*(i&&!fr?.13:.09)*sp,u<.84?'open':'grab',g,1+.13*sp,invhMix(f0,0,e)+(i&&!fr?.42:.25)*sp,invhMix(arx,rx,e),invhMix(ary,ry,e));}}
    else if(t<t2){/* gripped: a press down, fingers squashed */const u=(t-t1)/Q.grab;invhHand(h,gx,gy,'grab',g,1-.17*Math.sin(Math.min(1,u*1.25)*Math.PI*.8),0,rx,ry);}
    else if(t<t3){/* pulling: stretched with the effort, on the bar all the way */const u=(t-t2)/Q.pull;invhHand(h,gx,gy,'grab',g,1+.20*Math.exp(-u*3.2)*Math.min(1,u*8),-.05,rx,ry);}
    else{if(!S.rel)S.rel=[0,1].map(j=>[...grip[j],...root[j]]);invhAway(i,Math.min(1,(t-t3)/Q.off),S.rel[i],g,H);}}
  /* the hotbar: pressed down a touch while gripped, then the pull that opens the inventory */
  if(t>=t1&&S.stage<1){S.stage=1;invhBar('translate(-50%,7px)','transform .06s ease-out');try{noise(.05,2600,1,.05,'bandpass');}catch(e){}}
  if(t>=t2&&S.stage<2){S.stage=2;invhBar('','');document.body.classList.add('invopen');try{ctone([[0,190],[.22,560]],{type:'sine',g:.04});noise(.28,1500,.6,.05,'bandpass');}catch(e){}}
  return t<t4&&!$('inv').hidden;}
function invhCloseAt(S,t,hb,g,grip,root,H){const t1=.13,t2=.36,t3=.42,t4=.62;if(!$('inv').hidden)return false;
  for(const i of[0,1]){const h=INVH.hands[i],[ax,ay,arx,ary]=S.start[i],[gx,gy]=grip[i],[rx,ry]=root[i];
    if(S.skip&&!S.rel)S.rel=S.start;
    if(t<t1){const u=t/t1,e=1-Math.pow(1-u,2.2);invhHand(h,invhMix(ax,gx,e),invhMix(ay,gy,e)-H*.05*Math.sin(u*Math.PI),u<.7?'open':'grab',g,1+.14*Math.sin(u*Math.PI),.2*(1-u),invhMix(arx,rx,e),invhMix(ary,ry,e));}
    else if(t<t2){const u=(t-t1)/(t2-t1);invhHand(h,gx,gy,'grab',g,1+.12*Math.exp(-u*5),0,rx,ry);}
    else if(t<t3&&!S.skip){const u=(t-t2)/(t3-t2);invhHand(h,gx,gy+g*.04*Math.sin(u*Math.PI),'grab',g,1-.14*Math.sin(u*Math.PI),0,rx,ry);}
    else{if(!S.rel)S.rel=[0,1].map(j=>[...grip[j],...root[j]]);const a=S.skip||t3;invhAway(i,Math.min(1,(t-a)/(t4-t3)),S.rel[i],g,H);}}
  return t<(S.skip?S.skip+t4-t3:t4);}
/* ---- made ready beforehand ----
   What the first opening used to do all at once, in the middle of play, and what you felt as a jerk: two more WebGL canvases, his whole model and picture sent to
   one of them and its shaders built there, all the slots and recipes, and the map's look at the whole side of the planet. invWarmTick (13-loop) does one of
   these at a time while nothing is going on: on the title screen, behind the cockpit's window as a world is made (13p), or when you stand still */
var INVW={i:0,t:0,map:'',busy:0,av:null};
const invwReady=r=>{try{return!(r.info.programs||[]).some(p=>p.isReady&&!p.isReady());}catch(e){return true;}};
const INVW_STEPS=[
  ()=>invhSetup(),
  ()=>{/* the hands drawn once, unseen, in both poses: shapes sent, canvas at its size */if(!INVH.r)return true;if(!invwReady(INVH.r))return false;if(INVH.seq)return true;
    for(const h of INVH.hands)for(const k in h.P)h.P[k].visible=h.H.visible=h.arm.visible=true;invhDraw();for(const h of INVH.hands)for(const k in h.P)h.P[k].visible=false;invhHide();return true;},
  ()=>{if(!charR){showChar();cancelAnimationFrame(charRaf);}return true;},
  ()=>{if(!charR||!TOON.tpl)return true;if(!TOON.inv){TOON.inv=newToon();charScene.add(TOON.inv.root);charFig.visible=false;}return true;},
  ()=>{if(charR&&TOON.inv)charR.compile(charScene,charCam);return true;},
  ()=>{if(!charR||!TOON.inv)return true;if(!invwReady(charR))return false;charDraw();return true;},
  ()=>{if($('inv').hidden){hotSig='';renderHot();renderBag();craftGridRender();}return true;},
  /* and the smear behind the head, which the first swing of an axe or pickaxe shows for the first time (12c) */
  ()=>{if(!VMSM.g){VMSM.g=smearMake(false);vmCam.add(VMSM.g);}renderer.compile(VMSM.g,vmCam,vmScene);
    const c=VMSM.g.userData.c,m=c.material,t=renderer.getRenderTarget();c.material=TO.mS;renderer.setRenderTarget(composer.renderTarget1);try{renderer.compile(VMSM.g,vmCam,vmScene);}finally{c.material=m;renderer.setRenderTarget(t);}/* and in the outline's mask */return true;}];
/* the same for your own figure, once there is one (he's made when you first see yourself): his fists and his smear (12s2) */
function invWarmFists(T){const s=renderer.getRenderTarget();try{renderer.setRenderTarget(composer.renderTarget1);if(!T.smear){T.smear=smearMake(true);T.mov.add(T.smear);}renderer.compile(T.smear,camera,scene);const F=lhFists(T);if(F)renderer.compile(F[0],camera,scene);}finally{renderer.setRenderTarget(s);}}
function invWarmTick(dt){INVW.t+=dt;if(INVW.t<.2||window.modelsPending||!$('inv').hidden||INVH.seq||INVH.vm)return;
  const land=LND.on&&LND.ph==='show',still=intro||LND.on||(fp&&!keys.size&&!AXE.chop&&!PICK.mine&&!fp.air&&Math.abs(fp.vy||0)<.01&&!flight);if(!still){INVW.t=Math.min(INVW.t,.2);INVW.still=0;return;}
  INVW.still=(INVW.still||0)+dt;if(!intro&&!LND.on&&INVW.still<.6)return;INVW.t=0;
  if(INVW.i<INVW_STEPS.length){let ok=true;try{ok=INVW_STEPS[INVW.i]();}catch(e){console.warn('inventory warm-up',INVW.i,e);}if(ok!==false||!intro&&++INVW.busy>25){INVW.i++;INVW.busy=0;}return;}
  /* the map: once for every world you come to */
  if(!intro&&fp&&(land||!LND.on)&&!landView()){const k=here()+'|'+R;if(INVW.map!==k){INVW.map=k;try{invMapWarm();}catch(e){console.warn('inventory map',e);}return;}
    const T=TOON.av;if(!LND.on&&T&&T.little&&INVW.av!==T){INVW.av=T;try{invWarmFists(T);}catch(e){console.warn('fists',e);}}}}
function invaSackModel(){const pts=[];for(let i=0;i<=14;i++){const t=i/14,y=t*.34,r=.02+.17*Math.sin(Math.min(1,t*1.15)*Math.PI*.62)*(t>.86?1-(t-.86)*2.4:1)+(t>.92?(t-.92)*1.4:0);pts.push(new THREE.Vector2(Math.max(.01,r),y));}
  const g=new THREE.Group(),body=new THREE.Mesh(new THREE.LatheGeometry(pts,18),toonMat('#b0874f'));g.add(body);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.115,.022,8,20),toonMat('#8a6436'));rim.rotation.x=Math.PI/2;rim.position.y=.335;g.add(rim);
  const hole=new THREE.Mesh(new THREE.CircleGeometry(.1,18),new THREE.MeshBasicMaterial({color:0x1d140b}));hole.rotation.x=-Math.PI/2;hole.position.y=.33;hole.userData.ink=1;g.add(hole);
  const patch=new THREE.Mesh(new THREE.PlaneGeometry(.08,.07),toonMat('#7d5a33'));patch.position.set(.06,.14,.163);patch.rotation.y=.35;g.add(patch);
  inkOut(g);return g;}
function invaOwnK(){const want=!$('inv').hidden&&!invaFirst();if(want!==INVA.want){INVA.want=want;INVA.wt=performance.now();INVA.k0=INVA.k;}
  const u=Math.min(1,(performance.now()-(INVA.wt||0))/250);INVA.k=want?INVA.k0+(1-INVA.k0)*u:INVA.k0*(1-u);return INVA.k;}
/* third person: the sack and the digging arms (called from littleHeld, before the held item is chosen) */
function invaLittle(T,dt,st){const own=T===TOON.av,k=st.inv!==undefined?st.inv:own?invaOwnK():0,U=T.U;
  if(!T.sack){if(!(k>0))return false;T.sack=invaSackModel();T.mov.add(T.sack);}
  const S=LITTLE.S,e=k*k*(3-2*k);T.sack.visible=k>.01;if(!T.sack.visible)return false;
  const pop=Math.min(1,k*1.4),sc=S*(pop<1?pop*(1+.25*Math.sin(pop*Math.PI)):1);T.sack.scale.setScalar(sc);T.sack.position.set(0,-.5*S,.27*S);
  /* both arms reach forward and down into it, digging in turn; he leans over it */
  const t=performance.now()/1000,dg=Math.sin(t*7.5),dg2=Math.sin(t*7.5+Math.PI);
  laCalm(T,e,.1,.3);U.uPiR.value+=(1.25+.2*dg-U.uPiR.value)*e;U.uPiL.value+=(1.25+.2*dg2-U.uPiL.value)*e;U.uAbR.value+=(-.12-U.uAbR.value)*e;U.uAbL.value+=(-.12-U.uAbL.value)*e;
  T.mov.rotation.x+=.42*e;T.sack.rotation.x=-.42*e;T.sack.position.y=-.5*S-.02*S*e;T.sack.rotation.z=.04*Math.sin(t*5)*e;
  return k>.3;}
/* the tool's drop and pick-up, applied to the view model just before it's drawn (13-loop): the tools are vmCam's children and their
   own code sets their pose every frame, so here each visible one's matrix is taken over for this frame only (handed back at
   the start of the next). drop: flicked to the right, tumbling, falling faster and faster out of frame; away: off screen;
   pick: up from the lower right into the hands' usual place, with a little overshoot */
const _ivD=new THREE.Matrix4(),_ivR=new THREE.Matrix4(),_ivT=new THREE.Matrix4();
function invaVMProj(){for(const g of INVH.frozen)g.matrixAutoUpdate=true;INVH.frozen.length=0;const S=INVH.vm;if(!S)return;
  /* closed some other way (the Esc menu): the tool comes back all the same */if(S.mode!=='pick'&&!INVH.tid&&!INVH.seq&&$('inv').hidden){invhPick();if(!INVH.vm)return;return invaVMProj();}
  const t=S.mode==='pick'?(INVH.pFix!=null?INVH.pFix:(performance.now()-S.t0)/1000):INVH.tFix!=null?Math.max(0,INVH.tFix-(S.dt0||0)):Math.max(0,(performance.now()-S.t0)/1000-(S.mode==='drop'?S.dt0||0:0));   /* tFix: tests freeze the sequence at a moment */if(S.mode==='drop'&&t>=INVH_DROP){S.mode='away';}
  if(S.mode==='pick'&&t>=INVH_PICK){INVH.vm=null;return;}
  if(S.mode!=='pick')for(const o of S.gl)o.visible=false;/* their own code shows some of them again every frame */
  for(const g of vmCam.children){if(!g.visible||g===VMSM.g||(typeof FPA!=='undefined'&&FPA.arms.includes(g))||(typeof WGUN!=='undefined'&&g===WGUN.vm))continue;
    g.updateMatrix();const c=g===S.g?S.c:invhCentre({g,it:[g]}),dr=S.dir;
    if(S.mode==='away')_ivD.makeTranslation(0,-60,0);
    else if(S.mode==='drop'){const u=t,f=Math.abs(c.z)/.5;/* distances in proportion to how far in front of the eye it is */_ivR.makeRotationZ(-9*u*dr).multiply(_ivT.makeRotationX(2.2*u));_ivD.makeTranslation(c.x+f*(1.15*u*dr),c.y+f*(1.9*u-7.5*u*u),c.z+.05*u).multiply(_ivR).multiply(_ivT.makeTranslation(-c.x,-c.y,-c.z));}
    else{const u=Math.min(1,t/INVH_PICK),b=1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2),k=1-b;_ivR.makeRotationZ(.8*k*dr);
      const f=Math.abs(c.z)/.5;_ivD.makeTranslation(c.x+.5*k*f*dr,c.y-.5*k*f,c.z).multiply(_ivR).multiply(_ivT.makeTranslation(-c.x,-c.y,-c.z));}
    g.matrix.premultiply(_ivD);g.matrixAutoUpdate=false;INVH.frozen.push(g);}
  if(typeof FPA!=='undefined')FPA.arms.forEach(a=>{a.visible=false;});}
function invaVMDone(){for(const g of INVH.frozen){g.matrixAutoUpdate=true;g.updateMatrix();}INVH.frozen.length=0;}
