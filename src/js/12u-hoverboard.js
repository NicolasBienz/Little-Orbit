/* ---------- the hoverboard: a cartoon board that floats a hand's width off the ground ----------
   A tool you carry (the user's rule: not something you build): crafted into your bag (profile.res.hoverboard), held like the axe.
   Click with it in hand to drop it under your feet and ride (boardRide); it glides twice as fast as you run, over grass, floors and
   water alike, banking into turns; E hops off and tucks it back in your bag (boardOff). While you ride it's a thing in the world
   (state.items); one left standing there (an old save, or you quit mid-ride) is picked up with E (boardPick)
   Made here in code: a chunky teal deck with turned-up nose and tail, yellow rails, a purple belly, two orange stripes,
   and two hover pads with glowing cyan rings and a soft glow underneath; a dark ink outline round the deck and pads.
   Model frame: long along +Z (the way you ride), deck top at y = 0 of the inner group */
const BOARD={SPEED:12,JUMP:1,AIR:1/* jumps in the air; these three grow with the upgrades: 13zy-parts-board */,v:0,gl:0/* gliding: no faster down than this */,H:.3,LEN:1.05,W:.36,ride:null,yaw:0,bank:0,jy:0,jv:0,snd:null};
var boardMake;
/* the board you're standing next to (within 1.8 m), if any */
function boardNear(){if(!fp||BOARD.ride)return null;let best=null,bd=1.8;
  for(const[k,it]of Object.entries(state.items)){if(it.type!=='hoverboard'||it.bp||!it.p/* one in a shop (13cp1) */)continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=k;}}return best;}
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
  const speed=lastBoardP?lastBoardP.distanceTo(fp.p)*R/Math.max(dt,1e-3):0;lastBoardP=fp.p.clone();BOARD.v=(BOARD.v||0)+(speed-(BOARD.v||0))*Math.min(1,dt*10);
  BOARD.bank+=(Math.max(-.45,Math.min(.45,-dy/Math.max(dt,1e-3)*.06))-BOARD.bank)*Math.min(1,dt*6);
  o.position.copy(up).multiplyScalar(R+fp.y-BOARD.H);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));
  const inner=o.userData.board;if(inner){inner.position.y=BOARD.H+.015*Math.sin(performance.now()/180);inner.rotation.set(-Math.min(.12,speed/BOARD.SPEED*.1),0,BOARD.bank);}
  boardHumTick(speed);const rec=B.rec;rec.p=up.toArray();rec.f=fw.toArray();}
let lastBoardP=null;
/* height while riding: a hand's width over whatever is below (ground, a floor, or the water's surface) */
function boardHover(dt,gh,surf){if(typeof frnTick==='function')frnTick();/* updateCamera's own call doesn't come while you ride */const top=Math.max(fpGround(fp.p,fp.y,.6),gh),base=waterDist(fp.p)<0||poolTop(fp.p)!=null?Math.max(top,surf):top;
  /* a jump up and back down onto the cushion of air, with one more jump on the way */
  /* over an edge: he falls, he isn't pulled down */if(!BOARD.jv&&!(BOARD.jy>0)&&fp.y-base-BOARD.H>1.2){BOARD.jy=fp.y-base-BOARD.H;BOARD.jv=-.01;BOARD.dj=0;}
  /* in the air over an edge, or in over a floor or a bridge: he stays as high as he is */if((BOARD.jv||BOARD.jy>0)&&BOARD.bs!=null&&Math.abs(base-BOARD.bs)>.4)BOARD.jy=Math.max(.001,fp.y-base-BOARD.H);BOARD.bs=base;
  if(BOARD.jv||BOARD.jy>0){BOARD.jv-=15*dt;if(BOARD.gl&&BOARD.jv<-BOARD.gl)BOARD.jv=-BOARD.gl;BOARD.jy+=BOARD.jv*dt;if(BOARD.jy<=0){BOARD.jy=0;BOARD.jv=0;BOARD.dj=0;try{noise(.12,500,.8,.05,'lowpass');}catch(e){}}}
  /* your head stops at a floor, a ceiling or a roof's boards, as when you jump on foot (05) */
  if(BOARD.jy>0){const y=base+BOARD.H,u=headLid(fp.p,fp.y,Math.max(fp.y,y+BOARD.jy)+1.73);if(u<1e8){BOARD.jy=Math.max(0,Math.min(BOARD.jy,Math.max(u-1.73,fp.y-.25)-y));BOARD.jv=Math.min(-.01,BOARD.jv);}}
  const want=base+BOARD.H+BOARD.jy;if(BOARD.jy>0){fp.y=want;fp.vy=0;fp.gnd=base+BOARD.H;fp.wr=null;fp.roll=null;return;}
  fp.y+=(want-fp.y)*Math.min(1,dt*12);fp.vy=0;fp.gnd=fp.y;fp.wr=null;fp.roll=null;}

/* Space while riding: a jump, and a second one in the air, with a burst of air from under the board */
function boardJump(){if(!BOARD.ride)return;const air=BOARD.jy>0||BOARD.jv;if(air&&(BOARD.dj||0)>=BOARD.AIR)return;BOARD.dj=air?(BOARD.dj||0)+1:0;BOARD.jv=(air?Math.max(0,BOARD.jv)*.25+5:5.2)*buffMul('jump')*BOARD.JUMP;BOARD.jy=Math.max(BOARD.jy,.001);if(air){const b=fp.p.clone().multiplyScalar(R+fp.y-BOARD.H),[e1,e2]=basisAt(fp.p);for(let i=0;i<5;i++){const a=i*1.257;lwPuff(b,fp.p.clone().negate(),e1.clone().multiplyScalar(Math.cos(a)*1.6).addScaledVector(e2,Math.sin(a)*1.6),.085);}}try{ctone([[0,260],[.22,520]],{type:'sine',g:.05,vib:[10,20]});noise(.2,1800,1,.03,'bandpass');}catch(e){}}
addEventListener('keydown',e=>{if(e.code!=='Space'||!BOARD.ride||!fp)return;BOARD.sp=1/* held: the glide wings */;if(e.repeat)return;e.preventDefault();e.stopImmediatePropagation();boardJump();},true);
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
