/* ---------- taking a label off a lot (13n5fb1b, LBO; the var stands in 13n5f0) ----------
   Restaurant, Store, Hotel, Zoo, Theme park: only the label goes, what is built stays as it is. A party's label goes by itself (13zx-party-2-host) and is left alone here. Three ways:
     the lot's panel (#rmPan): "Remove label" at the bottom (LBO.html, data-r="unlabel"); the row at the top is a plain heading · a card "Remove label" next to the label cards, in all three build menus (LBO.arm: the next lot clicked, on whatever stands on it; the names of the lots with a label light up) · Ctrl+Z after putting one on.
   A click on the name over a lot opens its panel (pointerdown on the canvas, before 06 sees it; dragging from there still moves the view).
   LBO.of(lot) → 'rst' | 'store' | ... | null · LBO.off(lot) takes it off: one step of undo.
   What is kept: hired people, stars, prices, takings in profile.rst / profile.bzn (by kind, not by lot) · the name: a restaurant's in L.rn, the others' and one that made way for another label in L.lb {kind: name} · private rooms in L.rm[].pv. An old restaurant (a room labelled Diner, rm[].d) comes back as a label on the lot, with that room's name.
   What ends at once: open, what it earns from afar (S.k), the group of the day of that kind (what he handed over for it, r.got, goes back in his bag), a supplier's crate (its goods too).
   The people: store, hotel, zoo, park: end() in 13n5fb0. Restaurant: LBO.close, for LBO.T seconds at most (RSL.gone, 13n5f2): who eats finishes the bite, the others get up, staff puts down what it holds, everybody walks out by the door. LBO.back = the label is there again meanwhile. Test: tools/restaurant/lot/unlabel.js, unlabel.py */
cues({/*cues*/
labelOff:'click-clip-medium .75 r.92 + foley-paper-slide .7 r1.1 @.07',   /* a tag is unclipped and pulled off */
/*end*/});
{
const S_=k=>k==='rst'?rslSave():bzSave(k),nm=k=>k==='rst'?'Restaurant':BZV.K[k].n;
const LAB=LBO.LAB='<svg viewBox="0 0 28 28" aria-hidden="true"><g stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M13.500 4H23a1.500 1.500 0 0 1 1.500 1.500V15L14.500 25 3.500 14Z" fill="#fff7e4"/><circle cx="19.500" cy="9" r="2" fill="#14112b" stroke="none"/><path d="M4 4 24.500 24.500" fill="none" stroke-width="6.500"/><path d="M4 4 24.500 24.500" fill="none" stroke="#ffd84a" stroke-width="2.600"/></g></svg>';
LBO.T=45;LBO.arm=0;
LBO.of=id=>{const L=state&&state.lots&&state.lots[id];if(!L||!bizMine(id))return null;if(L.bz)return L.bz!=='party'&&BZV.K[L.bz]?L.bz:null;return RST_LOT&&(L.rs||L.rm&&L.rm.some(m=>m.d))?'rst':null;};
const all=()=>bizHere()&&state&&state.lots?Object.keys(state.lots).filter(LBO.of):[];
/* ================= off ================= */
/* nothing more comes in: closed, not from afar either, the group of the day called off */
const quiet=k=>{const S=S_(k);S.open=0;delete S.k;const r=profile.bzg&&profile.bzg.r;if(r&&r.st&&r.k===k){r.st='';if(r.got&&Object.keys(r.got).length)PW.give({res:r.got},here());delete r.got;}saveProfile();if(BZV.supplier)BZV.supplier.clear(k);};
{const b0=bzLabel;bzLabel=function(lot,k){const A=state.lots[lot],was=LBO.of(lot),bz=A&&A.bz,n=A&&A.bn,rn=A&&(A.rs||was==='rst')&&(A.rn||(A.rm||[]).find(m=>m.d&&m.n)?.n);if(!b0.apply(this,arguments))return false;
  const L=state.lots[lot],M={...L.lb};if(bz&&bz!==k&&bz!=='party'){if(n)M[bz]=n;else delete M[bz];}
  if(k){/* it was a restaurant: a lot is one thing */if(rn)M.rst=rn;if(L.rm&&L.rm.some(m=>m.d)){L.rm=L.rm.map(({d,...m})=>m).filter(m=>m.n||m.h||m.pv);if(!L.rm.length)delete L.rm;}if(bz!==k){if(M[k])L.bn=M[k];else delete L.bn;/* not the name of what stood there before */}delete M[k];}
  if(Object.keys(M).length)L.lb=M;else delete L.lb;save();if(was&&was!==k&&(was==='rst'?!rmLot():!bzLot(was)))quiet(was);renderTray();return true;};
 const r0=rmLabel;rmLabel=function(lot,on){const A=state.lots[lot],was=LBO.of(lot),rn=A&&!A.rn&&(A.rm||[]).find(m=>m.d&&m.n)?.n;if(!r0.apply(this,arguments))return false;
  const L=state.lots[lot],M=L.lb;if(!on&&rn)L.rn=rn;if(on&&M&&M.rst){if(!L.rn)L.rn=M.rst;L.lb={...M};delete L.lb.rst;if(!Object.keys(L.lb).length)delete L.lb;}save();if(!on&&was==='rst'&&!rmLot())quiet('rst');renderTray();return true;};
 const z0=resized;resized=function(id,side,k){const r=z0(id,side,k),L=state.lots[id];if(L.lb)r.rec.lb={...L.lb};return r;};
 const g0=growLot;growLot=function(id,col){const lb=state.lots[id]&&state.lots[id].lb,r=g0(id,col),L=state.lots[id];if(L&&lb&&!L.lb){L.lb=lb;save();}return r;};}
LBO.off=id=>{const k=LBO.of(id);if(!k||!(k==='rst'?rmLabel(id,false):bzLabel(id,null)))return false;cue('labelOff');toast(`Label removed · ${nm(k)}`,true);{const t=$('toast');t.classList.add('lbZ');setTimeout(()=>t.classList.remove('lbZ'),2400);}/* over the panel, till the next one */return true;};
/* ================= in the lot's panel ================= */
LBO.html=id=>LBO.of(id)?`<button data-r="unlabel" class="rmU">${LAB}<span>Remove label</span></button>`:'';
{const c0=RSL.pan.click;RSL.pan.click=(r,b,P)=>{if(r!=='unlabel')return c0(r,b,P);if(LBO.off(P.lot)){rmPaint();canvas.focus();}return true;};}
/* ================= a card in the build menus ================= */
const disarm=()=>{if(!LBO.arm)return;LBO.arm=0;canvas.classList.remove('lbo');};
{const b0=beltList,pic='data:image/svg+xml;utf8,'+encodeURIComponent(LAB.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ').replace('<g ','<rect width="28" height="28" fill="#d8302a"/><g '));
 beltList=function(){const L=b0(),B=BELT,A=all();if(!A.length)return L;if(B.view==='tool'?tool!=='lot':B.cat!=='structure'&&(B.cat!=='manage'||B.room&&!A.some(id=>{const k=LBO.of(id);return B.room===(k==='rst'?'mgfood':BZV.K[k].room);})))return L;
  let i=-1;L.forEach((e,j)=>{if(e&&/^(rlabel$|bzl:)/.test(e.key))i=j;});if(i<0)return L;return[...L.slice(0,i+1),{key:'unlabel',act:'unlabel',name:'Remove label',price:'Free',sub:'',icon:pic,on:!!LBO.arm},...L.slice(i+1)];};
 const d0=doAct;doAct=function(a){if(a!=='unlabel'){disarm();return d0.apply(this,arguments);}const on=!LBO.arm;setTool('pick');RLB.arm=0;BZV.arm=null;if(on){LBO.arm=1;deselectLot();canvas.classList.add('lbo');toast('Click a lot',true);}renderTray();canvas.focus();};
 const s0=setTool;setTool=function(){disarm();return s0.apply(this,arguments);};
 addEventListener('keydown',e=>{if(e.code!=='Escape'||!LBO.arm||fp||!$('menuWrap').hidden)return;e.preventDefault();e.stopImmediatePropagation();disarm();renderTray();},true);}
/* ================= the names over the lots ================= */
const tags=()=>{const b=$('rmTags');return b?b.getElementsByClassName('lb'):[];};
const tagAt=(x,y)=>{for(const e of tags()){const r=e.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return e.dataset.k.split('|')[0];}return null;};
const plain=()=>!fp&&!intro&&!flight&&!moving&&(tool==='look'||tool==='pick');
/* the lot under the pointer: by its name, by what stands on it, by its ground */
const lotAt=(x,y)=>{const t=tagAt(x,y);if(t)return t;aim({x,y});const o=clickable()||pickWall(),K=o&&o.userData.kind,k=o&&o.userData.key;if(o){if(K==='lots')return k;const r=(K==='doors'||K==='windows'?state.walls:state[K]||{})[k];if(r&&r.lot)return r.lot;}const d=pickSphere();if(d)for(const[id,F]of LF)if(insideLot(F,d,0))return id;return null;};
const open=(id,x,y)=>{if(!state.lots[id])return;if(tool!=='pick')setTool('pick');deselectWall();selectLot(id);const o=objs.lots.get(id);if(o)openPop(o,x,y);rmOpen(id,-1,-1,x,y);cue('tap');};
canvas.addEventListener('pointerdown',e=>{if(e.button!==0||e.altKey||!plain())return;const t=tagAt(e.clientX,e.clientY);if(!t&&!LBO.arm)return;
 e.stopImmediatePropagation();closePop();canvas.focus();try{canvas.setPointerCapture(e.pointerId);}catch(x){}pointer={x:e.clientX,y:e.clientY};drag={type:'pan',x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,obj:null,lbo:t||1};},true);
canvas.addEventListener('pointerup',e=>{const d=drag;if(!d||!d.lbo||d.type!=='pan')return;e.stopImmediatePropagation();drag=null;canvas.style.cursor='';hoverKey='~';const x=e.clientX,y=e.clientY;if(Math.hypot(x-d.sx,y-d.sy)>=5)return;
 if(!LBO.arm)return open(d.lbo,x,y);const id=lotAt(x,y);if(!id||!LBO.of(id)){cue('nope');toast(id?'No label on this lot':'Click a lot',true);return;}
 disarm();if(LBO.off(id)){selectLot(id);rmOpen(id,-1,-1,x,y);}renderTray();},true);
let ht=0,was='';
const glow=dt=>{const T=tags();if(!T.length&&!LBO.arm&&!was)return;if(fp&&LBO.arm){disarm();renderTray();}const on=!!LBO.arm;if((ht-=dt)>0)return;ht=.08;const b=$('rmTags');if(!b)return;if(b.classList.contains('un')!==on)b.classList.toggle('un',on);
 const p=plain()&&!drag&&pointer,h=p?(on?lotAt(p.x,p.y):tagAt(p.x,p.y))||'':'';for(const e of T){const q=e.dataset.k.split('|')[0]===h;if(e.classList.contains('hot')!==q)e.classList.toggle('hot',q);}
 if(!on&&p&&(h||was))canvas.classList.toggle('lboT',!!h);else if(!h)canvas.classList.remove('lboT');was=h;};
{const b0=bolTick;bolTick=function(dt){const r=b0(dt);safe(glow,dt);return r;};}
/* ================= everybody goes home from the restaurant ================= */
/* on foot to the way in, a step aside, and he gets small as those of the shops do */
function*home(V,N){N.over=1;yield{wait:.3+Math.random()*.7,pose:'look'};const e=V.see&&V.see[0];if(e){const c=lp(V.F,e[0]/T+V.F.w/2+(Math.random()-.5)*2.4,e[1]/T+V.F.h/2+(Math.random()-.5)*2.4,0),d=RSL.near(V,c,1.6);if(d)yield{go:{p:d.multiplyScalar(R+V.floor(d)),f:N.f.clone(),at:V.lot}};}yield*small(N);}
function*small(N){N.s1=N.s1||N.sc;let k=1;yield{until:dt=>{k-=dt*2.4;N.sc=Math.max(.01,N.s1*k*k*(3-2*k));return k<=.03;}};}
const clear=V=>{for(const j of V.jobs.slice())if(!j.who&&!(j.for&&j.for.st==='eat'))rsOver(V,j);};
LBO.close=(V,away)=>{LBO.away=away;LBO.cut=0;RSL.reset();RSL.boardOff();away(V,0,G=>G.st!=='eat');for(const N of V.staff.slice()){const r=N.r0;rstFire(V,N);N.r1=r;N.r0=null;N.over=1;N.way=null;N.g=home(V,N);}clear(V);};
LBO.back=V=>{for(const N of RSL.C.L)if(N.r1&&!N.gone){N.r0=N.r1;N.r1=null;N.over=0;if(N.s1){N.sc=N.s1;N.s1=0;}N.way=null;rstHire(V,N,N.r0);}rslStaff();};
{const t0=rstTick;rstTick=function(V,dt,t){const r=t0(V,dt,t);if(V!==RSL.V||!RSL.gone)return r;if(!LBO.cut&&RSL.gone<LBO.T-7){LBO.cut=1;LBO.away(V,0);}clear(V);
  for(const N of RSL.C.L){if(N.gone||N.r1||N.hm||!N.guest)continue;if(!N.on){/* still in the bus */N.gone=1;continue;}if(N.over&&!N.rg&&!(N.cmd&&(N.cmd.sit||N.cmd.hop))){N.hm=1;N.cmd=null;N.way=null;N.g=home(V,N);}}
  /* whoever still can't get out */if(RSL.gone<1.2)for(const N of RSL.C.L)if(N.on&&!N.sm){N.sm=1;N.cmd=null;N.way=null;N.seat=null;N.g=small(N);}return r;};
 const s0=RSL.stars;RSL.stars=dt=>{if(!RSL.gone)s0(dt);};
 const o0=RSL.own;RSL.own=(dt,t)=>{const b=$('rstMk'),h=RSL.gone?'none':'';if(b&&b.style.display!==h)b.style.display=h;if(RSL.gone){RSL.todo=[];return;}return o0(dt,t);};
 const q0=rslReach;rslReach=function(){return RSL.gone?null:q0.apply(this,arguments);};}
}
