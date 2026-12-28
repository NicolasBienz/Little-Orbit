/* after biz.js: every job of a business as a player does it: he stands 1.9 m off (not on the job's own spot), looks at it, one real right mouse button event on the page, then waits. BHAND(kind, {n,...}, seconds) → per job: how often tried, done, what it said, and the coins */
(()=>{window.BHAND=(kind,o={},s=240)=>{const out={},note=(k,x)=>{const q=out[k]=out[k]||{tried:0,done:0,none:0};q[x]++;return q;};try{if(!o.keep)BHOUSE(kind,o);if(kind==='store')BSTOCK(4,60);fp.tp=false;keys.clear();const c0=state.credits;let cur=null,wait=0;
 BRUN(s,.05,()=>{if(cur){if(cur.j.off){note(cur.j.k,'done');cur=null;}else if((wait+=.05)>14){out[cur.j.k].stuck=(out[cur.j.k].stuck||0)+1;cur=null;}return;}
  const e=BZV.todo.find(e=>e.j&&!e.j.who&&!e.j.off);if(!e)return;
  /* where the job is done from, 0.9 m to the side of it, and the eyes on its mark */
  const sp=e.j.s.p.clone(),up=sp.clone().normalize(),aim=(e.m||e.c||e.p).clone(),side=new THREE.Vector3().crossVectors(up,aim.clone().sub(sp)).normalize();if(!(side.lengthSq()>.1))side.crossVectors(up,new THREE.Vector3(1,0,0)).normalize();
  const q=sp.addScaledVector(side,.5);fp.p.copy(q).normalize();fp.y=q.length()-R;fp.v=0;
  const eye=q.clone().addScaledVector(fp.p,1.5),d=aim.sub(eye),h=d.dot(fp.p),f=d.clone().addScaledVector(fp.p,-h);fp.f.copy(f).normalize();fp.pitch=Math.atan2(h,f.length());updateCamera(.02);camera.updateMatrixWorld();
  const n=note(e.j.k,'tried');const r=BZV.reach();n.says=(r?(r.name||'')+' · '+r.tx:'NOTHING AIMED AT');if(!r||r.j!==e.j){n.none++;}
  const cv=renderer.domElement,ev=(t,b)=>cv.dispatchEvent(new (t[0]==='p'?PointerEvent:MouseEvent)(t,{button:2,buttons:b,bubbles:true,cancelable:true,clientX:innerWidth/2,clientY:innerHeight/2}));
  ev('pointerdown',2);ev('mousedown',2);ev('pointerup',0);ev('mouseup',0);ev('contextmenu',0);if(BZV.act&&BZV.act.j===e.j){cur=e;wait=0;}else{n.no=(n.no||0)+1;if(n.no<3)n.why=(document.querySelector('#toast')?.textContent||'')+' act '+(BZV.act?BZV.act.j.k:'none');if(n.no>4)BZV.use(),cur=e,wait=0;}});
 return JSON.stringify(out)+' coins '+(state.credits-c0);}catch(e){return e.stack}};return'ok';})()
