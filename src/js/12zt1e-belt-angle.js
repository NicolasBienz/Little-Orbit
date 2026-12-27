/* ---------- belts that connect like in Satisfactory (the user's wish of 25 December) ----------
   Openings: with a belt in hand every way out (green) and way in (orange) that's free has an arrow; the one the belt snaps to grows (bwTick; facSpots in 12zt1c says where they are). Free ends of belts have one too.
   Laying: click and click, or press, pull and let go (btPull). The end in hand turns with the right button held, a degree at a time, Shift 15 (btTurnDown / Move / End, called by 06), or with the buttons and the dial in its panel;
   it then stays where it was until the mouse moves on (btHold). BT.th = the way the belt goes at the end in hand, in degrees along its own way of running, null = straight on.
   A faster (or slower) belt clicked on one that lies there changes it, Shift: the whole line (btUpAt, facRetype).
   A belt that stands there and is selected has handles (BHN): its points to pull, + to add one, an arrow at a free end to turn it; the right button on a point turns the belt there, a click on it with the right button takes it out. facRemake (12zt1c) makes the new one and asks for the difference.
   How such a belt runs is beltBend in 12zt1. Tests: tools/belts/t28-angle.js. */
/* ================= the arrows at the openings ================= */
var BWA={g:null,L:[],key:'',hot:null,said:''};const BWC={out:0x54f07c,in:0xffa02e,hot:0xffffff};
function bwMake(){if(BWA.g)return;const g=BWA.g=new THREE.Group(),pts=[[0,.36],[.30,.03],[.125,.03],[.125,-.30],[-.125,-.30],[-.125,.03],[-.30,.03]],shape=k=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>{const X=x*k,Y=.02+(y-.02)*(k>1?1.24:1);i?s.lineTo(X,Y):s.moveTo(X,Y);});s.closePath();return new THREE.ShapeGeometry(s).rotateX(Math.PI/2);};
  const mk=(geo,col,ro)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,depthTest:false,side:THREE.DoubleSide,toneMapped:false}),420);m.count=0;m.frustumCulled=false;m.raycast=()=>{};m.renderOrder=ro;m.userData.noShadow=1;g.add(m);return m;};
  BWA.ink=mk(shape(1.42),0x120c18,996);BWA.fill=mk(shape(1),0xffffff,997);BWA.fill.setColorAt(0,new THREE.Color(1,1,1));scene.add(g);}
/* what a side of a small machine is for when nothing is in hand yet: out at the front, in at the other sides */
const bwSide=(N,n)=>{const f=facDir(N.rec,0,1);return f[0]*n[0]+f[1]*n[1]>.5?'out':'in';};
function bwList(d){const L=[],on=BT.on&&!moving,want=on?(BT.rev?'out':'in'):'',add=(N,z,w)=>{if(z[4]?z[4].on:facUsed(N,z[0],z[1]))return;const F=LF.get(N.lot);if(!F)return;const n=z[2];L.push({F,lot:N.lot,x:z[0]*BSQ,y:z[1]*BSQ,h:N.b+FAC_Y,n,in:w==='in',io:!!z[4],N});};
  if(d.line&&!d.walk)for(const N of FAC.nodes.values()){if(!N.mach||N.l>lvl||on&&(N.k===BT.sm||N.lot!==BT.lot))continue;const I=sinks(N.kind),O=sources(N.kind),both=I&&O;
    if(N.io){for(const w of['in','out'])if(!want||want===w)for(const z of facSpots(N,w))add(N,z,w);continue;}
    if(N.kind==='comb'){if(want!=='out')for(const z of facSpots(N,'in'))add(N,z,'in');if(want!=='in')for(const z of facSpots(N,'out'))if(z[3]&&(want||bwSide(N,z[2])==='out'))add(N,z,'out');continue;}
    for(const z of facSpots(N,'out')){if(!z[3])continue;const w=want||(N.kind==='loader'?'out':both?bwSide(N,z[2]):I?'in':'out');if(w==='in'?I:O)add(N,z,w);}}
  for(const p of FAC.ports){if(p.on||p.N.l>lvl||on&&(p.lot!==BT.lot||(want==='in')===!!p.end))continue;const F=LF.get(p.lot);if(F)L.push({F,lot:p.lot,x:p.x,y:p.y,h:p.h,n:p.end?[p.dx,p.dy]:[-p.dx,-p.dy],in:!p.end,io:true,N:p.N,end:1});}
  for(const a of L){a.p=lp(a.F,a.x/T,a.y/T,a.h);a.up=lotUp(a.F,a.x/T,a.y/T,a.h);a.o=lp(a.F,(a.x+a.n[0]*.5)/T,(a.y+a.n[1]*.5)/T,a.h).sub(a.p);a.o.addScaledVector(a.up,-a.o.dot(a.up)).normalize();a.k=a.in?-1:1;}
  return L.slice(0,420);}
const _bw={m:new THREE.Matrix4(),x:new V3(),z:new V3(),p:new V3(),c:new THREE.Color()};
/* is this the opening the belt in hand has snapped to? */
const bwIs=(a,t)=>{if(!t||!t.dir||t.side||t.onto||t.drop)return false;const X=a.x/BSQ+a.n[0]*.5,Y=a.y/BSQ+a.n[1]*.5;return Math.abs(X-t.x)<.06&&Math.abs(Y-t.y)<.06;};
function bwTick(t,d){if(!BWA.g)bwMake();const k=[lvl,BT.on?BT.rev?2:1:0,BT.on?BT.sm:'',d.line&&!d.walk?1:0,!!moving,BT.on?BT.lot:''].join();if(BWA.of!==FAC.nodes||BWA.key!==k||BWA.ports!==FAC.ports){BWA.of=FAC.nodes;BWA.ports=FAC.ports;BWA.key=k;BWA.L=bwList(d);}
  BWA.g.visible=true;let hot=null,n=0;const{m,x,z,p,c}=_bw,cp=camera.position,T0=BT.T;for(const a of BWA.L){const D=cp.distanceTo(a.p);if(D>95)continue;const h=!moving&&d.line&&bwIs(a,T0);if(h)hot=a;const s=Math.max(.62,Math.min(2.1,D/17))*(a.end?.72:1)*(h?1.42+.10*Math.sin(t*9):1),off=(a.io&&!a.end?.40:.36)*Math.max(1,s*.9)+.05*Math.sin(t*4.2+(a.in?0:1.5));
    z.copy(a.o).multiplyScalar(a.k);x.crossVectors(a.up,z).normalize();p.copy(a.p).addScaledVector(a.o,off).addScaledVector(a.up,a.end?.17:.30);m.makeBasis(x.multiplyScalar(s),a.up,z.multiplyScalar(s));m.setPosition(p);BWA.ink.setMatrixAt(n,m);m.setPosition(p.addScaledVector(a.up,.012));BWA.fill.setMatrixAt(n,m);c.setHex(a.in?BWC.in:BWC.out);if(h)c.lerp(_bwW,.35+.25*Math.sin(t*9));else if(T0&&T0.dir&&BT.on)c.multiplyScalar(.80);BWA.fill.setColorAt(n,c);n++;}
  BWA.fill.count=BWA.ink.count=n;BWA.fill.instanceMatrix.needsUpdate=BWA.ink.instanceMatrix.needsUpdate=true;BWA.fill.instanceColor.needsUpdate=true;
  /* a small click when it catches */const q=hot?hot.N.k+Math.round(hot.x*9)+','+Math.round(hot.y*9):'';if(q!==BWA.said){BWA.said=q;if(q)try{sample('mechanical-latch-light',{g:.17,rate:1.55});}catch(e){}}}
const _bwW=new THREE.Color(1,1,1);
/* ================= turning the end in hand ================= */
/* the way the belt runs at the end in hand, in degrees */
function btThAt(){const r=hover&&hover.rec;if(!r)return 0;const l=beltShape(r).lane;if(!l)return 0;const a=laneAt(l,BT.on&&!BT.rev?l.L:0,{}),h=Math.hypot(a.tx,a.tz)||1;return beltDegOf(facDir(r,a.tx/h,a.tz/h));}
const btCanTurn=()=>{const d=ITEM_BY[itemType];return tool==='item'&&!fp&&!moving&&!!d?.line&&BT.m==='a'&&!!hover?.rec&&!BT.up&&!(BT.on&&BT.over)&&!(BT.T&&(BT.T.dir||BT.T.drop));};
/* how far that is from the way it set off, for the number shown: 0 to 180 */
const btTurned=th=>{const a=BT.on?BT.d0:null;if(a==null)return Math.round(th);let q=((th-a)%360+540)%360-180;return Math.round(Math.abs(q));};
function btTurnDown(e){if(!btCanTurn())return null;return{type:'beltturn',sx:e.clientX,sy:e.clientY,th:BT.th??Math.round(btThAt()),moved:false};}
function btTurnMove(d,e){const dx=e.clientX-d.sx;pointer={x:d.sx,y:d.sy};if(!d.moved){if(Math.hypot(dx,e.clientY-d.sy)<5)return;d.moved=true;canvas.style.cursor='ew-resize';}const st=e.shiftKey?15:1,v=((Math.round((d.th+dx*.5)/st)*st)%360+360)%360;if(v!==BT.th){BT.th=v;hoverKey='~';}turnTip(btTurned(v)+'°',e.clientX,e.clientY,false);btDial();}
/* let go: true if it was turned (else it's an ordinary right click: a step back) */
function btTurnEnd(d,e){turnTip();canvas.style.cursor='';if(!d.moved)return false;BT.hold={x:d.sx,y:d.sy,mx:e.clientX,my:e.clientY};pointer={x:d.sx,y:d.sy};hoverKey='~';updateHover();beltPan();return true;}
/* after turning the end stays put until the mouse is moved on */
function btHold(e){const h=BT.hold;if(!h)return null;if(tool!=='item'||fp||BT.th==null||Math.hypot(e.clientX-h.mx,e.clientY-h.my)>24){BT.hold=null;return null;}return{x:h.x,y:h.y};}
/* the buttons: by s degrees */
function btTurnBy(s){if(!btCanTurn())return;const a=BT.th??btThAt();BT.th=(Math.round(a/15)*15+s+360)%360;if(BT.hold||pointer)BT.hold={x:(BT.hold||pointer).x,y:(BT.hold||pointer).y,mx:pointer.x,my:pointer.y};hoverKey='~';updateHover();beltPan();}
/* its dial in the panel */
function btDial(){const el=document.querySelector('#beltPan .bdl');if(!el)return;const th=BT.th??(hover?.rec?btThAt():0),v=btTurned(th),g=el.querySelector('g'),b=el.parentNode.querySelector('.bdn');if(g){/* as the lot lies on the screen */g.setAttribute('transform',`rotate(${Math.round(th+btScr())} 20 20)`);}if(b)b.textContent=v+'°';el.classList.toggle('set',BT.th!=null);}
/* the lot's x on the screen, in degrees (so the dial points where the belt does) */
function btScr(){const F=BT.lot&&LF.get(BT.lot);if(!F)return 0;const a=lp(F,F.w/2,F.h/2,0).project(camera),b=lp(F,F.w/2+.5,F.h/2,0).project(camera);return Math.atan2(-(b.y-a.y)*innerHeight,(b.x-a.x)*innerWidth)*180/Math.PI;}
/* the rows for it in the panel */
const BWN=[['Tight',0],['Normal',1],['Wide',2]];
const btAngleRows=()=>`<div class="bpt b3 row"><span>Turns</span>${BWN.map(([n,i])=>`<button data-w="${i}" class="${Math.abs(BT.wd-BELT_W[i])<.01?'on':''}">${n}</button>`).join('')}</div><div class="bph bpa"><svg class="bdl" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fff6e0" stroke="#0c0914" stroke-width="3"/><g><path d="M5 20h20" stroke="#2f3138" stroke-width="8"/><path d="M5 20h20" stroke="#d98a2e" stroke-width="4"/><path d="M23 11l13 9-13 9z" fill="#54c868" stroke="#0c0914" stroke-width="2.4" stroke-linejoin="round"/></g></svg><button data-a="-15" aria-label="Turn the end 15 degrees left">−15</button><b class="bdn">0°</b><button data-a="15" aria-label="Turn the end 15 degrees right">+15</button></div>`;
/* ================= press, pull, let go ================= */
function btPull(e){const p=BT.pull;BT.pull=null;if(!p||!BT.on||tool!=='item'||fp||moving||Math.hypot(e.clientX-p.x,e.clientY-p.y)<16)return false;pointer={x:e.clientX,y:e.clientY};aim(pointer);hoverKey='~';const P=pickLot();btHover(P);if(BT.over||!BT.T)return true;btDown(P);return true;}
/* ================= another speed on one that lies there ================= */
/* the belt under the mouse that this one could take the place of */
function btUpAt(lot,F){const d=ITEM_BY[itemType];if(!d?.line||d.walk||moving)return null;let best=null,bd=.36;for(const N of FAC.nodes.values()){if(N.lot!==lot||N.l>lvl||N.kind!=='line'||N.walk||N.rec.type===itemType||!N.lanes[0])continue;const l=N.lanes[0];if(!N.Q)N.Q=l.p.map(p=>facLot(N.rec,p[0],p[1],p[2],N.c,N.b));const n=N.Q.length;for(let i=0;i<n;i+=2){if(l.c[i]<.06||l.c[i]>l.L-.06)continue;const p=N.Q[i],q=rayLot(F,p[2]+.05);if(!q)continue;const e=Math.hypot(q[0]-p[0]/BSQ,q[1]-p[1]/BSQ);if(e<bd){bd=e;best=N;}}}return best;}
const btShift=()=>keys.has('ShiftLeft')||keys.has('ShiftRight');
function btUpShow(N,def,F){const sh=btShift(),A=facLine(N.k),L=(sh?A:[N]).filter(M=>M.rec.type!==def.id),cost=facRetypeCost(L,def.id),bad=cost>state.credits,k='up'+N.k+def.id+sh+L.length;hl.visible=false;BT.up=N;BT.T=null;BT.over=false;BT.fit={ok:!bad,say:`Not enough credits · that costs ₵${fmt(cost)}`};if(k===hoverKey)return;hoverKey=k;clearGhost();for(const M of L.slice(0,40)){const rec={...M.rec,type:def.id},o=ghostReal(def.make(rec),bad),c=itemC(rec);frameOnLot(o,F,c[0],c[1],lotY(rec)+.02,rec.rot||0);ghost.add(o);}
  hover={rec:{...N.rec,type:def.id},bad,why:'belt'};setHint(bad?BT.fit.say:`Click: ${def.name} here${CREATIVE?'':` · ${cost>=0?'₵'+fmt(cost):'+₵'+fmt(-cost)}`}${!sh&&A.filter(M=>M.rec.type!==def.id).length>1?' · Shift: the whole line':''}`);beltPan();}
function btUpDo(N){const L=btShift()?facLine(N.k):[N];BT.up=null;if(facRetype(L,itemType)){try{facIndex();}catch(e){}}hoverKey='~';updateHover();}
/* the whole line a belt is part of: through belts, lifts, splitters and mergers, up to the machines */
function facLine(k){const S=new Set(),st=[FAC.nodes.get(k)];while(st.length){const N=st.pop();if(!N||S.has(N))continue;S.add(N);if(N.mach)continue;for(const p of N.outs)if(p.l.to?.lane)st.push(p.l.to.lane.N);for(const p of N.ins)if(p.from)st.push(p.from.N);for(const l of N.lanes)for(const M of S)if(M!==N&&M.lanes.some(q=>q.to?.lane===l))st.push(M);}return[...S].filter(N=>N.kind==='line'&&!N.walk&&!N.mach);}
const facRetypeCost=(L,type)=>L.reduce((s,N)=>s+(N.rec.type===type?0:beltUnits(N.rec)*(ITEM_BY[type].price-ITEM_BY[N.rec.type].price)),0);
function facRetype(L,type){L=L.filter(N=>N.rec.type!==type&&state.items[N.k]===N.rec);if(!L.length)return 0;const pay=facRetypeCost(L,type);if(pay>state.credits){toast(`Not enough credits · that costs ₵${fmt(pay)}`);return 0;}begin();changed();state.credits-=pay;for(const N of L){const C=facLift(N.k),n={...N.rec,type};delete state.items[N.k];removeObj('items',N.k);const nk=itemKeyFor(n);state.items[nk]=n;addObj('items',nk,n);if(C)facCarry(nk,C);}FAC.dirty=true;commit();try{sfx('built');}catch(e){}
  toast(`${ITEM_BY[type].name}${L.length>1?` · ${L.length} belts`:''} · ${pay>=0?'₵'+fmt(pay):'+₵'+fmt(-pay)}`,true);return L.length;}
/* ================= handles on one that stands there ================= */
var BHN={key:null,L:[],g:null,s:null};
/* its points in the lot's small squares: {P: [[x, y, h over its own floor, degrees?]...], a, b, m, w} */
function bhnPts(rec){const D=rec.path,c=itemC(rec),b=lotY(rec),r90=(rec.rot||0)*90,t=q=>q?facDir(rec,q[0],q[1]):null;return{m:D.m,w:D.w,a:t(D.a),b:t(D.b),P:D.P.map(([x,y,h,g])=>{const p=facLot(rec,x*BSQ,h,y*BSQ,c,b),q=[p[0]/BSQ,p[1]/BSQ,h];if(g!=null)q[3]=beltDegOf(t(beltDirOf(g)));return q;})};}
/* the record those points make: as btRec does it for the one in hand */
function bhnRec(rec,D){const s={};for(const k of['lot','l','type','base','bid'])s[k]=BT[k];Object.assign(BT,{lot:rec.lot,l:rec.l||0,type:rec.type,base:lotY(rec)+beltBase(rec),bid:rec.bid||btNew()});try{const n=btRec(D);if(rec.lk)n.lk=rec.lk;return n;}finally{Object.assign(BT,s);}}
const bhnOk=rec=>!!(rec&&rec.lot&&!rec.bp&&rec.path&&!rec.path.c&&ITEM_BY[rec.type]?.fac==='line');
const BHNI={};function bhnIcon(k){if(BHNI[k])return BHNI[k];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.lineJoin=x.lineCap='round';const ring=(f,r)=>{x.beginPath();x.arc(48,48,r,0,7);x.fillStyle=f;x.fill();x.lineWidth=9;x.strokeStyle='#120c18';x.stroke();};
  if(k==='p')ring('#fff6e0',26);else if(k==='e')ring('#7dd8ff',30);else if(k==='+'){ring('#ffd34d',21);x.lineWidth=8;x.beginPath();x.moveTo(48,37);x.lineTo(48,59);x.moveTo(37,48);x.lineTo(59,48);x.stroke();}
  else{ring('#54f07c',29);x.lineWidth=8;x.beginPath();x.arc(48,49,13,-2.4,1.5);x.stroke();x.beginPath();x.moveTo(29,31);x.lineTo(31,46);x.lineTo(45,42);x.closePath();x.fillStyle='#120c18';x.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return BHNI[k]=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,sizeAttenuation:false,toneMapped:false});}
/* where the handles are: k 'p' a point between, 'e' an end, '+' a new point, 't' turns an end */
function bhnList(rec){const D=bhnPts(rec),b=lotY(rec),n=D.P.length,L=[],up=.34,S=beltShape(rec),c=itemC(rec),W=S.p.map(p=>facLot(rec,p[0],p[1],p[2],c,b));D.P.forEach((p,i)=>L.push({k:i&&i<n-1?'p':'e',i,x:p[0],y:p[1],h:b+beltBase(rec)+p[2]+FAC_Y+up}));
  const at=(x,y)=>{let k=0,d=1e9;W.forEach((q,i)=>{const e=Math.hypot(q[0]/BSQ-x,q[1]/BSQ-y);if(e<d){d=e;k=i;}});return k;};
  if(n>1){const I=D.P.map(p=>at(p[0],p[1]));for(let i=0;i+1<n;i++){const q=W[(I[i]+I[i+1])>>1];if(Math.abs(S.lane.c[I[i+1]]-S.lane.c[I[i]])>1.1)L.push({k:'+',i,x:q[0]/BSQ,y:q[1]/BSQ,h:q[2]+up});}}
  const N=FAC.nodes.get(BHN.key);if(N&&N.ins[0]&&!ITEM_BY[rec.type].walk)for(const[p,e]of[[N.ins[0],0],[N.outs[0],1]])if(!p.on){const s=e?1:-1;L.push({k:'t',i:e,x:p.x/BSQ+p.dx*s*1.15,y:p.y/BSQ+p.dy*s*1.15,h:p.h+up});}
  return L;}
function bhnShow(key){BHN.key=key;BHN.of=null;bhnDraw();}
function bhnHide(){if(!BHN.key)return;BHN.key=null;if(BHN.g)BHN.g.visible=false;}
function bhnDraw(){const rec=BHN.key&&state.items[BHN.key];if(!bhnOk(rec)){bhnHide();return;}if(!BHN.g){BHN.g=new THREE.Group();scene.add(BHN.g);}const F=LF.get(rec.lot);if(!F)return bhnHide();BHN.L=bhnList(rec);BHN.g.visible=true;BHN.L.forEach((h,i)=>{let s=BHN.g.children[i];if(!s){s=new THREE.Sprite(bhnIcon('p'));s.renderOrder=999;s.raycast=()=>{};BHN.g.add(s);}s.material=bhnIcon(h.k);s.position.copy(h.p=lp(F,h.x*BSQ/T,h.y*BSQ/T,h.h));const z=.062*(h.k==='+'?.8:1);s.scale.set(z,z,1);s.visible=true;});for(let i=BHN.L.length;i<BHN.g.children.length;i++)BHN.g.children[i].visible=false;}
/* where they are on the screen: middle, top and bottom (for the buttons over the thing) */
function bhnBox(){if(!BHN.L.length||!BHN.g||!BHN.g.visible)return null;const q=new V3();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const h of BHN.L){q.copy(h.p).project(camera);if(q.z>1)continue;const x=(q.x+1)/2*innerWidth,y=(1-q.y)/2*innerHeight;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return x1<x0?null:[(x0+x1)/2,y0-20,y1+20];}
/* every frame in build mode: shown while a belt is the selected thing */
function bhnTick(){const k=popSel&&popSel.kind==='items'&&tool==='pick'&&!fp&&!CUZ.on&&!(drag&&drag.type==='beltpt')&&bhnOk(state.items[popSel.key])&&bscWhole()?popSel.key:null;if(drag&&drag.type==='beltpt')return;if(k!==BHN.key||k&&BHN.of!==FAC.nodes){if(k){BHN.of=null;BHN.key=k;bhnDraw();BHN.of=FAC.nodes;}else bhnHide();}}
/* the handle under the mouse */
function bhnPick(e,only){if(!BHN.key||!BHN.g||!BHN.g.visible)return null;const r=canvas.getBoundingClientRect(),q=new V3();let best=null,bd=21;for(const h of BHN.L){if(only&&!only(h))continue;q.copy(h.p).project(camera);if(q.z>1)continue;const d=Math.hypot(r.left+(q.x+1)/2*r.width-e.clientX,r.top+(1-q.y)/2*r.height-e.clientY)+(h.k==='+'?4:0);if(d<bd){bd=d;best=h;}}return best;}
/* mode 'move' (left button) or 'turn' (right button on a point) */
function bhnStart(h,e,mode){const key=BHN.key,rec=state.items[key],F=rec&&LF.get(rec.lot);if(!rec||!F)return null;const D=bhnPts(rec),b=lotY(rec)+beltBase(rec);let i=h.i,kind=h.k;if(kind==='+'){D.P.splice(i+1,0,[h.x,h.y,(D.P[i][2]+D.P[i+1][2])/2]);i++;kind='p';}
  const N=FAC.nodes.get(key);if(mode==='turn'&&kind==='e'&&N&&N.ins[0]&&(i?N.outs[0]:N.ins[0]).on)return null;/* what it's joined to stays free to be joined to again */if(N)for(const p of[...N.ins,...N.outs]){for(const M of FAC.nodes.values())if(M.io)for(const q of M.io)if(q.on&&Math.hypot(q.x-p.x,q.y-p.y)<.36)q.on=0;p.on=1;}
  bhnHide();return{type:'beltpt',key,rec,F,D,D0:JSON.parse(JSON.stringify(D)),i,kind,mode:kind==='t'?'dir':mode,b,sx:e.clientX,sy:e.clientY,moved:false,now:null,sig:''};}
/* where a point goes with the mouse here: an end snaps to openings and free belts */
function bhnAim(d){const{F,D,i,rec}=d,n=D.P.length,h=D.P[i][2];if(d.kind==='e'&&n>1){const s={};for(const k of['on','base','h','Q','rev','sm','lot','l','self'])s[k]=BT[k];const it=itemType,lv=lvl;Object.assign(BT,{on:true,self:d.key,base:d.b,h,Q:[D.P[i?0:n-1]],rev:!i,sm:null,lot:rec.lot,l:rec.l||0});itemType=rec.type;try{const t=btAim(rec.lot,F,i?'in':'out');return t;}finally{Object.assign(BT,s);itemType=it;}}
  const q=rayLot(F,d.b+h+FAC_Y);return q?{x:cl(Math.floor(q[0]),0,F.w*3-1)+.5,y:cl(Math.floor(q[1]),0,F.h*3-1)+.5,h}:null;}
function bhnMove(d,e){if(!d.moved){if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5)return;d.moved=true;const o=objs.items.get(d.key);if(o)o.visible=false;canvas.style.cursor=d.mode==='turn'?'ew-resize':'grabbing';}
  pointer={x:e.clientX,y:e.clientY};aim(pointer);const D=JSON.parse(JSON.stringify(d.D0)),n=D.P.length,i=d.i;if(d.D.P.length!==n){D.P=JSON.parse(JSON.stringify(d.D.P));}const m=D.P.length;
  if(d.mode==='move'){const t=bhnAim({...d,D});if(!t)return;const p=D.P[i];p[0]=t.x;p[1]=t.y;if(t.h!=null)p[2]=t.h;if(d.kind==='e'){const v=t.dir||null;if(i===0)D.a=v||(m===1?D.a:null);else D.b=v;if(!v&&D.m!=='a'&&m>1){/* loose again: as it comes */if(i===0)delete D.a;else delete D.b;}}}
  else{/* a way to go: by the mouse round the point, or by how far it's pulled */const E=d.kind==='t'?(d.i?m-1:0):i,p=D.P[E];let g;if(d.mode==='dir'){const q=rayLot(d.F,d.b+p[2]+FAC_Y);if(!q)return;const s=d.i?1:-1;g=beltDegOf([(q[0]-p[0])*s,(q[1]-p[1])*s]);const st=e.shiftKey?15:1;g=(Math.round(g/st)*st)%360;}else{if(d.g0==null){d.g0=p[3]!=null?p[3]:bhnDegAt(d.rec,p);}const st=e.shiftKey?15:1;g=((Math.round((d.g0+(e.clientX-d.sx)*.5)/st)*st)%360+360)%360;}
    D.m='a';D.w=D.w||BT.wd;if(E===0)D.a=beltDirOf(g);if(E===m-1&&(m>1||d.i))D.b=beltDirOf(g);if(m===1){D.a=D.b=beltDirOf(g);}if(E&&E<m-1)p[3]=g;d.g=g;}
  /* two points on one square are one */for(let q=D.P.length-1;q>0;q--)if(Math.hypot(D.P[q][0]-D.P[q-1][0],D.P[q][1]-D.P[q-1][1])<.3)D.P.splice(q===D.P.length-1?q-1:q,1);if(D.P.length===1&&!D.a&&!D.b)D.a=d.D0.a||[0,1];
  D.fa=!D.a;D.fb=!D.b;const sig=JSON.stringify(D);if(sig!==d.sig){d.sig=sig;const R=btReachFor(d,D),rec=R,fit=beltFits(d.F,rec,d.key),c=itemC(rec),pay=(beltUnits(rec)-beltUnits(d.rec))*ITEM_BY[rec.type].price;d.now=fit.ok?rec:null;d.why=fit.ok?'':fit.say;d.pay=pay;clearGhost();const o=ghostReal(ITEM_BY[rec.type].make(rec),!fit.ok);frameOnLot(o,d.F,c[0],c[1],lotY(rec)+.01,0);ghost.add(o);}
  const turn=d.mode==='dir'?bhnTurn(d)+'° · ':d.mode==='turn'&&d.g!=null?(((d.g-d.g0)%360+540)%360-180)+'° · ':'';turnTip(d.why||turn+(d.pay?`${d.pay>0?'':'+'}₵${fmt(Math.abs(d.pay))}`:`${beltUnits(d.now||d.rec)} squares`),e.clientX,e.clientY,!!d.why);}
const btReachFor=(d,D)=>bhnRec(d.rec,D);
/* the way it runs at a point now */
function bhnDegAt(rec,p){const S=beltShape(rec),c=itemC(rec),b=lotY(rec);let k=0,m=1e9;S.p.forEach((q,i)=>{const w=facLot(rec,q[0],q[1],q[2],c,b),e=Math.hypot(w[0]/BSQ-p[0],w[1]/BSQ-p[1]);if(e<m){m=e;k=i;}});const a=laneAt(S.lane,S.lane.c[k],{}),h=Math.hypot(a.tx,a.tz)||1;return Math.round(beltDegOf(facDir(rec,a.tx/h,a.tz/h)));}
const bhnTurn=d=>{const S=beltShape(d.now||d.rec),l=S.lane;if(!l)return 0;const a=laneAt(l,0,{}),b=laneAt(l,l.L,{});return Math.round(Math.acos(Math.max(-1,Math.min(1,(a.tx*b.tx+a.tz*b.tz)/((Math.hypot(a.tx,a.tz)*Math.hypot(b.tx,b.tz))||1))))*180/Math.PI);};
function bhnEnd(d,e){turnTip();canvas.style.cursor='';clearGhost();const o=objs.items.get(d.key);if(o)o.visible=true;FAC.dirty=true;let k=d.key;const pop=()=>{const q=objs.items.get(k);if(q&&state.items[k]){BSEC.all=1;/* the handles are the whole belt's */openPop(q,e.clientX,e.clientY);}};
  if(!d.moved){/* the right button on a point in between, without moving: it's taken out */if(d.mode==='turn'&&d.kind==='p'&&d.D0.P.length>2){const D=d.D0;D.P.splice(d.i,1);const n=bhnRec(d.rec,D),nk=facRemake(d.key,d.rec,bhnCh(n));if(nk)k=nk;}try{facIndex();}catch(x){}pop();return;}
  if(!d.now){toast(d.why||'It doesn\'t fit there');try{facIndex();}catch(x){}pop();return;}
  const nk=facRemake(d.key,d.rec,bhnCh(d.now));if(nk){k=nk;if(d.pay)toast(`${ITEM_BY[d.rec.type].name} · ${beltUnits(state.items[nk])} squares · ${d.pay>0?'₵'+fmt(d.pay):'+₵'+fmt(-d.pay)}`,true);try{sample('mechanical-latch-light',{g:.4,rate:1.1});}catch(x){}}try{facIndex();}catch(x){}pop();}
const bhnCh=n=>({path:n.path,gx:n.gx,gy:n.gy,i:n.i,j:n.j,rot:0,bid:n.bid,eh:null,el:null});
