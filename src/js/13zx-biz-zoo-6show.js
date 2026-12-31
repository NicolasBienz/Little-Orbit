/* ---------- the zoo's feeding show ---------- (13zx-biz-zoo-6show; what each kind does in it: 13zx-biz-zoo-7acts)
   Twice a day (ZSH.H, o'clock at the lot) one of the enclosures has a show, another one each time, in the order of the books; it comes with the skill as soon as an enclosure stands and somebody feeds. It costs two pieces of food like any meal and pays nothing: who has seen it goes home happier (ZSH.zh on N.zh).
   ZSH.next(V) → {m the enclosure, h the hour, s seconds until then, t that moment}. Saved: bzSave('zoo').sh = {l the last enclosure that had one, t when, off {key: 1} left out}, nothing else. The board at the enclosure, the info board's flag, the rows in the books: 13zx-biz-zoo-7board.
   How it goes (V.zs = S): the keeper is called ZSH.CALL seconds before (a job 'show'+key, done inside K.pre: `lead`), rings his bell; without a keeper who has the food the owner gets a mark (S.st 'ask') and starts it by right click (S.me).
     'call' → the visitors leave what they were about at their next step (the guest is wrapped) and find a place: m.cr = {g the giver's place, L [{s spot, row, u metres along the fence}]}, made by the survey (`crowd`); children take the front row.
     'on'   → S.run, a generator that yields seconds or {f until, T at most}: greeting, ZSH.A[kind](D) from 7acts, the bow, a real meal (BZV.zooServe).
   `watch`: nobody in the crowd does the same at the same time: every event (D.ev: wow clap laugh gasp duck aww) is answered after a moment of his own by a pose of his own (RE); all eyes follow S.eye.
   Whatever breaks it off (closed, label gone, thing gone, keeper fired, night) goes through `stop`: places, animals (S.off) and props are free again.
   Tests: ZSH.off = 1 none at all; ZSH.call(V,{m,h,t,s}) now; films tools/biz/zoo_show.js */
cues({/*cues*/
zsSneeze:'drg-sneeze .55 r1.6 ~.03',
zsBell:'gb-bell .50 r1.30 ~.02 + gb-bell .44 r1.27 @.36 + gb-bell .50 r1.31 @.72 + gb-bell .44 r1.27 @1.08 + gb-bell .50 r1.30 @1.44',   /* the keeper's hand bell */
zsClapS:'celebration-applause-small .34 ~.03',                                                                                          /* a few people clap */
zsClapL:'celebration-applause-big .30 ~.03',                                                                                            /* many */
zsWow:'bol-cheer .13 ~.04 d2.4',
zsGasp:'spr-gasp .15 ~.05 + spr-gasp .11 r1.22 @.09 + spr-gasp .08 r.86 @.16',
zsLaugh:'bol-laugh1|bol-laugh2|bol-laugh3 .15 ~.05 + bol-laugh2|bol-laugh3|bol-laugh1 .10 r1.12 @.35',
/*end*/});
var ZSH={H:[10,15],CALL:27,LATE:1.2,zh:.05,off:0,A:{}};
{
const V3=THREE.Vector3,K=BZV.K.zoo,ME=BZV.ME,cl=BZV.cl,rnd=BZV.rnd,zoo=()=>bzSave('zoo'),pens=V=>(V.sh||[]).filter(m=>!m.off),_a=new V3(),_b=new V3(),_c=new V3();
BZV.IC.bell=BZV.svg('<path d="M12 3h4v6h-4Z" fill="#c98a4a"/><path d="M10 9h8l3 11H7Z" fill="#f6c23a"/><path d="M5 20h18v3H5Z" fill="#f6c23a"/><circle cx="14" cy="25" r="1.600"/>');
Object.assign(BZH.MK,{
 /* a brass hand bell, held at its handle: the mouth downwards */
 zsbell:K=>{const b=cB(0xe8b84a);K.lathe([[.012,.075],[.017,.055],[.012,.028],[.016,.006],[.012,-.002]],12,cW(0x8a4a26),{cap:0});K.lathe([[.001,.010],[.020,.004],[.030,-.012],[.036,-.045],[.047,-.072],[.060,-.088],[.062,-.095],[.055,-.095],[.042,-.074],[.030,-.045],[.001,-.012]],20,b,{cap:0});K.lathe([[.0375,-.045],[.0395,-.050],[.0385,-.055]],20,cB(0xffdc7a),{cap:0});K.tube([[0,-.02,0],[0,-.085,0]],.004,5,cB());K.ball(0,-.094,0,.013,.013,.013,cB(0x9a7a3a),{seg:9});}
});
/* ================= poses ================= */
Object.assign(POSE,{
 /* rings a bell beside his head, a step to each side with it */
 zsbell(T,a,u,N,Y){const k=pS(0,.30,u),w=_S(u*17.4),s=_S(u*4.35);hnd(T,1,pM(.18,.235,k)+.035*w*k,pM(.50,1.03,k)+Y,pM(.03,.135,k)+.05*w*k,[-.10,.45,1],[-.95,.2,.1],.92,.70);body(T,-.012+.012*Math.abs(s),-.03,.05*s,-.10*k,-.03,.04*s,.012*s);headT(T,.12*k,-.06,-.10*k+.05*s);mth(T,PPM.laugh,.9);brow(T,.6*k,-.1);},
 /* from under his hip up into the air: lets go at .42 s */
 zsup(T,a,u,N,Y){const g=pS(0,.24,u)*(1-pS(.28,.44,u)),k=pS(.28,.44,u)*(1-pS(.95,1.5,u)),h=pS(.36,.44,u);hnd(T,1,.150+.03*g-.02*k,pM(.55,1.12,k)-.13*g+Y,.13-.20*g+.20*k,pV([-.1,-.6,1],[0,1,.45],k),pV([-.2,.7,.4],[0,-.4,1],k),pM(.75,.06,h),.25);feet(T,.075,.08+.02*k,.082,-.07-.02*g,.22);T[3]=T[7]=.35*k;T[1]=T[5]=.018*k;body(T,-.03*g+.012*k,.14*g-.10*k,0,-.22*g+.12*k,.02);headT(T,.05,.10*g-.36*k,0);mth(T,k>.4?PPM.o:PPM.smile,1);brow(T,.65*k,0);},
 /* arm up, a finger: now */
 zssig(T,a,u,N,Y){const k=pS(0,.22,u),b=pBump(.05,.40,u);hnd(T,1,pM(.16,.150,k),pM(.60,1.10,k)+Y+.03*b,pM(.12,.10,k),[-.05,1,.12],[-.3,0,1],2.95,.45);feet(T,.075,.05,.08,-.06,.24);body(T,.012*b,-.03,.02,-.12*k,-.02);headT(T,.12*k,-.12*k,-.06*k);mth(T,PPM.grin,1);brow(T,.55*k,0);},
 /* arm out to the side, still: something is to land on it */
 zsperch(T,a,u,N,Y){const k=pS(0,.40,u),w=.006*_S(a*2.3),l=N.zl||0;hnd(T,1,pM(.18,.375,k),pM(.55,.830,k)+Y+w-.035*l,pM(.05,.120,k),pV([-.1,-1,.2],[1,.10,.35],k),pV([-1,0,0],[0,-1,.05],k),.55,.10);feet(T,.085,.03,.085,-.03,.26);body(T,-.012*l,-.015,-.05*k-.04*l,-.10*k,0,-.02*l);headT(T,.42*k,-.02+.05*l,.06*k);mth(T,l>.5?PPM.grin:PPM.smile,1);brow(T,.45*k,0);},
 /* both hands to his cheeks: oh! */
 zsgasp(T,a,u,N,Y){const k=pS(0,.16,u),q=.004*_S(a*27)*k;for(const s of[-1,1])hnd(T,s,pM(.15,.150,k),pM(.60,.930,k)+Y+q*s,pM(.12,.165,k),[-.12,1,-.10],[-1,.05,.10],.10,.55);feet(T,.070,.03,.070,-.02,.16);T[3]=T[7]=.32*k;T[1]=T[5]=.015*k;body(T,.012*k,-.10*k,0,0,-.05*k);headT(T,.03*_S(a*2),-.08*k,.02*_S(a*3));mth(T,PPM.o,1.15);brow(T,1,-.1);T[46]=0;},
 /* hands together by the cheek, head to one side: how sweet */
 zsaww(T,a,u,N,Y){const k=pS(0,.40,u),w=_S(a*2.2);hnd(T,1,pM(.15,.085,k),pM(.58,.800,k)+Y,pM(.12,.185,k),[-.55,.85,.05],[-.75,-.35,-.5],.30,.55);hnd(T,-1,pM(.15,-.035,k),pM(.58,.785,k)+Y,pM(.12,.195,k),[.10,.95,.10],[-1,.1,-.1],.25,.50);body(T,-.008,0,.045*w*k,.03*w,0,-.03*w,.012*w);headT(T,.05*w,-.02,.22*k+.05*w);T[46]=.35*k;T[47]=.8*k;mth(T,PPM.grin,.9);brow(T,.75*k,-.3);},
});
/* ================= the plan of the day ================= */
const hs=()=>dayLen()/24,here=V=>{const F=LF.get(V.lot);return F&&F.c;},part=m=>!!(m.cr&&m.cr.L.length>2),takes=ZSH.takes=m=>part(m)&&!((zoo().sh||{}).off||{})[m.key];
/* who is next: the one after the last that had it */
const order=V=>{const A=pens(V),i=A.findIndex(m=>m.key===(zoo().sh||{}).l);return(i<0?A:[...A.slice(i+1),...A.slice(0,i+1)]).filter(takes);};
const able=(V,m)=>zoo().staff.keeper>0&&!!BZV.zooLot(V,m.E);
const next=ZSH.next=V=>{const c=here(V),L=c?order(V):[];if(!L.length||ZSH.off)return null;const lh=localHour(c),H=hs(),S=zoo().sh||{},now=orbNow();let b=null;for(const h of ZSH.H){let d=(h-lh+24)%24;if(d>24-ZSH.LATE)d-=24;let t=now+d*H;/* that one has been */if(S.t&&Math.abs(t-S.t)<2*H){t+=24*H;d+=24;}if(!b||d<b.d)b={h,d,t,s:d*H};}/* the keeper takes the first he has something for */b.m=L.find(m=>able(V,m))||L[0];return b;};
/* ================= where they stand ================= [out from the thing, along it] */
const ROW=[[.42,[.8,-.8,1.4,-1.4,2,-2,2.6,-2.6,3.2,-3.2]],[1.06,[1.1,-1.1,1.7,-1.7,2.3,-2.3,2.9,-2.9]],[1.75,[.35,-.35,1,-1,1.7,-1.7]]];
/* a point of the thing's own ground: u along the side, v out from it (v < 0 inside); round ones: on a circle */
const at=(c,u,v)=>{let a=u,o=c.hd+v;if(c.round&&v>-c.hd){const t=u/o;a=Math.sin(t)*o;o=Math.cos(t)*o;}return c.side===0?[c.cx+a,c.cz+o]:c.side===1?[c.cx-a,c.cz-o]:c.side===2?[c.cx+o,c.cz-a]:[c.cx-o,c.cz+a];};ZSH.at=at;
const crowd=(m,Q)=>{const own=new Set(m.spots.map(s=>s.xz)),B=Q.taken.filter(t=>!own.has(t));let G=null;
 const put=(p,l,look,r,L)=>{if(!Q.GL[l])return null;const[X,Z]=Q.xzl(Q.F,p,l),e=Q.near(Q.GL[l],X,Z,r,(x,z)=>B.some(t=>t[2]===l&&Math.hypot(t[0]-x,t[1]-z)<.5)||L.some(c=>Math.hypot(c.s.xz[0]-x,c.s.xz[1]-z)<.5)||G&&Math.hypot(G.xz[0]-x,G.xz[1]-z)<.55);return e?Q.spot(e[0],e[1],look,l):null;};
 if(!m.o){/* farm animals behind fences: at the places that are there, a second row behind them */const L=[];G=m.spots[0];m.spots.slice(1).forEach((s,i)=>L.push({s,row:0,u:.8+.3*i}));for(const s of m.spots){const e=put(s.p.clone().addScaledVector(s.f,-.68),0,m.p,.3,L);if(e)L.push({s:e,row:1,u:1+.2*L.length});}return{g:G,L,side:-1};}
 const q=Q.items.find(e=>e.k===m.key);if(!q)return null;const b=footBox(q.r);let best=null;
 for(const side of[0,2,3,1]){const x=(b.x1-b.x0)/2,z=(b.z1-b.z0)/2,c={side,cx:(b.x0+b.x1)/2,cz:(b.z0+b.z1)/2,hw:side<2?x:z,hd:side<2?z:x};c.round=Math.max(x,z)<2;const w=(u,v)=>{const[X,Z]=at(c,u,v);return q.o.localToWorld(new V3(X,0,Z));},L=[];
  G=null;const g=put(w(0,.40),q.l,w(0,-c.hd*.6),.3,L);if(!g)continue;G=g;ROW.forEach(([v,U],row)=>{for(const u of U){if(c.round?Math.abs(u)/(c.hd+v)>1.95:Math.abs(u)>c.hw+.1)continue;const s=put(w(u,v),q.l,w(c.round?0:u*.45,-Math.min(1.2,c.hd*.9)),row?.32:.28,L);if(s)L.push({s,row,u});}});
  /* a gate leaf that stands open keeps them a long way from the fence: rather another side */const pen=(u,v)=>{const p=w(u,v);p.setLength(p.length()+.3);return itemPen(m.key,p)>.01;};c.gate=!c.round&&!(q.o.userData.zoo)&&pen(0,-.05)&&!(pen(c.hw*.8,-.05)&&pen(-c.hw*.8,-.05));
  c.g=g;c.L=L;c.n=L.length+(side?0:4)-(c.gate?14:0)+(/* where there's room on the inside too */ZSH.side&&ZSH.side[m.kind+'|'+(((q.r.lk||{}).s)||'own')]===side?12:0);if(!best||c.n>best.n)best=c;if(!side&&!c.gate&&L.length>11)break;}
 return best;};
const s0=K.survey;K.survey=function*(W,Q){yield*s0(W,Q);for(const m of W.sh||[]){m.cr=null;try{m.cr=crowd(m,Q);}catch(e){console.error('zoo show',e);}yield;}};
/* ================= the crowd ================= */
/* what one does when something happens: by who he is and which event it was */const RE={wow:['cheer0','clap','point','photo','cheer0','clap'],clap:['clap','clap','cheer0','clap','clap','photo'],laugh:['laugh','laugh','point','laugh','clap','photo'],gasp:['zsgasp','point','zsgasp','photo','look','zsgasp'],duck:['duck','duck','laugh','duck'],aww:['zsaww','point','photo','clap','zsaww','laugh'],wave:['cheer0','wave','cheer0','cheer0','wave','cheer0'],ape:['dance','wave','laugh','dance','duck','photo']},
 CRY={wow:'zsWow',clap:n=>n>5?'zsClapL':'zsClapS',laugh:'zsLaugh',gasp:'zsGasp',wave:'zsWow',ape:'zsLaugh'},FULL={photo:'laugh',clap:'cheer0',zsgasp:'look',zsaww:'stand'};
const free=(N,p)=>!BZV.C.L.some(M=>M!==N&&M.on&&!(M.cmd&&M.cmd.go)&&M.p.distanceTo(p)<.42);
/* children in front, the others leave them the best of it */
const seat=(S,N)=>{let b=null,bs=1e9;for(const c of S.P){if(c.who)continue;const u=Math.abs(c.u),s=(N.kid?u+3*c.row:c.row===0?u*.9+(u<1.1?2.5:.4):c.row===1?u+.2:u+1.6)+.1*N.p.distanceTo(c.s.p)+Math.random()*.3;if(s<bs&&free(N,c.s.p)){bs=s;b=c;}}return b;};
const leave=N=>{const c=N.zp;if(!c)return;if(c.who===N){c.who=null;c.on=0;}N.zp=null;N.look3=null;};
function*attend(V,N,S){N.zs=S.id;const c=seat(S,N);if(!c)return;c.who=N;N.zp=c;const it=N.item;yield{go:c.s,run:S.T>-7?1.3:1};
 if(V.zs===S&&!S.done&&!V.bye){c.on=1;yield*watch(V,N,S,c);}
 N.item=it===8?0:it;leave(N);if(S.ok&&c.n>8){N.zh=(N.zh||0)+ZSH.zh;/* it counts as one of the enclosures he came for */if(N.zn)N.mor=(N.mor||0)-1;yield{wait:rnd(.2,1.7),pose:N.item?'laugh':['clap','talk','laugh','wave','clap'][N.i%5]};}}
function*watch(V,N,S,c){const f0=c.s.f,f=f0.clone(),up=c.s.p.clone().normalize(),w=N.i*7+3,it=N.item===8?0:N.item,full=it||BZH.of(N,'r');let seen=S.ev.length,cur=null,nx=null,t=0,id=rnd(.6,3),pose=c.row?'stand':'look',away=0;c.n=0;N.look3=S.eye;const on=()=>!S.done&&V.zs===S&&!V.bye,one=()=>S.one&&S.one.N===N?S.one:null;
 for(;;){yield{f,until:dt=>{const o=one();if(!on()||(o&&o.to?!o.at:away))return true;t+=dt;if(S.st==='on')c.n+=dt;
  /* half with his body, the rest with head and eyes */_a.copy(S.eye).sub(N.p);_a.addScaledVector(up,-_a.dot(up));if(_a.lengthSq()>.04){_a.normalize();const a=Math.atan2(_b.crossVectors(f0,_a).dot(up),f0.dot(_a));f.copy(f0).applyAxisAngle(up,cl(a*.75,-.9,.9));}
  while(seen<S.ev.length){const e=S.ev[seen++],L=RE[e.k];if(!L||e.k==='duck'&&(c.row>0||Math.abs(c.u-(e.u||0))>1.5))continue;const p=L[(w+e.i*3)%L.length],q=e.k==='duck'||e.k==='gasp';nx={k:e.k,p:full&&FULL[p]||p,at:t+rnd(.08,q?.35:.80),T:q?rnd(1.1,2.0):rnd(1.7,3.1)};}
  if(nx&&t>=nx.at){cur=nx;nx=null;cur.e=t+cur.T;if((cur.k==='wow'||cur.k==='aww')&&(w+S.ev.length)%3===0)BZH.bub(N,'heart',1.4);}
  if(cur&&t>cur.e){cur=null;id=t+rnd(.4,1.8);pose=c.row?'stand':'look';}
  if(!cur&&t>id){id=t+rnd(2.4,6.5);const L=c.row?['stand','stand','point','hips','talk']:['look','look','look','point','stand'];pose=L[Math.random()*L.length|0];if(full&&pose==='point')pose='look';if(!full&&S.st==='on'&&Math.random()<.12){cur={k:'idle',p:'photo',at:t,e:t+rnd(1.8,2.8)};}}
  N.pose=o?o.p:cur?cur.p:pose;N.item=N.pose==='photo'?8:it;if(cur&&cur.p==='photo'&&!cur.fl&&t>cur.at+.75){cur.fl=1;BZH.flash(N);}return false;}};
  if(!on())return;/* asked to the fence, back to his place */const o=one();N.item=it;if(o&&o.to){yield HTX.step(N,o.to,f.copy(f0),.8);o.at=1;away=1;}else{yield HTX.step(N,c.s.p,f.copy(f0),.8);away=0;}}
}
{const z0=BZV.zooIn;BZV.zooIn=function*(V,N,p){if(z0)yield*z0.call(this,V,N,p);N.zin=1;};}
/* before he goes anywhere else; one who stands at that very enclosure: at once, and back to his place after it */
const g0=K.guest;K.guest=function*(V,N){const g=g0.call(this,V,N);let v,r;for(;;){r=g.next(v);if(r.done)return r.value;const c=r.value,S=V.zs;if(c&&c.go&&N.pen&&N.sat===c.go&&N.zc!==N.pen){N.zc=N.pen;N.zn=(N.zn||0)+1;}
  if(S&&c&&S.st!=='ask'&&!S.done&&N.zin&&N.zs!==S.id&&!N.zf&&!N.over&&!V.bye&&(S.st==='call'||S.T<14)&&(c.go||N.pen===S.m&&!(S.Z&&S.Z.vgN===N))){const b=c.go?null:{p:N.p.clone(),f:N.f.clone(),at:N.at};yield*attend(V,N,S);if(b&&N.p.distanceTo(b.p)>.2&&!V.bye)yield{go:b};}
  v=yield c;}};
{const l0=K.lost;K.lost=function(V,N){leave(N);l0.call(this,V,N);};}
/* ================= the keeper ================= */
function*lead(V,N,b,S){const own=!BZH.of(N,'a');if(own)BZH.give(N,'a',BZH.mesh('pail'),{arm:'pail'});const ok=()=>V.zs===S&&!S.done&&N.job===b&&!V.bye;if(ok()&&N.p.distanceTo(S.g.p)>.25)yield{go:S.g};if(ok()){S.giver=N;S.here=1;}
 /* S.kp = what he is to do now: {pose, f which way, to a place, zy, look a point his eyes follow} */while(ok()){const q=S.kp||(S.kp={pose:'stand',f:S.g.f});N.pp=null;N.zy=q.zy||null;N.look3=q.look||null;if(q.to){const p=q.to;q.to=null;yield HTX.step(N,p,q.f,q.v||1.1);if(S.kp!==q)continue;}yield{pose:q.pose,f:q.f,until:()=>S.kp!==q||!ok()};}
 b.off=1;N.zy=null;N.look3=null;N.zl=0;BZH.take(N,'r');if(own)BZH.take(N,'a');}
{const p0=K.pre;K.pre=function*(V,N,b){if(p0)yield*p0.call(this,V,N,b);if(b&&b.zs)yield*lead(V,N,b,b.zs);};}
/* ================= one show ================= */
let ID=0;
/* n from ZSH.next; me: he does it himself, he is asked */
const call=ZSH.call=(V,n,me)=>{const m=n.m,S=V.zs={V,m,h:n.h,t:n.t,id:++ID,st:me?'ask':'call',me:me?1:0,T:-n.s,/* when it begins: at its hour; called late, when he and they have had the time to come */go:me?0:Math.max(0,14-n.s),g:m.cr.g,ev:[],off:[],fr:[],one:null,/* one of the crowd for whom something of his own is meant: {N, p his pose, to a place he goes to (at = 1 once he's there)} */eye:m.p.clone(),kp:null,here:0,giver:null,done:0,ok:0};S.Z=m.o&&m.o.userData.zoo||null;S.P=m.cr.L.map(c=>({s:c.s,row:c.row,u:c.u,who:null,on:0,n:0}));m.at=(m.at||0)+8;S.D=new Dir(V,S);S.run=whole(V,S);V.sc=0;/* it doesn't fall asleep while you look the other way (12w8b2) */if(m.o){const U=m.o.userData;U.show=1;S.off.push(()=>{U.show=0;});}return S;};
const stop=ZSH.stop=(V,S,ok=0)=>{if(S.done)return;S.done=1;S.ok=ok;if(V.zs===S)V.zs=null;const m=S.m;m.at=Math.max(0,(m.at||8)-8);for(const s of m.spots)if(s.who===S)s.who=null;for(const f of S.off.splice(0))try{f();}catch(e){console.error('zoo show',e);}V.sc=0;V.zsT=1;BZV.paint&&BZV.paint();};
/* its places are kept free: whoever comes to look now goes to another */
const keepOff=S=>{for(const s of S.m.spots)if(!s.who&&(s.p.distanceTo(S.g.p)<.55||S.P.some(c=>c.s.p.distanceTo(s.p)<.5)))s.who=S;if(S.Z&&!S.Z.vgN){S.Z.vgN=S;S.off.push(()=>{if(S.Z.vgN===S)S.Z.vgN=null;});}};
/* two pieces of what they eat, out of a crate or his bag */
const food=(V,S)=>{const m=S.m;if(S.me){const k=BZV.zooBag(m.E);if(!k)return null;profile.res[k]-=2;try{renderInv();hotSig='';renderHot();}catch(e){}return k;}const w=BZV.zooLot(V,m.E);if(!w)return null;const s=w[0].s[w[1]],k=s.k;btTake(s.b,2);if(!s.b.length)w[0].s[w[1]]=null;FR.v++;return k;};
const guests=V=>BZV.C.L.filter(N=>N.V===V&&N.guest&&!N.over&&N.zin),may=V=>{const c=here(V);return!!(zoo().open&&c&&!V.miss.length&&!V.bye&&!V.job&&!flight&&sunUp(c,orbNow())>.03);};
/* what the shows are made with */
class Dir{constructor(V,S){this.V=V;this.S=S;this.m=S.m;this.Z=S.Z;this.c=S.m.cr;}
 get N(){return this.S.giver;}get key(){return this.S.food;}get me(){return!!this.S.me;}
 /* something happens: they answer it; u where along the fence */ev(k,u=0,mute=0){const S=this.S,n=S.P.filter(c=>c.on).length;S.ev.push({k,u,i:S.ev.length});if(!n||mute)return;let q=CRY[k];if(typeof q==='function')q=q(n);if(q)EAR.cue(q,S.g.p,26,{g:k==='clap'?1:Math.min(1,.55+.09*n)});}
 say(n,g=1,p){EAR.cue(n,p||this.S.m.p,30,{g});}
 /* what all look at: a point, or f(v) that sets it each frame */eye(q){this.S.ey=q;}
 /* the keeper: which way 'in' to the animals, 'out' to the people, or towards a point */keep(pose,f='in',o={}){const S=this.S;if(S.me)return;const g=S.g,p=o.to||g.p;let d=f==='in'?g.f.clone():f==='out'?g.f.clone().negate():f.isVector3?f.clone().sub(p):g.f.clone();const u=p.clone().normalize();d.addScaledVector(u,-d.dot(u)).normalize();S.kp={pose,f:d,...o};}
 /* into his right hand / out of it */give(m,o){if(this.N)BZH.give(this.N,'r',m,o);return m;}take(){if(this.N)BZH.take(this.N,'r');}
 /* where his right hand is, in the world */hand(v=new V3()){if(this.S.me){if(fp)LIV.palm(v);else v.copy(this.S.g.p);return v;}const N=this.N;if(!N)return v.copy(this.S.g.p);BZV.mine(()=>pplHand(N,'r',v));return v;}
 /* a point of the ground there in the world: u along the fence, v out from it, y up */at(u,v,y=0){const o=objs.items.get(this.m.key)||this.m.o;if(!o||this.c.side<0)return BZV.head(this.S.g.p.clone().addScaledVector(this.S.g.f,-v+.4),y);const[x,z]=at(this.c,u,v);return o.localToWorld(new V3(x,y,z));}
 /* people of the first row, those nearest to u first; k 1: a child if there is one */front(u=0,k=0){const L=this.S.P.filter(c=>c.on&&c.who&&c.row===0).sort((a,b)=>Math.abs(a.u-u)-Math.abs(b.u-u));return(k&&L.find(c=>c.who.kid)||L[0]||{}).who||null;}
 /* flies through the air: a, b points or f(v) */fly(m,a,b,o={}){const q={};BZH.fly(m,a,b,{T:.6,h:.7,spin:6,...o,end:x=>{q.dn=1;o.end&&o.end(x);}});q.m=m;this.S.off.push(()=>BZH.away(m));return q;}
 piece(k,s=.2){return ZOX.piece(k,s);}
 /* on until f is true, T seconds at most */until(f,T=6){return{f,T};}
 /* f(dt) beside it every frame, until it's true */each(f){this.S.fr.push(f);}
}
ZSH.Dir=Dir;
/* bell, crowd, greeting, the kind's own, bow, meal */
function*whole(V,S){const D=S.D,m=S.m;yield{f:()=>S.here,T:90};keepOff(S);if(!S.me){yield .3;D.keep('zsbell','out');const b=D.give(BZH.mesh('zsbell'),{y:.0,pit:N=>.75*Math.sin(BZV.t*17.4+.6)});if(b)D.say('zsBell',1,S.g.p);D.eye(v=>D.hand(v));yield 2.3;D.take();D.keep('stand','out');}/* they know that pail */if(ZSH.wait)ZSH.wait(D);
 yield{f:()=>{if(S.T>=S.go)return true;if(!S.me||S.T<-13)return false;const L=S.P.filter(c=>c.who),n=guests(V).filter(N=>!N.zf).length;return n>0&&S.P.filter(c=>c.on).length>=Math.ceil(n*.7);},T:40};keepOff(S);
 S.food=food(V,S);if(!S.food){S.no=1;return;}S.st='on';S.T0=S.T;{const s=zoo();s.sh={...(s.sh||{}),l:m.key,t:S.t};BZV.store();}
 D.keep('greet','out');D.eye(BZV.head(S.g.p,1.2));D.ev('clap');yield 1.9;D.eye(BZV.head(m.p,.7));
 if(S.far=m.p.distanceTo(camera.position)>48||S.Z&&!S.Z.made)yield 24;else{const A=ZSH.A[m.kind]||ZSH.A[m.A?'farm':'any'];if(A)yield*A(D);}
 /* the end of it: he bows, they clap, the rest of the pail is their meal */if(D.fin)D.fin();D.keep('bow','out');D.eye(BZV.head(S.g.p,1.0));D.ev('wow');yield 1.0;D.ev('clap');yield .8;D.keep('toss','in');D.eye(BZV.head(m.p,.5));yield .5;if(BZV.zooServe)BZV.zooServe(V,m);yield 2.4;S.ok=1;}
const step=(S,dt)=>{for(let g=0;g<8;g++){const w=S.w;if(w!=null){if(typeof w==='number'){S.w=w-dt;if(S.w>0)return true;}else{w.T-=dt;if(!w.f(dt)&&w.T>0)return true;}S.w=null;dt=0;}const r=S.run.next();if(r.done)return false;S.w=r.value??.01;}return true;};
const tick=(V,dt)=>{const S=V.zs;
 if(!S){if((V.zsT=(V.zsT??1.5)-dt)>0)return;V.zsT=.5;const n=V.zsN=next(V);if(!n||n.s>ZSH.CALL||!may(V))return;const p=V.near1&&V.near1.distanceTo(n.m.p)<40;if(able(V,n.m)){if(p||guests(V).length)call(V,n);}else if(p)call(V,n,1);return;}
 S.T+=dt;const m=S.m,o=m.o&&(m.o=objs.items.get(m.key)||m.o);if(V.miss.length||V.bye||m.off||m.o&&!state.items[m.key]||S.T>(S.st==='on'?S.T0+64:S.st==='ask'?40:S.go+40)||S.st==='call'&&!S.me&&!S.here&&S.T>S.go+22)return stop(V,S);
 if(S.st==='ask'){if(able(V,m)){S.st='call';S.me=0;S.T=Math.min(S.T,-14);}return;}
 const N=S.giver;if(S.me){const p=BZV.me();S.aw=p&&p.distanceTo(S.g.p)<5?0:(S.aw||0)+dt;if(S.aw>4)return stop(V,S);}else if(S.here&&(!N||N.gone||N.fout||!N.job||N.job.zs!==S))return stop(V,S);
 if(S.ey){if(typeof S.ey==='function')S.ey(_c);else _c.copy(S.ey);/* an animal that isn't drawn at the moment has an empty matrix: once they looked at 'not a number' and had no heads any more */if(Number.isFinite(_c.x+_c.y+_c.z))S.eye.lerp(_c,Math.min(1,dt*7));}
 if(S.fr.length)S.fr=S.fr.filter(f=>!f(dt));
 if(!step(S,dt))stop(V,S,S.ok);};
{const t0=K.late;K.late=function(V,dt){t0.call(this,V,dt);try{tick(V,dt);const S=V.zs;if(S&&!S.me){const j=V.jobs.get('show'+S.id);if(j&&!j.who)j.t0=V.t-400;}}catch(e){console.error('zoo show',e);if(V.zs)stop(V,V.zs);}};
 const x0=K.stop;K.stop=function(V){if(V.zs)stop(V,V.zs);x0&&x0.call(this,V);};
 const j0=K.jobs;K.jobs=function(V){const L=j0.call(this,V),S=V.zs;if(!S||S.done)return L;const m=S.m,R=L.filter(j=>j.id!=='feed'+m.key&&j.id!=='clean'+m.key),M=BZV.head(m.p,2.1);
  if(S.st==='ask'){const b=BZV.zooBag(m.E);R.push({id:'show'+S.id,k:'show',ic:BZV.IC.bell,role:'he',s:S.g,m:M,T:.5,pose:'stand',name:'Feeding show',sub:`<small>${esc(m.n)}</small>`,tx:b?`Begin · 2 ${nameOf(b).toLowerCase()}`:`Needs 2 ${m.E.e}`,calm:1,fin(){if(V.zs!==S||S.st!=='ask')return;if(!BZV.zooBag(m.E)){toast(`${m.n} eat ${m.E.e} · you need 2`);return;}S.st='call';S.here=1;S.T=-14;D_(S);}});}
  else if(!S.me)R.push({id:'show'+S.id,k:'feed',zs:S,role:'keeper',owner:0,s:S.g,m:M,T:.2,pose:'stand',name:'Feeding show',tx:'Feeding show',calm:1,fin(){}});
  return R;};}
/* he rings himself: the bell is heard */const D_=S=>S.D.say('zsBell',1,S.g.p);
}
