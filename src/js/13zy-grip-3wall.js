/* ---------- a wall's handles and a whole room's (13zy-grip-0core; what pulling does to the rest of the house: 12wa7) ----------
   Wall: blue = longer and shorter, yellow = moves it, green = how high: any height from 50 cm up in steps of 10 cm (w.h = 3 m / height, 04 wallH), from the full height on the whole storey (3, 4, 5 m; 13zy-storeys).
   Room (GRIP.room): double click on its floor or one of its walls, or "Whole room" in the wall's panel. An arrow on every side with a straight wall, green = the storey's height, yellow cross = the room goes somewhere else on the lot with everything in it, doors, windows, floors, roof, what stands on top.
   A wall shared with the room next door stays there and the moving room gets one of its own (paid like any other). Not over another room, not when walls stand on it. */
{const wob=(F,i,j,Y)=>lp(F,i,j,Y),K_=PULL.kit;let K=null;
const mid=(F,r,l)=>{const q=runSeg(r,r.line,(r.a+r.b)/2);return[q.i,q.j];};
/* ---- one wall ---- */
const segs=k=>runSegs(wallRun(k)).map(segKey),over=S=>S.some(k=>{const w=state.walls[k];return w&&state.walls[wk(w.lot,w.i,w.j,w.d,(w.l||0)+1)];});
GRIP.add({id:'wall',sel:()=>{const w=selWall&&!GRIP.room.at&&state.walls[selWall.key];return w&&w.d!==4&&LF.has(w.lot)?selWall.key:null;},
 sig:k=>{const w=state.walls[k],r=wallRun(k);return k+[r.a,r.b,r.line,w.h,wallCut(w),K&&K.v].join();},
 list:k=>{const w=state.walls[k],r=wallRun(k),F=LF.get(r.lot),L0=LY(r.lot,r.l),pt=t=>{const q=runSeg(r,r.line,t);return[q.i,q.j];},m=pt((r.a+r.b)/2),A=lp(F,...pt(r.a),L0),B=lp(F,...pt(r.b),L0),al=B.clone().sub(A).normalize(),up=lotUp(F,...m,L0),pp=new V3().crossVectors(up,al).normalize(),h=K&&K.v||(wallCut(w)?.7:wallH(w)),L=[];
  const y=Math.min(.45,h*.5);L.push({id:'start',k:'a',m:0,p:lp(F,...pt(r.a),L0+y).addScaledVector(al,-.42),d:al.clone().negate(),tip:'Length'},{id:'end',k:'a',m:0,p:lp(F,...pt(r.b),L0+y).addScaledVector(al,.42),d:al,tip:'Length'},{id:'move',k:'A',m:1,p:lp(F,...m,L0+y),d:pp,tip:'Move'});
  if(!isFence(w))L.push({id:'h',k:'a',m:2,p:lp(F,...m,L0+h+.42),d:up,tip:'Height'});return L;},
 own:(k,h,e)=>{if(h.id==='h')return null;const r=wallRun(k),g=r&&gridAt(r.lot);if(!g)return null;wallSelG.visible=false;return{type:'wallrun',r,mode:h.id==='move'?(r.d>1||wallSplits(r)?'move':'box'):h.id,g0:g,sx:e.clientX,sy:e.clientY,moved:false,door:null,sel:true};},
 take:k=>{const w=state.walls[k];if(storeBlocks(w.lot))return false;const S=segs(k);K={key:k,S:S.map(q=>[q,state.walls[q]]),h0:wallH(w),full:SH(w.lot,w.l),up:over(S),v:0,st:-1};/* seen in full while it's pulled */const C=new Set(S);GRIP.tall=q=>C.has(segKey(q));S.forEach(q=>put(q,state.walls[q]));},
 pull:(k,h,t,e)=>{const free=e&&e.altKey,v=K.h0+t;K.st=-1;if(v>K.full+.45||v>3.4&&K.full<=3||K.full>3&&v>K.full-.35&&v>3.2){const i=STH.reduce((b,m,n)=>Math.abs(m-v)<Math.abs(STH[b]-v)?n:b,0);if(STH[i]!==K.full){K.st=i;K.v=STH[i];set(K.full);return{t:`${STH[i]} m · the whole floor`};}}
  let x=Math.max(.5,Math.min(K.full,GRIP.snap(v,[1,1.5,K.full],.09,.1,free)));x=Math.round(x*100)/100;if(K.up&&x<K.full){K.v=K.full;set(K.full);return{t:'There is a wall on top of this one',no:true};}K.v=x;set(x);return{t:x>=K.full?`${GRIP.m(x)} · full`:GRIP.m(x)+(K.S.some(q=>state.doors[q[0]])?' · the door goes to storage':'')};},
 back:()=>{if(!K)return;K.S.forEach(([q,w])=>put(q,w));done();},
 drop:k=>{const{S,v,st,full}=K,N=S.map(([q])=>state.walls[q]);if(st>=0){S.forEach(([q,w])=>put(q,w));done();storeyHigh(st,k);return;}const same=!v||S.every(([,w],i)=>(w.h||0)===(N[i].h||0));S.forEach(([q,w])=>{state.walls[q]=w;});if(same){S.forEach(([q,w])=>put(q,w));done();return;}
  begin();changed();S.forEach(([q],i)=>{state.walls[q]=N[i];});if(v<full)doorsFix();else autoRoof([N[0].lot],N[0].l||0);done();houseRedo();commit();selectWall(k);}});
const put=(q,w)=>{state.walls[q]=w;removeObj('walls',q);addObj('walls',q,w);};
const set=x=>{for(const[q,w]of K.S){const n={...w};if(x<K.full-.001)n.h=Math.abs(WALL_H/x-1)<.002?1.002:Math.round(WALL_H/x*1e4)/1e4;else delete n.h;if((state.walls[q].h||0)!==(n.h||0))put(q,n);}showWallSel();};
const done=()=>{const S=K?K.S.map(q=>q[0]):[];K=null;GRIP.tall=null;for(const q of S)if(state.walls[q])put(q,state.walls[q]);showWallSel();};
/* ---- a whole room ---- */
const R_=GRIP.room={at:null};let G=null;
/* the room as it is now: its number, quarters, sides */
const see=()=>{const a=R_.at;if(!a||!state.lots[a.lot]||!LF.has(a.lot))return null;const n=roomNr(a.lot,a.l,a.x,a.y);if(n<0)return null;const S=new Set();for(const[c,m]of roomTris(a.lot,a.l).id)if(m===n)S.add(c);return{...a,id:n,S};};
const sidesOf=(w,l=w.l||0)=>{const p=wallP(w,.5),e=wallP(w,.52),z=Math.hypot(e[0]-p[0],e[1]-p[1])||1;return[-.12,.12].map(s=>[p[0]-(e[1]-p[1])/z*s,p[1]+(e[0]-p[0])/z*s]);};
R_.has=w=>!!w&&!isFence(w)&&wallShut(w)&&sidesOf(w).some(p=>roomNr(w.lot,w.l||0,...p)>=0);
R_.pick=(lot,l,x,y)=>{if(roomNr(lot,l,x,y)<0)return false;closePop();deselectLot();deselectWall();R_.at={lot,l,x,y};G=null;paint();cue('place');return true;};
R_.off=()=>{if(!R_.at)return;R_.at=null;G=null;paint();};
R_.ofWall=key=>{const w=key&&state.walls[key];if(!w)return false;const F=LF.get(w.lot),L=sidesOf(w).filter(p=>roomNr(w.lot,w.l||0,...p)>=0).sort((a,b)=>lp(F,...a,1).distanceTo(camera.position)-lp(F,...b,1).distanceTo(camera.position));return !!L.length&&R_.pick(w.lot,w.l||0,...L[0]);};
R_.dbl=e=>{if(tool!=='pick'||CUZ.on)return false;const wo=clickable()?.userData.kind==='items'?null:pickWall();if(wo)return R_.ofWall(wo.userData.key);for(const[id,F]of LF){const q=rayLot(F,LY(F,lvl));if(!q)continue;const x=q[0]/3,y=q[1]/3;if(x>0&&y>0&&x<F.w&&y<F.h&&R_.pick(id,lvl,x,y))return true;}return false;};
{const a=selectWall;selectWall=function(k){R_.off();return a.apply(this,arguments);};const b=selectLot;selectLot=function(){R_.off();return b.apply(this,arguments);};const c=openPop;openPop=function(){R_.off();return c.apply(this,arguments);};const d=setTool;setTool=function(t){if(t!=='pick')R_.off();return d.apply(this,arguments);};const s=setLvl;setLvl=function(){R_.off();return s.apply(this,arguments);};
 const u=deselectWall;deselectWall=function(){if(!PULL.on)R_.off();return u.apply(this,arguments);};}
/* its floor glows */
const RG=new THREE.Group(),tint=new THREE.MeshBasicMaterial({color:0x7ff6ff,transparent:true,opacity:.26,depthTest:false,side:THREE.DoubleSide});scene.add(RG);
const paint=()=>{for(const m of RG.children)m.geometry.dispose();RG.clear();const g=see();if(!g)return;const F=LF.get(g.lot),Y=LY(F,g.l)+.07,p=[];for(const c of g.S){const[i,j,t]=c.split(',').map(Number),C=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];for(const q of[[i+.5,j+.5],C[t],C[(t+1)&3]])p.push(...lp(F,...q,Y).toArray());}const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(b,tint);m.renderOrder=3;m.raycast=()=>{};RG.add(m);};
const box=g=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of g.S){const[i,j]=q.split(',').map(Number);a=Math.min(a,i);b=Math.min(b,j);c=Math.max(c,i+1);d=Math.max(d,j+1);}return{x0:a,y0:b,x1:c,y1:d};},size=g=>{const b=box(g);return`${(b.x1-b.x0)*T} × ${(b.y1-b.y0)*T} m`;};
/* on every side the straight wall furthest out, the longest of those */
const SD=[['nx',1,-1],['px',1,1],['nz',0,-1],['pz',0,1]];
const walls=g=>{const O={},done=new Set();for(const[k,w]of Object.entries(state.walls)){if(w.lot!==g.lot||(w.l||0)!==g.l||w.d>1||!wallShut(w)||done.has(k))continue;const e=sidesOf(w).map(p=>roomNr(g.lot,g.l,...p)===g.id);if(e[0]===e[1])continue;const r=wallRun(k);/* only the pieces along this room */let a=1e9,b=-1e9;for(const s of runSegs(r)){const q=segKey(s);if(!state.walls[q])continue;done.add(q);const f=sidesOf(state.walls[q]).map(p=>roomNr(g.lot,g.l,...p)===g.id);if(f[0]===f[1])continue;const t=r.d===1?s.j:s.i;a=Math.min(a,t);b=Math.max(b,t+1);}
   const tl=sidesOf(w)[e[0]?0:1],out=r.d===1?(tl[0]<r.line?1:-1):(tl[1]<r.line?1:-1);for(const[id,d,s]of SD)if(d===r.d&&s===out){const o=O[id];if(!o||s*(r.line-o.line)>0||r.line===o.line&&b-a>o.b-o.a)O[id]={id,key:k,line:r.line,a,b,d,s};}}return O;};
GRIP.add({id:'room',sel:()=>{if(!R_.at)return null;if(PULL.on||K)return'room';const g=see();if(!g){R_.off();return null;}G=g;return'room';},
 sig:()=>{const g=K&&K.g||G;return g.lot+g.l+[...g.S].length+[...g.S][0]+(K&&K.h?K.h:'')+DMV+SH(g.lot,g.l);},
 list:()=>{const g=see()||G,F=LF.get(g.lot),L0=LY(F,g.l),c=rmMid(g.S),up=lotUp(F,...c,L0),L=[],b_=box(g),/* beside the middle, or it lies under the back wall's arrow */hi=[c[0]+(b_.x1-b_.x0)*.3,c[1]];if(!PULL.on)paint();
  for(const o of Object.values(walls(g))){const m=(o.a+o.b)/2,q=o.d===1?[o.line,m]:[m,o.line],d=(o.d===1?F.ex:F.ez).clone().multiplyScalar(o.s),u=lotUp(F,...q,L0);d.addScaledVector(u,-d.dot(u)).normalize();L.push({id:o.id,k:'a',m:0,p:lp(F,...q,L0+.9).addScaledVector(d,.5),d,o,tip:'Bigger · smaller'});}
  L.push({id:'mv',k:'m',m:1,p:lp(F,...c,L0+.35),d:up,q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.ex,F.n||up,F.ez)),tip:'Move the room'},{id:'h',k:'a',m:2,p:lp(F,...hi,L0+(K&&K.h||SH(g.lot,g.l))+.3),d:up,tip:'Height'});return L;},
 take:(s,h)=>{const g=see();if(!g||storeBlocks(g.lot))return false;K={g,id:h.id,h:0,q0:null,n:0,S0:null};},
 pull:(s,h,t,e)=>{const g=K.g,F=LF.get(g.lot);
  if(h.id==='h'){const v=SH(g.lot,g.l)+t,i=STH.reduce((b,m,n)=>Math.abs(m-v)<Math.abs(STH[b]-v)?n:b,0);K.h=STH[i];K.st=i;return{t:`${STH[i]} m high · the whole floor`};}
  let P=PULL.on;
  if(h.id==='mv'){const q=rayLot(F,LY(F,g.l));if(!q)return'';if(!K.q0)K.q0=q;const di=Math.round((q[0]-K.q0[0])/3),dj=Math.round((q[1]-K.q0[1])/3),key=di+','+dj;if(!P)P=K_.start({lot:g.lot,once:1,say:()=>size(g)});if(key!==K.at){const was=K.to||[0,0];K.at=key;K.d=[di,dj];P.go=(W,S0)=>roomTo(W,S0,g,di,dj,P.F0);K_.step(P,di||dj?++K.n:0);K.to=P.W?[di,dj]:[0,0];/* where it stands now */move(K.to);if(!K.warn&&(K.to[0]!==was[0]||K.to[1]!==was[1]))GRIP.glide(shown(P),F,was[0]-K.to[0],was[1]-K.to[1]);}}
  else{const o=h.o,k=Math.round(t/T);if(!P){const r=wallRun(o.key);P=K_.start({lot:g.lot,r,say:()=>{const n=see();return n?size(n):'';},go:(W,S,k)=>{PULL.move(W,r,r.line+k*o.s);if(!W.why)K_.finish(W,S,P.F0,r.d===1?0:1,Math.sign(k*o.s));}});}
   if(k!==P.want){const l0=(P.W?.run||P.r).line;/* the point that stands for the room stays inside it */K_.step(P,k);const r1=P.W?.run||P.r,sh=(r1.line-o.line)*1;R_.at={...R_.at,...inner(g,o,r1.line)};if(r1.line!==l0)GRIP.glide(runSegs(r1).map(q=>objs.walls.get(segKey(q))),F,r1.d===1?l0-r1.line:0,r1.d===1?0:l0-r1.line);paint();}}
  K_.tag(P);const w=EASE.tag,tx=w&&!w.hidden?w.textContent:'',no=w&&w.classList.contains('no');walTag();return{t:tx||size(see()||g),no};},
 back:()=>{const a=K&&K.g;K=null;if(PULL.on)PULL.stop();if(a)R_.at={lot:a.lot,l:a.l,x:a.x,y:a.y};G=null;paint();},
 drop:()=>{const k=K;K=null;const a=R_.at,g0=k.g;if(k.id==='h'){if(k.h&&k.h!==SH(g0.lot,g0.l)){const w=Object.entries(state.walls).find(([,w])=>w.lot===g0.lot&&(w.l||0)===g0.l&&wallShut(w));if(w)storeyHigh(k.st,w[0]);}R_.at=a;G=null;paint();return;}
  const P=PULL.on;if(P&&!PULL.end(P))R_.at={lot:g0.lot,l:g0.l,x:g0.x,y:g0.y};else R_.at=a;G=null;paint();}});
/* a point of the room that is in it whatever side moved: near the middle of it, kept off the walls */
const inner=(g,o,line)=>{const b=box(g),ax=o.d===1?'x':'y',far=o.d===1?(o.s>0?b.x0:b.x1):(o.s>0?b.y0:b.y1);let x=g.x,y=g.y;const m=(o.a+o.b)/2+.01;if(ax==='x'){x=line-o.s*.3;y=m;}else{y=line-o.s*.3;x=m;}return Math.abs(line-o.line)<1e-6?{x:g.x,y:g.y}:{x,y};};
const move=d=>{const g=K.g;R_.at={lot:g.lot,l:g.l,x:g.x+d[0],y:g.y+d[1]};paint();},shown=P=>P.W&&P.W.mv?P.W.mv.map(([a,k])=>objs[a].get(k)):[];
/* the room goes di, dj tiles further with all that's in it */
function roomTo(W,S0,g,di,dj,F0){const lot=g.lot,l=g.l,F=W.F,id=g.id,I=c=>c.split(',').map(Number),D=t=>ITEM_BY[t.type]||{},T4=roomTris(lot,l).id,at=(x,y)=>roomNr(lot,l,x,y)===id;
 const tiles=new Map();for(const c of g.S){const[i,j,t]=I(c),q=i+','+j;tiles.set(q,(tiles.get(q)||0)+1);const a=i+di,b=j+dj;if(a<0||b<0||a>=F.w||b>=F.h){W.why='lot';return;}const n=T4.get(a+','+b+','+t);if(n!==undefined&&n!==id){W.why='room';W.say='Another room is in the way';return;}}
 if(F.hs)for(const q of tiles.keys()){const[i,j]=I(q);if((lvAt(lot,i,j)||0)!==(lvAt(lot,i+di,j+dj)||0)){W.why='room';W.say='The ground there is higher or lower';return;}}
 const MW=[],CP=[],mine=new Set(),both=new Set();for(const[k,w]of Object.entries(state.walls)){if(w.lot!==lot||(w.l||0)!==l)continue;const s=sidesOf(w),e=s.map(p=>at(...p));if(!e[0]&&!e[1])continue;mine.add(k);if(!(e[0]&&e[1])&&wallShut(w)&&roomNr(lot,l,...s[e[0]?1:0])>=0){both.add(k);CP.push(w);}else MW.push([k,w,state.doors[k],state.windows[k]]);
  const u=wk(lot,w.i,w.j,w.d,l+1);if(state.walls[u]){W.why='above';return;}}
 const IT=[];for(const[k,r]of Object.entries(state.items)){if(r.lot!==lot||r.y||r.type==='steps'||r.path||D(r).pipe||r.type==='fwline')continue;const q=r.l||0;if(q!==l&&q!==l+1)continue;let yes=false;if(D(r).wall&&q===l){let key=null;try{const L=hangLie(r);key=L.key(Math.floor(L.m));}catch(x){}yes=key&&mine.has(key)?!both.has(key)||tiles.has(r.i+','+r.j):false;}else yes=at(...itemC(r));if(yes)IT.push([k,r,topsOn(k,r).map(t=>[t,state.items[t]])]);}
 const FL=[];for(const[q,n]of tiles){const[i,j]=I(q);for(const[a,c]of[[l,''],[l,'|c'],[l+1,'']]){const k=fk(lot,i,j,a)+c,f=state.floors[k];if(f)FL.push([k,f,a,c,n<4]);}}
 W.mv=[];for(const[k]of MW){delete state.walls[k];delete state.doors[k];delete state.windows[k];}for(const[k,,T_]of IT){delete state.items[k];for(const[t]of T_)delete state.items[t];}for(const[k,f,,,part]of FL)if(!part)delete state.floors[k];
 const wall=(w,d,v)=>{const n={...w,i:w.i+di,j:w.j+dj},k=wk(lot,n.i,n.j,n.d,n.l),o=state.walls[k];if(o){/* one stands there already (the room next door's): it does for both */if(w.pw===2&&!both.has(wk(lot,w.i,w.j,w.d,w.l)))W.cr+=wallCost([w]);if(d&&!state.doors[k]&&!state.windows[k])state.doors[k]=d;else if(d)W.st.push({type:d.type,_d:1});if(v&&!state.doors[k]&&!state.windows[k])state.windows[k]=v;else if(v)W.st.push({type:v.type,_d:1});return;}state.walls[k]=n;if(d)state.doors[k]=d;if(v)state.windows[k]=v;W.mv.push(['walls',k]);return n;};
 for(const[,w,d,v]of MW)wall(w,d,v);for(const w of CP){const q={...w};delete q.bp;delete q.pw;const k=wk(lot,w.i+di,w.j+dj,w.d,w.l);if(!state.walls[k]){W.cr-=wallCost([wallMark(q)]);wall(q);}}
 for(const[,f,a,c,part]of FL){const n={...f,i:f.i+di,j:f.j+dj},k=fk(lot,n.i,n.j,a)+c,o=state.floors[k];if(part){if(o)continue;delete n.bp;W.cr-=n.pd||0;}else if(o)W.cr+=o.pd||0;state.floors[k]=n;W.mv.push(['floors',k]);}
 roomCache=new Map();const put=[];for(const[k,r,T_]of IT){const n=K_.slid(W,r,di,dj);let nk=itemKeyFor(n);if(state.items[nk]){if(r.type==='roof'){while(state.items[nk]){n.uid=(n.uid||'')+'b';nk=itemKeyFor(n);}}else{W.why='room';W.say=`The ${(D(state.items[nk]).name||'thing there').toLowerCase()} is in the way`;return;}}state.items[nk]=n;W.kv.push([k,nk]);W.ok.add(n);W.mv.push(['items',nk]);put.push([nk,n,r]);for(const[t,q]of T_){const m=K_.slid(W,q,di,dj),mk=t===k+'|t'?nk+'|t':itemKeyFor(m);state.items[mk]=m;W.kv.push([t,mk]);W.ok.add(m);W.mv.push(['items',mk]);}}
 for(const[nk,n]of put){if(n.type==='roof'||D(n).wall||D(n).ceil||(n.l||0)!==l)continue;const f=lotFits(F,n,nk);if(!f.ok&&/^the /.test(f.why)){W.why='room';W.say=`${f.why[0].toUpperCase()+f.why.slice(1)} is in the way`;return;}}
 const L=state.lots[lot];if(L.rm&&L.rm.some(m=>(m.l||0)===l&&g.S.has(rmTri(m.x,m.y))))state.lots[lot]={...L,rm:L.rm.map(m=>(m.l||0)===l&&g.S.has(rmTri(m.x,m.y))?{...m,x:m.x+di,y:m.y+dj}:m)};
 W.lv.add(l);W.far=Math.max(Math.abs(di),Math.abs(dj));K_.finish(W,S0,F0,Math.abs(dj)>Math.abs(di)?1:0,Math.sign(Math.abs(dj)>Math.abs(di)?dj:di)||1);}
}
