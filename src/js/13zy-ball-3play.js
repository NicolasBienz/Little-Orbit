/* ---------- basketball: playing ----------
   Right click on a hoop, a court or the ball starts it: fp.hs = BPL.on = {k:'ball', S the space, W the game, me, …}. Esc or walking off the court ends it.
   W (BPL.world) is the game itself and knows nothing of keys: {S, B the ball, A [players], on(name, …) what happened, m the match or null}. Every player has want = {x,z how he'd like to run (-1..1), run, prot, guard, hup}, filled by the keys (me), the computer (-5match) or a friend's messages (13zy-co-ball).
     W.step(dt) moves everybody and the ball. BPL.shoot(W,A) he begins a shot (jump shot, layup, floater or dunk, by where he is and how fast) and BPL.letGo(W,A) is the moment the key comes up: TR seconds after the start is perfect.
     What a shot is worth: how near that moment (win = the green piece of the meter), the distance, somebody's hand in his face, balance, breath. Green always falls.
   Keys: BPL.KEYS. Views (profile.ball.view): behind · side · high · eyes. Sounds: cues in -0core. */
var BPL={on:null,world:null,loose:[],start:null,leave:null,VIEWS:['behind','side','high','eyes']};
{const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,{ss,nrm,ez,cl,mx}=BALP,r=BAL.r,_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_q=new THREE.Quaternion(),hyp=Math.hypot,rnd=(a,b)=>a+Math.random()*(b-a),gauss=()=>{let s=0;for(let i=0;i<4;i++)s+=Math.random();return(s-2)*1.0;};
const pro=()=>{const b=profile.ball=profile.ball&&typeof profile.ball==='object'?profile.ball:{};if(!BPL.VIEWS.includes(b.view))b.view='behind';return b;};BPL.pro=pro;
/* ================= the game ================= */
BPL.world=S=>{const W={S,B:BAL.ball(),A:[],on:()=>{},m:null,t:0,slow:1,hoops:S.hoops};
 const B=W.B,say=(n,p,g,ra)=>BAL.say(S,n,p,g,ra),wood=()=>S.K?['indoor','deco'].includes(BPL.sty(S.rec)):false;
 const look=S.rec.lk?.p||S.rec.lk?.s||'';W.brd=()=>{const s=S.K?BPL.hoopSty(S.rec):BPL.sty(S.rec);return s==='arena'?'ballGlass':s==='street'?'ballSteel':'ballBoard';};W.netK=()=>S.rec.lk?.n||(styLook(ITEM_BY[S.rec.type],S.rec)||{}).n;
 W.floorCue=wood()?'ballWood':'ballFloor';
 W.hoopFor=A=>{const L=S.hoops;if(L.length<2)return L[0]||null;if(W.m&&W.m.hoop)return W.m.hoop(A);return hyp(A.x-L[0].x,A.z-L[0].z)<hyp(A.x-L[1].x,A.z-L[1].z)?L[0]:L[1];};
 W.add=(team=0)=>{const A=BALP.make();A.team=team;A.want={x:0,z:0,run:0};A.sta=1;A.W=W;A.ev=(k,a,x)=>{if(k==='floor')say(W.floorCue,B.p,.30+.35*(x||.6));else if(k==='touch')say('ballHand',B.p,.8);else if(k==='step'){const p={x:a.x,y:a.y,z:a.z};if(x>3.2||Math.random()<.35)say('ballStep',p,cl(x/5,.25,.9));if(wood()&&hyp(a.ax,a.az)>9&&Math.random()<.6)say('ballSqueak',p,1);}else if(k==='land'){say('ballLand',{x:a.x,y:0,z:a.z},.8);a.dropV+=1.0;a.landT=W.t;}};W.A.push(A);return A;};
 const fe=(k,v,H)=>{if(k==='floor'&&B.shot&&!B.shot.ms){B.shot.ms=1;const q=B.shot;W.on('miss',q.A,q);B.shot=null;}if(k==='floor')say(W.floorCue,B.p,cl(v/5,.10,1),1-.06*cl(1-v/4,0,1));else if(k==='rim'){B.rim=1;say('ballRim',B.p,cl(v/3.5,.12,1));}else if(k==='board'){B.brd=1;say(W.brd(),B.p,cl(v/4,.15,1));}else if(k==='in'){say(W.netK()==='chain'?'ballChain':'ballNet',B.p,cl(v/3.5,.4,1.1));if(H.net)H.net.on=1.5;scored(W,H);}};
 /* the ball is his: free it from everybody else */
 W.take=(A,how)=>{for(const a of W.A)a.has=null;A.has=B;B.held=A;B.last=A;B.shot=null;B.pass=null;A.hold=0;const yw=A.yaw+A.ry,c=Math.cos(yw),s=Math.sin(yw),dx=B.p.x-A.x,dz=B.p.z-A.z;A.bl=[cl(dx*c-dz*s,-.6,.6),cl(B.p.y-A.y,.1,1.9),cl(dx*s+dz*c,-.3,.7)];A.hn.forEach(h=>{h.lk=0;h.lt=0;});if(!A.act||A.act.k==='block'||A.act.k==='steal')A.act=how==='pick'?{k:'pick',t:0,y0:B.p.y}:how==='none'?null:{k:'catch',t:0};A.db=.12;say('ballCatch',B.p,.8);W.on('take',A,how);};
 W.free=(v,w)=>{const A=B.held;if(A){A.has=null;if(!A.net)BALP.ballAt(A,B.p);if(B.p.y<r)B.p.y=r;}B.held=null;B.v.copy(v);if(w)B.w.copy(w);B.t=0;B.thru=null;B.rim=B.brd=0;B.still=0;};
 W.near=(A,f)=>{let b=null,bd=1e9;for(const a of W.A)if(a!==A&&(!f||f(a))){const d=hyp(a.x-A.x,a.z-A.z);if(d<bd){bd=d;b=a;}}return b&&[b,bd];};
 /* a hand in the shooter's face: 0..1 */
 W.contest=(A,H)=>{let k=0;const hx=H.x-A.x,hz=H.z-A.z,l=hyp(hx,hz)||1;for(const a of W.A){if(a.team===A.team||a===A)continue;const dx=a.x-A.x,dz=a.z-A.z,d=hyp(dx,dz);if(d>1.9)continue;const front=(dx*hx+dz*hz)/(l*(d||1)),up=a.hn[0].p.y>1.15||a.hn[1].p.y>1.15||a.y>.05?1:.55;k=Math.max(k,cl((1.9-d)/1.2,0,1)*cl(.35+front*.9,0,1)*up);}return k;};
 W.step=dt=>{W.t+=dt;if(W.m&&W.m.pre)W.m.pre(dt);for(const A of W.A){if(A.brain)A.brain(A,dt);if(!A.net)run(W,A,dt);}
  /* nobody stands in anybody */for(let i=0;i<W.A.length;i++)for(let j=i+1;j<W.A.length;j++){const a=W.A[i],b=W.A[j],dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz),m=.50;if(d<m&&d>1e-4&&Math.abs(a.y-b.y)<.9){const q=(m-d)/d*.5,wa=a.net?0:b.net?2:a.act&&a.act.hang?0:1,wb=b.net?0:a.net?2:1;a.x-=dx*q*wa;a.z-=dz*q*wa;b.x+=dx*q*wb;b.z+=dz*q*wb;/* bumping costs speed */const v=(a.vx-b.vx)*dx+(a.vz-b.vz)*dz;if(v>0){const k=Math.min(1,dt*9);a.vx*=1-k*.5;a.vz*=1-k*.5;b.vx*=1-k*.5;b.vz*=1-k*.5;if(!W.bump||W.t-W.bump>.5){W.bump=W.t;if(v/d>2)say('impact'in CUE?'impact':'ballLand',{x:a.x,y:.6,z:a.z},.5);}}}}
  for(const A of W.A){if(A.net)continue;BALP.pose(A,S,dt);if(A.act&&A.act.k==='shot'||A.act&&A.act.k==='lay')flight_(W,A,dt);else if(A.act&&A.act.k==='pass')toss(W,A);else if(A.act&&BPL.extra)BPL.extra(W,A,dt);}
  const H=B.held;if(H&&!B.stuck&&!H.net){const o=_e.copy(B.p);BALP.ballAt(H,B.p);B.v.copy(B.p).sub(o).divideScalar(Math.max(dt,.004)).clampLength(0,9);/* it rolls in his hand as it goes */const s=Math.sin(H.yaw),c=Math.cos(H.yaw),sp=H.held?1.2:5+hyp(H.vx,H.vz)*1.5;if(!H.held)B.q.premultiply(_q.setFromAxisAngle(_a.set(c,0,-s),sp*dt));}
  else if(!B.stuck&&!B.net){const was=B.thru;BAL.fly(S,B,dt,fe);if(was&&!B.thru&&was.net)was.net.flick(1.1);walls(W,dt);
   for(const A of W.A){if(A.net||A.act&&['shot','lay','dunk','stumble'].includes(A.act.k)&&!(A.act.rel&&A.act.t-A.act.rel>.35)||A===B.by&&B.t<.35||A.noT>W.t)continue;const dx=B.p.x-A.x,dz=B.p.z-A.z,d=hyp(dx,dz),top=1.62+A.y,ps=B.pass,mine=ps&&ps.to===A;if(d<(mine?.62:.50)&&B.p.y<top&&!(B.shot&&!B.rim&&!B.brd&&B.v.y>0)){if(W.m&&W.m.canTake&&!W.m.canTake(A))continue;const reb=B.shot;if(reb)W.on('miss',reb.A,reb);W.take(A,B.p.y<.36?'pick':'catch');if(reb)W.on('reb',A,reb);break;}}}
  for(const h of S.hoops){if(h.net)h.net.tick(dt,h.net.on>0||B.p.y>1.5&&Math.abs(B.p.x-h.x)<.5&&Math.abs(B.p.z-h.z)<.5?{x:B.p.x-h.x,y:B.p.y-h.y,z:B.p.z-h.z,vy:B.v.y}:null);
   /* the ring gives */const n=Math.max(1,Math.ceil(dt/.006)),q=dt/n;for(let i=0;i<n;i++){h.bv+=((h.pull||0)*900-h.bend*900-h.bv*11)*q;h.bend+=h.bv*q;}if(h.part&&(Math.abs(h.bend)>.0004||h.bw)){h.bw=Math.abs(h.bend)>.0004;h.part.rotation.x=h.f*cl(h.bend,-.2,.6);h.part.updateMatrix();h.part.updateWorldMatrix(true,true);}}
  if(W.m&&W.m.post)W.m.post(dt);};
 return W;};
BPL.sty=rec=>rec.lk?.s||ITEM_BY[rec.type].sty.styles[0].id;BPL.hoopSty=rec=>(styLook(ITEM_BY[rec.type],rec)||{}).p||'street';
/* house walls, fences: the ball comes back off them */
const walls=(W,dt)=>{const B=W.B,S=W.S;if((W.wt=(W.wt||0)-dt)>0||hyp(B.v.x,B.v.z)<.3||B.p.y>2.9)return;W.wt=.03;S.W(B.p.x,0,B.p.z,_a);const l=_a.length();_a.divideScalar(l);let p=0;try{p=fpBlocked(_a,l-R+Math.max(0,Math.min(1,B.p.y-.3)));}catch(e){}if(p>0&&W.wOK){B.p.x=W.wOK[0];B.p.z=W.wOK[1];B.v.x*=-.55;B.v.z*=-.55;BAL.say(S,'ballBoard',B.p,cl(hyp(B.v.x,B.v.z)/4,.1,.8));}else if(!(p>0))W.wOK=[B.p.x,B.p.z];};
/* ================= running ================= */
const run=(W,A,dt)=>{const w=A.want,a=A.act,S=W.S,sh=a&&(a.k==='shot'||a.k==='lay'||a.k==='dunk'),H=W.hoopFor(A);let sp=0,mxv=0,mzv=0;const l=hyp(w.x,w.z);
 A.run=w.run&&l>.2&&A.sta>.02;let top=A.run?(A.has?5.0:5.5):(A.has?2.9:3.2);if(A.guardOn)top*=A.run?.92:.95;if(w.prot)top*=.62;if(A.sta<.15)top*=.85;if(a&&BALP.ACT[a.k]&&BALP.ACT[a.k].v!=null)top*=BALP.ACT[a.k].v;if(A.slow>W.t)top*=.35;if(A.burst>W.t)top*=1.22;if(A.skill)top*=A.skill;
 if(l>.05){mxv=w.x/Math.max(1,l)*top;mzv=w.z/Math.max(1,l)*top;}
 if(A.y>.015||A.vy>0){/* in the air he goes on as he jumped */A.y+=A.vy*dt;A.vy-=BAL.G*(a&&a.g||1)*dt;if(A.y<=0){A.y=0;A.vy=0;if(a&&a.land)a.land();}}
 else if(a&&a.k==='stumble'){A.vx*=Math.exp(-5*dt);A.vz*=Math.exp(-5*dt);}
 else if(sh){if(!a.fly){const k=Math.exp(-(a.k==='shot'?10:1.5)*dt);A.vx*=k;A.vz*=k;}}
 else if(!(a&&a.lockV)){const ac=(l>.05?(A.has?19:21):24)*dt,dx=mxv-A.vx,dz=mzv-A.vz,d=hyp(dx,dz);if(d<=ac){A.vx=mxv;A.vz=mzv;}else{A.vx+=dx/d*ac;A.vz+=dz/d*ac;}}
 /* breath */const v=hyp(A.vx,A.vz);A.sta=cl(A.sta+(A.run&&v>3.4?-dt*.085:dt*(v>1?.07:.14)),0,1);
 /* one step, if nothing solid is there */if(v>1e-3){const go=(x,z)=>{if(!S.K||Math.abs(x)>S.K.hw-.3||z<S.K.z0+.6||z>S.K.z1-.6||W.solid){S.W(x,0,z,_a);const q=_a.length();_a.divideScalar(q);let p=0;try{p=fpBlocked(_a,q-R);}catch(e){}if(p>0){S.W(A.x,0,A.z,_b);const q0=_b.length();let p0=0;try{p0=fpBlocked(_b.divideScalar(q0),q0-R);}catch(e){}if(p>p0+1e-4)return false;}}A.x=x;A.z=z;return true;};if(!go(A.x+A.vx*dt,A.z+A.vz*dt)){if(!go(A.x+A.vx*dt,A.z))A.vx*=.2;if(!go(A.x,A.z+A.vz*dt))A.vz*=.2;}}
 /* which way he faces */let ty=A.yaw,tr=10;const th=H?Math.atan2(H.x-A.x,H.z-A.z):A.yaw;if(a&&a.face!=null){ty=a.face;tr=a.turn||16;}else if(a&&(a.k==='shot'||a.k==='fake'||a.k==='lay')){ty=th;tr=18;}else if(A.guardOn&&A.man){ty=Math.atan2(A.man.x-A.x,A.man.z-A.z);tr=12;}
 else if(w.prot&&A.has){const q=W.near(A,o=>o.team!==A.team);if(q&&q[1]<3){/* his side between them and the ball */ty=Math.atan2(q[0].x-A.x,q[0].z-A.z)+(A.hand?-1:1)*-1.15;}else ty=th;}
 else if(v>.8){ty=Math.atan2(A.vx,A.vz);tr=A.has?11:12;}else if(A.has&&H)ty=th;else if(!A.has&&!W.B.held||W.B.held!==A)ty=Math.atan2(W.B.p.x-A.x,W.B.p.z-A.z);
 const d=nrm(ty-A.yaw),m=tr*dt;A.yaw=nrm(A.yaw+(Math.abs(d)<m*.35?d:cl(d*Math.min(1,tr*dt),-m,m)));
 A.prot=ez(A.prot||0,w.prot&&A.has?1:0,10,dt);A.guard=ez(A.guard,A.guardOn&&!A.run?1:A.guardOn?.35:0,9,dt);A.hup=ez(A.hup||0,w.hup?1:0,12,dt);A.low=ez(A.low,A.has&&(w.prot||A.tight)?1:A.has&&A.run?.0:0,7,dt);
 /* what he looks at */const B=W.B;A.look=A.lookAt||(A.has?(H?[H.x,H.y,H.z]:null):[B.p.x,B.p.y,B.p.z]);if(a&&(a.k==='shot'&&a.rel))A.look=[B.p.x,B.p.y,B.p.z];};
/* ================= shooting ================= */
/* may something new begin while he does this? a catch: at once; a move: near its end */
BPL.soft=A=>{const a=A.act,D=a&&BALP.ACT[a.k];return !a||!!D&&(D.soft||['cross','back','legs','hesi','stepb','spin'].includes(a.k)&&a.t>D.T*.72);};
BPL.dist=(A,H)=>hyp(A.x-H.x,A.z-H.z);
/* how wide the green piece is, in seconds to both sides */
BPL.win=(W,A,a)=>{const d=a.d,c=W.contest(A,a.H),e=W.m&&W.m.ease!=null&&!A.brain?W.m.ease:1;let w=.046*(1-.55*c)*(d>5?.80:d>3.4?.92:1.1)*(d>6.4?cl(1-(d-6.4)*.16,.2,1):1)*(A.sta<.2?.7:1)*(1-.35*(a.mv||0))*(a.bonus||1)*e;if(a.k==='lay')w*=1.35;return cl(w,.010,.085);};
BPL.shoot=(W,A)=>{const H=W.hoopFor(A);if(!A.has||!H||A.act&&!BPL.soft(A))return false;const d=BPL.dist(A,H),v=hyp(A.vx,A.vz),to=(A.vx*(H.x-A.x)+A.vz*(H.z-A.z))/(d||1),bonus=A.bonT>W.t?1.35:1;A.hold=0;A.ry=0;
 if(BPL.dunk&&BPL.dunk(W,A,H,d,v,to))return true;
 const back=(A.z-H.z)*H.f<-.15;/* behind the board nobody shoots straight */
 if(d<3.1&&d>.35&&(to>1.2||d<1.5&&to>-.5)&&!back){/* two steps and up */const fl=(()=>{const q=W.near(A,o=>o.team!==A.team);return d>1.9&&q&&q[1]<2&&(q[0].x-A.x)*(H.x-A.x)+(q[0].z-A.z)*(H.z-A.z)>0;})(),side=Math.abs(A.x-H.x)>.28?Math.sign(A.x-H.x):0;/* he lays it off the board from his side */A.hand=side?(H.f>0?(side>0?1:0):(side>0?0:1)):A.hand;
  const ux=(A.x-H.x)/d,uz=(A.z-H.z)/d,jd=fl?Math.max(1.35,d*.66):1.04,X=H.x+ux*jd,Z=H.z+uz*jd,run=Math.max(0,d-jd),tk=cl(run*.55/3.2,.13,.34),TR=tk+.34;const a=A.act={k:'lay',kind:fl?'float':'lay',t:0,TR,tk,H,d,bonus,side,x1:X,z1:Z};a.vx=(X-A.x)/TR;a.vz=(Z-A.z)/TR;A.vx=a.vx;A.vz=a.vz;a.fly=1;say_(W,'ballWhoosh',A,.5);return true;}
 const a=A.act={k:'shot',t:0,H,d,bonus,TR:W.m&&W.m.ft?.74:.56,mv:cl((v-1)/3.5,0,1)};const aw=-(A.vx*(H.x-A.x)+A.vz*(H.z-A.z))/(d||1);/* going away from it: he fades */a.fd=aw>1?cl(aw/3,.3,1):0;const lx=-(H.z-A.z)/d,lz=(H.x-A.x)/d,la=A.vx*lx+A.vz*lz;a.fv=[-(H.x-A.x)/d*a.fd*1.5+lx*la*.28+(a.fd?0:(H.x-A.x)/d*.18),-(H.z-A.z)/d*a.fd*1.5+lz*la*.28+(a.fd?0:(H.z-A.z)/d*.18)];a.jh=W.m&&W.m.ft?0:.30;return true;};
/* the key comes up */
BPL.letGo=(W,A)=>{const a=A.act;if(!a||a.go!=null||a.rel)return;if(a.k==='shot'&&a.t<.17&&!A.y){A.act={k:'fake',t:0};A.hold=0;W.on('fake',A);return;}if(a.k==='shot'||a.k==='lay')a.go=a.t;else if(a.k==='dunk')a.up=1;};
const say_=(W,n,A,g,ra)=>BAL.say(W.S,n,{x:A.x,y:1,z:A.z},g,ra);
const flight_=(W,A,dt)=>{const a=A.act,t=a.t,S=W.S,B=W.B;if(a.auto!=null&&a.go==null&&t>=a.auto)a.go=a.auto;
 if(a.k==='lay'){if(!a.j&&t>=a.tk){a.j=1;A.vy=BAL.G*.36;A.y=.02;A.vx=a.vx;A.vz=a.vz;say_(W,'ballStep',A,1);}if(!a.j){A.vx=a.vx;A.vz=a.vz;}}
 else if(!a.j&&a.jh&&t>=a.TR-.25){a.j=1;BALP.jump(A,a.jh);A.vx=a.fv[0];A.vz=a.fv[1];say_(W,'ballStep',A,.8);}
 if(a.rel||!A.has)return;const late=a.TR+(a.k==='lay'?.20:.26);if(a.go==null&&t<late)return;if(t<a.TR-.13)return;const e=(a.go??late)-a.TR;release(W,A,a,e);};
/* would it fall? flown once without anybody hearing it */
const falls=(W,p,v,w,H)=>{const B=BAL.ball(),q=W.S.hoops.map(h=>[h.bend,h.bv]);let in_=0;B.p.copy(p);B.v.copy(v);B.w.set(w[0],0,w[1]);for(let i=0;i<110&&!in_&&!(B.v.y<0&&B.p.y<H.y-.5);i++)BAL.fly(W.S,B,.02,(k,x,h)=>{if(k==='in')in_=h===H||!h?1:0;});W.S.hoops.forEach((h,i)=>{[h.bend,h.bv]=q[i];});return in_;};
const release=(W,A,a,e)=>{const H=a.H,B=W.B,w=BPL.win(W,A,a),con=W.contest(A,H),ae=Math.abs(e),green=ae<=w&&con<.8,s=green?0:cl((ae-w)/.17,.08,1.3)*(e<0?-1:1);a.rel=a.t;BALP.ballAt(A,_a);const from=_a.clone(),d=hyp(from.x-H.x,from.z-H.z),c=_b.set(H.x,H.y,H.z).clone();let v,th;
 if(a.k==='lay'&&a.side&&a.kind==='lay'){/* against the board: aim at the ring's mirror picture behind it, a little above */const bz=H.z-H.f*(BAL.BZ-r);c.z=mx(H.z,2*bz-H.z,1);c.x=H.x-(from.x-H.x)*.10;c.y=H.y+.10;th=1.12;}
 else th=a.k==='lay'?(a.kind==='float'?1.10:1.22):mx(1.06,.90,cl((d-1.5)/5,0,1));
 /* off the moment: too long or too short by so many metres, a hand in the face and running: to the side as well */
 if(!green){const ux=(c.x-from.x)/(d||1),uz=(c.z-from.z)/(d||1),far=cl(.55+.10*d,.6,1.2)*(a.k==='lay'?1.45:1),al=(s*(s>0?.72:.46)*far+gauss()*(.05+.10*con)),sd=gauss()*(.03+.16*con+.07*(a.mv||0)+.05*(1-A.sta)+.05*Math.abs(s))*far;c.x+=ux*al-uz*sd;c.z+=uz*al+ux*sd;}
 v=BAL.shot(from,c,th);
 if(green){/* looked at beforehand: it falls */const back=(u)=>{const l=hyp(u.x,u.z)||1;return[-u.z/l*13,u.x/l*13];};let ok=falls(W,from,v,back(v),H);if(!ok){const C=new THREE.Vector3();for(const[dy,t2]of[[0,1.06],[.05,1.25],[0,1.2],[.10,1.36],[.03,1.3],[0,.95],[.06,1.4],[0,.85]]){const q=BAL.shot(from,C.set(H.x,H.y+dy,H.z),t2).clone();if(falls(W,from,q,back(q),H)){v=q;ok=1;break;}}}}
 /* backspin */const l=hyp(v.x,v.z)||1;_c.set(-v.z/l*13,0,v.x/l*13);W.free(v,_c);B.by=A;B.shot={A,d:a.d,three:BPL.three(W.S,A.sx??A.x,A.sz??A.z,H),H,green,e,con,k:a.k};a.green=green;a.err=e;say_(W,'ballHand',A,1.2);if(green&&!A.brain&&!A.net)try{cue('ballGreen');}catch(x){}W.on('shot',A,B.shot);};
/* behind the bow? */
BPL.three=(S,x,z,H)=>{const d=hyp(x-H.x,z-H.z),C=BAL.C,al=(z-H.z)*H.f;return Math.abs(x-H.x)>C.c3&&al<Math.sqrt(C.r3**2-C.c3**2)||d>C.r3;};
const scored=(W,H)=>{const B=W.B,q=B.shot;if(B.inT&&W.t-B.inT<.5)return;B.inT=W.t;const A=q?q.A:B.last;W.on('in',A,{pts:q&&q.ft?1:q&&q.three?3:2,clean:!B.rim&&!B.brd,bank:B.brd&&!B.rim,q:q||{},H});B.shot=null;};
/* ================= throwing it to somebody ================= */
BPL.pass=(W,A,T,kind)=>{if(!A.has||A.act&&!BPL.soft(A)||!T)return false;const d=hyp(T.x-A.x,T.z-A.z);A.ry=0;A.act={k:'pass',t:0,mt:T,kind:kind||(d>6?'over':'chest'),face:Math.atan2(T.x-A.x,T.z-A.z),turn:30};A.hold=0;return true;};
const toss=(W,A)=>{const a=A.act;if(a.out||a.t<.16||!A.has)return;a.out=1;const T=a.mt,B=W.B;BALP.ballAt(A,_a);const d=hyp(T.x-_a.x,T.z-_a.z),sp=cl(6.5+d*.55,7,11),t=d/sp,tx=T.x+(T.vx||0)*t*.9,tz=T.z+(T.vz||0)*t*.9,ty=.95,tt=Math.max(.12,hyp(tx-_a.x,tz-_a.z)/sp);_b.set((tx-_a.x)/tt,(ty-_a.y)/tt+BAL.G*tt/2,(tz-_a.z)/tt);W.free(_b,_c.set(0,0,0));B.by=A;B.pass={to:T,from:A};W.on('pass',A,T);say_(W,'ballHand',A,1.2);say_(W,'ballWhoosh',A,.7);};
/* the ball comes to him by itself (alone, or when it has rolled off) */
BPL.fetch=(W,A)=>{const B=W.B;if(B.held)return;const d=hyp(A.x-B.p.x,A.z-B.p.z),t=cl(d/8,.45,1.1);if(B.p.y<r)B.p.y=r;B.v.set((A.x-B.p.x)/t,(.95-B.p.y)/t+BAL.G*t/2,(A.z-B.p.z)/t);B.shot=null;B.by=null;B.pass={to:A};B.thru=null;BAL.say(W.S,'ballWhoosh',B.p,.8);};
/* ================= he comes and goes ================= */
BPL.find=key=>{/* what a ball is played at: the nearest hoop or court */const r0=state.items[key];if(!r0)return null;if(r0.type!=='ballb')return key;const o=objs.items.get(key);if(!o)return null;let b=null,bd=1e9;for(const[k,q]of objs.items){const x=state.items[k];if(!x||x.bp||!['ballhoop','balhalf','balfull'].includes(x.type)||(x.lot||'')!==(r0.lot||'')||(x.l||0)!==(r0.l||0))continue;const d=q.position.distanceTo(o.position)-(RAD[x.type]||0);if(d<12&&d<bd){bd=d;b=k;}}return b||key;};
const ballLook=rec=>{const L=styLook(ITEM_BY[rec.type],rec)||{};return rec.type==='ballb'?L.s:L.o||'classic';};
BPL.hookUp=(S,o)=>{S.o=o;const N=o.userData.nets||[],P=o.userData.rims||[];S.hoops.forEach((h,i)=>{h.net=N[i]||null;h.part=P[i]||null;h.pole=null;const w=S.K?BPL.hoopSty(S.rec):BPL.sty(S.rec);const q=HPPof(w);if(q){h.pole=q[0];h.pr=q[1];}});};
const HPPof=s=>BAL.HPP&&BAL.HPP[s];
BPL.start=(key,q={})=>{const r0=state.items[key];if(!r0||!fp||fp.hs||fp.inRocket||flight||VIT.down||!TOON.tpl||!hsAv())return false;if(BPL.netBusy&&BPL.netBusy(BPL.find(key))){toast('A game is on');return false;}const k=BPL.find(key),rec=state.items[k],o=objs.items.get(k);if(!o)return false;if(LOTCAM.on)lotCamLeave(false);for(const L of BPL.loose.slice())BPL.drop(L);
 const S=BAL.space(o,rec);if(rec.type==='ballb')S.hoops=[];S.key=k;BPL.hookUp(S,o);const W=BPL.world(S),me=W.add(0);me.me=1;me.T=hsAv();
 const S0=fp.p.clone().multiplyScalar(R+fp.y),l=S.L(S0),fw=S.L(S0.clone().addScaledVector(fp.f,.5));BALP.put(me,l[0],l[2],Math.atan2(fw[0]-l[0],fw[2]-l[2]));if(l[1]>.06)me.y=l[1];
 const ball=objs.items.get(key),own=r0.type==='ballb',look=ballLook(r0),B=W.B,bm=BAL.mesh(look);scene.add(bm);if(own&&ball){const b=S.L(ball.getWorldPosition(V()));B.p.set(b[0],Math.max(r,b[1]+r),b[2]);ball.visible=false;}else{const H=W.hoopFor(me);B.p.set(H?H.x:0,H?H.y-.2:1,H?H.z:0);B.v.set(0,-1,0);}
 const c0={p:camera.position.clone(),q:camera.quaternion.clone(),f:camera.fov};document.body.classList.add('diving','ballOn');HS.on=1;HS.cam=null;keys.clear();
 const H=fp.hs=BPL.on={k:'ball',ph:'play',t:0,tt:0,S,W,me,key:k,own:own?key:null,o,rec,S0,c0,bm,look,K:new Set(),cam:{y:null,p:0,idle:9,d:1},snd:{},walk:0,st:{made:0,att:0,row:0,best:0,pts:0}};if(own)W.take(me,'pick');else BPL.fetch(W,me);fp.vy=0;fp.jy=0;
 W.on=(n,A,x)=>{if(H.ev)H.ev(n,A,x);if(H.match&&H.match.on)H.match.on(n,A,x);if(BPL.net)BPL.net(H,n,A,x);};H.ev=(n,A,x)=>solo(H,n,A,x);
 audio();for(const n of['ballFloor','ballRim','ballNet','ballBoard'])for(const L of cueParse(CUE[n]))for(const f of L.f)smpLoad(f);if(JB.play&&0)jbStop();if(!document.pointerLockElement)lockPointer();if(BPL.open)BPL.open(H);return true;};
BPL.leave=quick=>{const H=BPL.on;if(!H||H.gone)return;H.gone=1;const{S,W,me}=H;if(BPL.close)BPL.close(H);if(H.match){H.match.end&&H.match.end();H.match=null;}
 /* he goes on from here on his own feet; the ball bounces away */me.y=Math.max(0,me.y);S.W(me.x,me.y,me.z,_a);const l=_a.length();fp.p.copy(_a).divideScalar(l);fp.y=l-R;fp.vy=me.y>.05?-.5:0;S.W(me.x+Math.sin(me.yaw),0,me.z+Math.cos(me.yaw),_b).sub(_a);_b.addScaledVector(fp.p,-_b.dot(fp.p)).normalize();fp.f.copy(_b);fp.pitch=-.12;lastP.copy(fp.p);
 const B=W.B;if(B.held){const s=Math.sin(me.yaw),c=Math.cos(me.yaw);W.free(_c.set(s*1.1+me.vx*.4,1.2,c*1.1+me.vz*.4),_d.set(c*6,0,-s*6));}B.stuck=0;for(const A of W.A)if(A!==me&&A.g){scene.remove(A.g);}W.A.length=0;W.m=null;W.on=()=>{};if(H.stay){scene.remove(H.bm);H.bm.userData.m.material.dispose();const o=H.own&&objs.items.get(H.own);if(o)o.visible=true;}else BPL.loose.push({W,S,bm:H.bm,own:H.own,t:0});
 BPL.on=null;document.body.classList.remove('ballOn');camera.fov=H.c0.f;camera.updateProjectionMatrix();avatar.scale.setScalar(1);selfNoHead(false);hsDone(H);if(TOON.av)toonAnim(TOON.av,.001,{speed:0,air:false,vy:0,swim:false});keys.clear();saveProfile();};
/* a ball nobody plays with any more: it rolls till it lies, then goes back to its place or stays where it is (if it's one of yours) */
BPL.drop=L=>{const i=BPL.loose.indexOf(L);if(i>=0)BPL.loose.splice(i,1);scene.remove(L.bm);L.bm.userData.m.material.dispose();if(L.own){const o=objs.items.get(L.own);if(o){o.visible=true;BPL.rest(L,o);}}};
/* his own ball lies where it stopped, if there's room on the lot */
BPL.rest=(L,o)=>{const rec=state.items[L.own],B=L.W.B;if(!rec||!rec.lot||CO.role==='guest')return;const F=LF.get(rec.lot);if(!F)return;L.S.W(B.p.x,0,B.p.z,_a);const q=lotLocal(F,_a.clone().normalize());if(!q)return;const gi=q.X/T+F.w/2,gj=q.Z/T+F.h/2,n={...rec,gx:Math.round(gi*3)/3,gy:Math.round(gj*3)/3};[n.i,n.j]=tileOf(F,[n.gx,n.gy]);if(n.gx===rec.gx&&n.gy===rec.gy)return;try{const c=snapOrigin(n,gi,gj,n.rot||0,F);n.gx=c[0];n.gy=c[1];[n.i,n.j]=tileOf(F,c);const k=itemKeyFor(n);if(state.items[k]||!lotFits(F,n,L.own).ok)return;removeObj('items',L.own);delete state.items[L.own];state.items[k]=n;rebuild();commit();}catch(e){}};
const looseT=dt=>{for(const L of BPL.loose.slice()){L.t+=dt;L.W.step(Math.min(dt,.05));BAL.show(L.S,L.W.B,L.bm);const B=L.W.B;if(B.still>.5||L.t>7||!objs.items.get(L.S.key)){const k=L.own?0:1;if(k&&L.sc==null)L.sc=1;if(k){L.sc-=dt*4;L.bm.scale.setScalar(Math.max(.01,L.sc));if(L.sc>0)continue;}BPL.drop(L);}}};
/* ================= every frame ================= */
const tick=dt=>{const H=BPL.on,T=hsAv();if(!H)return;dt=Math.min(dt,.05);HS.film=1;if(!T||VIT.down||flight||fp.inRocket||!state.items[H.key]||!objs.items.get(H.key)){BPL.leave(1);return;}const{S,W,me}=H;const o=objs.items.get(H.key);if(o!==S.o)BPL.hookUp(S,o);
 H.t+=dt;H.tt+=dt;hsShow();if(BPL.warm)BPL.warm();if(H.input)H.input(H,dt);/* alone, a ball that fell through comes back to him */if(H.back>0&&!H.match&&(H.back-=dt)<=0){H.back=0;if(!W.B.held)BPL.fetch(W,me);}const sl=W.slow=H.slow||1,rep=H.rep&&BPL.repTick&&BPL.repTick(H,dt);/* the panel is open: the others wait */if(!rep&&BPL.netPre){BPL.netPre(H,dt);if(BPL.on!==H)return;}if(!rep&&!(H.menu&&H.match&&!BPL.netOn))W.step(dt*sl);if(BPL.on!==H)return;if(BPL.netPost)BPL.netPost(H,dt);if(BPL.rec&&!BPL.netOn)BPL.rec(H,dt);
 const own=H.view==='eyes'&&!rep;if(!rep)for(const A of W.A){A.P.own=A===me&&own;if(A===me){BALP.draw(me,S,T,avatar,dt*sl);}else if(A.T&&A.P.hip)BALP.draw(A,S,A.T,A.g,dt*sl);}
 if(!rep)BAL.show(S,W.B,H.bm);/* where he really is, for everything else in the game */S.W(me.x,me.y,me.z,_a);const l=_a.length();fp.p.copy(_a).divideScalar(l);fp.y=l-R;S.W(me.x+Math.sin(me.yaw),me.y,me.z+Math.cos(me.yaw),_b).sub(_a);_b.addScaledVector(fp.p,-_b.dot(fp.p)).normalize();fp.f.copy(_b);lastP.copy(fp.p);
 selfNoHead(own);view(H,dt);if(BPL.frame)BPL.frame(H,dt);if(me.run)NEED.run=true;
 /* far off: that was it */const K=S.K,far=K?Math.max(Math.abs(me.x)-K.hw,K.z0-me.z,me.z-K.z1):hyp(me.x,me.z-(S.hoops[0]?S.hoops[0].z:0))-11;/* who began outside may walk in first */H.far=H.far==null?Math.max(K?2.6:0,far+1.2):Math.max(K?2.6:0,Math.min(H.far,far+1.2));if(far>H.far&&me.y<.1)BPL.leave();};
/* ================= the picture ================= */
const RY=new THREE.Raycaster();
BPL.camDir=H=>{/* the way W runs, in the space */return H.fwd||[0,-1];};
const view=(H,dt)=>{const{S,W,me}=H,C=H.cam,B=W.B,vw=H.view=H.rep?'rep':pro().view,h=W.hoopFor(me),hd=C.hoop=C.hoop||V();let pos=_d,look=_e,f=50;C.idle+=dt;
 const px=C.x=C.x==null?me.x:ez(C.x,me.x,vw==='eyes'?60:9,dt),pz=C.z=C.z==null?me.z:ez(C.z,me.z,vw==='eyes'?60:9,dt);let ty=h?Math.atan2(h.x-me.x,h.z-me.z):me.yaw;if(h&&BPL.dist(me,h)<1.1&&C.y!=null)ty=C.y;/* in defence he looks at the other basket as well: the match says which */if(H.match&&H.match.camYaw)ty=H.match.camYaw(me,ty);if(C.y==null)C.y=ty;C.y=nrm(C.y+nrm(ty-C.y)*(1-Math.exp(-dt*2.6)));
 if(C.idle>1.4){C.oy=ez(C.oy||0,0,1.6,dt);}const yw=C.y+(C.oy||0),s=Math.sin(yw),c=Math.cos(yw);
 if(vw==='rep'){H.rep.cam(H,dt,pos,look);f=H.rep.f||42;H.fwd=[s,c];}
 else if(vw==='side'){const K=S.K,hw=K?K.hw:5,cz=K?cl(mx(B.p.z,me.z,.45),K.z0+4.5,K.z1-(K.half?4:4.5)):(h?h.z+2.4:me.z),sx=1,D=(K?hw+5.4:8)*C.d;S.W(sx*D,3.9*C.d+C.p*3,cz+(K&&!K.half?0:1.2*(h?h.f:1)),pos);S.W(mx(0,px,.35),.95,mx(cz,pz,.5),look);f=K?44:42;H.fwd=[-sx,0];}
 else if(vw==='eyes'){const e=me.hn,A=me;/* from his own eyes: to the basket, down a little to the ball */const y=1.13+A.y-A.drop,hb=h?cl(Math.atan2(h.y-y-.45,Math.max(1,BPL.dist(me,h))),-.1,.42):0,p=hb+C.p,yy=A.ry?A.yaw+A.ry:yw;S.W(A.x+Math.sin(A.yaw)*.10,y,A.z+Math.cos(A.yaw)*.10,pos);S.W(A.x+Math.sin(yy)*Math.cos(p)*3,y+Math.sin(p)*3,A.z+Math.cos(yy)*Math.cos(p)*3,look);f=72;H.fwd=[s,c];}
 else{const hi=vw==='high',mt=C.mt=ez(C.mt||0,H.match?1:0,3,dt),d=(hi?6.8:3.9+.7*mt)*C.d,up=(hi?5.0:1.95+.75*mt)*C.d+C.p*2.2;S.W(px-s*d+(hi?0:c*-.45),up+me.y*.35,pz-c*d+(hi?0:s*.45),pos);const t=hi?2.6:2.4,ly=(hi?.35:1.02)+me.y*.4+(h?cl((3.6-BPL.dist(me,h))*.10,0,.3):0);S.W(px+s*t,ly,pz+c*t,look);f=hi?46:54;H.fwd=[s,c];}
 if(vw!=='eyes'&&vw!=='rep'){/* nothing solid between him and the picture */if((C.rt=(C.rt||0)-dt)<0){C.rt=.15;S.W(me.x,1.1,me.z,_b);const d=_a.copy(pos).sub(_b),l=d.length();RY.set(_b,d.divideScalar(l));RY.near=.35;RY.far=l+.25;let L=[];try{L=RY.intersectObjects([groups.walls,groups.floors].filter(Boolean),true).filter(x=>x.object.visible&&!(x.object.material&&x.object.material.transparent&&x.object.material.opacity<.6)&&!x.object.userData.fine);}catch(e){}C.hit=L.length?Math.max(.9,L[0].distance-.25)/l:1;}C.ck=C.ck==null?1:ez(C.ck,C.hit??1,8,dt);if(C.ck<.999){S.W(me.x,1.1,me.z,_b);pos.sub(_b).multiplyScalar(C.ck).add(_b);}}
 S.up(me.x,me.z,camera.up);if(C.shk>0){C.shk-=dt;const k=C.shk*.10;pos.x+=(Math.random()-.5)*k;pos.y+=(Math.random()-.5)*k;pos.z+=(Math.random()-.5)*k;}camera.position.copy(pos);camera.lookAt(look);if(vw!=='side'&&vw!=='eyes'&&vw!=='rep')camera.rotateX(-.02);
 if(H.vw!==vw){if(H.vw&&H.vw!=='rep'&&vw!=='rep')H.c0={...H.c0,p:H.lp.clone(),q:H.lq.clone()},H.bt=0;H.vw=vw;}H.bt=(H.bt||0)+dt;const u=ss(0,.7,H.bt);if(u<1){_q.copy(camera.quaternion);camera.position.lerpVectors(H.c0.p,camera.position.clone(),u);camera.quaternion.slerpQuaternions(H.c0.q,_q,u);}(H.lp=H.lp||V()).copy(camera.position);(H.lq=H.lq||new THREE.Quaternion()).copy(camera.quaternion);C.f=ez(C.f||camera.fov,f,6,dt);if(Math.abs(camera.fov-C.f)>.02){camera.fov=C.f;camera.updateProjectionMatrix();}};
/* ================= alone ================= */
const solo=(H,n,A,x)=>{if(H.match||A!==H.me)return;const q=H.st;if(n==='shot'){q.att++;H.say2=null;}else if(n==='in'){if(A!==H.me)return;q.made++;q.row++;q.best=Math.max(q.best,q.row);q.pts+=x.pts;H.back=.75;const P=pro();if(q.row>(P.row||0))P.row=q.row;BPL.word(x.q.k==='dunk'?(H.dunkName||'Dunk!'):x.clean?'Swish!':x.bank?'Bank!':x.pts===3?'Three!':'Good!',x.q.green);if(BPL.hud)BPL.hud(H);}
 else if(n==='miss'){q.row=0;if(BPL.hud)BPL.hud(H);}};
BPL.word=(t,g)=>{const H=BPL.on;if(H)H.wd={t,g,n:(H.wd?H.wd.n:0)+1,at:performance.now()};};
{const u0=hsUpdate;hsUpdate=function(dt){return fp.hs&&fp.hs.k==='ball'?tick(dt):u0(dt);};const s0=hsStop;hsStop=function(){if(BPL.on)BPL.leave(1);return s0();};const w0=lotCamWanted;lotCamWanted=function(){return BPL.on?false:w0();};}
{const t0=spearUpdate;spearUpdate=function(dt){if(BPL.loose.length)try{looseT(dt);}catch(e){BPL.loose.length=0;if(!BAL.err){BAL.err=e;console.error(e);}}return t0(dt);};}
BPL.tick=tick;
queueMicrotask(()=>{for(const t of BALIT)POKE[t]=['Play basketball','',[],q=>{BPL.start(q.k);return false;}];});
}
