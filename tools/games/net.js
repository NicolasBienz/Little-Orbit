/* for net.py, in both pages (after friends/serve.py and use.join) */
window.LIVE_R=window.LIVE_R||renderer.render;
window.GLIVE=on=>{clearInterval(window.GIV);const R0=window.LIVE_R;renderer.render=R0;if(!on)return'off';let t0=performance.now();window.GIV=setInterval(()=>{const t=performance.now(),d=Math.min(.25,(t-t0)/1000);t0=t;renderer.render=()=>{};try{for(let k=Math.ceil(d/.045),i=0;i<k;i++)STEP(1,d/k);}catch(e){window.GERR=window.GERR||String(e.stack).slice(0,500);}finally{renderer.render=R0;}},33);return'on';};
if(!window.CE0){window.CE0=console.error;let n=0;console.error=(...a)=>{const t=a.map(x=>x&&x.stack||x).join(' ');window.GERR=window.GERR||t.slice(0,600);if(n++<20)CE0(t.slice(0,600));};}
window.GPIC=()=>{renderer.render=window.LIVE_R;STEP(2,.01);return 1;};
window.GKEY=()=>Object.keys(state.items).find(k=>GAM.of[state.items[k].type]);
window.GGO=(x,z)=>{const k=GKEY(),S=GAM.room(objs.items.get(k),state.items[k]),t=S.B(x,0,z),v=S.W(t[0],0,t[2],new THREE.Vector3()),l=v.length();if(!fp)return'no fp';fp.p.copy(v).divideScalar(l);fp.y=l-R;const q=S.B(0,0,0),w=S.W(q[0],0,q[2],new THREE.Vector3()).sub(v);w.addScaledVector(fp.p,-w.dot(fp.p)).normalize();fp.f.copy(w);return 1;};
window.GST=()=>{const H=GAM.on,w=H?H.W:[...GAM.V.values()].map(v=>v.W).find(Boolean);return JSON.stringify({on:!!H,me:w&&w.me,own:w&&w.own,n:w&&w.n,ph:w&&w.ph,g:w&&w.g,A:w&&w.A.map(a=>a&&[a.who,+a.x.toFixed(1),+a.z.toFixed(1)]),menu:H&&!!H.menu,V:GAM.V.size,err:window.GERR||(GAM.err&&GAM.err.message)});};1
