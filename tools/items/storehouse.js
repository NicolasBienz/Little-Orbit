/* a big storehouse: 60 storages in all styles, full, on one pipe net with a sorter. After lot.js. Prints how long things take without the drawing (ms), and what is drawn. */
(()=>{const T=[['stchest','plain'],['stdrawer'],['stcab'],['stbarrel'],['strack']],P=(t,x,y,o={})=>{const r={lot:'tst',l:0,type:t,rot:0,gx:x,gy:y,...o};r.i=Math.floor(x);r.j=Math.floor(y);state.items[itemKeyFor(r)]=r;return r;},pipe=(x,y)=>P('fwpipe',(x+.5)/3,(y+.5)/3);
const t=f=>{const a=performance.now();f();return +(performance.now()-a).toFixed(1);},frame=n=>{const a=performance.now();for(let i=0;i<n;i++)useTick(1/60);return +((performance.now()-a)/n).toFixed(3);};
const out={before:frame(120)};const st=id=>(ZXS[id]||[]).map(s=>s.id);let n=0;
for(let y=0;y<6;y++)for(let x=0;x<10;x++){if(x===5&&y===2)continue;const id=T[(x+y*3)%5][0];P(id,x+.5,y*1.6+.5,typeof ZXS==='object'&&ZXS[id]?{sty:st(id)[(n)%st(id).length]}:{});n++;}
P('sorter',5.5,3.7);for(let y=0;y<6;y++)for(let x=0;x<30;x++)pipe(x,Math.floor((y*1.6+.5)*3));for(let y=0;y<27;y++)pipe(16,y);
out.rebuild=t(()=>{rebuild();});out.net=t(()=>SRT.net(SRT.keys()[0][0]));const N=SRT.net(SRT.keys()[0][0]);out.storages=N.S.length;
for(const[k]of INV)if(STO.ok(k)&&!/^wf_/.test(k))profile.res[k]=5;
SRT.write(SRT.keys()[0][0],o=>{o.m={};N.S.forEach((s,i)=>o.m[s.id]=['*'+SRT.KINDS[i%SRT.KINDS.length][0]]);o.e=N.S[4].id;});
out.sort=t(()=>SRT.bag(SRT.keys()[0][0]));out.tidy=t(()=>SRT.tidy(SRT.keys()[0][0]));out.tick=frame(240);out.save=JSON.stringify(profile.fridges).length;return JSON.stringify(out);})()
