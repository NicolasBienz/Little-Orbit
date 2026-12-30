/* How full a planet is, and how fast.   sh tools/items/r.sh file tools/worlds/go.js; r.sh file tools/items/wild.js; then in r.sh eval:
     WT.make(200,10)     a new planet of 200 m with 10 % water, and you on it        WT.dens()  things per 1000 m² of land by kind, over the whole planet
     WT.walk(300)        walks that far in a line: things within 15 m, on average       WT.perf()  draws, triangles, JS ms and ms of a frame where you stand
     WT.keep()           what you did to a tree, a rock, a stick stays (walk off, save, fly, undo)     WT.old(text)  a save from before
     WT.table()          the table of the brief (5 sizes, 3 shares of water)            WT.save()  KB of the save */
(()=>{const W=window.WT={},KIND=['pine','boulder','wplant','stick','pebble'],V=(...a)=>new THREE.Vector3(...a);
W.state=(size,water)=>{const s=makeNewHome({name:'T',size,water});s.visit='nhome';return s;};
W.land=st=>{const keep=R;R=st.size/2;let n=0;for(const d of FIB)if(waterDist(d,st.water)>.3)n++;R=keep;return n/FIB.length*Math.PI*st.size*st.size;};
/* every wild thing the planet has, whether it is there just now or not */
W.all=st=>{const L=Object.values(st.items).filter(r=>KIND.includes(r.type)&&!r.lot&&r.p);if(typeof WCL!=='undefined'&&st.wild)return[...L.filter(r=>!WCL.own(r)),...WCL.all(st)];return L;};
W.densOf=st=>{const A=W.land(st)/1000,o={};for(const r of W.all(st))o[r.type]=(o[r.type]||0)+1;for(const k of KIND)o[k]=+((o[k]||0)/A).toFixed(1);return o;};
W.table=()=>{const out=[];for(const s of[40,64,100,150,200])for(const w of[5,35,70])out.push(s+' m '+w+'%  '+Object.entries(W.densOf(W.state(s,w))).map(q=>q.join(' ')).join('  '));return out.join('\n');};
W.make=(size,water,st)=>{const s=st||W.state(size,water);profile.newHome={name:'T',size,water,pos:[-300,-200,-400]};registerNewHome();STORE.set(HKEY,s);return GOTO('nhome');};
W.dens=()=>W.densOf(state);
W.near=(r=15)=>{const o={};for(const x of Object.values(state.items))if(KIND.includes(x.type)&&x.p&&V(...x.p).angleTo(fp.p)*R<r)o[x.type]=(o[x.type]||0)+1;return o;};
W.walk=(m=300,step=10)=>{const sum={},ax=V().crossVectors(fp.p,fp.f).normalize();let n=0;for(let d=0;d<m;d+=step){const p=fp.p.clone().applyAxisAngle(ax,step/R);if(waterDist(p)<0){fp.p.copy(p);continue;}TPME(p);NODRAW(12);const o=W.near();for(const k in o)sum[k]=(sum[k]||0)+o[k];n++;}for(const k in sum)sum[k]=+(sum[k]/n).toFixed(1);return{places:n,...sum};};
W.save=()=>+(snapState().length/1024).toFixed(1);
const med=l=>[...l].sort((a,b)=>a-b)[l.length>>1];
W.perf=(N=5)=>{const I=renderer.info;I.autoReset=false;NODRAW(30);STEP(2,.03);I.reset();STEP(4,.016);const c=Math.round(I.render.calls/4),t=Math.round(I.render.triangles/4000),A=[],J=[];for(let i=0;i<N;i++){const a=performance.now();STEP(1,.016);A.push(performance.now()-a);}const r0=renderer.render;renderer.render=()=>{};for(let i=0;i<40;i++){const a=performance.now();STEP(1,.016);J.push(performance.now()-a);}renderer.render=r0;I.autoReset=true;return{items:Object.keys(state.items).length,draws:c,kTris:t,js:+med(J).toFixed(2),jsMax:+Math.max(...J).toFixed(1),frame:Math.round(med(A)),near:W.near()};};
/* what you did to a cell stays: a tree felled (grows back), a stone and a plant gone, one moved; walk off and back, save and load, fly away and back, undo. → what went wrong, or 'ok' */
W.away=(m)=>{const a=basisAt(fp.p)[0].clone(),b=fp.p.clone();TPME(fp.p.clone().applyAxisAngle(a,m/R));NODRAW(60,.05);return()=>{TPME(b);NODRAW(90,.05);};};
W.keep=()=>{const bad=[],ck=(n,v)=>{if(!v)bad.push(n);},I=()=>state.items,near=t=>Object.entries(I()).filter(([k,r])=>r.wzq&&r.type===t).sort((a,b)=>V(...a[1].p).distanceTo(fp.p)-V(...b[1].p).distanceTo(fp.p))[0];
 let xp=0;const g0=xpGain;xpGain=n=>{if(/xpBuildCheck/.test(new Error().stack))xp+=n;/* the diary may give some, that's fine */return g0(n);};const at=fp.p.clone(),size0=W.save();const[kt]=near('pine'),[ks]=near('stick'),[kb]=near('boulder'),[kp]=near('wplant'),[kq]=Object.entries(I()).filter(([k,r])=>r.wzq&&r.type==='wplant')[5];const pt=[...I()[kt].p];
 I()[kt].t0=Date.now()-1000;I()[kt].cut=1;I()[kb].t0=Date.now()-1000;delete I()[ks];removeObj('items',ks);I()[kp].lt=Date.now();I()[kq].bt=Date.now();commit();
 const see=n=>{ck(n+': felled tree',I()[kt]&&I()[kt].t0>1e9&&I()[kt].cut&&I()[kt].p.join()===pt.join());ck(n+': mined rock',I()[kb]&&I()[kb].t0>1e9);ck(n+': stick gone',!I()[ks]);ck(n+': lt',I()[kp]&&I()[kp].lt);ck(n+': bt',I()[kq]&&I()[kq].bt);ck(n+': no two on one spot',new Set(Object.values(I()).filter(r=>r.wzq).map(r=>r.p.join())).size===Object.values(I()).filter(r=>r.wzq).length);ck(n+': every live thing has an object',Object.keys(I()).every(k=>!k.startsWith('wz')||objs.items.has(k)));ck(n+': none left behind',[...objs.items.keys()].every(k=>I()[k]));};
 see('here');const back=W.away(80);ck('far: the stick is not here',!I()[ks]);ck('far: the tree is kept',I()[kt]);back();see('back');
 const js=snapState(),o=JSON.parse(js),ks2=Object.keys(o.items).filter(k=>k.startsWith('wz'));ck('saved only what changed ('+ks2.length+')',ks2.length===4);
 save();GOTO('home');GOTO('nhome');TPME(at);NODRAW(90,.05);see('flown away and back');
 /* undo and redo */begin();changed();I()[near('pebble')[0]].x=1;const n0=Object.keys(I()).length;commit();undo();NODRAW(5);ck('undo keeps them',Math.abs(Object.keys(I()).length-n0)<3);see('undo');redo();NODRAW(5);see('redo');
 /* grown back: it leaves the save again */for(const k of[kt,kb]){I()[k].t0=Date.now()-1e7;}I()[kp].lt=I()[kq].bt=1;const l=Object.keys(JSON.parse(snapState()).items).filter(k=>k.startsWith('wz')).length;ck('whole again: not saved ('+l+')',l<=1);W.away(80)();ck('whole again: there',I()[kt]&&!I()[kt].cut);
 xpGain=g0;ck('no XP for it',!xp);return JSON.stringify({bad,save:[size0,W.save()],xp,err:WCL.err||0});};
/* a save from before (its text): all that stood there stays exactly, nothing new in or on what's built. → counts */
W.old=js=>{const was=JSON.parse(js),st=fixUp(JSON.parse(js));profile.newHome={name:'T',size:st.size,water:10,pos:[-300,-200,-400]};registerNewHome();STORE.set(HKEY,st);const a=performance.now(),s=WORLDS.nhome.load(),ms=performance.now()-a;const moved=Object.entries(was.items).filter(([k,r])=>!s.items[k]||JSON.stringify(r.p)!==JSON.stringify(s.items[k].p)).length,before=W.densOf(was),after=W.densOf(s);let inLot=0,onPath=0,onThing=0,near=99;
 const N=WCL.all(s),D=N.map(r=>V(...r.p));withRt(s.size/2,()=>{for(const l of Object.values(s.lots)){const F=prepLot(l);D.forEach(d=>{if(insideLot(F,d,3))inLot++;});}const P=(s.paths||[]).filter(q=>!q.e).map(q=>pathComp(q,R));for(const c of P)for(let i=0;i<=c.n;i++)for(const d of D)if(d.distanceTo(c.P[i])*R<c.hw+1)onPath++;
  for(const r of Object.values(s.items)){if(!r.p||r.lot||r.type==='wplant'||r.type==='stick'||r.type==='pebble')continue;const e=V(...r.p).normalize();for(let i=0;i<D.length;i++){if(N[i].type==='wplant'&&isWild(r))continue;const m=d=>D[i].distanceTo(e)*R-(RAD[N[i].type]||.3)-(isWild(r)?RAD[r.type]:radRec(r));const q=m();if(q<0)onThing++;if(!isWild(r))near=Math.min(near,q);}}});
 return JSON.stringify({ms:Math.round(ms),k:s.wild&&s.wild.k,before,after,gone:s.wild?JSON.stringify(s.wild.x).length:0,kb:[Math.round(js.length/1024),Math.round(JSON.stringify(s).length/1024)],moved,new:N.length,inLot,onPath,onThing,nearestToBuilt:+near.toFixed(1)});};
const withRt=(r,f)=>{const k=R;R=r;try{return f();}finally{R=k;}};
return'WT ready';})()
