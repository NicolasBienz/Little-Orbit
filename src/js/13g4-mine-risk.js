/* ---------- the deep mine: lamp, dangers, dynamite (13g4) ----------
   The head lamp: MN_LAMP metres by the workshop's level (lamp 0..4), one more lamp in potLamps.
   Lava (mnLavaT): it burns (boots help), and you leap out of it, back to the last firm ground you stood on; fall into it and you're never stuck.
   Fainting down there (hpWake): what was in the pack lies where you fell, S.drop {p, L pack, t}, for MN_KEEP ms; walk up to it and it's yours again. A mark shows where. */
var MNR={lk:0,L:null,flick:1};
const MN_LAMP=[9,12,15,19,24];
function mnLampAt(o){o.w.copy(fp.p).multiplyScalar(R+fp.y+1.75).addScaledVector(camera.getWorldDirection(_dge),fp.tp?.9:.5);}
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!MN.on||!fp||!(MNR.lk>.03))return;const o=MNR.L||(MNR.L={w:new THREE.Vector3(),d:0,L:[0xffedd0,4,9,0],k:'mn-head'}),i=Math.min(4,mnUp('lamp'));mnLampAt(o);o.L[2]=MN_LAMP[i]*(1+.12*MNR.lk);o.L[1]=(4.6+i*.9)*MNR.lk*MNR.flick*(MN.held&&MN.held()?.3:1);list.push(o);};}
MN_TICK.push(function mnLampT(dt){MNR.lk+=((MW.inT&&fp&&!fp.inRocket?MW.deep:0)-MNR.lk)*Math.min(1,dt*2.5);if(MNR.L&&fp)mnLampAt(MNR.L);});

/* ---- you fainted: the sack stays there ---- */
const MN_KEEP=10*60e3;
{const w0=hpWake;hpWake=function(){if(MN.on&&fp&&(MW.inT||fp.y<-2)&&mnCount()>0){const S=mnS(),q=fp.p.clone().multiplyScalar(R+fp.y);S.drop={p:q.toArray().map(k=>+k.toFixed(2)),L:{...mnPack()},t:Date.now()};for(const k in S.pack)delete S.pack[k];PW.save();mnHudDraw();MNR.told=1;}if(MN.held&&MN.held()){MN.ct.mode='wait';MND.P=MND.P.filter(p=>!p.still);}const r=w0();if(MNR.told){MNR.told=0;setTimeout(()=>toast('Your pack lies where you fell · 10 minutes'),5200);}return r;};}
const mnDropped=()=>{const D=MN.on&&mnS().drop;if(!D)return null;if(Date.now()-D.t>MN_KEEP){delete mnS().drop;PW.save();return null;}return D;};
PW.mark('mining',()=>{const D=mnDropped();return D?[{at:new THREE.Vector3(...D.p),ic:MN_BAG,c:'#ffb43c',edge:1,far:200,t:PW.time((MN_KEEP-(Date.now()-D.t))/1000)}]:[];});
MN_TICK.push(function mnSackT(){const D=mnDropped(),on=!!D;if(!on){if(MNR.sack)MNR.sack.visible=false;return;}if(!MNR.sack){MNR.sack=mnKit('sack',K=>{const c=bm(BM.leather,0xb06a38);K.lathe([[.001,0],[.26,.0],[.34,.14],[.33,.30],[.20,.46],[.10,.52],[.17,.60],[.001,.56]],18,c);K.ring(.115,.03,bm(BM.fabric,0xe8d8b0),{y:.52,n:14,seg:6});K.rock(.22,.05,.26,.09,bm(BM.rock,0x9a8478));});scene.add(MNR.sack);}
  const s=MNR.sack,p=_dga.fromArray(D.p);s.visible=true;s.position.copy(p);s.quaternion.setFromUnitVectors(_mxy,_dgb.copy(p).normalize());if(fp&&!VIT.down&&!flight&&p.distanceTo(_dgb.copy(fp.p).multiplyScalar(R+fp.y))<1.8){const S=mnS(),P=mnPack();let n=0;for(const k in D.L){P[k]=(P[k]||0)+D.L[k];n+=D.L[k];}delete S.drop;PW.save();mnHudDraw();toast(`${n} pieces back in your pack`,true);mnSnd('foley-fabric-slide',{g:.6});}});
MN_LEAVE.push(()=>{if(MNR.sack)MNR.sack.visible=false;});
/* ---- a net under everything: if anything ever puts you into the rock down there, you're back where you last stood free ---- */
MNR.okP=new THREE.Vector3();MNR.okY=null;
MN_TICK.unshift(function mnNet(){if(!fp||flight||fp.inRocket||fp.y==null||MN.held()||MN.cg&&MN.cg.in||VIT.down){MNR.okY=null;return;}const y=fp.y,q=_dga.copy(fp.p).multiplyScalar(R+y+1),f=mineFree(state.mine,q.x,q.y,q.z);
  if(MNR.okY!=null&&MNR.okY<-6&&(f<-.12||y>MNR.okY+4&&fp.p.angleTo(MNR.okP)*R<6)){fp.p.copy(MNR.okP);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.y=MNR.okY;fp.vy=0;MNR.hop=null;MNR.n=(MNR.n||0)+1;return;}if(f>.12){MNR.okP.copy(fp.p);MNR.okY=y;}else if(MNR.okY!=null&&fp.p.angleTo(MNR.okP)*R>6)MNR.okY=null;});
/* ---- lava: up you go ---- */
/* firm ground you can leap to from here: where you stood last, else the nearest there is, with nothing in the way */
function mnShore(y){const M=state.mine,A=fp.p,q=_dga,d=_dgb,ok=(b,yb)=>{const h=1.5;let l=9;for(let i=1;i<=10;i++){const k=i/10;d.copy(A).lerp(b,k*k*(3-2*k)).normalize();const r=R+y+(yb-y)*k+h*4*k*(1-k);for(const e of[.5,1.5]){q.copy(d).multiplyScalar(r+e);l=Math.min(l,mineFree(M,q.x,q.y,q.z));}if(l<.2)return false;}return true;};
  const D=MNR.dry;for(let i=D.length-1;i>=0;i--)if(D[i][0].angleTo(A)*R<14&&ok(D[i][0],D[i][1]))return D[i];
  const[a,b]=basisAt(A),r=R+y;for(let s=1.2;s<11;s+=.8)for(let i=0;i<14;i++){const t=i/14*6.283,b2=A.clone().addScaledVector(a,Math.cos(t)*s/r).addScaledVector(b,Math.sin(t)*s/r).normalize(),f=mineFloorAt(M,b2,y+1.6);if(f!=null&&f>-MN_LAV+.35&&f<y+1.6&&ok(b2,f+.03))return[b2,f+.03];}
  return[mnLw(0,0,3).normalize(),-MN_FL[3]];}
const MN_BOOT=[1,.7,.45,.2];MNR.dry=[];MNR.hop=null;
MN_TICK.push(function mnLavaT(dt){if(!fp||flight||fp.inRocket||MN.lv!==3||MN.held()||MN.cg&&MN.cg.in){MNR.hop=null;return;}const y=fp.y,D=MNR.dry,H=MNR.hop;
  if(H){H.t+=dt;const k=Math.min(1,H.t/.95);fp.p.copy(H.a).lerp(H.b,k*k*(3-2*k)).normalize();fp.y=H.y0+(H.y1-H.y0)*k+(H.h||1.5)*4*k*(1-k);fp.vy=0;fp.ground=false;fp.kick=null;if(k>=1){fp.y=H.y1+.03;MNR.hop=null;}return;}
  if(y>-MN_LAV+.5&&(MNR.dt=(MNR.dt||0)+dt)>.25){MNR.dt=0;const g=groundH(fp.p);if(Math.abs(g-y)<.08&&g>-MN_LAV+.5){D.push([fp.p.clone(),y]);if(D.length>24)D.shift();}}
  if(y<-MN_LAV+.06){const w=mnShore(y);MNR.hop={t:0,a:fp.p.clone(),b:w[0].clone(),y0:y,y1:w[1]};const p=fp.p.clone().multiplyScalar(R+y);mnSnd('bol-fry',{g:.8,dur:1.4});mnSnd('lum-ignite',{g:.6});mnFire(p);hurt(34*MN_BOOT[Math.min(3,mnUp('boots'))],{big:true});if(!VIT.down)toast('Hot, hot, hot!');}});
function mnFire(p){try{drillFx(p,p.clone().normalize(),0xff8a2a,14);drillSmoke(p.clone(),.9);}catch(e){}}
