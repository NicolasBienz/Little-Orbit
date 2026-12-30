/* ---------- the guard: right button held with a melee weapon ----------
   What you look at always wins: with a hint on the screen (#bpTip) the right button uses that, as ever. Nothing there = he holds the weapon up in front of him while it's down (running lowers it, a left click strikes out of it).
   A blow from the front in the first GRD.WIN seconds is parried: nothing gets through, sparks, whoever struck staggers, and your next hits within GRD.RIP s count ×1.5. The window only comes back after the guard has been down for .4 s, so tapping doesn't help. Later it's a block: GRD.LET of the damage and stamina; no stamina left = nothing stopped.
   Who struck: mzBonk (purple monsters), Foe.bite (Lumbra) and spBonk (the Champion) say so; a soldier has just set hitMe (13f2); anything else = the nearest enemy in front. Falling, gas and fire come from nobody and go through.
   The guard is a stroke like the others: W.guard and W.gdown (back to the carrying pose), so both views and other avatars have it. GP: a pose for each kind of weapon. */
var GRD={WIN:.26,RIP:1.2,LET:.35,down:false,on:false,t:0,up:9,rip:0,kick:0,air:9,who:null,q:[],n:0,p:0};
{
const V=()=>new THREE.Vector3(),k=WPN.k,_a=V(),_u=V(),_f=V(),F=WPN.F,rr=(a,b)=>a+Math.random()*(b-a);
const L0=[-38,.32,.56,-20,40,0],B={cr:.55,ln:-.05,ft:'fR'};
const GP={
 /* the blade across him, point up to the left */two:()=>k([42,.35,.50],-74,34,{d:180,tw:-.18,...B,v:{x:.15,y:-.20,z:-.44,f:-50,e:42}}),
 one:()=>k([34,.40,.56],-72,34,{d:180,tw:-.12,...B,L:L0,v:{x:.17,y:-.19,z:-.45,f:-48,e:42}}),
 /* two blades crossed */pair:()=>k([20,.38,.56],-52,46,{d:180,...B,L:[-20,.38,.56,52,46,0],v:{x:.12,y:-.20,z:-.44,f:-34,e:52},vL:{x:-.12,y:-.20,z:-.44,f:34,e:52}}),
 /* a long pole held level in both hands */pole:()=>k([38,.38,.62],-86,8,{d:180,tw:-.10,...B,cr:.7,v:{x:.17,y:-.16,z:-.46,f:-60,e:24}}),
 /* he hides behind it */wall:()=>k([8,.40,.42],0,86,{d:180,cr:1.05,ln:-.10,ft:'wide',v:{x:.05,y:-.22,z:-.46,f:0,e:84}}),
 /* like a boxer */fists:()=>k([18,.26,.74],0,70,{...B,cr:.8,ln:.06,L:[-18,.26,.74,0,70,0],/* his own view: the lead glove further out, both leaning in, the target between them */v:{x:.155,y:-.115,z:-.36,f:-60,e:64},vL:{x:-.125,y:-.10,z:-.46,f:50,e:62}}),
 /* the handle over his brow, the chain hanging down in front */chain:()=>k([40,.34,.84],-84,12,{d:90,...B,L:L0,v:{x:.17,y:-.10,z:-.46,f:-56,e:24}})};
const OF={scythe:'pole',poleaxe:'pole',bhammer:'wall',cbat:'wall',mangual:'chain',nunchucks:'chain',whip:'chain'};
for(const id of WPN.ids){const W=WPN.W[id],h=W.gp?W.gp():GP[OF[id]||(GP[W.hands]?W.hands:'one')]();W.guard={d:1e9,hv:0,trail:0,cancel:1e9,start(){this.cancel=1e9;},tp:[[0,'carry'],[.09,h,'out'],[1e6,h]],fx(t,o,A){const g=A&&A===WPN.A?GRD.kick:0;if(g>0){const s=Math.sin(g*22)*g;o[F.o]-=.10*g;o[F.ln]-=.22*g;o[F.a]+=6*s;o[F.e]+=9*s;o[F.vz]+=.06*g;o[F.vy]-=.03*g;}else o[F.u]+=.006*Math.sin(t*5);}};W.gdown={d:.16,hv:0,trail:0,tp:[[0,'carry'],[.16,'carry','io']]};}
const free=()=>WPN.can()&&!mousePanel()&&!CIN.on&&!ALS&&!BOSS.grab,mine=()=>{const id=fp&&!fp.inRocket&&!flight?heldItem():null;return id&&WPN.W[id]?id:null;};
{const u0=useClick;useClick=function(){if(mine()&&free()&&!useHere()){GRD.down=true;GRD.pt=WPN.t;return;}return u0();};}
addEventListener('mouseup',e=>{if(e.button===2)GRD.down=false;});document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)GRD.down=false;});
/* a second button while one is down comes only as 'mousedown' (13zx-guns-1) */
addEventListener('mousedown',e=>{if(e.button===2&&(e.buttons&1)&&document.pointerLockElement&&mine()&&free()&&!dlg)useClick();else if(e.button===0&&(e.buttons&2)&&document.pointerLockElement&&isUp()&&free()&&!dlg)WPN.press();});
{const p0=WPN.press;WPN.press=()=>{const A=WPN.A;if(A&&(A.kind==='guard'||A.kind==='gdown')){A.at.cancel=0;WPN.next=.42;WPN.hold=0;return true;}return p0();};}
/* ---- a blow ---- */
const front=E=>{_u.copy(fp.p).normalize();const p=E.pos?E.pos():E;_a.copy(p).normalize().addScaledVector(_u,-_a.dot(_u));_f.copy(fp.f).addScaledVector(_u,-fp.f.dot(_u));return _a.lengthSq()<1e-9||_a.angleTo(_f)<1.35;};
/* a soldier, not one of the army's machines or beasts */const man=X=>!!(X.kv&&X.role&&WZN[X.role]);
const HIT=new Set(['bash','lunge','leap','belly']);
const who=()=>{if(GRD.from)return front(GRD.from)?[null,GRD.from]:null;let b=null,bd=4,bow=null;for(const E of ENEMIES){if(E.nof)continue;const X=E.E||E.grp||E;if(X.dead||X.hp<=0||!front(E))continue;const d=E.pos().distanceTo(WPN.chest(_a))-(E.r||.5);if(man(X)){if(X.hitMe===1&&(HIT.has(X.st)||X.st==='rec')&&X.t<1.4)return[X,E];if((X.role==='bow'||X.role==='lite')&&d<34)bow=[null,E];continue;}if(d-(E.r>.9?1.5:0)<bd){bd=d;b=[X,E];}}return b||bow;};
/* a shield (W.shd, 13zx-weapons-b5) stops all of it: the stamina goes with what it stopped; what he can't hold any more gets through. GRD.hv: a blow too heavy for other guards costs three times as much */
const shd=()=>{const id=mine(),W=id&&WPN.W[id];return W&&W.shd||null;};
const take=(h0,d,o)=>{const s=shd();if(!s)return h0(d*GRD.LET,o);if(VIT.inv>0||VIT.down)return false;const c=Math.max(.01,d*s.st*(GRD.hv?3:1)),a=(NEED.st??staMax())*3,k=buffOn('adrenaline')?1:Math.min(1,a/c);staUse(c*k);if(k<1){WPN.word(WPN.chest(V()).addScaledVector(fp.f,.6),'TOO HEAVY!','crit');return h0(d*(1-k),o);}VIT.inv=Math.max(VIT.inv,.3);return false;};
/* whoever strikes also throws you up a little: not behind a shield */const held=(f,vy=fp&&fp.vy)=>{GRD.pass=1;try{return f();}finally{GRD.pass=0;GRD.hv=0;if(fp&&shd()&&fp.vy>(vy||0))fp.vy=vy||0;}};
const spark=par=>{const c=WPN.chest(V()).addScaledVector(_f.copy(fp.f).normalize(),.62),W=WPN.W[mine()]||{},hard=W.steel!==0;WPN.bits('pow',c,1,{size:par?.55:.32,c:par?'#fff3b0':'#bcd4ff'});WPN.bits('streak',c,par?14:6,{c:'#ffe08a',spd:par?7:4,size:.16});if(par)WPN.bits('star',c,4,{up:3,spd:2.6,size:.12});
 WPN.shake(par?.9:.6);if(W.clang){W.clang(par);if(par)WPN.word(c,'PARRY!','crit');}else if(par){WPN.snd(hard?'mz-anvil':'move-spring',{g:hard?.6:.4,rate:hard?.85:1.5});WPN.snd(hard?'kn-impact-metal-medium-003':'mechanical-lock-heavy',{g:.4,rate:hard?1.1:1.9});WPN.word(c,'PARRY!','crit');}else{WPN.snd('impact-medium-soft',{g:.4,rate:1.1});if(hard)WPN.snd('kn-impact-metal-medium-003',{g:.3,rate:.9});}};
GRD.meet=()=>meet(null,null);/* the Red Monster's hand asks (13i9c) */
const isUp=()=>GRD.on&&WPN.A&&WPN.A.kind==='guard'&&WPN.A.id===mine();
/* → 0 it isn't stopped · 1 blocked · 2 parried */
const meet=(X,E)=>{if(!isUp()||VIT.inv>0||VIT.down||E&&!front(E))return 0;const par=GRD.t<GRD.WIN&&GRD.fresh;/* too heavy to hold (a soldier who charges, 13f2) */if(!par&&X&&X.gbr&&X.st==='belly'&&shd())GRD.hv=1;else if(!par&&X&&X.gbr&&X.st==='belly'){GRD.kick=1;WPN.word(WPN.chest(V()).addScaledVector(fp.f,.6),'TOO HEAVY!','crit');return 0;}if(!par){if((NEED.st??staMax())<(shd()?.5:3))return 0;if(!shd())staUse(9);}GRD.kick=1;GRD.n++;WPN.A.stop=par?.07:.03;spark(par);if(par){GRD.p++;GRD.rip=GRD.RIP;GRD.t=0;/* two at once: the second one too */VIT.inv=.3;if(X)GRD.q.push([X,E]);}else if(X&&X.hitMe===1)X.hitMe=2;return par?2:1;};
/* ---- things that fly at you ---- whoever throws something wraps his blow: GRD.missile(p, v, ()=>hurt(..)) → true = parried: it's yours now, GRD.send(p,v,X,g) turns v back at X (who threw it) and GRD.home(p,v,X,dmg) → true once it has hit him (ask every frame) */
const mid=X=>X.api&&X.api.pos?X.api.pos():X.mid?X.mid():X.part?mzWorld(X).setLength(R+(X.y||0)+.8):X.D&&X.p?_b.copy(X.p).setLength(R+(X.y||0)+1.3):X.pos?X.pos():null,_b=V(),gone=X=>!X||!!X.dead||X.gone||X.hp<=0;
GRD.missile=(p,v,fn)=>{const n=GRD.p,q=p.clone().addScaledVector(v,-3/Math.max(.01,v.length()));GRD.from={pos:()=>q};try{fn();}finally{GRD.from=null;}return GRD.p>n;};
GRD.send=(p,v,X,g)=>{if(gone(X))return false;const q=mid(X);if(!q)return false;const T=.15+p.distanceTo(q)*.036;v.copy(q).sub(p).divideScalar(T).addScaledVector(_u.copy(p).normalize(),g*T/2);return true;};
GRD.home=(p,v,X,dmg)=>{if(gone(X))return false;const q=mid(X);if(!q||p.distanceTo(q)>1.0+(X.D?.6:0))return false;const o={dmg,p:p.clone(),dir:v.clone().normalize(),k:'boom',kb:1.2};if(X.part&&!X.D)MZRN.harm(X,dmg,o.dir);else{const E=ENEMIES.find(E=>(E.E||E.grp)===X);if(E)E.hit(o);else if(X.hit&&!X.D)X.hit(o);}WPN.word(p,'RETURNED!','crit');WPN.snd('pop-large-in',{g:.6,rate:.8});return true;};
GRD.meet=meet;/* for whoever strikes without hurting (13zy-training) */
{const b0=mzBonk;mzBonk=function(E,kd){if(E&&!E.dead&&fp&&mzSees(E)){const r=meet(E,{pos:()=>mzWorld(E)});if(r===2)return;if(r)return held(()=>b0(E,kd));}return b0(E,kd);};}
{const b0=Foe.prototype.bite;Foe.prototype.bite=function(){const r=meet(this,{pos:()=>this.mid()});if(r===2)return;if(r)return held(()=>b0.call(this));return b0.call(this);};}
{const b0=spBonk;spBonk=function(E,me){const r=meet(null,{pos:()=>E.p});if(r===2){/* the Champion: no other blow for a while, he goes back a step */SP.hitT=performance.now()/1000+1.6;_a.copy(E.p).addScaledVector(fp.p,-E.p.dot(fp.p));if(_a.lengthSq()>1e-9)spMove(E,_a.normalize(),.9);return;}if(r)return held(()=>b0(E,me));return b0(E,me);};}
{const h0=hurt;hurt=function(d,o){if(GRD.pass)return take(h0,d,o);if(fp&&mine()&&!VIT.down&&!(VIT.inv>0)){const near=isUp()&&GRD.air>.3&&!fp.under?who():null;if(near){const r=meet(near[0],near[1]);if(r===2)return false;if(r)try{return take(h0,d,o);}finally{GRD.hv=0;}}
  else if(!profile.grdH&&GRD.air>.3&&!isUp()&&who()){profile.grdH=1;toast('Hold <kbd class="rc" aria-label="Right click"></kbd> to guard · just before the blow: a parry',true,6000);}}return h0(d,o);};}
{const h0=WPN.hurt;WPN.hurt=(E,o)=>{if(GRD.rip>0&&!o.rip){o.dmg=(o.dmg||1)*1.5;o.rip=1;}return h0(E,o);};}
/* whoever was parried reels: a frame later, when his own code is done with the blow */
const reel=(X,E)=>{const d=V().copy(E.pos()).sub(WPN.chest(_a)).normalize();if(man(X)){if(X.dead)return;const big=X.role==='cap'||X.role==='fat';X.alt=0;X.fallV=0;X.open=Math.max(X.open||0,1.8);wzGo(X,'stag',big?1.0:1.7);X.kv.copy(d).multiplyScalar(big?1.5:4);}
 else if(X.part){if(X.wl||X.j){(GRD.late||(GRD.late=[])).push([X,E,WPN.t+1.5]);return;}WPN.push({E:X,pos:E.pos},d,(X.sc||1)>1.4?1:3.5,0,(X.sc||1)>1.4?.9:1.8,null);}
 /* the Maze's mini bosses: he flinches out of what he was doing, once in 3 s; in the air or between times he's only pushed */else if(X.D&&X.stun&&X.kb){if(X.dead||X.hp<=0)return;if(X.imm<=0&&(X.st==='fight'||X.st==='act')&&!X.y&&!X.jp){X.poise=0;X.imm=3;X.D.flinch(X,d);}else X.kb.addScaledVector(d,1.2);}
 /* the chest with teeth: back on its heels */else if(X.C&&X.wake&&X.kb&&X.set){if(X.dead||X.gone)return;X.kb.addScaledVector(d,4.5);if(!['wake','die','eat'].includes(X.st))X.set('dizzy');}
 /* the Bronze Rooster and the army's machines: a longer pause */else if(X.api&&X.cool!=null){X.cool=Math.max(X.cool,0)+1.4;}
 else if(X.K&&X.kb&&X.kb.s!=null){X.kb.s=X.K.heavy?0:4;X.frz=Math.max(X.frz||0,X.K.heavy?.6:1.6);}};
const tick=dt=>{GRD.rip-=dt;GRD.kick=Math.max(0,GRD.kick-dt*3.4);if(!fp){GRD.on=GRD.down=false;return;}GRD.air=fp.y!=null&&fp.y-groundH(_u.copy(fp.p).normalize())>.05?0:GRD.air+dt;
 for(const[X,E]of GRD.q.splice(0))reel(X,E);if(GRD.late)for(let i=GRD.late.length-1;i>=0;i--){const[X,E,t]=GRD.late[i];if(WPN.t>t||X.dead)GRD.late.splice(i,1);else if(!X.wl&&!X.j){GRD.late.splice(i,1);reel(X,E);}}
 const A=WPN.A,want=GRD.down&&!!mine()&&free()&&!NEED.run;
 /* out of a stroke too: while he still draws back, and once the blow is through */const h0=A&&A.at.hit&&A.at.hit[0],loose=!A||A.kind==='gdown'||A.kind==='charge'||!A.at.air&&A.kind!=='guard'&&(h0&&A.t<h0.t0-.05&&(GRD.pt??-9)>=WPN.t-A.t-.02/* pressed since it began */||A.t>=(A.at.cancel??A.at.tEnd*.7));
 if(want&&loose){WPN.next=0;GRD.fresh=GRD.up>.4;if(WPN.start('guard',{face:0})){GRD.on=true;GRD.t=0;}}
 else if(GRD.on){GRD.t+=dt;if(!A||A.kind!=='guard')GRD.on=false;else if(!want){GRD.on=false;WPN.start('gdown',{face:0});}if(!GRD.on)GRD.up=0;}
 if(!GRD.on)GRD.up+=dt;};
{const s0=spearUpdate;spearUpdate=function(dt){try{tick(dt);}catch(e){if(!GRD.err){GRD.err=e;console.error(e);}}return s0(dt);};}
/* where the ores come from, in the recipe panel when you're short of them */
FOOD_SRC.starmetal='the Champion in the War Zone, or the Maze\'s chests';FOOD_SRC.iron='the mines, or beaten soldiers';
}
