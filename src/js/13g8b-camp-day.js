/* ---------- who the moles are and what they do all day (13g8b) ---------- MCREW: a row each. mcClock() = [0 sunrise .. .5 sunset .. 1, which day] as the sun stands over the camp; mcPart() the part of the day.
   A day is made of scripts (generators, one `yield` a frame; they get dt): mcGo walks somewhere, mcDo does something for a while. Staff keep their posts (at night they nod off there, and wake when you come), miners go on shift, eat, sit by the fire, sleep.
   N.re = {act,t} an interruption (a jump, a wave, cheering) laid over the script; N.tk = somebody is being talked to. */
var MCREW=[
 {id:'foreman',n:'Mortimer Digby',job:'Foreman',c:0x37506e,sc:1.12,fat:1.16,g:['Bowler','Stache'],p:330},
 {id:'assayer',n:'Penny Carat',job:'Assayer',c:0x8a4a7a,sc:.98,fat:.94,g:['Hair','Specs'],p:640},
 {id:'smith',n:'Olga',job:'Smith',c:0x5a4030,sc:1.16,fat:1.18,g:['Goggles','Apron'],p:380},
 {id:'cole',n:'Cole',job:'Smelter',c:0x4a4a52,sc:1.10,fat:1.10,g:['Goggles','Kerch'],p:350},
 {id:'cook',n:'Mama Truffle',job:'Cook',c:0xc05a6a,sc:1.02,fat:1.24,g:['Chef','Apron'],p:540},
 {id:'curator',n:'Professor Fossilby',job:'Curator',c:0x6a7a4a,sc:1.00,fat:.92,g:['Cap','Specs'],p:470},
 {id:'grandpa',n:'Grandpa Nugget',job:'Prospector',c:0x7a6a4a,sc:.92,fat:.98,g:['Beard','Cap'],p:300},
 {id:'tilda',n:'Tilda Sprocket',job:'Engineer',c:0xd08a30,sc:1.00,fat:.96,g:['Helmet','Ribbon0','Kerch'],p:600},
 {id:'soapy',n:'Soapy',job:'Bath keeper',c:0x5aa0b0,sc:.95,fat:1.10,g:['Ribbon','Apron'],p:580},
 ...['Dusty','Pebble','Clink','Rocco','Flint','Marble','Doug','Slate','Mica','Cobble'].map((n,i)=>({id:n.toLowerCase(),n,job:'Miner',m:1,c:[0x3f6f9a,0xb0483a,0x4f7a5c,0x3f5f8a,0x9a7a3a,0x7a5a8a,0x3f6f9a,0x5a6068,0xb06a3a,0x4a7a8a][i],sc:[1,.90,1.04,1.10,.98,1.02,1.08,.94,.90,1.06][i],fat:[1,.95,.92,1.12,1,1.08,1.2,.9,.96,1.05][i],g:['Helmet',...(i%3===0?['Kerch']:[]),...(i===3?['Stache']:[]),...(i===5||i===8?['Ribbon0']:[])],p:[480,680,520,340,440,560,320,590,640,400][i]}))];
/* ---- the clock ---- */
var MCDY={a:0,b:-1,c:0,n:0,k:''};
function mcClock(){const t=orbNow()+(MC.off||0),D=MCDY,k=orbHere()+MC.key;if(D.k!==k){D.k=k;D.b=-1;}if(!(t>=D.a&&t<D.b)){const L=dayLen(),u=MC.F.o,f=x=>orbSun(x).normalize().dot(u),st=L/120,cut=(x0,dir,up)=>{let p=f(x0);for(let i=1;i<=300;i++){const x=x0+dir*i*st,s=f(x),e=dir>0?(up?p<0&&s>=0:p>=0&&s<0):(up?p>=0&&s<0:p<0&&s>=0);if(e){let lo=dir>0?x-st:x,hi=lo+st;for(let j=0;j<12;j++){const m=(lo+hi)/2;(f(m)<0)===up?lo=m:hi=m;}return hi;}p=s;}return x0+dir*L*.5;};D.a=cut(t,-1,true);D.b=cut(t,1,true);D.c=cut(D.a+st*.5,1,false);D.n=Math.round(D.a/L);}
  const{a,b,c}=D,q=t<c?.5*(t-a)/(c-a):.5+.5*(t-c)/(b-c);return[Math.max(0,Math.min(.99999,q)),D.n];}
function mcPart(){const q=MC.q;return q<.05||q>.955?'eat':q<.23?'work':q<.29?'eat':q<.455?'work':q<.62?'eve':'sleep';}
/* ---- small steps ---- */
const mcR=(a,b)=>a+Math.random()*(b-a),mcPick=L=>L[Math.floor(Math.random()*L.length)];
const mcSpot=(k,i=0)=>(MC.sp[k]||[])[i];
/* a free place of a kind; taken until mcLeave */
function mcTake(N,k){mcLeave(N);const L=(MC.sp[k]||[]).filter(s=>!s.by);if(!L.length)return null;const s=mcPick(L);s.by=N;N.at=s;return s;}
function mcLeave(N){if(N.at){if(N.at.by===N)N.at.by=null;N.at=null;}N.sit=null;N.bed=null;}
function mcAct(N,a,o){if(N.act!==a){N.act=a;N.u=0;}if(o)Object.assign(N,o);}
function mcHold(N,...t){for(const g of MCM_ON.HandR)N.has[g]=0;for(const g of['Book','Cards','Crate'])N.has[g]=0;for(const g of t)N.has[g]=1;N.tool=t.some(g=>MCM_ON.HandR.includes(g));}
function mcTurn(N,a,dt,s=7){let d=a-N.a;d=Math.atan2(Math.sin(d),Math.cos(d));N.a+=Math.abs(d)<.02?d:d*(1-Math.exp(-dt*s));return Math.abs(d)<.06;}
function*mcDo(N,act,secs,a){if(act!=null)mcAct(N,act);let dt=0,T=secs;while(T>0){dt=yield;T-=dt;if(a!=null)mcTurn(N,a,dt);}}
/* up from a seat or a bed: a step to where one can stand */
function*mcUp(N){if(N.sit==null&&!N.bed)return;const s=N.at,o=s&&s.st||[N.x+Math.sin(N.a)*.5,N.z+Math.cos(N.a)*.5];mcLeave(N);mcAct(N,'stand');yield*mcSlide(N,o[0],o[1],.3);}
function*mcSlide(N,x,z,T,y){const x0=N.x,z0=N.z,y0=N.y,y1=y??mcFloorY(x,z);let t=0;while(t<T){t+=yield;const k=mcSm(0,T,t);N.x=x0+(x-x0)*k;N.z=z0+(z-z0)*k;N.y=y0+(y1-y0)*k+.10*Math.sin(k*Math.PI);}N.x=x;N.z=z;N.y=y1;}
/* digs himself in here, comes up there */
function*mcDive(N,x,z){N.v=0;mcAct(N,'dive');const near=MC.eye&&MC.eye.distanceTo(N.p)<30;for(let t=0,k=0;t<.68;){const dt=yield;t+=dt;if(near&&t>.2&&(k+=dt)>.05){k=0;mcChipsAt(mcV(N.x,N.z,N.y+.05,_mcC),4,0x9a7850,1.5,.05);}}N.gone=1;if(near)bolShot('foley-fabric-slide',N.p,18,.35,.8);
  yield*mcDo(N,null,Math.min(4,.5+Math.hypot(x-N.x,z-N.z)*.12));N.x=x;N.z=z;N.y=mcFloorY(x,z);mcV(x,z,N.y+.5,N.p);N.gone=0;mcAct(N,'rise');bolShot('pop-large-out',N.p,18,.22,1.1);for(let i=0;i<4;i++)mcChipsAt(mcV(N.x,N.z,N.y+.05,_mcC),4,0x9a7850,1.9,.06);yield*mcDo(N,null,.95);mcAct(N,'stand');}
/* walk to x, z, then face a */
function*mcGo(N,x,z,a,run){yield*mcUp(N);if(Math.hypot(x-N.x,z-N.z)>.25){const W=navWay(MC.nav,N.x,N.z,x,z);if(!W||N.slow>2){N.slow=0;yield*mcDive(N,x,z);}else{N.run=run?1:0;const V=(run?2.1:1.05)*(.9+.2*((N.i*37)%10)/10);mcAct(N,'walk');let st=0;
      for(let k=0;k<W.length;k++){const w=W[k],last=k===W.length-1;for(;;){const dt=yield;const dx=w[0]-N.x,dz=w[1]-N.z,d=Math.hypot(dx,dz);if(d<(last?.05:.16))break;let vx=dx/d,vz=dz/d,go=V*Math.min(1,last?d*3+.25:1);
          /* others in the way: round them; you: wait, then jump */for(const M of MCW.L){if(M===N||M.gone)continue;const ex=N.x-M.x,ez=N.z-M.z,e=Math.hypot(ex,ez);if(e<.62&&e>.001&&-(ex*vx+ez*vz)>0){const s=(.62-e)*2.2,sd=(ex*vz-ez*vx)>=0?1:-1;vx+=vz*sd*s+ex/e*s*.4;vz+=-vx*sd*s*.6+ez/e*s*.4;}}
          if(N.ld<.75&&N.look){const ex=N.look[0]-N.x,ez=N.look[1]-N.z;if(ex*vx+ez*vz>0){go=0;N.wt=(N.wt||0)+dt;if(N.wt>.5&&!N.re&&(N.jt||0)<MC.t){N.jt=MC.t+9;N.re={act:'jump',t:.7};bolShot('drg-bark',N.p,14,.25,2.2);}if(N.wt>1.6){vx=ez;vz=-ex;go=V*.6;}}}else N.wt=0;
          const l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;const nx=N.x+vx*go*dt,nz=N.z+vz*go*dt,G=MC.nav,q=navK(G,nx,nz);if(q>=0&&G.ok[q]||last&&d<.6||!G.ok[navK(G,N.x,N.z)]){N.x=nx;N.z=nz;}else{N.x+=dx/d*go*dt*.5;N.z+=dz/d*go*dt*.5;}
          N.v+=(go-N.v)*Math.min(1,dt*8);N.ph+=N.v*dt*(N.run?.5/.46:.6/.34)/N.sc;N.y+=(mcFloorY(N.x,N.z)-N.y)*Math.min(1,dt*10);mcTurn(N,Math.atan2(vx,vz),dt,8);st=go<.05?st+dt:Math.max(0,st-dt*.3);N.tt=(N.tt||0)+dt;if(st>7||N.tt>90){N.tt=0;N.v=0;yield*mcDive(N,x,z);k=W.length;break;}}}
      N.tt=0;N.v=0;N.run=0;mcAct(N,'stand');}}
  if(a!=null)for(let i=0;i<60;i++)if(mcTurn(N,a,yield,9))break;}
/* sit down on a place */
function*mcSitAt(N,s,h,act){const st=s.st||(s.st=mcFreeBy(s,.75));yield*mcGo(N,st[0],st[1]);s.by=N;N.at=s;mcAct(N,'stand');yield*mcSlide(N,s.x,s.z,.35,s.y-h);N.a=s.a;N.sit=h;mcAct(N,act||'sit');}
/* a free spot to stand beside a seat */
function mcFreeBy(s,r){const G=MC.nav;let b=null,bd=9;for(const rr of[r,r*.7,r*1.4])for(let i=0;i<16;i++){const a=s.a+i*Math.PI/8,x=s.x+Math.sin(a)*rr,z=s.z+Math.cos(a)*rr,k=navK(G,x,z);if(k<0||!G.ok[k]||Math.abs(G.y[k]-(s.fy??G.y[k]))>.2)continue;const d=Math.min(i,16-i)*.1+Math.abs(rr-r);if(d<bd){bd=d;b=[x,z];}}return b||[s.x,s.z];}
/* ================= the miners ================= */
/* jobs: [x, z, heading, what, tool] */
var MCJ=()=>MC.jobs||(MC.jobs=[...(MC.sp.dig||[]).map(s=>[s.x,s.z,s.a,'dig','Pick']),...(MC.sp.coal||[]).map(s=>[s.x,s.z,s.a,'shovel','Shovel']),...(MC.sp.spike||[]).map(s=>[s.x,s.z,s.a,'hammer','Hammer'])]);
function*mcWorkday(N){const P=mcPart(),r=Math.random(),J=MCJ().filter(j=>!j.by);
  if(r<.42&&J.length){const j=mcPick(J);j.by=N;try{mcHold(N,j[4]);yield*mcGo(N,j[0],j[1],j[2]);for(let k=0;k<3&&mcPart()===P;k++){yield*mcDo(N,j[3],mcR(9,16),j[2]);mcAct(N,'stand');yield*mcDo(N,'stand',mcR(1,3));}}finally{j.by=null;}}
  else if(r<.62){/* a crate from here to there */const A=mcPick(MC.sp.load||[]),B=mcPick((MC.sp.load||[]).filter(q=>q!==A));if(A&&B){mcHold(N);yield*mcGo(N,A.x,A.z,A.a);yield*mcDo(N,'bow',1.4);mcHold(N,'Crate');yield*mcGo(N,B.x,B.z,B.a);yield*mcDo(N,'bow',1.2);mcHold(N);}else yield*mcDo(N,'stand',2);}
  else if(r<.86){/* down the shaft: the short way */const L=mcSpot('shift');mcHold(N,'Pick');if(L){yield*mcGo(N,L.x+mcR(-.5,.5),L.z+mcR(-.4,.4));mcAct(N,'dive');yield*mcDo(N,null,.68);N.gone=1;mcHold(N);yield*mcDo(N,null,mcR(18,45));N.gone=0;mcAct(N,'rise');yield*mcDo(N,null,.95);mcHold(N,'Crate');const B=mcPick(MC.sp.load||[L]);yield*mcGo(N,B.x,B.z,B.a);yield*mcDo(N,'bow',1.2);mcHold(N);}}
  else if(r<.95){mcHold(N,'Broom');for(let i=0;i<3&&mcPart()===P;i++){yield*mcGo(N,mcR(-5,5),mcR(-2,6));yield*mcDo(N,'sweep',mcR(5,9));}mcHold(N);}
  else{const L=mcSpot('latrine');mcHold(N);if(L){yield*mcGo(N,L.x,L.z,L.a);yield*mcDo(N,'hop',mcR(8,14),L.a);}}}
function*mcMeal(N){mcHold(N);const s=mcTake(N,'eat');if(!s){yield*mcGo(N,mcR(-3,3),mcR(-1,3));yield*mcDo(N,'stand',5);return;}yield*mcSitAt(N,s,.44,'eat');while(mcPart()==='eat')yield*mcDo(N,'eat',3);yield*mcUp(N);}
function*mcEvening(N){mcHold(N);const r=Math.random();if(r<.45){const s=mcTake(N,'fire');if(s){yield*mcSitAt(N,s,.42,'sit');const h=!MCW.L.some(M=>M!==N&&M.has.Harp)&&Math.random()<.5;mcHold(N,h?'Harp':'Mug');yield*mcDo(N,h?'harp':'sit',mcR(25,45));mcHold(N);yield*mcUp(N);return;}}
  if(r<.8){const s=mcTake(N,'card');if(s){yield*mcSitAt(N,s,.44,'cards');mcHold(N,'Cards');yield*mcDo(N,'cards',mcR(30,60));mcHold(N);yield*mcUp(N);return;}}
  yield*mcGo(N,mcR(-6,6),mcR(-3,7));yield*mcDo(N,'stand',mcR(4,9));}
function*mcNight(N){mcHold(N);yield*mcDo(N,'stand',mcR(0,8));const s=mcTake(N,'bunk');if(!s){yield*mcDo(N,'doze',10);return;}const x=s.x+Math.sin(s.a)*1.45,z=s.z+Math.cos(s.a)*1.45;s.st=[x,z];yield*mcGo(N,x,z,s.a+Math.PI);s.by=N;N.at=s;yield*mcSlide(N,s.x,s.z,s.lv?.7:.45,s.y-.4);N.y=mcFloorY(x,z);N.bed=s;N.has.Helmet=0;mcAct(N,'lie');while(mcPart()==='sleep')yield*mcDo(N,'lie',2);yield*mcDo(N,'lie',mcR(0,7));N.has.Helmet=1;yield*mcUp(N);}
/* ================= the others: posts ================= {what they do there, for how long} */
var MCPOST={
 foreman:[['desk','write',.46,'Pen',30],['boardF','book',null,'Book',16],['desk','book',.46,'Book',20]],assayer:[['assayer','polish',null,'',22],['assayer','book',null,'Book',14],['assayer','stand',null,'',8]],
 smith:[['smith','hammer',null,'Hammer',18],['smith','stand',null,'Hammer',5],['bench','wrench',null,'Wrench',12]],cole:[['coal0','shovel',null,'Shovel',14],['cole','stand',null,'',10],['cole','wrench',null,'Wrench',8]],
 cook:[['pot','stir',null,'Ladle',24],['cook','polish',null,'',12],['cook','stand',null,'Ladle',6]],curator:[['curator','book',null,'Book',24],['curator','polish',null,'',9],['bones','book',null,'Book',10]],
 grandpa:[['gramps','sit',.42,'Mug',30],['gramps','harp',.42,'Harp',22]],tilda:[['tilda','wrench',null,'Wrench',16],['tilda','stand',null,'Wrench',7],['tilda','book',null,'Book',9]],soapy:[['soapy','polish',null,'',16],['soapy','sweep',null,'Broom',12],['soapy','stand',null,'',6]]};
function*mcPostDay(N){const P=MCPOST[N.id];if(mcPart()==='sleep'&&N.id!=='cole'){const s=mcSpot(P[0][0]);mcHold(N);if(P[0][2]!=null)yield*mcSeat(N,s,P[0][2],'doze');else yield*mcGo(N,s.x,s.z,s.a);while(mcPart()==='sleep')yield*mcDo(N,N.ld<4.5?(N.sit!=null?'sit':'stand'):'doze',.5);return;}
  const e=P[N.pk=((N.pk??-1)+1)%P.length],s=mcSpot(e[0]);if(!s){yield*mcDo(N,'stand',5);return;}mcHold(N);if(e[2]!=null)yield*mcSeat(N,s,e[2],e[1]);else yield*mcGo(N,s.x,s.z,s.a);mcHold(N,...(e[3]?[e[3]]:[]));yield*mcDo(N,e[1],e[4]*mcR(.8,1.2),s.a);}
function*mcSeat(N,s,h,act){if(N.sit!=null&&N.at===s){mcAct(N,act);return;}yield*mcSitAt(N,s,h,act);}
/* ================= the crew, every frame ================= */
function mcCrew(){MCW.L=MCREW.map((d,i)=>{const N={...d,i,x:0,z:0,y:0,a:0,v:0,ph:Math.random(),act:'stand',u:0,has:{},p:new THREE.Vector3(),ld:99,s:null,re:null,hy:0,hx:0,bl:Math.random()*3};for(const g of d.g)N.has[g==='Ribbon0'?'Ribbon':g]=1;if(d.g.includes('Ribbon0')){N.has.Ribbon=0;}const c=new THREE.Color(d.c);MCW.H.tint(i,i*1.37,[c.r*1.15,c.g*1.15,c.b*1.15]);return N;});MCW.by={};for(const N of MCW.L)MCW.by[N.id]=N;MC.jobs=null;MCW.fresh=true;for(const k in MC.sp)for(const s of MC.sp[k])s.by=null;}
MC.wipe=MC.wipe||[];MC.wipe.push(()=>{MCW.L=[];MCW.by={};});
/* on arrival everybody is already at it */
function mcScatter(){MCW.fresh=false;MC.q=mcClock()[0];const p=mcPart();for(const N of MCW.L){N.gone=0;mcLeave(N);N.s=null;N.sit=null;const P=MCPOST[N.id];if(P){const s=mcSpot(P[0][0]);if(s){const q=s.st||(s.st=P[0][2]!=null?mcFreeBy(s,.75):[s.x,s.z]);N.x=q[0];N.z=q[1];N.a=s.a;}}else if(p==='sleep'||p==='eat'){const L=(MC.sp[p==='eat'?'eat':'bunk']||[]).filter(s=>!s.by),s=L[N.i%Math.max(1,L.length)];if(s){const q=p==='eat'?mcFreeBy(s,.75):[s.x+Math.sin(s.a)*1.45,s.z+Math.cos(s.a)*1.45];N.x=q[0];N.z=q[1];}}else{for(let i=0;i<30;i++){const x=mcR(-13,13),z=mcR(-10,12),k=navK(MC.nav,x,z);if(MC.nav.ok[k]===2){N.x=x;N.z=z;break;}}N.a=mcR(0,6.28);}N.y=mcFloorY(N.x,N.z);mcV(N.x,N.z,N.y+.5,N.p);}}
MC.late.push(on=>{if(on)MCW.fresh=true;});
MC.life.push((dt,t)=>{const H=MCW.H;if(!H||!MCW.L.length)return;if(MW.inT||MC.away){H.im[0].m.visible=H.im[1].m.visible=MCW.ink.visible=false;return;}if(MCW.fresh)mcScatter();dt=Math.min(.05,dt);MC.q=mcClock()[0];
  const eye=MC.eye=camera.position,me=fp&&!fp.inRocket&&!flight?mcXZ(fp.p,MC.me||(MC.me=[0,0])):null,my=fp?fp.y||0:0,k=MCW.L.length;if(MCW.cheer>0)MCW.cheer-=dt;
  for(const N of MCW.L){const d=me?Math.hypot(me[0]-N.x,me[1]-N.z)+Math.abs(my-N.y)*.5:99;N.ld=d;N.look=d<4.2?me:null;const far=eye.distanceTo(N.p)>70;
    if(N.tk){/* talking with you */mcTurnTo(N,me,dt);if(N.act!=='talk'&&N.act!=='lie'){N.b4=N.act;mcAct(N,'talk');}N.u+=dt;}
    else if(N.re){if(!N.re.on){N.re.on=1;N.b4=N.act;mcAct(N,N.re.act);}N.u+=dt;if(N.re.face)mcTurnTo(N,me,dt);if((N.re.t-=dt)<=0){mcAct(N,N.b4||'stand');N.re=null;}}
    else{N.u+=dt;if(N.b4&&N.act==='talk'){mcAct(N,N.b4);N.b4=null;}if(!N.s)N.s=N.m?(()=>{const p=mcPart();return p==='work'?mcWorkday(N):p==='eat'?mcMeal(N):p==='eve'?mcEvening(N):mcNight(N);})():mcPostDay(N);let r;try{r=N.s.next(dt);}catch(e){console.error('mole',N.id,e);r={done:true};}if(r.done)N.s=null;
      /* a wave when you come by */if(d<3.4&&d>1&&!N.gone&&!N.shutt&&(N.wv||0)<t&&['stand','walk','sweep','polish','book','sit'].includes(N.act)&&!N.has.Crate){N.wv=t+70+Math.random()*60;N.re={act:'wave',t:2,face:N.sit==null};}}
    if(!far||N.gone)mcPose(N,dt,t);}
  mcFlushCrew(eye);mcChipTick(dt);});
function mcTurnTo(N,me,dt){if(!me||N.sit!=null||N.act==='lie')return;mcTurn(N,Math.atan2(me[0]-N.x,me[1]-N.z),dt,6);}
/* a big find: hats in the air */
function mcCheer(){if(!MCW.L.length)return;for(const N of MCW.L)if(!N.gone&&!N.tk&&N.act!=='lie'&&N.act!=='dive'&&N.act!=='rise')N.re={act:'cheer',t:2.6+Math.random()*1.2,face:N.sit==null};bolShot('bol-cheer',mcV(0,0,1,_mcC),45,.55,1.15);}
window.mcCheer=mcCheer;
/* you bump into them */
{const c0=cavePen;cavePen=function(d,y){let q=c0(d,y);if(MC.on&&MCW.L.length&&y!=null&&y<4&&!MW.inT)for(const N of MCW.L){if(N.gone||N.act==='lie'||N.ld>3)continue;const l=N.p.length(),r=Math.hypot(d.x/d.length()-N.p.x/l,d.y/d.length()-N.p.y/l,d.z/d.length()-N.p.z/l)*MINE_R;if(r<.42)q=Math.max(q,.42-r);}return q;};}
