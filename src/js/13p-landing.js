/* ---------- touching down: the world is made while you walk about in your rocket ----------
   arrive (14) puts you straight in the cockpit (landWorld, then landInside). Everything that stands on the new planet waits in LND.q and is
   built a few milliseconds a frame (landTick): what the world itself still has to make (Atlantis' city, the mine's caves...: worldWork, 13pa), then the
   things on it, then the other planets in its sky; all of it goes to the graphics card through the queue of 13pa. Until all that's done the world isn't
   drawn (landView): the window shows the dust your landing kicked up, the cockpit's screen shows the air check, and the door stays shut (landHeld):
   "Checking if O2 levels are safe". Then it's shown a part at a time behind the last of the dust. */
var LND={on:false,defer:false,q:[],n:0,it:null,ph:'',k:0,t:0,st:null,dust:null,U:null,shown:0,settle:0,hid:null,wait:0};
{const a0=addObj;addObj=function(kind,key,rec){if(LND.defer&&kind!=='lots'&&!(kind==='items'&&rec.type==='wreck')){LND.q.push([kind,key]);return;}return a0(kind,key,rec);};}
/* and so do the shapes the mouse finds the lots with (04): nobody clicks on one yet */
{const p0=rebuildPicks;rebuildPicks=function(){LND.pk=null;if(LND.defer){LND.pk=picksJob();LND.pk.next();}else p0();};}
/* enterWorld, but its things wait their turn */
function landWorld(st,k){LND.q=[];LND.defer=true;try{enterWorld(st,k);}finally{LND.defer=false;}LND.st=state;}
/* into the cockpit, and the work begins. False: no cockpit to be in (then all is made at once, as before) */
function landInside(){Object.assign(LND,{on:true,ph:'world',n:LND.q.length,k:0,t:0,it:null,shown:0,settle:0,said:0,hid:null,wait:0});
  try{enterRocketNow();}catch(e){console.error(e);}if(!rkInside){landFinish();return false;}landDust();renderCock();return true;}
function landOne(){const q=LND.q.shift(),[kind,key]=q,rec=state[kind]&&state[kind][key];if(!rec||objs[kind].has(key)||kind==='items'&&!ITEM_BY[rec.type]||rec.lot&&!LF.has(rec.lot))return;
  /* a shape in styles nobody has made yet (12w8b2): the others go first */if(kind==='items'&&LND.on&&!styReady(rec,1)&&(q[2]=(q[2]||0)+1)<900/* one that never gets ready must not keep him in the cockpit */){LND.q.push(q);styWork(6);return;}
  try{addObj(kind,key,rec);}catch(e){console.warn('landing',key,e);}gpuAsk(objs[kind].get(key));}
/* everything still waiting, now (leaving for the menu, or no cockpit) */
function landFinish(){if(!LND.on&&!LND.q.length)return;landShowAll();if(state===LND.st){if(SHORE_G.key==='?')shoreMesh();if(MW.it)mineBuild();worldWork(here(),state);/* no waiting for shapes any more: landOne would put what isn't ready back for ever */LND.on=false;while(LND.q.length)landOne();if(LND.pk)rebuildPicks();landBuilt();try{refreshMini();}catch(e){}}LND.q=[];LND.on=false;LND.ph='';LND.it=null;if(LND.dust)LND.dust.visible=false;}
function landBuilt(){DMV=(DMV||0)+1;roomCache=new Map();ROOM.dirty=1;ROOM.ver++;try{lampLook();}catch(e){}try{applyLevel();}catch(e){}}
const LND_PART={world:[0,.30],build:[.30,.65],sky:[.65,.78],gpu:[.78,.97],show:[.97,1]};
/* the world's own heavy part; true when it's there */
function landWorldWork(ms){const t=performance.now();if(!worldWork(here(),state,ms))return false;if(MW.it)do{if(MW.it.next().done){MW.it=null;break;}}while(performance.now()-t<ms);return!MW.it;}
/* the first sight of it: everything standing there is hidden, then shown some at a time (each thing's first drawing costs a little) */
function landHide(){const L=LND.hid=[];for(const k in objs)for(const o of objs[k].values())if(o.visible){o.visible=false;L.push(o);}}
function landShowAll(n=1e9){const L=LND.hid;if(!L)return true;while(L.length&&n-->0)L.pop().visible=true;if(!L.length)LND.hid=null;return!LND.hid;}
function landTick(dt){if(!LND.on){if(LND.warm>0){/* 13pc: its shader is asked for at the launch */LND.dust.visible=--LND.warm>0&&!!rkInside;return;}if(LND.dust&&LND.dust.visible){LND.U.uK.value-=dt/2.2;if(LND.U.uK.value<=0||!rkInside)LND.dust.visible=false;LND.U.uT.value+=dt;}return;}
  if(state!==LND.st||!rkInside){LND.q=state===LND.st?LND.q:[];landFinish();return;}
  LND.t+=dt;LND.U.uT.value+=dt;const t0=performance.now(),left=ms=>performance.now()-t0<ms;
  /* the first moments are yours: the drop from the window plays smoothly */
  if(LND.t<.12)return;let p=0;
  if(LND.ph==='world'){p=1-Math.exp(-LND.t/2.5);if(landWorldWork(7)){LND.ph='build';/* your rocket stood there at once, and nobody asked for its parts that only show as you climb out */const W=wreckInfo();if(W)gpuAsk(W.o);}gpuTick(2.5);}
  else if(LND.ph==='build'){do{if(!LND.q.length)break;landOne();}while(left(6.5));if(!LND.q.length&&LND.pk){while(left(6.5))if(LND.pk.next().done){LND.pk=null;break;}if(LND.pk)return;}gpuTick(2.5);p=1-LND.q.length/Math.max(1,LND.n);if(!LND.q.length&&!window.modelsPending/* models still on their way (02) */){landBuilt();LND.ph='sky';LND.it=refreshMiniJob();LND.i=0;}}
  else if(LND.ph==='sky'){let d=false;try{do{d=LND.it.next().done;LND.i++;}while(!d&&left(5));}catch(e){console.warn('landing sky',e);d=true;}p=Math.min(1,LND.i/45);gpuTick(2.5);if(d){LND.it=null;LND.ph='gpu';LND.wait=0;LND.n=0;LND.m=Math.max(1,gpuLeft());}}
  /* all that's in view goes to the graphics card; once more when it's done, for what the world has made in the meantime */
  else if(LND.ph==='gpu'){if(LND.n<2&&!gpuLeft()){LND.n++;gpuAsk(scene,true);LND.m=Math.max(1,gpuLeft());}gpuTick(9);LND.wait+=dt;p=(LND.n>1?1:1-gpuLeft()/LND.m);if(LND.n>1&&!gpuLeft()||LND.wait>20){landHide();LND.ph='show';LND.wait=0;}}
  /* the dust stays until nothing is missing in the picture any more (13pc) */
  else if(LND.ph==='show'){LND.wait+=dt;gpuTick(4);LND.settle=landShowAll(90)&&(smoCalm()||LND.wait>15)?LND.settle+1:0;if(LND.settle>4){LND.on=false;LND.ph='';LND.U.uK.value=1;renderCock();cue('airSafe');toast(LND.said?'O2 levels are safe · you can climb out now':'O2 levels are safe',true);return;}}
  const a=LND_PART[LND.ph]||[1,1],k=a[0]+(a[1]-a[0])*Math.max(0,Math.min(1,p));LND.k=Math.max(LND.k,k);}
/* asked by the door, the pilot and the outside view: may he? */
function landHeld(){if(!LND.on)return false;const n=performance.now();if(n-(LND.said||0)>900){LND.said=n;toast('Checking if O2 levels are safe');RI.sw=.5;try{sample('mechanical-lock-heavy',{g:.4,rate:1.1});}catch(e){}}return true;}
/* in place of the world's own picture while it's being made: just the light outside, for the dust to lie on */
function landView(){if(!LND.on||LND.ph==='show'||!rkInside)return false;const c=new THREE.Color();renderer.getClearColor(c);const a=renderer.getClearAlpha();renderer.setRenderTarget(null);renderer.setClearColor(LND.U.uC.value,1);renderer.clear();renderer.setClearColor(c,a);return true;}
/* the dust outside the portholes: rolling cartoon clouds with a darker edge, that thin out and blow away */
function landDust(){if(!LND.dust){const g=new THREE.Group();LND.U={uT:{value:0},uK:{value:1},uC:{value:new THREE.Color()},uD:{value:new THREE.Color()}};
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:LND.U,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float uT,uK;uniform vec3 uC,uD;varying vec2 v;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      /* puffs on a grid that rolls by: how far inside the nearest one */
      float puff(vec2 p,float s){vec2 i=floor(p),f=fract(p);float d=-1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=o+.5+.38*sin(uT*.55+6.283*vec2(h(i+o+s),h(i+o+s+7.)))-f;d=max(d,(.46+.22*h(i+o+s+3.))-length(c));}return d;}
      void main(){vec3 c=uC;float a=0.;
        for(int k=0;k<3;k++){float q=float(k),z=1.7+q*.9;vec2 p=v*z+vec2(uT*(.18+.13*q),-uT*(.10-.05*q)+q*3.7);float d=puff(p,q*11.)-(1.-uK)*(.75-.12*q);float on=smoothstep(0.,.02,d);
          vec3 b=mix(uD,uC,.35+.3*q);b=mix(b,mix(b,vec3(1.),.35),smoothstep(.10,.13,d+.10*(v.y)));b=mix(uD*.45,b,smoothstep(.02,.05,d));c=mix(c,b,on);a=max(a,on);}
        a=max(a,smoothstep(.75,1.,uK));gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`});
    for(const y of[RI_WIN.y,RI_UPY+1.9]){const q=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),m);q.position.set(0,y,RI_WIN.z+.62);q.raycast=()=>{};q.renderOrder=-5;g.add(q);}
    LND.dust=g;RI.root.add(g);}
  const sky=scene.background&&scene.background.isColor?scene.background:SKY,g0=new THREE.Color({earth:0xc8b48a,noir:0xb8b8b8,desert:0x7a5a96,cyber:0x7a5a96}[theme]||0xc8b48a);LND.U.uC.value.copy(g0).lerp(sky,.25);LND.U.uD.value.copy(g0).multiplyScalar(.62);LND.U.uK.value=1;LND.dust.visible=true;}
/* the cockpit's screen while the air is checked (from renderCock): x its canvas, in the box X,Y,w,h */
function landScreen(x,X,Y,w,h){const t=performance.now()/1000,F=(q,s)=>`${q} ${s}px Fredoka,system-ui,sans-serif`,INK='#081426',cx=X+w/2,cy=Y+h*.40,R0=150,k=LND.k;x.save();x.textAlign='center';x.textBaseline='middle';
  x.fillStyle='#ffffff';x.font=F(700,46);x.fillText('AIR CHECK',cx,Y+56);
  /* a round gauge with a bubbling flask of air in it */
  x.lineWidth=26;x.strokeStyle='rgba(255,255,255,.10)';x.beginPath();x.arc(cx,cy+20,R0,0,7);x.stroke();x.lineCap='round';const g=x.createLinearGradient(cx-R0,0,cx+R0,0);g.addColorStop(0,'#7ff6ff');g.addColorStop(1,'#40e0a0');x.strokeStyle=g;x.beginPath();x.arc(cx,cy+20,R0,-Math.PI/2,-Math.PI/2+Math.max(.04,k)*Math.PI*2);x.stroke();
  x.save();x.beginPath();x.arc(cx,cy+20,R0-26,0,7);x.clip();x.fillStyle='#0c2a44';x.fillRect(cx-R0,cy-R0,R0*2,R0*2+40);const top=cy+20+(R0-26)*(1-2*k);x.fillStyle='rgba(127,246,255,.30)';x.beginPath();x.moveTo(cx-R0,cy+R0+40);for(let i=-R0;i<=R0;i+=10)x.lineTo(cx+i,top+Math.sin(i*.045+t*3)*7);x.lineTo(cx+R0,cy+R0+40);x.fill();
  for(let i=0;i<14;i++){const u=(t*(.16+.02*(i%5))+i*.37)%1,bx=cx+Math.sin(i*2.4+t)*(R0-60)*(.3+.7*((i*37%10)/10)),by=cy+R0-u*(R0*2-20),r=5+i%4*3;if(by<top)continue;x.strokeStyle='rgba(223,250,255,.8)';x.lineWidth=3;x.beginPath();x.arc(bx,by,r,0,7);x.stroke();}x.restore();
  x.lineJoin='round';x.strokeStyle=INK;x.lineWidth=16;x.font=F(700,92);x.strokeText('O',cx-22,cy+22);x.fillStyle='#fff';x.fillText('O',cx-22,cy+22);x.font=F(700,52);x.lineWidth=12;x.strokeText('2',cx+34,cy+50);x.fillText('2',cx+34,cy+50);
  x.fillStyle='#7ff6ff';x.font=F(700,40);x.fillText(`${Math.round(k*100)}%`,cx,cy+R0+76);x.fillStyle='#bfe6ee';x.font=F(600,32);x.fillText('Checking if O2 levels are safe'+'.'.repeat(1+(t*2|0)%3),cx,cy+R0+128);x.fillStyle='#8fa8bc';x.font=F(500,26);x.fillText('The window stays shut until then',cx,cy+R0+170);x.restore();}
