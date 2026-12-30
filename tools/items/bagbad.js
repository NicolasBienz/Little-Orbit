/* the bag's bad moments: 60 quick openings and closings, every act shut at five moments, walking off, first person. After go.js, GOTO('home'), bag.js: r.sh file this. Wanted: "bad []", every phase "" and nothing visible */
(()=>{const out=[],bad=[];fp.front=false;const nan=()=>{const P=IBG.me.P;for(const k in P)if(typeof P[k]==='number'&&!isFinite(P[k]))return k;};
BAGOUT();let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<60;i++){if($('inv').hidden)openInv();else closeInv();NODRAW(1+Math.floor(r()*14),.02+.03*r());const n=nan();if(n)bad.push(n);}
if(!$('inv').hidden)closeInv();NODRAW(40,.04);const T=TOON.av,S=IBG.me;out.push(['after rapid',S.ph,S.B.g.visible,T.root.rotation.y,!!T.ck,S.fly.filter(f=>f.o.visible).length,S.it,camera.view&&camera.view.enabled,T.U.uLid.value,T.U.uWl.value,!!(T.held&&T.held.o&&T.held.o.visible)]);
/* each act shut at five moments */for(const a in IBG.acts){for(const m of[.15,.4,.6,.8,.97]){openInv();NODRAW(26,.045);IBG.go(S,'act',a,.2);S.wait=99;NODRAW(Math.ceil(m*IBG.acts[a].T/.045),.045);const n=nan();if(n)bad.push(a+n);closeInv();NODRAW(24,.045);if(S.ph||S.B.g.visible||Math.abs(T.root.rotation.y)>.01||(S.moth&&S.moth.visible)||S.chain&&S.chain.visible||S.fly.some(f=>f.o.visible))bad.push([a,m,S.ph,S.B.g.visible,T.root.rotation.y,(S.moth&&S.moth.visible)]);}}
out.push('bad '+JSON.stringify(bad));
/* walks off in the middle of the closing */openInv();NODRAW(30,.045);closeInv();NODRAW(4,.045);keys.add('KeyW');NODRAW(20,.045);keys.delete('KeyW');out.push(['walked',S.ph,S.B.g.visible]);
/* first person: nothing */fp.tp=false;openInv();NODRAW(20,.045);out.push(['first person',S.ph]);closeInv();NODRAW(20,.045);fp.tp=true;
return JSON.stringify(out);})()
