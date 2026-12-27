/* ---------- your recruits come alive (13f5b, on top of 13f5) ----------
   Those who come along duck when somebody winds up near them, get knocked on their behinds ('sat': stars, 8 s; a right click or the other one pulls them up, then they throw faster for a while: E.brv), fetch what lies about, cheer when a squad is beaten, and
   once every four minutes one of them keeps you on your feet (his canteen, when you'd be knocked out).
   Helmets: beat enough of a kind (S.kl[role]) and there's one to spare; HATS = the kinds, chosen in Recruits (m.hat). Each is a look of its own in SPX.K ('rec_<id>'), the shapes are the soldiers'. */
{
const V=()=>new THREE.Vector3(),S=Math.sin,rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=L=>L[Math.floor(Math.random()*L.length)],_a=V(),_b=V();
const HATS=[['','Plain cap'],['hop','Hoplite',{helm:'cor',crest:'fore',cr:0x3a7ac0,ct:0x1c3a60},25],['vet','Veteran',{helm:'chal',crest:'plume',cr:0x3a7ac0,ct:0x1c3a60},15],['swd','Horned',{helm:'chal',crest:'horns'},12],['bow','Hood',{helm:'hood'},20],['fat','Pot',{helm:'boe'},8],['cap','Captain',{helm:'cor',crest:'trans',cr:0xf4ead0,ct:0x2a5f9a},6]];
/* the soldiers' looks (13zx-sparta) come later in the page: made at the first landing */const hats=()=>{if(SPX.K.rec_hop||!SPX.K.rec)return;for(const[id,,o]of HATS)if(id){const k='rec_'+id;SPX.K[k]={...SPX.K.rec,def:null,...o,key:k};WZN[k]=WZN.rec;}};
const kl=()=>{const s=PW.S('sparta');return s.kl||(s.kl={});},has=h=>!h[0]||CREATIVE||(kl()[h[0]]||0)>=h[3];
const with1=()=>SP.list.filter(E=>E.fol!=null&&!E.gone);
const bad=new Set(['wind','lunge','leap','belly','bash']);
const say=(E,L,k=.6)=>wzSay(E,pick(L),k);
/* ---- what he does ---- */
const life=(t0,o)=>function(E,dt,near,dc){const C=WZ.C;
  if(E.brv>0){E.brv-=dt;E.cool-=dt;}
  if(E.st==='sat'||E.st==='duck'){E.t+=dt;E.sp=0;if(E.alt>0){E.fallV-=14*dt;E.alt=Math.max(0,E.alt+E.fallV*dt);}
    if(E.st==='sat'){/* the other one comes to help */const H=with1().find(F=>F!==E&&F.st==='idle');if(H&&E.t>2&&wzDist(H.p,E.p)<2.2)up(E,H);else if(H&&E.t>1.5)H.aid=E;}
    if(E.t>(E.st==='sat'?8:.75))wzGo(E,'idle');if(near)spPose(E,dt,0);return false;}
  if(E.fol==null)return t0(E,dt,near,dc);
  /* danger close by */if(near&&E.st==='idle'&&(E.dg=(E.dg||0)-dt)<0){E.dg=.12;for(const F of SP.list){if(F.ally||F.dead||F.gone||!bad.has(F.st))continue;const d=wzDist(F.p,E.p);if(F.st==='lunge'||F.st==='belly'||F.st==='leap'||F.st==='bash'){if(d<1.5&&!(E.brv>0)&&(E.sn9||0)<WZ.t&&Math.random()<.35){sit(E,F);break;}}else if(d<5&&(E.dk||0)<WZ.t&&Math.random()<.5){E.dk=WZ.t+rnd(6,3);wzGo(E,'duck',.75);if(Math.random()<.3)say(E,['Duck!','Eek!','Not the face!']);break;}}}
  if(E.st==='idle'&&C.out){const to=E.aid&&E.aid.st==='sat'&&!E.aid.gone?E.aid.p:null;if(!to)E.aid=null;
    /* nobody about: he fetches what lies round here */let g=null;if(!to&&!calm(E.p)){E.get=null;}else if(!to&&C.me&&C.vel.length()<4){let b=13;if(!E.get||!(WZ.pk||[]).includes(E.get)||E.get.fly){E.get=null;if((E.gt=(E.gt||0)-dt)<0){E.gt=.5;for(const q of WZ.pk||[]){if(q.fly||q.t<1||q.k==='can'||q.by9&&q.by9!==E||q.k==='canteen'&&WZG.tank>wzMax()*.96)continue;const d=wzDist(_a.copy(q.p).normalize(),E.p);if(d<b&&wzDist(_a,C.me)<16){b=d;E.get=q;}}if(E.get)E.get.by9=E;}}g=E.get;}
    const u=to||(g&&_b.copy(g.p).normalize());if(u){const d=wzToward(E.p,u,_a);if(d<(to?1.4:.7)){if(g){g.fly=.01;E.get=null;if(Math.random()<.25)say(E,['Found something!','Finders, givers!','Here, boss!']);}E.sp=0;}else{const v=Math.min(5.2,1.6+d);wzSteer(E,_a.clone(),v,dt,8);E.sp=v;E.ph+=dt*v*3.2;E.t+=dt;if(near)spPose(E,dt,v);return false;}}}
  return t0(E,dt,near,dc);};
const calm=p=>!SP.list.some(E=>!E.dead&&!E.ally&&!E.gone&&E.mode==='chase'&&wzDist(E.p,p)<24);
const sit=(E,F)=>{E.kv&&E.kv.addScaledVector(F.h,2);E.sn9=WZ.t+16;wzGo(E,'sat',9);wzFoeSnd(E.api.pos(),'impact-medium-soft',.6,1.1,34);WZ.say=0;say(E,['Ow! My good side!','I\'m fine! Sitting!','Which way is up?'],1);};
const up=(E,H)=>{wzGo(E,'cheer',1);E.brv=12;if(H)H.aid=null;wzFoeSnd(E.api.pos(),'whoosh-fast-soft',.4,1.2,26);WZ.say=0;say(E,['Thanks! Where were we?','Up again!','Now I\'m cross!'],1);};
{const f0=window.wzFriend;window.wzFriend=function(o){hats();const h=o.man&&o.man.hat,ok=h&&SPX.K['rec_'+h],E=f0(ok?{...o,role:'rec_'+h}:o);if(ok)E.role='rec';if(E.role==='rec')E.tick=life(E.tick,o);return E;};}
/* the shapes of the helmets they wear are made during the flight */
{const j0=window.wzJobs;window.wzJobs=L=>{j0(L);hats();for(const m of wzMen())if(m.hat&&SPX.K['rec_'+m.hat])for(const l of[1,undefined,2])L.push(()=>spxPupGeo('rec_'+m.hat,'lambda',l));};}
/* ---- how it looks ---- */
{const h0=window.wzPose;window.wzPose=function(E,P,dt,sp,T,sT,wT,m,o,G){if(!E.ally||E.st!=='sat'&&E.st!=='duck')return h0(E,P,dt,sp,T,sT,wT,m,o,G);const s=E.st,t=E.t;let r;
  if(s==='sat'){E.st='rec2';E.t=Math.min(t,.8+.1*S(t*3));r=h0(E,P,dt,0,T,sT,wT,m,o,G);if(t>7.4){const k=Math.min(1,(t-7.4)/.5);T.by*=1-k;T.fz*=1-k;T.gz*=1-k;}}
  else{E.st='idle';r=h0(E,P,dt,0,T,sT,wT,m,o,G);const k=Math.min(1,t*9)*Math.min(1,(.75-t)*6);T.by-=.30*k;T.lx+=.35*k;T.hx+=.45*k;P.H(T,1,.24,.55,.10);P.H(T,-1,.24,.55,.10);wT[0]=-1.5;T.lid=1.05*k;T.br=1.2;T.fy+=.02*Math.abs(S(t*30));}
  E.st=s;E.t=t;return r;};}
/* ---- what counts ---- */
WZ.on('down',E=>{const r=E.role0||E.role;if(E.ally||!WZN[r])return;const K=kl(),h=HATS.find(h=>h[0]===r);K[r]=(K[r]||0)+1;if(h&&K[r]===h[3]&&wzMen().length){PW.card({t:'A helmet to spare',n:h[1],ic:wzIc('men'),gets:['For your recruits'],secs:3});}});
WZ.on('squad',()=>{for(const E of with1())if(E.st==='idle'&&wzDist(E.p,WZ.C.me||E.p)<20){wzGo(E,'cheer',rnd(1.8,1));if(Math.random()<.6)say(E,['We did it!','Did you see me?','And stay wet!','Hip hip!','That one was mine!']);}});
/* ---- not today, boss ---- */
{const d0=hpDown;hpDown=function(){if(!VIT.down&&state&&state.sparta&&!WF.arena){const E=with1().find(E=>E.st!=='sat'&&wzDist(E.p,fp.p)<16);if(E&&PW.every('sparta','notoday',240)){profile.hp=Math.round(hpMax()*.4);VIT.inv=Math.max(VIT.inv||0,1.6);WZG.tank=wzMax();wzGo(E,'cheer',1.2);WZ.say=0;say(E,['Not today, boss!','Drink! Quick!','Up you get!'],1);wzFoeSnd(null,'bol-sip',.6);wzBurst(fp.p.clone().multiplyScalar(R+1),fp.p.clone(),{big:1.2});PW.card({t:E.nm||'Your recruit',n:'Not today, boss!',gets:['Back on your feet'],ic:wzIc('men'),secs:2.6});return;}}return d0();};}
/* pull him up */
{const n0=window.wzBring;window.wzBring=()=>{n0();PW.spot('sparta',{id:'up',at:()=>{const E=with1().find(E=>E.st==='sat');return E?E.p.clone().multiplyScalar(R+.8):new THREE.Vector3(0,1e5,0);},r:2.4,t:'Your recruit',a:'Help up',on:()=>with1().some(E=>E.st==='sat'),use(){const E=with1().find(E=>E.st==='sat');if(E)up(E);}});};}
/* ---- the Recruits page: which helmet ---- */
window.wzHat=(i)=>{const m=wzMen()[i];if(!m)return;const L=HATS.filter(has),k=L.findIndex(h=>h[0]===(m.hat||''));m.hat=L[(k+1)%L.length][0];PW.save();wzBring();};
/* the next helmet he has none of yet: its name (look=1), or it's his (13f9h) */window.wzHatGift=look=>{const K=kl(),h=HATS.find(h=>h[0]&&!has(h));if(!h||!wzMen().length)return'';if(!look){K[h[0]]=Math.max(K[h[0]]||0,h[3]);PW.save();}return h[1];};
window.wzHatN=m=>(HATS.find(h=>h[0]===(m.hat||''))||HATS[0])[1];
}
