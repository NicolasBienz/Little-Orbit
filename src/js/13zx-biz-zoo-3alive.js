/* ---------- how the new zoo animals live with him, the weather and each other (13zx-biz-zoo-3alive) ----------
   The movements are in 13zx-biz-zoo-3moves; here: who does what, when and where. A mood = A.md {k, t, ...}: MD[k](Z,A,M,dt) runs it until it returns false. It stands above the daily round (Pen.land: walk, graze, drink, sleep) and under a meal, a visitor's wish (Z.show) and the night.
     beg     he stands at the fence with something its kind eats in his hand: up to K.n come, each to a place of its own there. Right click gives one piece (ZOX.reach, ZOX.give), nothing is earned; `take` eats it; after K.full pieces it has had enough for a while.
             Lions and sea lions get it thrown over the fence: meat = the lion's run, leap and meal; the sea lions catch it (seal).
     flee    the shy ones when he runs or is loud beside them; back when he stands still or crouches. greet: the curious come and sniff at him, goats and sheep crowd where he is. stalk: a lion goes along the fence with him.
     rain    elephants stand in it for joy, giraffes and flamingos bear it, the others go under a roof (q.ramp with dry:1, up there A.stay keeps them) or stand close together with their tails to the wind; then they shake themselves.
     hot     into the shade (q.sh = [[x,z],...], else beside a tree): lie, pant, loll; elephants fan and shower at the pond.
     fright  thunder, a shot, a blow (ZOX.bolt): each a moment after the other, then they draw together.
     pal, chase, march, file   what two or all of them do together (PAL). nurse, tail, tuft, romp: the young one.
   Z.yo = where he is, in the pen's own space {on, x,y,z, d how far outside the fence, nx,nz the side he is at, H his hand over the fence, hand, loud, still, cr, v}; Z.vg = the same for a visitor who feeds them. ZOX.tick: once a frame for each pen, ZOX.after: when all are posed (the piece in its mouth, water, what is in the air).
   ZOX.K: shy, cur(ious) 0..1, n how many come for food, fz how far from the fence its middle is then (size 1), out how far out over it reaches (m), sz the piece (m), full how many pieces, run how much faster it runs, roof 1 looks for one in the rain, thr 1 thrown, hd a point of its head. */
ZOX.K={
 elephant:{shy:.10,cur:.9,n:2,fz:1.68,out:1.0,sz:.26,full:9,run:1.9,hd:[0,1.6,.95],nm:'Elephant',yn:'Elephant calf'},
 giraffe:{shy:.35,cur:.7,n:2,fz:2.02,out:.55,sz:.20,full:8,run:2.1,hd:[0,3.7,1.3],nm:'Giraffe',yn:'Giraffe calf'},
 lion:{shy:0,cur:.5,n:3,thr:1,sz:.36,full:3,run:3.3,roof:1,hd:[0,.86,.66],nm:'Lion',yn:'Lion cub'},
 sealion:{shy:.1,cur:1,n:4,thr:1,sz:.26,full:7,run:1,hd:[0,.97,.60],nm:'Sea lion',yn:'Sea lion pup'},
 redpanda:{shy:.45,cur:.6,n:3,fz:.533,out:.26,sz:.15,full:5,run:2.9,roof:1,hd:[0,.42,.30],nm:'Red panda',yn:'Red panda cub'},
 monkey:{shy:.15,cur:1,n:2,out:.40,sz:.17,full:5,run:1,roof:1,hd:[0,.47,.08],nm:'Capuchin',yn:'Little capuchin'},
 flamingo:{shy:.6,cur:.25,n:3,fz:.49,out:.24,sz:.12,full:7,run:2.6,hd:[0,1.45,.2],nm:'Flamingo',yn:'Flamingo chick'},
 goat:{shy:.04,cur:1,n:3,crowd:1,fz:.586,out:.24,sz:.16,full:8,run:2.9,roof:1,hd:[0,.9,.5],nm:'Goat',yn:'Kid'},
 sheep:{shy:.35,cur:.6,n:3,crowd:.6,fz:.714,out:.24,sz:.16,full:7,run:2.6,roof:1,hd:[0,.8,.5],nm:'Sheep',yn:'Lamb'}};
/* how high the fences are, style by style */
ZOX.FH={bzele:[1.10,1.02,1.08,1.12],bzgir:[1.12,1.10,1.12,1.10],bzlio:[1.95,1.95,1.95,1.95],bzsea:[1.11,1.11,1.11,1.11],bzpan:[1.10,1.06,1.02,.86],bzmon:[1.62,1.62,1.62,1.62],bzfla:[.66,.84,.92,.78],bzpet:[.82,.80,.78,.76]};
{
const V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,max=Math.max,min=Math.min,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),ang=a=>Math.atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},K=ZOX.K,MD={},_a=new V3(),_b=new V3(),_c=new V3();
cues({/*cues*/
/* ---- the zoo's animals with him and each other ---- */
zoHand:'foley-fabric-touch .34 r1.2 + impact-light-soft .20 r1.4 @.05',
zoThrow:'swish-soft .40 r1.05 ~.05',
zoLand:'impact-medium-soft .26 r.9 ~.06',
zoSniff:'pm-sniff1|pm-sniff2|pm-sniff3 .10 r1.15 ~.08',
zoGulp:'bd-gulps .13 r.95 ~.05 d.34',
zoSnarl:'atl-snarl|atl-snarl2 .24 r.9 ~.05',
zoGrowl:'atl-growl|atl-growl2 .17 r.82 ~.05',
zoHorns:'kn-impact-wood-light-000|kn-impact-wood-light-002 .30 r.86 ~.08',
zoShake:'foley-fabric-slide .26 r1.5 ~.06',
zoWings:'foley-fabric-slide .34 r1.25 ~.06 + foley-fabric-slide .22 r1.4 @.18',
zoTear:'atl-bite .16 r.9 ~.08',
/*end*/});
const say=(Z,n,k)=>ZOX.say(Z,n,k),wet=()=>ZLV.W.rain,now=()=>performance.now()/1000;
/* ================= he, seen from the pen ================= */
const line=Z=>Z.D.S/2-.17,top=Z=>Z.ft||(Z.ft=.10+((ZOX.FH[Z.D.id]||[])[Object.keys(Z.D.st).indexOf(Z.q.id)]??1.1));
const you=Z=>{const Y=LIV.you,o=Z.yo||(Z.yo={on:0,H:new V3(),d:99,hand:null,me:1});if(!Y.on||Y.car||!Z.wp||fp.inRocket||Y.p.distanceToSquared(Z.wp)>196){o.on=0;o.hand=null;o.d=99;return o;}
 o.on=1;Z.g.worldToLocal(_a.copy(Y.p));o.x=_a.x;o.y=_a.y;o.z=_a.z;const h=line(Z),ax=abs(o.x),az=abs(o.z);o.nx=ax>az?Math.sign(o.x):0;o.nz=ax>az?0:Math.sign(o.z)||1;o.d=max(ax,az)-h;o.loud=Y.loud;o.still=Y.still;o.cr=Y.crouch;o.v=Y.v;o.hand=dlg?null:Y.hand;
 Z.g.worldToLocal(LIV.palm(_a));const nx=o.nx,nz=o.nz;if(o.d>-.2){const u=max(_a.x*nx+_a.z*nz,h+.12),l=cl(nx?_a.z:_a.x,-(h-.32),h-.32);o.H.set(nx?nx*u:l,max(_a.y,top(Z)+.08),nz?nz*u:l);}else o.H.copy(_a);return o;};
/* where it is held out to one of this kind: not further out than it reaches */
const hand=(Z,g,Q,v)=>{v.copy(g.H);if(g.d>-.2){const o=v.x*g.nx+v.z*g.nz,e=min(o,line(Z)+(Q.out||.3))-o;v.x+=g.nx*e;v.z+=g.nz*e;}return v;};
const GREEN={elephant:1,giraffe:1,goat:1,sheep:1,redpanda:1},eats=(Z,k,h)=>{if(!h)return false;const q=isFish(h)?'ffish':h;return Z.D.eats.includes(q)||!!GREEN[k]&&(q==='leaves'||q==='wheat');};ZOX.eats=eats;
const giver=(Z,A)=>{let b=null,bd=1e9;for(const g of[Z.yo,Z.vg]){if(!g||!g.on||!g.hand||g.d>3||!eats(Z,A.k,g.hand))continue;const d=(g.H.x-A.x)**2+(g.H.z-A.z)**2;if(d<bd){bd=d;b=g;}}return b;};
const mother=(Z,A)=>Z.A.find(q=>q!==A&&!q.bb&&q.k===A.k);
/* ================= moods ================= */
const PR={beg:6,meat:6,flee:7,fright:8,bunch:7,rain:5,hot:2,greet:3,stalk:2,pal:1,chase:1,march:1,file:1,still:2,nurse:2,tail:2,tuft:2,romp:1};
const drop=(Z,A,t)=>{const M=A.md;if(!M)return;A.md=null;if(M.off)M.off(Z,A,M);ZOX.mvEnd(A,null);if(!A.up)A.go=null;A.t=t??rnd(1,4);A.down=0;for(const q of[M.q,M.m])if(q&&q.md&&(q.md.q===A||q.md.m===A))drop(Z,q);};
const set=(Z,A,k,o={})=>{drop(Z,A);A.sip=0;A.gz=0;A.go=null;return A.md={k,t:0,d:Math.random()<.5?1:-1,...o};};
const idle=A=>!A.md&&!A.up&&!A.do&&!A.sip&&!A.eat&&!A.down;
const face=(Z,A,x,z,dt,k=1)=>Z.turn(A,Math.atan2(x-A.x,z-A.z),dt,k),rest=(A,dt)=>{A.v*=Math.exp(-dt*7);},look=(A,x,z,w=1.35)=>{const e=ang(Math.atan2(x-A.x,z-A.z)-A.a);return abs(e)<w?cl(e,-1.1,1.1):0;};
/* a run: legs as they belong to it */
const GAL={goat:'gallop',sheep:'gallop',lion:'gallop',redpanda:'gallop',elephant:null},runs=(Z,A,dt,k)=>{const n=GAL[A.k],sp=(A.o.sp||.6)*k,r=Z.step(A,dt,sp);if(n&&!r&&A.v>(A.o.sp||.6)*1.5)ZOX.mv(A,n);else if(n)ZOX.mvEnd(A,n);return r;};
/* a free place this kind can stand at, n metres round (x,z), nobody there */
const place=(Z,A,x,z,r0=0,r1=1.2,only=0)=>{for(let i=0;i<14;i++){const a=rnd(0,TAU),r=mix(r0,r1,i/13),X=x+sin(a)*r,V=z+cos(a)*r;if(!A.map.f(X,V))continue;if(Z.A.some(q=>q!==A&&!q.up&&hyp(((q.md&&q.md.x)??q.x)-X,((q.md&&q.md.z)??q.z)-V)<(q.r+A.r)*.95))continue;return[X,V];}return only?null:A.map.near(x,z);};
const mood=(Z,A,dt)=>{const Q=K[A.k];if(!Q||!ZOX.on)return false;const M0=A.md;
 if(Z.m||A.do||Z.show&&(Z.show.A===A||Z.D.act&&Z.D.act.all)){if(M0)drop(Z,A);A.stay=0;return false;}
 const Y=Z.yo,t=Z.at;
 if(A.up){const U=A.up,up=U.on&&!U.d;
  if(A.stay){if(wet()<.12){A.stay=0;A.lie=0;U.t=rnd(.6,7);ZOX.mvEnd(A,null);if(up)ZOX.mv(A,'shake');}else if(up&&!Z.dark){/* in the dry: shakes itself, looks out, lies down, gets up again */const h=A.k==='goat'||A.k==='sheep';if(!A.wt){ZOX.mv(A,'shake',{new:1});if(Z.eye.lengthSq()<300)say(Z,'zoShake',.6);A.lie=0;A.lt=rnd(4,12);A.wa=rnd(5,16);}A.wt+=dt;if((A.lt-=dt)<0){A.lie=A.lie?Math.random()<.25?1:0:Math.random()<.65?1:0;A.lt=A.lie?rnd(18,45):rnd(7,18);}
   if(h){if(A.wt<A.wa&&!A.lie)ZOX.mv(A,'wet');else ZOX.mvEnd(A,'wet');}if(h||A.k==='lion'){if(A.lie)ZOX.mv(A,'awake');else ZOX.mvEnd(A,'awake');}}}
  else if(up&&A.k==='goat'&&!Z.dark&&!U.r.dry)ZOX.mv(A,'king');else if(!up&&A.mv&&A.mv.length&&A.bt==null)ZOX.mvEnd(A,'king');
  /* it comes down for him */if(!Z.dark&&!Q.thr&&!(A.full>t)&&!A.stay&&Y&&Y.on&&Y.d<2.2&&Y.loud<.8&&giver(Z,A)){ZOX.mvEnd(A,'king');Z.climb(A,dt,true);Z.settle(A,dt,0,0,0);return true;}
  return false;}
 if(Z.dark&&M0&&M0.k!=='fright'&&M0.k!=='meat'){drop(Z,A);return false;}
 if((A.mt=(A.mt??Math.random()*.3)-dt)<=0){A.mt=rnd(.22,.36);think(Z,A);}
 const M=A.md;if(!M)return false;M.t+=dt;A.tv=0;A.down=0;M.hp=0;M.hy=0;if(MD[M.k](Z,A,M,dt)===false){if(A.md===M)drop(Z,A,M.nx);Z.settle(A,dt,0,0,1);return true;}Z.settle(A,dt,M.hp,M.hy,1);return true;};
{const l0=ZOX.Pen.prototype.land;ZOX.Pen.prototype.land=function(A,dt){if(mood(this,A,dt))return;l0.call(this,A,dt);};}
/* what next? three times a second */
const think=(Z,A)=>{const Q=K[A.k],Y=Z.yo,M=A.md,p=M?PR[M.k]:0,t=Z.at,on=Y&&Y.on,dy=on?hyp(Y.x-A.x,Y.z-A.z):99;if(Z.dark)return;
 /* too loud, too fast */if(on&&p<7&&dy<7&&t>(A.f0||0)){const g=giver(Z,A),R=(Y.loud>.6?3.4:Y.loud>.3?1.25:0)*Q.shy*2*(A.bb?1.3:1)+(Y.d<-.2?.8:0);if(dy<R&&!(g&&Y.loud<.6)&&Q.shy>.05){set(Z,A,'flee');A.shy=t+rnd(14,26);return;}}
 /* his hand */if(p<6&&!Q.thr&&!A.bb&&!(A.full>t)){const g=giver(Z,A);if(g&&g.loud!==1&&(g.d<2.4||p<2)){let n=0;for(const q of Z.A)if(q.md&&q.md.k==='beg'&&q.md.g===g)n++;if(n<Q.n){set(Z,A,'beg',{g});return;}}}
 if(p<5&&wet()>.35){rain(Z,A);return;}
 if(p)return;
 if(A.bb){kid(Z,A);return;}
 if(!on)return hot(Z,A);
 /* who is that? */if(Y.d<1.9&&dy<7.5&&t>(A.g0||0)&&Y.loud<.6){const calm=Y.still>1.8||Y.cr,c=Q.crowd?.34*Q.crowd*(calm?1.4:1):calm?.10*Q.cur*(A.shy>t?2.5:1):0;if(Math.random()<c){let n=0;for(const q of Z.A)if(q.md&&q.md.k==='greet')n++;if(n<(Q.crowd?4:1)){set(Z,A,'greet');A.g0=t+(Q.crowd?rnd(12,26):rnd(22,55));return;}}}
 if(A.k==='lion'&&Y.d<2.6&&dy<8&&t>(A.g0||0)&&Math.random()<(Y.v>.4?.16:.05)&&!Z.A.some(q=>q.md&&q.md.k==='stalk')){set(Z,A,'stalk',{T:rnd(13,26)});A.g0=t+rnd(25,60);return;}
 hot(Z,A);};
/* ---- food out of his hand ---- */
const OF=[0,1,-1,2,-2,.5,-.5,1.5,-1.5],/* its number in the row: a free one near it that is still in front of the pen; from 5 on they stand behind the others */seat=(Z,A,g)=>{const u=new Set();for(const q of Z.A)if(q!==A&&q.md&&(q.md.k==='beg'||q.md.k==='greet')&&q.md.i!=null)u.add(q.md.i);const l0=g.nx?g.H.z:g.H.x,l1=g.nx?A.z:A.x,w=2.1*A.r,m=Z.D.S/2-.22-A.r;let b=0,bd=1e9;for(let i=0;i<9;i++){const l=l0+OF[i]*w;if(u.has(i)||abs(l)>m+.12)continue;const c=abs(OF[i])*w+.4*abs(l-l1)+(i>4?1.5:0);if(c<bd){bd=c;b=i;}}return b;},
 slot=(Z,A,g,Q,i)=>{const h=line(Z),H=hand(Z,g,Q,_a),w=2.1*A.r,o=OF[i]||0,m=Z.D.S/2-.22-A.r;if(g.d<-.2){/* he stands in the pen with them */const a=Math.atan2(A.x-H.x,A.z-H.z),f=(Q.fz+.10)*A.sc,p=A.map.near(H.x+sin(a)*f,H.z+cos(a)*f);return p;}
 const l=cl((g.nx?H.z:H.x)+o*w,-m,m),u=min(m,h-Q.fz*A.sc)-(i>4?A.r*2.3:0),X=g.nx?g.nx*u:l,V=g.nz?g.nz*u:l;return A.map.f(X,V)?[X,V]:A.map.near(X,V);};
MD.beg=(Z,A,M,dt)=>{const Q=K[A.k],g=M.g,t=Z.at;if(M.eat){rest(A,dt);if(!A.mv||!A.mv.includes(M.eat)||M.eat.off)M.eat=null;return true;}
 if(A.full>t)return false;if(!g.on||!eats(Z,A.k,g.hand)||g.d>3.3){rest(A,dt);if((M.lo=(M.lo||0)+dt)>1.1){A.f0=0;return false;}return true;}M.lo=0;
 if(M.i==null)M.i=seat(Z,A,g);
 const s=slot(Z,A,g,Q,M.i),H=hand(Z,g,Q,_b);
 if(!M.at){if(M.x==null||hyp(s[0]-M.x,s[1]-M.z)>.3){M.x=s[0];M.z=s[1];if(!Z.go(A,s[0],s[1]))A.go=[s];}
  M.hy=look(A,H.x,H.z);if(A.go&&A.go.length)Z.step(A,dt,(A.o.sp||.6)*(Q.crowd?2.3:1.7));else{rest(A,dt);if(face(Z,A,H.x,H.z,dt,1.5)||M.w9>4)M.at=1;else M.w9=(M.w9||0)+dt;}return true;}
 rest(A,dt);face(Z,A,H.x,H.z,dt,.5);if(hyp(s[0]-A.x,s[1]-A.z)>.38+.1*A.r){M.at=0;M.x=null;M.w9=0;ZOX.mvEnd(A,'beg');return true;}
 const m=ZOX.mv(A,'beg',{d:M.d});if(m){if(!m.H)m.H=new V3().copy(H);else m.H.lerp(H,min(1,dt*6));}if(Math.random()<dt*.35)say(Z,A.k==='goat'?'zoGoat':A.k==='sheep'?'zoSheep':'zoSniff',.8);return true;};
/* one piece: out of the bag, into its mouth */
const PIECES=(Z,A,h,from)=>{const g=ZOX.piece(h,K[A.k].sz*(A.bb?.8:1));Z.g.add(g);if(from)g.position.copy(from);return g;};
const eat=(Z,A,h,from)=>{const M=A.md,Q=K[A.k],H=hand(Z,M.g,Q,new V3());ZOX.mvEnd(A,'beg');M.eat=ZOX.mv(A,'take',{new:1,H,d:M.d,end:()=>{if(A.fed>=Q.full){A.fed=0;A.full=Z.at+rnd(45,80);}}});A.pcs={g:PIECES(Z,A,h,from),m:M.eat,t:0,a:from?from.clone():null};if(Z.at-(A.fT||0)>70)A.fed=0;A.fed=(A.fed||0)+1;A.fT=Z.at;return M.eat;};
/* ---- away from him, a look back ---- */
const VOX={goat:'zoGoat',sheep:'zoSheep',flamingo:'zoFlam',monkey:'zoMonkey'};
MD.flee=(Z,A,M,dt)=>{const Y=Z.yo,Q=K[A.k];if(!M.on){M.on=1;let b=null,bd=-9;for(let i=0;i<14;i++){const p=A.map.any(),d=hyp(p[0]-Y.x,p[1]-Y.z)-.3*hyp(p[0]-A.x,p[1]-A.z)-(A.map.clear([A.x,A.z],p)?0:1.5);if(d>bd){bd=d;b=p;}}if(b)Z.go(A,b[0],b[1]);M.T=rnd(2.5,6);if(VOX[A.k]&&Math.random()<.5)say(Z,VOX[A.k]);}
 if(A.go&&A.go.length){runs(Z,A,dt,Q.run*.85);return true;}
 rest(A,dt);if(GAL[A.k])ZOX.mvEnd(A,GAL[A.k]);if(Y.on){face(Z,A,Y.x,Y.z,dt,1.6);M.hy=look(A,Y.x,Y.z);}M.w=(M.w||0)+dt;/* still loud, still near: on again */if(Y.on&&Y.loud>.6&&hyp(Y.x-A.x,Y.z-A.z)<3.4*Q.shy&&M.w>1){M.on=0;M.w=0;}if(M.w>M.T){A.f0=Z.at+3;return false;}return true;};
/* ---- who is that? ---- */
MD.greet=(Z,A,M,dt)=>{const Y=Z.yo,Q=K[A.k];if(!Y.on||Y.d>3.2||Y.loud>.6&&Q.shy>.3)return false;const g=Y;if(M.i==null)M.i=seat(Z,A,g);
 const s=slot(Z,A,g,Q,M.i),fw=.12*(1+(A.i%3));/* a little back from the fence: nobody asked them to jump up */if(!M.at){if(M.x==null||hyp(s[0]-M.x,s[1]-M.z)>.45){M.x=s[0];M.z=s[1];const p=A.map.near(s[0]-g.nx*fw,s[1]-g.nz*fw);if(!Z.go(A,p[0],p[1]))return false;}M.hy=look(A,Y.x,Y.z);if(A.go&&A.go.length)Z.step(A,dt,(A.o.sp||.6)*(Q.crowd?2.0:1.1));else{rest(A,dt);if(face(Z,A,Y.x,Y.z,dt,1.2)){M.at=1;M.t=0;}}if(M.t>16)return false;return true;}
 rest(A,dt);face(Z,A,Y.x,Y.z,dt,.6);M.hy=look(A,Y.x,Y.z);if(!M.sn&&M.t>rnd(.2,.9)){M.sn=1;if(Y.d<1.3){const H=hand(Z,g,Q,_b);H.y=max(H.y,top(Z)+.2);ZOX.mv(A,'sniff',{H:H.clone(),d:M.d,new:1});if(Math.random()<.7)say(Z,'zoSniff');}M.T=MOVE(A,'sniff')+rnd(1,5);}
 if(hyp(s[0]-g.nx*fw-A.x,s[1]-g.nz*fw-A.z)>.9&&!ZOX.mvIs(A,'sniff')){M.at=0;M.x=null;}return M.t<(M.T||8);};
const MOVE=(A,n)=>(ZOX.MV[A.k][n]||{}).T||3;
/* a lion goes along with him behind the fence, stops when he stops, stares */
MD.stalk=(Z,A,M,dt)=>{const Y=Z.yo;if(!Y.on||Y.d>4.5||M.t>M.T)return false;const m=Z.D.S/2-.22-A.r-.25,l=cl(Y.nx?Y.z:Y.x,-m,m),X=Y.nx?Y.nx*m:l,V=Y.nz?Y.nz*m:l,p=A.map.f(X,V)?[X,V]:A.map.near(X,V),d=hyp(p[0]-A.x,p[1]-A.z);
 if(d>(M.go?.18:.55)){M.go=1;if(!A.go||hyp((M.x||0)-p[0],(M.z||0)-p[1])>.4){M.x=p[0];M.z=p[1];Z.go(A,p[0],p[1]);}Z.step(A,dt,(A.o.sp||.6)*(d>1.6||Y.v>1.5?1.9:.95));ZOX.mv(A,'stalk');M.hy=look(A,Y.x,Y.z,1.9);return true;}
 M.go=0;A.go=null;rest(A,dt);ZOX.mvEnd(A,'stalk');face(Z,A,Y.x,Y.z,dt,.9);M.hy=look(A,Y.x,Y.z);/* too close, too loud */if(!M.gr&&(Y.loud>.6||Math.random()<dt*.05)&&Y.d<1.2){M.gr=1;ZOX.mv(A,'start',{new:1});say(Z,'zoSnarl');}return true;};
/* ---- rain ---- */
const WIND=Z=>Z.wd??(Z.wd=rnd(0,TAU));
const rain=(Z,A)=>{const Q=K[A.k];if(Q.roof&&!A.bb&&(Z.q.ramp||[]).some(r=>r.dry&&!Z.rw.has(r)&&(!r.k||r.k===A.k))){drop(Z,A);if(Z.ramp(A,'dry')){A.stay=1;A.wt=0;return;}}set(Z,A,'rain',{T:0});};
MD.rain=(Z,A,M,dt)=>{const k=A.k,E=k==='elephant';if(wet()<.12){if((M.w=(M.w||0)+dt)>A.i*.35+.3){ZOX.mvEnd(A,null);ZOX.mv(A,'shake');A.f0=0;M.nx=rnd(2,4);if(Z.eye.lengthSq()<300)say(Z,'zoShake',.8);const m=A.mv;A.md=null;A.t=rnd(2.2,5);return true;}rest(A,dt);return true;}M.w=0;
 /* free now under the roof? */if(K[k].roof&&(M.lk=(M.lk||0)+dt)>5&&!A.bb){M.lk=0;if((Z.q.ramp||[]).some(r=>r.dry&&!Z.rw.has(r)&&(!r.k||r.k===k))){rain(Z,A);return true;}}
 if(M.x==null){/* the elephants go out into it; the herd draws together; a lion lies down where it is */const L=Z.q.lee,b=Z.bun||(Z.bun=A.map.any()),p=E?place(Z,A,Z.q.pond?Z.q.pond[0]*.5:0,Z.q.pond?Z.q.pond[1]*.5+.9:.9,.2,1.8):L&&L.length?place(Z,A,L[A.i%L.length][0],L[A.i%L.length][1],0,.7):k==='giraffe'||k==='lion'?[A.x,A.z]:place(Z,A,b[0],b[1],.1,1.3);M.x=p[0];M.z=p[1];M.a=E?rnd(0,TAU):WIND(Z)+rnd(-.3,.3);if(!Z.go(A,p[0],p[1],1.4)){M.x=A.x;M.z=A.z;}}
 if(A.go&&A.go.length){Z.step(A,dt,(A.o.sp||.6)*(E?1.2:1.9));return true;}rest(A,dt);if(!M.at){if(Z.turn(A,M.a,dt,.9))M.at=1;return true;}
 if(E){if(!ZOX.mvIs(A)){if((M.p=(M.p||0)-dt)<0){if(M.n>1){M.x=null;M.at=0;M.n=0;}else{M.n=(M.n||0)+1;M.p=rnd(1.5,5);if(Math.random()<.35)say(Z,'zoTrump',.7);ZOX.mv(A,'joy',{new:1,T:rnd(7,11)});}}}}
 else if(k==='lion'){A.down=1;ZOX.mv(A,'awake');}else if(k==='redpanda'){ZOX.mv(A,'loll',{d:M.d});}else ZOX.mv(A,k==='giraffe'||k==='flamingo'?'rain':'wet');
 /* now and then it shakes the wet off, though more comes */if(!E&&(M.sh=(M.sh??rnd(6,20))-dt)<0){M.sh=rnd(12,30);ZOX.mv(A,'shake',{new:1});if(Z.eye.lengthSq()<200)say(Z,'zoShake',.6);}return true;};
/* ---- heat ---- */
const shade=(Z,A)=>{const q=Z.q,L=q.sh||(q.sh=(q.ob||[]).filter(o=>o.length===3&&o[2]<.5&&o[1]<1).map(o=>{const d=hyp(o[0],o[1])||1;return[o[0]-o[0]/d*(o[2]+.2),o[1]-o[1]/d*(o[2]+.2)];}));if(!L.length)return null;const s=L[Math.random()*L.length|0];return place(Z,A,s[0]*.97,s[1]*.97,.1,1.1,1);};
const hot=(Z,A)=>{const h=ZLV.W.hot;if(h<.3||Math.random()>.035*h||A.go&&A.go.length)return;const k=A.k;if(k==='flamingo')return;const s=k==='elephant'&&Z.q.pond&&Math.random()<.6?null:shade(Z,A);if(!s){if(k!=='elephant'||!Z.q.pond){if(k==='elephant'){set(Z,A,'hot',{T:rnd(9,16),x:A.x,z:A.z});}return;}
  /* to the water, its trunk over it */const w=Z.q.pond,m=(A.o.mouth||1.3)*A.sc*.95;for(let i=0;i<10;i++){const a=rnd(0,TAU),tx=w[0]+cos(a)*w[2]*.84,tz=w[1]+sin(a)*w[3]*.84,x=tx+cos(a)*m,z=tz+sin(a)*m;if(A.map.f(x,z)&&Z.go(A,x,z)){const g=A.go,M=set(Z,A,'hot',{T:11,sw:1,x,z,a:Math.atan2(tx-x,tz-z)});A.go=g;return;}}return;}
 if(Z.go(A,s[0],s[1])){const g=A.go;set(Z,A,'hot',{T:rnd(22,50),x:s[0],z:s[1],a:rnd(0,TAU)});A.go=g;}};
MD.hot=(Z,A,M,dt)=>{if(A.go&&A.go.length){Z.step(A,dt,A.o.sp||.6);M.t=0;return true;}rest(A,dt);if(M.t>M.T)return false;if(M.a!=null&&!M.at){if(Z.turn(A,M.a,dt))M.at=1;return true;}const k=A.k;
 if(k==='elephant'){if(M.sw){if(!M.n){M.n=1;ZOX.mv(A,'shower',{new:1});}}else if(!ZOX.mvIs(A))ZOX.mv(A,'fan',{new:1,T:rnd(6,10)});}
 else if(k==='giraffe')return true;else if(k==='redpanda')ZOX.mv(A,'loll',{d:M.d});else{A.down=1;ZOX.mv(A,k==='lion'&&M.t>3?'pant':'awake');}return true;};
/* ---- a fright ---- */
ZOX.bolt=(Z,A,wait=0)=>{A.bt=wait;};
const FR={elephant:'zoTrump',lion:'zoGrowl',goat:'zoGoat',sheep:'zoSheep',flamingo:'zoFlam',monkey:'zoMonkey',sealion:'zoSeal'};
const fright=(Z,A)=>{const Q=K[A.k];if(!Q||A.up&&!A.up.on)return;if(!Z.dark&&FR[A.k]&&Math.random()<.34&&Z.eye.lengthSq()<900)say(Z,FR[A.k],.8);if(A.k==='flamingo')say(Z,'zoWings',.7);
 if(A.down&&Z.dark){/* asleep: only the head comes up */if(ZOX.MV[A.k].awake){ZOX.mv(A,'awake');A.wk=rnd(3,8);}return;}
 if(A.w)return;if(A.up){ZOX.mv(A,'start',{new:1});return;}if(A.md&&A.md.k==='beg'&&A.md.eat)return;set(Z,A,'fright',{T:MOVE(A,'start')*.8});ZOX.mv(A,'start',{new:1});};
/* then: together. The big ones round the calf, the herd in a heap, the flamingos off in a flock */
MD.fright=(Z,A,M,dt)=>{rest(A,dt);const Y=Z.yo;if(Y&&Y.on)M.hy=look(A,Y.x,Y.z);if(M.t<M.T)return true;const k=A.k;if(k==='lion'||k==='giraffe'||Z.dark){return false;}if(!(Z.bz>Z.at)){Z.bz=Z.at+9;const c=Z.A.find(q=>q.bb)||pick2(Z,A);Z.bp=k==='flamingo'?A.map.any():[c.x,c.z];}const p=place(Z,A,Z.bp[0],Z.bp[1],A.bb?0:A.r*1.2,A.r*3.4);set(Z,A,'bunch',{x:p[0],z:p[1],T:rnd(4,8)});return true;};
const pick2=(Z,A)=>Z.A.reduce((b,q)=>{let s=0;for(const c of Z.A)s+=hyp(c.x-q.x,c.z-q.z);return s<b[1]?[q,s]:b;},[A,1e9])[0];
MD.bunch=(Z,A,M,dt)=>{if(!M.on){M.on=1;Z.go(A,M.x,M.z);}if(A.go&&A.go.length){runs(Z,A,dt,K[A.k].run*.8);M.t=0;return true;}rest(A,dt);if(GAL[A.k])ZOX.mvEnd(A,GAL[A.k]);/* outwards: what was that? */if(Z.bp)Z.turn(A,Math.atan2(A.x-Z.bp[0],A.z-Z.bp[1])+(A.i%2-.5),dt,.9);M.hy=.7*sin(M.t*1.7+A.i);if(A.k==='flamingo')ZOX.mv(A,'flag');return M.t<M.T;};
/* ================= two of them, all of them ================= [move, how often, where the first stands seen from the second (size 1: x to its left, z before it, a turned by), {d the first's side, D the second's, a/A who leads, m the second's own move, dn 1 the second lies}] */
const PAL={
 elephant:[['trunks',4,0,3.0,PI,{}],['push',2,0,2.42,PI,{}],['lean',3,1.5,0,0,{d:-1,D:1}],['file',2]],
 giraffe:[['necking',3,1.17,0,0,{d:-1,D:1}],['lay',4,1.17,0,0,{d:-1,D:1,a:0,A:1}],['file',2]],
 lion:[['rub',5,.23,1.36,PI,{d:1,D:1,a:0,A:1}],['lick',3,0,1.16,PI/2,{m:'licked',dn:1,own:1}],['spar',2,0,1.07,PI,{}],['chase',1]],
 redpanda:[['box',4,0,.75,PI,{}],['noses',2,0,.867,PI,{}],['chase',4]],
 goat:[['butt',5,0,1.40,PI,{}],['chase',2]],
 sheep:[['chin',3,.464,-.375,0,{d:-1,D:1,a:1,A:0}],['rub',3,.446,.09,0,{d:-1,D:1}],['file',4]],
 flamingo:[['fence',3,0,.94,PI,{}],['march',5]]};
ZOX.PAL=PAL;
const pal=(Z,A,B,q)=>{const s=(A.sc+B.sc)/2,o=q[5]||{};for(let i=0;i<16;i++){const st=i<3,b=st?[B.x,B.z]:B.map.any(),ba=st?B.a+[0,.7,-.7][i]:rnd(0,TAU);if(!st&&hyp(b[0]-B.x,b[1]-B.z)>4)continue;const c=cos(ba),n=sin(ba),x=b[0]+(q[2]*c+q[3]*n)*s,z=b[1]+(-q[2]*n+q[3]*c)*s;if(!A.map.f(x,z)||!B.map.f(b[0],b[1])&&!st)continue;
  if(Z.A.some(C=>C!==A&&C!==B&&!C.up&&(hyp(C.x-x,C.z-z)<(C.r+A.r)*.9||hyp(C.x-b[0],C.z-b[1])<(C.r+B.r)*.9)))continue;if(!Z.go(A,x,z))continue;const g=A.go;let h=null;if(!st){if(!Z.go(B,b[0],b[1]))continue;h=B.go;}
  set(Z,A,'pal',{mv:q[0],x,z,a:o.own?ba+PI+0:ba+q[4],d:o.d||1,aa:o.a,T:0});set(Z,B,'pal',{mv:o.m||q[0],x:b[0],z:b[1],a:o.own?ba+PI/2:ba,d:o.D||(o.d?o.d:-1),aa:o.A,dn:o.dn});A.md.q=B;B.md.q=A;A.go=g;B.go=h;return true;}return false;};
MD.pal=(Z,A,M,dt)=>{const B=M.q,N=B&&B.md;if(!N||N.q!==A)return false;if(M.on){rest(A,dt);if(M.dn)A.down=1;return!!ZOX.mvIs(A,M.mv);}
 if(M.t>16)return false;if(A.go&&A.go.length){Z.step(A,dt,(A.o.sp||.6)*1.25);M.hy=look(A,B.x,B.z);return true;}
 const dx=M.x-A.x,dz=M.z-A.z,e=hyp(dx,dz),m=min(e,dt*.4);if(e>.004){A.x+=dx/e*m;A.z+=dz/e*m;A.tv=e>.03?.25:0;}A.v*=Math.exp(-dt*7);const f=Z.turn(A,M.a,dt,1.3);if(f&&e<.05){M.w=(M.w||0)+dt;if(M.dn)A.down=1;if(M.w>(M.dn?1.7:0)&&M.dn||!M.dn)M.at=1;}else M.hy=look(A,B.x,B.z);
 if(M.at&&N.at){M.on=N.on=1;const T=MOVE(A,M.mv),t=T*rnd(.8,1);for(const[C,O,D]of[[A,M,B],[B,N,A]])ZOX.mv(C,O.mv,{new:1,d:O.d,a:O.aa,q:D,T:t});if(M.mv==='push'||M.mv==='trunks')if(Math.random()<.4)say(Z,'zoTrump',.5);if(M.mv==='spar')say(Z,'zoGrowl');if(M.mv==='wrestle')say(Z,'zoMonkey');}return true;};
/* one runs, the other after it; then the other way round */
const chase=(Z,A,B)=>{set(Z,A,'chase',{ld:1,T:rnd(7,13)});set(Z,B,'chase',{ld:0,T:14});A.md.q=B;B.md.q=A;return true;};
MD.chase=(Z,A,M,dt)=>{const B=M.q,N=B&&B.md,Q=K[A.k];if(!N||N.q!==A)return false;const k=Q.run*(A.sc<.8?.9:.72);
 if(M.ld){if(!(A.go&&A.go.length)){if(M.t>M.T)return false;let p=null;for(let i=0;i<8;i++){const c=A.map.any(),d=hyp(c[0]-A.x,c[1]-A.z);if(d>1.6&&hyp(c[0]-B.x,c[1]-B.z)>1.2&&(!p||A.map.clear([A.x,A.z],c))){p=c;if(d>2.4)break;}}if(!p||!Z.go(A,p[0],p[1]))return false;/* now it is hunted */if(M.t>3&&Math.random()<.3){M.ld=0;N.ld=1;A.go=null;B.go=null;N.t=0;N.T=rnd(4,8);if(A.k==='redpanda')ZOX.mv(A,'start',{new:1,T:1.2});}}else runs(Z,A,dt,k);return true;}
 const g=(A.r+B.r)*1.25,x=B.x-sin(B.a)*g,z=B.z-cos(B.a)*g;if((M.rt=(M.rt||0)-dt)<0){M.rt=.3;const p=A.map.near(x,z);Z.go(A,p[0],p[1]);}if(A.go&&A.go.length)runs(Z,A,dt,k*1.06);else{rest(A,dt);face(Z,A,B.x,B.z,dt,1.6);}M.hy=look(A,B.x,B.z);return true;};
/* one behind the other to another place */
const file=(Z,L)=>{const A=L[0];let p=null;for(let i=0;i<10;i++){const c=A.map.any(),d=hyp(c[0]-A.x,c[1]-A.z);if(d>2.2&&(!p||d>p[2]))p=[c[0],c[1],d];}if(!p||!Z.go(A,p[0],p[1]))return false;const g=A.go;L.forEach((C,i)=>set(Z,C,'file',{ld:i?null:1,pre:L[i-1]||null}));A.go=g;return true;};
MD.file=(Z,A,M,dt)=>{if(M.ld){if(M.t<.6){rest(A,dt);return true;}if(A.go&&A.go.length){Z.step(A,dt,(A.o.sp||.6)*.9);return true;}return false;}const B=M.pre;if(!B||!B.md||B.md.k!=='file'&&M.t>1.5||M.t>30)return false;const g=(A.k==='elephant'?1.55:A.k==='giraffe'?1.7:1.32)*(A.r+B.r),x=B.x-sin(B.a)*g,z=B.z-cos(B.a)*g,d=hyp(x-A.x,z-A.z);if(d>.10||B.v>.1){if(!A.map.clear([A.x,A.z],[x,z])){if((M.rt=(M.rt||0)-dt)<0){M.rt=.5;const p=A.map.near(x,z);Z.go(A,p[0],p[1]);}if(A.go&&A.go.length)Z.step(A,dt,(A.o.sp||.6)*1.2);}else{A.go=null;Z.walk(A,x,z,dt,min((A.o.sp||.6)*1.5,max(.12,d*1.2+B.v*.6)),.08);}}else rest(A,dt);return true;};
/* the flamingos' march: the whole flock in step, heads left and right, about turn */
const march=(Z,L)=>{const m=ZOX.map(Z.D.id+Z.q.id+'~',Z.q.ob||[],Z.D.S/2-.22,.82);if(m.L.length<12)return false;let x=0,z=0;for(const A of L){x+=A.x/L.length;z+=A.z/L.length;}const c=m.near(x,z);Z.mr={x:c[0],z:c[1],a:rnd(0,TAU),v:0,t:0,T:rnd(15,24),n:0,L:L.length};L.forEach((A,i)=>{const r=i>>1,n=L.length-r*2;set(Z,A,'march',{o:[n===1?0:(i&1?.33:-.33),.42-.52*r],r:Z.mr});});return true;};
MD.march=(Z,A,M,dt)=>{const R=M.r;if(Z.mr!==R)return false;const c=cos(R.a),s=sin(R.a),x=R.x+M.o[0]*c+M.o[1]*s,z=R.z-M.o[0]*s+M.o[1]*c,d=hyp(x-A.x,z-A.z);if(!M.in){/* to its place in the row */if((M.rt=(M.rt||0)-dt)<0){M.rt=.6;if(!A.map.f(x,z)||!Z.go(A,x,z)){const p=A.map.near(x,z);Z.go(A,p[0],p[1]);}}if(A.go&&A.go.length)Z.step(A,dt,(A.o.sp||.6)*1.6);else rest(A,dt);if(d<.24){M.in=1;R.n++;A.go=null;}if(M.t>9&&!M.in)return false;if(R.n>1)ZOX.mv(A,'flag');return true;}
 const e=min(1,dt*3.2),X=A.x+(x-A.x)*e,V=A.z+(z-A.z)*e;A.v+=(hyp(X-A.x,V-A.z)/max(dt,.004)-A.v)*min(1,dt*6);A.x=X;A.z=V;A.a=ang(A.a+cl(ang(R.a-A.a),-dt*2.4,dt*2.4));ZOX.mv(A,'flag',{v:.5});return R.t<R.T;};
const troop=(Z,dt)=>{const R=Z.mr;if(!R)return;R.t+=dt;let n=0;for(const A of Z.A)if(A.md&&A.md.r===R)n++;if(R.t>R.T+1||n<2){Z.mr=null;return;}if(R.n<max(2,n-1)&&R.t<6)return;const m=ZOX.map(Z.D.id+Z.q.id+'~',Z.q.ob||[],Z.D.S/2-.22,.82);
 /* on, until something is in the way: then the whole block wheels */const f=1.0,ok=m.f(R.x+sin(R.a)*f,R.z+cos(R.a)*f);if(!ok&&!R.to){let b=null;for(let i=0;i<12;i++){const a=R.a+(i&1?1:-1)*(.5+i*.24);let l=0;while(l<3&&m.f(R.x+sin(a)*(l+.3),R.z+cos(a)*(l+.3)))l+=.3;l-=.10*abs(ang(a-R.a));if(!b||l>b[1])b=[a,l];}R.to=b[0];if(Math.random()<.5)say(Z,'zoFlam',.7);}
 if(R.to!=null){const e=ang(R.to-R.a);R.a=ang(R.a+cl(e,-dt*1.5,dt*1.5));if(abs(e)<.05)R.to=null;}const v=(R.to!=null?.12:.46);R.v+=(v-R.v)*min(1,dt*2.5);const x=R.x+sin(R.a)*R.v*dt,z=R.z+cos(R.a)*R.v*dt;if(m.f(x,z)){R.x=x;R.z=z;}else if(R.to==null)R.to=R.a+PI*.8;};
const together=Z=>{const by={};for(const A of Z.A)if(idle(A)&&!A.bb&&PAL[A.k])(by[A.k]=by[A.k]||[]).push(A);const ks=Object.keys(by).filter(k=>by[k].length>1);if(!ks.length)return false;const k=ks[Math.random()*ks.length|0],L=by[k].sort(()=>Math.random()-.5),T=PAL[k];let s=0;for(const q of T)s+=q[1];let u=Math.random()*s,q=T[0];for(const p of T)if((u-=p[1])<=0){q=p;break;}return ZOX.pair(Z,q,L);};
/* q: a line of PAL (or its name), L: who */
ZOX.pair=(Z,q,L)=>{if(typeof q==='string')q=(PAL[L[0].k]||[]).find(p=>p[0]===q)||[q];const n=q[0];if(n==='march')return march(Z,L);if(n==='file')return file(Z,L);const A=L[0],B=L.slice(1).sort((a,b)=>hyp(a.x-A.x,a.z-A.z)-hyp(b.x-A.x,b.z-A.z))[0];return n==='chase'?chase(Z,A,B):pal(Z,A,B,q);};
/* ================= the young one ================= */
MD.still=(Z,A,M,dt)=>{rest(A,dt);const C=M.m;if(!C||!C.md||C.md.m!==A)return false;M.hy=.5*look(A,C.x,C.z,3);return M.t<M.T;};
const NU={goat:[-.362,-.241,.95,[-.026,.388,-.112]],sheep:[-.375,-.25,.95,[-.027,.375,-.116]],giraffe:[-.67,-.67,.55,[-.061,1.439,-.39]]};
MD.nurse=(Z,A,M,dt)=>{const B=M.m,q=NU[A.k];if(!B||!B.md||B.md.m!==A)return false;const c=cos(B.a),s=sin(B.a),x=B.x+(q[0]*c+q[1]*s)*B.sc,z=B.z+(-q[0]*s+q[1]*c)*B.sc,d=hyp(x-A.x,z-A.z);if(!M.at){if(M.t>9)return false;if(d>.5){if((M.rt=(M.rt||0)-dt)<0){M.rt=.6;Z.go(A,x,z)||(A.go=[[x,z]]);}Z.step(A,dt,(A.o.sp||.6)*2);return true;}A.go=null;const e=min(d,dt*.5);if(d>.01){A.x+=(x-A.x)/d*e;A.z+=(z-A.z)/d*e;A.tv=.3;}rest(A,dt);if(Z.turn(A,B.a+q[2],dt,1.5)&&d<.05){M.at=1;M.t=0;}return true;}
 rest(A,dt);const p=q[3];(M.H||(M.H=new V3())).set(B.x+(p[0]*c+p[2]*s)*B.sc,B.y+(Z.D.y||.125)+p[1]*B.sc,B.z+(-p[0]*s+p[2]*c)*B.sc);ZOX.mv(A,'nurse',{H:M.H});return M.t<M.T;};
/* the calf, its trunk round the tail before it */
MD.tail=(Z,A,M,dt)=>{const B=M.pre;if(!B||B.md&&B.md.k==='beg'||M.t>M.T||!(B.go&&B.go.length)&&(M.w=(M.w||0)+dt)>3)return false;const g=(1.02*B.sc+1.70*A.sc);let x=B.x-sin(B.a)*g,z=B.z-cos(B.a)*g;if(!A.map.f(x,z))[x,z]=A.map.near(x,z);const d=hyp(x-A.x,z-A.z);if(d>.05)Z.walk(A,x,z,dt,min((A.o.sp||.6)*2,max(.1,d*1.6+B.v*.7)),.05);else rest(A,dt);if(d<.5&&B.B&&B.B.ix.Tail!=null){Z.spot(B,'Tail2' in B.B.ix?'Tail2':'Tail',[0,.95,-1.02],_a);if(!M.H)M.H=_a.clone();else M.H.lerp(_a,min(1,dt*10));ZOX.mv(A,'hold',{H:M.H});}else ZOX.mvEnd(A,'hold');return true;};
/* the cub and the tuft of a tail that beats */
MD.tuft=(Z,A,M,dt)=>{const B=M.o;if(!B||M.t>12)return false;const T=B.B&&B.B.ix.Tail3!=null?Z.spot(B,'Tail3',[0,.40,-1.05],_a):null;if(!T)return false;const d=hyp(T.x-A.x,T.z-A.z),r=.72*A.sc;if(!M.st){if(d>r+.95){if((M.rt=(M.rt||0)-dt)<0){M.rt=.5;const e=Math.atan2(A.x-T.x,A.z-T.z),p=A.map.near(T.x+sin(e)*(r+.85),T.z+cos(e)*(r+.85));Z.go(A,p[0],p[1]);}Z.step(A,dt,(A.o.sp||.6)*1.4);ZOX.mv(A,'stalk');return true;}M.st=1;M.t=0;}
 rest(A,dt);if(M.st===1){ZOX.mvEnd(A,'stalk');if(face(Z,A,T.x,T.z,dt,2)||M.t>1.5){M.st=2;M.t=0;ZOX.mv(A,'crouch',{new:1});}return true;}
 if(M.st===2){if(M.t>1.0){if(d>r+1.5){M.st=0;ZOX.mvEnd(A,null);return true;}M.st=3;M.t=0;M.a=[A.x,A.z];const x=T.x-sin(A.a)*r*.8-A.x,z=T.z-cos(A.a)*r*.8-A.z,k=min(1,1.1/max(.01,hyp(x,z)));M.b=[A.x+x*k,A.z+z*k];ZOX.mv(A,'pounce',{new:1});}return true;}
 if(M.st===3){const u=ss(.05,.55,M.t);A.x=mix(M.a[0],M.b[0],u);A.z=mix(M.a[1],M.b[1],u);if(M.t>.75){M.st=4;M.t=0;M.n=(M.n||0)+1;if(ZOX.MV.lion.awake&&B.down)ZOX.mv(B,'awake');}return true;}
 M.hp=.5;if(M.t>1.1){if(M.n>2)return false;M.st=1;M.t=0;}return true;};
/* off, just because */
MD.romp=(Z,A,M,dt)=>{const n={elephant:'romp',goat:'pronk',sheep:'pronk',lion:'gallop',redpanda:'gallop'}[A.k];if(!(A.go&&A.go.length)){if(M.t>M.T)return false;const B=mother(Z,A)||A;let p=null;for(let i=0;i<8&&!p;i++){const c=A.map.any();if(hyp(c[0]-A.x,c[1]-A.z)>.9&&hyp(c[0]-B.x,c[1]-B.z)<3)p=c;}if(!p||!Z.go(A,p[0],p[1]))return false;}Z.step(A,dt,(A.o.sp||.6)*(A.k==='elephant'?2.6:n==='pronk'?2.4:3));if(n)ZOX.mv(A,n);return true;};
const kid=(Z,A)=>{const k=A.k,B=mother(Z,A),u=Math.random();if(!B||A.go&&A.go.length&&u>.5)return;if(k==='elephant'&&B.go&&B.go.length&&!B.md&&u<.22&&hyp(B.x-A.x,B.z-A.z)<4){set(Z,A,'tail',{pre:B,T:26});return;}
 if(NU[k]&&u<.012&&idle(B)&&!(B.go&&B.go.length)){const T=rnd(9,17);set(Z,A,'nurse',{m:B,T});set(Z,B,'still',{m:A,T:T+10});return;}
 if(k==='lion'&&u>.96){const C=Z.A.find(q=>q!==A&&q.k==='lion'&&(q.down||q.md&&q.md.k==='hot')&&!q.up);if(C){set(Z,A,'tuft',{o:C});return;}}
 if(u>.025&&u<.045&&k!=='giraffe'&&k!=='flamingo'){const C=(k==='redpanda'||k==='lion')&&Z.A.find(q=>q!==A&&q.k===k&&idle(q)&&!(q.i===0&&k==='lion'));if(C&&Math.random()<.6)chase(Z,A,C);else set(Z,A,'romp',{T:rnd(4,9)});}};
/* ================= thrown ================= */
/* how high it has to go to clear the fence; o.from: out of somebody else's hand (the pen's own space) */
const toss=(Z,A,h,b,o={})=>{const Y=LIV.you,g=PIECES(Z,A,h),a=o.from?o.from.clone():Z.g.worldToLocal(Y.c.clone()).addScaledVector(_c.set(Z.yo.nx,0,Z.yo.nz),-.35),L=line(Z),f=cl((max(abs(a.x),abs(a.z))-L)/max(.2,hyp(b.x-a.x,b.z-a.z)),.06,.6),yc=o.low?0:top(Z)+.35-mix(a.y,b.y,f),H=max(o.h||.35,yc/(4*f*(1-f)));const P={g,a,b,h:min(H,3.4),t:0,T:o.T||.62+.24*Math.sqrt(H),A,...o.f};g.position.copy(a);(Z.air||(Z.air=[])).push(P);say(Z,'zoThrow');return P;};
/* the lion: it follows the piece with its eyes, runs, leaps on it, lies down with it between its paws */
MD.meat=(Z,A,M,dt)=>{const P=M.p,G=M.g,T=M.b;if(!G||!G.parent)return false;if(!M.st){rest(A,dt);face(Z,A,T[0],T[1],dt,2.6);if(M.t>.25)ZOX.mv(A,'crouch',{T:1.0});if(P.dn&&M.t>.5){M.st=1;M.t=0;const a=Math.atan2(A.x-T[0],A.z-T[1]),r=(A.o.mouth||.74)*A.sc,p=A.map.near(T[0]+sin(a)*r,T[1]+cos(a)*r);M.s=p;if(!Z.go(A,p[0],p[1]))A.go=[p];}return true;}
 if(M.st===1){const d=hyp(M.s[0]-A.x,M.s[1]-A.z);if(d>1.75*A.sc&&M.t<6){runs(Z,A,dt,K.lion.run*.8);return true;}ZOX.mvEnd(A,'gallop');M.st=2;M.t=0;M.a=[A.x,A.z];A.go=null;if(d>.45)ZOX.mv(A,'pounce',{new:1});else M.t=.6;return true;}
 if(M.st===2){const u=ss(.06,.60,M.t);A.x=mix(M.a[0],M.s[0],u);A.z=mix(M.a[1],M.s[1],u);A.v=0;face(Z,A,T[0],T[1],dt,3);if(M.t>.72){M.st=3;M.t=0;say(Z,'zoGrowl',.8);}return true;}
 /* eats: gets less, crumbs of red */rest(A,dt);face(Z,A,T[0],T[1],dt,1);M.hp=1;const u=M.t/M.T;G.scale.setScalar(max(.02,1-.95*ss(.12,.98,u)));if(Math.random()<dt*.9&&Z.eye.lengthSq()<260)say(Z,'zoTear');
 /* the others had the same idea */if(!M.sn&&u>.15&&u<.8){const q=Z.A.find(q=>q!==A&&!q.bb&&idle(q)&&hyp(q.x-A.x,q.z-A.z)<2.1);if(q){M.sn=1;ZOX.mv(A,'start',{new:1,T:1.5});say(Z,'zoSnarl');Z.yo&&set(Z,q,'flee');}}
 if(u>=1){G.removeFromParent();A.fed=(A.fed||0)+1;if(A.fed>=K.lion.full){A.fed=0;A.full=Z.at+rnd(60,100);}return false;}return true;};
/* ================= who can be given something, and doing it ================= */
const _p=new V3(),free=(Z,A)=>{if(A.k==='lion')return!Z.dark&&!Z.m&&!A.bb&&!(Z.show&&Z.show.A===A)&&!(A.md&&(A.md.k==='meat'||A.md.k==='fright'))&&!(A.up&&!A.up.on);const W=A.w;return!!W&&!Z.dark&&!Z.m&&!A.fs&&(W.m==='deck'&&W.s!==-2||W.m==='spy'&&W.hi>.8)&&!(Z.show&&Z.show.A===A);};
ZOX.reach=()=>{const Y=LIV.you;if(!Y.on||Y.car||!fp||fp.sit||fp.inRocket||dlg||!Y.hand||!ZOX.pens.size)return null;const t=now();let b=null,bs=-9;for(const Z of ZOX.pens){const y=Z.yo;if(!y||!y.on||!y.hand||t-Z.at>1||t<Z.at-1||Z.dark||Z.m||y.d>2.4)continue;for(const A of Z.A){const Q=K[A.k];if(!Q||!A.B||!A.H||!eats(Z,A.k,y.hand)||A.full>t)continue;if(Q.thr?!free(Z,A)||y.d<-.2:!(A.md&&A.md.k==='beg'&&A.md.at&&!A.md.eat&&A.md.g===y&&y.d<Q.out+.95))continue;Z.g.localToWorld(Z.spot(A,'Head',Q.hd,_p));_p.sub(Y.c);const d=_p.length(),c=_p.dot(fp.f)/max(d,.01);if(c<(Q.thr?.62:-.1)||d>(Q.thr?11:4.5))continue;const s=c-d*.02;if(s>bs){bs=s;b={Z,A,d};}}}return b;};
ZOX.give=q=>{const{Z,A}=q,Q=K[A.k],h=LIV.you.hand;if(!h||!(bagN(h)>0))return false;if(!CREATIVE){if((profile.res[h]||0)>0)profile.res[h]--;else needPay({[h]:1});}
 if(!Q.thr){const a=Z.g.worldToLocal(LIV.palm(new V3()));eat(Z,A,h,a);cue('zoHand');}
 else if(A.k==='lion'){/* it falls well inside, a run away from it */const L=line(Z),Y=Z.yo,m=Z.D.S/2-.22-A.r;let p=null;for(let i=0;i<14&&!p;i++){const x=A.x+rnd(-2.2,2.2),z=A.z+rnd(-2.2,2.2),d=hyp(x-A.x,z-A.z);if(d<1.5||!A.map.f(x,z)||max(abs(x),abs(z))>L-1.15||Z.A.some(c=>c!==A&&hyp(c.x-x,c.z-z)<c.r+.35))continue;p=[x,z];}p=p||A.map.near(A.x*.5,A.z*.5);if(A.up){A.md=null;}const b=new V3(p[0],(Z.D.y||.125)+.07,p[1]),P=toss(Z,A,h,b);const M=set(Z,A,'meat',{p:P,g:P.g,b:p,T:rnd(10,13),off:(Z,A,M)=>{if(M.g)M.g.removeFromParent();}});M.up=A.up?1:0;}
 else ZOX.fish(Z,A,h);
 saveProfile();hotSig='';renderHot();return true;};
/* its name on the crosshair, Feed: as for the other animals (13zy-zoo-live) */
ZOX.nameOf=(Z,A)=>(Z.names&&Z.names[A.i])||(A.bb?K[A.k].yn:K[A.k].nm);
{const mine=()=>{if(!ZOX.pens.size||mousePanel())return null;const q=ZOX.reach();return q&&!(typeof BZV!=='undefined'&&BZV.reach&&BZV.reach())?q:null;},f0=fpInteract;fpInteract=function(how){if(how!=='click'&&!VIT.down){const q=mine();if(q){ZOX.give(q);return;}}return f0.apply(this,arguments);};
 const p0=updateBpTip0;updateBpTip0=function(el){p0(el);const q=mine();if(!q)return;const h=`<b>${esc(ZOX.nameOf(q.Z,q.A))}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${K[q.A.k].thr?'Throw':'Feed'}</span></div>`;if(el.innerHTML!==h)el.innerHTML=h;el.classList.add('on');};}
/* for 13zx-biz-zoo-3alive2, -4use, -7acts */ZOX.w={runs,you,hand,eats,giver,line,top,wet,say,drop,set,face,rest,look,eat,toss,troop,fright,together,MOVE,MD,PIECES};
}
