/* ---------- the deep mine: lamp, dangers, dynamite (13g4) ----------
   The head lamp: MN_LAMP metres by the workshop's level (lamp 0..4), one more lamp in potLamps.
   Lava (mnLavaT): it burns (boots help), and you leap out of it, back to the last firm ground you stood on; fall into it and you're never stuck.
   Dynamite and rockfalls: their own heads further down.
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
function mnFire(p){const u=p.clone().normalize();for(let i=0;i<5;i++)mnPuff(p,u,[0xff8a2a,0xffc23c,0x5a4a48][i%3],.10+.08*Math.random(),1.6);}
function mnPuff(p,u,c,s,v,l=.8){drillPuff(p.clone(),new THREE.Vector3().randomDirection().multiplyScalar(v*.6).addScaledVector(u,v*(.4+.6*Math.random())),c,s,l*(.7+.6*Math.random()));}
/* ================= rocks that fly and fall =================  MNR.rk {p, v, r, t, life, w spin, hit}: one instanced mesh for blasts and roof falls */
const MN_HELM=[1,.6,.3,.1],MN_RK=56,_mnh=new THREE.Vector3(),_mnj=new THREE.Vector3(),_mnl=new THREE.Vector3();MNR.rk=[];
function mnChunkMesh(){if(MNR.rm)return;const g=new THREE.DodecahedronGeometry(1,0);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.22*Math.sin(x*5+y*3)*Math.cos(z*4+x*2);a.setXYZ(i,x*k*1.12,y*k*.86,z*k);}g.computeVertexNormals();
  const m=MNR.rm=new THREE.InstancedMesh(g,new THREE.MeshToonMaterial({color:0x8d7d78,gradientMap:toonGrad}),MN_RK),k=MNR.ri=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0x17131f,side:THREE.BackSide}),MN_RK);for(const o of[m,k]){o.count=0;o.frustumCulled=false;o.raycast=()=>{};o.userData.lsw=-1;scene.add(o);}}
function mnChunk(p,v,r,life=2.6,hit=0){if(MNR.rk.length>=MN_RK)MNR.rk.shift();MNR.rk.push({p:p.clone(),v:v.clone(),r,t:0,life,w:(Math.random()-.5)*9,q:new THREE.Quaternion().random(),b:0,hit});}
function mnChunks(dt){const L=MNR.rk;if(!L.length){if(MNR.rm&&MNR.rm.count){MNR.rm.count=MNR.ri.count=0;}return;}mnChunkMesh();const M=state.mine;let n=0;for(let i=L.length-1;i>=0;i--){const o=L[i];o.t+=dt;if(o.t>o.life){L.splice(i,1);continue;}
    if(o.b<4){_mnh.copy(o.p).normalize();o.v.addScaledVector(_mnh,-9.8*dt);o.p.addScaledVector(o.v,dt);const f=mineFree(M,o.p.x,o.p.y,o.p.z);if(f<o.r*.7){mnGrad(M,o.p,_mnj);const s=o.v.dot(_mnj);if(s<0){if(s<-3&&o.r>.16)mnSnd('impact-medium-soft',{rate:.8+.5*Math.random(),g:.35*Math.min(1,6/(1+o.p.distanceTo(camera.position)))});o.v.addScaledVector(_mnj,-1.35*s).multiplyScalar(.62);o.b+=s>-1.2?2:1;o.hit=0;}o.p.addScaledVector(_mnj,o.r*.7-f);}
      o.q.multiply(_mxq.setFromAxisAngle(_mnl.set(1,0,0),o.w*dt));
      if(o.hit&&fp&&!VIT.down){_mnl.copy(fp.p).multiplyScalar(R+fp.y+1.5);if(_mnl.distanceTo(o.p)<.42+o.r){hurt(o.hit*MN_HELM[Math.min(3,mnUp('helmet'))],{big:o.hit>15});for(const q of L)q.hit=0;MNL.k=1.2;}}}
    const s=o.r*Math.min(1,(o.life-o.t)*3);MNR.rm.setMatrixAt(n,_mxm.compose(o.p,o.q,_mnl.setScalar(s)));MNR.ri.setMatrixAt(n,_mxm.compose(o.p,o.q,_mnl.setScalar(s+.022)));n++;}
  MNR.rm.count=MNR.ri.count=n;MNR.rm.instanceMatrix.needsUpdate=MNR.ri.instanceMatrix.needsUpdate=true;}
/* ================= dynamite =================
   S.dyn sticks with you (mnDynMax by the workshop's dyn 0..3; filled up when you're back at the top). Right click at a rockfall or a motherlode puts one down: MNR.dy {p, t, g, tg}; MN_FUSE seconds, then mnBoom.
   Rockfalls: X.plugs, one heap each (MNR.pl), solid until S.open[id]. MN_BOOM: f(p, r) for whatever else a blast does. */
const MN_FUSE=3.6,MN_BR=4.4,MN_BOOM=[];MNR.dy=[];MNR.pl=[];MNR.lv=[];
const mnDynMax=()=>[3,5,8,12][Math.min(3,mnUp('dyn'))],mnDyn=()=>{const S=mnS();return CREATIVE?mnDynMax():S.dyn==null?(S.dyn=mnDynMax()):S.dyn;};
const mnOpened=id=>!!((mnS().open||{})[id]);
function mnPlugsMake(lv,g){for(const q of MN.L[lv].plugs||[]){if(mnOpened(q.id))continue;const u=q.d,x=q.q.clone().sub(q.d);x.addScaledVector(u,-x.dot(u)).normalize();const z=new THREE.Vector3().crossVectors(x,u).normalize(),o=mnKit('fall'+(MNR.pl.length%2),K=>{const S=[bm(BM.rock,0x8b7a76),bm(BM.rock,0x77696b),bm(BM.rock,0x9c8a80)];for(let i=0;i<34;i++){const a=i/34*Math.PI,l=(i%5)/4,w=1.95*Math.cos(a)*(.35+.65*l),h=Math.max(.1,2.5*Math.sin(a)*(.25+.7*l));K.rock(K.pm(.5)*(1.3-h*.3),h,w,.34+.30*K.r(1),S[i%3],.8);}
      const w=bm(BM.planks,0x8a5a34);K.beamP([-1.15,.05,-1.1],[-.45,2.3,.5],.2,w);K.beamP([1.2,.1,1.0],[.55,1.9,-.6],.2,w);K.beamP([-.95,1.1,-.9],[-.9,1.35,1.2],.17,w);});
    o.applyMatrix4(new THREE.Matrix4().makeBasis(x,u,z).setPosition(q.p));o.updateMatrixWorld(true);g.add(o);MNR.pl.push({q,lv,o,x,z,c:q.p.clone().addScaledVector(u,1)});}}
MN_PEN.push(function mnPlugPen(d,y){let p=0;for(const P of MNR.pl){if(P.gone||P.lv!==MN.lv)continue;_mnj.copy(d).multiplyScalar(R+y).sub(P.q.p);const h=_mnj.dot(P.q.d);if(h<-2.5||h>3)continue;const t=Math.abs(_mnj.dot(P.x)),w=Math.abs(_mnj.dot(P.z));if(t<1.25&&w<3.2)p=Math.max(p,1.25-t);}return p;});
/* what a stick would be for, here: the nearest rockfall or motherlode */
function mnDynAt(){if(!MN.on||!fp||!MW.inT||DRILL.on||MND.dr||MN.held())return null;const me=_mnh.copy(fp.p).multiplyScalar(R+fp.y+1);let b=null,bd=3.1;for(const P of MNR.pl){if(P.gone||P.lv!==MN.lv)continue;const l=P.c.distanceTo(me)-.4;if(l<bd){bd=l;b=P;}}
  if(heldItem()!=='drill')for(const v of MND.v[MN.lv]||[]){if(!v.lode||v.gone||!(v.L[0].hp>0))continue;const l=v.c.distanceTo(me);if(l<Math.min(bd,2.6)){bd=l;b=v;}}if(b&&MNR.dy.some(y=>y.tg===b))return null;return b;}
MN_SPOT.push({k:'dyn',r:3.6,aim:.45,at:()=>{const t=MNR.tg;return t?t.c:null;},on:()=>!!(MNR.tg=mnDynAt()),t:()=>MNR.tg.v||MNR.tg.o&&MNR.tg.L?'Motherlode':'Rockfall',s:()=>mnDyn()>0?'Dynamite · '+mnDyn():'No dynamite left',use(){mnDynPut(MNR.tg);}});
function mnDynPut(t){if(!t||mnDyn()<1){mnSnd('mechanical-switch-heavy',{rate:.8,g:.3});return;}const M=state.mine,me=fp.p.clone().multiplyScalar(R+fp.y+.6),c=t.c.clone().setLength(me.length()),d=me.clone().sub(c).normalize(),w=c.addScaledVector(d,t.x?1.45:1.0),n=w.clone().normalize(),y=mineFloorAt(M,n,w.length()-R+.6);w.copy(n).multiplyScalar(R+(y==null?fp.y:y)+.02);
  if(!CREATIVE){mnS().dyn=mnDyn()-1;PW.save();}const g=mnKit('dyn',K=>{const r=bm(BM.paint,0xd8322a);for(const[x,z]of[[-.075,-.04],[.075,-.04],[0,.085]]){K.tube([[x,0,z],[x,.42,z]],.068,12,r);}K.ring(.150,.022,bm(BM.leather,0x2a2030),{y:.21,n:16,seg:5});K.tube([[0,.42,.02],[.02,.50,.03],[.08,.56,.02],[.10,.63,.05]],.012,5,bm(BM.fabric,0xe9dcb8));});
  g.position.copy(w);g.quaternion.setFromUnitVectors(_mxy,n);scene.add(g);const o={p:w,n,t:0,k:0,g,tg:t};MNR.dy.push(o);mnSnd('lum-strike',{g:.6});mnSnd('lum-ignite',{at:.18,g:.35});mnHudSay('Run!');MND.sg='';}
function mnDynTick(dt){for(let i=MNR.dy.length-1;i>=0;i--){const o=MNR.dy[i];o.t+=dt;const k=o.t/MN_FUSE,far=o.p.distanceTo(camera.position),gn=Math.min(1,4/(1+far));if((o.k-=dt)<=0){o.k=Math.max(.07,.42*(1-k));mnSnd('lum-tick',{rate:.9+k*.9,g:.55*gn});}
    const s=1+.07*k*Math.sin(o.t*(14+40*k*k));o.g.scale.set(s,1/s,s);if((o.f=(o.f||0)-dt)<=0){o.f=.045;_mnl.copy(o.p).addScaledVector(o.n,.63*(1-k*.18));drillFx(_mnl,o.n,'iron',.5,0xffd070);}
    if(o.t>=MN_FUSE){scene.remove(o.g);MNR.dy.splice(i,1);mnBoom(o.p.clone().addScaledVector(o.n,.3),MN_BR,o);}}}
/* the bang: r metres */
function mnBoom(p,r,by){const u=p.clone().normalize(),far=p.distanceTo(camera.position),gn=Math.min(1,9/(3+far)),v=new THREE.Vector3();mnSnd('bol-boom1',{g:.9*gn,rate:.8});mnSnd('impact-deep-hard',{g:.9*gn,rate:.7});mnSnd('bass-rumble-short',{g:.7*gn,rate:.6,at:.12,dry:1});for(let i=0;i<5;i++)mnSnd('impact-light-soft',{at:.5+.22*i+.1*Math.random(),rate:.9+.4*Math.random(),g:.22*gn});
  MNL.k=Math.max(MNL.k,3.2*gn);MNR.fl={w:p.clone().addScaledVector(u,.6),t:0};const C=[0xfff2b0,0xffc23c,0xff8a2a,0xe85a2a,0x5a4a52,0x8d7d78];for(let i=0;i<18;i++)mnPuff(p.clone().add(v.randomDirection().multiplyScalar(.5)),u,C[i%6],.22+.34*Math.random(),4.2,1.1);
  for(let i=0;i<16;i++)mnChunk(p.clone().addScaledVector(u,.3),v.randomDirection().addScaledVector(u,.7).normalize().multiplyScalar(4+5*Math.random()).clone(),.07+.17*Math.random());
  for(const w of MND.v[MN.lv]||[]){if(w.gone||w.c.distanceTo(p)>r+1.5)continue;for(const l of w.L)if(l.hp>0&&(!l.row||w.row)&&l.p.distanceTo(p)<r*(w.lode?1:.78)&&w.o.hard<=mnUp('pick')+2)mnBurst(l,false,{more:w.lode?4:0});}
  for(const P of MNR.pl)if(!P.gone&&P.c.distanceTo(p)<r)mnPlugOpen(P);for(const f of MN_BOOM)f(p,r);
  if(fp&&!flight){v.copy(fp.p).multiplyScalar(R+fp.y+.8);const d=v.distanceTo(p);if(d<r){const k=1-d/r;hurt((12+58*k)*MN_HELM[Math.min(3,mnUp('helmet'))],{big:k>.4});v.sub(p);v.addScaledVector(fp.p,-v.dot(fp.p));if(v.lengthSq()>1e-4)fp.kick=v.normalize().multiplyScalar(2+4*k);fp.vy=Math.max(fp.vy||0,2.5+3*k);}}
  if(by)PW.count('mining','blasts');}
function mnPlugOpen(P){P.gone=1;const S=mnS();(S.open=S.open||{})[P.q.id]=1;PW.save();if(P.o.parent)P.o.parent.remove(P.o);const v=new THREE.Vector3();for(let i=0;i<22;i++)mnChunk(P.q.p.clone().addScaledVector(P.q.d,.4+2*Math.random()).addScaledVector(P.z,(Math.random()-.5)*2.6),v.randomDirection().multiplyScalar(2.5+2*Math.random()).addScaledVector(P.x,(i%2?1:-1)*2.4),.14+.24*Math.random(),3.6);setTimeout(()=>{if(MN.on){mnHudSay('The way is open');mnSnd('shimmer-short-soft',{g:.4});}},900);}
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);const f=MNR.fl;if(!MN.on||!f)return;const o=MNR.flO||(MNR.flO={w:new THREE.Vector3(),d:0,L:[0xffb050,0,14,0],k:'mn-flash'});o.w.copy(f.w);o.L[1]=26*Math.max(0,1-f.t/.55);list.push(o);};}
/* a level's dangers: made once it is there */
MN_TICK.push(function mnRiskT(dt){for(const lv of[1,2,3]){if(MNR.lv[lv]||!(lv===1?MW.g1:MN.g[lv]))continue;const g=new THREE.Group();g.name='risk'+lv;(lv===1?MW.g1:MN.g[lv]).add(g);MNR.lv[lv]=g;mnPlugsMake(lv,g);if(typeof mnRoofsMake==='function')mnRoofsMake(lv,g);break;}
  if(MNR.fl&&(MNR.fl.t+=dt)>.6)MNR.fl=null;if(MNR.dy.length)mnDynTick(dt);mnChunks(dt);if(fp&&!fp.inRocket&&fp.y>-3&&!MW.inT&&!CREATIVE&&mnDyn()<mnDynMax()){mnS().dyn=mnDynMax();PW.save();MND.sg='';}});
MN_ENTER.push(()=>{MNR.lv=[];MNR.pl=[];MNR.dy=[];MNR.rk=[];MNR.dry=[];MNR.hop=null;MNR.fl=null;MNR.okY=null;});
MN_LEAVE.push(()=>{for(const o of MNR.dy)scene.remove(o.g);MNR.lv=[];MNR.pl=[];MNR.dy=[];MNR.rk=[];if(MNR.rm)MNR.rm.count=MNR.ri.count=0;});
