/* ---------- playing with friends: the others, as you see them (13zy-co-4people) ---------- the plan and how the parts fit: tools/friends/PLAN.md
   Every player sends a row 12 times a second: where he stands and what his own figure is doing (the very things toonAnim draws him from, `st`, 11's selfPose and all who add to it); the others put a figure of theirs through the same animation.
   So nobody's bones travel, only a few numbers: feet, springs, breath and cloth are worked out by whoever looks. The look (skin, clothes, tools' styles, ...) goes by itself, when it changes.
   SENDING  · toonAnim is watched for his own figure: what it was called with last is what goes out (facts), points in the world turned into his own space. In first person nobody draws him: blind() makes the same pose for sending, on his spot.
            · COP.mine() → [stamp ms, x, y, z (direction·1e5), height mm, quaternion·1e4 (4), {pose}, lift mm, size ‰], or [stamp] = not to be seen (in the rocket, flying, on another planet). A row like the last one goes 3 times a second.
   READING  · everything from outside goes through the SCHEMA (ROW): each kind of value has w (write), c (clean a written one: only whole numbers in range, only words that exist), r (read), m (between two). What isn't in it isn't there.
            · COP.clean(d) → the row, cleaned and still packed (the host hands that on), or null. COP.take(id, d) puts it into his buffer.
   DRAWING  · play(): a little behind (X.dl ms, 85 to 320: as late as the line makes it necessary) his rows are gone through evenly by the sender's own clock: place = a curve through them, jumps by their physics, turns, limbs, times of a swing in between.
              No row: he goes on for a moment, stands still after 1 s and is gone after 10. pose(): the figure. Far off fewer pictures a second, behind the camera none; names and bubbles are plain elements (#coNames, css/z-friends-people.css).
   LOOK     COP.myLook() what goes out, COP.cleanLook(l) lets through what exists, COP.look(id, l) puts it on.
   THE REST COP.drop(id) · COP.at(id) → {p direction, y height, f facing, h of his head, sit, air, swim, v m/s} as drawn, or null · COP.say(id, text) · COP.rocket(id, {p,f,v,l}) his rocket where he landed · COP.on(false) all gone.
            COP.now is the clock (tests put their own in). With CO (13zy-co-1core) it all registers itself, at the end. Nobody there: one `if` a frame.
   Tests: tools/friends/mirror.js (he and his echo side by side, pose by pose). What others don't see: notes/friends.md. */
var COP={HZ:12,FAR:42,MAX:7,now:()=>performance.now()};
{
const V3=THREE.Vector3,Q4=THREE.Quaternion,fin=Number.isFinite,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,arr=Array.isArray,own=Object.hasOwn,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);},obj1=v=>v&&typeof v==='object'&&!arr(v)?v:null;
/* ================= kinds of values ================= w write (0 = nothing, left out) · c clean a written one · r read · m between two (k 0..1; what can't be in between stays the first until the second's time has come) */
const cut=a=>{let n=a.length;while(n&&!a[n-1])n--;a.length=n;return a;};
const num=(lo,hi,q=1000)=>{const A=Math.round(lo*q),B=Math.round(hi*q);return{w:v=>fin(v)?cl(Math.round(v*q),A,B)||0:0,c:x=>fin(x)?cl(Math.round(x),A,B)||0:0,r:x=>x/q,m:mix};},
 int=(lo,hi)=>({...num(lo,hi,1),m:a=>a}),
 ang={...num(-7,7,500),m:(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k},
 /* a number that may also be missing */nul=(lo,hi,q=500)=>{const B=Math.round((hi-lo)*q)+1;return{w:v=>fin(v)?cl(Math.round((v-lo)*q)+1,1,B):0,c:x=>fin(x)&&x>=1?cl(Math.round(x),1,B):0,r:x=>x?(x-1)/q+lo:null,m:(a,b,k)=>a==null||b==null?a:a+(b-a)*k};},
 nin=(lo,hi)=>({...nul(lo,hi,1),m:a=>a}),
 str=(ok,max=40)=>({w:v=>typeof v==='string'&&v&&v.length<=max&&ok(v)?v:0,c:x=>typeof x==='string'&&x&&x.length<=max&&ok(x)?x:0,r:x=>x||null,m:a=>a}),
 tri=(r,q=500)=>{const n=num(-r,r,q);return{w:v=>arr(v)?[n.w(v[0]),n.w(v[1]),n.w(v[2])]:0,c:x=>arr(x)?[n.c(x[0]),n.c(x[1]),n.c(x[2])]:0,r:x=>x?[x[0]/q,x[1]/q,x[2]/q]:null,m:(a,b,k)=>a&&b?[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]:a};},
 vec=(r,q=1000)=>{const t=tri(r,q);return{w:v=>v&&v.isVector3?t.w([v.x,v.y,v.z]):0,c:t.c,r:x=>x?new V3(x[0]/q,x[1]/q,x[2]/q):null,m:(a,b,k)=>a&&b?new V3().lerpVectors(a,b,k):a};},
 list=(n,t)=>({w:v=>{if(!arr(v))return 0;const o=[];for(let i=0;i<n;i++)o.push(t.w(v[i]));return cut(o);},c:x=>{if(!arr(x))return 0;const o=[];for(let i=0;i<n;i++)o.push(t.c(x[i]));return cut(o);},r:x=>{if(!x)return null;const o=[];for(let i=0;i<n;i++)o.push(t.r(x[i]||0));return o;},m:(a,b,k)=>a&&b?a.map((v,i)=>t.m(v,b[i],k)):a}),
 /* a thing with fields: a list in the schema's order, the empty end cut off ([] = there, with nothing special) */
 obj=S=>{const K=Object.keys(S),n=K.length,F=K.map(k=>S[k]);return{w:v=>{if(!v||typeof v!=='object')return 0;const o=[];for(let i=0;i<n;i++)o.push(F[i].w(v[K[i]]));return cut(o);},c:x=>{if(!arr(x))return 0;const o=[];for(let i=0;i<n;i++)o.push(F[i].c(x[i]));return cut(o);},
   r:x=>{if(!x)return null;const o={};for(let i=0;i<n;i++)o[K[i]]=F[i].r(x[i]||0);return o;},m:(a,b,k)=>{if(!a||!b)return a;const o={};for(let i=0;i<n;i++)o[K[i]]=F[i].m(a[K[i]],b[K[i]],k);return o;}};},
 /* things that have a time of their own (a swing, a meal): t seconds since it began. It runs on evenly; one that began between two rows is there from its beginning, one that is over ends when it should */
 TM={a:0,b:0,t:0},timed=(S,same,dur)=>{const O=obj(S);return{...O,m:(a,b,k)=>{if(a&&b&&same(a,b)&&b.t>=a.t-.02)return O.m(a,b,k);if(b){const t=b.t-(TM.b-TM.t);if(t>=0)return{...b,t};}if(a){const t=a.t+(TM.t-TM.a);if(t<dur(a))return{...a,t};}return null;},go:(a,d)=>a&&a.t+d<dur(a)?{...a,t:a.t+d}:null};},
 tnum=(hi,rate=1)=>({...nul(0,hi,200),m:(a,b,k)=>{if(a!=null&&b!=null&&b>=a-.02)return mix(a,b,k);if(b!=null){const t=b-(TM.b-TM.t)*rate;if(t>=0)return t;}if(a!=null){const t=a+(TM.t-TM.a)*rate;if(t<hi)return t;}return null;},go:(a,d)=>a!=null&&a+d*rate<hi?a+d*rate:null});
/* ================= words that exist ================= */
let HK=null,hkN=0;const heldOk=k=>{if(!HK||hkN!==INV.length){HK=new Set(INV.map(q=>q[0]));hkN=INV.length;}if(HK.has(k)||own(WPN.W,k)||own(GUN.L,k)||own(PLATES,k))return true;if(k.startsWith('wf_'))return/^wf_[rgbp]_\d{1,6}_[0-9a-z]{1,10}(_d)?$/.test(k);const m=/^sd_([a-z]+)_([0-8]{8})$/.exec(k);return!!m&&own(SEED_T,m[1]);},
 KEY=k=>/^[a-zA-Z0-9_,|.-]{1,40}$/.test(k),TOOLS=new Set(['axe','pickaxe','hammer','hoe','spear','drill']),strokeOk=k=>TOOLS.has(k)||/^[a-z]{2,8}$|^c\d$/.test(k),
 /* a stroke of that weapon (13zx-weapons-0) */stroke=(W,k)=>{if(k!=='charge'&&!own(W,k)&&!/^c\d$/.test(k)||k==='charge'&&!obj1(W.heavy)||/^c\d$/.test(k)&&!arr(W.combo))return null;const a=WPN.atk(W,k);return a&&arr(a.tp)&&a.d>0?a:null;},of=(...L)=>{const S=new Set(L);return k=>S.has(k);};
/* ================= the schema ================= */
const nn=nul(-9,9),HAND=obj({w:num(0,1,100),p:vec(6),m:vec(6),pole:vec(3,100),palm:vec(3,100),dir:vec(3,100)}),FOOT=obj({p:tri(3,1000),th:num(-4,4,500),tw:nn,kx:nn}),
 DV=obj({hands:list(2,HAND),ub:tri(4),kick:nn,flut:nn,spread:nn,yaw:nn,pit:nn,ab:nn,tw:nn,pi:nn,pid:nn,el:nn,sy:nul(.1,4),an:nn,mouth:nin(0,9)}),
 MV=obj({k:num(0,1,500),drop:num(-3,3),x:num(-3,3),z:num(-3,3),ax:vec(1,500),an:num(-7,7,500),sy:nul(.2,4),feet:list(2,FOOT),ub:tri(4),pi:nn,pid:nn,ab:nn,el:nn,ti:nn,tw:nn,pit:nn,yaw:nn,lid:nn,fk:nn,eye:obj({t:num(0,99,100),x:num(0,2,500),w:num(0,3,500),wob:num(-3,3,500),j:num(0,2,500),tg:num(0,2,500),h:num(0,2,500),hb:num(0,2,500)})}),
 /* a pose that has a name (13zy-moves, 13zx-party-4-net): d dash, s slide, c crouch, e the emote, p a dance, k clapping, and the few numbers it's made from; the last one is the rate at which the time in it goes on */
 NQ={d:[[num(0,1),num(0,1),num(-1,1,100),num(-1,1,100)]],s:[[num(0,1),ang,num(0,60,200),num(0,30,50)]],c:[[num(0,1)]],e:[[num(0,9,200)],1],p:[[num(0,48,500)],2],k:[[num(0,1e4,100)],1]},
 MQ={w:v=>{if(!arr(v)||!own(NQ,v[0]))return 0;return[v[0],...NQ[v[0]][0].map((t,i)=>t.w(v[i+1]))];},c:x=>{if(!arr(x)||typeof x[0]!=='string'||!own(NQ,x[0]))return 0;return[x[0],...NQ[x[0]][0].map((t,i)=>t.c(x[i+1]))];},r:x=>x?[x[0],...NQ[x[0]][0].map((t,i)=>t.r(x[i+1]||0))]:null,
  m:(a,b,k)=>{if(!a||!b||a[0]!==b[0])return a;const N=NQ[a[0]];/* round again */if(N[1]&&b[1]<a[1]-.05)return MQ.go(a,TM.t-TM.a);return[a[0],...N[0].map((t,i)=>t.m(a[i+1],b[i+1],k))];},go:(a,d)=>a&&NQ[a[0]][1]?[a[0],a[1]+d*NQ[a[0]][1]]:a&&a[0]==='d'?null:a},
 /* his fingers: one of the ready hands (13zx-guns-0kit), or all twenty numbers */
 FING={w:v=>{if(!v||v.length!==20)return 0;for(const n in HANDS)if(HANDS[n]===v)return n;const o=[];for(let i=0;i<20;i++)o.push(Math.round(i<16?cl(v[i],-180,180):cl(v[i],-1,1)*1e3)||0);return o;},c:x=>typeof x==='string'?own(HANDS,x)&&HANDS[x].length===20?x:0:arr(x)&&x.length===20?x.map((v,i)=>fin(v)?cl(Math.round(v),i<16?-180:-1e3,i<16?180:1e3):0):0,
  r:x=>{const o=new Float32Array(20),h=typeof x==='string'?HANDS[x]:arr(x)?x:HANDS.open;for(let i=0;i<20;i++)o[i]=arr(x)&&i>15?h[i]/1e3:h[i];return o;},m:(a,b,k)=>{const o=new Float32Array(20);for(let i=0;i<20;i++)o[i]=mix(a[i],b[i],k);return o;}},
 /* sitting at a wheel, at a piano, on a picnic rug (13zy-car-cabin's P) */
 CAR_=obj({hip:tri(5,1000),yaw:ang,lean:ang,roll:ang,sy:nul(.2,3),ub:tri(3),head:tri(3),press:num(-1,1),free:num(0,1,50),open:num(0,1,50),mouth:nin(0,9),roof:nul(0,5),show:int(0,1),feet:list(2,obj({b:vec(5),n:vec(1,200),t:vec(1,200),out:nn,bend:nn,ku:nn,kz:nn})),hands:list(2,obj({w:num(0,1,100),p:vec(5),u:vec(1,200),f:vec(1,200),pole:vec(3,100),v:FING})),
  key:str(KEY),dL:num(0,1,50),dR:num(0,1,50),st:num(-3,3,200),gear:str(k=>/^[a-z0-9]$/.test(k),1)}),
 SW=timed({k:str(strokeOk),t:num(0,120,500),fc:ang,st:int(0,1),du:nul(0,120,100),ch:num(0,1,100),el:num(-2,2,200)},(a,b)=>a.k===b.k,a=>a.k==='drill'?a.du??1e9:TOOLS.has(a.k)?CH.dur:a.k==='charge'?9:1.6),
 US=timed({k:str(heldOk),t:num(0,120,200),du:nul(0,120,100)},(a,b)=>a.k===b.k,a=>a.du??20),
 SEAT=obj({o:int(0,1),rock:num(-1,2),rz:num(-2,2),arm:tri(2),sh:nul(-1,3),fl:num(-2,2),fr:nul(-1,2),ft:num(-1,2),tb:int(0,1),go:int(0,1),ty:num(-1,3),td:num(-1,3)}),
 F_={board:1,sit:2,lie:4,bath:8,air:16,swim:32,under:64,inv:128,band:256,zz:512,fly:1024,paper:2048,gone:4096,rest:8192},
 S_={f:int(0,16383),v:num(-60,60,50),s:nul(0,1,50),r:nul(0,1,50),y:num(-3.3,3.3,200),p:num(-1.7,1.7,200),l:num(-2,2,200),k:nul(0,1,100),z:num(0,1,100),w:int(-1,1),u:tnum(1,2),t:tnum(30),e:tnum(30),h:str(heldOk),S:SW,U:US,
  G:obj({k:num(0,1,100),kick:num(0,1,100),th:num(-3,3,100),len:num(0,3,100),pitch:num(-1.7,1.7,200)}),F:obj({k:str(of('reload','empty','rs','ro','re','look','dry')),q:int(0,1e7),n:nin(0,999),a:int(0,1),s:int(0,1e7),d:tri(1,200)}),j:obj({k:num(0,1,50),on:int(0,1),lx:num(-1.5,1.5,50),lz:num(-1.5,1.5,50)}),
  o:obj({puff:num(0,3,50),blue:num(0,1,50),mouth:nin(0,9),choke:num(0,2,50)}),P:num(0,1,50),T:obj({k:num(0,1,100),kick:num(0,1,100),pitch:num(-1.7,1.7,200),sway:num(-3,3,100),fl:num(0,2,100),shk:num(-2,2,100),prs:num(0,1,50),go:num(0,2,100),t:nul(0,600,50),di:nul(0,60,50),left:int(0,1),see:int(0,1)}),D:obj({un:int(0,1),vest:num(0,1,50)}),
  q:MQ,m:MV,d:DV,J:obj({k:num(0,1,200),m:str(of('up','land','fail')),t:num(0,20,200),v:num(-60,60,50),l:num(0,9,100)}),i:SEAT,W:obj({sg:int(-1,1),v:num(0,30,50),cl:num(0,1,100),tu:num(-4,4,200),d:num(-1,3,500),n:vec(1,500)}),c:CAR_,
  C:int(0,3),g:num(0,1,50),A:obj({id:str(k=>own(LIA.A,k),12),t:num(0,20,100),d:num(0,20,50),k:num(0,1,50)}),H:obj({p:vec(6,500),t:num(0,60,200),T:num(0,60,200),w:int(0,1)}),b:str(KEY),x:obj({p:vec(6,500),q:list(4,num(-1,1)),k:str(KEY)})},
 SK=Object.keys(S_),
 ROW={w:v=>{const o={};for(const k of SK){const x=S_[k].w(v[k]);if(x)o[k]=x;}return o;},c:x=>{const o={};if(obj1(x))for(const k of SK)if(own(x,k)){const y=S_[k].c(x[k]);if(y)o[k]=y;}return o;},r:x=>{const o={};for(const k of SK)o[k]=S_[k].r(x[k]||0);return o;},
  m:(a,b,k)=>{const o={};for(const n of SK)o[n]=S_[n].m(a[n],b[n],k);return o;},go:(a,d)=>{const o={...a};for(const n of SK)if(S_[n].go)o[n]=S_[n].go(a[n],d);return o;}};
COP.ROW=ROW;COP.F=F_;
/* a whole row, cleaned and still packed; null = not one */
const clean=COP.clean=d=>{if(!arr(d)||!d.length||d.length>12||!fin(d[0])||d[0]<0||d[0]>1e12)return null;const s=Math.round(d[0]);if(d.length===1)return[s];for(let i=1;i<9;i++)if(!fin(d[i])||Math.abs(d[i])>4e5)return null;
  const x=d.slice(1,9).map(v=>Math.round(v)||0),n=Math.hypot(x[0],x[1],x[2]),q=Math.hypot(x[4],x[5],x[6],x[7]);if(n<9e4||n>1.1e5||q<5e3||q>2e4)return null;x[3]=cl(x[3],-6e4,3e5);const o=[s,...x,ROW.c(d[9])],l=fin(d[10])?cl(Math.round(d[10]),0,4e3):0,z=fin(d[11])?cl(Math.round(d[11]),100,4e3):0;if(z&&z!==1000)o.push(l,z);else if(l)o.push(l);/* nobody does everything at once */return(o[9].c||o[9].d||o[9].m)&&JSON.stringify(o).length>900?null:o;};
/* ================= sending: what he's doing ================= */
let ON=0,cap=null,fr=0;const _i=new Q4(),_v=new V3(),_w=new V3();
/* one of the world's points in the space of the group he stands in, as it is right now */
const loc=v=>new V3().copy(v).sub(avatar.position).applyQuaternion(_i.copy(avatar.quaternion).invert()).divideScalar(avatar.scale.x||1),dirL=v=>new V3().copy(v).applyQuaternion(_i.copy(avatar.quaternion).invert());
const strike=h=>{if(!h)return null;for(const[k,C]of[['axe',AXE.chop],['pickaxe',PICK.mine],[SWT.C&&SWT.C.kind,SWT.C]])if(C&&k===h)return{k,t:C.t,fc:C.face||0,st:C.stuck?1:0};if(h==='drill'){const d=drillSwing();return d?{k:'drill',t:d.t,du:d.dur,fc:d.face}:null;}const A=WPN.A;return A&&A.id===h?{k:A.atk,t:A.t,fc:A.face,ch:A.ch,el:A.el}:null;};
/* what's in his hands: a plate he serves and a guest's cases come before his own things (13n5f3, 13n5fb3b) */
const inHand=()=>{if(!fp.inRocket&&!fp.hs){const C=RSL.carry||RSL.show;if(C)return PLATES[C.id]?C.id:'f_salad';if(HSV.me&&!fp.sit)return HSV.me.lid?'f_rstray':'f_rsbags';}return lhLocal();};
const wCar=P=>{const O=CAR.on&&fp&&(P===CARF.P||CARF.D&&P===CARF.D.P)?CAR.on:null,side=O&&O.ph!=='drive'&&typeof carSide==='function'?carSide()*(P.open||0):0;return{...P,head:P.head?[P.head[0],P.head[1],0]:null,show:P.show?1:0,...(O?{key:O.key,dL:Math.max(0,side),dR:Math.max(0,-side),st:CAR.st,gear:String(CAR.gear)}:{})};};
/* st = what toonAnim got, tp = he was drawn */
const facts=(st,tp)=>{const F={},S=fp.sit,hs=fp.hs,zen=(st.zen||0)>.02,plain=!st.dv&&!st.car&&!zen;let f=0;const bit=(c,n)=>{if(c)f|=F_[n];};for(const n of['board','sit','lie','bath','air','swim','under'])bit(st[n],n);
  const bag=plain&&(IBG.me&&IBG.me.ph||!tp&&!$('inv').hidden&&!hs);bit(bag,'inv');bit((profile.bandT||0)>0,'band');bit(S&&S.bed&&(!hs||hs.zz),'zz');bit(needs().wash<NEED_LOW,'fly');bit(HSP&&HSP.g.parent&&HSP.g.visible&&S&&S.wc,'paper');bit(TOON.av&&TOON.av.U.uGone.value>.5,'gone');F.f=f;
  if(st.air)F.v=st.vy;F.y=st.headYaw;F.p=st.headPitch;F.l=st.lean;F.k=st.sitK;F.z=st.zen;F.w=st.wall;F.u=st.flip;F.t=st.trip;F.e=st.eat;F.g=BRY.gr||0;F.C=+CLO.home();
  if(st.car){F.c=wCar(st.car);return F;}
  if(st.dv){F.d={...st.dv,hands:st.dv.hands?st.dv.hands.map(H=>H&&H.w?{...H,p:H.m?null:H.p&&loc(H.p)}:null):null};if(f&F_.fly)F.f&=~F_.fly;return F;}
  if(zen)return F;
  const h=F.h=st.held!==undefined?st.held:inHand(),sw=st.swing!==undefined?st.swing&&{k:st.swing.kind||st.swing.atk,t:st.swing.t,fc:st.swing.face,du:st.swing.dur}:strike(h),u=st.use!==undefined?st.use:VIT.use;
  if(u)F.U={k:u.k,t:u.t,du:u.dur};if(sw&&!u)F.S=sw;
  if(st.gun===undefined&&WGUN.out>.02){const s=wgShot(WGUN.s),k=WGUN.out;F.G={k:k*k*(3-2*k),kick:s.up/.64,th:s.th,len:s.len,pitch:fp.pitch||0};}
  if(h&&own(GUN.L,h)){const g=GUN.sent();if(g)F.F={...g,a:g.a?1:0};}if(JET.fly)F.j={k:JET.k,on:1,lx:JET.lx,lz:JET.lz};if(h&&OG_TP[h]||h==='luxwand'){const t=ogUse(h);if(t)F.T={...t,left:t.left?1:0,see:t.see?1:0};}
  const o=OX.face;if(o&&(o.puff||o.blue||o.choke||o.mouth))F.o=o;const X=PHU.X;if(X)F.P=X.k==='hold'?1:X.k==='back'?cl(1-X.t/1.28,.02,.98):cl(X.t/1.42,.02,.98);if(OG.un||OG.vt>0)F.D={un:OG.un?1:0,vest:OG.vt>0?Math.min(1,OG.vt*3.2):0};
  const m=st.mv;if(m&&!bag){if(m.q)F.q=m.q;else F.m=m;}if(st.sj&&(st.sj.k>0||st.sj.m))F.J=st.sj;
  const q=st.sit&&S&&S.key&&!S.bed&&!S.bath&&!S.wc?S.st:null;if(q){const t=q.tab;F.i={o:q.legs===0?1:0,rock:q.rock,rz:q.rz,arm:q.arm,sh:q.sh,fl:q.fl,fr:q.fr,ft:q.ft,tb:t?1:0,go:t&&t.go?1:0,ty:t&&t.y,td:t&&t.d};}
  const w=st.wr;if(w&&w.F)F.W={sg:w.sg,v:w.v,cl:w.cl,tu:w.turn,d:w.F.near?w.F.near.d:0,n:dirL(w.F.n||w.n)};if(tp&&LIA.S.id&&LIA.P&&LIA.kk>.01)F.A={id:LIA.S.id,t:LIA.S.t,d:LIA.S.dur,k:LIA.kk};if(USH.T)F.H={p:loc(USH.p),t:USH.t,T:USH.T,w:USH.warm?1:0};if(fp.board&&BOARD.ride)F.b=BOARD.ride.key;return F;};
/* the guitar hangs on him, not on its stand (13zx-music-2-play) */
const strap=F=>{const H=typeof MPL!=='undefined'&&MPL.on;if(!H||H.i!=='gtr'||!H.act||!H.act.P.GTR||!F.c)return;const G=H.act.P.GTR;G.updateWorldMatrix(true,false);const p=new V3(),q=new Q4(),s=new V3();G.matrixWorld.decompose(p,q,s);q.premultiply(_i.copy(avatar.quaternion).invert());F.x={p:loc(p),q:[q.x,q.y,q.z,q.w],k:H.key};};
const keepSt=(st,tp)=>{let F;try{F=facts(st,tp);}catch(e){if(!COP.er){COP.er=1;console.error('friends: my pose',e);}F={f:0};}cap={F,n:fr,t:COP.now(),sp:st.speed||0,run:st.run||0};};
{const t0=toonAnim;toonAnim=function(T,dt,st){if(ON&&T===TOON.av&&T&&fp&&st&&('air'in st||st.dv||st.car||st.mv))keepSt(st,1);return t0(T,dt,st);};}
/* in first person: the same pose without drawing it. His group is moved for a moment, and put back */
const MV_={p:new V3(),t:0,v:0};
const blind=()=>{const T=TOON.av,p=avatar.position.clone(),q=avatar.quaternion.clone(),z=avatar.scale.x;try{const rt=selfPlace(avatar),st=selfPose(MV_.v,rt);if(!st.dv&&!st.sit&&!(st.zen>0)&&!st.headPitch)st.headPitch=(fp.pitch||0)*.55;keepSt(st,0);cap.p=avatar.position.clone();cap.q=avatar.quaternion.clone();cap.l=zenLift();}finally{avatar.position.copy(p);avatar.quaternion.copy(q);avatar.scale.setScalar(z);if(T)selfHide(SELF_HID);}};
/* how fast he goes over the ground, for the two above */
const pace=()=>{if(!fp||!fp.p)return;const t=COP.now(),d=(t-MV_.t)/1e3;if(d<=0)return;const v=MV_.t&&d<.5?Math.min(60,MV_.p.distanceTo(fp.p)*R/d):0;MV_.p.copy(fp.p);MV_.t=t;MV_.v+=(v-MV_.v)*Math.min(1,d*14);};
const there=()=>typeof CO==='undefined'||!CO.role||(CO.role==='host'?CO.home1():CO.at()),seen=()=>!!(fp&&fp.p&&!flight&&!intro&&state&&profile&&!fp.inRocket&&there());
let off1=0;
COP.mine=()=>{const t=Math.round(COP.now());if(!seen())return[t];if(!cap||cap.n!==fr||cap.p)try{blind();}catch(e){if(!COP.er2){COP.er2=1;console.error('friends: in first person',e);}if(!cap)return[t];}
  const C=cap,p=C.p||avatar.position,q=C.q||avatar.quaternion,l=C.p?C.l:TOON.av?TOON.av.root.position.y:0,z=avatar.scale.x||1,F=C.F,r=p.length()||1;try{strap(F);}catch(e){}
  /* the others see how fast he goes by themselves; told only when he does something else than that would show */
  const f=F.f||0,go=!F.c&&!F.d&&!(f&(F_.board|F_.swim|F_.air|F_.sit|F_.lie))&&!F.q&&!F.m&&!F.W,w0=Math.min(1,MV_.v/3),r0=cl((MV_.v-3.6)/1.6,0,1);off1=go&&(Math.abs(w0-C.sp)>.3||Math.abs(r0-C.run)>.4)?off1+1:0;if(off1>2){F.s=C.sp;F.r=C.run;}
  const o=[t,Math.round(p.x/r*1e5)||0,Math.round(p.y/r*1e5)||0,Math.round(p.z/r*1e5)||0,Math.round((r-R)*1e3)||0,Math.round(q.x*1e4)||0,Math.round(q.y*1e4)||0,Math.round(q.z*1e4)||0,Math.round(q.w*1e4)||0,ROW.w(F)],L=Math.round((l||0)*1e3),Z=Math.round(z*1e3);if(Z!==1000)o.push(L,Z);else if(L)o.push(L);return o;};
/* 12 a second; when nothing changes 3, and the first row after that says so (F_.rest): from there to here he stood still */
let sT=0,sJ='',sN=0;COP.out=null;/* where the rows go: CO's, or a test's */
const send=()=>{const t=COP.now();if(t-sT<1000/COP.HZ-4)return;sT=t;if(!COP.out)return;const r=COP.mine(),j=JSON.stringify(r.slice(1));if(j===sJ){if(t-sN<330)return;}else if(r.length>1&&sJ&&t-sN>150)r[9].f=(r[9].f||0)|F_.rest;sJ=j;sN=t;COP.n=(COP.n||0)+1;COP.out(r);};
/* ================= how he looks ================= */
const HB=['hbturbo','hbjets','hbwing','hbnose'],BED=['coat','shoes','hat','face','gloves','back'],DJ=['flip','spin','star'];
COP.myLook=()=>{const l=profLook(),tl={};for(const t in TGL.T){const id=tkLook(t);if(id&&id!==TGL.T[t][0].id&&tkValid(t,id))tl[t]=id;}if(Object.keys(tl).length)l.tl=tl;const n=CLO.night();if(n)l.nw=JSON.parse(JSON.stringify(n.w));
  if(!profile.armor){const W=ogSet(),s={};for(const k in W)s[k]=W[k];if(Object.keys(s).length){const c={};for(const k in s)if(profile.dvCol&&profile.dvCol[s[k]])c[s[k]]=profile.dvCol[s[k]]|0;l.dv={s,c};}}
  const dr=(profile.res.drill||0)>0?Object.keys(DRU.L).filter(drOn).map(k=>k[3]).join(''):'';if(dr)l.dr=dr;const hb=HB.map((k,i)=>hbOn(k)?i:'').join('');if(hb)l.hb=hb;if(profile.jet&&(profile.res.jetpack||0)>0)l.jp=1;const D=GUN.S&&GUN.S.D;if(D&&D.gid&&arr(D.ids))l.gf={k:D.gid,f:D.ids.map(i=>i.slice(3)).join('.').slice(0,80)};return l;};
const looks0={model:'little',hat:'none'};
COP.cleanLook=l=>{l=obj1(l);if(!l)return null;let j;try{j=JSON.stringify(l);}catch(e){return null;}if(!j||j.length>4000)return null;const o=profClean({look:l},'').look;if(o.dj&&!DJ.includes(o.dj))delete o.dj;for(const k of['top','pupil','leye','hatDes'])if(own(o,k)&&own(Object.prototype,o[k]))delete o[k];
  const T_=obj1(l.tl);if(T_){const t={};for(const k in TGL.T)if(own(T_,k)&&typeof T_[k]==='string'&&tkValid(k,T_[k]))t[k]=T_[k];o.tl=t;}if(l.nw){const w=CLO.clean(l.nw,1);if(w)o.nw=w;}
  const D=obj1(l.dv),S=D&&obj1(D.s),c=D&&obj1(D.c);if(S){const s={},q={};for(const k in OG_SL)if(own(S,k)&&typeof S[k]==='string'&&own(OGD,S[k])&&OGD[S[k]].sl===k){s[k]=S[k];const n=c&&own(c,S[k])?c[S[k]]:0;if(OG_COL[S[k]]&&fin(n)&&n>0)q[S[k]]=cl(Math.round(n),0,OG_COL[S[k]].length-1);}o.dv={s,c:q};}
  if(typeof l.dr==='string'&&/^[a-z]{1,6}$/.test(l.dr))o.dr=l.dr;if(typeof l.hb==='string'&&/^[0-3]{1,4}$/.test(l.hb))o.hb=l.hb;if(l.jp===1)o.jp=1;const g=obj1(l.gf);if(g&&typeof g.k==='string'&&own(GUN.L,g.k)&&typeof g.f==='string'&&/^[a-zA-Z0-9_.]{0,80}$/.test(g.f))o.gf={k:g.k,f:g.f};return o;};
/* ================= the others ================= */
const P=COP.P=new Map(),GR=COP.G=new THREE.Group();GR.name='friends';
const add=id=>{let X=P.get(id);if(!X){X={id,buf:[],off:null,late:20,dl:120,t:null,arr:0,L:{...looks0},j:'',T:null,g:new THREE.Group(),k:0,want:0,v:0,h:0,d:new V3(),f:new V3(0,0,1),q:new Q4(),er:new V3(),eh:0,cr:{k:0,ph:0},n:'',at:null,mk:0,bad:0,vis:0,nr:0,wr:{},skip:0};X.g.visible=false;GR.add(X.g);P.set(id,X);}return X;};
const dead=T=>{if(!T)return;T.root.removeFromParent();if(T.phX&&T.phX.o)T.phX.o.removeFromParent();for(const o of[T.hfl,T.hzz,T.hbd])if(o)o.removeFromParent();const Q=[T.root];for(const k in(T.held&&T.held.set)||{})if(T.held.set[k])Q.push(T.held.set[k]);for(const r of Q)r.traverse(o=>{const g=o.geometry;if(o.isMesh&&g&&g.dispose&&!g.userData.shared)try{g.dispose();}catch(e){}});};
/* a figure is made from a look the way your own is from yours */
const make=L=>{const C=TOON.cfg;TOON.cfg={...C,bag:null,wear:null,hatUp:0,...L};let T=null;try{T=newToon();}catch(e){console.warn('friends: figure',e);TOON.cfg={...C,...looks0,wear:null};try{T=newToon();}catch(q){}}TOON.cfg=C;if(T)T.root.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});return T;};
const baseJ=L=>JSON.stringify(L,(k,v)=>['wear','nw','tl','dv','dr','hb','jp','gf','bag'].includes(k)?undefined:v);
/* clothes, bag, tools and gear change on him, only another skin or other eyes make a new figure */
const dress=X=>{const T=X.T,L=X.L;if(!T)return;T.co=X;T.own=false;T.wear=L.wear||null;T.bagId=L.bag||null;T.toolLook=L.tl||{};X.wr={w:L.wear||null,2:L.nw||null,3:null};if(L.wear){const r={};for(const k in L.wear)if(!BED.includes(k))r[k]=L.wear[k];X.wr[3]=Object.keys(r).length?r:null;}X.dv=L.dv?{slots:L.dv.s,col:L.dv.c,un:0,vest:0}:null;X.dress=1;};
COP.look=(id,l)=>{const X=add(id),c=COP.cleanLook(l)||{...looks0},j=baseJ(c);X.L=c;if(X.T&&X.j!==j){dead(X.T);X.T=null;}X.j=j;dress(X);};
COP.name=(id,n)=>{const X=add(id);X.n=plain(n,24);};
const plain=(t,n)=>typeof t==='string'?t.slice(0,n*4).replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
COP.drop=id=>{const X=P.get(id);if(!X)return;P.delete(id);dead(X.T);if(X.bd)X.bd.removeFromParent();boardBack(X);strapOff(X);X.g.removeFromParent();for(const e of[X.el,X.bu])if(e)e.remove();COP.rocket(id,null);};
/* ---- his rows ---- */
COP.take=(id,d)=>{if(typeof id!=='string'||!id||id.length>12)return;const r=clean(d);if(!r)return;const X=P.get(id)||(P.size<COP.MAX+1?add(id):null);if(!X)return;const now=COP.now(),s=r[0];
  /* 40 a second at most */X.tk=Math.min(40,(X.tk??40)+(now-(X.tt??now))*.04);X.tt=now;if(X.tk<1)return;X.tk--;
  const L=X.buf,N=L[L.length-1];if(N&&(s<N.s-4000||s>N.s+6e4)){/* another clock: his game was started again */if(now-(X.re||-1e9)<1500)return;X.re=now;L.length=0;X.off=X.t=null;}
  const e={s,x:r};if(r.length>1){e.d=new V3(r[1],r[2],r[3]).normalize();e.h=r[4]/1e3;e.q=new Q4(r[5],r[6],r[7],r[8]).normalize();e.l=(r[10]||0)/1e3;e.z=(r[11]||1000)/1e3;}else e.gone=1;
  let i=L.length;while(i&&L[i-1].s>s)i--;if(i&&L[i-1].s===s)return;if(i===L.length&&N&&!e.gone&&!N.gone&&((r[9].f||0)&F_.rest)&&s-N.s>120)L.splice(i++,0,{...N,s:s-83});L.splice(i,0,e);if(L.length>40)L.shift();X.arr=now;X.nw=1;
  /* how far his clock is from mine: the quickest row says it best; the others show how much the line wavers */const o=now-s;if(X.off==null||o<X.off)X.off=o;else X.off+=Math.min(.5,(o-X.off)*.004);X.late=Math.max(X.late*.985,o-X.off);};
const read=e=>e.F||(e.F=e.gone?null:ROW.r(e.x[9]||{}));
/* the way between two rows, by the direction from the planet's middle: a curve that goes through all of them and doesn't shoot over a stop */
const _t0=new V3(),_t1=new V3(),_a=new V3(),_b=new V3();
const slope=(A,B,C,out)=>{/* metres don't matter here: directions a second, at B */out.set(0,0,0);const d1=A&&!A.gone&&B.s-A.s<700?(B.s-A.s)/1e3:0,d2=C&&!C.gone&&C.s-B.s<700?(C.s-B.s)/1e3:0;if(!d1&&!d2)return out;if(d1)_a.copy(B.d).sub(A.d).divideScalar(d1);if(d2)_b.copy(C.d).sub(B.d).divideScalar(d2);
  const la=_a.length()*R,lb=_b.length()*R;if(d1&&la>70||d2&&lb>70)return out;if(!d1)return out.copy(_b);if(!d2)return out.copy(_a);if(la<.05||lb<.05)return out;out.copy(_a).multiplyScalar(d2).addScaledVector(_b,d1).divideScalar(d1+d2);const l=out.length()*R,m=1.6*Math.min(la,lb);if(l>m)out.multiplyScalar(m/l);return out;};
/* where he is at t (ms on his clock) → o {d, h, q, air, vy, k, A, B} */
const O1={d:new V3(),q:new Q4()},O2={d:new V3(),q:new Q4()};
const spot=(X,t,o)=>{const L=X.buf;let i=L.length-1;while(i>0&&L[i].s>t)i--;const A=L[i],B=L[i+1];o.A=A;o.B=B&&!B.gone&&!A.gone?B:null;o.i=i;o.vy=0;o.jump=0;if(A.gone){o.air=0;return o;}const fa=read(A),aa=!!(fa.f&F_.air),W=o.B;o.k=0;
  if(!W){/* nothing newer: on the way he was going, slower and slower */const x=cl((t-A.s)/1e3,0,3),e=.20*(1-Math.exp(-x/.20));slope(L[i-1],A,null,_t0);if(fa.f&(F_.sit|F_.lie)||fa.c||fa.d)_t0.set(0,0,0);o.d.copy(A.d).addScaledVector(_t0,e).normalize();o.q.copy(A.q);o.l=A.l;o.z=A.z;o.air=aa;o.x=x;
    if(aa&&!fa.W){const g=fa.f&F_.swim?7:14*FPG.g,x1=Math.min(x,1.2),y=A.h+fa.v*x1-.5*g*x1*x1,G=X.gr??-1e9;o.h=Math.max(y,Math.min(A.h,G));o.vy=fa.v-g*x1;if(x>.05&&(X.gt||0)<t){X.gt=t+120;try{X.gr=fpGround(o.d,A.h,.3);}catch(e){}}if(X.gr!=null&&o.h<=X.gr+.01){o.h=X.gr;o.air=0;}}else o.h=A.h;return o;}
  X.gr=null;const D=(W.s-A.s)/1e3,k=o.k=cl((t-A.s)/(W.s-A.s),0,1),x=k*D,fb=read(W),ab=!!(fb.f&F_.air),far=A.d.distanceTo(W.d)*R,dh=W.h-A.h;o.x=0;o.l=mix(A.l,W.l,k);o.z=mix(A.z,W.z,k);
  if(far/D>65||Math.abs(dh)/D>60){/* put somewhere else */o.d.copy(A.d);o.h=A.h;o.q.copy(A.q);o.air=aa;o.k=0;o.B=null;o.jump=1;return o;}
  slope(L[i-1],A,W,_t0);slope(A,W,L[i+2],_t1);const k2=k*k,k3=k2*k,h1=k3-2*k2+k,h2=3*k2-2*k3,h3=k3-k2;o.d.copy(A.d).addScaledVector(_t0,h1*D).addScaledVector(_w.copy(W.d).sub(A.d),h2).addScaledVector(_t1,h3*D).normalize();o.q.slerpQuaternions(A.q,W.q,k);
  const g=(fa.f|fb.f)&F_.swim?7:14*FPG.g,r=D-x;o.air=aa;if(aa&&ab){const c=(fa.v+fb.v)/2*D;o.h=Math.abs(dh-c)<.3?A.h+h1*D*fa.v+h2*dh+h3*D*fb.v:A.h+dh*k;o.vy=mix(fa.v,fb.v,k);}
  else if(aa){o.h=Math.max(W.h,A.h+fa.v*x-.5*g*x*x);if(A.h<W.h-.05)o.h=Math.min(o.h,mix(A.h,W.h,k)+.4);o.vy=fa.v-g*x;o.air=o.h>W.h+.012;}
  else if(ab){o.h=Math.max(A.h,W.h-fb.v*r-.5*g*r*r);o.vy=fb.v+g*r;o.air=o.h>A.h+.012;}else o.h=A.h+dh*k;return o;};
/* ================= a frame ================= */
const FU=new THREE.Frustum(),PM=new THREE.Matrix4(),SP=new THREE.Sphere(),BM=new THREE.Matrix4(),_r=new V3(),_f=new V3(),_n=new V3(),_g=new V3();let last=0,mkT=0;
const casts=(X,on)=>{if(X.sh===on)return;X.sh=on;X.g.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(on){if(u.coS){o.castShadow=true;u.coS=0;}}else if(o.castShadow){u.coS=1;o.castShadow=false;}});};
const puffs=X=>{try{const u=_n.copy(X.g.position).normalize(),[a,b]=basisAt(u);for(let i=0;i<4;i++){const q=i*1.57;lwPuff(_g.copy(X.g.position).addScaledVector(u,.35),u,a.clone().multiplyScalar(Math.cos(q)*1.2).addScaledVector(b,Math.sin(q)*1.2),.16);}}catch(e){}};
const near=(n,o,p,r,far=22)=>{const d=p.distanceTo(camera.position);if(d>far)return;const g=(o.g||.2)*Math.pow(1-d/far,1.5);if(g>.01)try{sample(n,{...o,g});}catch(e){}};
const draw=()=>{const now=COP.now(),dt=cl((now-last)/1e3,.001,.25);last=now;const H=there()&&state&&!flight;GR.visible=!!H;if(!H||!TOON.tpl){if(NB)NB.style.display='none';return;}if(GR.parent!==scene)scene.add(GR);
  camera.updateMatrixWorld();FU.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const C=camera.position,cr=C.length();
  for(const X of P.values())try{one(X,now,dt,C,cr);}catch(e){X.bad++;if(X.bad<4)console.error('friends: figure '+X.id,e);if(X.T&&X.bad>40){X.T.co=null;dead(X.T);X.T=null;X.bad=0;X.mk=now+3e4;}}
  names(C);};
const one=(X,now,dt,C,cr)=>{const L=X.buf;if(!L.length||X.off==null){X.want=0;show(X,dt);return;}
  /* the moment that is shown: his clock, a little behind. It never jumps, it runs a bit faster or slower until it's right */
  const w=cl(85+X.late*1.1,120,320);X.dl+=(w-X.dl)*Math.min(1,dt*(w>X.dl?3:.5));const aim=now-X.off-X.dl,t0=X.t;if(X.t==null||Math.abs(aim-X.t)>400||now-X.arr>1200)X.t=aim;else X.t+=dt*1e3*(1+cl((aim-X.t)/350,-.15,.15));
  const o=spot(X,X.t,O1),A=o.A,quiet=now-X.arr;X.want=!A.gone&&quiet<1e4?1:0;while(L.length>4&&L[2].s<X.t-900)L.shift();if(A.gone){show(X,dt);return;}
  /* a new row bent the curve: what he's off by now melts away */
  if(X.nw&&X.at&&t0!=null&&!o.jump&&!X.jp){const p=spot(X,t0,O2);if(!p.A.gone&&!p.jump&&p.d.distanceTo(X.d0)*R<2.5&&Math.abs(p.h-X.h0)<1.5){X.er.copy(X.d0).sub(p.d);X.eh=X.h0-p.h;}else{X.er.set(0,0,0);X.eh=0;}spot(X,X.t,O1);}X.nw=0;X.jp=o.jump;const e=Math.exp(-dt*12);X.er.multiplyScalar(e);X.eh*=e;
  const d=_v.copy(o.d).add(X.er).normalize(),h=o.h+X.eh,moved=X.at&&!o.jump?X.d0.distanceTo(d)*R/dt:0;X.v+=(Math.min(moved,40)-X.v)*Math.min(1,dt*12);X.d0=(X.d0||new V3()).copy(d);X.h0=h;X.d.copy(d);X.h=h;X.g.position.copy(d).multiplyScalar(R+h);X.g.quaternion.copy(o.q);
  X.f.set(0,0,1).applyQuaternion(o.q);X.f.addScaledVector(d,-X.f.dot(d));if(X.f.lengthSq()>1e-4)X.f.normalize();TM.a=A.s/1e3;TM.t=X.t/1e3;let F;if(o.B){TM.b=o.B.s/1e3;F=ROW.m(read(A),read(o.B),o.k);}else F=o.x>0?ROW.go(read(A),o.x):read(A);
  let f=F.f&~F_.air;if(o.air)f|=F_.air;if(quiet>1000+X.dl)/* no news: he stands there */F={...F,f:f&(F_.sit|F_.lie|F_.bath|F_.swim|F_.board|F_.zz|F_.under),q:null,m:null,S:null,U:null,u:null,J:null,j:null,W:null,w:0,G:null,s:0,r:0};else F={...F,f,v:o.vy};X.F=F;X.l=o.l;X.z=o.z;
  /* worth drawing? */
  const p=X.g.position,dist=p.distanceTo(C),pr=p.length()+1.8*o.z,see=dist<COP.FAR*6&&(cr<R+.5||Math.acos(cl(p.dot(C)/(p.length()*cr),-1,1))<Math.acos(Math.min(1,(R-2)/cr))+Math.acos(Math.min(1,(R-2)/pr)));SP.center.copy(p).addScaledVector(d,.8*o.z);SP.radius=2.2*Math.max(1,o.z);const inV=see&&FU.intersectsSphere(SP);
  X.dist=dist;/* my own camera stands in him */const y=_g.copy(C).sub(p).dot(d),in1=dist<2.6&&y>-.2&&y<1.75*o.z&&_g.addScaledVector(d,-y).lengthSq()<.17*o.z*o.z;X.vis=(inV||see&&dist<9)&&!in1?1:0;X.inV=inV&&!in1;
  if(!X.T&&X.want&&now>X.mk&&now>mkT&&dist<COP.FAR*3){mkT=now+250;X.mk=now+2000;X.T=make(X.L);if(X.T){X.j=baseJ(X.L);X.g.add(X.T.root);dress(X);X.sh=undefined;}}
  X.at={p:X.d,y:h,f:X.f,h:1.7*o.z,sit:!!(f&F_.sit),lie:!!(f&F_.lie),air:!!(f&F_.air),swim:!!(f&F_.swim),v:X.v,drawn:X.vis};X.dt=(X.dt||0)+dt;const every=dist>COP.FAR*2?4:dist>COP.FAR||!X.inV?2:1;if(X.T&&X.want&&X.vis&&(++X.skip>=every||X.k<1)){X.skip=0;pose(X,F,Math.min(.05,X.dt),now);X.dt=0;}
  casts(X,dist<16);show(X,dt);events(X,F);};
/* coming and going: he pops up, and shrinks away in a puff */
const show=(X,dt)=>{const w=X.want&&X.T?1:0;if(w!==X.w1){X.w1=w;if(X.g.position.lengthSq()>1&&(w||X.k>.5)&&X.dist<30)puffs(X);}X.k=cl(X.k+(w?dt/.38:-dt/.30),0,1);const k=X.k,s=w?ss(0,.7,k)*(1+.12*Math.sin(k*PI)):k*k;X.g.visible=!!X.T&&k>.01&&X.vis!==0;if(X.g.visible)X.g.scale.setScalar(Math.max(.01,s)*(X.z||1));if(X.bd)X.bd.visible=X.g.visible&&!!(X.F&&X.F.f&F_.board)&&X.want;if(!k){X.at=null;strapOff(X);boardBack(X);}};
/* what he does, from the numbers back into what toonAnim wants */
const world=(X,v)=>v.clone().multiplyScalar(X.z||1).applyQuaternion(X.g.quaternion).add(X.g.position);
const pose=(X,F,dt,now)=>{const T=X.T,f=F.f,L=X.L,g=X.g,sit=!!(f&F_.sit),sw=!!(f&F_.swim),bd=!!(f&F_.board),air=!!(f&F_.air),still=sit||bd||f&F_.lie||F.d||F.c;g.scale.setScalar(X.z||1);g.updateMatrixWorld();T.root.position.y=X.l;const z=T.toolLook;
  const st={board:bd,sit,lie:!!(f&F_.lie),bath:!!(f&F_.bath),trip:F.t,eat:F.e,sitK:F.k,lean:F.l,headYaw:F.y,headPitch:F.p,speed:F.s!=null?F.s:still?0:Math.min(1,X.v/3),run:F.r!=null?F.r:still||sw?0:cl((X.v-3.6)/1.6,0,1),air,vy:air?F.v:0,swim:sw,under:!!(f&F_.under),wall:F.w,wr:null,flip:F.u,roll:null,emote:null,
    held:F.h,swing:null,use:null,gun:F.G,gunfire:null,jet:F.j||(L.jp?{k:0}:null),armor:null,ox:F.o,ph:F.P>0?{k:F.P}:null,tool:F.T,dive:null,band:!!(f&F_.band),inv:f&F_.inv?1:0,dj:L.dj||'flip',toolLook:z,npl:null,cook:null,wz:null,seat:null};if(F.z>.001)st.zen=F.z;
  if(F.C)st.wear=X.wr[F.C]||null;if(X.dv){X.dv.un=F.D?F.D.un:0;X.dv.vest=F.D?F.D.vest:0;st.dive=X.dv;}if(F.h&&own(GUN.L,F.h))st.gunfire=F.F?{...F.F,k:F.F.k||'',a:!!F.F.a,f:L.gf&&L.gf.k===F.h?L.gf.f:undefined}:{};if(st.gunfire&&st.gunfire.n==null)delete st.gunfire.n;
  if(F.U&&F.U.k)st.use={k:F.U.k,t:F.U.t,dur:F.U.du??2};const S=F.S;if(S&&S.k&&F.h){if(TOOLS.has(S.k)){if(S.k===F.h)st.swing={kind:S.k,t:S.t,face:S.fc,stuck:!!S.st,dur:S.du};}else if(own(WPN.W,F.h)){if(stroke(WPN.W[F.h],S.k)){if(X.sk!==S.k||S.t<X.st0-.05){X.sf=WPN.snapOf?WPN.snapOf(T,F.h,X.sa):null;}st.swing={id:F.h,atk:S.k,t:S.t,face:S.fc,ch:S.ch,el:S.el,stop:0,from:X.sf};X.sa=st.swing;X.st0=S.t;X.sk=S.k;}}}if(!st.swing||!st.swing.atk){X.sk=null;X.sa=null;}
  const M=F.m,q=F.q;if(q){try{st.mv=q[0]==='p'?PTY.dancePose(q[1]):q[0]==='k'?PTY.clapPose(q[1]):movePose(q,X.cr,st,dt);}catch(e){}if(st.mv){st.run=0;if(q[0]!=='c')st.speed=0;if(q[0]!=='c'&&q[0]!=='p'&&q[0]!=='k')st.air=false;if(q[0]==='e')st.held=null;}}
  else if(M){if(M.feet&&!(M.feet[0]&&M.feet[1]))M.feet=null;if(M.feet)for(const o of M.feet)o.p=o.p||[0,0,0];if(M.an&&!M.ax)M.ax=new V3(1,0,0);st.mv=M;}
  if(F.i&&sit){const i=F.i;st.seat={legs:i.o?0:1,rock:i.rock,rz:i.rz,arm:i.arm,fl:i.fl,ft:i.ft};if(i.sh!=null)st.seat.sh=i.sh;if(i.fr!=null)st.seat.fr=i.fr;if(i.tb)st.seat.tab={go:!!i.go,y:i.ty,d:i.td};}
  if(F.J)st.sj={...F.J};if(F.W&&F.W.n){const w=F.W,n=w.n.clone().applyQuaternion(g.quaternion).normalize(),up=_f.set(0,1,0).applyQuaternion(g.quaternion).clone(),sg=w.sg||1,t=new V3().crossVectors(up,n).normalize().multiplyScalar(sg),b=g.position.clone();st.wr={sg,v:w.v,cl:w.cl,turn:w.tu,n,up,D:w.d,F:{near:{d:w.d},n,up},spot:(a,y)=>({p:b.clone().addScaledVector(t,a).addScaledVector(n,-w.d).addScaledVector(up,y),n:n.clone(),up:up.clone(),t:t.clone(),solid:true})};}
  let car=null;if(F.c){const c=F.c;car={...c,hip:c.hip||[0,.4,0],sy:c.sy??1,ub:c.ub||[0,0,0],head:c.head||[0,0],show:c.show,feet:[0,1].map(i=>{const o=c.feet&&c.feet[i]||{};return{b:o.b||new V3(i?.1:-.1,.02,.2),n:o.n&&o.n.lengthSq()>.1?o.n:new V3(0,1,0),t:o.t&&o.t.lengthSq()>.1?o.t:new V3(0,0,1),...(o.out!=null?{out:o.out}:{}),...(o.bend!=null?{bend:o.bend}:{}),...(o.ku!=null?{ku:o.ku}:{}),...(o.kz!=null?{kz:o.kz}:{})};}),
     hands:[0,1].map(i=>{const o=c.hands&&c.hands[i];return o&&o.w>0&&o.p?{w:o.w,p:o.p,u:o.u&&o.u.lengthSq()>.1?o.u:new V3(1,0,0),f:o.f&&o.f.lengthSq()>.1?o.f:new V3(0,0,1),pole:o.pole||new V3(i?.8:-.8,-.6,-.3),v:o.v}:null;})};if(car.roof==null)delete car.roof;}
  else if(F.d){const D=F.d;st.dv={...D};for(const k in st.dv)if(st.dv[k]==null)delete st.dv[k];if(D.hands){st.dv.hands=D.hands.map(H=>{if(!H||!H.w||!H.m&&!H.p)return null;const o={w:H.w};if(H.m)o.m=H.m;else o.p=world(X,H.p);if(H.pole&&H.pole.lengthSq()>.01)o.pole=H.pole;if(H.palm&&H.palm.lengthSq()>.01)o.palm=H.palm;if(H.dir&&H.dir.lengthSq()>.01)o.dir=H.dir;return o;});}}
  X.act=F.A&&F.A.id?F.A:null;X.hnd=F.H&&F.H.p?F.H:null;X.gc=F.g||0;if(T.U.uGone)T.U.uGone.value=f&F_.gone?1:0;
  DRU.as=L.dr||'';try{if(car){st.dv=undefined;delete st.dv;delete st.air;const{board,sit:_s,...rest}=st;carFig(T,dt,car,{...rest,air:false,speed:0,vy:0,swim:false,sit:false,lie:false,held:null,swing:null,seat:null});}else toonAnim(T,dt,st);}finally{DRU.as=null;}
  /* his body turned into a blow: back again (only your own does that by itself, 12s2) */if(!T.lhq&&Math.abs(T.root.rotation.y)>1e-4)T.root.rotation.y*=Math.pow(.8,dt*60);
  boardOf(X,F,dt,now);strapOf(X,F);small(X,F,dt);paper(X,f);
  /* what he held before stays in memory, but not all of it */const H=T.held;if(H&&H.set&&Object.keys(H.set).length>26)for(const k in H.set)if(k!==H.k){const o=H.set[k];if(o){o.removeFromParent();}delete H.set[k];break;}};
/* ---- a hoverboard of his own under him, with his look and his parts (12u, 13zx-tools4, 13zy-parts-board); the one that stood here isn't seen meanwhile ---- */
const boardBack=X=>{if(!X.bk)return;const o=objs.items.get(X.bk);X.bk=null;if(o)o.visible=true;};
const boardOf=(X,F,dt,now)=>{const on=F.f&F_.board&&typeof tkBoard==='function',id=X.L.tl&&X.L.tl.hoverboard||TGL.T.hoverboard[0].id,sig=id+(X.L.hb||'');if(!on){if(X.bd)X.bd.visible=false;boardBack(X);return;}
  if(!X.bd||X.bs!==sig){if(X.bd)X.bd.removeFromParent();X.bs=sig;X.bd=tkBoard({hbs:k=>(X.L.hb||'').includes(String(HB.indexOf(k)))},id);X.bd.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});GR.add(X.bd);X.bv=0;X.by=X.h;}
  /* only a board, and never the one you're on */const k=F.b&&own(state.items,F.b)&&state.items[F.b].type==='hoverboard'&&!(BOARD.ride&&BOARD.ride.key===F.b)?F.b:null;if(k!==X.bk){boardBack(X);X.bk=k;}if(k){const o=objs.items.get(k);if(o)o.visible=false;}
  const G=X.bd,up=X.d,fw=X.f,rt=_r.crossVectors(up,fw),bank=Math.asin(cl(_f.set(1,0,0).applyQuaternion(X.g.quaternion).dot(up),-1,1))/.7,I=G.userData.board;G.position.copy(up).multiplyScalar(R+X.h-BOARD.H);G.quaternion.setFromRotationMatrix(BM.makeBasis(rt,up,fw));G.visible=true;
  if(I){I.position.y=BOARD.H+.015*Math.sin(now/180);I.rotation.set(-Math.min(.12,X.v/BOARD.SPEED*.1),0,bank);}X.bv+=(X.v-X.bv)*Math.min(1,dt*10);const jv=(X.h-X.by)/Math.max(dt,.001);X.by=X.h;
  /* its fans, flames and wings ask your own ride how it goes: for this moment that's his */const r=BOARD.ride,v=BOARD.v,j=BOARD.jv,gl=BOARD.gl;BOARD.ride={o:G};BOARD.v=X.bv;BOARD.jv=jv;BOARD.gl=(X.L.hb||'').includes('2')&&jv<-.6?1:0;try{if(G.userData.anim)G.userData.anim(now/1e3);}finally{BOARD.ride=r;BOARD.v=v;BOARD.jv=j;BOARD.gl=gl;}};
/* ---- the guitar he plays hangs on him ---- */
const strapOff=X=>{const G=X.gtr;if(!G)return;X.gtr=null;const s=G.userData.co0;if(s){G.position.copy(s.p);G.quaternion.copy(s.q);G.scale.copy(s.s);delete G.userData.co0;}};
const strapOf=(X,F)=>{const x=F.x&&F.c?F.x:null,o=x&&x.p&&x.q&&x.k?objs.items.get(x.k):null,m=o&&(typeof MPL!=='undefined'&&MPL.of?MPL.of(o):o),G=m&&m.userData.parts&&m.userData.parts.GTR;if(!G){strapOff(X);return;}if(X.gtr!==G){strapOff(X);X.gtr=G;G.userData.co0={p:G.position.clone(),q:G.quaternion.clone(),s:G.scale.clone()};}
  const q=new Q4(...x.q);if(q.lengthSq()<.2)return;q.normalize().premultiply(X.g.quaternion);const p=world(X,x.p),w=G.parent;if(!w)return;w.updateWorldMatrix(true,false);BM.copy(w.matrixWorld).invert();const s=1/(w.getWorldScale(_r).x||1);G.position.copy(p.applyMatrix4(BM));G.quaternion.copy(w.getWorldQuaternion(new Q4()).invert().multiply(q));G.scale.setScalar(s*(G.userData.co1||1));};
/* ---- small things about him ---- flies when he needs a bath, Zs and a mask asleep (12q6), the paper on the toilet (12q61) */
const small=(X,F,dt)=>{const T=X.T,f=F.f,u=X.d;if(typeof nflyMake==='function'){const on=!!(f&F_.fly)&&X.dist<25;if(on&&!T.hfl){T.hfl=nflyMake();GR.add(T.hfl);}if(T.hfl){T.hfl.visible=on;if(on)nflyPose(T.hfl,X.g.position,X.g.quaternion);}}
  if(typeof nzzMake==='function'){const on=!!(f&F_.zz)&&X.dist<30;if(on||T.mask)needMask(T,on);if(on&&!T.hzz){T.hzz=nzzMake();GR.add(T.hzz);}if(T.hzz){T.hzz.visible=on;if(on)nzzPose(T.hzz,T,u,_r.crossVectors(u,X.f).normalize());}}};
const paper=(X,f)=>{const T=X.T,on=f&F_.paper;if(!on&&!T.hsp)return;const h=HSP;HSP=T.hsp||null;try{if(on)hsPaper(T,1);T.hsp=HSP;if(T.hsp){T.hsp.g.visible=!!on;const S=LITTLE.S;T.hsp.g.position.set(0,.10*S,.30*S);T.hsp.g.rotation.set(-.42,PI,0);}}finally{HSP=h;}};
/* standing about, a hand on a switch, green in the face: only your own figure does those by itself (13zx-creatures4, 13zy-use-small, 12q7b) */
{const a0=littleAnim,h0=littleHeld,n0=laNow,_m=new THREE.Matrix4(),GREEN=new THREE.Color('#6f9a3a');
 littleAnim=function(T,dt,st){const X=T.co;if(!X||!X.act&&!T.actX)return a0.apply(this,arguments);const U=T.U,a=X.act,x0=LIA.abx;if(T.actX){U.uAbX.value=0;T.actX=0;}if(!a){if(T.actM!=null){U.uMouth.value=T.actM;T.actM=null;}X.lp=null;const r=a0.apply(this,arguments);LIA.abx=x0;return r;}
  const Q=LIA.zero();LIA.A[a.id](Q,a.t,{t:a.t,dur:a.d||3});if(st.held)Q.rk=0;X.lp=JSON.parse(JSON.stringify(Q));const y=st.headYaw,p=st.headPitch,k=a.k;st.headYaw=(y||0)+Q.h[0]*k;st.headPitch=(p||0)+Q.h[1]*k;if(Q.m>=0&&k>.5){if(T.actM==null)T.actM=U.uMouth.value;U.uMouth.value=Q.m;}else if(T.actM!=null){U.uMouth.value=T.actM;T.actM=null;}
  const r=a0.apply(this,arguments);st.headYaw=y;st.headPitch=p;LIA.abx=x0;return r;};
 littleHeld=function(T,dt,st){const r=h0.apply(this,arguments),X=T.co;if(!X)return r;const x0=LIA.abx;if(X.act&&X.lp){LIA.put(T,X.lp,X.act.k);T.actX=1;LIA.abx=x0;}
  const H=X.hnd;if(H&&T.arm&&H.T>0){const sm=ss,e=sm(0,Math.min(.22,H.T*.35),H.t)*(1-sm(H.T-Math.min(.3,H.T*.45),H.T,H.t));T.hndE=e;if(e>.01){const S=LITTLE.S;T.mov.updateWorldMatrix(true,false);const p=world(X,H.p).applyMatrix4(_m.copy(T.mov.matrixWorld).invert());p.y+=.5*S;p.multiplyScalar(1/S);
    const go=(i,q)=>{const s=i?1:-1,c=new V3(s*.13,.60,0),d=q.sub(c),l=d.length();if(l>.40)d.multiplyScalar(.40/l);if(d.z<.05)d.z=.05;laHand(T.arm[i],e,c.add(d),new V3(s*.9,-.6,-.35),H.w?new V3(0,-.25,1):new V3(-s*.75,-.1,.45));};if(H.w){const w=.018*Math.sin(H.t*5.2);for(const i of[0,1])go(i,new V3((i?1:-1)*(.10+w*(i?1:-1)*.6),.50+w*(i?1:-1),.36));T.U.uPit.value+=.12*e;}else if(!T.arm[1].hq)go(1,p);}}else T.hndE=0;
  const g=X.gc||0,s=T.U.uSkin&&T.U.uSkin.value;if(s&&(g>0||T.coG)){if(!T.coG)T.coG={c:s.clone(),l:s.clone()};const B=T.coG;if(!s.equals(B.l))B.c.copy(s);s.copy(B.c).lerp(GREEN,g*.62);B.l.copy(s);if(!(g>0)){s.copy(B.c);T.coG=null;}}return r;};
 laNow=function(T,i){const c=T.swC;if(i!==1||!T.co||!(T.hndE>.001)||!c||!(c.k>0)||!(T.arm&&T.arm[1].hw>.001))return n0(T,i);const k=c.k;c.k=0;try{return n0(T,i);}finally{c.k=k;}};}
/* ---- what can be heard of him, quietly ---- */
const events=(X,F)=>{const p=X.g.position,f=F.f,o=X.ev||(X.ev={f,u:F.u,S:null});if(X.k<1||X.dist>24){X.ev={f,u:F.u,S:F.S&&F.S.k,t:F.S?F.S.t:0};return;}
  if((f&F_.swim)&&!(o.f&F_.swim)&&(o.f&F_.air||X.v>1))near('props-splash',{g:.34,rate:.95},p);if(F.u!=null&&o.u==null&&X.dist<14)try{cue('jump',{rate:1.25,g:.35*(1-X.dist/14)});}catch(e){}
  const S=F.S;if(S&&S.k!=='drill'&&(o.S!==S.k||S.t<o.t-.05)&&X.dist<14)o.w=1;if(o.w&&S&&TOOLS.has(S.k)&&S.t>=CH.up*.9){o.w=0;try{cue('swing',{rate:{spear:1.3,axe:1,hoe:1.05,pickaxe:.88,hammer:.82}[S.k]||1,g:.4*(1-X.dist/14)});}catch(e){}}else if(o.w&&S&&!TOOLS.has(S.k)&&S.t>=.10){o.w=0;try{cue('swing',{rate:1.1,g:.35*(1-X.dist/14)});}catch(e){}}if(!S)o.w=0;o.f=f;o.u=F.u;o.S=S&&S.k;o.t=S?S.t:0;};
/* ================= names and what they say ================= */
let NB=null;const box=()=>{if(!NB){NB=document.createElement('div');NB.id='coNames';NB.setAttribute('aria-hidden','true');document.body.appendChild(NB);}return NB;};
const RC=new THREE.Raycaster(),wallHit=(a,b)=>{const d=_n.copy(b).sub(a),l=d.length();if(l<.3)return false;d.divideScalar(l);RC.set(a,d);RC.near=.05;RC.far=l-.25;for(const h of RC.intersectObjects([groups.walls,groups.floors],true))if(zenHit(h)&&!(h.object.material&&h.object.material.transparent))return true;/* a hill between */for(let i=1;i<8;i++){_g.copy(a).addScaledVector(d,l*i/8);const r=_g.length();if(r-R<3&&r<R+groundH(_g.clone().normalize())-.05)return true;}return false;};
COP.say=(id,t)=>{t=plain(t,120);const me=typeof CO!=='undefined'&&CO.role&&id===CO.id,X=me?ME:P.get(id);if(!X||!t)return;if(X.bu)X.bu.remove();const e=X.bu=document.createElement('p');e.textContent=t;e.style.display='none';box().appendChild(e);X.bt=COP.now();X.bl=cl(2.6+t.length*.065,3.2,9)*1e3;if(!me&&X.at&&X.dist<16)try{sample('pop-large-bubble',{g:.10*cl(1.2-X.dist/12,0,1),rate:1.15+Math.random()*.2});}catch(e){}};
const ME={id:'me',bu:null,bt:0,bl:0},_h=new V3(),_s=new V3();
const names=C=>{const on=!!fp&&!flight&&!CIN.on&&!mousePanel()&&!document.body.classList.contains('clean'),B=on?cvRect():null,now=COP.now();if(NB)NB.style.display=on?'':'none';if(!on)return;
  const put=(e,p,d,up)=>{_s.copy(p).addScaledVector(up,.44).project(camera);const v=_s.z<1&&_s.z>-1&&Math.abs(_s.x)<1.03&&Math.abs(_s.y)<1.05;if(!v)return false;e.style.transform=`translate(${((_s.x+1)/2*B.width+B.left).toFixed(1)}px,${((1-_s.y)/2*B.height+B.top).toFixed(1)}px) translate(-50%,-100%) scale(${d.toFixed(3)})`;return true;},vis=(e,v)=>{const s=v?'':'none';if(e.style.display!==s)e.style.display=s;};
  const talk=(X,y,p,d,up)=>{const e=X.bu;if(!e)return false;const a=now-X.bt;if(a>X.bl){e.remove();X.bu=null;return false;}const v=y&&put(e,p,cl(5/d,.62,1)*(.6+.4*ss(0,140,a))*1,up);vis(e,v);if(v)e.style.opacity=Math.min(1,a/120,(X.bl-a)/300).toFixed(2);return v;};
  for(const X of P.values()){const T=X.T,y=!!T&&X.k>.6&&X.inV&&X.want&&X.dist<COP.FAR&&X.vis;if(y){T.head.getWorldPosition(_h);if(!(X.ht>now)){X.ht=now+240+Math.random()*60;X.hid=wallHit(C,_h);}}const s=y&&!X.hid,d=X.dist||99,b=talk(X,s,_h,d,X.d);if(!X.el){if(!s||!X.n)continue;X.el=document.createElement('span');box().appendChild(X.el);}if(X.n1!==X.n){X.n1=X.n;X.el.textContent=X.n;}const v=s&&!b&&!!X.n&&put(X.el,_h,cl(1.08-d*.018,.5,1),X.d);vis(X.el,v);if(v)X.el.style.opacity=cl((COP.FAR-d)/6,0,1).toFixed(2);}
  if(ME.bu){const T=TOON.av,y=!!T&&!!fp.tp&&avatar.visible;if(y)T.head.getWorldPosition(_h);talk(ME,y,_h,y?_h.distanceTo(C):9,_f.copy(fp.p));}};
/* ================= his rocket, where he landed ================= r = {p direction, f facing, v its level, l its look} or null */
const RK=new Map();
COP.rocket=(id,r)=>{const o=RK.get(id);if(o){RK.delete(id);o.g.removeFromParent();o.g.traverse(m=>{if(m.isMesh&&m.geometry&&m.userData.rkOwn)m.geometry.dispose();});}r=obj1(r);if(!r||!arr(r.p)||!r.p.every(fin)||r.p.length!==3||RK.size>=COP.MAX)return;const p=new V3(...r.p);if(p.lengthSq()<.5)return;p.normalize();const f=arr(r.f)&&r.f.length===3&&r.f.every(fin)?new V3(...r.f):basisAt(p)[0].clone();if(f.clone().addScaledVector(p,-f.dot(p)).lengthSq()<.01)f.copy(basisAt(p)[0]);
  const v=fin(r.v)?r.v:0,K=['patched','intact','big'],best=v>=3?2:v>=2?1:0,L=profClean({look:{},rk:obj1(r.l)||{}},'').rk;const in_=(k,A,d)=>{if(!A.some(q=>q[0]===L[k]))L[k]=d;};in_('wings',RK_WINGS,'classic');in_('win',RK_WINS,'classic');in_('ant',RK_ANTS,'classic');const kind=L.model&&K.indexOf(L.model)<=best?L.model:K[best],m=rocketModel(kind);useModel('rocket_'+kind,()=>{try{rkApplyLook(m,kind,L);}catch(e){}});
  const g=new THREE.Group(),inner=new THREE.Group();inner.add(m);g.add(inner);g.userData={inner,m};RK.set(id,{g,p,f,t:0});};
const rockets=now=>{for(const o of RK.values()){if(o.g.parent!==GR)GR.add(o.g);if(!(o.t>now)){o.t=now+700;/* the ground is there once his planet is */const w=waterDist(o.p)<0;o.w=w;freeFrame(o.g,o.p,o.f,landY(o.p));o.g.userData.m.position.y=w?-.2:.33;o.g.updateMatrixWorld(true);}const i=o.g.userData.inner,t=now/1e3;if(o.w){i.position.y=.05*Math.sin(1.4*t);i.rotation.set(.04*Math.sin(1.1*t),0,.05*Math.sin(.8*t));}}};
/* ================= nobody stands in anybody ================= only you are moved, gently, by your own game; never off an edge, through a wall or out of a seat */
const push=dt=>{if(!fp||fp.sit||fp.board||fp.hs||fp.dive||fp.inRocket||fp.wr||fp.slide||fp.swim||CAR.on||NEED.trip||VIT.down||flight||LOTCAM.on||!(fp.y>-9))return;for(const X of P.values()){const A=X.at;if(!A||X.k<1||A.sit||A.lie||A.swim||A.air||X.F&&(X.F.c||X.F.d||X.F.f&F_.board)||Math.abs(A.y-fp.y)>1.1)continue;const d=_a.copy(fp.p).sub(X.d),l=d.length()*R,r=.46;if(l>=r)continue;if(l<.02)d.copy(basisAt(fp.p)[0]).multiplyScalar((typeof CO!=='undefined'?CO.id:'h')<X.id?1:-1);
  d.addScaledVector(fp.p,-d.dot(fp.p));if(d.lengthSq()<1e-12)continue;d.normalize().multiplyScalar(Math.min(r-l,1.3*dt));const p=fp.p.clone(),f=fp.f.clone(),y=fp.y;fpNudge(d);if(!fp.jy&&y-fpGround(fp.p,y,.42)>.5||!fin(fp.p.x)){fp.p.copy(p);fp.f.copy(f);fp.y=y;}break;}};
/* ================= every frame ================= */
let lkT=0,lkJ='';const looked=now=>{if(now<lkT)return;lkT=now+1000;try{const j=JSON.stringify(COP.myLook());if(lkJ&&j!==lkJ&&typeof CO!=='undefined'&&CO.looked)CO.looked();lkJ=j;}catch(e){}};
COP.tick=dt=>{if(!ON)return;if(TOON.tpl&&!TOON.av&&fp){TOON.av=newToon();avatar.add(TOON.av.root);}pace();send();fr++;/* what toonAnim is given from here on belongs to the next row */looked(COP.now());if(P.size&&there())push(Math.min(dt,.05));};
{const a0=avatarUpdate;avatarUpdate=function(dt){a0(dt);if(!ON)return;if(P.size||NB&&ME.bu)safe(draw);if(RK.size&&there())rockets(COP.now());};}
COP.at=id=>{const X=P.get(id);return X&&X.at&&X.k>.3?X.at:null;};
COP.on=v=>{v=v!==false?1:0;if(v===ON)return;ON=v;cap=null;sJ='';sT=0;mkT=0;last=COP.now();MV_.t=0;if(v){lkT=0;lkJ='';if(GR.parent!==scene)scene.add(GR);return;}for(const id of[...P.keys()])COP.drop(id);for(const id of[...RK.keys()])COP.rocket(id,null);if(ME.bu)ME.bu.remove();ME.bu=null;GR.removeFromParent();if(NB){NB.remove();NB=null;}};
/* ================= with the others' computers ================= */
if(typeof CO!=='undefined'){const all=()=>{if(CO.on())COP.on(true);else if(ON)COP.on(false);},nm=()=>{for(const p of CO.P.values()){const X=P.get(p.id);if(X&&X.nr!==p.n){X.nr=p.n;COP.name(p.id,p.n);}}};
 CO.kind('p',{from:'any',pass:1,clean,do:(d,by)=>{if(!ON||!CO.P.has(by))return;COP.take(by,d);}});COP.out=r=>{if(CO.role)CO.send('p',r,{u:1,at:1});};
 CO.when('join',id=>{all();const p=CO.P.get(id);if(p){COP.look(id,p.l);COP.name(id,p.n);if(p.rk)COP.rocket(id,p.rk);}});CO.when('look',(id,l)=>{if(CO.P.has(id)){all();COP.look(id,l);}});CO.when('rk',(id,r)=>{if(CO.P.has(id)){all();COP.rocket(id,r);}});CO.when('leave',id=>{COP.drop(id);queueMicrotask(all);});CO.when('end',()=>COP.on(false));CO.when('say',(id,t)=>{if(ON)COP.say(id,t);});
 CO.tick.push(dt=>{if(CO.on()!==!!ON)all();COP.tick(dt);nm();});/* a covered window draws nothing: he stands there, and the others know it */CO.pulse.push(()=>{if(ON&&document.hidden&&COP.out&&COP.now()-sN>330){sN=COP.now();const r=COP.mine();if(r[9]){for(const k of['q','m','S','U','u','J','j','v','F'])delete r[9][k];r[9].f=(r[9].f||0)&~F_.air;}COP.out(r);}});}
}
