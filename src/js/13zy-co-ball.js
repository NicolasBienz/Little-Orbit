/* ---------- basketball with friends ---------- (13zy-co-*; the game itself: -3play, -5match)
   Everybody moves his own player in his own game, at once. One of those on a court RUNS it (N.run: who was there first; he goes: the next one, h before 1 before 2): the ball, the computer players, the score. The others show what he sends.
   Messages: 'bb' quick, 20 a second: a row = {k court, s the sender's clock, r runs it, m number of the game, n possession, o who has the ball, h whose shot is in the air, p who the pass is for, b the ball if the sender moves it, w the ball that lay there, A bodies, z sounds}
             'be' sure: what somebody did with the ball {e: sh shot · pa pass · st steal · bk block · tk took it · mv a move · fe ball to me · ask pass me the ball · go start a game · stop}
             'bm' sure, from the one who runs it: the game (who plays, score, clock, what just happened) · 'bx' he has left the court.
   POSSESSION n goes up by one whenever the ball changes hands in the running game. Whoever has the ball, or has just thrown it, moves it himself (N.mine) till a higher n comes; so dribbling, shooting, stealing and catching never wait for the line.
   Bodies are the numbers the replay keeps (pack), shown a little behind (snd.dl), what was done comes up at the same moment. Who only looks on sees ball and computer players too (look). Tests: tools/ball/net.py. */
{const{cl,mx,nrm}=BALP,V=()=>new THREE.Vector3(),_a=V(),_b=V(),hyp=Math.hypot,now=()=>performance.now(),SND=new Map(),HZ=20,NID=/^(h|[1-7]|b[0-5])$/,KEYOK=v=>typeof v==='string'&&/^[\w|,.:;~+\-#@^ ]{1,90}$/.test(v);
const ACTS=['','shot','lay','dunk','fake','steal','block','stumble','pass','cross','back','legs','spin','hesi','stepb','catch','pick','yes','no','swap'],CUES=['ballFloor','ballWood','ballHand','ballCatch','ballRim','ballBoard','ballGlass','ballSteel','ballNet','ballChain','ballStep','ballSqueak','ballLand','ballWhoosh','ballDunk'],FREE=new Set([0,1,4,5,6,7,8,9]);
const order=i=>i==='h'?0:+i,up=()=>CO.role&&(CO.role==='host'?CO.home1():CO.at()&&COV.there()),on=()=>CO.on()&&up();
/* ================= bodies as whole numbers ================= */
const Q_=[1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3,1e3];for(let i=0;i<2;i++)Q_.push(1e3,1e3,1e3,100,100,100,100,100,100,100,100,100);for(let i=0;i<2;i++)Q_.push(1e3,1e3,1e3,100,100,100,100,100,100);const NB=Q_.length,HEAD=10;
let SH=null;const shapes=()=>SH||(SH=[HANDS.open,...BALP.shapes()]);
const body=A=>{const p=BPL.pack(A);if(!p)return null;const a=A.act,s=shapes(),o=[A.nid,a?Math.max(0,ACTS.indexOf(a.k)):0,a?Math.round(a.t*100):0,a?Math.round((a.k==='dunk'?a.tk:a.TR||0)*100):0,Math.round(A.y*1e3),Math.round(nrm(A.yaw)*1e3),(A.has?1:0)+(A.hand?2:0)+(A.prot>.5?4:0)+(A.held?8:0)+(a&&a.rel?16:0)+(A.run?32:0),Math.max(0,s.indexOf(p[1])),Math.max(0,s.indexOf(p[2])),p[3]==null?-1:p[3]|0];for(let i=0;i<NB;i++)o.push(Math.round((p[0][i]||0)*Q_[i])||0);return o;};
const cleanBody=(a,by)=>{if(!Array.isArray(a)||a.length!==HEAD+NB||typeof a[0]!=='string'||!NID.test(a[0])||a[0]!==by&&a[0][0]!=='b')return null;const o=[a[0]],I=(i,l,h)=>o.push(CO.C.int(a[i],l,h));I(1,0,ACTS.length-1);I(2,0,3e3);I(3,0,500);I(4,-500,4e3);I(5,-4e3,4e3);I(6,0,63);I(7,0,15);I(8,0,15);I(9,-1,9);for(let i=0;i<NB;i++)I(HEAD+i,i<2?-4e4:-9e3,i<2?4e4:9e3);return o;};
const open_=a=>{const s=shapes(),f=[];for(let i=0;i<NB;i++)f.push(a[HEAD+i]/Q_[i]);return{a,f:[f,s[a[7]]||s[0],s[a[8]]||s[0],a[9]<0?null:a[9]]};};
/* ================= what comes in ================= */
const BYE=new Map(),sender=(by,k)=>{let s=SND.get(by);if(!s||s.k!==k){if(s)gone(by);s={by,k,off:null,jit:30,dl:110,M:[],A:new Map(),E:[],t:now(),g:null};SND.set(by,s);}return s;};
const gone=by=>{SND.delete(by);};
const push=(L,x)=>{let i=L.length;while(i&&L[i-1].s>x.s)i--;if(i&&L[i-1].s===x.s)return;L.splice(i,0,x);if(L.length>30)L.shift();};
/* the sender's clock as he is shown here */
const clockOf=(s,t)=>{const d=t-s;return d;};
const play=s=>now()-s.off-s.dl;
const recv=(d,by)=>{const s=sender(by,d.k),t=now(),x=clockOf(d.s,t);if(s.off==null||Math.abs(x-s.off)>3e3){s.off=x;s.M=[];s.A.clear();}s.off=Math.min(s.off+.05,x);s.jit=Math.max(s.jit*.995,x-s.off);s.dl+=(cl(62+s.jit,80,260)-s.dl)*.03;s.t=t;
 if(d.q==null){push(s.M,d);if(!s.L||d.s>s.L.s)s.L=d;if(d.z)s.E.push({s:d.s,e:'z',z:d.z});}for(const a of d.A){let L=s.A.get(a[0]);if(!L)s.A.set(a[0],L=[]);push(L,{s:d.s,...open_(a)});}};
const int3=(b,l)=>Array.isArray(b)&&b.length===3?b.map(v=>CO.C.int(v,-l,l)):0,nid=v=>typeof v==='string'&&NID.test(v)?v:0;
CO.kind('bb',{from:'any',pass:1,clean:(d,by)=>{d=CO.C.obj(d);if(!d||!KEYOK(d.k)||!Array.isArray(d.A)||d.A.length>3)return null;const A=d.A.map(a=>cleanBody(a,by));if(A.includes(null))return null;const o={k:d.k,s:CO.C.int(d.s,0,1e12),A};if(d.q!=null){o.q=1;return o;}
  o.r=d.r?1:0;o.m=CO.C.int(d.m,0,1e9);o.n=CO.C.int(d.n,0,1e9);o.o=nid(d.o);o.h=nid(d.h);o.p=nid(d.p);o.c=nid(d.c);o.b=int3(d.b,4e4);o.w=KEYOK(d.w)?d.w:0;if(Array.isArray(d.z)&&d.z.length)o.z=d.z.slice(0,6).filter(Array.isArray).map(z=>[CO.C.int(z[0],0,CUES.length-1),CO.C.int(z[1],-4e3,4e3),CO.C.int(z[2],0,900),CO.C.int(z[3],-4e3,4e3),CO.C.int(z[4],0,200)]);return o;},do:(d,by)=>{const b=BYE.get(by);/* a row that comes after his goodbye */if(b&&b.k===d.k&&now()-b.t<1500)return;if(up())recv(d,by);}});
CO.kind('bx',{from:'any',pass:1,clean:d=>KEYOK(d)?d:null,do:(d,by)=>{const s=SND.get(by);BYE.set(by,{k:d,t:now()});if(s&&s.k===d)gone(by);}});
const EV=new Set(['sh','pa','st','bk','tk','mv','fe','ask','go','stop']);
CO.kind('be',{from:'any',pass:1,clean:d=>{d=CO.C.obj(d);if(!d||!KEYOK(d.k)||!EV.has(d.e))return null;const C=CO.C,o={k:d.k,e:d.e,s:C.int(d.s,0,1e12),n:C.int(d.n,0,1e9)};for(const q of['p','v','w'])o[q]=int3(d[q],6e4);o.to=nid(d.to);o.d=C.num(d.d,0,60);o.t3=d.t3?1:0;o.hi=C.int(d.hi,0,1);o.g=d.g?1:0;o.x=C.txt(d.x,8);o.y=C.txt(d.y,8);o.got=d.got?1:0;const q=C.obj(d.q);if(q)o.q={n:C.int(q.n,1,3),lv:C.int(q.lv,0,2),full:!!q.full,to:C.int(q.to,2,21),fr:q.fr?1:0};if(d.e==='go'&&!o.q)return null;return o;},do:(d,by)=>{const s=SND.get(by);if(!up()||!s||s.k!==d.k)return;if(['tk','fe','ask','go','stop'].includes(d.e))deed(d,by);else s.E.push(d);}});
CO.kind('bm',{from:'any',pass:1,clean:d=>{d=CO.C.obj(d);if(!d||!KEYOK(d.k))return null;const C=CO.C,o={k:d.k,id:C.int(d.id,0,1e9),g:null};const g=C.obj(d.g);if(!g)return o;o.g={n:C.int(g.n,1,3),lv:C.int(g.lv,0,2),full:!!g.full,to:C.int(g.to,2,21),hi:C.int(g.hi,0,1)};if(!Array.isArray(d.ros)||d.ros.length>6||d.ros.length<2)return null;o.ros=[];const names=new Set();for(const r of d.ros){if(!Array.isArray(r)||!nid(r[0])||names.has(r[0]))return null;names.add(r[0]);const bot=r[0][0]==='b';if(bot&&!(typeof r[2]==='string'&&Object.hasOwn(NPL.LOOK,r[2])))return null;o.ros.push([r[0],r[1]?1:0,bot?r[2]:0]);}if(!o.ros.some(r=>!r[1])||!o.ros.some(r=>r[1]))return null;
  o.ph=['set','live','dead','end'].includes(d.ph)?d.ph:'live';o.pts=[0,1].map(i=>C.int(d.pts&&d.pts[i],0,999));o.pos=d.pos?1:0;o.clr=!!d.clr;o.sc=C.num(d.sc,0,24);o.clk=C.num(d.clk,0,400);o.sn=C.int(d.sn,0,1e6);o.sp=o.ros.map((r,i)=>[0,1].map(j=>C.num(d.sp&&d.sp[i]&&d.sp[i][j],-40,40)));o.st=o.ros.map((r,i)=>[0,1,2,3,4].map(j=>C.int(d.st&&d.st[i]&&d.st[i][j],0,999)));o.wn=C.int(d.wn,0,1e6);o.w=Array.isArray(d.w)?[C.int(d.w[0],0,1),C.txt(d.w[1],24),d.w[1]==='in'?C.int(d.w[2],1,3):0,C.txt(d.w[3],8),d.w[4]?1:0]:null;return o;},
 do:(d,by)=>{const s=SND.get(by);if(!up()||!s||s.k!==d.k)return;s.g=d.g?d:null;const H=BPL.on,N=H&&H.net;if(N&&!N.run&&H.key===d.k&&N.R===s)game(H,N,s);}});
/* ================= on a court ================= */
const here=k=>[...SND.values()].filter(s=>s.k===k&&now()-s.t<1e4&&CO.P.has(s.by)),idx=a=>a.sort((x,y)=>order(x.by)-order(y.by)),P3=v=>[Math.round(v.x*1e3),Math.round(v.y*1e3),Math.round(v.z*1e3)];
BPL.netBusy=k=>on()&&here(k).some(s=>s.L&&s.L.r&&s.L.m);
const begin=H=>{const{W,me}=H,B=W.B;me.nid=CO.id;const N=H.net={run:false,n:0,mine:null,R:null,E:[],z:[],t:0,gone:0,wn:0,w:null,mid:0,off:V(),src:'',evt:0,by:null,bt:0};
 const f0=W.free,t0=W.take;W.free=(v,w)=>{const N=H.net;f0(v,w);if(N){if(N.run){if(!N.evt){N.n++;N.by=null;}}else N.mine={n:N.n};B.net=0;}};
 W.take=(A,how)=>{const N=H.net;t0(A,how);if(!N)return;if(N.run){N.n++;N.by=null;}else if(A===me){N.mine={n:N.n,t:now()};B.net=0;if(!N.quiet)N.tk=1;}};
 const P=idx(here(H.key)),r=P.find(s=>s.L&&s.L.r);if(r){N.R=r;N.n=r.L.n;drop(H);}else if(!P.length||order(CO.id)<order(P[0].by))N.run=true;return N;};
/* the ball isn't mine any more */
const drop=H=>{const{W,me}=H,B=W.B,N=H.net;N.mine=null;if(me.has){me.has=null;me.ry=0;if(me.act&&['shot','lay','fake','pass','cross','swap','back','legs','spin','hesi','stepb','catch','pick'].includes(me.act.k)&&!me.act.rel)me.act=null;}if(B.held===me)B.held=null;B.shot=null;B.pass=null;};
const end=H=>{const{W,me}=H,N=H.net;if(!N)return;if(H.match&&H.match.mir)H.match.end();H.net=null;BPL.netOn=false;for(const A of W.A.slice())if(A.fr)out(W,A);W.B.net=0;if(W.B.held&&W.B.held!==me)W.B.held=null;if(!W.B.held)BPL.fetch(W,me);};
const figure=id=>{for(const X of COP.all())if(X.id===id)return X;return null;};
const out=(W,A)=>{const i=W.A.indexOf(A);if(i>=0)W.A.splice(i,1);const X=figure(A.nid);if(X)X.bal=null;if(W.B.held===A){W.B.held=null;const H=BPL.on,N=H&&H.net;if(N&&N.run&&H.W===W){W.B.net=0;W.B.v.set(0,0,0);if(!H.match)BPL.fetch(W,H.me);}}};
/* a body as it was at this moment of its sender's clock */
const at=(L,t)=>{if(!L||!L.length)return null;let i=L.length-1;while(i>0&&L[i].s>t)i--;const a=L[i],b=L[Math.min(i+1,L.length-1)];return[a,b,b.s>a.s?cl((t-a.s)/(b.s-a.s),0,1):0];};
const pose=(A,s,S)=>{const t=play(s),q=at(s.A.get(A.nid),t);if(!q)return false;const[a,b,k]=q,x=a.a,y=b.a;BPL.unpack(A,a.f,b.f,k,A);A.y=mx(x[4],y[4],k)/1e3;A.yaw=x[5]/1e3+nrm((y[5]-x[5])/1e3)*k;const d=(b.s-a.s)/1e3;if(d>0){A.vx=mx(A.vx,(b.f[0][0]-a.f[0][0])/d,.35);A.vz=mx(A.vz,(b.f[0][1]-a.f[0][1])/d,.35);}else if(t>a.s+150){A.vx*=.8;A.vz*=.8;}
 const f=x[6];A.hand=f&2?1:0;A.prot=f&4?1:0;A.held=!!(f&8);A.run=!!(f&32);if(x[1]){const n=ACTS[x[1]];if(!A.act||A.act.k!==n||x[2]/100<A.act.t-.05)A.act={k:n,net:1};A.act.t=x[2]/100+Math.max(0,t-a.s)/1e3*(k<1?1:0);if(n==='dunk')A.act.tk=x[3]/100;else A.act.TR=x[3]/100;A.act.rel=f&16?A.act.rel||A.act.t:0;}else A.act=null;
 for(const i of[0,1])A.hn[i].p.copy(A.P.hands[i].p);return true;};
/* where the ball is, for whom it isn't his: from him who has it or has just thrown it, else from the one who runs the game */
const seen=(R,all,o)=>{const q=R&&at(R.M,play(R));let src=R,m=q,n=q?q[0].n:-1;for(const s of all){if(s===R)continue;const e=at(s.M,play(s));if(e&&e[0].b&&!e[0].r&&e[0].n>=n){n=e[0].n;src=s;m=e;}}if(!m||!m[0].b)return null;const[a,b,k]=m,c=b.b&&b.n===a.n?b.b:a.b,d=(b.s-a.s)/1e3;o.p.set(mx(a.b[0],c[0],k)/1e3,mx(a.b[1],c[1],k)/1e3,mx(a.b[2],c[2],k)/1e3);o.v=d>0?[(c[0]-a.b[0])/1e3/d,(c[1]-a.b[1])/1e3/d,(c[2]-a.b[2])/1e3/d]:null;o.src=src.by;o.m=a;o.r=q?q[0]:a;return o;};
const SEE={p:V(),v:null};
const spin=new THREE.Quaternion();
const say0=BAL.say;let mute=0;BAL.say=function(S,n,p,g=1,ra=1){const H=BPL.on,N=H&&H.net;if(N&&S===H.S&&!mute){const i=CUES.indexOf(n);if(i>=0&&N.z.length<6&&g>.12&&!(N.run&&N.by&&FREE.has(i)&&!H.W.B.held))N.z.push([i,Math.round(p.x*100),Math.round(Math.max(0,p.y)*100),Math.round(p.z*100),Math.round(g*100)]);}return say0(S,n,p,g,ra);};
const hear=(S,z,skip)=>{mute=1;try{for(const[i,x,y,zz,g]of z)if(!(skip&&FREE.has(i)))say0(S,CUES[i],{x:x/100,y:y/100,z:zz/100},g/100);}finally{mute=0;}};
/* ---- before the game's step: who is here, what came in ---- */
const pre=(H,dt)=>{if(!on()){if(H.net)end(H);return;}const{W,S,me}=H,B=W.B,N=H.net||begin(H),P=idx(here(H.key));BPL.netOn=P.length>0;
 /* who runs it */const r=P.find(s=>s.L&&s.L.r);if(N.run&&r&&(order(r.by)<order(CO.id)&&!(H.match&&!r.L.m)||r.L.m&&!H.match)){N.run=false;if(H.match)H.match.end();drop(H);N.n=r.L.n;}
 if(!N.run){if(r){N.gone=0;if(N.R!==r){N.R=r;N.n=Math.max(0,r.L.n-1);if(H.match)H.match.end();}}else if((N.gone+=dt)>(N.R?.3:1)&&(!P.length||order(CO.id)<order(P[0].by))){/* nobody runs it any more: I do */if(H.match){H.match.end();BPL.word('Game over',0);}N.run=true;N.R=null;N.n+=2;B.net=0;B.stuck=0;if(B.held&&B.held!==me)B.held=null;if(!B.held){if(B.p.y<0)B.p.set(me.x,1,me.z);BPL.fetch(W,me);}N.mine=null;}}
 /* the others' bodies */const all=new Set(P.map(s=>s.by));for(const A of W.A.slice())if(A.fr&&!all.has(A.nid)){if(H.match&&!H.match.mir&&H.match.all.includes(A)){H.match.end();BPL.word((A.nm||'Your friend')+' left',0);}out(W,A);}
 for(const s of P){if(!s.A.has(s.by))continue;let A=W.A.find(a=>a.nid===s.by);if(!A){A=W.add(0);A.nid=s.by;A.net=1;A.fr=1;A.keepIn=1;A.nm=CO.P.get(s.by)?.n||'Friend';A.P=BPL.mkQ().P;A.ok=pose(A,s,S);BPL.keysBar();}A.ok=pose(A,s,S)||A.ok;const X=figure(s.by);if(X&&X.bal!==A.draw)X.bal=A.draw=(X,dt)=>A.P.hip&&BALP.draw(A,S,X.T,X.g,dt);}
 if(!N.run&&N.R)for(const A of W.A)if(A.net&&A.nid[0]==='b')pose(A,N.R,S);
 /* what they did, when it's to be seen */for(const s of P){const t=play(s);while(s.E.length&&(s.E[0].s<=t||s.E.length>60)){const e=s.E.shift();if(e.e==='z')hear(S,e.z,N.run?N.by===s.by:N.mine&&!me.has);else deed(e,s.by);}}
 if(N.run){/* a friend dribbles: his game says where the ball is */const h=B.held;B.net=h&&h.net?1:0;if(B.net){const s=SND.get(h.nid),q=s&&at(s.M,play(s));if(q&&q[0].b&&q[0].n===N.n){const[a,b,k]=q,c=b.b||a.b;ballTo(W,S,_a.set(mx(a.b[0],c[0],k)/1e3,mx(a.b[1],c[1],k)/1e3,mx(a.b[2],c[2],k)/1e3),h,dt,N);}else ballTo(W,S,BALP.toS(h,[h.hand?.3:-.3,.5,.2],_a),h,dt,N);}else N.off.multiplyScalar(0);return;}
 if(!N.R||!N.R.L)return;const L=N.R.L;/* the newest word about whose ball it is */
 if(L.n>N.n){N.n=L.n;if(L.o===CO.id){if(!me.has){N.quiet=1;B.stuck=0;if(B.p.y<0)B.p.set(me.x,1,me.z);W.take(me,'catch');N.quiet=0;}N.mine={n:L.n};}else if(N.mine)drop(H);}
 else if(N.mine&&N.mine.t&&now()-N.mine.t>1500&&L.o!==CO.id&&me.has)drop(H);
 if(!N.mine){const o=seen(N.R,P,SEE);B.net=1;if(o){const A=o.r.o?W.A.find(a=>a.nid===o.r.o):null,h=A&&A!==me?A:null;for(const a of W.A)a.has=a===h?B:null;B.held=h;B.stuck=o.p.y<-3?1:0;ballTo(W,S,o.p,h,dt,N,o.src+(o.r.o||''));if(!h&&o.v)B.v.set(...o.v);
   const sh=o.r.h?W.A.find(a=>a.nid===o.r.h):null;if(sh){if(!B.shot||B.shot.A!==sh){B.shot={A:sh,H:W.hoopFor(sh),net:1};B.t=0;B.rim=B.brd=0;}else B.t+=dt;}else B.shot=null;const pt=o.r.p?W.A.find(a=>a.nid===o.r.p):null;B.pass=pt?{to:pt}:null;
   /* is it in my reach? */if(!h&&!B.stuck&&!(me.act&&['shot','lay','dunk','stumble'].includes(me.act.k))&&!(me.noT>W.t)&&!(W.m&&!W.m.canTake(me))&&B.p.y<1.62+me.y&&hyp(B.p.x-me.x,B.p.z-me.z)<(pt===me?.62:.50)&&!(sh&&B.v.y>-.2&&B.t<1.2)){W.take(me,B.p.y<.36?'pick':'catch');}}}};
const ballTo=(W,S,p,h,dt,N,src='')=>{const B=W.B;/* another one's numbers: no jump */if(src!==N.src){N.src=src;if(p.y>-3&&B.p.y>-3)N.off.subVectors(B.p,p).clampLength(0,2.5);else N.off.set(0,0,0);}N.off.multiplyScalar(Math.exp(-dt*11));_b.copy(p).add(N.off);if(p.y<-3)_b.copy(p);const dx=_b.x-B.p.x,dz=_b.z-B.p.z;B.p.copy(_b);const l=hyp(dx,dz);if(h)B.q.premultiply(spin.setFromAxisAngle(_a.set(Math.cos(h.yaw),0,-Math.sin(h.yaw)),(h.held?1:6)*dt));else if(l>1e-4&&l<1)B.q.premultiply(spin.setFromAxisAngle(_a.set(dz/l,0,-dx/l),l/BAL.r));};
/* ---- somebody did something ---- */
const deed=(d,by)=>{const H=BPL.on,N=H&&H.net;if(!N||!N.run||H.key!==d.k)return;const{W,S}=H,B=W.B,A=W.A.find(a=>a.nid===by);if(!A)return;const ok=d.n===N.n,v=q=>new THREE.Vector3(q[0]/1e3,q[1]/1e3,q[2]/1e3),M=H.match;
 if(d.e==='go'){BPL.netPlay(H,{...d.q,by});return;}if(d.e==='stop'){if(M)M.end();return;}if(d.e==='mv'){BPL.juke(W,A,A.hand?1:-1,.55);return;}if(d.e==='ask'){if(M)M.pass(A);return;}
 if(d.e==='fe'){if(!B.held&&!M){BPL.fetch(W,A);}return;}
 if(!ok){return;}
 if(d.e==='tk'){if(B.held||M&&!M.canTake(A)){N.n++;return;}const r=B.shot;if(r)W.on('miss',r.A,r);W.take(A,'catch');if(r)W.on('reb',A,r);return;}
 if(!d.p||!d.v)return;const w=d.w?v(d.w):_b.set(0,0,0).clone();
 if(d.e==='sh'||d.e==='pa'){if(B.held!==A)return;N.evt=1;W.free(v(d.v),w);N.evt=0;N.by=by;B.p.copy(v(d.p));B.by=A;B.stuck=0;if(d.e==='sh'){const h=S.hoops[d.hi]||S.hoops[0];B.pass=null;B.shot={A,d:d.d,three:!!d.t3,H:h,green:!!d.g,e:0,con:0,k:d.x,kind:d.y||undefined};if(d.x==='dunk')h.bv+=6.5;W.on('shot',A,B.shot);}else{const T=W.A.find(a=>a.nid===d.to);B.shot=null;B.pass=T?{to:T,from:A}:null;if(T)W.on('pass',A,T);}return;}
 if(M&&!M.canTake(A))return;const o=B.held||B.shot&&B.shot.A;if(!o||o===A)return;if(B.held===me_(H))drop0(H,o);W.free(v(d.v),w);B.p.copy(v(d.p));B.by=o;B.shot=null;B.pass=null;o.noT=W.t+.45;if(d.got)W.take(A,'catch');W.on(d.e==='st'?'steal':'block',A,o);};
const me_=H=>H.me,drop0=(H,o)=>{if(o.act&&!o.act.rel&&['shot','lay'].includes(o.act.k))o.act.rel=o.act.t;};
/* what I did */
const did=(H,d)=>CO.send('be',{k:H.key,s:Math.round(now()),n:H.net.mine?H.net.mine.n:H.net.n,...d},{at:1});
BPL.net=(H,n,A,x)=>{const N=H.net;if(!N)return;if(N.run){if(H.match&&!H.match.mir)word(H,N,n,A,x);return;}if(A!==H.me)return;const B=H.W.B,S=H.S;if(n==='shot')did(H,{e:'sh',p:P3(B.p),v:P3(B.v),w:P3(B.w),d:+(x.d||0).toFixed(2),t3:x.three?1:0,hi:Math.max(0,S.hoops.indexOf(x.H)),g:x.green?1:0,x:x.k,y:x.kind||''});
 else if(n==='pass')did(H,{e:'pa',p:P3(B.p),v:P3(B.v),to:x.nid});else if(n==='steal'||n==='block'){N.tk=0;did(H,{e:n==='steal'?'st':'bk',p:P3(B.p),v:P3(B.v),w:P3(B.w),got:B.held===A?1:0});}else if(n==='move')did(H,{e:'mv'});};
{const f0=BPL.fetch;BPL.fetch=function(W,A){const H=BPL.on,N=H&&H.W===W&&H.net;if(N){if(!N.run){if(A===H.me&&!W.B.held)did(H,{e:'fe'});return;}if(!W.B.held){N.n++;N.by=null;}}return f0(W,A);};}
BPL.netAsk=()=>{const H=BPL.on;if(H&&H.net&&!H.net.run)did(H,{e:'ask'});};
/* ---- after the step: my row ---- */
const send=(H,dt)=>{const N=H.net;if(!N)return;const{W,me}=H,B=W.B;if(N.tk){N.tk=0;if(!N.run)did(H,{e:'tk'});}N.t-=dt;if(N.run){const M=H.match;if(M||N.had)tell(H,N,dt);}if(N.t>0)return;N.t=Math.max(0,N.t+1/HZ);if(!on())return;
 const a=body(me);if(!a)return;const s=Math.round(now()),d={k:H.key,s,r:N.run?1:0,m:N.run&&H.match?N.mid:0,n:N.run?N.n:N.mine?N.mine.n:N.n,o:B.held?B.held.nid||0:0,A:[a]};if(N.run){if(B.shot&&!B.rim&&!B.brd)d.h=B.shot.A.nid;if(B.pass&&B.pass.to)d.p=B.pass.to.nid;if(N.by)d.c=N.by;if(!(B.held&&B.held.net))d.b=P3(B.p);if(d.b&&d.b[1]<-5e3)d.b[1]=-9e3;}else if(N.mine)d.b=P3(B.p);if(H.own)d.w=H.own;if(N.z.length){d.z=N.z;N.z=[];}CO.send('bb',d,{u:1,at:1});
 if(N.run){const L=W.A.filter(A=>A.brain).map(body).filter(Boolean);for(let i=0;i<L.length;i+=3)CO.send('bb',{k:H.key,s:s+0,q:1,A:L.slice(i,i+3)},{u:1,at:1});}};
/* ================= games ================= */
const word=(H,N,n,A,x)=>{const M=H.match;if(n==='in'&&M.lastIn){N.wn++;N.w=['in',...M.lastIn];M.lastIn=null;}};
BPL.netWord=(M,pos,t)=>{const H=BPL.on,N=H&&H.net;if(N&&N.run&&t){N.wn++;N.w=[pos,t];}};
const tell=(H,N,dt)=>{const M=H.match;N.mt=(N.mt||0)-dt;if(!M){N.had=0;CO.send('bm',{k:H.key,id:0,g:null},{at:1});return;}N.had=1;/* begun before anybody was there */if(!M.q.ros){let b=0;M.q.ros=M.all.map(A=>[A.nid=A===H.me?CO.id:'b'+b++,A.team,A===H.me?0:A.id]);M.q.alone=1;N.mid=Math.floor(Math.random()*1e8)+1;N.w=null;}const s=[M.ph,M.pts,M.pos,M.clr,M.sn,N.wn,N.mid].join();if(s===N.ms&&N.mt>0)return;N.ms=s;N.mt=1;
 CO.send('bm',{k:H.key,id:N.mid,g:{n:M.n,lv:M.lv,full:M.full,to:M.to,hi:H.S.hoops.indexOf(M.h0)},ros:M.q.ros,ph:M.ph,pts:M.pts,pos:M.pos,clr:M.clr,sc:Math.max(0,M.sc),clk:Math.max(0,M.clk),sn:M.sn,sp:M.q.ros.map(r=>{const A=M.all.find(a=>a.nid===r[0]);return A&&A.sp?A.sp.map(v=>+v.toFixed(2)):[0,0];}),st:M.q.ros.map(r=>{const q=M.all.find(a=>a.nid===r[0]);return q?[q.st.p,q.st.r,q.st.a,q.st.s,q.st.b]:[0,0,0,0,0];}),wn:N.wn,w:N.w?N.w[0]==='in'?[N.w[1],'in',N.w[2],N.w[3],N.w[4]]:[N.w[0],N.w[1]]:null},{at:1});};
/* who plays with whom: whoever pressed Play, his friends with or against him, the computer fills up */
BPL.netPlay=(H,q)=>{const N=H.net;if(!N||!on())return false;const P=idx(here(H.key));if(!P.length&&N.run)return false;const g=BPL.pro().g||{};if(q.fr==null)q.fr=g.fr?1:0;if(!N.run){did(H,{e:'go',q:{n:q.n,lv:q.lv,full:q.full,to:q.to,fr:q.fr}});return true;}
 const by=q.by||CO.id,hu=[by,...[CO.id,...P.map(s=>s.by)].filter(i=>i!==by)].filter(i=>i===CO.id||H.W.A.some(a=>a.nid===i)).slice(0,6),n=cl(Math.max(q.n,q.fr?Math.min(3,hu.length):Math.ceil(hu.length/2),q.fr?0:Math.min(3,hu.length-1)),1,3),T=[[],[]];hu.forEach((i,j)=>{const t=j===0?0:q.fr?0:1;T[T[t].length<n?t:1-t].push(i);});
 const ids=NPL.L.map(p=>p.id).filter(i=>NPL.LOOK[i]).sort(()=>Math.random()-.5),ros=[];let b=0;for(const t of[0,1])for(let i=0;i<n;i++)ros.push(T[t][i]?[T[t][i],t,0]:['b'+b,t,ids[b++]]);
 const full=q.full&&H.S.hoops.length>1;N.mid=Math.floor(Math.random()*1e8)+1;N.w=null;N.n++;BPL.menuOff();BPL.match(H,{n,lv:q.lv,full,to:full?cl(q.to,2,6):(q.to===21?21:11),ros});return true;};
/* the game as the one who runs it tells it */
const game=(H,N,s)=>{const d=s.g;let M=H.match;if(!d){if(M&&M.mir)M.end();return;}if(!d.ros.some(r=>r[0]===CO.id)){return;}
 if(!M||M.id!==d.id){if(M)M.end();drop(H);BPL.menuOff();M=BPL.match(H,{...d.g,ros:d.ros,mir:1});M.id=d.id;M.sn=-1;M.wn=d.wn;}
 M.pts=d.pts;M.pos=d.pos;M.clr=d.clr;M.sc=d.sc;M.clk=d.clk;d.ros.forEach((r,i)=>{const A=M.all.find(a=>a.nid===r[0]);if(A){const q=d.st[i];A.st={p:q[0],r:q[1],a:q[2],s:q[3],b:q[4]};A.sp=d.sp[i];}});
 if(d.sn!==M.sn){M.sn=d.sn;if(d.ph==='set'){M.ph='set';M.t=0;H.me.act=null;H.me.cd=0;}}
 if(d.ph!==M.ph){if(d.ph==='live'){M.ph='live';H.me.want.x=H.me.want.z=0;cue('ballCheck');}else if(d.ph==='dead'){M.ph='dead';M.t=0;M.wait=9;}else if(d.ph==='end'&&M.ph!=='end')M.over();}
 if(d.wn!==M.wn){M.wn=d.wn;const w=d.w;if(w&&d.ph!=='end'){if(w[1]==='in')M.inWord(w[0],w[2],w[4],w[3]);else{if(d.ph==='set')cue('ballWhistle');BPL.word(w[1],0);}}}};
/* one row in the panel */
BPL.netRow=H=>{if(!H.net||!here(H.key).length)return'';const g=BPL.pro().g||{},v=g.fr?1:0,n=here(H.key).map(s=>CO.P.get(s.by)?.n||'Friend').join(', ');return`<label>${String(n).replace(/[<>&"]/g,'')}</label><div class="sg">${[[0,'Against you'],[1,'With you']].map(([x,t])=>`<button data-k="fr" data-v="${x}"${x===v?' class="on"':''}>${t}</button>`).join('')}</div>`;};
/* F without a game: to a friend */BPL.netMate=H=>{const{me,W}=H;if(!me.has)return true;let b=null,d=99;for(const A of W.A)if(A.fr){const q=hyp(A.x-me.x,A.z-me.z);if(q<d){d=q;b=A;}}return b?BPL.pass(W,me,b):true;};
BPL.endGame=H=>{const M=H.match;if(!M)return;if(M.mir&&H.net&&!H.net.run){did(H,{e:'stop'});return;}M.end();};
/* ================= who only looks on ================= */
const LK=new Map();const lookOff=k=>{const q=LK.get(k);if(!q)return;LK.delete(k);scene.remove(q.bm);q.bm.userData.m.material.dispose();for(const A of q.A.values())BPL.giveBack(A.bd);const o=q.w&&objs.items.get(q.w);if(o)o.visible=true;};
const look=dt=>{const K=new Set();if(up()&&CO.on())for(const s of SND.values())if(now()-s.t<2500&&CO.P.has(s.by)&&!(BPL.on&&BPL.on.key===s.k)&&Object.hasOwn(state.items,s.k))K.add(s.k);for(const k of LK.keys())if(!K.has(k))lookOff(k);
 for(const k of K){const o=objs.items.get(k),rec=state.items[k];if(!o||!['ballb','ballhoop','balhalf','balfull'].includes(rec.type))continue;let q=LK.get(k);if(!q||q.o!==o){lookOff(k);const S=BAL.space(o,rec);if(rec.type==='ballb')S.hoops=[];const bm=BAL.mesh('classic');scene.add(bm);q={o,S,bm,A:new Map(),W:{B:BAL.ball()},N:{off:V(),src:''},w:0};LK.set(k,q);}
  const all=here(k),R=all.find(s=>s.L&&s.L.r);if(!R)continue;const w=R.L.w;if(w&&w!==q.w&&state.items[w]?.type==='ballb'){q.w=w;}if(q.w){const b=objs.items.get(q.w);if(b)b.visible=false;}
  const e=seen(R,all,SEE);if(e){q.bm.visible=e.p.y>-3;const H=e.r.o;ballTo(q.W,q.S,e.p,null,dt,q.N,e.src+(H||''));BAL.show(q.S,q.W.B,q.bm);}for(const s of all){const t=play(s);while(s.E.length&&s.E[0].s<=t){const x=s.E.shift();if(x.e==='z')hear(q.S,x.z,0);}}
  const ros=R.g?R.g.ros.filter(r=>r[2]):[],ids=new Set(ros.map(r=>r.join()));for(const[i,A]of q.A)if(!ids.has(i)){BPL.giveBack(A.bd);q.A.delete(i);}
  for(const r of ros){const i=r.join();let A=q.A.get(i);if(!A){const b=BPL.body(r[2],r[1]);A=BALP.make();A.nid=r[0];A.bd=b;A.T=b.T;A.g=b.g;A.P=BPL.mkQ().P;scene.add(b.g);q.A.set(i,A);}if(pose(A,R,q.S))BALP.draw(A,q.S,A.T,A.g,dt);}}};
CO.tick.push(dt=>{if(SND.size||LK.size)look(Math.min(dt,.05));});
CO.when('leave',id=>gone(id));CO.when('end',()=>{SND.clear();const H=BPL.on;if(H&&H.net)end(H);for(const k of[...LK.keys()])lookOff(k);});
{const c0=BPL.close;BPL.close=H=>{if(H.net){CO.send('bx',H.key,{at:1});/* the others go on with the ball */H.stay=here(H.key).length>0;for(const A of H.W.A)if(A.fr){const X=figure(A.nid);if(X)X.bal=null;}}if(c0)c0(H);if(H.match)H.match.end();H.net=null;BPL.netOn=false;};}
BPL.netPre=pre;BPL.netPost=send;BPL.netStat=()=>({SND,LK,N:BPL.on&&BPL.on.net,here,play});
}
