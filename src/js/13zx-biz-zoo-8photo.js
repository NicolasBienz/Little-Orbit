/* ---------- the photo wall at work ---------- (13zx-biz-zoo-8photo)
   ZTX.U.bzphoto: a visitor (A) stands before the wall and looks for somebody to go with: another visitor who is at an enclosure or on the way to one (B). B comes to the photographer's place, A puts a coin in the box, goes behind the wall and looks out of the hole for his size,
   B takes two pictures of him, then they change places; after it both go on where they were. Nobody there who has time: A gives up and doesn't pay. f.pw = P, the two of them: {A, B, st ask | pay | a (A is behind it) | swap | b, face what the one behind it does with his face, n pictures taken, off broken off}.
   f.S = [the coin box], f.b the place behind the wall, f.ph the photographer's. In the hole he stands on a seat of his own (N.seat, an object nobody sees) that is as upright as the wall is: people stand upright to the planet's middle, a wall on its flat lot (up to 20 degrees apart). N.zy = [how high the middle of his head has to be, his face].
   You: right click, 13zx-biz-zoo-8photome (ZPH.on; P.me: somebody comes only to take your picture). The pictures, shapes and measures: 13zx-biz-zoo-4h (ZTP). Films: tools/biz/zoo_photo.js */
var ZPH={on:null};
{
const V3=THREE.Vector3,cl=BZV.cl,rnd=BZV.rnd,K=BZV.K.zoo,U=ZTX.U,_a=new V3(),_b=new V3(),_m=new THREE.Matrix4(),ss=x=>x*x*(3-2*x),SL=.32,CV=.25/* how far he leans to it, more so further up: only the head is to come near the boards */,HZ=-.05/* his hips: a skirt needs room */;
/* where the middle of his head is then: above his hips, before them (the arc of pplHead, 13n5a2) */const HD=B=>{const y=.49*B.tr,a=SL+CV*y,b=SL+CV,h=.19*B.hd;return[y*Math.cos(a)+h*Math.cos(b),y*Math.sin(a)+h*Math.sin(b)];};
cues({/*cues*/
zpCoin:'money-coin-drop .24 r1.15 ~.05 + mechanical-latch-light .16 r1.25 @.36',      /* a coin into the box */
zpHop:'foley-fabric-touch .14 r1.2 + money-coin-drop .24 r1.25 @.24 + foley-wood-touch .14 r1.2 @.50', /* a child has to jump for the slot */
zpIn:'foley-fabric-slide .16 r1.05 ~.06 + foley-wood-touch .16 r.95 @.30',             /* leans against the back of the boards */
zpMovesavanna:'foley-fabric-slide .12 r1.5 ~.06 d.4',                                  /* the painted tail wags */
zpMovepenguins:'foley-wood-slide .10 r1.6 ~.05 d.4',                                   /* the hat goes up */
zpMovejungle:'bol-birds .10 r.8 d.8 ~.05',                                             /* the toucan */
zpMovefilm:'mechanical-latch-light .10 r1.5 ~.05',                                     /* the lamps start to run */
/*end*/});
BZV.IC.zpcam=BZV.svg('<path d="M3 9h6l2-4h6l2 4h6v14H3Z" fill="#c8863a"/><circle cx="14" cy="16" r="5" fill="#a8d8f0"/><path d="M21 12.500h1.500" fill="none"/>');
/* ================= poses ================= */
Object.assign(POSE,{
 /* bent forward with his face in the hole: the head's middle N.zy[0] high in his own size, on his toes or with bent knees; N.zy[1] = what he does with his face */
 zphole(T,a,u,N,Y){const B=N.B,[b=1.11,q=0]=N.zy||[],l=cl(b-(.45+B.leg+HD(B)[0]),-.17,.13),e=l>0?l:0,w=_S(a*1.5),r=q===2?_S(a*23)*.05:0;feet(T,.082,.0,.090,-.08,.16);T[1]=T[5]=e*.95;T[3]=T[7]=.5*Math.min(1,e/.05);
  for(const s of[-1,1])hnd(T,s,.275,b-.24+.006*_S(a*1.9+s),.195,[-.22,1,.12],[-.1,-.05,1],.10,.62);body(T,l,SL,0,0,CV,0,0,HZ);const o=q===1?.10*_S(a*2.4):q===2?.10*_S(a*5):q===3?.10*_S(a*6.5):.09*w;headT(T,q===0?.16*_S(a*.8):.05*w,-.02-.38*(SL+CV)-(q===2?.07:q===3?.08+.03*Math.abs(_S(a*8)):0)+r*.4,o,q===2?.03:q===3?.02*Math.abs(_S(a*8)):0);
  mth(T,[PPM.smile,PPM.grin,PPM.o,PPM.laugh,PPM.o][q]??PPM.grin,[1,1.15,1.35+.12*_S(a*21),1.05,.85][q]||1);brow(T,[.3,.7,.55,.6,1][q]||.4,[0,-.2,.75,-.3,-.2][q]||0);T[46]=q===3?.5:0;T[47]=q===3?1:q===1?.6:0;},
 /* a coin into the slot N.zy[0] high, .33 before him */
 zpcoin(T,a,u,N,Y){const k=pS(.20,.62,u)*(1-pS(1.05,1.45,u)),j=pBump(.62,.92,u),[b=.98]=N.zy||[];hnd(T,1,pM(.150,.030,k),pM(.52+Y,b-.012,k),pM(.11,.318+.022*j,k),pV([-.2,-.2,1],[-.08,.04,1],k),[-1,.02,0],.62,.28);hnd(T,-1,.150,.56+Y,.06,[-.5,-.4,.6],[-.5,.3,-.8],.4,.3);feet(T,.075,.03,.085,-.05,.20);body(T,-.008,.03+.05*k,0,-.14*k,.02);headT(T,-.04*k,.10-.16*k,.03);mth(T,PPM.smile,1);brow(T,.3*k,0);T[53]=u<.86?PPT.coin:0;}
});
/* ================= where everybody stands ================= */
const you=f=>!!(ZPH.on&&ZPH.on.key===f.key),obj=f=>objs.items.get(f.key)||f.o,sty=f=>(f.r.lk&&f.r.lk.s)||'savanna',gone=f=>!state.items[f.key],dirF=f=>ZTX.dir(f,0,1);
/* somebody of this size and build behind the wall: where his feet are (x, z in the wall's metres), how high his head is in his own size, where the middle of the head is */
const fit=(y,sc,B,kid)=>{const D=ZTP[y]||ZTP.savanna,[x,h]=kid?D.k:D.a,R=kid?ZTP.HK:ZTP.HA,k=Math.min(1,R[0]/(.200*B.hd*sc),R[1]/(.195*B.hd*sc)),d=Math.max(.045,.178*B.hd*sc*Math.sqrt(1-k*k)),z=ZTP.B+ZTP.F-d;return{x,z:z-(HZ+HD(B)[1])*sc,b:h/sc,h,hz:z};};
const place=(N,f)=>{const o=obj(f),q=fit(sty(f),N.sc,N.B,N.kid);o.updateWorldMatrix(true,false);return{p:o.localToWorld(new V3(q.x,0,q.z)),p0:o.localToWorld(new V3(q.x,0,q.z-.30)),head:o.localToWorld(new V3(q.x,q.h,q.hz)),q:o.getWorldQuaternion(new THREE.Quaternion()),b:q.b};};
/* out of the hole at once: whatever broke it off */
const drop=N=>{const e=N.zpe;if(!e)return;N.zpe=null;if(N.seat===e.S)N.seat=null;N.hat=e.hat;N.fl=e.fl;N.zy=null;N.look3=null;if(e.f.zpi===N)e.f.zpi=null;N.y=N.p.length()-R;};
/* comes from behind, puts his face through the hole, stays while pictures are taken, goes back */
function*peep(V,N,f,P,me){const F=dirF(f),G=place(N,f),bad=()=>P.off||V.bye||gone(f);yield HTX.step(N,G.p0,F,.9);if(bad()){yield HTX.step(N,f.b.p,F.clone().negate());return;}
 /* bends down first, then forward: upright his chest would come through the boards */const S=new THREE.Object3D(),up=N.p.clone().normalize(),z=F.clone().addScaledVector(up,-F.dot(up)).normalize(),q0=new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(new V3().crossVectors(up,z),up,z));let k=0,j=0;const put=()=>{S.position.lerpVectors(G.p0,G.p,ss(j));S.quaternion.slerpQuaternions(q0,G.q,ss(k));};
 N.zpe={S,f,hat:N.hat,fl:N.fl};N.item=0;N.zy=[G.b,0];if(N.hat!==19)N.hat=0;N.fl&=~8;/* no hat, no poncho */put();N.seat=S;P.hd.copy(G.head);f.zpi=N;EAR.cue('zpIn',f.p,12,{});
 yield{pose:'zphole',until:dt=>{if(k<1)k=Math.min(1,k+dt/.36);else j=Math.min(1,j+dt/.42);put();return j>=1;}};P.n=0;P.face=0;P.st=me;EAR.cue('zpMove'+sty(f),f.p,14,{});let t=0;
 yield{pose:'zphole',until:dt=>{t+=dt;if(N.zy)N.zy[1]=P.face;N.look3=P.eye;return P.n>8||t>18||bad();}};
 if(f.zpi===N)f.zpi=null;if(N.zy)N.zy[1]=3;yield{pose:'zphole',until:dt=>{if(j>0)j=Math.max(0,j-dt/.36);else k=Math.max(0,k-dt/.22);put();return k<=0;}};N.ft=F.clone();drop(N);N.f.copy(z);yield HTX.step(N,f.b.p,F.clone().negate(),1.1);}
/* stands before it and takes two */
function*shoot(V,N,f,P){const L=[[['point','wave','hips'][N.i%3],rnd(1.1,1.6),0],['photo',1.6,1],[N.i%2?'laugh':'wave',rnd(1,1.4),0],['photo',1.6,2]],eye=()=>P.eye.copy(N.p).addScaledVector(_a.copy(N.p).normalize(),1.12*N.sc);eye();
 for(const[p,T,n]of L){if(P.off||V.bye||gone(f))break;let t=0,fl=0;N.item=n?8:0;N.look3=P.hd;yield{f:f.ph.f,pose:p,until:dt=>{t+=dt;eye();/* smile, then something wild, then he laughs himself */if(n===1&&t>.25&&!fl)P.face=1;if(n===2&&t>.10&&!fl)P.face=N.i%3?2:4;if(n&&!fl&&t>.95){fl=1;BZH.flash(N);}if(fl&&t>1.25)P.face=n===2?3:0;return t>T||P.off||V.bye;}};}
 N.item=0;N.look3=null;P.n=9;}
/* ================= the two of them ================= */
const over=(f,P)=>{P.off=1;if(P.B&&P.B.zpw===P)P.B.zpw=null;if(f.pw===P)f.pw=null;if(f.busy===P)f.busy=null;};
/* who else has time: at an enclosure or walking to one. A child rather goes with a grown-up */
const mate=(V,N,f,no)=>{let b=null,bs=46;for(const M of BZV.C.L){const c=M.cmd;if(M===N||M.V!==V||!M.guest||!M.on||M.gone||M.over||M.fout||!M.zin||M.zf||M.zp||M.zpw||M.seat||!M.pen||!c||no.has(M)||!(c.go?c.go===M.sat:c.wait>0&&!c.sit&&!c.hop))continue;const Z=M.pen.o&&M.pen.o.userData.zoo;if(Z&&Z.vgN===M)continue;const s=M.p.distanceTo(f.ph.p)+(M.kid===N.kid?N.kid?6:1.5:0)+(c.go?0:Math.min(3,c.wait));if(s<bs){bs=s;b=M;}}return b;};
/* he turns round where he is; what he was doing he does after it */
const ask=(M,P)=>{P.B=M;M.zpw=P;const c=M.cmd;if(c.go){P.cut=c.go;M.cmd=null;M.way=null;}else c.wait=Math.min(c.wait,.8);};
/* as soon as A sets off to it: they are to meet there. Whoever doesn't come is let go, the next one asked */
const pair=(f,N)=>f.pw=f.busy={f,A:N,B:null,st:'ask',near:0,on:0,off:0,n:0,face:0,t:.2,no:new Set(),hd:ZTX.at(f,ZTP[sty(f)].a[0],1.1,.3),eye:new V3(),cut:null},plan=(V,f,N)=>{const P=pair(f,N),e0=N.zf.end;N.zf.end=()=>{e0&&e0();drop(N);over(f,P);};return P;};
const meet=(V,f,P,dt)=>{const B=P.B;P.t-=dt;if(B){if(!P.on&&(P.t<-7||B.over||B.zpw!==P)){if(B.zpw===P)B.zpw=null;P.no.add(B);P.B=P.cut=null;P.t=.3;}}else if(P.t<0){const M=mate(V,P.A,f,P.no);P.t=M?0:1;if(M)ask(M,P);}};
const wait=(V,f,P,ok,T,o)=>{let t=0;return{...o,until:dt=>(t+=dt)>T||ok()||P.off||V.bye||gone(f)};};
/* you are behind it (13zx-biz-zoo-8photome): somebody comes and takes your picture. P.me */ZPH.ask=(V,f)=>{const P=pair(f,{me:1,kid:0,p:ZTX.at(f,ZTP[sty(f)].a[0],0,.3)});P.me=1;P.no.add(P.A);return P;};
/* the other one */
function*other(V,N,f,P){const bad=()=>P.off||V.bye||gone(f),e0=N.item;N.item=0;f.ph.who=N;N.zf={f,s:f.ph,end:()=>{drop(N);over(f,P);}};if(N.zq)N.zq=N.zq.filter(t=>t!=='bzphoto');yield{go:f.ph,run:1.2};P.near=1;
 if(!bad()){N.look3=P.hd;yield wait(V,f,P,()=>P.st==='a',22,{pose:N.i%2?'hips':'stand',f:f.ph.f});}if(!bad()&&P.st==='a')yield*shoot(V,N,f,P);
 if(P.me){const ok=P.n>8&&!bad();if(ok)yield wait(V,f,P,()=>false,1.5,{pose:N.i%2?'clap':'wave',f:f.ph.f});N.look3=null;ZTX.free(N);N.item=e0===8?0:e0;over(f,P);if(ok&&!V.bye)BZH.bub(N,'star',1.2,{at:.9});return;}
 if(!bad()){yield wait(V,f,P,()=>!f.zpi&&P.A&&!P.A.seat,4,{pose:'laugh',f:f.ph.f});N.look3=null;f.ph.who=null;N.zf.s=f.b;f.b.who=N;yield{go:f.b,run:1.1};if(!bad())yield*peep(V,N,f,P,'b');}
 const ok=P.st==='b';ZTX.free(N);N.item=e0===8?0:e0;if(ok){N.zh=(N.zh||0)+U.bzphoto.zh;if(!V.bye)BZH.bub(N,'heart',1.4,{at:.9});}}
/* asked: before the next thing he does, or at once when he was walking */
const g0=K.guest;K.guest=function*(V,N){const g=g0.call(this,V,N);let v,r;for(;;){r=g.next(v);if(r.done)return r.value;const P=N.zpw;if(P&&!P.off&&!N.zf&&!N.zp&&!V.bye&&r.value&&!(V.zs&&N.zs===V.zs.id&&!V.zs.done)){const b=P.cut||(r.value.go?null:{p:N.p.clone(),f:N.f.clone(),at:N.at});N.zpw=null;P.on=1;yield*other(V,N,P.f,P);if(b&&!V.bye&&N.p.distanceTo(b.p)>.2)yield{go:b};}v=yield r.value;}};
{const l0=K.lost;K.lost=function(V,N){const P=N.zpw;if(P){N.zpw=null;if(P.B===N&&!P.on)P.B=null;}l0.call(this,V,N);drop(N);};}
U.bzphoto={ch:.30,pay:.05,zh:.055,ic:'zpcam',
 /* the box, somewhere behind the wall, somewhere before it */
 at(q,Q){const G=Q.GL[q.l],y=(q.r.lk&&q.r.lk.s)||'savanna',o=q.o;if(!G)return null;const L=(x,z)=>o.localToWorld(new V3(x,0,z)),at=(x,z,tx,tz,r,ok)=>{const[X,Z]=Q.xzl(Q.F,L(x,z),q.l),e=Q.near(G,X,Z,r,(u,v)=>Q.busy(u,v,q.l));if(!e)return null;const s=Q.spot(e[0],e[1],L(tx,tz),q.l);o.worldToLocal(_a.copy(s.p));return ok(_a)?Q.use(s):null;};
  const b=at(.06,-1.05,.06,0,.55,p=>p.z<-.5&&Math.abs(p.x)<.8);if(!b)return null;const ph=at(.05,2.45,.05,0,.7,p=>p.z>1.4)||at(.05,1.9,.05,0,.6,p=>p.z>1.1);if(!ph)return null;const s=at(1.10,.95,1.10,.2,.5,p=>p.z>.45)||at(.3,1.3,.3,.2,.5,p=>p.z>.45);if(!s)return null;s.fr=1;s.zpb=b;s.zpp=ph;return[s];},
 more(f){f.b=f.S[0].zpb;f.ph=f.S[0].zpp;},
 full:(V,f)=>LIT.dayK>=.2&&!(V.zs&&V.zs.st!=='ask')&&!you(f)&&BZV.C.L.reduce((n,M)=>n+(M.V===V&&M.guest&&M.on&&!M.over?1:0),0)>1,
 late(V,f,H,dt){const N=f.S[0].who,P=f.pw;/* somebody who is no longer in the world keeps no place */if(P&&(P.A.gone||P.on&&P.B&&P.B.gone)){for(const M of[P.A,P.B])if(M&&M.zf&&M.zf.f===f)ZTX.free(M);over(f,P);for(const s of[f.S[0],f.b,f.ph])if(s.who&&s.who.gone)s.who=null;return;}if(!P&&N&&N.zf&&N.zf.f===f&&N.cmd&&N.cmd.go&&!you(f))plan(V,f,N);else if(P&&P.st==='ask'&&!P.off)meet(V,f,P,dt);H.on=f.zpi||you(f)?1:0;},
 *use(V,N,f,s,p){if(you(f)){yield{wait:1.1,pose:'think',f:s.f};N.zh=(N.zh||0)-U.bzphoto.zh;return;}const P=f.pw&&f.pw.A===N?f.pw:plan(V,f,N),bad=()=>P.off||V.bye||gone(f),wall=ZTX.dir(f,0,-1);
  /* looks at the picture, waves to who is coming */let t=0,tb=0;const to=s.f.clone();if(!P.near)yield{f:to,until:dt=>{t+=dt;const B=P.B,d=B?B.p.distanceTo(N.p):99;tb=B?0:tb+dt;if(bad()||P.near||t>34||tb>11)return true;const w=B&&P.on&&d<9;N.pose=w?'wave':t%7<2.4?'point':t%7<4.6?'look':'hips';N.look3=w||B&&d<14?B.p:P.hd;if(w)to.copy(B.p).sub(N.p);else to.copy(s.f);return false;}};N.look3=null;if(bad()||!P.near||!P.B){over(f,P);if(!V.bye)yield{wait:1.1,pose:'think',f:s.f};N.zh=(N.zh||0)-U.bzphoto.zh;return;}
  /* the coin */P.st='pay';const x=PHX(f),z=ZTP.B+.112;if(s.fr){if(N.kid)yield HTX.step(N,ZTX.at(f,x,0,z+.30),wall);else{const Q=ZTX.reach(N,f,x,.976,z,.335);N.zy=[cl(Q.b,.7,1.2)];yield HTX.step(N,Q.p,Q.f);}}if(bad())return;if(N.kid){EAR.cue('zpHop',f.p,14,{});yield{hop:N.p.clone(),h:.24,T:.55};}else{let e=0;t=0;yield{pose:'zpcoin',f:wall,until:dt=>{t+=dt;if(!e&&t>.55){e=1;EAR.cue('zpCoin',f.p,14,{});}return t>1.35;}};}N.zy=null;if(bad())return;pay(V,N,f,p);
  /* behind it, then before it */s.who=null;f.b.who=N;N.zf.s=f.b;N.sat=null;yield{go:f.b,run:1.15};if(!bad())yield*peep(V,N,f,P,'a');P.st='swap';if(bad())return;f.b.who=null;yield{go:f.ph,run:1.1};N.zf.s=f.ph;f.ph.who=N;N.look3=P.hd;yield wait(V,f,P,()=>P.st==='b',14,{pose:'wave',f:f.ph.f});if(P.st==='b'&&!bad())yield*shoot(V,N,f,P);
  N.look3=null;if(!bad()){BZH.bub(N,'heart',1.4,{at:.9});if(N.i%2)BZH.snd('bol-laugh'+(1+N.i%3),N.p,{g:.18});yield wait(V,f,P,()=>!f.zpi&&!(P.B&&P.B.seat),3,{pose:'laugh',f:f.ph.f});}}};
const pay=ZTX.pay,PHX=f=>({savanna:1.105,penguins:1.095,jungle:1.095,film:1.130})[sty(f)]||1.1;
Object.assign(ZPH,{fit,place,drop,over});
}
