/* ---------- the text beside a planet you look at ----------
   The user's wish: look at a planet for 5 s and its name, its size, how far away it is and the skill it is for stand next to it, only text. PLK.tick(dt) runs after the picture is drawn (13-loop), when the camera stands where you saw it.
   Looking = the middle of the view lies in the planet's disc, or up to 2.5 degrees beside it (less when zoomed in), on every world in `minis` and on the moon. PLK.find() does the sums (a few numbers a world, no page, no graphics card).
   In between: PLK.probe asks the picture's own depth (five points round where you look, five times a second, only while a planet is there), so walls, hills and leaves count just as you see them; a cloud drifting past only makes the 5 s wait. It's read back without waiting (a fence, as litMeasure in 13e).
     The rocket's cabin isn't in that picture: there it has to be the round window (cabin()).
   PLK.off() = where it never is: menus, films, the lot view, the build menus, under water. Off for .4 s (SLIP): the 5 s start again; off for 1 s: it fades.
   Place: right of the disc, left when there's no room, never over the disc, the middle of the view or a panel (BARS). The disc is followed exactly, only the way beside it is eased; at rest it stands on whole pixels.
   Text: PLK.info(id) = name, size and skill as on the rocket's screen (ORB_R, WORLD_SKILL, SPZ), the distance is from ground to ground (in space: from you). */
var PLK={id:null,t:0,off_:0,on:null,clear:0,want:null,wait:0,ask:0,away:0,out:0,last:null,said:{},el:null};
{
const LOOK=5,SLIP=.4,STAY=1,MARG=2.5*Math.PI/180,GAP=20,NEAR=.7/* so close that it's no longer a disc: you're landing */,ln=n=>Math.max(0,Math.round(n)).toLocaleString('en-US');
const BARS='#minimap,#mapName,#quests,#hotbar,#hpB,#enB,#buffs,#needs,#stam,#xpBar,#oxB,#skHud,#pwHud,#pwCard.on,#bossBar,#brcBar,#bolJob,#mzrHud,#mzrBar,#wzHud,#carRace,#achPop.on,#toast.show,#bpTip,#flyCap,#rhint,#qBox,#pinHud>*,#pwMk>*';
const cam=new V3(),fwd=new V3(),v=new V3(),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
/* ================= what it says ================= */
PLK.info=id=>{if(id==='moon')return{n:'Moon',size:moon.scale.x*2,sk:'',c:''};
  const S=STORY_WORLDS.find(w=>w.id===id),own=id==='nhome',size=own&&profile.newHome?profile.newHome.size:ORB_R[id]?ORB_R[id]*2:minis.get(id).g.userData.R*2,k=own?profile.spec:id==='pip'?'manager':WORLD_SKILL[id];
  return{n:S?S.name:worldName(id),size,sk:k==='community'?'Community':PS_BY[k]?PS_BY[k].name:'',c:k==='community'?'#7ff6ff':PS_BY[k]?psCol(k):''};};
const space=()=>!!flight||PLD.on;
const far=(c,r)=>space()?c.distanceTo(cam)-r:c.length()-R-r;
/* ================= which one you look at ================= */
/* o: its middle c and radius r, how far d, half its width as an angle a, and how far the middle of the view is from its middle (q) */
const L=[];let nL=0;
const put=(id,c,r,vis)=>{v.copy(c).sub(cam);const d=v.length();if(d<=r*1.02)return;const o=L[nL]||(L[nL]={c:new V3()});nL++;o.id=id;o.c.copy(c);o.r=r;o.vis=vis;o.d=d;o.a=Math.asin(r/d);o.q=Math.acos(cl(v.dot(fwd)/d,-1,1));};
PLK.find=()=>{const e=camera.matrixWorld.elements;cam.set(e[12],e[13],e[14]);fwd.set(-e[8],-e[9],-e[10]).normalize();nL=0;
  for(const m of minis.values()){const g=m.g;if(!(m.imp&&m.imp.visible)&&g.parent!==scene)continue;const r=g.userData.R;put(m.id,g.position,r,m.sph?Math.max(r,m.sph.radius-4.5):r);}
  if(moon.visible&&!scope)put('moon',moon.position,moon.scale.x,moon.scale.x);
  const mg=MARG*Math.min(1,camera.fov/50);let b=null;
  /* the nearest one the middle lies in; else the one whose edge is closest, unless a nearer one hides it */
  for(let i=0;i<nL;i++){const o=L[i];if(o.q<=o.a&&(!b||o.d<b.d))b=o;}
  if(!b){let bq=mg;for(let i=0;i<nL;i++){const o=L[i],q=o.q-o.a;if(q>bq)continue;let hid=false;for(let j=0;j<nL&&!hid;j++){const p=L[j];hid=p!==o&&p.d<o.d&&p.c.clone().sub(cam).angleTo(v.copy(o.c).sub(cam))<p.a;}if(!hid){b=o;bq=q;}}}
  return b;};
/* ================= where it never is ================= */
PLK.off=()=>!fp&&!flight||!!intro||CIN.on||LND.on||LOTCAM.on||!!dlg||mapBig||ENG.cine||VIT.down||SCN.el&&!SCN.el.hidden||!!fp&&(!!fp.hs||!!fp.dive||!!HS.on)||ATL.on&&ATL.under||OFF.test(document.body.className)||mousePanel();
const OFF=/(^| )(title|intro|quit|under|invopen|craftonly|alscene|armin|grabbed|pscock|wetout|bzstill)( |$)/;
/* in the rocket's cabin: only through the round window of the deck you're on */
const wa=new V3(),wb=new V3(),wc=new V3(),wm=new THREE.Matrix4();
const cabin=()=>{if(!fp||!fp.inRocket||!RI.on||!rkInside||rkInside.out)return true;wm.copy(RI.root.matrixWorld).invert();wa.copy(cam).applyMatrix4(wm);wb.copy(fwd).transformDirection(wm);const k=(RI_WIN.z-wa.z)/wb.z;const y=wa.y+wb.y*k-(RI.deck?RI_UPY+1.9:RI_WIN.y);return k>0&&y<.33/* above that is the hull */&&Math.hypot(wa.x+wb.x*k,y)<.57;};
/* ================= is anything in between ================= */
const N=5;let P=null;
const make=()=>{const rt=new THREE.WebGLRenderTarget(N,1,{depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),gl=renderer.getContext(),pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,N*4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{tD:{value:null},uP:{value:Array.from({length:N},()=>new THREE.Vector2())},uZ:{value:1},uN:{value:.1},uF:{value:7000}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`#include <packing>
uniform sampler2D tD;uniform vec2 uP[${N}];uniform float uZ,uN,uF;void main(){int n=int(gl_FragCoord.x);vec2 p=uP[0];${[1,2,3,4].map(i=>`if(n==${i})p=uP[${i}];`).join('')}float d=texture2D(tD,p).x,z=d>=1.?1e9:-perspectiveDepthToViewZ(d,uN,uF),q=min(z/600.,.999)*255.;gl_FragColor=vec4(z>uZ?1.:0.,floor(q)/255.,fract(q),1.);}`});
  return{rt,pbo,q:new FullScreenQuadLite(m),U:m.uniforms,buf:new Uint8Array(N*4),fence:null,w:null,gl};};
/* called from inside the picture's own passes: later its depth is written over */
PLK.probe=(r,tex)=>{const w=PLK.want;PLK.want=null;if(!w||!tex)return;if(P&&P.gl.isContextLost()){P=null;return;}if(!P)P=make();if(P.fence)return;
  const U=P.U,gl=P.gl,prev=r.getRenderTarget(),ac=r.autoClear;U.tD.value=tex;U.uN.value=camera.near;U.uF.value=camera.far;U.uZ.value=w.z;const sx=w.s/innerWidth,sy=w.s/innerHeight;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b],i)=>U.uP.value[i].set(w.x+a*sx,w.y+b*sy));
  r.autoClear=false;r.setRenderTarget(P.rt);if(!smoTry(()=>P.q.render(r))){/* its shader is on its way (13pc) */r.setRenderTarget(prev);r.autoClear=ac;return;}try{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,P.pbo);gl.readPixels(0,0,N,1,gl.RGBA,gl.UNSIGNED_BYTE,0);P.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);P.w=w;gl.flush();}finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);r.setRenderTarget(prev);r.autoClear=ac;}};
{const f0=farBlur.render;farBlur.render=function(r,wb,rb){if(PLK.want)try{PLK.probe(r,rb.depthTexture);}catch(e){if(!PLK.err){PLK.err=1;console.error('planet look',e);}}return f0.apply(this,arguments);};}
/* is that spot in a cloud */
const inCloud=p=>{if(p.length()<R+groundH(wc.copy(p).normalize())+2)return false;/* a mountain beside one */for(const I of CLOUD_IM){const b=I.body;if(!b.geometry.boundingSphere)b.geometry.computeBoundingSphere();const s=b.geometry.boundingSphere.radius*1.05;for(let i=0;i<b.count;i++){b.getMatrixAt(i,wm);wb.setFromMatrixPosition(wm);if(wb.distanceTo(p)<s*wm.getMaxScaleOnAxis()+.5)return true;}}return false;};
/* 1 nothing in between, -1 something, 2 only a cloud drifting by, 0 no answer yet */
const answer=()=>{if(!P||!P.fence)return 0;const gl=P.gl;if(gl.isContextLost()){P=null;return 0;}if(gl.clientWaitSync(P.fence,0,0)===gl.TIMEOUT_EXPIRED)return 0;gl.deleteSync(P.fence);P.fence=null;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,P.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,P.buf);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  const w=P.w;if(w.id!==PLK.id)return 0;let s=0,c=0;for(let i=0;i<N;i++){const b=i*4;if(P.buf[b]>127)s++;else if(clouds.visible&&inCloud(wa.copy(w.e).addScaledVector(w.d,(P.buf[b+1]+P.buf[b+2]/255)/255*600)))c++;}return s>=3?1:s+c>=3?2:-1;};
/* the disc on the page: its middle, its left and right edge */
const disc=o=>{const H=innerHeight,W=innerWidth,k=H/2/Math.tan(camera.fov*Math.PI/360);v.copy(o.c).applyMatrix4(camera.matrixWorldInverse);if(v.z>-.01)return null;const z=-v.z,ax=Math.atan2(v.x,z),a=Math.asin(Math.min(1,o.vis/o.d)),hi=ax+a,lo=ax-a;if(hi>1.45||lo<-1.45)return null;
  const D={x:W/2+v.x/z*k,y:H/2-v.y/z*k,l:W/2+Math.tan(lo)*k,r:W/2+Math.tan(hi)*k,h:Math.tan(a)*k,g:Math.tan(o.a)*k};
  /* in the telescope: no more of it than its round picture shows */if(scope){const q=Math.min(W,H)*.40;D.l=Math.max(D.l,W/2-q);D.r=Math.min(D.r,W/2+q);D.h=Math.min(D.h,q);D.y=cl(D.y,H/2-q,H/2+q);}return D;};
const ask=o=>{const D=disc(o);if(!D)return;const W=innerWidth,H=innerHeight;let x=W/2-D.x,y=H/2-D.y;const l=Math.hypot(x,y),m=D.g*.8;if(l>m){x*=m/l;y*=m/l;}const e=cam.clone(),d=new V3((D.x+x)/W*2-1,1-(D.y+y)/H*2,.5).unproject(camera).sub(e).normalize();d.multiplyScalar(1/Math.max(.1,d.dot(fwd)));PLK.want={id:o.id,e,d,x:(D.x+x)/W,y:1-(D.y+y)/H,s:Math.max(1.5,Math.min(9,D.g*.3)),z:Math.max(1,(o.d-o.vis)*.85)};};
/* ================= the text on the page ================= */
const S={side:1,oy:0,ox:0,ty:0,tx:0,w:0,h:0,X:0,Y:0,px:null,py:0,sp:0,lay:0,bars:[],bt:0,fit:false,dist:0};
const el=()=>{let e=PLK.el;if(!e){e=PLK.el=document.createElement('div');e.id='plk';e.innerHTML='<div><b></b><span></span><span></span><em></em></div>';document.body.appendChild(e);}return e;};
const size=()=>{const e=PLK.el.firstChild;S.w=e.offsetWidth;S.h=e.offsetHeight;S.vw=innerWidth;S.vh=innerHeight;};
const write=(o,I)=>{const e=el(),q=e.firstChild.children;q[0].textContent=I.n;q[1].textContent=ln(I.size)+' m across';S.dist=far(o.c,o.r);q[2].textContent=ln(S.dist)+' m away';q[3].textContent=I.sk;q[3].hidden=!I.sk;e.style.setProperty('--sk',I.c||'#fff');size();};
const bars=()=>{S.bt=performance.now();S.bars=[];for(const b of document.querySelectorAll(BARS)){const r=b.getBoundingClientRect();if(r.width<2||r.height<2||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)continue;if(b.checkVisibility&&!b.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;S.bars.push([r.left-10,r.top-8,r.right+10,r.bottom+8]);}};
/* the best place beside it: how far above or below its middle, and what pushes it off its edge (the middle of the view beside a tiny one) */
const place=(D,o,first)=>{const W=innerWidth,H=innerHeight,w=S.w,h=S.h,cx=W/2,cy=H/2,hit=(x,y)=>x<14||x+w>W-14||y<12||y+h>H-12||S.bars.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1]);let best=null;
  const run=D.h*.7+h*.5;for(const s of[1,-1])for(let k=0;k<=24;k++)for(const u of k?[-1,1]:[1]){const dy=u*k*run/24,y=D.y+dy-h/2;let x=s>0?D.r+GAP:D.l-GAP-w,push=0;
      if(y<cy+20&&y+h>cy-20){if(s>0&&x<cx+22&&x+w>cx-22&&D.x<=cx+1){push=cx+22-x;}else if(s<0&&x+w>cx-22&&x<cx+22&&D.x>=cx-1){push=cx-22-w-x;}else if(x<cx+20&&x+w>cx-20)continue;}
      if(hit(x+push,y))continue;let c=Math.abs(dy)+Math.abs(push)*.5+(s<0?36:0)+(!first&&s!==S.side?70:0);
      for(let i=0;i<nL;i++){const p=L[i];if(p.id===o.id||p.q>1)continue;const E=disc(p);if(E&&x+push<E.r&&x+push+w>E.l&&y<E.y+E.h&&y+h>E.y-E.h)c+=45;}
      if(!best||c<best.c)best={c,s,dy,push};}
  return best;};
const move=(o,dt,first)=>{const D=disc(o);if(!D)return false;const now=performance.now();if(innerWidth!==S.vw||innerHeight!==S.vh){size();S.bt=0;}if(now-S.bt>450)bars();
  if(first||(S.lay-=dt)<=0){S.lay=.1;const b=place(D,o,first);if(!b){S.fit=false;return false;}const turn=!first&&(b.s!==S.side||!S.fit);S.fit=true;S.ty=b.dy;S.tx=b.push;if(first||turn){S.oy=b.dy;S.ox=b.push;S.px=null;}if(turn)PLK.el.firstChild.getAnimations({subtree:true}).forEach(a=>{a.currentTime=0;a.play();});if(first||b.s!==S.side){S.side=b.s;PLK.el.classList.toggle('l',b.s<0);}}
  const e=1-Math.exp(-dt*9);S.oy+=(S.ty-S.oy)*e;S.ox+=(S.tx-S.ox)*e;const x=(S.side>0?D.r+GAP:D.l-GAP-S.w)+S.ox,y=D.y+S.oy-S.h/2,pr=devicePixelRatio||1;
  /* moving: exactly beside it. At rest: on whole pixels, so the letters are sharp and don't tremble */
  if(S.px===null){S.px=x;S.py=y;S.sp=0;S.X=1e9;}const s=Math.hypot(x-S.px,y-S.py)/Math.max(dt,.001);S.sp+=(s-S.sp)*Math.min(1,dt*8);S.px=x;S.py=y;let X=x,Y=y;if(S.sp<5){X=Math.abs(x-S.X)*pr<.8?S.X:x;Y=Math.abs(y-S.Y)*pr<.8?S.Y:y;X=Math.round(X*pr)/pr;Y=Math.round(Y*pr)/pr;}
  if(X!==S.X||Y!==S.Y){S.X=X;S.Y=Y;PLK.el.style.transform=`translate3d(${X}px,${Y}px,0)`;}
  const d=far(o.c,o.r);if(Math.abs(d-S.dist)>Math.max(1,S.dist*.01)){S.dist=d;const q=PLK.el.firstChild.children[2],t=ln(d)+' m away',n=q.textContent.length;q.textContent=t;if(t.length!==n)size();}return true;};
const show=o=>{write(o,PLK.info(o.id));bars();if(!move(o,.016,true))return false;const e=PLK.el;e.classList.remove('cut','on');void e.offsetWidth;e.classList.add('on');document.body.classList.add('plkOn');PLK.on=o.id;PLK.away=0;const now=performance.now();if(!(now-PLK.said[o.id]<60000)){PLK.said[o.id]=now;cue('sign',{g:.5});}return true;};
/* cut: at once (a menu opens) */
const hide=cut=>{if(cut&&PLK.el)PLK.el.classList.add('cut');if(!PLK.on)return;PLK.el.classList.remove('on');document.body.classList.remove('plkOn');PLK.out=cut?0:.6;PLK.last=PLK.on;PLK.on=null;};
const by=id=>{for(let i=0;i<nL;i++)if(L[i].id===id)return L[i];return null;};
/* ================= every frame ================= */
PLK.tick=dt=>{if(!fp&&!flight){if(PLK.on||PLK.id){hide(true);PLK.id=null;PLK.t=0;}return;}
  let o=PLK.find();if(!o&&!PLK.id&&!PLK.on&&!(PLK.out>0))return;
  if(PLK.off()){hide(true);PLK.id=null;PLK.t=0;PLK.out=0;return;}
  if(o&&!cabin())o=null;
  /* another one: from the start. The same one hidden for a moment: a slip */
  if(o&&PLK.id!==o.id){const back=!!PLK.on&&PLK.on===o.id;PLK.id=o.id;PLK.t=back?LOOK:0;PLK.off_=0;PLK.clear=0;PLK.ask=PLK.wait=0;}
  if(PLK.id){const a=answer();if(a){PLK.clear=a;}if(o&&(PLK.ask-=dt)<=0){PLK.ask=.2;ask(o);}
    const see=!!o&&PLK.clear>=0;/* a cloud drifting past only makes it wait */if(see){if(PLK.clear<2)PLK.t+=dt;PLK.off_=0;}else{PLK.off_+=dt;if(PLK.off_>SLIP)PLK.t=0;if(!o&&PLK.off_>SLIP)PLK.id=null;}
    if(see&&PLK.clear===1&&PLK.t>=LOOK&&PLK.on!==PLK.id&&o.a<NEAR&&(PLK.wait-=dt)<=0){if(PLK.on)hide();/* no room beside it: again in a second */if(!show(o))PLK.wait=1;}
    if(PLK.on)PLK.away=see&&PLK.on===o.id?0:PLK.away+dt;}else if(PLK.on)PLK.away+=dt;
  if(PLK.on){if(PLK.away>STAY)hide();else{const q=by(PLK.on);if(!q||q.a>=NEAR||!move(q,dt)){hide();PLK.wait=1;}}}
  else if(PLK.out>0){PLK.out-=dt;const q=by(PLK.last);if(q)move(q,dt);}};
}
