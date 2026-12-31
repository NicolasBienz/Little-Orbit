/* Tests of the crowd (13zy-co-6crowd) in two pages: sh tools/friends/crowd.sh PORT diner. CRW.sum() both pages: what stands there; CRW.at(...) puts the camera at a corner of the lot 'tst'; CRW.log(s) starts counting bytes, CRW.rate() = KB a second; CRW.cost() = ms a frame the crowd takes */
(()=>{const W=window,C=W.CRW={};
C.stand=(a,b,y=0,ta=5,tb=5)=>{const F=LF.get('tst'),d=lp(F,a,b,0).normalize(),q=lp(F,ta,tb,0).normalize();fp.p.copy(d);fp.y=null;fp.f.copy(q).addScaledVector(d,-q.dot(d)).normalize();fp.pitch=0;return R+' '+here();};
C.sum=()=>JSON.stringify(COC.stat());
C.log=()=>{C.b0=COC.stat().bytes;C.t0=performance.now();return'counting';};C.rate=()=>+((COC.stat().bytes-C.b0)/(performance.now()-C.t0)).toFixed(2)+' KB/s '+C.sum();
/* where everybody is, as [number, place, pose]: the host's now, the guest's as he draws them */
C.folk=()=>{const L=CO.role==='host'?[RSL.L,BZV.C?BZV.C.L:[]].flat().filter(N=>N.on&&!N.gone):[...COC.E.values()].filter(e=>e.N).map(e=>e.N);return JSON.stringify(L.map(N=>[N.pose,N.v>.08?'w':'',...N.p.toArray().map(x=>+x.toFixed(2)),N.item|0,N.hold||0,+N.sc.toFixed(2),N.sq?1:0]).sort((a,b)=>a[2]-b[2]));};
C.cost=()=>{const L=CO.tick,o=[];let s=0,n=0;if(C.w){const r=(C.s/C.n).toFixed(3)+' ms, '+C.n+' frames, worst '+C.x.toFixed(2);C.s=C.n=C.x=0;return r;}C.w=1;C.s=C.n=C.x=0;for(let i=0;i<L.length;i++){const f=L[i];if(!/host\(dt\)/.test(''+f))continue;L[i]=dt=>{const t=performance.now();f(dt);const d=performance.now()-t;C.s+=d;C.n++;C.x=Math.max(C.x,d);};}return'measuring';};
/* the test houses write a floor's kind in the wrong field */
C.floors=()=>{for(const k in state.floors){const f=state.floors[k];if(f.type&&!f.style){f.style=f.type;delete f.type;}}commit();return'floors';};
/* a store, a hotel or a zoo that runs (tools/biz/biz.js), with a cow and hens beside it */
C.biz=k=>{const o=BHOUSE(k,{n:k==='zoo'?4:k==='hotel'?3:2,open:1,...(k==='zoo'?{w:13,h:18,new:['bzele','bzsea','bzpan','bzmon']}:{}),...(C.opt||{})});BSIGN(k);C.floors();if(k==='store')BSTOCK(3,40);const st={store:{till:1,stock:1},hotel:{desk:1,maid:1,bell:1},zoo:{ticket:1,keeper:2}}[k]||{},R_=BZV.K[k].roles.map(r=>r.id),s={};for(const r of R_)s[r]=k==='zoo'&&r==='keeper'?2:1;return JSON.stringify(o).slice(0,300)+BSTAFF(k,s)+BSTAT(k);};
C.farm=()=>{const F=LF.get('tst'),d=lp(F,F.w+3,4,0).normalize();const L=[];for(const[t,x,y]of[['cow',3,4],['chicken',5.5,6],['turkey',4,8]]){const q=lp(F,F.w+x,y,0).normalize(),k='crw'+t;state.items[k]={type:t,p:q.toArray(),f:basisAt(q)[0].toArray()};L.push(k);}rebuild(['items']);commit();return L.join();};
/* every plate; every animal: what it is, where (own patch), what it does */
C.things=()=>JSON.stringify([...RSP.all].filter(h=>h.on&&h.root.parent).map(h=>{const p=new THREE.Vector3().setFromMatrixPosition(h.m);return[h.id,...p.toArray().map(x=>+x.toFixed(2)),+(+h.k).toFixed(2)];}).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]));
C.ani=()=>{const o=[],r=v=>+(v||0).toFixed(2);for(const Z of ZOX.pens)for(const A of Z.A)o.push([A.k,A.i,r(A.x),r(A.z),r(A.y),r(A.a),A.down|0,A.do&&A.do.n||0,A.S.ac||0,(A.mv||[]).filter(m=>!m.off).map(m=>m.n).join('+'),A.co?1:0]);for(const A of FLF.L)if(A.lf&&A.lf.on)o.push([A.rec.type,0,r(A.x),r(A.z),0,r(A.h),0,A.lf.act&&A.lf.act.n||0,A.mode||0,JSON.stringify(A.lf.P),A.co?1:0]);const M=MONKEY;if(M.p&&M.g.visible)o.push(['monkey',...M.g.position.toArray().map(r),MKA.S.id||0]);return JSON.stringify(o.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]));};
/* the other objects the guest draws, by name */C.odd=()=>JSON.stringify([...COC.E.values()].filter(e=>e.o||e.info[0]==='z').map(e=>e.o?e.info.i+(e.st.x?'='+e.st.x:''):'z:'+e.info[1].slice(0,12)+JSON.stringify(e.st)));
/* on the host: what is drawn round the businesses and isn't told to anybody, as names, sizes and how many; since = everything seen since CRW.watch() */
const shape=o=>{let n=0,t='';o.traverseVisible(q=>{if(q.isMesh||q.isSprite||q.isPoints){n++;if(q.isInstancedMesh&&!q.count)n--;t=t||q.geometry&&(q.geometry.userData&&q.geometry.userData.k||q.geometry.name)||q.type;}});return n?(o.name||o.type)+':'+Object.keys(o.userData).slice(0,4).join('+')+':'+t+'#'+n:'';};
const told=o=>o.co||o.coI||o.userData.coi||o.userData.co||o.userData.key;
const SEEN=new Map();C.miss=()=>{const L=[];for(const r of COC.roots())for(const o of r.children)if(o.visible&&!told(o)&&!COC.roots().includes(o)){const s=shape(o);if(s)L.push((r===RSL.root?'rsl ':r===BZV.root?'bz ':'? ')+s);}for(const o of scene.children)if(o.visible&&!told(o)&&!COC.roots().includes(o)){const s=shape(o);if(s)L.push('scene '+s);}for(const s of L)SEEN.set(s,(SEEN.get(s)||0)+1);return L.length;};
C.watch=()=>{SEEN.clear();clearInterval(W.crwW);W.crwW=setInterval(C.miss,300);return'watching';};C.seen=()=>JSON.stringify([...SEEN].map(([a,n])=>a+' x'+n).sort());
/* both pages: how many visible shapes hang on each placed thing (what one page has more of is missing in the other) */
C.kids=()=>{const O={};for(const[k,o]of objs.items){let n=0;o.traverseVisible(q=>{if(q.isMesh)n++;});if(state.items[k])O[k+' '+state.items[k].type]=n;}return JSON.stringify(O);};
/* the house of skill.js once it is ready: food, workers, the musician, open */
C.rest=(svc='table')=>{const l=STOCK(400,{f_salad:6,f_churros:6}),S=rslSave();S.unl=6;Object.assign(S.staff,{cook:2,waiter:2,cashier:1,dish:1});const o=rslOpenSet(true);S.svc=svc;S.mus=1;rslStaff();return l+' '+o+' '+RSL.V.miss;};
/* a full house: the dining tables of house.js once more in the free half; C.load(n): as if n friends more stood where the first one does */
C.full=()=>{const L=Object.entries(state.items).filter(([k,r])=>r.lot==='tst'&&/chair|table/.test(r.type));let n=0;for(const[k,r]of L)for(const dy of C.fy||[3.3])state.items['crwt'+(n++)+dy]={...JSON.parse(JSON.stringify(r)),gy:r.gy+dy};rebuild();commit();return n;};
C.load=n=>{const p=[...CO.P.values()].find(p=>p.here);const a0=COP.at;COP.at=id=>a0(String(id).startsWith('crwx')?p.id:id);for(let i=0;i<n;i++)CO.P.set('crwx'+i,{...p,id:'crwx'+i});return CO.P.size;};
/* a little works: loader, bends, a splitter, a maker, a second loader, sell boxes, a robot. C.belts(): what lies where */
C.fac=()=>{const S=n=>(n+.5)/3,put=(t,x,y,r=0,o={})=>{state.items['crwf'+Object.keys(state.items).length+t]={type:t,lot:'tst',gx:S(x),gy:S(y),rot:r,...o};},run=(t,...p)=>{const[x,y]=p[0];put(t,x,y,0,{path:{m:'r',P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}});};
  Object.assign(profile.res,{wood:900,stone:900,toys:200});put('floader',4,3,0,{res:'wood'});run('fbelt',[4,4],[4,8],[8,8,.7],[13,8,.7]);put('fsplit3',14,8,1,{eh:.7});run('fbelt',[15,8,.7],[20,8],[20,12]);put('fsell',20,13);
  put('floader',4,16,0,{res:'toys'});run('fbelt2',[4,17],[4,21],[12,21]);put('fsell',13,21);put('floader',24,3,0,{res:'stone'});run('fbelt',[24,4],[24,9]);put('fcomb',24,11);
  put('mcnest',14,26);rebuild();commit();rbDev('porter');rbDev('sweeper');return Object.values(state.items).filter(r=>r.lot==='tst').length;};
C.belts=()=>JSON.stringify([...FAC.nodes.values()].map(N=>[N.kind,N.lanes.map(l=>l.items.map(x=>x.t+' '+x.d.toFixed(2)).join(' ')).join('/'),N.R.busy>0?1:0,N.R.out,facStuck(N)]));
C.bots=()=>JSON.stringify(RB.L.map(N=>[N.kind,N.on,...N.p.toArray().map(x=>+x.toFixed(2)),N.pose,N.item,+(N.v||0).toFixed(2)]));
return'crowd test ok';})()
