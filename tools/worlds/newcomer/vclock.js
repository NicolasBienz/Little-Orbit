/* a virtual clock: Date.now, performance.now, timers and rAF all run on the stepped time */
(()=>{if(window.VC)return'already';const VC=window.VC={t:0,q:[],raf:[],id:1e6},rn=performance.now.bind(performance),P0=rn(),D0=Date.now(),rst=window.setTimeout.bind(window);VC.rst=rst;
VC.r0=rn();let last=0;const nw=()=>{const v=VC.t+Math.min(48,rn()-VC.r0);return last=Math.max(last,v);};performance.now=()=>P0+nw();const _D=Date;Date.now=()=>D0+Math.floor(nw());
window.setTimeout=(f,ms=0,...a)=>{const id=++VC.id;VC.q.push({id,at:VC.t+Math.max(0,ms||0),f:()=>typeof f==='function'?f(...a):0});return id;};
window.setInterval=(f,ms=0,...a)=>{const id=++VC.id;VC.q.push({id,at:VC.t+Math.max(1,ms),every:Math.max(1,ms),f:()=>f(...a)});return id;};
const ct=window.clearTimeout.bind(window),ci=window.clearInterval.bind(window);window.clearTimeout=i=>{if(i>1e6)VC.q=VC.q.filter(x=>x.id!==i);else ct(i);};window.clearInterval=i=>{if(i>1e6)VC.q=VC.q.filter(x=>x.id!==i);else ci(i);};
window.requestAnimationFrame=f=>{if(f===frame)return 0;const id=++VC.id;if(!VC.raf.some(x=>x.f===f))VC.raf.push({id,f});return id;};window.cancelAnimationFrame=i=>{VC.raf=VC.raf.filter(x=>x.id!==i);};
VC.tick=dt=>{VC.t+=dt*1000;VC.r0=rn();for(let g=0;g<50;g++){const d=VC.q.filter(x=>x.at<=VC.t).sort((a,b)=>a.at-b.at)[0];if(!d)break;if(d.every)d.at+=d.every;else VC.q=VC.q.filter(x=>x!==d);try{d.f();}catch(e){console.error('timer '+e.message);}}
const r=VC.raf;VC.raf=[];for(const x of r)try{x.f(performance.now());}catch(e){console.error('raf '+e.message);}};
const S0=window.STEP;window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){VC.tick(dt);S0(1,dt);}};return'virtual clock on';})()
