/* the factory of Mecharis in tests (after go.js): FP(type,plot tile i,j,{rot,...}) sets a thing on the lot (gx, gy in tiles, thirds) · FB([[x,y]..],type) a belt over those small squares · FGO(id,to) an extractor with its belt to the Intake at key · FT(secs) time goes by, nothing drawn · FS() how every machine is · FCL() empty */
(()=>{window.FF=()=>LF.get('mcw');MCFW.free=1;
window.FCL=()=>{for(const k in state.items)if(state.items[k].lot==='mcw')delete state.items[k];FAC.nodes.clear();rebuild();commit();FAC.dirty=true;};
window.FP=(type,gx,gy,o={})=>{const r={type,lot:'mcw',l:0,i:Math.floor(gx),j:Math.floor(gy),gx,gy,rot:0,...o};const f=lotFits(FF(),r,null);const k=itemKeyFor(r);state.items[k]=r;addObj('items',k,r);FAC.dirty=true;return f.ok?k:k+' !'+f.why;};
window.FB=(P,type='fbelt',a=[0,1])=>{const F=FF(),x=P[0][0],y=P[0][1],h=[0,0];const r={type,lot:'mcw',l:0,rot:0,gx:(x+.5)/3,gy:(y+.5)/3};r.i=Math.floor(r.gx);r.j=Math.floor(r.gy);r.path={m:'r',P:P.map(p=>[p[0]-x,p[1]-y,p[2]||0])};if(P.length===1)r.path.a=a;const k=itemKeyFor(r);state.items[k]=r;addObj('items',k,r);FAC.dirty=true;return k;};
window.FT=(s,dt=.1)=>{for(let t=0;t<s;t+=dt){facFrame(dt);for(const a of MEC_TK)a(dt,performance.now()/1000);}return Math.round(s)+' s';};
window.FS=()=>[...FAC.nodes.values()].filter(N=>N.mach).map(N=>N.rec.type+' '+(N.rec.recipe||'')+' st'+N.R.st+' use'+Math.round((N.R.use||0)*100)+' inv'+JSON.stringify(N.R.inv)+' out'+N.R.out+' outB'+N.outB.length+' fed'+N.fed).join('\n')+'\npower '+JSON.stringify(MCFX.pw);
window.FL_=(n,k)=>{const D=MCFD[n],S=mcfS();S.ex[n]=S.ex[n]||{t:1};mcfExShow(n);FAC.dirty=true;facFrame(.01);const r=state.items[k];r.gid=r.gid||'t'+Math.random().toString(36).slice(2,7);const l={id:'l'+n,n,to:'g:'+r.gid,P:[]};S.ln=S.ln.filter(q=>q.n!==n);S.ln.push(l);mcfLnShow(l);return l;};
return'FP FB FT FS FL_ FCL';})()
/* where lot tile (gx, gy) is on the page: PX(gx,gy) → "x,y" */
window.PX=(i,j)=>{camera.updateMatrixWorld();const v=lp(FF(),i,j,.02).project(camera);return[Math.round((v.x+1)*innerWidth/2),Math.round((1-v.y)*innerHeight/2)];};
'PX';
