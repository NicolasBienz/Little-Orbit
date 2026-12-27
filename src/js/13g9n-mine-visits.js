/* ---------- no two shifts alike (13g9n) ----------
   Where which ore lies: the stones stay where 13g2 put them, but the kinds change places among the untouched veins of a level (never the lode or the gold behind a plug), so a level holds as much of everything as before.
   MSM.way: 'home' as 13g2 laid them, 'seams' (each side of the level has its own ore), 'mixed'. Once on landing and again when he comes back down after 3 minutes or more (MSM_REST); the gas on Levels 1 and 2 moves too (MSM.gasGo).
   Small finds: they share the glowing vein's turn (13g9l asks mgvPick), never the same twice in a row:
     glow   the glowing vein (13g9l)
     nest   geodes sit in a vein: two of them, they fall out with its last stone
     gas    gas hisses out in front of a vein: burn it (drill, dynamite) or wait MSM_GAS seconds; every stone behind it then gives one piece more (up to MSM_MORE)
     thief  a crystal crab runs past with ore of the next level: catch it
     bone   something of the museum that still lies on this level comes to light near you (no new find, only a new place)
     sack   somebody's lost sack: MSM_SACK pieces of the level's ore, right click
   Each is worth no more than a glowing vein was for the same minutes (small ones come quicker, MSM_WAIT, and are worth less).
   Rushes (13g5): Q.k 'two' double ore · 'soft' the stones break in half the blows · 'geo' the stones hide geodes.
   Test: msmDev('nest') starts one at once; MSM.next=['gas'] sets what comes. */
var MSM={way:'',a:null,k:'',last:'glow',next:[],t:0,up:0,n:0};
const MSM_REST=180,MSM_GAS=40,MSM_MORE=8,MSM_SACK=7,MSM_LIFE=150,MSM_WAIT=[105,50];
{const V=()=>new THREE.Vector3(),a=V(),b=V(),me=V(),near=()=>me.copy(fp.p).multiplyScalar(R+fp.y+1);
 const rnd=Math.random,any=L=>L[Math.floor(rnd()*L.length)];
 /* ---- the ores change places ---- */
 const free=(v,lv)=>!v.lode&&!v.glow&&!v.gone&&v.o===MN_ORE[v.ore]&&!(lv===1&&v.ore==='gold')&&!v.L.some(l=>l.hp<l.hp0);
 function lay(L,lv,way){const A=L.filter(v=>free(v,lv));if(A.length<4)return;const O=A.map(v=>v.ore0||(v.ore0=v.ore));if(way==='seams'){const x=V().randomDirection().addScaledVector(A[0].up,-.2),c=A.reduce((s,v)=>s.add(v.c),V()).divideScalar(A.length),[p,q]=basisAt(c.clone().normalize()),t0=rnd()*6.283;/* round the level like slices of a cake */
   const an=v=>(Math.atan2(b.copy(v.c).sub(c).dot(q),b.dot(p))+t0+12.566)%6.283;A.sort((s,t)=>an(s)-an(t));const K=[...new Set(O)].sort(()=>rnd()-.5);O.sort((s,t)=>K.indexOf(s)-K.indexOf(t));}
  else if(way==='mixed')for(let i=O.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[O[i],O[j]]=[O[j],O[i]];}
  A.forEach((v,i)=>{v.ore=O[i];v.o=MN_ORE[v.ore];for(const l of v.L)l.hp=l.hp0=mnHp(v.o,l.r);});}
 const pickWay=()=>MSM.way=any(['home','seams','seams','mixed'].filter(w=>w!==MSM.way));
 {const v0=mnVeins;mnVeins=function(M,lv){const L=v0(M,lv),S=mnS().mv||{},now=Date.now();if(lv<4){if(!MSM.way)pickWay();const T=L.filter(v=>!(S[v.id]&&now-S[v.id]<MN_BACK));lay(T,lv,MSM.way);}return L;};}
 function shuffle(){pickWay();for(const lv of[1,2,3]){const L=MND.v[lv],I=MND.im[lv];if(!L||!L.length||!I||MGV.v&&MGV.v.lv===lv||MSM.v&&MSM.v.lv===lv)continue;const O=L.map(v=>v.ore);lay(L,lv,MSM.way==='home'?'mixed':MSM.way);if(L.some((v,i)=>v.ore!==O[i]))I.at.set(1e9,0,0);}MSM.gasGo=1;}
 /* gas of Levels 1 and 2: another passage each time */
 function gasMove(lv){for(const s of MNR.st){if(s.lv!==lv||s.k!=='gas'||s.tmp||s.s||s.fz>0)continue;let n=null;for(let i=0;i<12&&!n;i++){const v=any(MND.v[lv]||[]);if(!v||v.big||v.lode)continue;const p=v.foot,d=p.clone().normalize();if(p.distanceTo(near())<14||d.angleTo(MN.ax)*p.length()<8||MNR.st.some(q=>q!==s&&q.lv===lv&&q.p.distanceTo(p)<6.5)||(MN.L[lv].plugs||[]).some(q=>q.p.distanceTo(p)<4))continue;n={p:p.clone(),d};}
   if(n){s.p=n.p;s.up=n.d;s.Q=new THREE.Quaternion().setFromUnitVectors(_mxy,n.d);if(s.o){s.o.position.copy(s.p);s.o.quaternion.copy(s.Q);}}}}
 /* ---- small finds ---- */
 const say=(t,ic)=>{mnHudSay(t);mnSnd('lum-gliss',{g:.3,rate:.8});},
 veins=(m,M)=>(MND.v[MN.lv]||[]).filter(v=>{if(!free(v,MN.lv)||!mnPickOk(v.o))return false;const d=v.c.distanceTo(near());return d>m&&d<M;}),
 /* a dry place you can walk to */
 spot=(m,M)=>{for(let i=0;i<40;i++){const n=mnNook(MN.lv,rnd,[]);if(!n)return null;const d=n.p.distanceTo(near());if(d<m||d>M||MNR.st.some(s=>s.lv===MN.lv&&s.p.distanceTo(n.p)<3.4)||MNF.L.some(F=>F.lv===MN.lv&&!F.got&&F.p.distanceTo(n.p)<2)||(MN.L[MN.lv].plugs||[]).some(q=>!mnOpened(q.id)&&mnBeyond(state.mine,q,n.p.clone().addScaledVector(n.d,1))))continue;return n;}return null;},
 host=()=>MN.lv===1?MW.g1:MN.g[MN.lv];
 const nestO=()=>mnKit('msmnest',K=>{/* two halves of stone, open towards you, crystals in them */const c=bm(BM.rock,0x8a7a72),l=bm(BM.rock,0xe8d8f4),g=bm(BM.glow,0xb07aff),h=bm(BM.glow,0xe0c4ff);for(const[x,y,s]of[[-.22,-.04,1],[.24,.12,.84]]){K.push();K.mv(x,y,-.04);K.rx(Math.PI/2);K.sc(s);K.lathe([[.001,-.06],[.12,-.04],[.20,.04],[.235,.16],[.225,.21],[.19,.215]],18,c,{cap:0});K.lathe([[.19,.215],[.165,.19],[.12,.09],[.001,.06]],18,l,{cap:0});for(let i=0;i<11;i++){const t=i*2.4,q=i?.045+.011*i:0,e=.22-.35*q;K.tube([[Math.cos(t)*q,.06,Math.sin(t)*q],[Math.cos(t)*q*.75,e*.75,Math.sin(t)*q*.75],[Math.cos(t)*q*.6,e,Math.sin(t)*q*.6]],[[.026,.026],[.024,.024],[.003,.003]],6,i%3?g:h);}K.pop();}});
 const START={
  nest(){const v=any(veins(8,30));if(!v)return false;const o=nestO();o.position.copy(v.c).addScaledVector(v.n,.16);o.quaternion.setFromUnitVectors(a.set(0,0,1),v.n);host().add(o);MSM.v=v;MSM.o=o;say('Geodes in the wall');return true;},
  gas(){const v=any(veins(8,28).filter(v=>!v.big&&v.foot.clone().normalize().angleTo(MN.ax)*v.foot.length()>9));if(!v||MNR.st.some(s=>s.lv===v.lv&&s.p.distanceTo(v.foot)<6))return false;const up=v.foot.clone().normalize(),s=MSM.g={k:'gas',tmp:1,lv:v.lv,p:v.foot.clone(),up,q:v.foot.clone(),h:3,id:'msm',s:0,t:0,sd:rnd()*6,g:host(),Q:new THREE.Quaternion().setFromUnitVectors(_mxy,up)};MNR.st.push(s);MSM.v=v;MSM.more=MSM_MORE;MSM.gt=MSM_GAS;mnSnd('lum-hiss',{g:.6,rate:.7});say('Gas out of the wall');return true;},
  thief(){const n=spot(6,13);if(!n||!MNF.crabs)return false;const lv=MN.lv;if(MNF.Cl!==lv||!MNF.C)MNF.C=[];MNF.Cl=lv;const m=spot(12,26);if(!m)return false;const i=MNF.C.length>4?4:MNF.C.length,k=any(MN_MIX[lv+1].filter(q=>MN_ORE[q].lv===lv+1))||any(MN_MIX[lv]);
   MNF.C[i]={d:n.d.clone(),y:n.p.length()-R,h:m.d.clone(),hy:m.p.length()-R,f:basisAt(n.d)[0].clone(),v:0,ph:0,t:26,s:2,go:null,k,hid:0,tmp:1,n:4};MSM.c=MNF.C[i];mnSnd('an-peep',{rate:1.5,g:.3});say('Ore thief!');return true;},
  bone(){const L=MNF.L.filter(F=>!F.got&&F.lv===MN.lv&&F.p.distanceTo(near())>14);if(!L.length)return false;const n=spot(9,24);if(!n)return false;const F=any(L);F.p.copy(n.p);F.d.copy(n.d);F.c.copy(n.p).addScaledVector(n.d,.32);F.G.position.copy(n.p);F.G.quaternion.setFromUnitVectors(_mxy,n.d);F.G.rotateY(rnd()*6.28);MSM.F=F;mnSnd('impact-deep-hard',{rate:1,g:.4});for(let i=0;i<8;i++)mnPuff(F.c,F.d,0xb8aa96,.12+.1*rnd(),1.4);say('Something came loose');return true;},
  sack(){const n=spot(9,26);if(!n)return false;const o=mnKit('msmsack',K=>{const c=bm(BM.fabric,0xc8a878);K.lathe([[.001,0],[.24,0],[.32,.10],[.33,.24],[.24,.40],[.11,.49],[.09,.53],[.17,.63],[.001,.58]],20,c);K.ring(.105,.026,bm(BM.fabric,0x8a5a34),{y:.51,n:14,seg:6});for(const[x,z,r]of[[.36,.12,.07],[.30,.26,.055],[-.34,.16,.06]])K.rock(x,r*.7,z,r,bm(BM.rock,0x9a8478));});o.position.copy(n.p);o.quaternion.setFromUnitVectors(_mxy,n.d);host().add(o);MSM.s={p:n.p.clone(),d:n.d.clone(),c:n.p.clone().addScaledVector(n.d,.35)};MSM.o=o;say('A lost sack');return true;}};
 function stop(){if(MSM.o&&MSM.o.parent)MSM.o.parent.remove(MSM.o);if(MSM.g){const i=MNR.st.indexOf(MSM.g);if(i>=0)MNR.st.splice(i,1);if(MSM.g.o&&MSM.g.o.parent)MSM.g.o.parent.remove(MSM.g.o);}if(MSM.c&&MNF.C){const i=MNF.C.indexOf(MSM.c);MSM.c.k=null;MSM.c.tmp=0;MSM.c.n=0;if(MSM.c.q)MSM.c.q.visible=false;if(MSM.lv===1&&i>=0){/* none live up here */MNF.C.splice(i,1);MNF.crabs.set(i,_mfm.makeScale(0,0,0));MNF.crabs.flush(camera.position,9,34);}}Object.assign(MSM,{k:'',v:null,o:null,g:null,s:null,c:null,F:null,t:0,more:0});}
 function go(k){if(MSM.k)stop();if(!(MN.lv>0&&MN.lv<4))return false;if(!START[k]())return false;MSM.k=k;MSM.t=0;MSM.lv=MN.lv;MSM.last=k;MSM.n++;return true;}
 /* the glowing vein's turn: what it is this time. Gives the seconds to the next one, 0 if nothing could be started */
 mgvPick=function(glow){if(MSM.k)return 0;let K=MSM.next.length?[MSM.next[0]]:['glow','glow',...Object.keys(START)].filter(k=>k!==MSM.last).sort(()=>rnd()-.5);for(const k of K){if(k==='glow'?glow():go(k)){MSM.last=k;MSM.next.shift();return k==='glow'?240+120*rnd():MSM_WAIT[0]+MSM_WAIT[1]*rnd();}}return 0;};
 const out=(k,n,c,up)=>{for(let i=0;i<n;i++)mnToss(k,c.clone().addScaledVector(up,.3),a.randomDirection().multiplyScalar(1.3).addScaledVector(up,2.4).clone());},done=()=>{PW.count('mining','small');mnSnd('shimmer-short-soft',{g:.5});try{xpGain(20);}catch(e){}stop();};
 MN_BURST.push((l,v)=>{if(v!==MSM.v)return;const up=v.up;if(MSM.k==='nest'&&v.gone){for(let i=0;i<12;i++)mnPuff(v.c,up,i%2?0xb07aff:0xffffff,.05+.07*rnd(),2,1.1);PW.give({res:{geode:2}},'mining');mnFloat(v.c,'+2 geodes');mnSnd('lum-glass',{rate:.8,g:.4});done();}
  else if(MSM.k==='gas'){if(MSM.more>0){MSM.more--;out(v.ore,1,l.p,up);}if(v.gone||MSM.more<=0)done();}});
 MN_BURST.push((l,v,o)=>{const Q=MNF.rush;if(Q&&Q.k==='geo'&&v.ore===Q.o&&!(o&&o.again)&&rnd()<.16)mnGeode();});
 MN_SPOT.push({k:'msmsack',r:2.6,aim:.5,at:()=>MSM.s?MSM.s.c:null,on:()=>!!(MSM.k==='sack'&&MSM.s&&near().distanceTo(MSM.s.c)<3),t:'Lost sack',s:'Take',use(){const s=MSM.s;if(!s)return;for(let i=0;i<MSM_SACK;i++)out(any(MN_MIX[MSM.lv]),1,s.p,s.d);mnSnd('foley-fabric-slide',{g:.6});done();}});
 PW.mark('mining',()=>{if(!MSM.k||!MN.on||!MW.inT||MN.lv!==MSM.lv)return[];const k=MSM.k,at=k==='sack'?MSM.s.c:k==='bone'?MSM.F.c:k==='thief'?a.copy(MSM.c.d).multiplyScalar(R+MSM.c.y+1).clone():MSM.v.c.clone().addScaledVector(MSM.v.up,.7);return[{at,ic:{nest:'mcgeode',gas:'mcdyn',thief:'pickaxe',bone:'mcbone',sack:'mcpack'}[k],c:{nest:'#b07aff',gas:'#b6e860',thief:'#7af0ff',bone:'#f0e4c8',sack:'#ffb43c'}[k],far:60,edge:1,t:k==='gas'&&MSM.g?Math.ceil(MSM.gt)+'':''}];});
 MN_TICK.push(function msmT(dt){dt=Math.min(.1,dt);if(!fp||fp.y==null||flight)return;const below=MW.inT||fp.y<-8;if(!below)MSM.up+=dt;else{if(MSM.up>MSM_REST)shuffle();MSM.up=0;if(MSM.gasGo&&(MN.lv===1||MN.lv===2)&&MND.v[MN.lv]){MSM.gasGo=0;gasMove(MN.lv);}}
  if(!MSM.k)return;MSM.t+=dt;if(MN.lv!==MSM.lv||!below)return stop();const k=MSM.k;
  if(k==='gas'){const g=MSM.g;if(g){if(g.s!==3&&!(g.fz>0)&&(MSM.gt-=dt)<=0){g.s=3;g.t=0;if(g.o)g.o.visible=false;}if(g.s===3){const i=MNR.st.indexOf(g);if(i>=0)MNR.st.splice(i,1);if(g.o&&g.o.parent)g.o.parent.remove(g.o);MSM.g=null;mnHudSay('The gas is gone');}}if(MSM.v&&MSM.v.gone)return done();}
  if(k==='bone'&&MSM.F.got)return stop();if(k==='nest'&&MSM.v.gone&&MSM.k)return stop();
  if(k==='thief'){if(MSM.c.s===3){MSM.c.k=null;if(MSM.c.t>24.9){PW.count('mining','small');}return stop();}}
  if(MSM.t>MSM_LIFE){if(k!=='bone'){mnHudSay(k==='sack'?'Somebody fetched the sack':'Gone');}stop();}});
 MN_ENTER.push(()=>{stop();MSM.way='';MSM.up=0;MSM.gasGo=1;});MN_LEAVE.push(()=>stop());
 PW.def('mining',{stats:[{t:'Small finds',key:'small'}]});
 globalThis.msmDev=k=>go(k);globalThis.msmShuffle=shuffle;}
