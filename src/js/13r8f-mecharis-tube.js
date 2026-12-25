/* ---------- the speaking tube at the works (13r8f) ----------
   A brass horn on a pipe by the road, at the edge of the first plot (MCTB.x, z on the works): Mr. Rivett at the other end. Orders and the workshop's upgrades without the walk to the clock. It hoots, wobbles while he talks, and blows a puff when he hangs up. */
const MCTB={x:3.4,z:25.6,yaw:.35,m:null,h:null,t:0,talk:0,at:null,n:0};
MEC_LD.push(function*(){const F=mecLocal('works',MCTB.x,MCTB.z,MCTB.yaw),y=mecH(F.o),p=F.o.clone().multiplyScalar(MEC_R+y),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.x,F.o,F.z));
 yield*mecMake('works',MCTB.x,MCTB.z,MCTB.yaw,{seed:3},K=>{K.fx=()=>{};const ir=cM(0x4a4f58),br=cB(0xd9a441),rd=cP(0xb03a28),dk=cM(0x2f343d);
  K.lathe([[.42,-.10],[.42,.06],[.36,.10],[.17,.13],[.17,.26],[.10,.30]],20,ir,{cap:0});K.rivs(8,.35,.105,.026,br);
  /* up, over in a bend, and back down into the ground: that is where the voice comes from */K.tube([[0,.2,0],[0,.7,0],[0,1.02,0],[0,1.18,.05],[0,1.25,.16]],.075,12,cP(0x3f6a72));for(const h of[.45,.92])K.lathe([[.08,h-.035],[.105,h-.025],[.105,h+.025],[.08,h+.035]],14,br,{cap:0});
  K.tube([[0,.62,0],[-.18,.62,-.02],[-.26,.55,-.03],[-.27,.3,-.03],[-.27,-.1,-.03]],.045,9,dk);
  /* the little bell board: MR. RIVETT's hat on a round plate */K.push();K.mv(0,1.80,-.02);K.rx(Math.PI/2);K.lathe([[.001,-.03],[.22,-.03],[.235,0],[.22,.03],[.19,.035],[.185,.022],[.001,.022]],24,rd,{cap:0});K.pop();K.tube([[0,1.18,.0],[0,1.60,-.02]],.028,7,br);
  K.box(.19,.022,.02,cS(0x14110f),{x:0,y:1.745,z:.025});K.box(.115,.10,.02,cS(0x14110f),{x:0,y:1.765,z:.025,bot:1});K.box(.117,.022,.022,cP(0xe8a03c),{x:0,y:1.77,z:.026,bot:1});
  K.cc(.22,0,1.7);});
 const h=MCTB.h=bolProp(K=>{/* the horn, from the bend's end towards you */const br=cB(0xe0ac48),W=[[.075,-.02],[.085,.03],[.08,.08],[.086,.16],[.115,.24],[.17,.30],[.205,.315],[.212,.325],[.20,.332]];K.rx(1.25);K.lathe(W,26,br,{cap:0});K.lathe([[.196,.33],[.15,.29],[.09,.22],[.05,.14],[.001,.12]],22,cS(0x2a1408),{cap:0});K.lathe([[.088,.02],[.105,.03],[.105,.06],[.088,.07]],16,cM(0x4a4f58),{cap:0});});
 h.position.copy(p).add(new THREE.Vector3(0,1.25,.15).applyQuaternion(q));h.quaternion.copy(q);h.userData.far=60;mecG().add(h);MEC.prop.push(h);MCTB.at=p.clone().addScaledVector(F.o,1.15);MCTB.F=F;yield;});
/* the horn: hoots, then his voice in it */
function mctbHoot(){MCTB.t=mcrT0();busIn('npc',()=>{sample('org-49',{g:.20,rate:1.5,dur:.22,off:.05});sample('org-49',{g:.24,rate:2.0,at:.2,dur:.34,off:.05});sample('lum-hiss',{g:.05,rate:1.5,at:.1,dur:.4});});}
const MCTBL=['Speak up! Not that much.','Works? This is the clock. I can see you from here. Stand straight.','You again. Good. I had just run out of people to correct.','Whoever is blowing into this tube: stop it.','If this is about the noise, I like the noise.'];
PW.spot('mecharis',{id:'tube',r:2.2,at:()=>MCTB.at,on:()=>MEC.on&&!!MCTB.at&&mcrS().st>=2,t:'Mr. Rivett',a:'Call',use(){mctbHoot();const N=mcrFolk.rivett,bye=()=>{MCTB.talk=0;if(MCTB.at){mcrSpark(MCTB.at,3);busIn('npc',()=>sample('lum-hiss',{g:.07,rate:1.8,dur:.3}));}},go=t=>[()=>{bye();PW.open('mecharis',t);}][0];
  setTimeout(()=>{if(!MEC.on||!fp||dlg||CIN.on)return;MCTB.talk=1;PW.say('mec_tube','Mr. Rivett',[MCTBL[MCTB.n++%MCTBL.length]],[['Orders',go('contracts')],['Workshop',go('ups')],['Hang up',bye]],{pitch:150,end:bye});if(N&&!N.lead)N.re={p:'point',t:mcrT0()+3};},620);}});
{const e=new THREE.Euler(),q=new THREE.Quaternion();let q0=null;MCRTK.push((dt,t)=>{const h=MCTB.h;if(!h||!h.visible)return;if(!q0)q0=h.quaternion.clone();const a=t-MCTB.t,k=a<.6?Math.exp(-a*4):0,w=MCTB.talk&&dlg?.5+.5*Math.sin(t*17)*Math.sin(t*5.3):0;h.scale.set(1+.22*k+.07*w,1+.22*k+.07*w,1+.30*k*Math.cos(a*26)+.06*w);h.quaternion.copy(q0).multiply(q.setFromEuler(e.set(.05*Math.sin(t*9)*w,.05*Math.sin(t*7.1)*w,0)));});}
MEC_IN.push(()=>{MCTB.talk=0;if(PW.W.mecharis)PW.W.mecharis.upAt='Go to Mr. Rivett or the speaking tube at the works to upgrade';});
