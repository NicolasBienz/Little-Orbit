/* What a place costs to draw and to run, on any world (after tools/worlds/go.js, tools/items/bench.js, tools/perf/home.js; r.sh size 1920,1080):
     PLACE.q('medium')      graphics quality, with a small shadow map (SwiftShader); again after every reload, or the sun's numbers are 0
     PLACE.m('name')        draws, triangles, the sun's pass, JS ms a frame where you stand
     PLACE.round('name')    the same looking eight ways: the dearest of them, and turns you that way
     HOME.who(20)           whose they are            PLACE.fn(30)   which of the calls in a frame take the time (safe(...) in 13-loop) */
(()=>{const P=window.PLACE={},f0=b=>Object.entries(b).map(([a,b])=>a+' '+(b>=10000?Math.round(b/1000)+'k':b)).join('  ');
P.q=q=>{for(const k in GFX_Q)if(GFX_Q[k].sh)GFX_Q[k].sh=256;gfxSet(q);return q;};
P.m=n=>{STEP(3,.05);return(n||'').padEnd(24)+f0(BENCH.frame(3));};
const turn=a=>{fp.f.applyAxisAngle(fp.p,a);};
P.round=n=>{const I=renderer.info;let b=-1,bi=0,o=[];for(let i=0;i<8;i++){I.autoReset=false;STEP(1,.016);I.reset();STEP(2,.016);const c=I.render.calls/2;I.autoReset=true;o.push(Math.round(c));if(c>b){b=c;bi=i;}turn(Math.PI/4);}turn(bi*Math.PI/4);return P.m(n)+'\n   all round: '+o.join(' ');};
P.fn=(top=30,n=60)=>{const RT=()=>new Event('x').timeStamp,T={},s0=safe;safe=function(f,...a){const t=RT();try{return s0(f,...a);}finally{const k=f.name||String(f).slice(0,40),d=RT()-t,e=T[k]||(T[k]=[0,0,0]);e[0]++;e[1]+=d;e[2]=Math.max(e[2],d);}};const R0=renderer.render;renderer.render=()=>{};const t=RT();let mx=0;try{for(let i=0;i<n;i++){const a=RT();STEP(1,.016);mx=Math.max(mx,RT()-a);}}finally{renderer.render=R0;safe=s0;}const all=RT()-t;
 return'frame '+(all/n).toFixed(2)+' longest '+mx.toFixed(1)+'\n'+Object.entries(T).sort((a,b)=>b[1][1]-a[1][1]).slice(0,top).map(([k,v])=>k.padEnd(24)+(v[1]/n).toFixed(3)+' ms  longest '+v[2].toFixed(1)).join('\n');};
/* PLACE.parts('cpark',30): the pieces of one thing (or of '' = everything that isn't a thing), by shape: draws, thousand triangles in the picture, the same in the sun's pass, how many triangles one has, its material, how far off, its path */
PLACE.parts=(type,n=30)=>{const D=renderer.renderBufferDirect,o=new Map();let sp=0;const r0=renderer.shadowMap.render;renderer.shadowMap.render=function(...a){sp=1;try{r0.apply(this,a);}finally{sp=0;}};
 renderer.renderBufferDirect=function(c,sc,g,m,q,gr){let a=q;while(a&&!a.userData.kind)a=a.parent;const r=a&&a.userData.kind==='items'?state.items[a.userData.key]:null;if((r?r.type:a?a.userData.kind:'')===type){const k=g.uuid+(q.material&&q.material.uuid);let e=o.get(k);if(!e)o.set(k,e=[0,0,0,0,g,q]);const t=Math.min(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0,g.drawRange.count)/3*(q.isInstancedMesh?q.count:1)/1000,i=sp?2:0;e[i]++;e[i+1]+=t;}return D.call(this,c,sc,g,m,q,gr);};
 STEP(4,.016);renderer.renderBufferDirect=D;renderer.shadowMap.render=r0;const v=new V3();
 return[...o.values()].sort((a,b)=>b[1]+b[3]+b[0]*.5+b[2]*.5-a[1]-a[3]-a[0]*.5-a[2]*.5).slice(0,n).map(e=>{const q=e[5],g=e[4];let p='',a=q;for(let i=0;a&&i<4&&a!==scene;i++,a=a.parent)p=(a.name||a.type.slice(0,5))+(q===a&&q.isInstancedMesh?'x'+q.count:'')+'/'+p;return e.slice(0,4).map(x=>Math.round(x/4*10)/10).join(' ').padEnd(24)+((g.index?g.index.count:g.attributes.position.count)/3|0)+' '+g.type+' '+(q.material.name||q.material.type)+(q.material.transparent?' see-through':'')+' '+q.getWorldPosition(v).distanceTo(camera.position).toFixed(0)+'m '+p;}).join('\n');};
return'places ready';})()
