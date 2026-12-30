/* The text beside a planet you look at (src/js/13zz98). In the test browser (first tools/worlds/go.js, then this):
   PLKT.at(id)            stands him where that planet (or 'moon') hangs in the sky, looking at it   PLKT.away()  he looks elsewhere
   PLKT.time(id)          looks at it until the text is there → seconds, what it says, how it lies to the disc, the middle of the view and the panels
   PLKT.all()             that for everything in this sky         PLKT.fade()  seconds until it's gone after looking away
   PLKT.wall(id)          a wall in between: no text              PLKT.cost()  ms a frame, looking at nothing and at a planet
   PLKT.look(id)          turns him to it wherever he is (flight and telescope too: PLKT.time works there as well) */
(()=>{const T=window.PLKT={},DT=.05,nap=()=>new Promise(r=>setTimeout(r));
/* a frame; drawn only when the text asks the picture something (quick). The answer comes between two tasks of the browser: hence the nap */
const F=async()=>{const r=renderer.render,P=composer._pixelRatio;if(!PLK.want)renderer.render=()=>{};else composer.setPixelRatio(.4);try{STEP(1,DT);}finally{renderer.render=r;if(composer._pixelRatio!==P)composer.setPixelRatio(P);}await nap();T.log&&T.log.push(PLK.t.toFixed(2)+(PLK.id||'-')+PLK.clear);};
T.F=F;T.FS=n=>FS(n);
/* the planets' pictures are always really drawn: left out, a planet kept the picture of another one */
if(!window.__snp){window.__snp=1;const s0=snapDraw,RR=renderer.render;snapDraw=function(){const r=renderer.render;renderer.render=RR;try{return s0.apply(this,arguments);}finally{renderer.render=r;}};}
T.pics=()=>{for(const m of minis.values())snapMini(m);STEP(4,.05);};const FS=async n=>{for(let i=0;i<n;i++)await F();};
const pos=id=>id==='moon'?moon.position.clone():posOf(id);
T.up=id=>pos(id).normalize().dot((fp.up||fp.p).clone().normalize());
T.look=(id,off=0)=>{const c=pos(id);if(flight){/* the rocket turns with him: a little each frame */const v=c.applyMatrix4(camera.matrixWorldInverse),ax=Math.atan2(v.x,-v.z),ay=Math.atan2(v.y,Math.hypot(v.x,v.z)),s=.0028*(SET.sens||100)/100;domeLook(ax/s*.5,-ay/s*.5);return;}
  const E=camera.position.clone(),v=c.sub(E).normalize(),U=(fp.up||fp.p).clone().normalize();fp.f.copy(v.clone().addScaledVector(U,-v.dot(U)).normalize());fp.pitch=Math.max(-1.3,Math.min(1.3,Math.asin(v.dot(U))+off));};
T.at=async(id,el=.5)=>{const u=pos(id).normalize(),a=basisAt(u)[0];let best=null;for(let k=0;k<24;k++){const t=a.clone().applyAxisAngle(u,k/24*6.283),d=u.clone().multiplyScalar(Math.sin(el)).addScaledVector(t,Math.cos(el)).normalize(),q=drySpot(state,d),e=Math.abs(Math.asin(q.dot(u))-el);if(!best||e<best[0])best=[e,q];if(e<.05)break;}TPME(best[1]);fp.y=null;await FS(4);for(let i=0;i<4;i++){T.look(id);await FS(2);}return T.up(id).toFixed(2);};
T.away=()=>{if(flight){domeLook(900,0);STEP(1,DT);return;}fp.f.applyAxisAngle(fp.p,2.4);fp.pitch=-.2;};
const box=()=>{const r=PLK.el.firstChild.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom];};
T.why=()=>{const o=PLK.find();return JSON.stringify({o:o&&o.id,q:o&&+(o.q*57.3).toFixed(1),a:o&&+(o.a*57.3).toFixed(1),off:PLK.off(),t:+PLK.t.toFixed(2),clear:PLK.clear,id:PLK.id,on:PLK.on});};
T.check=id=>{const b=box(),o=PLK.find(),c=pos(id).project(camera),W=innerWidth,H=innerHeight,k=H/2/Math.tan(camera.fov*Math.PI/360),x=(c.x+1)/2*W,y=(1-c.y)/2*H,r=o?k*Math.tan(o.a):0,E=[];
  const nx=Math.max(b[0],Math.min(b[2],x)),ny=Math.max(b[1],Math.min(b[3],y));if(!scope&&Math.hypot(nx-x,ny-y)<r)E.push('on the disc');if(b[0]<W/2+8&&b[2]>W/2-8&&b[1]<H/2+8&&b[3]>H/2-8)E.push('on the crosshair');if(b[0]<0||b[1]<0||b[2]>W||b[3]>H)E.push('off the page');
  for(const s of['#hotbar','#minimap','#quests','#hpB','#needs']){const e=document.querySelector(s);if(!e||!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;const q=e.getBoundingClientRect();if(q.width&&b[0]<q.right&&b[2]>q.left&&b[1]<q.bottom&&b[3]>q.top)E.push('on '+s);}
  return{gap:Math.round(b[0]>x?b[0]-x-r:x-r-b[2]),side:b[0]>x?'right':'left',r:Math.round(r),bad:E.join(', ')||'none'};};
T.time=async(id,max=7)=>{if(!scope){T.away();await FS(30);T.look(id);await FS(1);}PLK.id=null;PLK.t=0;PLK.clear=0;let t=0;while(t<max){if(!flight&&!scope)T.look(id);await F();t+=DT;if(PLK.on)break;}if(!PLK.on)return id+': NONE '+T.why();const s=[...PLK.el.firstChild.children].filter(e=>!e.hidden).map(e=>e.textContent).join(' / ');return`${id}: ${t.toFixed(2)} s · ${s} · ${JSON.stringify(T.check(id))}`;};
T.all=async(a=0,b=99)=>{const q=[];for(const id of[...minis.keys(),'moon'].slice(a,b)){await T.at(id);q.push(await T.time(id));}return q.join('\n');};
/* the planets' clock runs on until one stands in the window */
T.cab=async()=>{ORB.hold=ORB.hold||orbNow();let hit=null;const m=new THREE.Matrix4().copy(RI.root.matrixWorld).invert(),e=camera.position.clone().applyMatrix4(m);
for(let k=0;k<400&&!hit;k++){ORB.hold+=3;for(const id of minis.keys()){const c=posOf(id),d=c.clone().sub(camera.position).normalize().transformDirection(m),z=(RI_WIN.z-e.z)/d.z,a=c.clone().normalize().dot(camera.position.clone().normalize());if(z>0&&a>.1&&Math.hypot(e.x+d.x*z,e.y+d.y*z-RI_WIN.y)<.35){hit=id;break;}}}
if(!hit)return'no planet in the window';STEP(2,.05);for(let i=0;i<14;i++){const v=posOf(hit).clone().applyMatrix4(camera.matrixWorldInverse);rkInside.yaw-=Math.atan2(v.x,-v.z);rkInside.pitch+=Math.atan2(v.y,Math.hypot(v.x,v.z));await T.F();}
PLK.id=null;PLK.t=0;let t=0;while(!PLK.on&&t<7){await T.F();t+=.05;}const r=hit+' '+t.toFixed(2)+T.why();T.pics();STEP(6,.05);return r;};
T.fade=async()=>{const id=PLK.on;if(!id)return'nothing there';T.away();let t=0;while(PLK.on&&t<4){await F();t+=DT;}return t.toFixed(2)+' s';};
T.wall=async id=>{await T.at(id);const c=pos(id),d=c.clone().sub(camera.position).normalize(),m=new THREE.Mesh(new THREE.BoxGeometry(3,3,.2),new THREE.MeshBasicMaterial({color:0x884422}));m.position.copy(camera.position).addScaledVector(d,3);m.lookAt(camera.position);scene.add(m);const a=await T.time(id);scene.remove(m);let t=0;while(!PLK.on&&t<8){T.look(id);await F();t+=DT;}return'wall: '+a+' | wall gone, there after '+t.toFixed(2)+' s';};
const ms=n=>{const p0=PLK.want,t=performance.now();for(let i=0;i<n;i++)PLK.tick(0);return+((performance.now()-t)/n).toFixed(4);};
T.cost=async()=>{T.away();await FS(40);const o=PLK.find(),a=ms(5000);const id=[...minis.keys()][0];await T.at(id);await T.time(id);const b=ms(3000);return`nothing there (${o?o.id:'-'}): ${a} ms · with the text: ${b} ms`;};
return'PLKT';})();
/* PLKT.slips()  a glance away of .3 s doesn't start it again, one of .6 s does; the fade; a menu puts it out at once
   PLKT.fly(id)   gets into the rocket and flies there; then PLKT.look and PLKT.time as usual   PLKT.cab()  sitting in the parked rocket: turns the sky until a planet is in the window and looks at it */
(()=>{const T=PLKT;T.slips=async id=>{const q=[];await T.at(id);const run=async(n,f)=>{for(let i=0;i<n;i++){f();await T.F();}},on=()=>T.look(id),off=()=>{T.look(id);fp.f.applyAxisAngle(fp.p,.45);};
  const till=async()=>{let t=0;while(!PLK.on&&t<9){on();await T.F();t+=.05;}return t;};
  await run(20,off);PLK.id=null;PLK.t=0;await run(60,on);await run(6,off);q.push('3 s, .3 s away, then '+(await till()).toFixed(2)+' s more (2)');
  let t=0;while(PLK.on&&t<4){off();await T.F();t+=.05;}q.push('gone '+t.toFixed(2)+' s after looking away (1)');
  await run(20,off);await run(60,on);await run(12,off);q.push('3 s, .6 s away, then '+(await till()).toFixed(2)+' s more (5)');
  $('friends').hidden=false;await T.F();const e=PLK.el;q.push('menu open: there '+!!PLK.on+', opacity '+getComputedStyle(e).opacity);await run(110,on);q.push('menu open 5.5 s: '+!!PLK.on);$('friends').hidden=true;q.push('menu shut, then '+(await till()).toFixed(2)+' s (5)');return q.join('\n');};T.fly=async dest=>{const n=renderer.render;renderer.render=()=>{};try{enterRocketNow();STEP(40,.05);RI.seat='pilot';STEP(3,.05);launchTo(dest);for(let i=0;i<400&&!flight;i++){STEP(1,.05);if(i%20===0)await new Promise(r=>setTimeout(r));}STEP(50,.05);}finally{renderer.render=n;}return'flying '+!!flight+' '+(flight?flight.t.toFixed(1)+' of '+flight.dur:'');};
return'PLKT';})()
