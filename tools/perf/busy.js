/* The busy places, for tools/perf/busy.py (after go.js, lot.js, bench.js, home.js; biz.js, balance.js, town.js for 'biz'; house.js as window.HOUSE for 'rest'):
     BUSY.go(place)   builds it and stands you in it: home rest biz store bolon maze hunt sparta wave atlantis mecharis mining magic noir
     BUSY.m(n)        script only: ms a frame (the least of six blocks), the median, the longest of n frames
     BUSY.d()         draws, triangles, the sun's pass, programs, shapes, pictures */
(()=>{const RT=()=>new Event('x').timeStamp,B=window.BUSY={},quiet=f=>{const r=renderer.render;renderer.render=()=>{};try{return f();}finally{renderer.render=r;}};
const calm=()=>{profile.hp=100;try{VIT.inv=1;VIT.down=0;}catch(e){}};
B.run=(n,dt=.0333)=>quiet(()=>{for(let i=0;i<n;i++){calm();STEP(1,dt);}});
B.foes=()=>{let k=0;for(const E of MZ.mons){if(E.dead)continue;const a=k*2.4,r=6+k%5*2;if(k++>=14)break;E.p&&E.p.copy(WP(fp.p,Math.cos(a)*r,Math.sin(a)*r).normalize());E.mode='chase';E.see=1;}return k;};
B.wave=()=>{const f=fp.f.clone();for(let i=0;i<3;i++){const a=i*2.1,Q=wzSquad({at:wzAt(fp.p,f,Math.sin(a)*14,Math.cos(a)*14),roles:['rifle','sniper','heavy','medic','rifle'].slice(0,5),lv:3,mode:'patrol',h:f.clone().negate(),see:1});wzAlert(Q);}return SP.list.length;};
B.go=p=>{let r='';VIT.inv=1;
 if(p==='home'){r=HOME.make({walls:'new',big:1});BENCH.V['at the front door']();}
 else if(p==='rest'){HOUSE();r=START({cook:2,waiter:2,cashier:1,dish:1});fp.tp=false;RUN(200);fp.p.copy(L_(4.6,8.6,0).normalize());fp.y=null;const a=L_(4.6,8.6,0),f=L_(5.5,3,0).sub(a);fp.f.copy(f.addScaledVector(fp.p,-f.dot(fp.p)).normalize());for(let i=0;i<60&&RSL.V.seats.filter(s=>s.who).length<RSL.V.seats.length-1;i++)RUN(3);r+=' people '+RSL.L.length;}
 else if(p==='biz'){r=TOWN([['store',{n:8,nice:1},{cashier:1}],['zoo',{n:3,farm:1,nice:1},{ticket:1,keeper:1}],['park',{n:4,nice:1},{ticket:1,mechanic:1}],['hotel',{n:6,nice:1},{reception:1,maid:1}]]);BRUN(150);fp.p.copy(L_(5,12,0).normalize());fp.y=null;}
 else{const w={hunt:'maze',wave:'sparta'}[p]||p;r=GOTO(w);if(p==='hunt'){B.run(60);r+=' hunting '+B.foes();}if(p==='wave'){B.run(60);r+=' soldiers '+B.wave();}}
 B.run(260,.05);if(p==='hunt')B.foes();return r;};
B.m=(n=300,dt=.0167)=>quiet(()=>{const T=[],bl=[];let s=0,m=0;for(let i=0;i<n;i++){calm();const a=RT();STEP(1,dt);const d=RT()-a;T.push(d);s+=d;if(i%50===49){bl.push(s/50);s=0;}}T.sort((a,b)=>a-b);return'script '+Math.min(...bl).toFixed(2)+' ms, median '+T[n>>1].toFixed(2)+', p99 '+T[Math.floor(n*.99)].toFixed(1)+', longest '+T[n-1].toFixed(1);});
/* the same while he walks in a wide circle */B.w=(n=300)=>{keys.add('KeyW');const s0=STEP;window.STEP=(a,b)=>{if(fp)fp.f.applyAxisAngle(fp.p,.02);s0(a,b);};try{return B.m(n);}finally{window.STEP=s0;keys.delete('KeyW');}};
B.d=()=>{STEP(2,.0167);const f=BENCH.frame(1),i=renderer.info;return'draws '+f.draws+' tris '+Math.round(f.tris/1000)+'k sun '+f.shadowDraws+'/'+Math.round(f.shadowTris/1000)+'k programs '+i.programs.length+' shapes '+i.memory.geometries+' pictures '+i.memory.textures;};
return'busy ready';})()
/* BUSY.scan(n): who goes through ALL things, walls, floors or doors, how often a frame: [times a frame, which list, by whom] */
BUSY.scan=(n=120)=>{const T={},K=['items','walls','floors','doors'],old={};for(const k of K){old[k]=state[k];state[k]=new Proxy(old[k],{ownKeys(t){const s=(new Error().stack||'').split('\n').slice(2).filter(x=>!/<anonymous>\)|Object\.(entries|values|keys)|ownKeys/.test(x)).slice(0,3).map(x=>(x.match(/at (?:Object\.|new )?([\w.$<>]+)/)||[])[1]+':'+(x.match(/:(\d+):\d+\)?$/)||[])[1]).join(' < '),q=k+' '+s;T[q]=(T[q]||0)+1;return Reflect.ownKeys(t);}});}
 try{BUSY.run(n,.0167);}finally{for(const k of K)state[k]=old[k];}return Object.entries(T).sort((a,b)=>b[1]-a[1]).slice(0,45).map(([k,v])=>(v/n).toFixed(2)+' '+k).join('\n');};'busy ready'
