/* pictures of Atlantis in the test browser (after tools/worlds/go.js and GOTO('atlantis')):
   P(u,v,y) world point y metres over the sea floor's city level (40 m down); I(x,z,y) a point on the island, y over sea level (radius R)
   AV(from,to,fov) picture with everything in it as it would be drawn there     NOON(at) / NITE(at) light there     SWIM(u,v,y,atPoint) puts him in the water there */
window.P=(u,v,y=0,base=40)=>atlDir(u,v).multiplyScalar(ATL_R-base+y);window.I=(x,z,y=0)=>seaXZ(x,z).multiplyScalar(ATL_R+y);
window.NOON=(at)=>SUNUP(.8,at||fp.p);window.NITE=at=>SUNUP(-.7,at||fp.p);
window.AV=(e,t,f=60,w=960,h=560,n=1)=>{camera.position.copy(e);camera.up.copy(e).normalize();camera.lookAt(t);camera.updateMatrixWorld(true);ATL.dep=ATL_R-.35-e.length();ATL.under=ATL.dep>0;const T=performance.now()/1000;const r=renderer.render;
  const s0=[fp.p.clone(),fp.y];if(!window.STAY){fp.p.copy(e).normalize();fp.y=e.length()-R-1.6;}
  try{for(let i=0;i<n;i++){atlCull();ATLF.at&&ATLF.at.set(1e9,0,0);atlFloraTick(T+i*.03);fshTick(.03,T+i*.03);gntTick(.03,T+i*.03);seaTick(.03);if(window.ATXTICK)ATXTICK(.03);}}catch(x){console.error(x);}
  const out=VW(new V3(0,1,0),e.clone(),t.clone(),f,w,h);fp.p.copy(s0[0]);fp.y=s0[1];return out;};
window.SWIM=(u,v,y,at)=>{const d=atlDir(u,v);TPME(d,{y:y-40,at});fp.swim=true;fp.under=true;return HERE_();};
'P I AV NOON NITE SWIM'
/* MV(id, side, forward, up, fov) picture of a machine from its own metres (side x, z in front, y up), looking at its middle    MS() all machines that are lit */
window.ATXTICK=dt=>{try{atxTick(dt);}catch(e){console.error(e);}};
window.MV=(id,x=2.5,z=6,y=2.4,f=55,ty=1.6,tx=0,tz=0)=>{const m=ATX.M[id],a=m.wp(x,y,z).clone(),b=m.wp(tx,ty,tz).clone();return AV(a,b,f);};
'P I AV NOON NITE SWIM MV'
/* LIT(1/0) all machines solved or none, for looks only */
window.LITALL=(k=1)=>{for(const m of ATX.L){if(k){if(!atxS().m[m.id])atxS().m[m.id]=1;atxLight(m);m.r=1;}}atxBeamSet();return atxN();};
'P I AV NOON NITE SWIM MV LITALL'
