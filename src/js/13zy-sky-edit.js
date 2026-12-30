/* ---------- editing a sky bridge by parts (the user's wish): some parts higher or lower, some turned another way ----------
   Build mode: click a sky bridge (06, `skyClick`). Balls on its deck are its bends; a small + between two of them makes a new one when you pull it. Pull a ball sideways = the bridge goes round there, its up arrow = higher or lower, its yellow knob = the way the deck turns there.
   The panel (#skyPan) has the same three as numbers for the chosen bend, and takes it out or straightens the whole bridge.
   Saved: state.bridges[id].m = [[t, y, x, a],...] sorted by t (0..1 along the plain curve): y metres up, x metres to the side, a degrees. pd: the length paid for so far. skyPath (10) reads m through skyBend(m,len)(t) → [y,x]. `skyWhy(P)` = why nobody could walk on it.
   Test: tools/build/skyedit.js */
var SKE={id:null,sel:-1,g:new THREE.Group()};
/* smooth through every bend: flat and straight at the doors, a turned part keeps its angle */
function skyBend(m,len){const K=[[0,0,0,0],...m,[1,0,0,0]],n=K.length,S=K.map((k,i)=>{if(!i||i===n-1)return[0,0];const a=K[i-1],b=K[i+1],h0=k[0]-a[0],h1=b[0]-k[0],f=j=>{const d0=(k[j]-a[j])/h0,d1=(b[j]-k[j])/h1;return d0*d1<=0?0:2*d0*d1/(d0+d1);};return[f(1),f(2)+Math.tan((k[3]||0)*Math.PI/180)*len];});
  return t=>{let i=0;while(i<n-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0]||1e-6,u=(t-a[0])/h,u2=u*u,u3=u2*u,q=j=>(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*S[i][j-1]+(3*u2-2*u3)*b[j]+(u3-u2)*h*S[i+1][j-1];return[q(1),q(2)];};}
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),G=SKE.g;scene.add(G);const r2=v=>Math.round(v*100)/100,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const mat=c=>{const m=arrowMat.clone();m.color.set(c).multiplyScalar(1.3);return m;},MB=mat(0x19f0ff),MS=mat(0xffffff),MA=mat(0xffd23f),MP=mat(0x9af7ff);MP.opacity=.6;
const BALL=new THREE.SphereGeometry(1,20,14),CON=new THREE.ConeGeometry(1,1,18),HITM=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,depthTest:false});
const rec=()=>SKE.id&&state&&state.bridges&&state.bridges[SKE.id],path=()=>skyPaths.get(SKE.id),paid=(b,P)=>Math.max(b.pd||0,Math.ceil(P.len));
/* can he walk on it? */
window.skyWhy=function(P,P0){let up=0,bend=0,w=0;const lim=P0?1.05*P0.up:0;for(let q=1;q<=P.N;q++){const L=P.dirs[q].distanceTo(P.dirs[q-1])*R||1e-6;up=Math.max(up,Math.abs(P.hs[q]-P.hs[q-1])/L);if(q<P.N){const a=P.dirs[q].clone().sub(P.dirs[q-1]).normalize(),b=P.dirs[q+1].clone().sub(P.dirs[q]).normalize();bend=Math.max(bend,a.angleTo(b)/L);}}
  P.up=up;P.bend=bend;return up>Math.max(1.15,lim)?'Too steep to walk on':bend>Math.max(1.35,P0?1.05*P0.bend:0)?'Too tight a turn':'';};
const at=t=>{const P=path(),q=cl(t*P.N,0,P.N-1e-6),i=Math.floor(q),f=q-i;return{p:P.pts[i].clone().lerp(P.pts[i+1],f),U:P.ups[i].clone(),S:P.side[i].clone(),T:P.pts[i+1].clone().sub(P.pts[i]).normalize()};};
/* where a new bend can go: the middle of every stretch that's long enough */
const gaps=()=>{const b=rec(),P=path(),k=[0,...(b.m||[]).map(q=>q[0]),1],o=[];for(let i=1;i<k.length;i++)if((k[i]-k[i-1])*P.len>2.4)o.push((k[i]+k[i-1])/2);return o;};
/* ---- what you see ---- */
const show=()=>{G.traverse(o=>{if(o.isLine)o.geometry.dispose();});G.clear();const b=rec(),P=b&&path();if(!P)return close();if(fp)return;
  const add=(ud,p,U,S,T,on)=>{const g=new THREE.Group();g.position.copy(p);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(S,U,V().crossVectors(S,U)));const m=(geo,M,sx,sy,sz,x,y,z,h,tag)=>{const o=new THREE.Mesh(geo,M);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.renderOrder=4;o.userData.sk={...ud,h:tag};g.add(o);if(h){const q=new THREE.Mesh(BALL,HITM);q.scale.setScalar(h);q.position.copy(o.position);q.userData.sk=o.userData.sk;g.add(q);}return o;};
    if(ud.k==='+'){m(BALL,MP,.13,.13,.13,0,.25,0,.3,'x');G.add(g);return;}
    m(BALL,on?MS:MB,.21,.21,.21,0,.25,0,.34,'x');for(const s of[-1,1]){const c=m(CON,on?MS:MB,.1,.2,.1,s*.42,.25,0,.17,'x');c.rotation.z=-s*Math.PI/2;}
    if(on){for(const s of[-1,1]){const c=m(CON,MA,.12,.24,.12,0,.25+s*.62+(s<0?.12:0),0,.24,'y');if(s<0)c.rotation.z=Math.PI;}
      /* the knob: in front of the ball, the way the deck runs */const z=-1.15,l=m(BOXG,MA,.045,.045,.8,0,.25,z*.55,0,'a');l.renderOrder=3;m(BALL,MA,.15,.15,.15,0,.25,z,.3,'a');}
    G.add(g);};
  (b.m||[]).forEach((k,i)=>{const o=at(k[0]);add({k:'b',i},o.p,o.U,o.S,o.T,i===SKE.sel);});for(const t of gaps()){const o=at(t);add({k:'+',t},o.p,o.U,o.S,o.T);}G.updateMatrixWorld(true);};
/* ---- the panel ---- */
const el=()=>{let e=$('skyPan');if(e)return e;e=document.createElement('div');e.id='skyPan';e.className='panel';e.hidden=true;e.setAttribute('role','dialog');e.setAttribute('aria-label','Sky bridge');document.body.appendChild(e);e.addEventListener('pointerdown',q=>q.stopPropagation());
  e.addEventListener('click',q=>{const b=q.target.closest('button');if(!b)return;const d=b.dataset;if(d.x!=null)return close();if(d.st)return step(+d.j,+d.st);if(d.del!=null)return edit(m=>{m.splice(SKE.sel,1);SKE.sel=Math.min(SKE.sel,m.length-1);});if(d.flat!=null)return edit(m=>{m.length=0;SKE.sel=-1;});if(d.nx)return pick((SKE.sel+ +d.nx+rec().m.length)%rec().m.length);if(d.sell!=null)return sell();});return e;};
const pan=()=>{const b=rec(),P=b&&path();if(!P)return close();const e=el(),m=b.m||[],k=m[SKE.sel],row=(n,j,v,s,u)=>`<div class="skR"><span>${n}</span><button data-j="${j}" data-st="${-s}" aria-label="${n}: less">−</button><b>${v>0?'+':''}${r2(v)}${u}</b><button data-j="${j}" data-st="${s}" aria-label="${n}: more">+</button></div>`;
  e.innerHTML=`<div class="skT"><b>Sky bridge</b><span>${P.len.toFixed(1)} m</span><button data-x aria-label="Close">×</button></div>`+(k?`<div class="skN">${m.length>1?'<button data-nx="-1" aria-label="Part before">‹</button>':''}<b>Part ${SKE.sel+1} of ${m.length}</b>${m.length>1?'<button data-nx="1" aria-label="Next part">›</button>':''}</div>${row('Height',1,k[1],.25,' m')}${row('Sideways',2,k[2],.25,' m')}${row('Angle',3,k[3]||0,5,'°')}`:`<p>Pull a ball on the bridge</p>`)+`<div class="skB">${k?'<button data-del>Straighten this part</button>':''}${m.length?'<button data-flat>Straighten all</button>':''}${CREATIVE?'':`<button data-sell>Sell ₵${fmt(Math.floor(paid(b,P)*SKY_PRICE/2))}</button>`}</div>`;e.hidden=false;};
const pick=i=>{SKE.sel=i;show();pan();};
const close=SKE.close=()=>{SKE.id=null;SKE.sel=-1;G.clear();const e=$('skyPan');if(e)e.hidden=true;};
const open=SKE.open=id=>{if(!skyPaths.has(id))return;closePop();deselectWall();deselectLot();SKE.id=id;SKE.sel=(rec().m||[]).length?0:-1;show();pan();};
/* ---- changing it: every change is tried on the real bridge first ---- */
const sorted=m=>m.map(k=>k.map(v=>Math.round(v*1e4)/1e4)).sort((a,b)=>a[0]-b[0]);
const tryM=(b,m)=>{const P0=skyPath(b.a,b.b);if(!P0)return'No room there';skyWhy(P0);const P=skyPath(b.a,b.b,m.length?sorted(m):null);if(!P)return'No room there';const w=m.length?skyWhy(P,P0):'';if(w)return w;const c=(Math.ceil(P.len)-paid(b,path()))*SKY_PRICE;return c>0&&!crFree()&&state.credits<c?`Not enough credits · ₵${fmt(c)}`:'';};
const put=(b,m)=>{const n={...b};if(m.length)n.m=sorted(m);else delete n.m;state.bridges[SKE.id]=n;rebuildSky();};
/* what the longer bridge costs: only the metres it never had */
const pay=b0=>{const b=rec(),was=Math.max(b0.pd||0,Math.ceil((skyPath(b0.a,b0.b,b0.m)||{len:0}).len)),n=Math.ceil(path().len);if(n>was||b.pd||n<was)b.pd=Math.max(n,was);const c=Math.max(0,n-was)*SKY_PRICE;if(c&&!crFree())state.credits-=c;return c;};
const done=c=>{commit();show();pan();if(c)toast(`${Math.round(c/SKY_PRICE)} m longer · ₵${fmt(c)}`,true);};
const edit=f=>{const b=rec();if(!b)return;const m=(b.m||[]).map(k=>[...k]);f(m);const w=tryM(b,m);if(w){toast(w);SKE.sel=Math.min(SKE.sel,(b.m||[]).length-1);return pan();}begin();changed();put(b,m);cue('step');done(pay(b));};
const LIM=[0,[-6,9],[-14,14],[-60,60]],step=(j,s)=>edit(m=>{const k=m[SKE.sel];if(k)k[j]=cl((k[j]||0)+s,...LIM[j]);});
const sell=()=>{const b=rec(),P=path();if(!P)return;begin();changed();const back=Math.floor(paid(b,P)*SKY_PRICE/2);delete state.bridges[SKE.id];state.credits+=back;close();rebuild();commit();toast(`Sky bridge removed · +₵${fmt(back)}`,true);};
/* ---- pulling ---- */
const hit=()=>{for(const h of ray.intersectObjects(G.children,true))if(h.object.userData.sk)return h.object.userData.sk;return null;};
SKE.down=e=>{if(!SKE.id||fp||tool!=='pick')return null;aim({x:e.clientX,y:e.clientY});const s=hit(),b=rec();if(!s||!b)return null;const m=(b.m||[]).map(k=>[...k]);let i=s.i;if(s.k==='+'){const o=skyBend(b.m||[],1)(s.t);const[y,x]=(b.m||[]).length?skyBend(b.m,(skyPath(b.a,b.b)||{len:1}).len)(s.t):o;m.push([s.t,y,x,0]);m.sort((a,c)=>a[0]-c[0]);i=m.findIndex(k=>k[0]===s.t);}
  const o=at(m[i][0]),n=s.h==='y'?camera.getWorldDirection(V()).addScaledVector(o.U,-camera.getWorldDirection(V()).dot(o.U)).normalize():o.U,pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,o.p.clone().addScaledVector(o.U,.25)),p0=ray.ray.intersectPlane(pl,V());if(!p0)return null;
  /* the base's own side: x goes along it */const P0=skyPath(b.a,b.b),q=Math.round(m[i][0]*P0.N);SKE.sel=i;return{type:'skyedit',h:s.h,i,m0:m,m,b0:b,pl,p0,o,S:P0.side[Math.min(P0.N,q)].clone(),snap:snapState(),t:0,add:s.k==='+',sx:e.clientX,sy:e.clientY};};
SKE.move=d=>{if(!d.moved&&Math.hypot(pointer.x-d.sx,pointer.y-d.sy)<4)return;const now=performance.now();if(d.moved&&now-d.t<45)return;const p=ray.ray.intersectPlane(d.pl,V());if(!p)return;d.t=now;const m=d.m0.map(k=>[...k]),k=m[d.i],v=p.clone().sub(d.p0);
  if(d.h==='y')k[1]=cl(Math.round((k[1]+v.dot(d.o.U))*20)/20,...LIM[1]);else if(d.h==='x')k[2]=cl(Math.round((k[2]+v.dot(d.S))*20)/20,...LIM[2]);
  else{const a=p.clone().sub(d.o.p),f=V().crossVectors(d.o.U,d.o.S),z0=d.p0.clone().sub(d.o.p),g=w=>Math.atan2(w.dot(d.o.S),w.dot(z0)),w=g(a)-g(z0);k[3]=cl(Math.round((k[3]||0)+w*180/Math.PI*(z0.dot(d.o.T)>0?1:-1)),...LIM[3]);}
  const w=tryM(d.b0,m);d.moved=true;if(w){setHint(w);return;}put(d.b0,m);d.m=m;d.ok=1;setHint(d.h==='y'?`Height ${k[1]>0?'+':''}${r2(k[1])} m`:d.h==='x'?`Sideways ${k[2]>0?'+':''}${r2(k[2])} m`:`Angle ${r2(k[3])}°`);show();};
SKE.up=d=>{setHint();if(!d.ok){state.bridges[SKE.id]=d.b0;rebuildSky();if(d.add)SKE.sel=-1;show();pan();return;}pending=d.snap;changed();done(pay(d.b0));};
/* a click on a bridge that nothing stands in front of */
SKE.click=()=>{const h=ray.intersectObject(skyG,true)[0];if(!h||h.distance>groundT()+2)return false;const w=ray.intersectObjects([groups.walls,groups.items].filter(Boolean),true).find(q=>q.object.visible);if(w&&w.distance<h.distance-.1)return false;const id=h.object.userData.key;if(!id||!state.bridges[id])return false;if(SKE.id===id){close();return true;}open(id);return true;};
/* ---- walking on a rail: as long as you go more or less along it, your feet stay on it ---- */
{const s0=fpStep1;fpStep1=function(sp,fw,st,dt){const p0=fp&&skyPaths.size&&!fp.jy?fp.p.clone():null;s0(sp,fw,st,dt);if(!p0||!fp)return;for(const P of skyPaths.values()){const a=skyNear(P,p0);if(!a||a.out>0||Math.abs(fp.y-a.h-SKY_RT)>.12)continue;const b=skyNear(P,fp.p),mv=fp.p.clone().sub(p0),L=mv.length()*R;if(!b||L<1e-4)return;const off=Math.abs(b.lat-a.lat)/L,e=SKY_RX-b.lat;if(off>.72||Math.abs(e)>.3)return;
  let bq=0,bd=1e9;for(let q=0;q<P.N;q++){const d=P.dirs[q].distanceToSquared(fp.p);if(d<bd){bd=d;bq=q;}}const S=P.side[bq],s=fp.p.clone().sub(P.dirs[bq]).dot(S)>0?1:-1;fp.p.addScaledVector(S,s*e*Math.min(1,.35+dt*10)/(R+fp.y)).normalize();fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return;}};}
/* it goes with everything else that closes: another tool, a menu, the world, undo */
{const c0=closePop;closePop=function(cam){if(SKE.id&&!cam&&!(drag&&drag.type==='skyedit')&&!SKE.keep)close();return c0(cam);};const s0=setTool;setTool=function(...a){if(SKE.id&&a[0]!=='pick')close();return s0(...a);};const r0=rebuildSky;rebuildSky=function(){r0();if(SKE.id&&!(drag&&drag.type==='skyedit')){if(fp||!path())close();}};for(const n of['undo','redo']){const f0=n==='undo'?undo:redo,f=function(...a){const r=f0(...a);if(SKE.id){rebuildSky();if(SKE.id){SKE.sel=Math.min(SKE.sel,(rec().m||[]).length-1);show();pan();}}return r;};if(n==='undo')undo=f;else redo=f;}}
addEventListener('keydown',e=>{if(SKE.id&&e.code==='Escape'&&!fp&&$('menuWrap').hidden){e.preventDefault();e.stopImmediatePropagation();close();}},true);
}
