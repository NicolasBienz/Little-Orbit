/* ---------- where the mailbox stands ----------
   One on each planet of the player's own (home, New Home), free, from the first lot on: a thing of the type 'mailbox' in state.items, just outside a lot (OUT m from its edge), its back to it. How it looks: 13zx-mailbox, its life: 13zy-use-mailbox.
   rec.mb = {l: the lot, s: which side (px nx pz nz), u: metres along that side from its middle, w, h: how big the lot was then, a: 1 = nobody has put it anywhere yet, d: 1 = it has found the front door}. rec.p and rec.f follow from it.
   MBX.settle()   asked before every commit (so building, resizing, turning, selling a lot, undo and old saves all come by here): puts one there if there's none, keeps it at its lot, sends it to the next one when its lot is gone. state.mbLk: its style while there's no lot.
   MBX.key()      its key in state.items ('' = none), MBX.spot() → {p: unit vector, f, rec, key}
   MBX.here(lot)  "Put the mailbox here" in the lot's panel. Moving it by hand (startMove, updateHover) slides it along the edges of all lots.
   It can't be destroyed, sold, stored or copied, and it's never in the way of a lot: it steps aside. ---------- */
{
const OUT=.46,RR=.34,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),is=r=>r&&r.type==='mailbox';
MBX.own=()=>!!state&&!!state.items&&(here()==='home'||here()==='nhome');
/* ---- the edges of a lot ---- */
const HALF=(F,s)=>(s[1]==='x'?F.h:F.w)*T/2,OUTN=(F,s,v=new V3())=>v.copy(s[1]==='x'?F.ex:F.ez).multiplyScalar(s[0]==='p'?1:-1);
const at=(F,s,u,o=OUT)=>{const sg=s[0]==='p'?1:-1,x=s[1]==='x';return lp(F,x?(sg>0?F.w+o/T:-o/T):F.w/2+u/T,x?F.h/2+u/T:(sg>0?F.h+o/T:-o/T),0).normalize();};
const SID=['pz','px','nz','nx'];
/* the ways out on the ground: [side, u, how far the door is from the edge] */
function doorsOut(lot){const F=LF.get(lot),L=[];if(!F)return L;for(const k in state.doors){const w=state.walls[k];if(!w||w.lot!==lot||(w.l||0)>0)continue;const D=doorInfo(k);if(!D)continue;const c=lotLocal(F,D.dir);if(!c)continue;
    const n=[D.n.dot(F.ex),D.n.dot(F.ez)],inn=g=>{const i=Math.floor((c.X+n[0]*g)/T+F.w/2),j=Math.floor((c.Z+n[1]*g)/T+F.h/2);return i>=0&&j>=0&&i<F.w&&j<F.h&&!!state.floors[fk(lot,i,j,0)];},off=g=>Math.abs(c.X+n[0]*g)>F.w*T/2||Math.abs(c.Z+n[1]*g)>F.h*T/2;
    const o=[-1,1].filter(g=>!inn(g)||off(g));let b=1e9,s='',u=0;/* no floor laid on either side: out is towards the nearer edge */for(const g of o){const dx=n[0]*g,dz=n[1]*g;
    if(Math.abs(dx)>.05){const t=((dx>0?1:-1)*F.w*T/2-c.X)/dx;if(t<b){b=t;s=dx>0?'px':'nx';u=c.Z+dz*t;}}if(Math.abs(dz)>.05){const t=((dz>0?1:-1)*F.h*T/2-c.Z)/dz;if(t<b){b=t;s=dz>0?'pz':'nz';u=c.X+dx*t;}}}if(s)L.push([s,u,Math.max(0,b)]);}
  return L.sort((a,b)=>a[2]-b[2]);}
/* ---- may it stand there? '' or what's in the way ---- */
const _q=new V3();
function why(F,s,u,D,skip){const d=at(F,s,u);if(waterDist(d)<.45||waterDist(at(F,s,u,OUT+.9))<.1)return'water';for(const G of LF.values())if(G!==F&&(insideLot(G,d,.3)||insideLot(G,at(F,s,u,OUT+.55),0)))return'lot';
  if(!freeOk(d,RR,skip,true))return'thing';const g=groundH(d);if(g>.3||g<-.2)return'ground';for(const o of[[u-.35,OUT],[u+.35,OUT],[u,OUT+.6]])if(Math.abs(groundH(at(F,s,...o))-g)>.16)return'ground';
  if(typeof pathAtDir==='function')for(const o of[-.3,0,.3]){const p=pathAtDir(at(F,s,u+o));if(p&&p.D>0)return'path';}
  for(const q of D)if(q[0]===s&&q[2]<3.2&&Math.abs(q[1]-u)<.85)return'door';return'';}
/* the best free place at a lot. want: {s, u} = as near to there as it goes */
function best(lot,want,skip){const F=LF.get(lot);if(!F)return null;const D=doorsOut(lot),C=[],me=fp?fp.p:null;
  const P={};if(!D.length&&!want&&typeof pathAtDir==='function')for(const s of SID){const H=HALF(F,s);for(let u=-H;u<=H;u+=.3){const p=pathAtDir(at(F,s,u,.7));if(p&&p.D>0)(P[s]||(P[s]=[])).push(u);}}
  /* neither a door nor a path: the side towards the rocket, or where he looks from */
  const w=Object.values(state.items).find(r=>r.type==='wreck'&&r.p),to=w?_q.fromArray(w.p).normalize():camera.position.clone().normalize(),q=to.clone().addScaledVector(F.c,-to.dot(F.c)),dir=s=>-OUTN(F,s).dot(q)/(q.length()||1),rk={};SID.forEach(s=>rk[s]=dir(s));
  for(const s of SID){const H=HALF(F,s);for(let u=-H+.3;u<=H-.29;u+=.2){let c;if(want)c=at(F,s,u).distanceTo(at(F,want.s,want.u))*R+(s===want.s?0:.8);
      else if(D.length){c=30;D.forEach((d,i)=>{if(d[0]===s)c=Math.min(c,Math.abs(Math.abs(d[1]-u)-1.25)+i*3+(d[2]>6?8:0));});}
      else if(P[s])c=Math.abs(Math.min(...P[s].map(v=>Math.abs(v-u)))-.75);else c=20+rk[s]*8+Math.abs(u-H*.5);
      if(me&&me.distanceTo(at(F,s,u))*R<.9)c+=60;C.push([c,s,u]);}}
  C.sort((a,b)=>a[0]-b[0]);for(const[,s,u]of C)if(!why(F,s,u,D,skip))return{l:lot,s,u,d:D.length?1:0};
  /* nothing is free round it: anywhere that isn't water or another lot */for(const[,s,u]of C){const y=why(F,s,u,[],skip);if(y!=='water'&&y!=='lot'&&y!=='thing')return{l:lot,s,u,d:D.length?1:0};}return null;}
/* ---- put it there ---- */
function put(rec,S){const F=LF.get(S.l),d=at(F,S.s,S.u),f=OUTN(F,S.s);f.addScaledVector(d,-f.dot(d)).normalize();rec.p=d.toArray();rec.f=f.toArray();const m=rec.mb={l:S.l,s:S.s,u:Math.round(S.u*1e4)/1e4,w:F.w,h:F.h};if(S.a)m.a=1;if(S.d)m.d=1;weedsOut(rec);}
let KC=null;const find=()=>{const L=[];for(const k in state.items)if(is(state.items[k]))L.push(k);return L;};
MBX.key=()=>{if(!state||!state.items)return'';if(KC&&KC.s===state.items&&KC.v===ITMV)return KC.k;KC={s:state.items,v:ITMV,k:find()[0]||''};return KC.k;};
MBX.spot=()=>{const k=MBX.key(),r=k&&state.items[k];return r?{key:k,rec:r,p:new V3(...r.p),f:new V3(...r.f)}:null;};
const redo=(k,rec)=>{removeObj('items',k);addObj('items',k,rec);};
const busy=()=>is(moving?.rec)||typeof PULL!=='undefined'&&!!PULL.on||drag&&(drag.type==='lotmove'||drag.type==='resize');
/* true when something changed */
MBX.settle=()=>{if(!MBX.own()||busy())return false;const K=find();for(const k of K.slice(1)){delete state.items[k];removeObj('items',k);}
  const ids=Object.keys(state.lots||{}).filter(id=>LF.get(id)),k=K[0];let rec=k&&state.items[k],ch=K.length>1;
  if(!ids.length){if(rec){if(rec.lk)state.mbLk=rec.lk;delete state.items[k];removeObj('items',k);return true;}return ch;}
  if(!rec){let S=null;for(const id of ids){S=best(id);if(S)break;}if(!S)return ch;rec={type:'mailbox'};if(state.mbLk){rec.lk=state.mbLk;delete state.mbLk;}put(rec,{...S,a:1});state.items.mailbox=rec;addObj('items','mailbox',rec);return true;}
  /* just put down by hand */const dr=MBX.drop;MBX.drop=null;if(dr&&LF.get(dr.l)&&dr.p.distanceTo(new V3(...rec.p))<1e-6){put(rec,{l:dr.l,s:dr.s,u:dr.u,d:1});redo(k,rec);return true;}
  const m=rec.mb,F=m&&LF.get(m.l),go=S=>{if(!S)return false;put(rec,S);redo(k,rec);return true;};
  if(!F){/* its lot is gone: the nearest other one */const o=new V3(...rec.p),N=ids.slice().sort((a,b)=>LF.get(a).c.distanceTo(o)-LF.get(b).c.distanceTo(o));for(const id of N){const S=best(id,null,k);if(S)return go({...S,a:1});}return ch;}
  if(m.a&&!m.d){/* the first door has come: beside it */if(doorsOut(m.l).length)return go({...(best(m.l,null,k)||m),a:1,d:1});}
  let u=m.u,s=m.s;const H=HALF(F,s)-.29;if(F.w!==m.w||F.h!==m.h){/* another size: on the same side, as near as it can be */const c=lotLocal(F,_q.fromArray(rec.p).normalize());if(c)u=cl(s[1]==='x'?c.Z:c.X,-H,H);}
  const y=why(F,s,u,doorsOut(m.l),k),far=at(F,s,u).distanceTo(_q.fromArray(rec.p).normalize())*R>.004;
  /* a path painted under it or a door in front of it by hand is his own choice */if(y&&(m.a||y!=='path'&&y!=='door')){const S=best(m.l,{s,u},k);if(S&&(S.s!==s||Math.abs(S.u-u)>.05||far))return go({...S,a:m.a,d:m.d});}
  if(far||F.w!==m.w||F.h!==m.h)return go({l:m.l,s,u,a:m.a,d:m.d});return ch;};
{const c0=commit;commit=function(){try{if(MBX.settle())natAside();/* what it stood on, or stands on now */}catch(e){console.error('mailbox',e);}return c0.apply(this,arguments);};}
/* old saves: a moment after he is there */
let t=0,seen=null;MBX.placeTick=dt=>{if(state===seen&&(t-=dt)>0)return;seen=state;t=2;if(!intro&&!flight&&MBX.own()&&!MBX.key()&&!busy()&&Object.keys(state.lots||{}).length)commit();};
/* ---- moved by hand ---- */
MBX.drop=null;
const near=dir=>{let b=null;for(const[l,F]of LF){const c=lotLocal(F,dir);if(!c)continue;for(const s of SID){const H=HALF(F,s)-.29,u=cl(s[1]==='x'?c.Z:c.X,-H,H),d=at(F,s,u).distanceTo(dir);if(!b||d<b.d)b={l,s,u,d};}}return b;};
{const u0=updateHover;updateHover=function(){if(!is(moving?.rec)||tool!=='item'||fp||intro)return u0.apply(this,arguments);if(!pointer||drag?.type==='cam'||drag?.type==='pan')return;aim(pointer);canvas.style.cursor='';hl.visible=marker.visible=false;const dir=pickSphere(),n=dir&&near(dir);if(!n){hideAll();hover=null;return;}
   const F=LF.get(n.l),D=doorsOut(n.l);let bad=why(F,n.s,n.u,D,moving.key);/* the next free place, if it's near */if(bad){const S=best(n.l,n,moving.key);if(S&&at(LF.get(S.l),S.s,S.u).distanceTo(at(F,n.s,n.u))*R<1.7){n.s=S.s;n.u=S.u;bad='';}}
   const d=at(F,n.s,n.u),f=OUTN(F,n.s);f.addScaledVector(d,-f.dot(d)).normalize();MBX.drop={l:n.l,s:n.s,u:n.u,p:d};hover={dir:d,f,bad:!!bad,free:1,top:0,say:undefined,why:'',tell:{water:'That spot is in the water',path:'A path runs there',door:'That\'s in front of a door',ground:'The ground isn\'t even there'}[bad]||'Something is in the way'};
   const k='mb'+d.toArray().map(x=>x.toFixed(4))+bad;if(k!==hoverKey){hoverKey=k;clearGhost();const o=ghostReal(ITEM_BY.mailbox.make({...moving.rec}),!!bad);freeFrame(o,d,f,.01);ghost.add(o);}
   freeFrame(foot,d,f,.03);foot.scale.setScalar(RR);ringMat.color.set(bad?0xff3355:0x19f0ff);foot.visible=true;};}
/* ---- the lot's panel, the mailbox's own ---- */
const lots=()=>Object.keys(state.lots||{}).length;
MBX.here=lot=>{const S=MBX.spot(),F=LF.get(lot);if(!S||!F)return false;const n=best(lot,null,S.key);if(!n){toast('No free place beside this lot');return false;}begin();changed();const rec=JSON.parse(JSON.stringify(S.rec));put(rec,{...n,d:1});state.items[S.key]=rec;redo(S.key,rec);commit();sfx('built');toast('The mailbox stands here now',true);return true;};
const HOW='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M12.500 17v9h3.500v-9" fill="#a8703a" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/><path d="M4 17V11a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v6Z" fill="#c9d3dc" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/><path d="M4 17V11a5 5 0 0 1 10 0v6Z" fill="#8d9aa8" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/><path d="M19 12V3h5v4h-3" fill="#d8342c" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/></svg>';MBX.svg=HOW;
{const p0=openPop;openPop=function(o,x,y){const r=p0.apply(this,arguments);if(popSel&&popSel.kind==='lots'&&MBX.own()){const S=MBX.spot();if(S&&S.rec.mb&&S.rec.mb.l!==popSel.key&&lots()>1&&!$('popB').querySelector('[data-p=mbhere]')){const b=document.createElement('button');b.dataset.p='mbhere';b.className='mbHere';b.innerHTML=HOW+'<span>Put the mailbox here</span>';$('popB').querySelector('[data-p=rmlot]')?.before(b);const q=$('pop');if(!q.hidden)popPlace(-2,98);}}return r;};
 $('pop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!popSel)return;const p=b.dataset.p,k=popSel.key;if(p==='mbhere'){e.stopPropagation();closePop();MBX.here(k);}else if(p==='mbmove'){e.stopPropagation();closePop();startMove(k);}else if(is(state.items[k])&&popSel.kind==='items'&&['store','sell','copy','bprint'].includes(p))e.stopPropagation();},true);
 const o0=objIcons;objIcons=function(sel,def,rec){const r=o0.apply(this,arguments);if(sel&&is(rec)&&OI.el&&!OI.el.hidden){OI.el.innerHTML=`<button data-p="mbmove" class="mbMove">${HOW}<span>Move</span></button>`;objIconsTick();}return r;};}
/* ---- what it can't do ---- */
{const d0=del;del=function(kind,key){if(kind==='items'&&is(state.items[key]))return;return d0.apply(this,arguments);};
 const p0=pickObj;pickObj=function(){const o=p0.apply(this,arguments);return o&&tool==='delete'&&o.userData.kind==='items'&&is(state.items[o.userData.key])?null:o;};
 const r0=rotateItem;rotateItem=function(key){if(is(state.items[key]))return false;return r0.apply(this,arguments);};
 const s0=selContents;selContents=function(){const c=s0.apply(this,arguments);c.items=c.items.filter(k=>!is(state.items[k]));return c;};
 const w0=lotWhy;lotWhy=function(){const k=MBX.key(),r=k&&state.items[k];if(!r)return w0.apply(this,arguments);r.lot='~';try{return w0.apply(this,arguments);}finally{delete r.lot;}};}
}
