/* How full a planet is, and how fast.   sh tools/items/r.sh file tools/worlds/go.js; r.sh file tools/items/wild.js; then in r.sh eval:
     WT.make(200,10)     a new planet of 200 m with 10 % water, and you on it        WT.dens()  things per 1000 m² of land by kind, over the whole planet
     WT.walk(300)        walks that far in a line: things within 15 m, on average       WT.perf()  draws, triangles, JS ms and ms of a frame where you stand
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
return'WT ready';})()
