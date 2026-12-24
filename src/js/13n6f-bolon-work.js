/* ---------- working at Bolon's zoo and park (13n6f): the base ----------
   The careers of Profe Tito's zoo and Capitán Globo's park. A shift = a few pieces of real work, one after the other; each one is done with the mouse on the real animal or ride.
   · BZP.tasks: every kind of work {id, place 'zoo'|'park', lv (level it opens at), t name (or a function), s one line under it, ready() 0..1 how much it's wanted now, at() where (world), start(done), stop()}; done({stars 0..3, n, tip, lines:[[text, value]]}).
     bzpShift(place) runs 3 to 5 of them (bzpNext); the career's own engine may do the same with BZP.tasks.
   · A scene (bzpAct(o)): the player's mouse belongs to it. o: {id, walk:1 he walks about as always and only the left button is taken, else he stands still at stand {p, f} and
     cam(A,dt) → {e, t, up, fov} is the view; tick(A,dt,t), down(A), up(A), move(A,dx,dy), wheel(A,d), use(A) right click, end(A), keys [[what, does], ...] the line at the bottom, hands(A) → [right, left] {p world point, ...} where his gloves are (12s6).}
     A.x, A.y the pointer (-1..1, y up), A.btn the left button is down; bzpRay(A) what it points at; A.bar {k 0..1, a, b the good part} a gauge.  bzpDone() ends it.
   · bzpSpot({at(), r, t, s, on(), use()}): something to right click.
   · Pens (BPEN): bzpPen(ks) → their saved state [food, clean, health, mood] 0..100 (bzpS().an), slowly sinking while you're here, never to the bottom: somebody else looks after them as well. How they are shows in what they do (bzpMind).
   · An animal under orders: A.bz(A,dt,t) → true: zooStep leaves it alone. Helpers bzpRun, bzpHead, bzpAt.
   13n6g the zoo's work · 13n6h vet, eggs, the show · 13n6i the park's stalls and people · 13n6j rides, dance, fireworks. Look: z-bolon-work.css */
var BZP={tasks:[],spots:[],act:null,sh:null,gates:{},fly:[],on:0,t:0};
function bzpS(){const P=typeof PW!=='undefined'&&PW.S?PW.S('bolon'):(profile.bolCar=profile.bolCar||{}),S=P.zp||(P.zp={});if(!S.v)Object.assign(S,{v:1,an:{},pt:{zoo:0,park:0},n:{},young:[],eggs:[],reg:{}});return S;}
const BZP_LV=[0,14,40,85,150];/* stars in all for levels 1 to 5, until the career counts for itself */
function bzpLv(pl){const L=typeof PW!=='undefined'&&PW.S&&PW.S('bolon').lv;if(L&&typeof L[pl]==='number')return Math.max(1,L[pl]);const n=bzpS().pt[pl]||0;let l=1;for(let i=1;i<5;i++)if(n>=BZP_LV[i])l=i+1;return l;}
function bzpCount(k,n=1){const S=bzpS();S.n[k]=(S.n[k]||0)+n;if(typeof PW!=='undefined'&&PW.count)PW.count('bolon',k,n);}
const bzpMe=(o=new THREE.Vector3())=>o.copy(fp.p).multiplyScalar(R+fp.y),bzpSnd=(n,o)=>{try{sample(n,o);}catch(e){}},bzpIn=(b,n,o)=>busIn(b,()=>bzpSnd(n,o)),bzpE=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
const bzpFree=()=>!!fp&&!dlg&&!flight&&!fp.inRocket&&!VIT.down&&!(ZEN.k>0)&&!mousePanel();
/* ================= pens ================= */
const BPEN={gal:{n:'Penguins',a:[24,72],k:['penguin','booby','tortoise']},jir:{n:'Giraffes',a:[76,126],k:['giraffe']},jag:{n:'Jaguars',a:[130,178],k:['jaguar']},lla:{n:'Llamas',a:[182,230],k:['llama','condor']},ave:{n:'Aviary',a:[234,284],k:['parrot','flamingo']},cap:{n:'Capybaras',a:[288,336],k:['capybara']},monkey:{n:'Monkeys',a:[0,360],k:['monkey']}};
function bzpPen(ks){const S=bzpS();return S.an[ks]||(S.an[ks]=[30+Math.random()*30,35+Math.random()*30,80+Math.random()*20,60]);}
function bzpFolk(ks){const L=[];for(const k of BPEN[ks].k)if(ZOO.kinds&&ZOO.kinds[k])for(const A of ZOO.kinds[k].L)if((A.H.ks||'monkey')===ks||k==='monkey')L.push(A);return L;}
/* the point before a pen's front wall (r metres from the middle), in the zoo's own metres */
function bzpFront(ks,r=12.2,off=0){const a=(BPEN[ks].a[0]+BPEN[ks].a[1])/2*Math.PI/180+off;return ks==='monkey'?[Math.sin(off)*8.2,Math.cos(off)*8.2]:[Math.sin(a)*r,Math.cos(a)*r];}
const bzpW=(x,z,y=0,pl='zoo')=>bolP(pl,x,z).multiplyScalar(BOL_R+y);
const bzpMyXZ=(pl='zoo')=>bolXZ(pl,fp.p);
/* ================= animals ================= */
const _bqM=new THREE.Matrix4(),_bqU=new THREE.Vector3(),_bqF=new THREE.Vector3(),_bqR=new THREE.Vector3(),_bqP=new THREE.Vector3(),_bqQ=new THREE.Quaternion();
/* where it stands and faces, as a matrix (its own metres, scaled) */
function bzpAt(A,M=_bqM){const F=bolFrame('zoo');_bqU.copy(A.p).normalize();if(A.m==='hop')_bqF.copy(A.f);else if(A.m==='perch'||A.m==='sit'||A.H.ctr)_bqF.copy(F.z).multiplyScalar(Math.cos(A.a)).addScaledVector(F.x,Math.sin(A.a));else{bolP('zoo',A.x,A.z,_bqP);bolP('zoo',A.x+Math.sin(A.a)*.4,A.z+Math.cos(A.a)*.4,_bqF);_bqF.sub(_bqP);}
  _bqF.addScaledVector(_bqU,-_bqF.dot(_bqU)).normalize();_bqR.crossVectors(_bqU,_bqF);return M.makeBasis(_bqR,_bqU,_bqF).scale(_bqP.setScalar(A.sc)).setPosition(A.p);}
/* one of its bones in the world (x, y, z: from where the bone sits at rest, its own metres) */
function bzpBone(A,n,out=new THREE.Vector3(),x=0,y=0,z=0){const B=A.S&&A.S.B,i=B&&B.ix[n];if(i==null)return out.copy(A.p).addScaledVector(_bqU.copy(A.p).normalize(),.5);const M=B.M,m=i*12,p=B.p,a=p[i*3]+x,b=p[i*3+1]+y,c=p[i*3+2]+z;out.set(M[m]*a+M[m+1]*b+M[m+2]*c+M[m+3],M[m+4]*a+M[m+5]*b+M[m+6]*c+M[m+7],M[m+8]*a+M[m+9]*b+M[m+10]*c+M[m+11]);return out.applyMatrix4(bzpAt(A));}
const bzpHead=(A,o)=>bzpBone(A,'Head',o);
/* walks (or runs) to x, z; returns how far it still is */
function bzpRun(A,x,z,v,dt,turn=5){const dx=x-A.x,dz=z-A.z,d=Math.hypot(dx,dz);if(d<.05){A.v=0;A.m='idle';return d;}const e=Math.atan2(Math.sin(Math.atan2(dx,dz)-A.a),Math.cos(Math.atan2(dx,dz)-A.a));A.a+=Math.max(-turn*dt,Math.min(turn*dt,e));A.v+=((Math.abs(e)>1.2?.3*v:v)-A.v)*Math.min(1,dt*5);const m=Math.min(d,A.v*dt);A.x+=dx/d*m;A.z+=dz/d*m;A.ph+=m*5;A.m='go';A.hpT=A.hyT=0;return d-m;}
function bzpTurn(A,x,z,dt,k=5){const e=Math.atan2(x-A.x,z-A.z)-A.a;A.a+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*k);}
/* makes it do one of the things it can do standing still (13zx-creatures3: 'shake', 'lie', 'sit', 'flap', 'bray', 'chatter' ...) */
function bzpDo(A,n,secs){const S=A.S;if(!S)return;S.ac=n;S.al=secs;S.at=0;S.e=0;}
const bzpEase=(A,dt)=>{A.hy+=(A.hyT-A.hy)*Math.min(1,dt*4);A.hp+=(A.hpT-A.hp)*Math.min(1,dt*4);A.w+=(A.wT-A.w)*Math.min(1,dt*8);};
/* how wide they are: nobody runs through anybody */
const BZR={penguin:.2,tortoise:.95,giraffe:.6,jaguar:.45,llama:.4,capybara:.38};
function bzpApart(A){const r=(BZR[A.k]||.2)*A.sc;if(A.m==='swim'||A.m==='hop'||A.m==='perch'||A.m==='sit')return;for(const B of bzpFolk(A.H.ks||'monkey')){if(B===A||!BZR[B.k]||B.m==='swim'||B.H.ctr)continue;const dx=A.x-B.x,dz=A.z-B.z,q=r+BZR[B.k]*B.sc,d=Math.hypot(dx,dz);if(d>=q||d<1e-4)continue;const e=q-d,s=.7*e;/* past it on the side it's heading for */const X=A.x+dx/d*e+dz/d*s*(A.i&1?1:-1),Z=A.z+dz/d*e-dx/d*s*(A.i&1?1:-1);if(A.H.free(X,Z)){A.x=X;A.z=Z;}else if(A.H.free(A.x+dx/d*e,A.z+dz/d*e)){A.x+=dx/d*e;A.z+=dz/d*e;}}}
{const z0=zooStep;zooStep=function(A,dt,t){if(A.bz&&A.bz(A,dt,t)){if(A.bz)bzpApart(A);bzpEase(A,dt);return;}z0(A,dt,t);bzpMind(A,dt,t);};}
/* how they are, in what they do: hungry ones come to the front when you're there and look at you; dirty ones scratch and shake; ill ones lie about with their heads down; happy ones play */
function bzpMind(A,dt,t){const ks=A.H.ks||'monkey';if(!BPEN[ks]||!fp)return;const q=BZP.pn&&BZP.pn[ks];if(!q)return;const on=A.m==='idle'||A.m==='sit'||A.m==='perch',ml=BZP.meal&&BZP.meal.ks===ks&&!A.fed;
  if(q.d<(ml?16:11)&&(ml||q.f<45)&&on&&A.k!=='flamingo'){const e=Math.atan2(q.x-A.x,q.z-A.z)-A.a,h=Math.atan2(Math.sin(e),Math.cos(e));if(A.m!=='sit'&&A.m!=='idle')A.a+=h*Math.min(1,dt*1.2);A.hyT=Math.max(-1,Math.min(1,h*.8));A.hpT=-.05;
    if(A.m==='idle'&&!A.H.ctr&&CRIT[A.k].v&&A.t>.6&&(ml||A.t<4&&(A.i*7+Math.floor(t/6))%3===0)){const r=A.H.r0+(ks==='jag'?3:.4)+(A.i%4)*.7,a=Math.max(A.H.a0,Math.min(A.H.a1,Math.atan2(q.x,q.z)+(Math.atan2(q.x,q.z)<A.H.a0-.6?6.283:0)+((A.i*5)%7-3)*.045)),X=Math.sin(a)*r,Z=Math.cos(a)*r;if(Math.hypot(X-A.x,Z-A.z)>1&&A.H.free(X,Z)&&A.H.free((X+A.x)/2,(Z+A.z)/2)){A.tx=X;A.tz=Z;A.m='go';A.t=20;}}}
  if(A.ail&&on){A.hpT=.55;A.hyT=0;if(A.m==='idle')A.t=Math.max(A.t,2);}
  else if(q.c<32&&on&&A.S&&!A.S.ac&&(A.nxd=(A.nxd??Math.random()*9)-dt)<0){A.nxd=5+Math.random()*9;bzpDo(A,A.k==='monkey'?'scratch':'shake',1.5);}}
const BZP_ALL=['gal','jir','jag','lla','ave','cap','monkey'];
function bzpPens(dt){const[x,z]=bzpMyXZ(),pn=BZP.pn||(BZP.pn={});for(const ks of BZP_ALL){const P=bzpPen(ks),q=pn[ks]||(pn[ks]={}),[a,b]=bzpFront(ks,ks==='monkey'?0:18);q.x=x;q.z=z;q.d=ks==='monkey'?Math.max(0,Math.hypot(x,z)-7):Math.max(0,Math.hypot(a-x,b-z)-6);q.f=P[0];q.c=P[1];q.h=P[2];
    P[0]=Math.max(18,P[0]-dt*.05);P[1]=Math.max(15,P[1]-dt*.034);P[3]+=((P[0]+P[1]+P[2])/3-P[3])*Math.min(1,dt*.01);}}
/* ================= a scene ================= */
const bzpV=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function bzpAct(o){if(BZP.act)bzpDone(true);const A=BZP.act={x:0,y:0,t:0,btn:0,k:0,...o};if(BOL.ride)bolOff(true);if(!A.walk&&fp){A.tp0=fp.tp;A.p0=fp.p.clone();A.y0=fp.y;fp.tp=true;fp.front=false;keys.clear();if(A.stand)bzpStand(A.stand);}wgRelease();bzpHud();if(A.start)A.start(A);return A;}
/* puts him at a world point, looking along f */
function bzpStand(s){const l=s.p.length();fp.p.copy(s.p).divideScalar(l);fp.y=s.y??l-R;fp.vy=0;fp.f.copy(s.f).addScaledVector(fp.p,-s.f.dot(fp.p)).normalize();fp.pitch=0;lastP.copy(fp.p);}
function bzpDone(quiet){const A=BZP.act;if(!A)return;BZP.act=null;if(!A.walk&&fp){fp.tp=A.tp0;if(A.back!==0){fp.p.copy(A.p0);fp.y=A.y0;lastP.copy(fp.p);}}BZP.cam=null;if(A.end)A.end(A,quiet);bzpHud();}
function bzpRay(A,o={}){_bqP.set(A.x,A.y,.5).unproject(camera);o.o=camera.position.clone();o.d=_bqP.clone().sub(o.o).normalize();return o;}
/* where a ray meets a ball, or null (metres along) */
function bzpHit(r,c,rad){const v=_bqP.copy(c).sub(r.o),b=v.dot(r.d),q=v.lengthSq()-b*b;return b<0||q>rad*rad?null:b-Math.sqrt(rad*rad-q);}
/* the pointer's place on the plane through p that faces n */
function bzpPlane(r,p,n,out=new THREE.Vector3()){const k=r.d.dot(n),t=Math.abs(k)<1e-5?0:_bqP.copy(p).sub(r.o).dot(n)/k;return out.copy(r.o).addScaledVector(r.d,t);}
{const down=e=>{const A=BZP.act;if(!A||e.target!==canvas||document.pointerLockElement!==canvas||!bzpFree())return;if(e.button===0){if(A.walk&&A.mine&&!A.mine(A))return;e.stopImmediatePropagation();e.preventDefault();A.btn=1;if(A.down)A.down(A);}};
 addEventListener('pointerdown',down,true);addEventListener('pointerup',e=>{const A=BZP.act;if(A&&e.button===0&&A.btn){A.btn=0;if(A.up)A.up(A);}},true);
 canvas.addEventListener('wheel',e=>{const A=BZP.act;if(A&&A.wheel&&bzpFree()){e.stopImmediatePropagation();e.preventDefault();A.wheel(A,(e.deltaY||e.deltaX)>0?1:-1);}},{capture:true,passive:false});
 addEventListener('keydown',e=>{const A=BZP.act;if(A&&A.key&&bzpFree()&&!e.repeat&&A.key(A,e.code)){e.stopImmediatePropagation();e.preventDefault();}},true);
 const l0=fpLook;fpLook=function(mx,my){const A=BZP.act;if(!A||A.walk)return l0(mx,my);const k=.0022*SET.sens/100*(A.sp||1);A.x=Math.max(-1,Math.min(1,A.x+mx*k*.62));A.y=Math.max(-1,Math.min(1,A.y-my*k*1.1));if(A.move)A.move(A,mx*k,-my*k);};
 const s0=fpStep;fpStep=function(dt,fw,st){const A=BZP.act;if(A&&!A.walk){fp.vy=0;return;}return s0(dt,fw,st);};
 const i0=fpInteract;fpInteract=function(how){const A=BZP.act;if(A&&!A.walk&&!dlg){if(how!=='click'){if(A.use)A.use(A);else bzpQuit();}return;}return i0(how);};
 const u0=updateCamera;updateCamera=function(dt){u0(dt);const A=BZP.act;if(A&&A.walk&&A.sh&&fp&&fp.tp&&!dlg){BZP.shk=Math.min(1,(BZP.shk||0)+dt*2.5);const k=bzpE(BZP.shk);camera.position.addScaledVector(_bqR.setFromMatrixColumn(camera.matrixWorld,0),.62*k).addScaledVector(fp.p,.18*k);camera.updateMatrixWorld();}else BZP.shk=0;if(!A||A.walk||!A.cam||!fp||flight||fp.inRocket)return;const q=A.cam(A,dt);if(!q)return;const C=BZP.cam||(BZP.cam={e:camera.position.clone(),t:camera.position.clone().add(camera.getWorldDirection(bzpV()).multiplyScalar(3)),f:camera.fov,k:0});C.k=Math.min(1,C.k+dt*1.6);const k=q.cut&&C.k<.1?1:1-Math.exp(-dt*(2+9*C.k));C.e.lerp(q.e,k);C.t.lerp(q.t,k);camera.position.copy(C.e);camera.up.copy(q.up||fp.p);camera.lookAt(C.t);if(q.fov){C.f+=(q.fov-C.f)*k;camera.fov=C.f;camera.updateProjectionMatrix();}camera.updateMatrixWorld();};
 const z0=zenSt;zenSt=function(st){const r=z0(st),A=BZP.act;if(A&&A.hands&&!r.zen){const h=A.hands(A,r);if(h)r.dv={...(r.dv||{}),...(A.body?A.body(A):{}),hands:h};}return r;};}
/* right click or walking off ends a piece of work before it's finished */
function bzpQuit(){const j=BZP.cur;bzpDone(true);if(j){BZP.cur=null;if(j.T.stop)j.T.stop();toast(`${bzpName(j.T)} · left for later`);}}
const bzpName=T=>typeof T.t==='function'?T.t():T.t;
/* ---- on the page: what this is, the keys, a gauge ---- */
const BZK={l:'<svg viewBox="0 0 20 26"><rect x="1.500" y="1.500" width="17" height="23" rx="8.500" fill="#fff8e6" stroke="#2a1608" stroke-width="2.400"/><path d="M10 2v9H2.500V9.500C2.500 5 6 2 10 2Z" fill="#e8502a" stroke="#2a1608" stroke-width="1.600"/></svg>',r:'<kbd class="rc" aria-label="Right click"></kbd>',m:'<svg viewBox="0 0 26 26"><rect x="7" y="5" width="12" height="16" rx="6" fill="#fff8e6" stroke="#2a1608" stroke-width="2.200"/><path d="M4 13H0m4 0-2-2m2 2-2 2M22 13h4m-4 0 2-2m-2 2 2 2" stroke="#2a1608" stroke-width="2" fill="none"/></svg>',w:'<svg viewBox="0 0 20 26"><rect x="1.500" y="1.500" width="17" height="23" rx="8.500" fill="#fff8e6" stroke="#2a1608" stroke-width="2.400"/><rect x="8" y="5" width="4" height="8" rx="2" fill="#e8502a" stroke="#2a1608" stroke-width="1.400"/></svg>'};
const BZSTAR=on=>`<svg viewBox="0 0 24 24"><path d="M12 1.800 15 8.600l7.300.7-5.500 4.900 1.600 7.200L12 17.700l-6.400 3.700 1.600-7.200L1.700 9.300 9 8.600Z" fill="${on?'#ffc62e':'#d9c7a0'}" stroke="#2a1608" stroke-width="2" stroke-linejoin="round"/></svg>`;
function bzpEl(id,c=''){let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.className=c;document.body.appendChild(e);}return e;}
function bzpHud(){const A=BZP.act,s=BZP.sh,j=BZP.cur||s&&s.j,e=bzpEl('bzHud'),T=j&&j.T;const t=A&&A.t1||T&&bzpName(T),l=A?(typeof A.say==='function'?A.say(A):A.say)||'':T?(T.go||T.s||''):'',K=A&&A.keys||[];const h=t?`<div class="bzT"><b>${t}</b>${l?`<span>${l}</span>`:''}${s?`<i>${s.L.map((_,i)=>`<u class="${i<s.i?'d':i===s.i?'n':''}"></u>`).join('')}</i>`:''}</div>${A&&A.bar?'<div class="bzB"><em></em><s></s></div>':''}${K.length?`<div class="bzK">${K.map(([k,w])=>`<span>${BZK[k]||`<kbd>${k}</kbd>`}${w}</span>`).join('')}</div>`:''}`:'';if(BZP.hh!==h){BZP.hh=h;e.innerHTML=h;}e.hidden=!h;if(A&&A.bar){const b=A.bar,q=e.querySelector('.bzB');if(q){q.firstChild.style.cssText=`left:${(b.a??0)*100}%;width:${((b.b??1)-(b.a??0))*100}%`;q.lastChild.style.left=Math.max(0,Math.min(1,b.k))*100+'%';}}}
function bzpCard(t,stars,L,pay){const e=bzpEl('bzCard');e.innerHTML=`<h3>${t}</h3><div class="st">${[0,1,2].map(i=>BZSTAR(i<stars)).join('')}</div>${(L||[]).map(([a,b])=>`<p><span>${a}</span><b>${b}</b></p>`).join('')}${pay?`<p class="pay"><span>Pay</span><b>₵${fmt(pay)}</b></p>`:''}`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(BZP.ct);BZP.ct=setTimeout(()=>e.classList.remove('on'),5200);}
/* ================= a shift ================= */
const BZP_PAY=[0,30,75,130,200,300];/* one piece of work with two stars, by level */
function bzpShift(pl){const lv=bzpLv(pl),L=BZP.tasks.filter(T=>T.place===pl&&T.lv<=lv).map(T=>({T,q:T.ready()*(.75+.5*Math.random())*(T.lv===lv?1.35:1)})).filter(o=>o.q>0).sort((a,b)=>b.q-a.q),n=Math.min(L.length,lv<2?3:lv<4?4:5),P=L.slice(0,n);if(BZP.tr)P.sort((a,b)=>a.T.lv-b.T.lv);
  if(!P.length){toast('Everything is done here for now');return false;}BZP.sh={pl,L:P,i:-1,st:0,pay:0,t:0};bzpNext();return true;}
function bzpNext(){const s=BZP.sh;if(!s)return;s.i++;if(s.i>=s.L.length){const m=s.st/(s.L.length*3),fin=s.L.length===1?0:Math.round(s.pay*(m>.85?.5:m>.6?.25:.1));BZP.sh=null;bzpHud();const M=bolM(s.pl),first=M.st<2;M.st=2;M.done++;if(fin)lootGive({credits:fin});bzpCard('Shift done',m>.85?3:m>.55?2:1,[['Stars',`${s.st} of ${s.L.length*3}`],['Pieces of work',s.L.length]],s.pay+fin);bzpSnd('ck-tada',{g:.4});xpGain(20+s.st*4);saveProfile();if(first){xpGain(120);bolLicence(s.pl);}return;}
  s.j={T:s.L[s.i].T};if(s.j.T.pick)s.j.T.pick();bzpHud();}
/* starts a piece of work, on its own or as part of a shift */
function bzpGo(T){if(BZP.cur)return;const j=BZP.cur={T};if(BZP.sh)BZP.sh.j=j;T.start(r=>{if(BZP.cur!==j)return;BZP.cur=null;bzpDone(true);const st=Math.max(0,Math.min(3,Math.round(r.stars)))||0,lv=T.lv,pay=Math.round(BZP_PAY[lv]*[.35,.7,1,1.45][st]+(r.tip||0)),S=bzpS(),l0=bzpLv(T.place);S.pt[T.place]=(S.pt[T.place]||0)+st;bzpCount('work_'+T.id);if(r.n)bzpCount(T.id,r.n);if(typeof PW!=='undefined'&&PW.pts)PW.pts('bolon',4+st*4+lv*2,bzpMe());
    lootGive({credits:pay});bolCoin(bzpMe(),pay);bzpSnd(st>1?'props-shop-bell':'pop-large-in',{g:.35,rate:1.2});bzpCard(bzpName(T),st,r.lines,pay);xpGain(8+st*6);if(bzpLv(T.place)>l0)setTimeout(()=>{toast(`${MGR_DEF[T.place].job} · level ${bzpLv(T.place)}: ${BZP.tasks.filter(q=>q.place===T.place&&q.lv===bzpLv(T.place)).map(bzpName).join(', ')||'new work'}`,true,5200);bzpSnd('celebration-popper',{g:.6});},2600);saveProfile();
    const s=BZP.sh;if(s){s.st+=st;s.pay+=pay;s.j=null;s.w=1.6;}bzpHud();});bzpHud();}
function bzpStop(){const s=BZP.sh;bzpDone(true);if(BZP.cur&&BZP.cur.T.stop)BZP.cur.T.stop();BZP.cur=null;BZP.sh=null;bzpHud();if(BOL.arr&&!BOL.job)BOL.arr.visible=false;return s;}
/* ---- things to right click ---- */
function bzpSpot(o){BZP.spots.push(o);return o;}
{const r0=bolReach;bolReach=function(){if(!BZP.on||BZP.act&&!BZP.act.walk||!fp||!BOL.on||!BOL.done||BOL.warm||flight||fp.inRocket||dlg||BOL.ride)return BZP.act&&!BZP.act.walk?null:r0();const me=bzpMe(_bqR);let b=null,bd=9;const ask=(p,r,q,w=1)=>{const d=p.distanceTo(me)*w;if(d<r*w&&d<bd){bd=d;b=q;}};
   const j=BZP.sh&&BZP.sh.j;if(j&&!BZP.cur&&!j.T.self){const p=j.T.at();if(p)ask(p,j.T.r||2.6,{k:'bzp',t:bzpName(j.T),s:j.T.a||'Begin',use:()=>bzpGo(j.T)},.4);}
   for(const s of BZP.spots){if(s.on&&!s.on())continue;const p=s.at();if(p)ask(p,s.r||1.8,{k:'bzp',t:typeof s.t==='function'?s.t():s.t,s:typeof s.s==='function'?s.s():s.s,use:s.use},s.w||.8);}
   if(b){const M=MGR.find(N=>N.p.distanceTo(me)<1.5);if(M&&!(BZP.act&&BZP.act.walk))return r0();return b;}if(BZP.act&&BZP.act.walk&&BZP.act.only)return null;return r0();};
 const u0=bolUse;bolUse=function(){const q=bolReach();if(q&&q.k==='bzp'){q.use();return true;}return u0();};}
/* ---- talking to the two managers: work ---- */
{const t0=bolTalk;bolTalk=function(id){if(id!=='zoo'&&id!=='park')return t0(id);const s=BZP.sh,M=bolM(id),T=BTALK[id];if(BOL.job)return t0(id);if(s||BZP.cur){bolSay(id,[s&&s.pl===id?(id==='zoo'?'Still at it? The animals can tell time, you know.':'The show goes on! Your arrow shows you where!'):'You\'re on somebody else\'s clock, my friend.'],[['On my way!',null],['I\'d like to stop the shift',()=>bzpStop()]]);return;}
   if(M.st>=2&&!M.told){M.told=1;saveProfile();bolSay(id,T.done,[['Thank you!',null]]);return;}const go=()=>bzpShift(id);if(M.st===0){M.st=1;saveProfile();bolSay(id,[...T.hi,BZP_ASK[id]],[['I\'ll do it!',go],['Maybe later',null]]);return;}bolSay(id,[M.st===1?BZP_ASK[id]:pick(BZP_AGAIN[id])],[['Start the shift',go],['Not today',null]]);};}
const BZP_ASK={zoo:'Some of them haven\'t had breakfast. Do a round for me, and I\'ll license you to keep animals yourself.',park:'I\'m three hands short today, and I only have two. Work a shift and I\'ll make you a licensed showman!'},
 BZP_AGAIN={zoo:['They asked for you. Well, they screamed. Same thing.','Somebody has to do it, and the llama said no.','The capybaras voted. It\'s you.'],park:['The crowd is hungry, the crowd is loud, the crowd is ours!','Another day, another four hundred balloons! Ready?','My left boot is in the coaster. Otherwise all is well! A shift?']};
/* ================= every frame ================= */
function bzpEnter(){BZP.on=1;const z0=CRK.zoo;if(!z0.bzp){CRK.zoo=(k,S,B,dt)=>{S.B=B;z0(k,S,B,dt);if(S.post){S.post(S,B,dt);B.solve();}};CRK.zoo.bzp=1;}bzpPens(0);for(const f of BZP.enter||[])f();}
function bzpTick(dt,t){if(!fp||BOL.warm)return;BZP.t=t;if(!BZP.on)bzpEnter();if((BZP.pt=(BZP.pt||0)+dt)>.3){bzpPens(BZP.pt);BZP.pt=0;}const s=BZP.sh,A=BZP.act;if(s){s.t+=dt;if(s.w&&(s.w-=dt)<=0){s.w=0;bzpNext();}}
  if(A){A.t+=dt;if(A.tick)A.tick(A,dt,t);if(BZP.act===A&&(A.bar||A.live))bzpHud();}for(const f of BZP.life||[])f(dt,t);bzpFlyTick(dt);
  /* the arrow over the next piece of work */const j=s&&s.j;if(j&&!BZP.cur&&!BOL.job){const p=j.T.at();if(p){const a=bolArrow(),u=_bqU.copy(p).normalize(),f=_bqF.set(.3,.1,1);f.addScaledVector(u,-f.dot(u)).normalize();a.visible=true;a.position.copy(p);a.quaternion.setFromRotationMatrix(_bqM.makeBasis(_bqR.crossVectors(u,f),u,f));const m=a.userData.m;m.position.y=(j.T.ay||1.5)+.12*Math.sin(t*4.2);m.rotation.y=t*1.8;a.userData.r.scale.setScalar(.8+.15*Math.sin(t*4.2));a.userData.r.position.y=.05;}}else if(!BOL.job&&BOL.arr)BOL.arr.visible=false;
  if(s&&fp.p.angleTo(bolFrame(s.pl).o)*R>120){bzpStop();toast('You left the shift');}}
{const l0=bolLife;bolLife=function(dt,t){l0(dt,t);bzpTick(Math.min(dt,.1),t);};const v0=bolLeave;bolLeave=function(){v0();bzpStop();for(const f of BZP.leave||[])f();BZP.on=0;};}
BZP.enter=[];BZP.life=[];BZP.leave=[];
/* ================= small things flying about ================= bubbles, crumbs, drops, hay: one draw a kind */
function bzpBits(id,geo,mat,max=160){const m=new THREE.InstancedMesh(geo,mat,max);m.frustumCulled=false;m.castShadow=false;m.count=0;m.raycast=()=>{};m.userData.lsw=1e9;return BZP.fly[id]={m,L:[],max};}
function bzpFly(id,p,v,o={}){const B=BZP.bits(id);if(B.L.length>=B.max)B.L.shift();B.L.push({p:p.clone(),v:v.clone(),t:0,T:.8,r:.04,g:9,...o});}
const BZP_BIT={foam:[0xffffff,.35],crumb:[0xd89a4a,.9],drop:[0x8fd4f4,.15],hay:[0xe0c060,.9],mud:[0x6a4a2a,.8],heart:[0xf0507a,.5],spark:[0xffd84a,.4]};
BZP.bits=id=>{let B=BZP.fly[id];if(!B){const[c,r]=BZP_BIT[id],g=id==='hay'?new THREE.CylinderGeometry(.18,.18,2.6,4):id==='heart'?(()=>{const s=new THREE.Shape();s.moveTo(0,-1);s.bezierCurveTo(-1.6,.1,-1,1.3,0,.45);s.bezierCurveTo(1,1.3,1.6,.1,0,-1);return new THREE.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false,curveSegments:6});})():new THREE.IcosahedronGeometry(1,1);B=bzpBits(id,g,new THREE.MeshStandardMaterial({color:c,roughness:r,emissive:id==='spark'||id==='heart'?c:0,emissiveIntensity:.35}),id==='foam'?260:120);bolG().add(B.m);}return B;};
function bzpFlyTick(dt){for(const id in BZP.fly){const B=BZP.fly[id];if(!B.L)continue;let n=0;for(let i=B.L.length-1;i>=0;i--){const q=B.L[i];q.t+=dt;if(q.t>q.T){B.L.splice(i,1);continue;}if(q.g||q.v.lengthSq()){_bqU.copy(q.p).normalize();q.v.addScaledVector(_bqU,-q.g*dt);if(q.dr)q.v.multiplyScalar(Math.max(0,1-q.dr*dt));q.p.addScaledVector(q.v,dt);if(q.fl&&q.p.length()<q.fl){q.p.setLength(q.fl);q.v.multiplyScalar(.2);}}}
    for(const q of B.L){const k=q.t/q.T,s=q.r*(q.in?bzpE(q.t/q.in):1)*(k>.7?1-bzpE((k-.7)/.3):1);if(id==='heart')_bqQ.copy(camera.quaternion);else _bqQ.setFromAxisAngle(_bqF.set(.5,.7,.5).normalize(),(q.sp||0)*q.t+(q.a||0));B.m.setMatrixAt(n++,_bqM.compose(q.p,_bqQ,_bqR.setScalar(s)));}B.m.count=n;B.m.visible=n>0;if(n)B.m.instanceMatrix.needsUpdate=true;}}
/* a burst of n of them at p, away from the ground */
function bzpBurst(id,p,n,o={}){const u=p.clone().normalize();for(let i=0;i<n;i++){const v=bzpV(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar((o.v||2)*1.6).addScaledVector(u,o.up??2);bzpFly(id,p,v,{r:(o.r||.035)*(.6+.8*Math.random()),T:(o.T||.8)*(.7+.6*Math.random()),sp:8*Math.random(),a:Math.random()*6,...(o.q||{})});}}
