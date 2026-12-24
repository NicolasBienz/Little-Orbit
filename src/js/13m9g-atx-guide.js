/* ---------- the pilot fish (13m9g) ---------- help that builds up when somebody is stuck at a machine, for all seventeen ----------
   ATX_NEXT[id](m) → what the next right thing to touch is (a world point), or null when there's nothing to show. It's only asked now and then (every .4 s), never says it in words and never does it for you.
   ATXY: near an unsolved machine, awake and with air, m.stk counts the seconds without getting further. After ATXY_W[0] a small glowing fish comes, swims to that thing and knocks on it three times; if that doesn't help she comes back sooner each time.
   Getting further by yourself (a new next thing) takes seconds off again, so somebody who is doing well never meets her. One mesh for the body, one for the tail, the city's own material; nothing is made while playing. */
const ATXY_W=[20,16,12,9];
const atxTurn=(k,n)=>((Math.round(k)%n)+n)%n;
/* the shortest way to 4 in the tall tube, from [a, b]: the first lever (order of the levers in 13m9d) */
function atxBathNext(a,b){const mv=[(a,b)=>[5,b],(a,b)=>[0,b],(a,b)=>{const n=Math.min(a,3-b);return[a-n,b+n];},(a,b)=>{const n=Math.min(b,5-a);return[a+n,b-n];},(a,b)=>[a,3],(a,b)=>[a,0]],Q=[[a,b,-1]],seen={[a+'|'+b]:1};for(let i=0;i<Q.length;i++){const[x,y,f]=Q[i];if(x===4)return f;mv.forEach((g,k)=>{const[p,q]=g(x,y);if(!seen[p+'|'+q]){seen[p+'|'+q]=1;Q.push([p,q,f<0?k:f]);}});}return-1;}
/* the way through the pipes from here on: the first piece that must be turned */
function atxPipeNext(m){const seen=new Set(),go=(x,y,f)=>{if(x===4&&y===2&&f===3)return[];const t=m.T.find(e=>e.x===x&&e.y===y);if(!t||seen.has(t))return null;seen.add(t);for(let k=0;k<4;k++){const r=(t.r+k)%4,c=t.c.map(e=>(e+r)%4);if(c.includes(f))for(const e of c)if(e!==f){const q=go(x+[0,1,0,-1][e],y+[-1,0,1,0][e],(e+2)%4);if(q)return[[t,k],...q];}}seen.delete(t);return null;};const P=go(0,0,3),w=P&&P.find(e=>e[1]);return w?w[0].p:null;}
const ATX_NEXT={
 stair:m=>m.i<8?m.L[m.i].p:null,
 gate2:m=>{for(let i=0;i<3;i++)if(atxTurn(m.R[i].to/(axPi/4),8))return m.sp[2-i].p;return null;},
 avenue:m=>{for(let i=0;i<4;i++)if(atxTurn(m.H[i].k,8)!==m.W[i])return m.sp[i].p;return null;},
 acro:m=>{for(const N of m.N)if(N.o&&atxTurn(N.s,16)!==N.sol)return N.w(0,1.5,0,m.np||(m.np=new THREE.Vector3()));return null;},
 market:m=>{for(let i=4;i>=0;i--)if(((m.want>>i)&1)!==m.J[i].to)return m.sp[i].p;return null;},
 arena:m=>m.go?m.R[m.i].p:m.sp[0].p,
 obs:m=>m.E,
 hill:m=>{const c=m.C.find(c=>!c.done);return c?c.p:null;},
 baths:m=>{const k=atxBathNext(m.A[0],m.A[1]);return k<0?null:m.sp[k].p;},
 palace:m=>{if(m.sel>=0){const j=m.O[m.sel];return m.sp[j].p;}const i=m.O.findIndex((k,i)=>k!==i);return i<0?null:m.sp[i].p;},
 heart:m=>m.st===0?m.sp[5].p:m.st===2?m.C[m.seq[m.i]].p:null,
 aqua:atxPipeNext,
 wall:m=>{const me=atxMe(_axD);let b=null,d=1e9;for(const h of m.h)if(h.T<=0){const l=h.p.distanceTo(me);if(l<d){d=l;b=h.p;}}return b;},
 light:m=>{const i=m.code.findIndex((c,i)=>c!==m.set[i]);return m.sp[i<0?6:i].p;},
 tombs:m=>{const d=m.done1,ok=d.every((x,j)=>x===m.sol[j]);return m.T>0||!ok||d.length>3?null:m.sp[m.sol[d.length]].p;},
 ships:m=>m.run?null:m.sp[0].p,
 abyss:m=>{const s=m.S.find(s=>!s.on);return s?s.p:null;}};
var ATXY={st:'off',p:new THREE.Vector3(),v:new THREE.Vector3(),to:new THREE.Vector3(),f:new THREE.Vector3(0,0,1),t:0,m:null,bk:0,n:0,nx:null,w:0,Ln:null,Lt:0};
const _ahA=new THREE.Vector3(),_ahB=new THREE.Vector3(),_ahC=new THREE.Vector3();
ATX.F.push(G=>{const H=ATXY,g=H.g=new THREE.Group();
  g.add(atxMesh(atxGeo('pfB',K=>{K.tone(.05);{const P=[],Q=[];/* round in front, thin at the tail: [z, half width, half height] */for(const[z,a,b]of[[.300,.004,.006],[.294,.026,.036],[.278,.046,.064],[.245,.066,.094],[.195,.084,.122],[.13,.095,.141],[.05,.099,.149],[-.03,.095,.143],[-.11,.075,.112],[-.17,.045,.070],[-.215,.022,.040],[-.225,.004,.02]]){P.push([0,.004,z]);Q.push([a,b]);}K.loft(P,Q,18,AM.glow);}
    K.tube([[-.050,-.018,.268],[-.036,-.046,.270],[0,-.056,.278],[.036,-.046,.270],[.050,-.018,.268]],.0075,5,AM.dark);
    for(const[z,a,b]of[[.09,.100,.149],[-.02,.099,.148],[-.12,.073,.110]])K.loft([[0,.006,z+.02],[0,.006,z-.02]],[[a,b],[a,b]],16,AM.dark);
    for(const s of[-1,1]){K.ball(s*.066,.045,.17,.030,.040,.036,AM.marble,{seg:10});K.ball(s*.088,.045,.182,.012,.022,.016,AM.dark,{seg:8});K.loft([[s*.09,-.02,.06],[s*.17,-.05,-.03]],[[.008,.03],[.004,.055]],6,AM.coral);}
    K.loft([[0,.13,.09],[0,.21,-.02],[0,.16,-.11]],[[.006,.03],[.006,.05],[.004,.02]],6,AM.coral);
    /* her lamp, on a stalk like the deep ones have, so you see her at night */K.tube([[0,.13,.17],[0,.25,.24],[0,.25,.34]],[.012,.009,.007],5,AM.bronze);K.ball(0,.225,.355,.036,.036,.036,AM.glow,{seg:10});}),0));
  const T=H.tail=atxMesh(atxGeo('pfT',K=>{K.tone(.05);for(const s of[-1,1])K.loft([[0,s*.01,0],[0,s*.10,-.10],[0,s*.16,-.18]],[[.014,.03],[.010,.045],[.004,.012]],6,AM.coral);}),0);T.position.set(0,0,-.21);g.add(T);g.scale.setScalar(2);g.visible=false;G.add(g);});
function atxHoff(pop){const H=ATXY;if(H.st==='off')return;if(pop)atlBubble(H.p,7,.35);H.st='off';H.g.visible=false;}
/* the machine you're busy with: the nearest unsolved one within reach of its next thing */
function atxHm(){const me=atxMe(_ahA);let b=null,d=1e9;for(const m of ATX.near){if(!m.can||!m.can()||m.isLit||!ATX_NEXT[m.id])continue;let l;if(m.id==='wall')l=m.h.some(h=>h.T>0)?14:99;else{l=m.c.distanceTo(me);for(const q of m.sp)l=Math.min(l,q.p.distanceTo(me));if(m.id==='stair')for(const q of m.L)l=Math.min(l,q.p.distanceTo(me));if(m.id==='hill')for(const c of m.C)l=Math.min(l,c.p.distanceTo(me));}if(l<15&&l<d){d=l;b=m;}}return b;}
ATX.tick.push((()=>{const f=dt=>{const H=ATXY;if(!H.g)return;if(!fp||fp.inRocket||flight||VIT.down||!fp.swim||(typeof ATXW!=='undefined'&&ATXW.mode==='ride')){atxHoff();return;}
  if((H.w-=dt)<0){H.w=.4;const m=H.m=atxHm();if(m){/* his riddle once more, now that you're there */if(H.told!==m.id&&atxS().tip===m.id&&m.id!=='wall'){H.told=m.id;if(m.id!=='stair'||atxN())toast(atxTipS('').replace(/<[^>]+>/g,''),true,5000);}const n=ATX_NEXT[m.id](m);if(m.nx!==undefined&&n!==m.nx&&n){m.stk=Math.max(0,(m.stk||0)-14);if(H.st!=='off'&&H.st!=='knock'){H.st='joy';H.t=0;}}m.nx=n;}}
  const m=H.m;if(H.st==='off'){if(!m||!m.nx||GNT.held||ATL.ride||oxPause())return;if(!m.go&&!m.run)m.stk=(m.stk||0)+dt;if(m.stk<ATXY_W[Math.min(3,m.nh||0)])return;m.stk=0;m.nh=(m.nh||0)+1;
    /* she comes from the side of what you see */const c=camera.position;_ahB.crossVectors(camera.getWorldDirection(_ahA),camera.up).normalize();H.p.copy(c).addScaledVector(_ahA,2.4).addScaledVector(_ahB,-1.7);H.Ln=atlNear(H.p,14);seaFree(H.p,.3,H.Ln);H.v.set(0,0,0);H.f.copy(_ahB);H.st='hi';H.t=0;H.bk=0;H.of=m;H.g.visible=true;atlBubble(H.p,8,.4);atxNote('glk',81,{v:.5},H.p);atxNote('glk',86,{v:.5,at:.13},H.p);
    const S=atxS();if(!S.pf){S.pf=1;atxSave();toast('A pilot fish! She knows the way');}return;}
  if(!m||m!==H.of){if(H.st!=='bye'){H.st=H.of&&H.of.isLit?'joy':'bye';H.t=0;H.of=m||H.of;if(!m)H.end=1;}}
  H.t+=dt;const u=_ahA.copy(H.p).normalize(),t=ATX.t,tg=m&&m.nx;let sp=2.2,look=null;
  if(H.st==='hi'){/* a loop before your nose */H.to.copy(camera.position).addScaledVector(camera.getWorldDirection(_ahB),2.1).addScaledVector(camera.up,.25*Math.sin(H.t*5));sp=3;look=camera.position;if(H.t>1.3){H.st='go';H.t=0;}}
  else if(H.st==='go'||H.st==='knock'){if(!tg){H.st='bye';H.t=0;return;}/* beside it, on your side */const d=_ahB.copy(camera.position).sub(tg);d.addScaledVector(u,-d.dot(u)*.7);const l=d.length();d.multiplyScalar((H.st==='knock'?.42+.34*Math.abs(Math.cos(H.t*4.2)):.8)/(l||1));H.to.copy(tg).add(d).addScaledVector(u,.12);look=tg;sp=4.2;
    /* she waits for somebody who's slow */if(H.st==='go'&&H.p.distanceTo(camera.position)>9&&l>9)sp=.8;if(H.st==='go'&&(H.p.distanceTo(H.to)<.3||H.t>7)){H.st='knock';H.t=0;H.n=0;}
    if(H.st==='knock'){const n=Math.floor(H.t*4.2/axPi+.5);if(n>H.n){H.n=n;atxSnd('ck-clink',{g:.35,rate:1.5},tg,22);atlBubble(H.to,2,.2);}if(H.t>2.6){H.st='wait';H.t=0;}}}
  else if(H.st==='wait'){/* round it, slowly */const a=t*1.1;_ahB.set(u.z,0,-u.x);if(_ahB.lengthSq()<1e-4)_ahB.set(1,0,0);_ahB.normalize();_ahC.crossVectors(u,_ahB);if(tg)H.to.copy(tg);else H.to.copy(H.p);H.to.addScaledVector(_ahB,Math.cos(a)*.9).addScaledVector(_ahC,Math.sin(a)*.9).addScaledVector(u,.35);sp=1.4;/* you look the other way: she comes and fetches you */if(tg&&H.t>.8&&H.bk<2&&_ahB.copy(tg).sub(camera.position).normalize().dot(camera.getWorldDirection(_ahC))<.55){H.bk++;H.st='hi';H.t=0;}else if(H.t>7){H.st='bye';H.t=0;}}
  else if(H.st==='joy'){/* yes! a somersault */H.to.copy(H.p).addScaledVector(u,1.2*Math.cos(H.t*8)).addScaledVector(H.f,1.2);sp=2.4;if(H.t>1.1){H.st=H.end?'bye':'wait';H.t=0;H.end=0;}}
  else{H.to.copy(H.p).addScaledVector(H.f,2).addScaledVector(u,.8);sp=3.2;if(H.t>1.5){atxHoff(1);return;}}
  if(t>H.Lt){H.Lt=t+.6;H.Ln=atlNear(H.p,8);}
  const d=_ahB.copy(H.to).sub(H.p),l=d.length();d.multiplyScalar(Math.min(sp,l*3.5)/(l||1));H.v.lerp(d,Math.min(1,dt*6));H.p.addScaledVector(H.v,dt);seaFree(H.p,.16,H.Ln);
  const go=H.v.length();if(look&&go<.9)_ahC.copy(look).sub(H.p);else _ahC.copy(H.v);if(_ahC.lengthSq()>1e-5){_ahC.normalize();H.f.lerp(_ahC,Math.min(1,dt*8)).normalize();}
  const z=H.f,x=_ahB.crossVectors(u,z);if(x.lengthSq()<1e-4)return;x.normalize();const y=_ahC.crossVectors(z,x);H.g.position.copy(H.p);H.g.quaternion.setFromRotationMatrix(_axM.makeBasis(x,y,z));H.ph=(H.ph||0)+dt*(7+go*5);H.tail.rotation.y=Math.sin(H.ph)*.6;H.g.rotateY(-Math.sin(H.ph)*.10);
  };f.off=()=>atxHoff();return f;})());
