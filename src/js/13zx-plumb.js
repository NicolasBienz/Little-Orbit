/* ---------- water connectors: what joins bathtubs, toilets, sinks and showers to the pipes under the floor ----------
   Every thing in WATER_USE gets a connector beside it: a flange on the floor, a riser, an angle valve with a little wheel and a nut on the thing itself. It is there always; the pipes (12zt2) and what's drawn here
   between a pipe and the connector are only seen in build mode with pipes in hand or a pipe selected (the user's rule: plumbShow).
   plumbSpot(o, rec) finds the place once per look, from the model: beside it, near its back, where a short straight piece meets it → {x, z foot, y valve, e which side, d how far to the thing}.
   plumbIndex (from tapIndex): of the pipes that touch a thing only the nearest is drawn on to its connector; the rules of who gets water don't change.
   o.userData.plb = {g the connector, u what's under the floor, sig, ring}. Not part of the item's own make: its squares, outline and picture stay what they were. */
var PLB={q:[],C:new Map(),ring:null,rm:[null,null]};
{const RC=new THREE.Raycaster(),H=SUB/2;
globalThis.plumbSpot=function(o,rec){const k=rec.type+'|'+styKey(rec);let S=PLB.C.get(k);if(S)return S;const b=footBox({...rec,sz:1}),f=footRect({...rec,sz:1},[0,0],0),cx=(b.x0+b.x1)/2,hw=f.w*SUB/2;o.updateMatrixWorld(true);
  const W=o.matrixWorld,sc=new V3().setFromMatrixScale(W).x||1,see=h=>{for(let m=h.object;m&&m!==o;m=m.parent)if(!m.visible||m.userData.plb)return false;const q=h.object.material;return!(h.object.userData.ink||q&&(q.visible===false||q.side===THREE.BackSide));}/* glass only if there's nothing better */,glass=h=>h.object.material?.transparent?.25:0;let best=null;
  for(const e of[1,-1]){const edge=e>0?b.x1:-b.x0,x=e*Math.max(edge+.02,Math.min(edge+.055,e*cx+hw-.03));for(const[i,dz]of[.13,.20,.30,.42].entries()){const z=b.z0+dz;if(z>b.z1-.04)break;for(const[j,y]of(ITEM_BY[rec.type].wall?[1.42,1.50,1.36,1.58,1.28,1.68]:[.24,.32,.17,.42,.54,.66]).entries()){
    RC.set(new V3(x,y,z).applyMatrix4(W),new V3(-e,0,0).transformDirection(W));RC.near=0;RC.far=.6*sc;const h=RC.intersectObject(o,true).find(see);if(!h)continue;const d=h.distance/sc,c=d+i*.05+j*.045+(e<0?.03:0)+glass(h);if(!best||c<best.c)best={x,z,y,e,d,c};}}}
  S=best||{x:b.x1+.04,z:b.z0+.15,y:.30,e:1,d:.12,c:9};PLB.C.set(k,S);return S;};
/* the connector: K a SupKit, the thing is at -e x */
const conn=(K,S)=>{const C=0xb9c2c8,B=PIPE_B,{x,y,z,e,d}=S,r=.021;K.c(.058,.014,B,x,.007,z);K.c(.036,.024,B,x,.024,z);K.c(r,y-.02,C,x,y/2,z);K.c(.031,.030,B,x,y*.48,z,0,0,0,.031,6);
  /* the valve: a round body, its wheel looking to the front, a nut at each end */K.s(.036,B,x,y,z);K.c(.030,.022,B,x,y-.042,z,0,0,0,.030,6);K.c(.011,.060,C,x,y,z+.050,Math.PI/2);K.t(.032,.0085,0x3a86d8,x,y,z+.080,0,0,0,Math.PI*2,20);K.b(.060,.010,.009,0x3a86d8,x,y,z+.080);K.b(.010,.060,.009,0x3a86d8,x,y,z+.080);K.s(.012,0xf4efe2,x,y,z+.086);
  if(d>.03){K.c(r*.86,d,C,x-e*d/2,y,z,0,0,Math.PI/2);if(d>.10)K.c(.029,.022,B,x-e*.045,y,z,0,0,Math.PI/2,.029,6);}K.c(.040,.014,B,x-e*Math.max(0,d-.006),y,z,0,0,Math.PI/2);if(d>.05)K.c(.029,.022,B,x-e*(d-.022),y,z,0,0,Math.PI/2,.029,6);};
const dumb=g=>{g.traverse(m=>{m.raycast=()=>{};if(m.isMesh)m.userData.fine=1;m.userData.plb=1;});return g;};
const add=globalThis.plumbOn=(o,rec)=>{const S=plumbSpot(o,rec),g=new THREE.Group();supMesh(g,`plb${rec.type}|${styKey(rec)}`,K=>conn(K,S),{metal:true,ink:.006});dumb(g);o.add(g);o.userData.plb={g,S,u:null,sig:''};};
{const a0=addObj;addObj=function(kind,key,rec){a0(kind,key,rec);if(kind!=='items'||!WATER_USE[rec.type]||rec.bp)return;try{const o=objs.items.get(key);if(o)PLB.q.push([o,rec]);}catch(e){console.warn(e);}};
  /* arriving: finding the place wants the thing's finished shape, so it waits until that's made (12w8b2), one a frame */
  const l0=landTick;landTick=function(dt){l0(dt);const q=PLB.q;if(!q.length||flight)return;for(let n=q.length;n--;){const[o,rec]=q.shift();if(!o.parent)continue;if(!styReady({...rec,sz:1},1)&&(o.userData.plbW=(o.userData.plbW||0)+1)<600){q.push([o,rec]);continue;}try{add(o,rec);}catch(e){console.warn(e);}WTR.t=0;return;}};}
/* a place of the thing in lot tiles, and back */
const toLot=(rec,x,z)=>{const c=itemC(rec),t=(rec.rot||0)*Math.PI/2,cs=Math.cos(t),sn=Math.sin(t);return[c[0]+(x*cs+z*sn)/T,c[1]+(z*cs-x*sn)/T];},toOwn=(rec,u,v)=>{const c=itemC(rec),t=(rec.rot||0)*Math.PI/2,cs=Math.cos(t),sn=Math.sin(t),a=(u-c[0])*T,b=(v-c[1])*T;return[a*cs-b*sn,a*sn+b*cs];};
const uses=t=>WATER_USE[t]||pipeJoin(t);
/* a storage has its connector only while a pipe comes to it, or pipes are in hand */
const late=(k,o,rec,on)=>{const U=o.userData.plb;if(U){U.g.visible=on;return U;}if(on&&!o.userData.plbQ&&!rec.bp){o.userData.plbQ=1;PLB.q.push([o,rec]);}return null;};
globalThis.plumbIndex=function(P,dev){const L=new Map();
  for(const p of P.values()){const hit=(k,i)=>{const d=dev.get(k);if(d&&uses(state.items[d]?.type))(L.get(d)||L.set(d,[]).get(d)).push([p,i]);};hit(sqKey(p.lot,p.l,p.x,p.y),-1);PIPE_D.forEach(([a,b],i)=>{const k=sqKey(p.lot,p.l,p.x+a,p.y+b);if(!P.has(k))hit(k,i);});if(p.up===2&&p.over)(L.get(p.over)||L.set(p.over,[]).get(p.over)).push([p,-2]);}
  PLB.L=new Map();for(const[k,Q]of L){const rec=state.items[k],o=objs.items.get(k),U=o&&(WATER_USE[rec.type]?o.userData.plb:late(k,o,rec,true));if(!U)continue;const[u,v]=toLot(rec,U.S.x,U.S.z),far=q=>Math.abs((q[0].x+.5)/3-u)+Math.abs((q[0].y+.5)/3-v);let b=Q[0];for(const q of Q)if(far(q)<far(b)-1e-6)b=q;
    for(const[p,i]of Q)if(i>=0&&(p!==b[0]||i!==b[1]))p.m&=~(0x11<<i);PLB.L.set(k,{p:b[0],i:b[1],u,v});}
  for(const k of PLB.J||[])if(!L.has(k)){const o=objs.items.get(k);if(o&&o.userData.plb)late(k,o,state.items[k],WTR.show);}PLB.J=[...L.keys()].filter(k=>!WATER_USE[state.items[k]?.type]);
  if(WTR.show)plumbDraw();};
/* from the pipe to the connector, under the thing */
const ringM=on=>PLB.rm[on]||(PLB.rm[on]=new THREE.MeshBasicMaterial({color:on?0x37c8ff:0xffa23a,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
const link=(U,rec,q)=>{const g=new THREE.Group(),S=U.S,w=WTR.wet.has(q?.k)?1:0,ring=new THREE.Mesh(PLB.ring||(PLB.ring=new THREE.TorusGeometry(.105,.016,8,30).rotateX(Math.PI/2)),ringM(w));ring.position.set(S.x,.03,S.z);ring.renderOrder=9;g.add(ring);
  if(q.p){const x0=(q.p.x+.5)/3,y0=(q.p.y+.5)/3,P=[[x0,y0]],D=q.i>=0?PIPE_D[q.i]:null;/* first the way the pipe points, then across */if(D){const s=1/6;P[0]=[x0+D[0]*s,y0+D[1]*s];P.push(D[0]?[(q.u-P[0][0])*D[0]>0?q.u:P[0][0]+D[0]*.03,y0]:[x0,(q.v-P[0][1])*D[1]>0?q.v:P[0][1]+D[1]*.03]);if(D[0])P.push([P[1][0],q.v]);else P.push([q.u,P[1][1]]);}else P.push([q.u,y0]);P.push([q.u,q.v]);
    const cc=pipeCols(state.items[q.p.key]?.lk),A=P.map(p=>toOwn(rec,...p)),K=new SupKit();let n=0;for(let i=1;i<A.length;i++){const[a,b]=[A[i-1],A[i]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.004)continue;K.add(new THREE.CylinderGeometry(PIPE_R*.98,PIPE_R*.98,l,14).rotateX(Math.PI/2).rotateY(Math.atan2(dx,dz)),cc[0],(a[0]+b[0])/2,PIPE_Y,(a[1]+b[1])/2);K.s(PIPE_R+.012,cc[1],b[0],PIPE_Y,b[1]);n++;}
    if(!n)K.s(PIPE_R+.012,cc[1],S.x,PIPE_Y,S.z);const m=new THREE.Mesh(K.geo(),machMetal());m.userData.own=1;g.add(m);}
  return dumb(g);};
const drop=U=>{if(!U.u)return;U.u.removeFromParent();U.u.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});U.u=null;U.sig='';};
globalThis.plumbDraw=function(){for(const k in state.items){const rec=state.items[k];if(!uses(rec.type))continue;const ob=objs.items.get(k);if(ob&&!WATER_USE[rec.type]&&!rec.bp)late(k,ob,rec,true);const U=ob?.userData.plb;if(!U)continue;const q=PLB.L&&PLB.L.get(k)||{};q.k=k;const sig=[q.p?q.p.key:'',q.i,WTR.wet.has(k),q.p?JSON.stringify(state.items[q.p.key]?.lk||0):''].join();if(U.sig===sig&&U.u)continue;drop(U);U.sig=sig;U.u=link(U,rec,q);objs.items.get(k).add(U.u);}};
/* build mode, and pipes in hand, being laid or moved, or a pipe selected */
globalThis.plumbShow=()=>!fp&&!intro&&!flight&&(drag?.type==='pipe'||tool==='item'&&!!ITEM_BY[moving?moving.rec.type:itemType]?.pipe||popSel?.kind==='items'&&!!ITEM_BY[state.items[popSel.key]?.type]?.pipe);
let n0=-1;globalThis.plumbTick=function(){const on=plumbShow();if(on===WTR.show&&n0===ITMV)return;const turn=on!==WTR.show;WTR.show=on;n0=ITMV;if(on)tapIndex();for(const k in state.items){const t=state.items[k].type,o=objs.items.get(k);if(!o)continue;if(t==='fwpipe'||t==='fwline')o.traverse(m=>{if(m.userData.pipeShow)m.userData.pipeShow(on);});else if(t==='fgauge')o.traverse(m=>{if(m.userData.under)m.visible=on;});else if(!on&&turn&&o.userData.plb){drop(o.userData.plb);if(!WATER_USE[t]&&!(PLB.J||[]).includes(k))o.userData.plb.g.visible=false;}}};}
'plumb';
