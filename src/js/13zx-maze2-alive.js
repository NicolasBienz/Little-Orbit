/* ---------- the purple monsters are never just standing there (13zx-maze2-alive) ----------
   Laid over 13h1's pose and 13zx-maze's moves (E.za = what it is doing, MZXM.DO[id] = how), nothing here changes a blow, its timing or a hitbox.
   Always, on every one nearer than MZLF.far: E.lf = its life. Weight goes from leg to leg and now and then ONE foot is lifted and put down somewhere a little else (F.o, the foot's own spot), the back bends into turns (mzBend, called in 13h1's pose),
   the head looks where it's going, round the corner it is about to take, at you, at a noise, at another one; it limps on fewer legs, a blow throws the body back (springs hx, hz) and a lost leg makes it stumble. Each has its own seed and its own pace (E.tv), so no two are in step.
   Moves: MZLF.D[id] = seconds; DO[id](t,E,o): o = 13zx-maze's (y,p,r body, hp,hy,hr head, j jaw), on top of it L = E.lf: L.X L.Y L.Z L.YW body off its feet, L.BS L.BP L.BT back bent aside, down, twisted, L.TU L.TS L.TW tail up, aside, how much it swings, L.look (world place) and
   grip(E,i,x,y,z) holds foot i at a place in its own frame. All of it is eased, so a move only says where things should be. A.ok(E) = may it go on (else only while it idles). A.wall = it walks up to that wall first.
   Which move when: idle() calm on the ground, hang() on a wall, greet() two together, wait() in a hunt while it can't strike (held back by the crowd, between two blows, you're above it), it also circles then (E.cv).
   Its voice: mzV(kind,E) → purpleVoice (13h1c). Tests: tools/worlds/maze/monsters.js (film strips, sliding feet, heads in walls, ms). */
var MZLF={on:true,far:30,only:null};
const mzV=(k,E)=>{if(typeof purpleVoice==='function')try{purpleVoice(k,E);}catch(e){}};
/* the back: four joints, each takes a share; axes in each joint's own parent, measured once on the model */
var MZBN=null;const _mbq=new THREE.Quaternion();
function mzBendAxes(){const N=['tripoSpine_0','tripoSpine_1','tripoSpine_2','tripoSpine_3','tripoSpine_4'],r=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-Math.PI/2),q=new THREE.Quaternion();MZ_TPL.updateMatrixWorld(true);MZBN=N.map(n=>{let b=null;MZ_TPL.traverse(o=>{if(o.isBone&&mzName(o.name)===n)b=o;});b.parent.getWorldQuaternion(q);q.invert().multiply(r);return[[1,0,0],[0,1,0],[0,0,1]].map(v=>new THREE.Vector3(...v).applyQuaternion(q).normalize());});}
const mzTurnB=(b,A,p,y,r)=>{if(y)b.quaternion.premultiply(_mbq.setFromAxisAngle(A[1],y));if(p)b.quaternion.premultiply(_mbq.setFromAxisAngle(A[0],p));if(r)b.quaternion.premultiply(_mbq.setFromAxisAngle(A[2],r));};
function mzBend(E,on){const L=E.lf;if(!L)return;const M=E.mdl;if(!M.sp){M.sp=[];M.sq=[];M.inner.traverse(o=>{const k=o.isBone?['tripoSpine_0','tripoSpine_1','tripoSpine_2','tripoSpine_3'].indexOf(mzName(o.name)):-1;if(k>=0){M.sp[k]=o;M.sq[k]=o.quaternion.clone();}});}
  if(!on){if(M.sb){for(let k=0;k<4;k++)M.sp[k].quaternion.copy(M.sq[k]);M.sb=0;}return;}
  if(!MZBN)mzBendAxes();if(Math.abs(L.bs)+Math.abs(L.bp)+Math.abs(L.bt)<.004)return;M.sb=1;for(let k=0;k<4;k++){const w=[.14,.24,.28,.34][k];M.sq[k].copy(M.sp[k].quaternion);mzTurnB(M.sp[k],MZBN[k],L.bp*w,L.bs*w,L.bt*w);}}
{const V3=THREE.Vector3,PI=Math.PI,S=Math.sin,C=Math.cos,D=MZLF.D={},DO=MZXM.DO,rnd=(a,b)=>a+(b-a)*Math.random(),cl=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},env=(t,d,a=.35,b=.4)=>sm(0,a,t)*(1-sm(d-b,d,t)),
  _a=new V3(),_b=new V3(),_c=new V3(),_q=new THREE.Quaternion(),_v=new V3(),now=()=>performance.now()/1000,calm=E=>!E.dead&&(E.mode==='idle'||E.mode==='wander'),leg=(E,i)=>!E.part||E.part[i]>0,mine=E=>E.role!=='boss'&&E.role!=='mimic'&&!E.ent;
 const life=E=>E.lf||(E.lf={s:Math.random()*60,t:Math.random()*20,x:0,y:0,z:0,yw:0,bs:0,bp:0,bt:0,X:0,Y:0,Z:0,YW:0,BS:0,BP:0,BT:0,TU:0,TS:0,TW:1,hx:0,hz:0,vx:0,vz:0,fd:Math.random()*2,gy:0,gp:0,Gy:0,Gp:0,gt:0,gw:1,hu:0,st:0,lp:0,yr:0,ws:0,look:null,hd:null,fw:null,wt:0,g:[0,1,2,3,4,5].map(()=>({on:0,k:14,v:new V3()})),gq:null,h0:new V3().copy(E.h),sp0:0});
 const grip=MZLF.grip=(E,i,x,y,z,k=14)=>{if(!leg(E,i))return;const g=E.lf.g[i];g.on=1;g.k=k;g.v.set(x,y,z);};
 const once=(E,k,f)=>{const A=E.za;if(!A||(A.did||0)&(1<<k))return;A.did=(A.did||0)|(1<<k);f();},hiss=(E,f)=>{if(E.near<16)try{busIn('foe',()=>f(Math.pow(1-E.near/16,2)));}catch(e){}};
 /* ================= the moves ================= */
 const def=(id,d,f)=>{D[id]=d;DO[id]=(t,E,o)=>f(t,E,o,life(E),E.za);};
 /* licks and nibbles its claws clean, first one, then the other */
 def('groom',[5.6,7.4],(t,E,o,L,A)=>{const h=A.d/2,k=t<h?0:1,i=k^(A.s||0),u=t-k*h,e=env(u,h,.4,.35),s=i?1:-1,lick=S(u*6.5);o.y=-.10;o.p=-.06;L.X=-.12*s*e;L.BP=.30*e;L.BS=.22*s*e;o.hp=.34*e+.09*lick*e;o.hy=.12*s*e;o.hr=.22*s*e+.06*S(u*13)*e;o.j=(.13+.10*Math.max(0,lick))*e;L.gw=.1;L.TW=.6;if(u>.15&&u<h-.35)grip(E,i,s*(.20+.03*lick),.50+.05*S(u*6.5+1),1.30+.05*lick,10);const n=Math.floor(u*6.5/6.283);if(n!==E.zs&&e>.6){E.zs=n;if(n%2)mzV('click',E);}});
 /* a middle leg comes up and rakes the side of its neck */
 def('itch',[2.8,3.8],(t,E,o,L,A)=>{const e=env(t,A.d),i=A.s?3:2,s=A.s?1:-1,c=S(t*30);o.r=-.10*s*e;o.y=-.05*e;L.X=-.13*s*e;L.BS=.42*s*e;L.BP=.14*e;L.BT=.20*s*e;o.hr=.42*s*e+.05*c*e;o.hy=.22*s*e;o.hp=.10*e;o.j=(.20+.05*c)*e;L.gw=0;if(t>.3&&t<A.d-.35)grip(E,i,s*(.44+.04*c),.86+.07*c,.74+.10*c,30);});
 /* like a cat: chest down, front claws far out, a wide yawn; then forward, the hind leg long behind it */
 def('stretch',[4.6,5.4],(t,E,o,L)=>{const a=sm(.1,1.0,t)*(1-sm(2.3,2.9,t)),b=sm(2.6,3.2,t)*(1-sm(3.9,4.4,t)),y=sm(.9,1.4,t)*(1-sm(2.0,2.4,t));o.y=-.24*a+.05*b;o.p=.26*a-.12*b;L.Z=-.26*a+.30*b;L.BP=-.30*a+.12*b;o.hp=-.42*y-.12*a+.10*b;o.j=.78*y;o.hr=.12*S(t*2.2)*y;L.TU=.55*a-.3*b;L.TW=.4;L.gw=0;if(a>.05&&t<2.7)for(const i of[0,1])grip(E,i,(i?1:-1)*.58,.03+.015*S(t*9+i*2)*y,1.72,7);if(t>2.9&&t<4.0)grip(E,5,.03,.10+.10*b,-1.62,7);if(y>.1)once(E,0,()=>mzV('yawn',E));});
 def('yawn',[2.8,3.4],(t,E,o,L)=>{const a=sm(.2,.9,t)*(1-sm(1.6,2.1,t)),c=sm(1.9,2.2,t)*(1-sm(2.6,2.9,t));o.y=.05*a;o.p=-.16*a;L.BP=-.28*a;o.hp=-.38*a+.10*c;o.hr=.26*a*S(E.lf.s)+.05*S(t*30)*a;o.j=.82*a+.14*Math.abs(S(t*9))*c;L.TU=.35*a;L.TW=.4;L.gw=.2;once(E,0,()=>mzV('yawn',E));});
 /* curled up; its feet kick in a dream. How it ends: startle */
 def('doze',[9,17],(t,E,o,L,A)=>{const k=sm(0,1.3,t),b=.5+.5*S(t*1.35+L.s),s=A.s===1?-1:1,dr=S(t*.7+L.s)>.86?1:0;o.y=(-.58+.05*b)*k;o.p=.04;o.r=.07*s*k;L.BS=.62*s*k;L.BP=.18*k;o.hp=.26-.06*b;o.hr=.24*s;o.hy=.30*s*k;o.j=.05*b;o.lie=k;L.gw=0;if(dr){o.hy+=.05*S(t*17);const i=2+(Math.floor(L.s)%3);grip(E,i,E.mdl.feet[i].rest.x*1.2,.03+.04*Math.max(0,S(t*15)),E.mdl.feet[i].rest.z*1.1+.06*S(t*15),12);}const n=Math.floor((t*1.35+L.s)/6.283);if(n!==E.zs){E.zs=n;if(n%3===0)mzV('idle',E);}});
 /* up out of its sleep with all six legs at once; which way? */
 def('startle',[2.4,2.9],(t,E,o,L)=>{const j=sm(0,.10,t)*(1-sm(.25,.55,t)),w=1-sm(1.9,2.4,t),h=Math.floor(t/.42),e=sm(0,.12,t%.42),q=n=>n<1?0:S(n*2.7+L.s)*.75;o.y=.20*j+.03;o.p=-.18*j-.06*w;o.hy=(q(h)+(q(h+1)-q(h))*e)*w;o.hp=-.16*w;o.j=.42*j+.08*w;L.BS=.3*o.hy;L.TU=.6*j;L.TW=1.8;L.gw=0;once(E,0,()=>{E.b.vy+=2.4;for(const F of E.mdl.feet)if(!F.g){F.t=0;F.from.copy(F.w);F.h=.24+.1*Math.random();F.d=.20+.12*Math.random();}mzV('hiss',E);});});
 /* a claw on the stone, tick, tick, and an ear to it */
 def('tap',[4.0,5.2],(t,E,o,L,A)=>{const u=t%1.9,s=A.s?1:-1,i=A.s?1:0,on=u<1.05,h=Math.max(0,S(u*PI/.35)),l=sm(1.0,1.25,u)*(1-sm(1.7,1.9,u)),z=Math.max(.8,E.zd||1.1);o.y=.03;o.p=-.10;L.BP=-.10;o.hr=.42*s*l;o.hy=-.25*s*(1-l)-.12*s*l;o.hp=-.05-.10*l;L.Z=.10*l;L.gw=0;if(t>.15&&t<A.d-.35)grip(E,i,s*.40,1.02+(on?.03*h:-.04),z-.05-(on?.17*h:.02),26);const n=Math.floor(t/1.9)*3+Math.floor(Math.min(u,1.04)/.35);if(n!==E.zs&&on&&u>.3){E.zs=n;mzV('click',E);}});
 /* turns something over with one claw, nose right behind it */
 def('paw',[3.2,4.4],(t,E,o,L,A)=>{const e=env(t,A.d),i=A.s?1:0,s=A.s?1:-1,c=t*7,dn=S(c)>-.3;o.y=-.13*e;o.p=.16*e;L.BP=.26*e;L.BS=.10*s*e;L.X=-.08*s*e;o.hp=.26*e+.06*S(t*19)*e*(dn?0:1);o.hy=.16*s*e;o.hr=.14*s*S(t*2)*e;L.gw=0;if(t>.3&&t<A.d-.35)grip(E,i,s*(.30+.10*S(c*.5)),.03+.20*Math.max(0,C(c)),1.30+.26*S(c),16);if(E.near<9&&dn&&Math.random()<.12){E.mdl.root.localToWorld(_a.set(s*.3,.06,1.1));MZRN.bit&&MZRN.bit('clay',_a,.05,null,1.6);}const n=Math.floor(t*1.7);if(n!==E.zs){E.zs=n;if(!(n%2))mzV('sniff',E);}});
 /* leans out and looks round the corner before it goes: L.cy = which way */
 def('peek',[1.9,3.0],(t,E,o,L,A)=>{const e=env(t,A.d,.5,.35),s=A.y>=0?1:-1,q=.5+.5*S(t*2.1);o.y=-.10*e;L.X=.20*s*e;L.Z=.16*e;L.BS=.55*s*e;L.BP=.12*e*(1-q)-.10*q*e;L.BT=-.16*s*e;o.hy=(.34+.16*S(t*2.6))*s*e;o.hr=-.18*s*e;o.hp=-.06+.10*S(t*1.7);L.TW=.25;L.gw=0;const i=s>0?1:0;if(t>.3&&t<A.d-.4)grip(E,i,s*.66,.16+.04*S(t*3),1.36,9);once(E,0,()=>mzV('sniff',E));});
 /* something moved: still as a stone, one claw in the air, the head comes round to it (L.look) */
 def('hark',[1.8,3.4],(t,E,o,L,A)=>{const e=env(t,A.d,.14,.4),i=A.s?1:0,s=A.s?1:-1;o.y=.08*e;o.p=-.12*e;L.BP=-.16*e;o.hr=.24*S(Math.floor(t/.8)*2.3+L.s)*e;L.TW=.08;L.TU=.25*e;L.gw=1.15;if(t<A.d-.35)grip(E,i,s*.52,.34,1.16,12);once(E,0,()=>mzV('idle',E));});
 /* two of them: nose to nose, then one snaps and the other jumps back; and round again. s = 0, 1 */
 def('greet',[4.6,5.6],(t,E,o,L,A)=>{const s=A.s,u=t%2.7,m=(Math.floor(t/2.7)+s)%2,b=sm(1.55,1.72,u)*(1-sm(1.90,2.35,u)),n=1-sm(1.4,1.6,u)*(1-sm(2.3,2.6,u));L.gw=.35;o.y=-.08*n;L.BP=.16*n;o.hp=.10*n+.07*S(t*17+s)*n;o.hy=(s?1:-1)*.34*S(t*1.9)*n;o.hr=.24*S(t*1.3+s*2)*n;
  if(m){L.Z=.34*b-.10*sm(1.3,1.55,u)*(1-sm(1.55,1.7,u));o.p=-.06*b;L.BP-=.18*b;o.j=.62*b*(u<1.86?1:.2);if(b>.05&&A.n!==Math.floor(t/2.7)){A.n=Math.floor(t/2.7);mzV('snarl',E);}}else{const r=sm(1.66,1.80,u)*(1-sm(2.1,2.6,u));L.Z=-.40*r;o.p=-.30*r;o.y+=.10*r;L.BP-=.22*r;o.j=.42*r;L.TU=.5*r;if(r>.2&&A.n!==Math.floor(t/2.7)){A.n=Math.floor(t/2.7);mzV('hiss',E);}}if(n>.6){const k=Math.floor(t*2+s);if(k!==E.zs){E.zs=k;if(!(k%3))mzV('sniff',E);}}});
 /* on a wall, head down, looking what is under it */
 def('hang',[3.2,5.6],(t,E,o,L,A)=>{const e=env(t,A.d,.7,.4),q=Math.floor(t/1.1),k=sm(0,.25,t%1.1),h=n=>S(n*2.4+L.s)*.8;L.BP=-.46*e;o.hp=-.34*e;o.hy=(h(q)+(h(q+1)-h(q))*k)*e;L.BS=.45*o.hy;o.hr=.2*S(q*1.7)*e;o.y=-.10*e+.03*S(t*1.8);o.j=(.10+.08*S(t*2.4))*e;L.TW=1.3;L.gw=.3;const i=A.s?1:0;if(t%2.3>1.7&&t<A.d-.5)grip(E,i,(i?1:-1)*(.62+.06*S(t*9)),.20,1.30+.1*S(t*9),10);if(e>.9)once(E,0,()=>mzV(E.near<18?'hiss':'idle',E));});
 /* ---- in a hunt, while it can't strike ---- */
 /* low, swaying, teeth bare, a claw that can't keep still */
 def('menace',[1.4,2.8],(t,E,o,L,A)=>{const e=env(t,A.d,.2,.25),i=A.s?1:0,s=A.s?1:-1,w=S(t*2.9+L.s);o.y=-.12*e;o.p=.05*e;L.X=.17*w*e;L.BS=-.26*w*e;L.BP=.10*e;o.hr=.20*w*e;o.j=(.18+.12*Math.max(0,S(t*5)))*e;L.TW=1.9;L.TU=.3*e;if(t%1.2>.35&&t%1.2<.95&&t<A.d-.3)grip(E,i,s*(.66+.05*S(t*22)),.10+.05*S(t*22+1),1.36+.12*S(t*11),14);once(E,0,()=>mzV('growl',E));});
 /* goes for you and doesn't: only its body moves, its feet stay where they are, and the jaws shut on air */
 def('feint',[1.15,1.35],(t,E,o,L)=>{const a=sm(0,.22,t)*(1-sm(.24,.34,t)),b=sm(.26,.38,t)*(1-sm(.52,.85,t));L.Z=-.24*a+.46*b;o.y=-.14*a+.03*b;o.p=.08*a-.10*b;L.BP=.20*a-.22*b;o.hp=-.14*b;o.j=.62*b*(1-sm(.44,.50,t));L.TU=.5*a;L.TW=1.6;if(b>.05)once(E,0,()=>mzV('snarl',E));});
 /* up on its hind legs, front claws at the air */
 def('rear',[1.5,1.9],(t,E,o,L,A)=>{const e=env(t,A.d,.24,.35);o.y=.17*e;o.p=-.50*e;L.Z=-.20*e;L.BP=-.20*e;o.hp=.26*e+.04*S(t*47)*e;o.hr=.09*S(t*41)*e;o.j=.66*e;L.TU=.5*e;L.TW=1.7;L.gw=.6;if(t>.12&&t<A.d-.3)for(const i of[0,1]){const c=t*11+i*PI;grip(E,i,(i?1:-1)*(.46+.08*S(c)),1.18+.26*S(c),1.18+.20*C(c),18);}once(E,0,()=>mzV('screech',E));});
 /* you are above it: up the side after you as far as it can, one claw after the other */
 def('reach',[2.4,3.6],(t,E,o,L,A)=>{const e=env(t,A.d,.3,.35);o.y=.20*e;o.p=-.60*e;L.Z=-.10*e;L.X=.06*S(t*4)*e;L.BP=-.26*e;o.j=(.24+.30*Math.max(0,S(t*4.3)))*e;L.TW=1.9;L.gw=1.2;if(t>.15&&t<A.d-.3)for(const i of[0,1]){const c=t*7+i*PI;grip(E,i,(i?1:-1)*(.36+.06*S(c)),1.55+.34*S(c),1.05+.12*C(c),16);}once(E,0,()=>mzV('snarl',E));});
 /* you may not be followed where you are (the clearing), or you're down */
 def('gloat',[2.4,3.2],(t,E,o,L,A)=>{const e=env(t,A.d,.3,.4),b=Math.abs(S(t*5));o.y=(.06+.06*b)*e;o.p=-.26*e;L.BP=-.26*e;o.hp=-.10*e+.05*S(t*40)*e;o.hr=.22*S(t*2.5)*e;o.j=(.40+.22*S(t*13))*e;L.TU=.7*e;L.TW=2;for(const i of[0,1])if(t%1<.5===!i&&t<A.d-.35)grip(E,i,(i?1:-1)*.62,.42,1.30,14);once(E,0,()=>mzV('roar',E));});
 def('barred',[2.6,3.8],(t,E,o,L,A)=>{const e=env(t,A.d),i=A.s?1:0,s=A.s?1:-1,c=t*5;o.y=-.08*e;L.X=.20*S(t*2)*e;L.BS=-.3*S(t*2)*e;L.BP=.10*e;o.j=(.24+.2*Math.max(0,S(t*3)))*e;L.TW=1.8;if(t>.3&&t<A.d-.35)grip(E,i,s*.5,.03+.16*Math.max(0,C(c)),1.36+.22*S(c),16);once(E,0,()=>mzV('hiss',E));});
 /* the start it gets when you turn up right in front of it, and how it shows itself from further off (13zx-maze's roar): the front claws come off the ground */
 def('bristle',[.55,.7],(t,E,o,L)=>{const e=sm(0,.07,t)*(1-sm(.2,.55,t));o.y=.16*e;o.p=-.16*e;L.BP=-.20*e;o.j=.55*e;L.TU=.6*e;L.TW=2;once(E,0,()=>mzV('screech',E));});
 {const r0=DO.roar;DO.roar=(t,E,o)=>{r0(t,E,o);const L=life(E),a=sm(.05,.22,t)*(1-sm(.60,.9,t));L.BP=-.22*a;L.TU=.7*a;L.TW=2;L.Z=-.14*a;if(t>.10&&t<.68&&E.sp<.6)for(const i of[0,1])grip(E,i,(i?1:-1)*(.60+.05*S(t*40+i)),.62+.10*S(t*31+i*2),1.34,20);};}
 /* the older ones get a back and a tail too */
 const plus=(id,f)=>{const f0=DO[id];if(f0)DO[id]=(t,E,o)=>{f0(t,E,o);f(t,E,o,life(E));};};
 plus('sniff',(t,E,o,L)=>{const u=sm(2.6,2.9,t%4.2)*(1-sm(3.7,4.1,t%4.2));L.BP=.34*(1-u)-.2*u;L.BS=.5*S(t*1.43)*(1-u);L.Z=.08*S(t*.9);L.gw=.2*u;o.p*=.6;});plus('listen',(t,E,o,L)=>{L.BS=.35*o.hy;L.TW=.2;L.gw=0;L.BP=-.12;});plus('shake',(t,E,o,L)=>{const a=S(Math.min(1,t/1.5)*PI);L.BT=.34*a*S(t*34+.8);L.BS=.10*a*S(t*17);L.TW=2.4;L.gw=0;});plus('scratch',(t,E,o,L)=>{L.BS=.10*S(t*7);L.gw=0;L.TW=1.4;});
 plus('tug',(t,E,o,L)=>{L.gw=0;L.BP=.10;L.BS=.12*S(t*2.7+L.s);L.TW=1.7;});plus('feed',(t,E,o,L)=>{L.gw=0;L.BP=.24;L.BS=.16*S(t*1.7+L.s);});plus('sleep',(t,E,o,L)=>{L.gw=0;L.BS=.30*o.hy;});plus('spar',(t,E,o,L)=>{L.gw=.3;L.TW=1.8;});plus('dig',(t,E,o,L)=>{L.gw=0;L.BP=.12;});
 /* ================= always ================= */
 const wrap=a=>a-Math.round(a/(2*PI))*2*PI;
 const before=(E,dt,L)=>{const M=E.mdl,A=E.za,w=A?A.w:0,b=E.b,sp=E.sp||0,hunt=E.mode==='chase'||E.mode==='attack',air=E.mode==='jump'||E.mode==='drop'||E.mode==='fall',lie=A&&(A.id==='doze'||A.id==='sleep')?w:0,n=E.part?mzLegsLeft(E):6,sc=E.sc||1;L.t+=dt*(E.tv||1);
  /* how fast it turns: it leans and bends into it */if(dt>1e-4){_a.crossVectors(L.h0,E.h);const y=E.wl?0:cl(Math.asin(cl(_a.dot(E.p),-1,1))/dt,-6,6);L.yr+=(y-L.yr)*Math.min(1,dt*7);L.h0.copy(E.h);const ac=cl((sp-L.sp0)/dt,-14,12);L.sp0=sp;b.vp-=ac*.016*169*Math.min(dt,.03);b.vr-=L.yr*cl(sp,0,4)*.012*169*Math.min(dt,.03);}
  const still=sp<.5&&!air&&!E.cv,q=1-lie;/* weight over to one side, then the other */if(still)L.wt+=dt;const ws=still&&!w?.075*S(L.t*.83+L.s)+.035*S(L.t*1.9):0,br=S(L.t*(hunt?3.6:1.9)+L.s);
  /* fewer legs: a dip and a lurch at each stride */let ly=0;if(n<6&&n>1&&sp>.25&&!E.wl){L.lp+=dt*(2.4+sp*2.2);const k=Math.max(0,S(L.lp));ly=-.055*Math.min(3,6-n)*k;let sd=0;for(let i=0;i<6;i++)if(!leg(E,i))sd+=Math.sign(M.feet[i].rest.x)||0;b.vr-=sd*.07*k*169*Math.min(dt,.03);}
  if(L.st>0){L.st-=dt;ly-=.16*Math.max(0,S(Math.min(1,L.st/.6)*PI));}
  const e=1-Math.exp(-dt*(hunt?11:7)),to=(k,v)=>{L[k]+=(v-L[k])*e;};
  /* thrown back by a blow */const st=Math.min(dt,.03);for(const[k,v]of[['hx','vx'],['hz','vz']]){L[v]+=(-L[k]*190-L[v]*17)*st;L[k]=cl(L[k]+L[v]*st,-.45,.45);}
  to('x',(L.X*w+ws*q));to('z',L.Z*w);to('y',L.Y*w+.012*br*q*(hunt?1.6:1));L.y+=ly*Math.min(1,dt*16);to('yw',L.YW*w);
  if(air){L.x*=1-e;L.z*=1-e;L.y*=1-e;}
  to('bs',L.BS*w+cl(L.yr*.16,-.4,.4)-ws*1.4);to('bp',L.BP*w+(hunt&&sp>1?-.05:0)+.02*br);to('bt',L.BT*w);const x0=L.x,z0=L.z;L.x+=L.hx;L.z+=L.hz;L.rx=x0;L.rz=z0;
  if(!E.tail){const k=1-Math.exp(-dt*5);E.tu=(E.tu||0)+(L.TU*w-(E.tu||0))*k;E.ts=(E.ts||0)+(L.TS*w+.10*S(L.t*.37+L.s)-(E.ts||0))*k;E.tw=(E.tw??1)+((w>.3?L.TW:hunt?1.5:1)-(E.tw??1))*k;}
  /* the feet: held, let go, or one of them moved a little */
  M.feet.forEach((F,i)=>{const g=L.g[i],on=g.on&&w>.35&&!air&&F.w;if(on){if(!F.tg)F.tg=new V3();M.root.localToWorld(F.tg.copy(g.v));F.g=1;F.gk=g.k*Math.min(1,w*1.2);}else if(F.g){F.g=0;F.t=0;F.from.copy(F.w);F.h=.05;F.d=.20;}g.on=0;if(F.o&&(sp>.8||air))F.o.multiplyScalar(Math.exp(-dt*5));});
  if(still&&!lie&&M.feet[0].w&&(L.fd-=dt)<=0){L.fd=hunt?rnd(.35,1.1):rnd(.8,2.6);const i=Math.floor(Math.random()*6),F=M.feet[i];if(leg(E,i)&&F.t>=1&&!F.g){(F.o||(F.o=new V3())).set(rnd(-.10,.10),0,rnd(-.15,.13));if(i===5)F.o.x*=2;F.t=0;F.from.copy(F.w);F.h=rnd(.06,.15);F.d=rnd(.20,.32);b.vy-=.18;L.X+=0;}}
  L.X=L.Y=L.Z=L.YW=L.BS=L.BP=L.BT=L.TU=L.TS=0;L.TW=1;L.gwn=L.gw;L.gw=1;L.hu=Math.max(0,L.hu-dt*2.6);};
 /* where it looks, after everything else */
 const after=(E,dt,L)=>{if(!mzHas(E,'head')||E.dead)return;const M=E.mdl,H=M.ch.head[0],J=M.ch.head[1],A=E.za,w=A?A.w:0,hunt=E.mode==='chase'||E.mode==='attack'||E.mode==='jump'||E.mode==='sting';let gw=1-w+w*L.gwn,y=0,p=0;L.gwn=1;if(E.mode==='attack'||E.mode==='jump')gw*=.35;
  const at=hunt&&fp?_a.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.35):L.look&&L.lt>0?_a.copy(L.look):null;if(L.lt>0)L.lt-=dt;
  if(at){M.root.worldToLocal(at);at.y-=.95;at.z-=.35;y=Math.atan2(at.x,at.z);p=-Math.atan2(at.y,Math.hypot(at.x,at.z));if(Math.abs(y)>2.5)y=0;}
  else if(!hunt){if(E.mode==='wander'&&E.to>=0&&E.sp>.3&&!E.wl){/* the head goes round the corner first */mzCellDir(E.to,_b).sub(E.p);_b.addScaledVector(E.p,-_b.dot(E.p));_c.crossVectors(E.p,E.h);y=Math.atan2(_b.dot(_c),_b.dot(E.h))*.9;p=.12+.06*S(L.t*2);}
   else{if((L.gt-=dt)<=0){L.gt=rnd(.5,2.4);L.Gy=rnd(-.75,.75);L.Gp=rnd(-.25,.34);}y=L.Gy;p=L.Gp;}}
  const lim=E.wl?.5:.95;y=cl(y,-lim,lim)*gw;p=cl(p,-.6,.45)*gw;const k=1-Math.exp(-dt*(hunt?10:6.5));L.gy+=(y-L.gy)*k;L.gp+=(p-L.gp)*k;
  const run=cl((E.sp||0)/4,0,1),br=S(L.t*(hunt?7:1.9)+L.s),hu=L.hu,yy=L.gy*.8+.45*hu*L.hs,pp=L.gp*.8-.35*hu+.025*br+.05*run*S(L.t*11),j=Math.max(0,(hunt?.07+.06*br:.015+.02*br)*(1-w))+.45*hu;(L.gq||(L.gq=new THREE.Quaternion())).copy(H.quaternion);(L.gj||(L.gj=new THREE.Quaternion())).copy(J.quaternion);
  if(!MZBN)mzBendAxes();mzTurnB(H,MZBN[4],pp,yy,.10*S(L.t*.61+L.s)*gw-.2*L.gy*gw+.3*hu*L.hs);if(j>.004){const X=M.jx||(M.jx=jawAx(M));J.quaternion.premultiply(_mbq.setFromAxisAngle(X,j));}};
 let JX=null;const jawAx=()=>{if(JX)return JX;let b=null;MZ_TPL.traverse(o=>{if(o.isBone&&mzName(o.name)==='Jaw')b=o;});const q=new THREE.Quaternion();b.parent.getWorldQuaternion(q);return JX=new V3(1,0,0).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),-PI/2)).applyQuaternion(q.invert()).normalize();};
 {const p0=mzPose;mzPose=function(E,dt){const L=MZLF.on&&!E.dead&&E.near<MZLF.far+(E.lf?4:0)?life(E):null,o=E.lf;if(o&&o.gq){const c=E.mdl.ch.head;c[0].quaternion.copy(o.gq);c[1].quaternion.copy(o.gj);o.gq=null;}
   if(!L){if(o){for(const F of E.mdl.feet){F.g=0;F.o=null;}E.lf=null;E.tu=E.ts=0;E.tw=1;}return p0(E,dt);}
   before(E,dt,L);p0(E,dt);L.x=L.rx;L.z=L.rz;after(E,dt,L);};}
 /* every one at its own pace, none starts at the clip's beginning */
 {const f0=mzPlay;mzPlay=function(E,n,o){const c=E.cur;f0(E,n,o);if(n!=='Idle'||!E.mdl)return;const A=E.mdl.acts.Idle;if(!A)return;if(c!=='Idle')A.time=Math.random()*A.getClip().duration;A.timeScale*=E.tv||(E.tv=rnd(.82,1.2));};}
 /* a blow: back from it, the head flung round, and with a leg gone it stumbles */
 {const f0=mzHitPart;mzHitPart=function(E,i,o){const n=mzLegsLeft(E),r=f0(E,i,o),L=E.lf;if(!L||!E.mdl)return r;const Q=_q.copy(E.mdl.root.quaternion).invert();if(o.dir)_v.copy(o.dir).applyQuaternion(Q);else _v.set(rnd(-1,1),0,-1);const k=o.trap?1.2:1;L.vx=cl(L.vx+_v.x*2.6*k,-4,4);L.vz=cl(L.vz+_v.z*2.6*k,-4,4);L.hu=1;L.hs=_v.x>=0?1:-1;E.b.vr-=_v.x*1.5;E.b.vp-=.9;const A=E.za;if(A&&A.id!=='roar')A.d=Math.min(A.d,A.t);
   if(mzLegsLeft(E)<n&&!E.dead){L.st=.6;E.b.vr-=(Math.sign(E.mdl.feet[i].rest.x)||0)*3;let m=0;for(let j=0;j<6&&m<2;j++){const F=E.mdl.feet[(i+1+j*2)%6];if(F.t<1||F.g||!F.w||!leg(E,(i+1+j*2)%6))continue;m++;(F.o||(F.o=new V3())).set((Math.sign(F.rest.x)||1)*.16,0,rnd(-.1,.15));F.t=0;F.from.copy(F.w);F.h=.16;F.d=.17;}}return r;};}
 /* ================= which move when ================= */
 const start=MZLF.start=(E,id,o={})=>{const d=D[id];E.zs=-1;return E.za={id,t:0,w:0,s:Math.random()<.5?0:1,d:d?rnd(d[0],d[1]):4,...o};};
 const wall=E=>{const G=mzGrid();for(let k=0,s0=Math.floor(Math.random()*4);k<4;k++){const s=(s0+k)%4;if(MZ.open.has(mzEdge(E.cell,G.nb[E.cell*4+s])))continue;const[a,b]=G.cor[E.cell*4+s],n=a.clone().add(b).normalize().sub(E.p);n.addScaledVector(E.p,-n.dot(E.p));if(n.length()*R<.5)continue;return{n:n.normalize(),A:a,B:b};}return null;};
 const ahead=E=>{if(!(E.to>=0))return 0;mzCellDir(E.to,_b).sub(E.p);_b.addScaledVector(E.p,-_b.dot(E.p));if(_b.length()*R<1)return 0;_c.crossVectors(E.p,E.h);return Math.atan2(_b.dot(_c),_b.dot(E.h));};
 const pals=(E)=>{for(const O of MZ.mons)if(O!==E&&O.mdl&&!O.dead&&!O.den&&!O.role&&!O.wl&&!O.za&&!E.pat===!O.pat&&(O.mode==='idle'||O.mode==='wander')&&mzLegsLeft(O)>3&&O.mdl.root.parent===MZ.g){const d=O.p.angleTo(E.p)*R;if(d<6&&d>1.2&&mzLine(E.p,O.p))return O;}return null;};
 const W1=[['groom',3],['itch',2],['stretch',1.6],['yawn',1.4],['doze',1.5],['paw',2.2],['sniff',2.6],['listen',1.4],['shake',1.2],['scratch',2.2],['tap',1.8],['peek',1.5],['greet',4]];
 MZXM.pick=1;
 const idle=E=>{const n=mzLegsLeft(E);if(n<2)return;/* one that follows a leader only has a moment */const quick=!!E.pat&&E.idleT<=.31;let O=null,W=null,s=0;const L=W1.filter(([k])=>{if(k===E.zl)return false;if(quick)return k==='sniff'||k==='listen'||k==='shake'||k==='itch'||k==='paw'||k==='yawn'||k==='peek';if(k==='scratch'||k==='tap')return n>4&&leg(E,0)&&leg(E,1)&&!E.role;if(k==='greet')return!E.pat&&!E.role&&(O=pals(E));if(k==='doze')return n===6&&E.near>10&&!E.role;return true;});for(const x of L)s+=x[1];s*=Math.random();let id=MZLF.only||(L.find(x=>(s-=x[1])<=0)||L[0])[0];
  if(id==='greet'){if(!O&&!(O=pals(E)))id='sniff';else{const d=rnd(...D.greet);start(E,id,{s:0,d,O});start(O,id,{s:1,d,O:E});E.mode=O.mode='idle';E.idleT=O.idleT=d+.6;E.zl=O.zl=id;return;}}
  if(id==='scratch'||id==='tap')W=wall(E)||(id='paw',null);const A=start(E,id,W?{wall:W}:{});if(!D[id])A.d={scratch:4.6,sniff:rnd(3.6,5.6),listen:3.6,shake:1.5}[id]||4;if(id==='peek')A.y=ahead(E)||rnd(-1,1);if(id==='shake')E.zs=0;E.zl=id;if(!quick)E.idleT=Math.max(E.idleT,A.d+(id==='doze'?0:.3));};
 const wait=(E,held,up)=>{const n=mzLegsLeft(E),q=Math.random();const id=MZLF.only||(up&&n>3?'reach':n<4?'menace':q<.45?'menace':q<(held?.78:.70)?'feint':q<(held?.95:.85)?'rear':'menace');start(E,id,{ok:id==='reach'?O=>O.mode==='chase'&&(O.sp||0)<1.6&&fp&&(fp.y||0)>1.3:O=>O.mode==='chase'&&(O.sp||0)<1.6});};
 const okW=E=>E.mode==='wander'&&E.wl&&E.wl.a>1.8&&!E.wl.go&&E.wl.c==null;
 /* the crowd that waits its turn goes round you instead of standing there; into the free side, never closer */
 const circle=(E,dt)=>{const L=E.lf;if(!L)return;const held=fp&&E.mode==='chase'&&!E.wl&&(E.sp||0)<.5&&mzHold(E,E.near)&&!playerIgnored()&&!(E.zr&&E.zr.t<.7);if(!held||mzLegsLeft(E)<3){E.cv=null;return;}if((L.ct=(L.ct??rnd(0,2))-dt)<=0){L.ct=rnd(1.2,3.4);L.cs=Math.random()<.28?0:Math.random()<.2?-(L.cs||1):L.cs||(Math.random()<.5?1:-1);}const A=E.za,v=(A&&A.w>.3&&A.id!=='menace'?0:L.cs||0)*1.25*mzPace(E);L.cv=(L.cv||0)+(v-(L.cv||0))*Math.min(1,dt*4);if(Math.abs(L.cv)<.05){E.cv=null;return;}_a.copy(fp.p).normalize().sub(E.p);_a.addScaledVector(E.p,-_a.dot(E.p)).normalize();_c.crossVectors(E.p,_a).normalize().multiplyScalar(Math.sign(L.cv));if(!mzStep(E,Math.abs(L.cv)*dt,_c)){L.cs=-Math.sign(L.cv);L.cv*=-.3;L.ct=rnd(1,2.4);}(E.cv||(E.cv=new V3())).copy(_c).multiplyScalar(Math.abs(L.cv));};
 const f0=mazeTick;mazeTick=function(dt){const on=MZLF.on&&MZ.on&&!!MZ.mons;if(on)for(const E of MZ.mons){if(!E.lf||E.dead)continue;circle(E,dt);const A=E.za;
    if(A&&A.id==='greet'&&E.mode==='idle'&&A.O&&!A.O.dead){/* they turn to each other and come nose to nose */const O=A.O;_a.copy(O.p).sub(E.p);_a.addScaledVector(E.p,-_a.dot(E.p));const d=_a.length()*R;_a.normalize();E.h.lerp(_a,Math.min(1,dt*4)).addScaledVector(E.p,-E.h.dot(E.p)).normalize();if(!A.on){A.t=0;if(d<3.75&&d>3.1&&E.h.dot(_a)>.94)A.r=1;else if(d>3.7)mzStep(E,1.3*dt,_a);else if(d<3.15)mzStep(E,.9*dt,_a.negate());A.wt=(A.wt||0)+dt;E.idleT=A.d+.5;if(A.r&&O.za&&O.za.r)A.on=O.za.on=1;if(A.wt>5||O.mode!=='idle'||!O.za||O.za.id!=='greet')A.t=A.d;}}
    if(A&&A.id==='hang'){if(okW(E)&&A.t<A.d){E.wl.hg=A.s?1.36:-1.36;if(!A.dn){A.dn=1;E.wl.hg=-1.36;}E.wl.hg=-1.36;E.dash=-.01;}else if(E.wl)E.wl.hg=null;}else if(E.wl&&E.wl.hg!=null)E.wl.hg=null;}
  f0(dt);if(!on||!MZ.on)return;const me=fp&&!fp.inRocket,safe=me&&MZ.safe&&MZ.safe.has(mzCellOf(fp.p)),down=typeof VIT!=='undefined'&&VIT.down,spd=me&&MZ.pv?MZ.pv.length():0,T=now();
  for(const E of MZ.mons){const L=E.lf;if(!L||E.dead||!E.mdl||E.mdl.root.parent!==MZ.g||!mine(E))continue;const A=E.za,was=L.was;L.was=E.mode;
   if(calm(E)&&!E.den&&E.role!=='nap'){
    if(E.mode==='idle'&&A&&A.id==='doze'&&A.t>=A.d&&A.w<.35){start(E,'startle');E.idleT=3.2;continue;}
    /* it heard you, but hasn't seen you */if(me&&!playerIgnored()&&!safe&&spd>3.6&&E.near<25&&(!A||A.id!=='hark'&&A.id!=='doze'&&A.id!=='greet')&&!E.wl&&T>(L.hk||0)&&Math.random()<dt*1.4){L.hk=T+rnd(7,14);const a=start(E,'hark');E.mode='idle';E.idleT=Math.max(E.idleT||0,a.d+.2);(L.look||(L.look=new V3())).copy(fp.p).multiplyScalar(R+1.3);L.lt=a.d+.8;continue;}
    if(A)continue;
    if(me&&(safe||down)&&E.near<15&&!E.wl&&!E.pat&&!playerIgnored()&&T>(L.bt2||0)&&mzLine(E.p,fp.p)){L.bt2=T+rnd(4,8);const a=start(E,down?'gloat':'barred');E.mode='idle';E.idleT=a.d;(L.look||(L.look=new V3())).copy(fp.p).multiplyScalar(R+1.3);L.lt=a.d;_a.copy(fp.p).sub(E.p);_a.addScaledVector(E.p,-_a.dot(E.p)).normalize();a.f=_a.clone();continue;}
    if(E.mode==='idle')idle(E);
    else if(E.wl){if(okW(E)&&E.wl.T>.8&&!E.pat&&Math.random()<dt*.22)start(E,'hang',{ok:okW});}
    else if((E.sp||0)<.4&&E.dash<0&&!E.pat&&Math.abs(ahead(E))>.7&&Math.random()<dt*2.2){const a=start(E,'peek',{y:ahead(E)});E.mode='idle';E.idleT=a.d;}
   }else if(E.mode==='chase'){
    if(calm({mode:was})&&!(E.zr&&E.zr.t<.5)&&T>(L.br||0)){L.br=T+6;start(E,'bristle',{w:.3,ok:O=>O.mode==='chase'});continue;}
    if(!A&&(E.sp||0)<.7&&!E.wl&&me&&!E.puff&&!E.ring&&(L.nw=(L.nw??rnd(0,.5))-dt)<=0){L.nw=rnd(.15,.9);wait(E,mzHold(E,E.near),(fp.y||0)>1.7&&E.near<6);}}
   if(A&&A.f&&E.mode==='idle')E.h.lerp(A.f,Math.min(1,dt*4)).addScaledVector(E.p,-E.h.dot(E.p)).normalize();}};
}
