/* ---------- opening the inventory (I) is something your character does ----------
   First person (the user's script): he flicks whatever tool is in his hand away to the right (it tumbles out of frame), his
   hands open, reach up and grab the top edge of the hotbar (your open and grab gloves, models/glove_open|grab, blender/gloves),
   press down a touch, then yank it up: the hotbar rises and the inventory slides up under it as before. He lets go part way
   and his hands drop back out of view. Closing: the inventory slides down on its own, then his hands come back up from the
   lower right holding the tool. The hands are drawn on their own little canvas above the page (INVH.cv), so they can sit in
   front of the hotbar; the tool's drop and pick-up move the view model itself (invaVMProj, called just before it's drawn).
   Third person (and how others will see you, through st.inv): a sack pops up in front of him and he digs in it with both
   hands until the inventory closes. INVA.k is that sack's 0..1 */
var INVA={k:0,want:false,wt:0,k0:0};
function invaFirst(){return !!(typeof fp!=='undefined'&&fp&&!fp.tp&&!fp.inRocket&&!fp.dive&&!fp.hs&&!intro);}
/* ---- first person ---- */
var INVH={cv:null,r:null,sc:null,cam:null,hands:null,geo:{},wrist:{},raf:0,seq:null,vm:null,frozen:[],tid:0,size:''};
const D2R=Math.PI/180,INVH_POSE={open:{p:0,r:30},grab:{p:-20,r:35}},INVH_D=.5,INVH_DROP=.3,INVH_PICK=.3;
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
  const white=drawnMat('#fffdf3',.14),ink=penMat(.0055),armM=drawnMat(fpArmCol()),armInk=penMat(.0045);INVH.armM=armM;
  /* where each pose's wrist (the cuff) is, in the hand's own frame: the middle of the lowest few millimetres of the glove */
  const _m=new THREE.Matrix4(),_v=new V3();
  for(const pn of['open','grab']){const q=INVH_POSE[pn],P=new THREE.Object3D();P.rotation.order='ZXY';P.rotation.set(q.p*D2R,0,q.r*D2R);P.updateMatrix();
    _m.copy(P.matrix).multiply(new THREE.Matrix4().makeRotationY(Math.PI));const A=INVH.geo[pn].attributes.position,pts=[];let lo=1e9;
    for(let k=0;k<A.count;k++){_v.fromBufferAttribute(A,k).applyMatrix4(_m);pts.push(_v.clone());lo=Math.min(lo,_v.y);}
    const low=pts.filter(p=>p.y<lo+.03);INVH.wrist[pn]=low.reduce((a,p)=>a.add(p),new V3()).divideScalar(low.length).add(new V3(0,.012,0));}
  INVH.hands=[0,1].map(i=>{const H=new THREE.Group(),Mir=new THREE.Group();Mir.scale.x=i?-1:1;H.add(Mir);const P={};
    for(const pn of['open','grab']){const q=INVH_POSE[pn],G=new THREE.Group();G.rotation.order='ZXY';G.rotation.set(q.p*D2R,0,q.r*D2R);const M=new THREE.Group();M.rotation.y=Math.PI;
      M.add(new THREE.Mesh(INVH.geo[pn],ink),new THREE.Mesh(INVH.geo[pn],white));G.add(M);G.visible=false;Mir.add(G);P[pn]=G;}
    const arm=new THREE.Mesh(new THREE.BufferGeometry(),armM),ak=new THREE.Mesh(arm.geometry,armInk);arm.add(ak);
    cam.add(H);cam.add(arm);H.traverse(o=>{o.frustumCulled=false;});arm.frustumCulled=ak.frustumCulled=false;
    return {H,Mir,P,arm,side:i?-1:1,pose:'open'};});
  Object.assign(INVH,{cv,r,sc,cam});r.compile(sc,cam);return true;}
/* screen pixels → the overlay camera's space at depth d */
function invhAt(px,py,d=INVH_D){const t=Math.tan(31*D2R);return new V3((px/innerWidth*2-1)*d*t*(innerWidth/innerHeight),(1-py/innerHeight*2)*d*t,-d);}
function invhPx(d=INVH_D){return innerHeight/2/(d*Math.tan(31*D2R));}   /* pixels per unit at depth d */
/* one hand: its glove centred on screen point (px,py), in a pose, sized from the hotbar; its rubber-hose arm runs from the cuff
   down to a shoulder below the screen, bending outwards a little */
function invhHand(h,px,py,pose,sq=1){const hb=$('hotbar').getBoundingClientRect(),gpx=Math.max(70,(hb.height||60)*1.55),s=gpx/(.3*invhPx());
  if(h.pose!==pose){h.P[h.pose].visible=false;h.pose=pose;}h.P[pose].visible=true;h.H.visible=true;
  h.H.position.copy(invhAt(px,py));h.H.scale.set(s,s*sq,s);
  const w=INVH.wrist[pose].clone();w.x*=h.side;w.multiply(h.H.scale).add(h.H.position);
  const S=new V3(.13*h.side,-.42,-.2),m=w.clone().lerp(S,.5),dir=w.clone().sub(S);const dist=dir.length();dir.divideScalar(dist||1);
  const out=new V3(.8*h.side,-.5,.3);out.addScaledVector(dir,-out.dot(dir)).normalize();m.addScaledVector(out,.03+Math.max(0,.5-dist)*.25);
  const g=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(w.clone().addScaledVector(dir,.006),m,S),20,.0105,8,false),a=h.arm;a.visible=true;
  if(!a.geometry.attributes.position){a.geometry.dispose();a.geometry=g;a.children[0].geometry=g;return;}
  for(const k of['position','normal']){a.geometry.attributes[k].array.set(g.attributes[k].array);a.geometry.attributes[k].needsUpdate=true;}g.dispose();}
/* the arms are your character's skin colour (Customize), read each time they're drawn */
function fpArmCol(){return (typeof TOON!=='undefined'&&TOON.cfg.lskin)||'#28272b';}
function invhHide(){if(INVH.hands)for(const h of INVH.hands){h.H.visible=false;h.arm.visible=false;}if(INVH.cv)INVH.cv.style.display='none';}
function invhDraw(){if(INVH.armM)INVH.armM.uniforms.uCol.value.set(fpArmCol());const r=INVH.r,q=Math.min(2,devicePixelRatio||1,Math.max(1,renderer.getPixelRatio()))/* no finer than the game itself */,k=innerWidth+'x'+innerHeight+'x'+q;if(INVH.size!==k){INVH.size=k;r.setPixelRatio(q);r.setSize(innerWidth,innerHeight,false);INVH.cam.aspect=innerWidth/innerHeight;INVH.cam.updateProjectionMatrix();}
  INVH.cv.style.display='block';r.render(INVH.sc,INVH.cam);}
/* the tool in your hand (a view model other than the arms and the water-shot hand), its gloves, and where its hands are on screen */
function invhHeld(){if(typeof vmCam==='undefined')return null;for(const g of vmCam.children){if(!g.visible||(typeof FPA!=='undefined'&&FPA.arms.includes(g))||(typeof WGUN!=='undefined'&&g===WGUN.vm))continue;
    const gl=[];g.traverse(o=>{if(o!==g&&(o.userData.fpHand||o.userData.fist))gl.push(o);});return {g,gl};}return null;}
function invhGlovePx(gl){const out=[];vmCam.updateMatrixWorld(true);for(const o of gl){o.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(o);if(b.isEmpty())continue;
    const c=b.getCenter(new V3()),n=c.clone().project(vmCam);out.push([(n.x+1)/2*innerWidth,(1-n.y)/2*innerHeight]);}return out;}
function invhCentre(g){g.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(g);return b.isEmpty()?new V3(.25,-.25,-.5):vmCam.worldToLocal(b.getCenter(new V3()));}
/* ---- the sequence ---- */
function invaOpen(){if(!invaFirst()||!invhSetup()){if(invaFirst()){const H=invhHeld();if(H)invhVM('away',H);}requestAnimationFrame(()=>document.body.classList.add('invopen'));return;}
  invhCancel(true);clearTimeout(INVH.tid);INVH.tid=0;
  /* opened again before the tool was back in hand: it stays away and the hands come up from below */
  const away=INVH.vm&&INVH.vm.mode==='away';if(INVH.vm&&INVH.vm.mode==='pick'){invhGlovesBack();INVH.vm=null;}
  const now=performance.now(),H=away?null:invhHeld();let from=null;
  if(H){from=invhGlovePx(H.gl);invhVM('drop',H);try{noise(.18,1300,.8,.05,'bandpass');tone(520,240,.22,'triangle',.03);noise(.14,260,.8,.07,'lowpass',.32);}catch(e){}}
  const hb=$('hotbar').getBoundingClientRect(),gx=[hb.left+hb.width*.8,hb.left+hb.width*.2];
  /* where each hand starts: where it held the tool (right hand first), or below the bottom of the screen under its grip */
  const start=[0,1].map(i=>from&&from.length?(from.length>1?from.slice().sort((a,b)=>b[0]-a[0])[i]:[from[0][0]+(i?-90:30),from[0][1]+(i?20:0)]):[gx[i]+(i?-60:60),innerHeight+90]);
  INVH.seq={t0:now,start,held:!!H,stage:0,rel:null};invhLoop();}
function invaClose(){const S=INVH.seq;invhCancel(true);if(!invaFirst())return;
  /* the inventory slides down by itself; once it's gone, the hands come back up from the lower right with the tool */
  const H=invhHeld();if(!H){INVH.vm=null;invhGlovesBack();return;}invhVM('away',H);clearTimeout(INVH.tid);
  INVH.tid=setTimeout(()=>{const H2=invhHeld();if(!H2){INVH.vm=null;invhGlovesBack();return;}invhGlovesBack();invhVM('pick',H2);try{noise(.14,1500,.8,.04,'bandpass');tone(300,520,.12,'triangle',.03,.16);}catch(e){}},430);}
function invhCancel(keepVM){const S=INVH.seq;INVH.seq=null;cancelAnimationFrame(INVH.raf);INVH.raf=0;invhHide();const hb=$('hotbar');if(hb)hb.style.transform='';
  if(S&&S.stage<2&&!$('inv').hidden)document.body.classList.add('invopen');}
function invhVM(mode,H){const prev=INVH.vm;INVH.vm={mode,t0:performance.now(),g:H.g,c:invhCentre(H.g),gl:(prev&&prev.gl||[]).concat(H.gl)};
  if(mode!=='pick')for(const o of H.gl)o.visible=false;}
function invhGlovesBack(){const S=INVH.vm;if(S)for(const o of S.gl)o.visible=true;}
const invhEase=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function invhLoop(){INVH.raf=requestAnimationFrame(invhStep);}
function invhStep(now){{INVH.raf=0;const S=INVH.seq;if(!S||!INVH.hands)return;const t=INVH.tFix!=null?INVH.tFix:(now-S.t0)/1000,hbEl=$('hotbar'),hb=hbEl.getBoundingClientRect(),[R,L]=INVH.hands;
    const tR0=S.held?.1:0,tR1=tR0+.3,tG1=tR1+.1,tP1=tG1+.17,tE=tP1+.4,gpx=Math.max(70,(hb.height||60)*1.55);
    /* the grip points: over the hotbar's top edge, a fifth of the way in from each end; the glove's centre a little under the edge */
    const grip=[[hb.left+hb.width*.8,hb.top+gpx*.16],[hb.left+hb.width*.2,hb.top+gpx*.16]];
    for(const i of[0,1]){const h=INVH.hands[i],[sx,sy]=S.start[i],[gx2,gy2]=grip[i];
      if(t<tR0){invhHand(h,sx,sy,'open',1+.08*Math.sin(t/tR0*Math.PI));}
      else if(t<tR1){const u=invhEase((t-tR0)/(tR1-tR0)),arc=Math.sin(u*Math.PI)*-40;invhHand(h,sx+(gx2-sx)*u,sy+(gy2-sy)*u+arc,u<.82?'open':'grab');}
      else if(t<tG1){const u=(t-tR1)/(tG1-tR1);invhHand(h,gx2,gy2+5*Math.sin(Math.min(1,u*1.6)*Math.PI/2),'grab',1-.06*Math.sin(u*Math.PI));}
      else if(t<tP1){invhHand(h,gx2,hb.top+gpx*.16-3,'grab',1.05);}
      else{if(!S.rel)S.rel=[[0,0],[0,0]];if(!S.rel[i][1])S.rel[i]=[gx2,hb.top+gpx*.16];const u=t-tP1,[rx,ry]=S.rel[i];
        invhHand(h,rx+h.side*90*u,ry-260*u+4800*u*u,'open');}}
    /* the hotbar: pressed down a touch while gripped, then the yank that opens the inventory */
    if(t>=tR1&&t<tG1){hbEl.style.transform='translateX(-50%) translateY(5px)';if(S.stage<1){S.stage=1;try{noise(.05,2600,1,.05,'bandpass');}catch(e){}}}
    if(t>=tG1&&S.stage<2){S.stage=2;hbEl.style.transform='';document.body.classList.add('invopen');try{ctone([[0,190],[.22,560]],{type:'sine',g:.04});noise(.28,1500,.6,.05,'bandpass');}catch(e){}}
    if(t>=tE||$('inv').hidden){if(S.stage<2&&!$('inv').hidden)document.body.classList.add('invopen');INVH.seq=null;invhHide();return;}
    invhDraw();INVH.raf=requestAnimationFrame(invhStep);}}
/* third person: the sack and the digging arms (called from littleHeld, before the held item is chosen) */
var INV_SACK_G=null;
function invaSackModel(){const pts=[];for(let i=0;i<=14;i++){const t=i/14,y=t*.34,r=.02+.17*Math.sin(Math.min(1,t*1.15)*Math.PI*.62)*(t>.86?1-(t-.86)*2.4:1)+(t>.92?(t-.92)*1.4:0);pts.push(new THREE.Vector2(Math.max(.01,r),y));}
  const g=new THREE.Group(),body=new THREE.Mesh(new THREE.LatheGeometry(pts,18),toonMat('#b0874f'));g.add(body);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.115,.022,8,20),toonMat('#8a6436'));rim.rotation.x=Math.PI/2;rim.position.y=.335;g.add(rim);
  const hole=new THREE.Mesh(new THREE.CircleGeometry(.1,18),new THREE.MeshBasicMaterial({color:0x1d140b}));hole.rotation.x=-Math.PI/2;hole.position.y=.33;hole.userData.ink=1;g.add(hole);
  const patch=new THREE.Mesh(new THREE.PlaneGeometry(.08,.07),toonMat('#7d5a33'));patch.position.set(.06,.14,.163);patch.rotation.y=.35;g.add(patch);
  inkOut(g);return g;}
function invaOwnK(){const want=!$('inv').hidden&&!invaFirst();if(want!==INVA.want){INVA.want=want;INVA.wt=performance.now();INVA.k0=INVA.k;}
  const u=Math.min(1,(performance.now()-(INVA.wt||0))/250);INVA.k=want?INVA.k0+(1-INVA.k0)*u:INVA.k0*(1-u);return INVA.k;}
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
  const t=S.mode==='pick'?(INVH.pFix!=null?INVH.pFix:(performance.now()-S.t0)/1000):INVH.tFix!=null?Math.max(0,INVH.tFix-(S.dt0||0)):(performance.now()-S.t0)/1000;   /* tFix: tests freeze the sequence at a moment */if(S.mode==='drop'&&t>=INVH_DROP){S.mode='away';}
  if(S.mode==='pick'&&t>=INVH_PICK){INVH.vm=null;return;}
  for(const g of vmCam.children){if(!g.visible||(typeof FPA!=='undefined'&&FPA.arms.includes(g))||(typeof WGUN!=='undefined'&&g===WGUN.vm))continue;
    g.updateMatrix();const c=g===S.g?S.c:invhCentre(g);
    if(S.mode==='away')_ivD.makeTranslation(0,-60,0);
    else if(S.mode==='drop'){const u=t,f=Math.abs(c.z)/.5;/* distances in proportion to how far in front of the eye it is */_ivR.makeRotationZ(-5*u).multiply(_ivT.makeRotationX(1.8*u));_ivD.makeTranslation(c.x+f*(1.9*u),c.y+f*(.75*u-6.5*u*u),c.z+.05*u).multiply(_ivR).multiply(_ivT.makeTranslation(-c.x,-c.y,-c.z));}
    else{const u=Math.min(1,t/INVH_PICK),b=1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2),k=1-b;_ivR.makeRotationZ(.8*k);
      const f=Math.abs(c.z)/.5;_ivD.makeTranslation(c.x+.5*k*f,c.y-.5*k*f,c.z).multiply(_ivR).multiply(_ivT.makeTranslation(-c.x,-c.y,-c.z));}
    g.matrix.premultiply(_ivD);g.matrixAutoUpdate=false;INVH.frozen.push(g);}
  if(typeof FPA!=='undefined')FPA.arms.forEach(a=>{a.visible=false;});}
function invaVMDone(){for(const g of INVH.frozen){g.matrixAutoUpdate=true;g.updateMatrix();}INVH.frozen.length=0;}
