/* Tests of the crowd (13zy-co-6crowd) in two pages: sh tools/friends/crowd.sh PORT diner. CRW.sum() both pages: what stands there; CRW.at(...) puts the camera at a corner of the lot 'tst'; CRW.log(s) starts counting bytes, CRW.rate() = KB a second; CRW.cost() = ms a frame the crowd takes */
(()=>{const W=window,C=W.CRW={};
C.stand=(a,b,y=0,ta=5,tb=5)=>{const F=LF.get('tst'),d=lp(F,a,b,0).normalize(),q=lp(F,ta,tb,0).normalize();fp.p.copy(d);fp.y=null;fp.f.copy(q).addScaledVector(d,-q.dot(d)).normalize();fp.pitch=0;return R+' '+here();};
C.sum=()=>JSON.stringify(COC.stat());
C.log=()=>{C.b0=COC.stat().bytes;C.t0=performance.now();return'counting';};C.rate=()=>+((COC.stat().bytes-C.b0)/(performance.now()-C.t0)).toFixed(2)+' KB/s '+C.sum();
/* where everybody is, as [number, place, pose]: the host's now, the guest's as he draws them */
C.folk=()=>{const L=CO.role==='host'?[RSL.L,BZV.C?BZV.C.L:[]].flat().filter(N=>N.on&&!N.gone):[...COC.E.values()].filter(e=>e.N).map(e=>e.N);return JSON.stringify(L.map(N=>[N.pose,N.v>.08?'w':'',...N.p.toArray().map(x=>+x.toFixed(2)),N.item|0,N.hold||0,+N.sc.toFixed(2),N.sq?1:0]).sort((a,b)=>a[2]-b[2]));};
C.cost=()=>{const L=CO.tick,o=[];let s=0,n=0;if(C.w){const r=(C.s/C.n).toFixed(3)+' ms, '+C.n+' frames, worst '+C.x.toFixed(2);C.s=C.n=C.x=0;return r;}C.w=1;C.s=C.n=C.x=0;for(let i=0;i<L.length;i++){const f=L[i];if(!/host\(dt\)/.test(''+f))continue;L[i]=dt=>{const t=performance.now();f(dt);const d=performance.now()-t;C.s+=d;C.n++;C.x=Math.max(C.x,d);};}return'measuring';};
C.biz=k=>k;
return'crowd test ok';})()
