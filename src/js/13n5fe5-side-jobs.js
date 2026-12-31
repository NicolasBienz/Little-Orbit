/* ---------- the restaurant's little jobs between two guests (13n5fe5) ----------
   A new restaurant with a few chairs left the owner standing there half the time: everybody eats, or the next ones are still on their way. When there is nothing to do for WSJ.gap seconds (longer with three workers and more) and he's near, one little job comes up, never the same twice in a row:
     joke   a guest who eats laughs, and whoever sits with him
     word   "All good?": a heart or a star in his bubble
     water  a glass of water at a table (13n5fe0's job 'pour'; only where orders are taken at the till, else it's there anyway)
     dust   one to three heaps of crumbs on the floor (mud in the rain), a broom goes over each
     crumb  crumbs on a free table · flour  flour on the worktop: a cloth
   and whoever comes in from the bus can be greeted on the way (once each).
   All of them are his alone (no worker has 'wsj' among his roles), nobody is cross when they're left: after WSJ.stay seconds they're gone. Nothing pays. A clean place: the next guests come in a little happier (WSJ.sh, .03 each), and his own work counts as ever (BZV.careAdd in 13n5fd0's rslUse).
   Smaller groups, more often: chivaGo in 13n5f2 (RSL.halves). Test: tools/restaurant/lot/sidejobs.js (how long he stands there, minute by minute). WSJ.force='dust' makes the next one that. */
var WSJ={gap:3,stay:45,sh:0,L:[],last:'',t:0,force:''};
{
const cl=x=>Math.min(1,Math.max(0,x)),_u=new THREE.Vector3(),_f=new THREE.Vector3(),_x=new THREE.Vector3(),_z=new THREE.Vector3(),_w=new THREE.Vector3(),_p=new THREE.Vector3(),_m=new THREE.Matrix4();
/* ---- how it looks ---- */
const CR=[0xd9a45c,0xe8c07c,0xb87c3c,0xf3dca6],rnd=s=>{let a=s;return()=>(a=(a*16807)%2147483647)/2147483647;};
const LOOK={
 dust:q=>{const r=rnd(77);q.s(.085,0xb79a78,0,.004,0,1.5,.18,1.05,18);for(let i=0;i<26;i++){const a=r()*6.283,d=.03+.17*Math.sqrt(r()),k=.010+.012*r();q.s(k,CR[i%4],Math.cos(a)*d*1.25,k*.55+.012*(1-d/.2),Math.sin(a)*d,1.2,.7,1,7);}for(let i=0;i<4;i++){const a=i*1.7+.4;q.b(.055,.004,.012,0xcfd6c0,Math.cos(a)*.10,.016,Math.sin(a)*.08,.1,a,.12,.001);}},
 mud:q=>{for(const s of[-1,1]){q.s(.052,0x7a5638,s*.075,.004,s*.10+.045,.82,.16,1.35,16);q.s(.036,0x7a5638,s*.075,.004,s*.10-.055,.95,.18,1,14);}q.s(.020,0x8a6544,.15,.003,.02,1.2,.2,1,10);q.s(.014,0x8a6544,-.13,.003,-.02,1,.2,1.3,10);},
 crumb:q=>{const r=rnd(31);for(let i=0;i<20;i++){const a=r()*6.283,d=.15*Math.sqrt(r()),k=.006+.008*r();q.s(k,CR[i%4],Math.cos(a)*d*1.3,k*.6,Math.sin(a)*d*.8,1.2,.75,1,7);}q.t(.050,.0035,0xb8683c,.05,.002,-.02,Math.PI/2,0,0,5.1,22);},
 flour:q=>{const r=rnd(52);q.s(.075,0xfbf6ea,0,.003,0,1.5,.10,.95,20);q.s(.045,0xffffff,.055,.004,.028,1.3,.22,1,16);for(let i=0;i<14;i++){const a=r()*6.283,d=.09+.09*r();q.s(.005+.007*r(),0xfbf6ea,Math.cos(a)*d*1.3,.003,Math.sin(a)*d*.8,1.2,.4,1,7);}},
 broom:q=>{q.tube([[0,.14,0],[.004,.62,0],[0,1.18,0]],.0145,0xa8693a,16,10);q.s(.018,0xd8403a,0,1.185,0,1,1,1,12);q.c(.040,.050,0xd8403a,0,.155,0,0,0,0,.028,18);const r=rnd(9);for(let i=0;i<22;i++){const x=(i%11-5)/5,z=i<11?-.014:.014;q.tube([[x*.036,.150,z],[x*.095,.080,z*1.8],[x*.150+(r()-.5)*.014,.004,z*2.6]],.0112,i%3?0xe6b95a:0xd3a042,6,6);}q.b(.135,.012,.062,0xb9432e,0,.112,0,0,0,0,.005);},
 cloth:q=>{q.b(.155,.018,.115,0xfff7e4,0,.012,0,0,0,0,.008);q.b(.150,.014,.050,0xf2e6cc,.002,.027,-.030,0,.03,0,.006);for(const x of[-.05,0,.05])q.b(.012,.019,.117,0xd8403a,x,.0125,0,0,0,0,.004);}};
const mesh=k=>{const g=new THREE.Group();supMesh(g,'wsj_'+k,LOOK[k],{ink:{broom:.006,cloth:.004}[k]||.0025});g.traverse(o=>{o.raycast=()=>{};o.castShadow=false;});g.userData.co='wsj.'+k;return g;};(RSL.MK=RSL.MK||{}).wsj=k=>Object.hasOwn(LOOK,k)?mesh(k):null;
/* y up, z along f */
const put=(o,p,f,tilt=0,roll=0)=>{_u.copy(p).normalize();_w.copy(f).addScaledVector(_u,-f.dot(_u)).normalize();_m.makeBasis(_x.crossVectors(_u,_w),_u,_w);o.position.copy(p);o.quaternion.setFromRotationMatrix(_m);if(tilt)o.rotateX(tilt);if(roll)o.rotateZ(roll);};
let TL={};const tool=(k,V)=>{let o=TL[k];if(!o){o=TL[k]=mesh(k);o.visible=false;}if(o.parent!==V.root)V.root.add(o);return o;};
const off=M=>{if(M.o){M.o.removeFromParent();M.o=null;}const V=RSL.V;if(M.j&&!M.j.off&&V===M.V)rsOver(V,M.j);const i=WSJ.L.indexOf(M);if(i>=0)WSJ.L.splice(i,1);};
const wipe=()=>{while(WSJ.L.length)off(WSJ.L[0]);for(const k in TL)TL[k].removeFromParent();WSJ.t=0;};
/* ---- marks ---- */
const S_=RSL.sv28,I={joke:S_('<path d="M4 6h20v13H14l-6 5v-5H4Z"/><path d="M9 11c1-1.500 2.500-1.500 3.500 0M15.500 11c1-1.500 2.500-1.500 3.500 0" fill="none"/><path d="M10 14h8c0 3.500-8 3.500-8 0Z" fill="#e4574a"/>'),word:S_('<path d="M4 5h20v14H14l-6 5v-5H4Z"/><path d="M14 16.500c-6-3.500-5-8-2.200-8C13 8.500 14 10 14 10s1-1.500 2.200-1.500c2.800 0 3.800 4.500-2.200 8Z" fill="#ff8a9a"/>'),
 broom:S_('<path d="M19.500 3 13 13.500" fill="none"/><path d="m10 12 6.500 4-2 8.500L4 18.500Z" fill="#ffd84a"/><path d="m12 18-2 4M8.500 16.500l-2 3" fill="none"/>'),cloth:S_('<path d="M5 9c3-2 5 1 9 0s6-2 9 0v11c-3-2-5 0-9 1s-6-2-9-1Z"/><path d="M10 9.500v11M18 8.500v11" fill="none" stroke="#d8403a"/>')};
const SAYS={joke:['A guest','Tell a joke'],word:['A guest','All good?'],dust:['Crumbs','Sweep'],mud:['Mud','Sweep'],crumb:['Table','Wipe'],flour:['Worktop','Wipe']},TM={joke:1.5,word:1.1,dust:1.7,mud:1.7,crumb:1.6,flour:1.6};
RSL.todos.wsj=(j,L,head)=>{const g=j.w==='joke'||j.w==='word',p=j.p,m=head(g?j.for.seat.tp:p,g?.95:j.w==='dust'||j.w==='mud'?.42:.5);if(g&&!j.for.seat)return;L.push({k:'wsj',p:g?j.for.seat.tp:p,m,job:j,svg:j.w==='dust'||j.w==='mud'?I.broom:I[j.w]||I.cloth,nm:SAYS[j.w][0],say:SAYS[j.w][1],do:()=>{if(!RSL.takeJob(j))return;RSL.actStart(j,TM[j.w],p,p);RSL.act.k='wsj';if(g)try{sample('pop-large-bubble',{g:.3,rate:1.1});}catch(e){}}});};
RSL.IC.wsj=I.joke;
/* ---- one comes up ---- */
const eats=V=>V.G.filter(G=>G.st==='eat'&&G.seat&&!G.wsj&&!G.ms&&!G.gone&&!G.N.ev);
const CAN={joke:V=>eats(V),word:V=>eats(V),water:V=>RSL.atTable()?[]:V.G.filter(G=>G.seat&&(G.st==='eat'||G.st==='wait')&&!G.wsw&&!G.seat.dr&&!V.jobs.some(j=>j.k==='pour'&&j.T===G.seat.T)),dust:V=>[1],crumb:V=>Object.values(V.T).filter(T=>!T.s.some(s=>s.who||s.dirt||s.pl)),flour:V=>{const r=V.hatch&&V.hatch.put&&state.items[V.hatch.key];return r&&!stkN(stkOf(r))?[1]:[];}};
const add=(V,w,p,f,o={})=>{const j=rsJob(V,'wsj',{w,p,f,secs:TM[w],pose:'stand',...o}),M={V,j,w,p,f,t0:V.t,o:null};if(LOOK[w]){M.o=mesh(w);M.o.scale.setScalar(.01);put(M.o,p,f);V.root.add(M.o);}WSJ.L.push(M);return M;};
/* on the lot's own floor, not on the grass */const inside=(V,p)=>{const[x,z]=RSL.geo.xz(V.F,p);return Math.abs(x)<V.F.w*T/2-.25&&Math.abs(z)<V.F.h*T/2-.25;};
const MK={
 joke(V,L){const G=pick(L);G.wsj=1;add(V,'joke',G.seat.sv.p,G.seat.sv.f,{for:G});},word(V,L){const G=pick(L);G.wsj=1;add(V,'word',G.seat.sv.p,G.seat.sv.f,{for:G});},
 water(V,L){const G=pick(L);G.wsw=1;rsJob(V,'pour',{T:G.seat.T,for:G,p:V.hatch.p,f:V.hatch.f,secs:.8,pose:'take',till:V.t+WSJ.stay});},
 dust(V){const n=1+Math.floor(Math.random()*3),wet=(WX.rain>.15||WX.snow>.15)&&V.door,P=[];for(let i=0;i<n*4&&P.length<n;i++){const s_=pick(V.seats).p,b=wet?V.door.p.clone().lerp(s_,.25+Math.random()*.5):s_,a=Math.random()*6.283,r=.7+Math.random()*1.1;_u.copy(b).normalize();_f.set(.3,.5,.8).cross(_u).normalize();_z.crossVectors(_u,_f);const c=b.clone().addScaledVector(_f,Math.cos(a)*r).addScaledVector(_z,Math.sin(a)*r),q=RSL.stand(V,c,.6);if(!q||!inside(V,q)||V.lev&&V.lev(q)!==V.lev(b)||P.some(x=>x.distanceTo(q)<.7)||V.seats.some(s=>s.p.distanceTo(q)<.5))continue;P.push(q);add(V,wet?'mud':'dust',q.clone().addScaledVector(_u.copy(q).normalize(),.006),_f.clone().multiplyScalar(Math.cos(a*3)).addScaledVector(_z,Math.sin(a*3)));}return P.length;},
 crumb(V,L){const T=pick(L),s=pick(T.s);add(V,'crumb',s.tp.clone().addScaledVector(_u.copy(s.tp).normalize(),.004),s.f);},
 flour(V){const p=pick(V.hatch.put);if(V.G.some(G=>G.o&&G.o.d&&G.o.d.some(d=>d.q&&d.q.p&&d.q.p.distanceTo(p)<.3)))return 0;add(V,'flour',p.clone().addScaledVector(_u.copy(p).normalize(),.004),V.hatch.f);}};
/* ---- done ---- */
RSL.jobs.wsj=(V,who,j)=>{const M=WSJ.L.find(M=>M.j===j),G=j.for;if(G&&G.seat&&!G.gone){const L=j.w==='joke'?G.seat.T.s.map(s=>s.who&&s.who.rg).filter(g=>g&&!g.gone&&g.st==='eat'):[G];for(const g of L){g.hap+=.04;g.wsT=V.t+(j.w==='joke'?2.6:1.8);g.wsK=j.w;g.N.mood=.9;}if(!L.includes(G)){G.hap+=.04;}
   if(j.w==='joke')RSL.snd(pick(['bol-laugh1','bol-laugh2','bol-laugh3']),G.seat.tp,.45,G.N.kid?1.3:G.N.fem?1.12:1);else rsBub(V,G,Math.random()<.5?'~wsheart':'~wsstar');}
  else if(!G){WSJ.sh=Math.min(3,WSJ.sh+1);EAR.cue('boWipe',j.p,10);}
  xpGain(1);if(M)off(M);else rsOver(V,j);return null;};
/* he laughs; the fork waits meanwhile */
RSL.eatx.push((V,G,c)=>{if(!G.wsT)return 0;if(V.t<G.wsT){c.pose=G.wsK==='joke'?'laugh':'chat';G.N.look3=RSL.me.p;return 1;}G.wsT=0;G.N.look3=null;rsBub(V,G,null);return 0;});
/* ---- on the way in: hello ---- */
const hello=N=>()=>{if(N.wsh)return;N.wsh=1;N.mood=.8;BZV.careAdd('rst',.10);xpGain(1);try{sample('pop-large-bubble',{g:.3,rate:1.2});}catch(e){}};
{const t0=RSL.talks;RSL.talks=L=>{t0(L);const V=RSL.V;if(!V||!V.open()||!RSL.ownerNear())return;const me=RSL.me.p;let b=null,bd=9;for(const N of RSL.L){if(!N.guest||N.over||!N.on||N.wsh||N.hi||N.rg)continue;const d=N.p.distanceTo(me);if(d<bd){bd=d;b=N;}}if(b)L.push({k:'greet',p:b.p,m:b.p.clone().addScaledVector(_u.copy(b.p).normalize(),1.85),svg:RSL.IC.greet,nm:'A guest',say:'Say hello',do:hello(b)});};}
/* ---- every frame ---- */
const tick=(V,dt)=>{for(const G of V.G)if(!G.wsg&&G.seat){G.wsg=1;if(G.N.wsh)G.hap+=.05;if(WSJ.sh>0){WSJ.sh--;G.hap+=.03;}}
  const A=RSL.act&&RSL.act.k==='wsj'?RSL.act:null;for(const M of WSJ.L.slice()){const j=M.j,G=j.for,u=V.t-M.t0;if(M.V!==V||j.off||G&&(G.gone||!G.seat||G.st!=='eat'&&!(A&&A.job===j))||!j.who&&u>WSJ.stay||M.w==='crumb'&&!j.who&&V.G.some(g=>g.seat&&g.seat.tp.distanceTo(M.p)<.8)){off(M);continue;}
    if(!M.o)continue;const k=A&&A.job===j?cl(A.t/A.T):0,s=cl(u/.35)*(1-cl((k-.25)/.7)*.98)*Math.min(1,.05+(WSJ.stay-u)/3);M.o.scale.set(s,Math.max(.05,s),s);}
  const M=A&&WSJ.L.find(M=>M.j===A.job),fl=M&&(M.w==='dust'||M.w==='mud'),k_=M&&M.o?fl?'broom':'cloth':'';for(const k in TL)if(k!==k_)TL[k].visible=false;
  if(k_){const o=tool(k_,V),me=RSL.me.p;o.visible=true;_f.copy(M.p).sub(me);_u.copy(M.p).normalize();_f.addScaledVector(_u,-_f.dot(_u));if(_f.lengthSq()<1e-4)_f.copy(M.f);_f.normalize();_z.crossVectors(_u,_f);const a=A.t*(fl?7.5:9),s=Math.sin(a);if(fl){_p.copy(M.p).addScaledVector(_z,s*.17).addScaledVector(_u,.012+.05*Math.max(0,Math.cos(a)));put(o,_p,_f,-.50,-s*.30);o.scale.setScalar(1.12);}else{_p.copy(M.p).addScaledVector(_z,s*.12).addScaledVector(_f,Math.cos(a)*.05).addScaledVector(_u,.004);put(o,_p,_f);o.rotateY(s*.35);}
    const n=Math.floor(a/Math.PI);if(n!==M.sn){M.sn=n;RSL.snd('foley-fabric-slide',M.p,fl?.30:.22,fl?.85+.15*(n%2):1.25);}}
  /* nothing to do: something small */if(RSL.act||RSL.carry||RSL.todo&&RSL.todo.some(o=>!o.no&&o.k!=='talk'&&o.k!=='stock')||!rslSave().open||V.miss.length||!RSL.ownerNear()||fp.hs){WSJ.t=0;return;}
  if((WSJ.t+=dt)<WSJ.gap+(V.staff.length>2?6:0)&&!WSJ.force)return;WSJ.t=0;const K=[];for(const k in CAN){if(WSJ.force?k!==WSJ.force:k===WSJ.last)continue;const L=CAN[k](V);if(L.length)K.push([k,L]);}if(!K.length)return;const q=pick(K);if(MK[q[0]](V,q[1])===0)return;WSJ.last=q[0];WSJ.force='';};
{const t0=rstTick;rstTick=function(V,dt,t){const r=t0(V,dt,t);if(V===RSL.V)tick(V,dt);return r;};const s0=rslStop;rslStop=function(){wipe();return s0.apply(this,arguments);};}
/* ---- in the bubbles ---- */
const pen=x=>{x.lineWidth=5.5;x.strokeStyle='#1c120c';x.lineJoin='round';};
Object.assign(RSL.bubs,{'~wsheart':x=>{pen(x);x.fillStyle='#e4574a';x.beginPath();x.moveTo(64,84);x.bezierCurveTo(20,56,30,24,48,26);x.bezierCurveTo(58,27,64,38,64,40);x.bezierCurveTo(64,38,70,27,80,26);x.bezierCurveTo(98,24,108,56,64,84);x.fill();x.stroke();},'~wsstar':x=>{pen(x);x.fillStyle='#ffd84a';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?15:34;x.lineTo(64+Math.cos(a)*r,55+Math.sin(a)*r);}x.closePath();x.fill();x.stroke();}});
}
