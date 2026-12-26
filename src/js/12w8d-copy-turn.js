/* ---------- build mode: copying a thing, and turning one by hand (the user's wishes) ----------
   Copy: the icon beside storage and sell. The same thing, looking just the same and turned the same way, is in your hand and stays there: every click puts one down for its real price, until you let it go
   (Esc, Ctrl, or its card again). It is a move (`moving`, 05) of a thing that isn't in the world: moving.copy = what one costs, moving.key null; so whatever a moved thing keeps, a copy keeps too, except
   what belongs to that one thing alone (COPY_NO). Doors and windows: the door or window tool, with that look and size.
   Turning: select a thing, hold the right button on it and move the mouse sideways: a degree at a time (Shift: 15), in the open and on lots. What only fits the squares one way goes by quarters or eighths.
   drag {type:'turn'} (06 calls turnStart, turnMove, turnEnd); nothing in `state` changes until you let go */
var COPY_NO=['p','f','lot','i','j','l','rot','y','gx','gy','hy','bp','t0','yt','dna','fid','bid','ks','wt','placed','pd','rocketOf','x0'],WCOPY=null;
/* why it can't be copied: only what you could buy now too */
function copyWhy(kind,rec,def){if(!def||rec.bp)return'x';if(kind==='doors'||kind==='windows')return avail(def)?'':'locked';if(def.city||def.onePerPlanet||def.craftOnly||def.pipe||def.line&&!rec.path||def.cat==='wreck'||rec.type==='wreck'||rec.type==='steps'||(def.hide&&!def.roof)||def.cat==='wild'&&!def.price||rec.tmp)return'x';if(!avail(def))return'locked';return'';}
const copyCost=(kind,rec,def)=>kind==='items'?priceOf('items',rec)+sofaExtra(rec):def.price||0;
const COPY_SVG='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g stroke="#1b1520" stroke-width="1.7" stroke-linejoin="round"><path d="M8.2 3.4h9.1a2 2 0 0 1 2 2v9.9a2 2 0 0 1-2 2H8.2a2 2 0 0 1-2-2V5.4a2 2 0 0 1 2-2z" fill="#bfe9ff" transform="rotate(7 13 10)"/><path d="M5.6 6.9h8.7a1.9 1.9 0 0 1 1.9 1.9v9.9a1.9 1.9 0 0 1-1.9 1.9H5.6a1.9 1.9 0 0 1-1.9-1.9V8.8a1.9 1.9 0 0 1 1.9-1.9z" fill="#fff6dd"/><path d="M9.95 10.4v6.6M6.65 13.7h6.6" stroke-width="2.3" stroke-linecap="round"/></g></svg>';
/* the icon for objIcons (05) */
function copyBtn(sel,def,rec){const w=copyWhy(sel.kind,rec,def);if(w==='x')return'';const c=copyCost(sel.kind,rec,def);return`<button data-p="copy" class="copy" title="Copy${CREATIVE||!c&&!def.parts?'':` · ${[c?'₵'+fmt(c):'',def.parts?prtTxt(def):''].filter(Boolean).join(' and ')} each`}" aria-label="Copy">${COPY_SVG}</button>`;}
function copyThing(sel){const{kind,key}=sel,rec=kind==='items'?state.items[key]:kind==='doors'?state.doors[key]:state.windows?.[key],def=rec&&(kind==='items'?ITEM_BY:kind==='doors'?DOOR_BY:WIN_BY)[rec.type];if(!def)return;
  const why=copyWhy(kind,rec,def);if(why)return toast(why==='locked'?`${def.name} · not unlocked yet`:`${def.name} can't be copied`);const cost=copyCost(kind,rec,def),say=()=>toast(`${def.name} copied${CREATIVE||!cost&&!def.parts?'':` · ${[cost?'₵'+fmt(cost):'',def.parts?prtTxt(def):''].filter(Boolean).join(' and ')} each`} · Esc puts it away`,true);
  if(kind==='doors'){const L={};for(const q of['fin','fr','hw','gl','flip'])if(rec[q]!=null)L[q]=rec[q];DOOR_LAST[rec.type]=L;doorType=rec.type;setTool('door');say();return;}
  if(kind==='windows'){const o={...rec};for(const f of['type','bp','op','lk','color'])delete o[f];STY.take=null;styKeep(def,styLook(def,rec));setTool('window');windowType=rec.type;WCOPY={type:rec.type,o};renderTray();say();return;}
  const r=JSON.parse(JSON.stringify(rec));for(const f of COPY_NO)delete r[f];setTool('look');if(rec.lot&&(rec.l||0)!==lvl)setLvl(rec.l||0);itemType=rec.type;tab=def.cat==='farm'||def.cat==='home'||def.cat==='neon'?def.cat:def.stairs||def.bridge?'stairs':tab;setTool('item');
  moving={key:null,rec:r,snap:null,tops:[],copy:cost,one:1};rot=turnRot(rec);ROTH=TUCK.on.has(rec.type)?0:1;hoverKey='~';setHint();renderTray();say();}
/* how a thing stands, in the eighths of a turn the placing tools count in */
function turnRot(rec){if(rec.lot)return(((rec.rot||0)*2)%8+8)%8;if(!rec.f)return 0;const d=new V3(...rec.p).normalize(),f0=cam.t.clone().negate();f0.addScaledVector(d,-f0.dot(d)).normalize();
  const a=Math.atan2(new V3().crossVectors(f0,new V3(...rec.f)).dot(d),f0.dot(new V3(...rec.f)));return((a/(Math.PI/4))%8+8)%8;}
/* one of the copies has been put down (06): the next is in your hand already */
function copyPut(mv,rec){const def=ITEM_BY[rec.type];state.credits-=mv.copy;prtPay(def);if(def.grow)rec.t0=Date.now();if(cropTree(def.id))rec.yt=1;if(def.cat==='wild')rec.placed=1;if(SEED_T[rec.type])dnaOf(rec);}
/* ---- turning ---- */
const TURNT={el:null};
/* is the pointer on the thing, or close beside it on the screen? */
function turnOver(key,e){const o=objs.items.get(key);if(!o)return false;const b=new THREE.Box3().setFromObject(o);if(b.isEmpty())return false;const r=canvas.getBoundingClientRect(),q=new V3();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let i=0;i<8;i++){q.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(camera);if(q.z>1)return false;const x=r.left+(q.x+1)/2*r.width,y=r.top+(1-q.y)/2*r.height;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  return e.clientX>x0-28&&e.clientX<x1+28&&e.clientY>y0-28&&e.clientY<y1+28;}
/* the smallest turn it can make, degrees */
const turnStep=(def,rec)=>def.stairs||def.quarter||def.fac||def.sbelt||def.roof||rec.type==='steps'?90:rec.lot&&(def.stretch||def.bedsz)?45:1;
function turnStart(key,e){const rec=state.items[key],def=rec&&ITEM_BY[rec.type],o=objs.items.get(key);if(!def||!o||rec.bp||def.wall||def.city||def.pipe||rec.type==='fwline')return null;
  const tops=topsOn(key,rec).concat(tableSeats(key,rec).map(q=>q[0])).map(k=>objs.items.get(k)).filter(Boolean).map(t=>({t,p:t.position.clone(),q:t.quaternion.clone()}));
  return{type:'turn',key,o,rec,def,st:turnStep(def,rec),sx:e.clientX,sy:e.clientY,deg:0,at:null,moved:false,p0:o.position.clone(),q0:o.quaternion.clone(),tops,why:''};}
/* the record it would be, turned by a degrees; null (and d.why) when there's no room for it like that */
function turnRec(d,a){const{rec,def,key}=d;d.why='';if(!rec.lot){const up=new V3(...rec.p).normalize(),f=rec.f?new V3(...rec.f):basisAt(up)[0];f.applyAxisAngle(up,a*Math.PI/180);f.addScaledVector(up,-f.dot(up)).normalize();return{...rec,f:f.toArray()};}
  const r=+(((((rec.rot||0)+a/90)%4)+4)%4).toFixed(4),n={...rec,rot:r},F=LF.get(rec.lot);if(!F||def.stairs||rec.y)return n;let fit=lotFits(F,n,key,STATUES.has(rec.type)?{edge:false}:{});if(fit.ok)return n;
  const b=footRect(rec),q=fitNear(F,rec,key,(b.x0+b.x1)/2,(b.y0+b.y1)/2,r);if(q.fit.ok)return q.m;d.why=q.fit.say||(q.fit.why==='edge'?'the edge of the lot':q.fit.why);return null;}
function turnMove(d,e){const dx=e.clientX-d.sx;if(!d.moved){if(Math.hypot(dx,e.clientY-d.sy)<5)return;d.moved=true;canvas.style.cursor='ew-resize';}
  const st=Math.max(d.st,e.shiftKey?15:1),a=Math.round(dx*.5/st)*st;if(a!==d.ask){d.ask=a;const n=a?turnRec(d,a):d.rec;if(n){d.deg=a;d.at=n;turnPose(d,n,a);}}
  turnTip(d.why?`No room · ${d.why} is in the way`:turnDeg(d.deg)+'°',e.clientX,e.clientY,!!d.why);}
const turnDeg=a=>((a%360)+360)%360;
/* it, and what stands on it, seen like that: only the picture turns */
function turnPose(d,n,a){const{o}=d;if(n.lot&&(n.gx!==d.rec.gx||n.gy!==d.rec.gy||n.i!==d.rec.i||n.j!==d.rec.j)){const c=itemC(n);frameOnLot(o,LF.get(n.lot),c[0],c[1],lotY(n)+(n.y||0)+(n.hy||0),n.rot||0);}else{o.position.copy(d.p0);o.quaternion.copy(d.q0).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),a*Math.PI/180));}
  const w=o.quaternion.clone().multiply(d.q0.clone().invert());for(const{t,p,q}of d.tops){t.position.copy(p).sub(d.p0).applyQuaternion(w).add(o.position);t.quaternion.copy(w).multiply(q);t.updateMatrixWorld(true);}o.updateMatrixWorld(true);}
/* let go: true if it was turned by hand (else the click is an ordinary right click: 45°) */
function turnEnd(d,e){turnTip();canvas.style.cursor='';if(!d.moved)return false;const back=()=>{d.o.position.copy(d.p0);d.o.quaternion.copy(d.q0);for(const{t,p,q}of d.tops){t.position.copy(p);t.quaternion.copy(q);}};back();let k=d.key;
  if(state.items[k]===d.rec&&d.at&&d.deg)k=rotateItem(k,d.at,d.deg)||k;const o=objs.items.get(k);if(o)openPop(o,e.clientX,e.clientY);return true;}
function turnTip(s,x,y,bad){let el=TURNT.el;if(!s){if(el)el.hidden=true;return;}if(!el){el=TURNT.el=document.createElement('div');el.id='turnTip';el.setAttribute('role','status');document.body.appendChild(el);}el.hidden=false;el.textContent=s;el.classList.toggle('bad',!!bad);el.style.left=x+'px';el.style.top=(y-34)+'px';}
