/* ---------- handles you pull (the user's wish, 1 Jan 2027: walls, stairs and roofs moved, dragged, made taller, wider, bigger smoothly) ----------
   What is selected in build mode gets handles: GRIP.add({id, sel() → what they belong to or null, sig(s) → drawn anew when it changes, list(s) → handles}).
   A handle {id, p: V3 where it is, d: V3 the way it's pulled (metres along it), k 'a' arrow | 'A' arrow both ways | 'o' ball | 'r' turn, m 0 blue size | 1 yellow move | 2 green height, tip}.
   While pulled: src.pull(s, h, t, e) with t = metres from where it was taken → text for the label beside the mouse, or {t, no}; src.take(s, h) before, src.drop(s, h) after (one undo step: its own business), src.back(s, h) on Esc.
   They keep their size on the screen; the one under the mouse grows and says what it does. Mouse: 06 (drag.type 'grip'). Nothing is drawn while nothing is selected. */
var GRIP={src:[],on:null,L:[],s:null,S:null,g:null,hot:null,add:o=>{GRIP.src.push(o);return o;}};
{const MT=[[0x19f0ff,1.35],[0xffd23f,1.25],[0x7dff6a,1.15]].map(([c,k])=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),depthTest:false,transparent:true,opacity:.96})),INK=new THREE.MeshBasicMaterial({color:0x14112b,depthTest:false,transparent:true,opacity:.92,side:THREE.BackSide}),HOT=new THREE.MeshBasicMaterial({color:new THREE.Color(0xffffff).multiplyScalar(1.5),depthTest:false,transparent:true}),_p=new V3(),_q=new V3(),_r=new V3(),UP=new V3(0,1,0);
const SH={};const shape=k=>{if(SH[k])return SH[k];const L=[],cone=(y,s)=>{const c=new THREE.ConeGeometry(.42,.62,20);if(s<0)c.rotateX(Math.PI);c.translate(0,y*s,0);return c.toNonIndexed();};
  if(k==='a'){L.push(new THREE.CylinderGeometry(.17,.17,.62,16).translate(0,-.28,0).toNonIndexed(),cone(.30,1));}
  else if(k==='A'){L.push(new THREE.CylinderGeometry(.15,.15,.60,16).toNonIndexed(),cone(.52,1),cone(.52,-1));}
  else if(k==='r'){L.push(new THREE.TorusGeometry(.46,.12,10,30,Math.PI*1.45).toNonIndexed());const c=new THREE.ConeGeometry(.30,.46,16).toNonIndexed();c.translate(.46,-.16,0);c.rotateZ(Math.PI*0);c.rotateX(0);c.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI).setPosition(0,0,0));c.translate(0,-.32,0);L.push(c);}
  else if(k==='m'){for(let q=0;q<4;q++){const c=new THREE.ConeGeometry(.34,.44,4).toNonIndexed();c.rotateY(Math.PI/4);c.scale(1,1,.5);c.translate(0,.86,0);c.rotateX(Math.PI/2);c.rotateY(q*Math.PI/2);L.push(c);}for(const q of[0,1])L.push(new THREE.BoxGeometry(q?.20:1.4,.20,q?1.4:.20).toNonIndexed());}
  else L.push(new THREE.SphereGeometry(.36,22,16).toNonIndexed());
  return SH[k]=mergeGeometries(L);};
/* its own label beside the mouse: the walls' one (walTag) is cleared with every new thing under the mouse */
let TG=null;const gTag=(t,no)=>{if(!t||!pointer){if(TG)TG.hidden=true;return;}if(!TG){TG=GRIP.tag=document.createElement('div');TG.id='gripTag';TG.className='walTag';TG.setAttribute('role','status');$('dock').parentNode.appendChild(TG);}TG.hidden=false;if(TG._t!==t){TG._t=t;TG.textContent=t;}TG.classList.toggle('no',!!no);TG.style.left=Math.min(innerWidth-190,pointer.x+22)+'px';TG.style.top=Math.max(54,pointer.y-46)+'px';};
/* the round buttons of a thing (objIcons) move down when a handle would lie under them */
GRIP.clear=el=>{if(!GRIP.L.length||!GRIP.g||!GRIP.g.visible)return;const b=el.getBoundingClientRect(),r=cvRect();let y=null;for(const h of GRIP.L){if(!near(h))continue;const X=r.left+(_p.x+1)/2*r.width,Y=r.top+(1-_p.y)/2*r.height;if(X>b.left-16&&X<b.right+16&&Y>b.top-16&&Y<b.bottom+16)y=Math.max(y??0,Y);}if(y!=null)el.style.top=(parseFloat(el.style.top)||0)+(y+22-b.top)+'px';};
const near=h=>_p.copy(h.p).project(camera).z<1;
GRIP.hide=()=>{GRIP.L=[];GRIP.s=GRIP.S=GRIP.hot=null;GRIP.sig='';if(GRIP.g)GRIP.g.visible=false;};
GRIP.draw=()=>{const g=GRIP.g||(GRIP.g=new THREE.Group(),scene.add(GRIP.g),GRIP.g);g.visible=GRIP.L.length>0;GRIP.L.forEach((h,i)=>{let o=g.children[i];if(!o){o=new THREE.Group();const a=new THREE.Mesh(SH.a||shape('a'),INK),b=new THREE.Mesh(SH.a,MT[0]);a.scale.setScalar(1.24);a.renderOrder=996;b.renderOrder=997;a.raycast=b.raycast=()=>{};a.frustumCulled=b.frustumCulled=false;o.add(a,b);g.add(o);}
   const[a,b]=o.children;a.geometry=b.geometry=shape(h.k);b.material=h===GRIP.hot?HOT:MT[h.m||0];a.position.y=h.k==='a'?-.02:0;o.visible=true;o.position.copy(h.p);if(h.q)o.quaternion.copy(h.q);else o.quaternion.setFromUnitVectors(UP,_q.copy(h.d).normalize());const d=Math.max(1,h.p.distanceTo(camera.position)),z=d*Math.tan(camera.fov*Math.PI/360)*.074*(h===GRIP.hot?1.28:1)*(h.k==='o'?.8:h.k==='A'?1.3:1);o.scale.setScalar(z);});for(let i=GRIP.L.length;i<g.children.length;i++)g.children[i].visible=false;};
/* every frame in build mode */
GRIP.tick=()=>{/* back on his feet in the middle of a pull: as it was */if(GRIP.on&&fp){GRIP.cancel();drag=null;}const D=GRIP.on;let S=null,s=null;if(D){S=D.S;s=D.s;}else if(!fp&&!intro&&tool==='pick'&&!drag&&!moving&&state)for(const q of GRIP.src){try{s=q.sel();}catch(e){s=null;}if(s){S=q;break;}}
  if(!S){if(GRIP.L.length){if(GRIP.hot)gTag();GRIP.hide();}if(GRIP.tag&&!GRIP.tag.hidden)gTag();return;}const sig=S.id+S.sig(s);if(sig!==GRIP.sig||S!==GRIP.S||s!==GRIP.s){GRIP.sig=sig;GRIP.S=S;GRIP.s=s;const id=GRIP.hot&&GRIP.hot.id;GRIP.L=S.list(s);GRIP.hot=D?GRIP.L.find(h=>h.id===D.h.id)||null:GRIP.L.find(h=>h.id===id)||null;}
  if(!D&&pointer){const h=GRIP.pick(pointer.x,pointer.y);if(h!==GRIP.hot){GRIP.hot=h;gTag(h?h.tip:'');canvas.style.cursor=h?'grab':'';}else if(h)gTag(h.tip);}
  GRIP.draw();};
/* the handle under the mouse: the nearest on the screen */
GRIP.pick=(x,y)=>{if(!GRIP.L.length||!GRIP.g||!GRIP.g.visible)return null;const r=cvRect();let b=null,bd=25;for(const h of GRIP.L){if(!near(h))continue;const d=Math.hypot(r.left+(_p.x+1)/2*r.width-x,r.top+(1-_p.y)/2*r.height-y);if(d<bd){bd=d;b=h;}}return b;};
/* how far along the line through p the mouse is: the point of it nearest to the mouse's ray; seen nearly end on, up and down with the mouse instead */
const along=(D,e)=>{const o=ray.ray.origin,v=ray.ray.direction,d=D.d,w=_r.copy(D.p).sub(o),b=d.dot(v),k=1-b*b;if(k<.045){return(D.y0-e.clientY)*D.mpp*(b>0?1:-1);}return(b*w.dot(v)-w.dot(d))/k;};
GRIP.down=e=>{if(e.button!==0||tool!=='pick'||!GRIP.L.length)return null;const h=GRIP.pick(e.clientX,e.clientY);if(!h)return null;aim({x:e.clientX,y:e.clientY});const S=GRIP.S,s=GRIP.s,D={type:'grip',S,s,h,p:h.p.clone(),d:h.d.clone().normalize(),y0:e.clientY,mpp:2*h.p.distanceTo(camera.position)*Math.tan(camera.fov*Math.PI/360)/canvas.clientHeight,t0:0,at:0,ms:0};D.t0=along(D,e);if(S.own){const d=S.own(s,h,e);if(d)return d;}if(S.take&&S.take(s,h)===false)return null;GRIP.on=D;GRIP.hot=h;try{sample('foley-wood-touch',{g:.12,rate:1.3});}catch(x){}return D;};
GRIP.move=(D,e)=>{D.e=e;const t=along(D,e)-D.t0;D.t=Math.max(-60,Math.min(60,t));D.dirty=1;GRIP.step(D);};
/* at most as often as the machine can draw it */
GRIP.step=(D,all)=>{if(!D.dirty)return;const a=performance.now();if(!all&&a-D.at<D.ms*1.4){clearTimeout(D.tm);D.tm=setTimeout(()=>{if(GRIP.on===D)GRIP.step(D);},D.ms*1.4+2);return;}D.dirty=0;let r='';try{r=D.S.pull(D.s,D.h,D.t,D.e);}catch(x){console.error('grip',x);}D.at=performance.now();D.ms=Math.min(120,D.at-a);if(r&&r.t!=null)gTag(r.t,r.no);else gTag(r||'');GRIP.sig='';};
GRIP.up=D=>{clearTimeout(D.tm);GRIP.step(D,true);GRIP.on=null;gTag();canvas.style.cursor='';try{D.S.drop(D.s,D.h);}catch(x){console.error('grip',x);}GRIP.sig='';hoverKey='~';};
GRIP.cancel=()=>{const D=GRIP.on;if(!D)return false;clearTimeout(D.tm);GRIP.on=null;gTag();canvas.style.cursor='';D.S.back(D.s,D.h);GRIP.sig='';return true;};
{const b0=bhnTick;bhnTick=function(){b0();GRIP.slide();GRIP.tick();};}
/* things just set to another place come gliding from where they were: (di, dj) tiles away */
{let G=null;const at=q=>{for(const[o,p]of G.L){if(!o.parent)continue;o.position.copy(p).addScaledVector(G.v,q);o.updateMatrix();o.updateMatrixWorld(true);}};
 GRIP.glide=(L,F,di,dj)=>{if(G)at(0);G={L:L.filter(Boolean).map(o=>[o,o.position.clone()]),v:F.ex.clone().multiplyScalar(di*T).addScaledVector(F.ez,dj*T),t:performance.now()};at(1);};
 GRIP.slide=()=>{if(!G)return;const q=(performance.now()-G.t)/140;if(q>=1){at(0);G=null;return;}at((1-q)*(1-q));};}
/* metres on a label */GRIP.m=v=>(Math.round(v*100)/100).toFixed(2).replace(/0$/,'')+' m';
/* a value drawn to the nearest of these lines when it is close, else to steps of st */
GRIP.snap=(v,L,near,st,free)=>{if(free)return Math.round(v*100)/100;let b=null,d=near;for(const x of L){const q=Math.abs(x-v);if(q<d){d=q;b=x;}}return b!=null?b:Math.round(v/st)*st;};
}
