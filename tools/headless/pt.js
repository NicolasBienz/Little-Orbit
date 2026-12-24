/* playthrough helpers */
(()=>{const _t=window.PT&&PT.t||0,_l=window.PT&&PT.tl||0;window.PT={t:_t,tl:_l,log:[],fl:0};const rr=window.__rr||(window.__rr=renderer.render);
window.RUN=(sec,dt=1/30)=>{const n=Math.round(sec/dt);renderer.render=()=>{};for(let i=0;i<n-1;i++){STEP(1,dt);PT.t+=dt;}renderer.render=rr;STEP(1,dt);PT.t+=dt;return PT.t.toFixed(1);};
const px=new Uint8Array(4);window.FLUSH=()=>{const g=renderer.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);};
window.RUNQ=(sec,dt=1/30)=>{const n=Math.round(sec/dt),was=renderer.render;renderer.render=()=>{};for(let i=0;i<n;i++){STEP(1,dt);PT.t+=dt;if(i%15===14)FLUSH();}renderer.render=was;};
const ev=(t,c,o={})=>{const e=new KeyboardEvent(t,{code:c,key:o.key||c.replace(/^(Key|Digit)/,'').toLowerCase(),bubbles:true,cancelable:true,...o});(document.activeElement&&document.activeElement!==document.body?document.activeElement:document.body).dispatchEvent(e);};
window.DOWN=c=>ev('keydown',c);window.UP=c=>ev('keyup',c);window.TAP=(c,h=.1)=>{DOWN(c);RUNQ(h);window.UP(c);};
window.CLICK=(btn=0,h=.08)=>{const r=canvas.getBoundingClientRect(),o={button:btn,buttons:1<<btn,clientX:r.width/2,clientY:r.height/2,bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse'};canvas.dispatchEvent(new PointerEvent('pointerdown',o));canvas.dispatchEvent(new MouseEvent('mousedown',o));RUNQ(h);canvas.dispatchEvent(new PointerEvent('pointerup',{...o,buttons:0}));canvas.dispatchEvent(new MouseEvent('mouseup',{...o,buttons:0}));canvas.dispatchEvent(new MouseEvent('click',o));};
/* steer like a player: turn the view towards a direction on the planet, hold W */
window.AIM=(d,dt=1/30,k=6)=>{const v=d.clone().addScaledVector(fp.p,-d.dot(fp.p));if(v.lengthSq()<1e-9)return 0;v.normalize();const a=Math.atan2(new V3().crossVectors(fp.f,v).dot(fp.p),fp.f.dot(v));fpLook(-Math.max(-4,Math.min(4,a*k))*dt/(.0025*SET.sens/100),0);return a;};
window.GO=(d,stop=1.4,max=40,run=true)=>{const t0=PT.t;renderer.render=()=>{};let stuck=0,lp=fp.p.clone(),jumps=0;while(PT.t-t0<max){const dist=d.angleTo(fp.p)*R;if(dist<stop){window.UP('KeyW');window.UP('ShiftLeft');renderer.render=rr;return{ok:true,t:+(PT.t-t0).toFixed(1),dist:+dist.toFixed(2),jumps};}
const a=AIM(d);if(Math.abs(a)<.6){if(!keys.has('KeyW'))DOWN('KeyW');if(run&&!keys.has('ShiftLeft'))DOWN('ShiftLeft');}else window.UP('KeyW');STEP(1,1/30);PT.t+=1/30;if(++PT.fl%15===0)FLUSH();if(fp.p.angleTo(lp)*R<.02&&keys.has('KeyW')){stuck++;if(stuck%20===10){TAP('Space',.03);jumps++;}}else stuck=Math.max(0,stuck-1);lp.copy(fp.p);if(stuck>120)break;}
window.UP('KeyW');window.UP('ShiftLeft');renderer.render=rr;return{ok:false,t:+(PT.t-t0).toFixed(1),dist:+(d.angleTo(fp.p)*R).toFixed(2),jumps,stuck};};
window.LOOKAT=(p,h=0)=>{/* p world point */const e=fp.p.clone().multiplyScalar(R+fp.y+1.6),v=p.clone().sub(e),up=fp.p;const f=v.clone().addScaledVector(up,-v.dot(up)).normalize();fp.f.copy(f);fp.pitch=Math.max(-1.3,Math.min(1.3,Math.asin(v.normalize().dot(up))));};
window.TOASTS=()=>{const r=TL.slice(PT.tl||0);PT.tl=TL.length;return r;};
window.RES=()=>Object.fromEntries(Object.entries(profile.res).filter(([k,v])=>v));
window.PANELS=()=>['inv','diary','pins','rocket','worlds','friends','skills','menuWrap','bigScr','dlg','craft','title'].filter(i=>$(i)&&!$(i).hidden);
window.SNAP=(n=6)=>{for(let i=0;i<n;i++){STEP(1,1/30);PT.t+=1/30;}return PT.t.toFixed(1);};return 'ok'})()
