/* The text beside a planet you look at (src/js/13zz98). In the test browser (first tools/worlds/go.js, then this):
   PLKT.at(id)            stands him where that planet (or 'moon') hangs in the sky, looking at it   PLKT.away()  he looks elsewhere
   PLKT.time(id)          looks at it until the text is there → seconds, what it says, how it lies to the disc, the middle of the view and the panels
   PLKT.all()             that for everything in this sky         PLKT.fade()  seconds until it's gone after looking away
   PLKT.wall(id)          a wall in between: no text              PLKT.cost()  ms a frame, looking at nothing and at a planet
   PLKT.look(id)          turns him to it wherever he is (flight and telescope too: PLKT.time works there as well) */
(()=>{const T=window.PLKT={},DT=.05,nap=()=>new Promise(r=>setTimeout(r));
/* a frame; drawn only when the text asks the picture something (quick). The answer comes between two tasks of the browser: hence the nap */
const F=async()=>{const r=renderer.render,P=composer._pixelRatio;if(!PLK.want)renderer.render=()=>{};else composer.setPixelRatio(.4);try{STEP(1,DT);}finally{renderer.render=r;if(composer._pixelRatio!==P)composer.setPixelRatio(P);}await nap();T.log&&T.log.push(PLK.t.toFixed(2)+(PLK.id||'-')+PLK.clear);};
const FS=async n=>{for(let i=0;i<n;i++)await F();};
const pos=id=>id==='moon'?moon.position.clone():posOf(id);
T.up=id=>pos(id).normalize().dot((fp.up||fp.p).clone().normalize());
T.look=(id,off=0)=>{const c=pos(id);if(flight){const X=flight.dome;for(let i=0;i<30;i++){const v=c.clone().applyMatrix4(camera.matrixWorldInverse),ax=Math.atan2(v.x,-v.z),ay=Math.atan2(v.y,Math.hypot(v.x,v.z));if(Math.hypot(ax,ay)<.03)break;const s=.0028*(SET.sens||100)/100;domeLook(ax/s*.5,-ay/s*.5);STEP(1,.001);}return X.yaw;}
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
T.fade=async()=>{const id=PLK.on;if(!id)return'nothing there';T.away();let t=0;while(PLK.on&&t<4){await F();t+=DT;}return t.toFixed(2)+' s';};
T.wall=async id=>{await T.at(id);const c=pos(id),d=c.clone().sub(camera.position).normalize(),m=new THREE.Mesh(new THREE.BoxGeometry(3,3,.2),new THREE.MeshBasicMaterial({color:0x884422}));m.position.copy(camera.position).addScaledVector(d,3);m.lookAt(camera.position);scene.add(m);const a=await T.time(id);scene.remove(m);let t=0;while(!PLK.on&&t<8){T.look(id);await F();t+=DT;}return'wall: '+a+' | wall gone, there after '+t.toFixed(2)+' s';};
const ms=n=>{const p0=PLK.want,t=performance.now();for(let i=0;i<n;i++)PLK.tick(0);return+((performance.now()-t)/n).toFixed(4);};
T.cost=async()=>{T.away();await FS(40);const o=PLK.find(),a=ms(5000);const id=[...minis.keys()][0];await T.at(id);await T.time(id);const b=ms(3000);return`nothing there (${o?o.id:'-'}): ${a} ms · with the text: ${b} ms`;};
return'PLKT';})()
