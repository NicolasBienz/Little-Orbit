/* ---------- the hoverboard: a cartoon board that floats a hand's width off the ground ----------
   A tool you carry (the user's rule: not something you build): crafted into your bag (profile.res.hoverboard), held like the axe.
   Click with it in hand to drop it under your feet and ride (boardRide); it glides twice as fast as you run, over grass, floors and
   water alike, banking into turns; E hops off and tucks it back in your bag (boardOff). While you ride it's a thing in the world
   (state.items); one left standing there (an old save, or you quit mid-ride) is picked up with E (boardPick)
   Made here in code: a chunky teal deck with turned-up nose and tail, yellow rails, a purple belly, two orange stripes,
   and two hover pads with glowing cyan rings and a soft glow underneath; a dark ink outline round the deck and pads.
   Model frame: long along +Z (the way you ride), deck top at y = 0 of the inner group */
const BOARD={SPEED:12,H:.3,LEN:1.05,W:.36,ride:null,yaw:0,bank:0,jy:0,jv:0,snd:null};
const BOARD_INK=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.016}},
  vertexShader:`uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*uW,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.07,.05,.06,1.);}`});
/* the deck: a box cut into a stadium (round ends), its nose and tail bent up */
const BOARD_DECK=(()=>{const L=BOARD.LEN,W=BOARD.W,T=.055,r=W/2,g=new THREE.BoxGeometry(W,T,L,6,1,28),P=g.attributes.position,C=[];
  const top=new THREE.Color(0x2ec4b6),rim=new THREE.Color(0xffcc33),belly=new THREE.Color(0x6b3fa0),N=g.attributes.normal;
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const e=Math.max(0,Math.abs(z)-(L/2-r)),half=Math.sqrt(Math.max(0,r*r-e*e));
    x=x/(W/2)*Math.max(.02,half);const bend=Math.max(0,Math.abs(z)-.3);y+=bend*bend*1.6-T/2;P.setXYZ(i,x,y,z);
    const ny=N.getY(i),c=ny>.5?top:ny<-.5?belly:rim;C.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;})();
const BOARD_M={deck:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.05}),stripe:new THREE.MeshStandardMaterial({color:0xff7a2f,roughness:.5}),
  pad:new THREE.MeshStandardMaterial({color:0x3a3d4a,roughness:.45,metalness:.3}),ring:new THREE.MeshBasicMaterial({color:0x7ff9ff})};
function boardMake(rec){const G=new THREE.Group(),inner=new THREE.Group();G.add(inner);
  const deck=new THREE.Mesh(BOARD_DECK,BOARD_M.deck);inner.add(deck);
  for(const z of[-.2,.2]){const s=new THREE.Mesh(new THREE.BoxGeometry(BOARD.W*.86,.006,.05),BOARD_M.stripe);s.position.set(0,.002,z);inner.add(s);}
  const glows=[];
  for(const z of[-.3,.3]){const pad=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.06,24),BOARD_M.pad);pad.position.set(0,-.085,z);inner.add(pad);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.016,8,28),BOARD_M.ring);ring.rotation.x=Math.PI/2;ring.position.set(0,-.118,z);inner.add(ring);
    const gm=new THREE.MeshBasicMaterial({color:0x6ff7ff,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}),gl=new THREE.Mesh(new THREE.CircleGeometry(.2,24),gm);
    gl.rotation.x=Math.PI/2;gl.position.set(0,-.16,z);inner.add(gl);glows.push(gl);}
  /* ink outline round the deck and pads */
  inner.children.filter(m=>m.isMesh&&(m.geometry===BOARD_DECK||m.geometry.type==='CylinderGeometry')).forEach(m=>{const k=new THREE.Mesh(m.geometry,BOARD_INK);m.add(k);});
  inner.traverse(o=>{if(o.isMesh)o.castShadow=o.material!==BOARD_INK&&!glows.includes(o);});
  /* parked over water, it floats over the surface instead of on the lake bed */
  let lift=0;if(rec&&rec.p&&typeof waterDist==='function'){const d=new V3(...rec.p).normalize();if(waterDist(d)<0)lift=Math.max(0,-.35-groundH(d));}
  const ph=Math.random()*6;G.userData.board=inner;
  G.userData.anim=t=>{const riding=BOARD.ride&&BOARD.ride.o===G;if(!riding){inner.position.y=BOARD.H+lift+.04*Math.sin(t*2.1+ph);inner.rotation.set(.03*Math.sin(t*1.3+ph),0,.04*Math.sin(t*1.7+ph));}
    const k=.38+.12*Math.sin(t*9+ph)+(riding?.2:0);glows.forEach(g=>{g.material.opacity=k;g.scale.setScalar(1+.08*Math.sin(t*9+ph));});};
  return G;}
/* the board you're standing next to (within 1.8 m), if any */
function boardNear(){if(!fp||BOARD.ride)return null;let best=null,bd=1.8;
  for(const[k,it]of Object.entries(state.items)){if(it.type!=='hoverboard'||it.bp)continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=k;}}return best;}
function boardOn(key){const o=objs.items.get(key),rec=state.items[key];if(!o||!rec)return;
  BOARD.ride={key,o,rec};fp.board=1;fp.vy=0;fp.roll=null;fp.wr=null;
  const f=new V3(...(rec.f||fp.f.toArray()));f.addScaledVector(fp.p,-f.dot(fp.p));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());
  try{ctone([[0,180],[.35,620]],{type:'triangle',g:.08,vib:[14,30]});}catch(e){}
  boardHum(true);BOARD.jy=BOARD.jv=0;toast('On the hoverboard · glide with WASD (twice your running speed) · Space jumps, twice · right click hops off and packs it up');}
const boardGive=()=>{profile.res.hoverboard=(profile.res.hoverboard||0)+1;const i=BOARD.slot;if(i>=0&&profile.hot[i]==null&&!profile.hot.includes('hoverboard'))profile.hot[i]='hoverboard';BOARD.slot=-1;hotSig='';renderHot();renderInv();saveProfile();};
function boardOff(){const B=BOARD.ride;BOARD.ride=null;boardHum(false);BOARD.jy=BOARD.jv=0;if(fp){fp.board=0;fp.vy=0;}if(!B)return;
  if(state.items[B.key]){removeObj('items',B.key);delete state.items[B.key];commit();}boardGive();
  try{ctone([[0,560],[.3,170]],{type:'triangle',g:.07,vib:[14,30]});}catch(e){}}
/* the board in your hand: down it goes, and you're on it */
function boardRide(){if(!fp||BOARD.ride||fp.swim&&fp.under||!(profile.res.hoverboard>0))return false;const up=fp.p.clone().normalize(),f=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),key='board'+Date.now().toString(36);
  const rec=state.items[key]={type:'hoverboard',p:up.toArray(),f:f.toArray()};addObj('items',key,rec);if(!objs.items.get(key)){delete state.items[key];return false;}
  profile.res.hoverboard--;hotSig='';hotKeepBoard();boardOn(key);saveProfile();commit();return true;}
/* its hotbar slot stays its own while you ride (an empty stack would leave it) */
function hotKeepBoard(){BOARD.slot=profile.hot.indexOf('hoverboard');}
function boardPick(key){removeObj('items',key);delete state.items[key];commit();boardGive();try{sfx('pick');}catch(e){}toast('Picked up the hoverboard · hold it and click to ride',true);}
/* boards bought or crafted before it was a tool: from this planet's storage into your bag */
setInterval(()=>{try{const n=state&&state.storage&&state.storage.hoverboard;if(n>0&&(!state.visit||state.visit==='nhome'||state.visit==='store')){delete state.storage.hoverboard;profile.res.hoverboard=(profile.res.hoverboard||0)+n;saveProfile();save();hotSig='';renderHot();}}catch(e){}},2000);
/* every frame while riding: the board under your feet, turned the way you face, banking into turns and tipping its nose
   up as you speed off. The save keeps up with it, so it's where you left it even if you leave mid-ride */
function boardTick(dt){const B=BOARD.ride;if(!B)return;if(!fp||!state.items[B.key]||!objs.items.get(B.key)){boardOff();return;}
  const o=objs.items.get(B.key);if(o!==B.o)B.o=o;const up=fp.p,fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=new V3().crossVectors(up,fw);
  const yaw=Math.atan2(fw.dot(basisAt(up)[1]),fw.dot(basisAt(up)[0])),dy=Math.atan2(Math.sin(yaw-BOARD.yaw),Math.cos(yaw-BOARD.yaw));BOARD.yaw=yaw;
  const speed=lastBoardP?lastBoardP.distanceTo(fp.p)*R/Math.max(dt,1e-3):0;lastBoardP=fp.p.clone();
  BOARD.bank+=(Math.max(-.45,Math.min(.45,-dy/Math.max(dt,1e-3)*.06))-BOARD.bank)*Math.min(1,dt*6);
  o.position.copy(up).multiplyScalar(R+fp.y-BOARD.H);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));
  const inner=o.userData.board;if(inner){inner.position.y=BOARD.H+.015*Math.sin(performance.now()/180);inner.rotation.set(-Math.min(.12,speed/BOARD.SPEED*.1),0,BOARD.bank);}
  boardHumTick(speed);const rec=B.rec;rec.p=up.toArray();rec.f=fw.toArray();}
let lastBoardP=null;
/* height while riding: a hand's width over whatever is below (ground, a floor, or the water's surface) */
function boardHover(dt,gh,surf){const top=Math.max(fpGround(fp.p,fp.y,.6),gh),base=waterDist(fp.p)<0||poolTop(fp.p)!=null?Math.max(top,surf):top;
  /* a jump up and back down onto the cushion of air, with one more jump on the way */
  if(BOARD.jv||BOARD.jy>0){BOARD.jv-=15*dt;BOARD.jy+=BOARD.jv*dt;if(BOARD.jy<=0){BOARD.jy=0;BOARD.jv=0;BOARD.dj=0;try{noise(.12,500,.8,.05,'lowpass');}catch(e){}}}
  const want=base+BOARD.H+BOARD.jy;if(BOARD.jy>0){fp.y=want;fp.vy=0;fp.gnd=base+BOARD.H;fp.wr=null;fp.roll=null;return;}
  fp.y+=(want-fp.y)*Math.min(1,dt*12);fp.vy=0;fp.gnd=fp.y;fp.wr=null;fp.roll=null;}

/* Space while riding: a jump, and a second one in the air, with a burst of air from under the board */
function boardJump(){if(!BOARD.ride)return;const air=BOARD.jy>0||BOARD.jv;if(air&&BOARD.dj)return;BOARD.dj=air?1:0;BOARD.jv=(air?Math.max(0,BOARD.jv)*.25+5:5.2)*buffMul('jump');BOARD.jy=Math.max(BOARD.jy,.001);if(air){const b=fp.p.clone().multiplyScalar(R+fp.y-BOARD.H),[e1,e2]=basisAt(fp.p);for(let i=0;i<5;i++){const a=i*1.257;lwPuff(b,fp.p.clone().negate(),e1.clone().multiplyScalar(Math.cos(a)*1.6).addScaledVector(e2,Math.sin(a)*1.6),.085);}}try{ctone([[0,260],[.22,520]],{type:'sine',g:.05,vib:[10,20]});noise(.2,1800,1,.03,'bandpass');}catch(e){}}
addEventListener('keydown',e=>{if(e.code!=='Space'||!BOARD.ride||!fp||e.repeat)return;e.preventDefault();e.stopImmediatePropagation();boardJump();},true);
/* the hover hum: a soft, steady, futuristic drone the whole ride, quiet. Two detuned low tones and a sine an octave up through a
   gentle low-pass that opens with speed, a slow wobble, and a breath of airy noise; jumps lift its pitch a little */
function boardHum(on){const A=audio();if(on){if(!A||!SET.vol||BOARD.snd)return;const t=A.currentTime,out=A.createGain();out.gain.value=0;out.connect(sfxGain);
    const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;lp.Q.value=4;lp.connect(out);const os=[];
    for(const[f,ty,g]of[[82,'sawtooth',.18],[82.7,'sawtooth',.18],[164,'sine',.35],[247,'triangle',.08]]){const o=A.createOscillator(),v=A.createGain();o.type=ty;o.frequency.value=f;v.gain.value=g;o.connect(v).connect(lp);o.start(t);os.push(o);}
    const lfo=A.createOscillator(),lg=A.createGain();lfo.frequency.value=.9;lg.gain.value=90;lfo.connect(lg).connect(lp.frequency);lfo.start(t);os.push(lfo);
    const n=A.createBufferSource(),nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=nb;n.loop=true;
    const bp=A.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=.8;const ng=A.createGain();ng.gain.value=.05;n.connect(bp).connect(ng).connect(out);n.start(t);os.push(n);
    out.gain.linearRampToValueAtTime(.045,t+.6);BOARD.snd={out,lp,os,base:os.slice(0,4).map(o=>o.frequency.value)};}
  else if(BOARD.snd){const S=BOARD.snd;BOARD.snd=null;if(!A)return;const t=A.currentTime;S.out.gain.cancelScheduledValues(t);S.out.gain.setValueAtTime(S.out.gain.value,t);S.out.gain.linearRampToValueAtTime(0,t+.35);
    setTimeout(()=>{S.os.forEach(o=>{try{o.stop();}catch(e){}});S.out.disconnect();},500);}}
function boardHumTick(speed){const S=BOARD.snd,A=actx;if(!S||!A)return;const k=Math.min(1,speed/BOARD.SPEED),t=A.currentTime,up=BOARD.jy>0?1.12:1;
  S.lp.frequency.setTargetAtTime(480+900*k,t,.15);S.os.slice(0,4).forEach((o,i)=>o.frequency.setTargetAtTime(S.base[i]*(1+.18*k)*up,t,.2));}
