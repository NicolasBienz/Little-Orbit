/* ---------- opening the inventory (I) is something your character does ----------
   First person: whatever is in your hand drops out of view (the first-person view model falls away: vmCam is lifted, so the
   tool falls down the screen and spins), then two gloved hands pull the inventory up from below: their fingers hook over
   the top of the side panels (the rest of the hand is behind them, Kilroy style) and ride up with the slide; once it's up they
   let go and sink back behind it. Closing: the hands come back, push it down, and the tool rises back into your hand.
   Third person (and how others will see you, through st.inv): a sack pops up in front of him and he digs in it with both
   hands until the inventory closes. INVA.k is that sack's 0..1 */
var INVA={phase:'',t:0,k:0,drop:0,vm:0,tid:0,raf:0};
const INVA_DROP=.34,INVA_RISE=.32;
function invaFirst(){return !!(typeof fp!=='undefined'&&fp&&!fp.tp&&!fp.inRocket&&!fp.dive&&!intro);}
function invaHolding(){if(typeof vmCam==='undefined')return false;for(const c of vmCam.children){if(c.visible&&!(typeof FPA!=='undefined'&&FPA.arms.includes(c)))return true;}return false;}
function invaHands(){let H=$('ivHands');if(H)return H;H=document.createElement('div');H.id='ivHands';H.setAttribute('aria-hidden','true');
  /* a cartoon glove's four fingers hooked over an edge: white, thick ink line, a crease on each knuckle, the cuff hidden below */
  const glove=`<svg viewBox="0 0 100 58" width="100" height="58"><g fill="#fffdf3" stroke="#15100d" stroke-width="4.5" stroke-linejoin="round">
    <rect x="6" y="10" width="22" height="46" rx="11"/><rect x="27" y="3" width="23" height="53" rx="11.5"/><rect x="49" y="4" width="23" height="52" rx="11.5"/><rect x="71" y="12" width="21" height="44" rx="10.5"/></g>
    <g fill="none" stroke="#15100d" stroke-width="3" stroke-linecap="round"><path d="M12 24q5 3 10 0"/><path d="M33 17q5 3 11 0"/><path d="M55 18q5 3 11 0"/><path d="M76 25q5 3 10 0"/></g></svg>`;
  H.innerHTML=`<div class="ivHand" id="ivHandL">${glove}</div><div class="ivHand r" id="ivHandR">${glove}</div>`;$('inv').prepend(H);return H;}
/* place the hands on the top edges of the left and right panels (read while the panel moves) */
function invaPlace(){const inv=$('inv'),L=inv.querySelector(':scope>.ivL'),M=$('invMap')||inv.querySelector(':scope>.ivR');if(!L||!M)return;
  const ir=inv.getBoundingClientRect(),a=L.getBoundingClientRect(),b=M.getBoundingClientRect();
  /* fingers round the outer side edges: the left panel's left edge, the map's right edge */
  const set=(el,x,y)=>{el.style.left=(x-ir.left-50)+'px';el.style.top=(y-ir.top-29)+'px';};set($('ivHandL'),a.left+2,a.top+Math.min(90,a.height*.25));set($('ivHandR'),b.right-2,b.top+Math.min(90,b.height*.4));}
function invaOpen(){const first=invaFirst();INVA.k=0;cancelAnimationFrame(INVA.raf);clearTimeout(INVA.tid);
  const go=()=>{document.body.classList.add('invopen');if(!first){INVA.phase='sack';return;}const H=invaHands();invaPlace();H.className='up';try{noise(.35,900,.7,.05,'bandpass');}catch(e){}
    clearTimeout(INVA.tid);INVA.tid=setTimeout(()=>{H.className='let';},560);};
  if(first&&invaHolding()&&INVA.vm<.5){INVA.phase='drop';INVA.t=0;try{tone(520,180,.28,'triangle',.05);}catch(e){}invaRun();INVA.tid=setTimeout(go,INVA_DROP*1000+60);}
  else{if(first)INVA.vm=1;requestAnimationFrame(go);}
  if(!first)INVA.phase='sack';invaRun();}
function invaClose(){clearTimeout(INVA.tid);const H=$('ivHands');if(invaFirst()&&H){H.className='down';invaPlace();}
  INVA.phase='close';INVA.t=0;invaRun();setTimeout(()=>{if(H)H.className='';},620);}
function invaRun(){if(INVA.raf)return;let last=performance.now();const step=now=>{INVA.raf=0;const dt=Math.min(1,(now-last)/1000);last=now;let more=false;INVA.t+=dt;
    const open=!$('inv').hidden;
    if(INVA.phase==='drop'){INVA.vm=Math.min(1,INVA.t/INVA_DROP);more=INVA.vm<1;}
    else if(INVA.phase==='close'){if(INVA.t>.5){INVA.vm=Math.max(0,INVA.vm-dt/INVA_RISE);}more=INVA.vm>0||INVA.k>0;}
    if(open&&$('ivHands')&&$('ivHands').className==='up')invaPlace(),more=true;
    if(!open&&INVA.phase==='sack'&&INVA.k<=0)INVA.phase='';
    /* the view model: dropped = the camera lifted (the tool falls, faster and faster) and tipped; rising back = eased */
    if(more||open&&INVA.phase==='sack')INVA.raf=requestAnimationFrame(step);};
  INVA.raf=requestAnimationFrame(step);}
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
  U.uPiR.value+=(1.25+.2*dg-U.uPiR.value)*e;U.uPiL.value+=(1.25+.2*dg2-U.uPiL.value)*e;U.uAbR.value+=(-.12-U.uAbR.value)*e;U.uAbL.value+=(-.12-U.uAbL.value)*e;
  T.mov.rotation.x+=.42*e;T.sack.rotation.x=-.42*e;T.sack.position.y=-.5*S-.02*S*e;T.sack.rotation.z=.04*Math.sin(t*5)*e;
  return k>.3;}
/* the drop, applied to the view model's projection (the tools are the camera's children, so moving the camera would carry
   them along): the picture slides down the screen and tips, falling faster and faster; when it comes back it eases up */
const _invaM=new THREE.Matrix4(),_invaR=new THREE.Matrix4();
function invaVMProj(){const v=INVA.vm;if(!(v>0))return;const c=INVA.phase==='close'?1-(1-v)*(1-v):v*v;if(c>=.999){vmCam.projectionMatrix.makeScale(0,0,0);vmCam.projectionMatrixInverse.identity();return;}
  _invaM.makeTranslation(.25*c,-2.4*c,0);_invaR.makeRotationZ(-.8*c);vmCam.projectionMatrix.premultiply(_invaR).premultiply(_invaM);vmCam.projectionMatrixInverse.copy(vmCam.projectionMatrix).invert();}
