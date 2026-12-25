/* ---------- the car: the user's own orange Beetle, "Escarabajo" ----------
   This file: what it looks like, its measures and its moving parts. 13zy-car-drive.js: driving it. 13zy-car-cabin.js: getting in and out, him at the wheel, the view from inside, its sounds.
   Axes: metres; the origin on the ground in the middle between the axles; +z the way it drives, +y up, +x the driver's LEFT. The driver sits on the left (+x). Measures: CARM.
   carModel(look) → Group g; g.userData.car = C:
     C.set({...}) only what changes: doorL doorR hood lid 0..1 (open) · steer -1..1 (+1 full left: the front wheels turn CARM.lock, the steering wheel with them) · roll [fl,fr,rl,rr] how far each wheel has turned (radians, + forward) ·
        sus [fl,fr,rl,rr] metres a wheel stands above where it rests · gear 'n' '1' '2' '3' '4' 'r' or [x,z] -1..1 · hand 0..1 (handbrake pulled) · gas brake clutch 0..1 · wip 0..1 (the wipers' way) · lights 0 off, 1 side lights, 2 headlights ·
        stop, left, right, rev, dome, horn 0|1 · kmh · fuel 0..1
     C.P the parts (Groups, turned about their own hinge) · C.look
   The shapes come from models/deco/beetle.glb (blender/beetle/make_beetle.py), fetched when the first car is wanted and unpacked a few milliseconds at a time (work()); until then the car can't be seen, but a stand-in of boxes has the same parts and the same C (what was set meanwhile is kept).
   In the file every point knows its part and its material (pack.mjs); a part 'x|m' is half of something the same left and right (the other half is made here), a door, a lamp and a wheel are there once and turned over for the other side.
   A car is three draws, whatever moves and whatever it wears: solid, glass, ink. Every point carries four numbers (aPt): which moving part it is · 1 if the car itself is over it (no snow there, no green light from the grass) + 2 x its lamp + 32 if it's ribbed glass · its material · how much light gets there (baked).
   The shader turns the point with its part's matrix, read from the empty Groups in C.P (uPM), and reads colour, roughness, metal and fine pattern of the material from the look's palette (uMt, tint()). So all cars share the same points; a look costs a palette of 64 x 2 dots and a list of triangles.
   Looks (carLook): colours and finishes = the palette; parts that are a matter of choice ('wh+lat' lattice, 'wh+cap' caps, 'body+rack', 'hood+duk' ...) are left out of the list of triangles (pick()); what is painted on (ART: stripes, flowers ...) is one picture laid on from the side and from above, on materials with pattern 9.
   Three details by distance (C.lod): near, from 12 m, from 38 m; small things inside are drawn when you're within 5 m (C.close), engine and boot when lid or bonnet is open. The paper lantern on the mirror swings by itself (lantern()).
   A new material: a row in CAR_M; a new moving part: its name in CARP and its Group in carNew; a new thing to choose: a part 'where+name' in blender/beetle/extras.py, its name in carLook, a row at the end of this file; a new picture: a function in ART and its name in the row 'Painted on it'.
   look = the rows of the panel (p q colours, d painted on, w wheels, y tyres, r roof, v visor, o bonnet, t trim, i seats), finishes by name or colours as numbers; m = {material: a row as in CAR_M} on top, for a car of a story. carModel({}) = the user's own.
   The user's photo is the model: orange paint, a chrome strip down the middle of the bonnet, louvres before the windscreen, chrome bumpers with a black stripe, amber lights on the wings, black lattice wheels, black running boards, a plate from Ecuador. */
var CARM={L:3.98,F:1.90,B:-2.08,W:1.52,H:1.47,WB:2.35,lock:.60,r:.315,tw:.185,
 wheel:[[.640,1.175],[-.640,1.175],[.660,-1.175],[-.660,-1.175]],
 hip:{l:[.33,.46,-.28],r:[-.33,.46,-.28],b:[0,.47,-.98]},eye:[.33,1.17,-.16],
 sw:{p:[.33,.87,.17],ax:[0,.55,-.835],r:.20},gear:{p:[0,.34,.10],top:[0,.66,-.02]},hand:{p:[0,.36,-.12]},pedal:{clutch:[.43,.36,.60],brake:[.33,.36,.60],gas:[.20,.34,.62]},
 door:{hinge:[.60,.80,.47],back:-.46,sill:.32,top:1.33,handle:[.70,.83,-.355],max:1.15},floor:.30,belt:[0,.60,-1.50],dome:[0,1.41,-.35],lant:[0,1.262,.232],dial:[.33,.905,.434],wip:{l:[.125,1.0106,.5165],r:[-.205,1.0075,.515],ax:[0,.42,.907],a:1.62},
 lamp:{f:[[.520,.598,1.588],[-.520,.598,1.588]],r:[[0.685,0.597,-1.660],[-0.685,0.597,-1.660]]},pipe:[[.18,.24,-2.02],[-.18,.24,-2.02]]};
{
/* a stand-in of boxes until the real one is unpacked: same axes, same parts, same C. Not drawn (window.CAR_BOXES=1 shows it), but it has the car's size */
const mt=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.5,visible:!!window.CAR_BOXES,...o});
window.carStandIn=look=>{const g=new THREE.Group(),P={},M={o:mt(0xf26a12),k:mt(0x1a1a1c),c:mt(0xd8dde2,{metalness:.8,roughness:.2}),g:mt(0x9fc6d8,{transparent:true,opacity:.3}),s:mt(0x2a2522),l:mt(0xfff3d0),r:mt(0xb01818)};
 const box=(p,w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);p.add(q);return q;},part=(n,x,y,z,p=g)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return P[n]=q;};
 box(g,1.30,.06,3.5,0,.29,-.1,M.k);box(g,1.24,.50,.95,0,.62,1.30,M.o);box(g,1.24,.55,1.0,0,.64,-1.45,M.o);box(g,1.14,.05,1.55,0,1.44,-.45,M.o);for(const s of[-1,1]){box(g,.05,.50,.30,s*.56,1.18,-1.10,M.o);box(g,.28,.30,.75,s*.62,.55,1.18,M.o);box(g,.28,.30,.75,s*.62,.55,-1.18,M.o);box(g,.18,.03,1.5,s*.68,.29,0,M.k);}
 box(g,1.10,.40,.02,0,1.18,.44,M.g);box(g,1.0,.34,.02,0,1.18,-1.22,M.g);box(g,1.44,.09,.06,0,.46,1.86,M.c);box(g,1.44,.09,.06,0,.46,-2.04,M.c);box(g,1.16,.22,.06,0,.86,.44,M.k);
 for(const s of[-1,1]){box(g,.44,.10,.46,s*.33,.40,-.28,M.s);const b=box(g,.44,.55,.09,s*.33,.70,-.55,M.s);b.rotation.x=-.2;}box(g,1.0,.10,.42,0,.42,-.98,M.s);
 for(const[n,s]of[['doorL',1],['doorR',-1]]){const[x,y,z]=CARM.door.hinge,d=part(n,s*x,0,z);box(d,.05,.56,.92,0,.61,-.46,M.o);box(d,.04,.05,.92,0,1.36,-.46,M.o);box(d,.02,.44,.86,0,1.12,-.46,M.g);box(d,.03,.02,.12,s*.03,.86,-.82,M.c);}
 const h=part('hood',0,.98,.62);box(h,.80,.05,1.05,0,-.08,.52,M.o);const e=part('lid',0,.98,-1.42);box(e,.70,.05,.55,0,-.18,-.24,M.o).rotation.x=-.8;
 CARM.wheel.forEach(([x,z],i)=>{const st=part('st'+i,x,CARM.r,z),w=part('wh'+i,0,0,0,st),t=new THREE.Mesh(new THREE.CylinderGeometry(CARM.r,CARM.r,CARM.tw,20),M.k);t.rotation.z=Math.PI/2;w.add(t);box(w,CARM.tw+.01,.05,.40,0,0,0,M.c);});
 {const S=CARM.sw,q=part('steerAx',...S.p);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...S.ax).normalize());const w=part('steer',0,0,0,q);w.add(new THREE.Mesh(new THREE.TorusGeometry(S.r,.012,8,28),M.k));box(w,S.r*2,.02,.02,0,0,0,M.c);}
 {const q=part('gear',...CARM.gear.p);box(q,.02,.34,.02,0,.17,0,M.c);const k=part('hand',...CARM.hand.p);box(k,.02,.02,.22,0,0,-.11,M.c);for(const n in CARM.pedal){const d=part(n,...CARM.pedal[n]);box(d,.06,.08,.02,0,0,0,M.k);}}
 for(const[i,p]of CARM.lamp.f.entries())P['lf'+i]=box(g,.18,.18,.05,...p,M.l);for(const[i,p]of CARM.lamp.r.entries())P['lr'+i]=box(g,.10,.16,.05,...p,M.r);
 const C={P,look,set(o){const D=CARM.door.max;if('doorL'in o)P.doorL.rotation.y=-o.doorL*D;if('doorR'in o)P.doorR.rotation.y=o.doorR*D;if('hood'in o)P.hood.rotation.x=-o.hood*1.0;if('lid'in o)P.lid.rotation.x=o.lid*1.0;
  if('steer'in o){P.st0.rotation.y=P.st1.rotation.y=o.steer*CARM.lock;P.steer.rotation.z=o.steer*4.4;}if(o.roll)o.roll.forEach((a,i)=>P['wh'+i].rotation.x=a);if(o.sus)o.sus.forEach((y,i)=>P['st'+i].position.y=CARM.r+y);
  if('hand'in o)P.hand.rotation.x=o.hand*.45;for(const k of['gas','brake','clutch'])if(k in o)P[k].position.z=CARM.pedal[k][2]+o[k]*.05;}};
 g.userData.car=C;return g;};
}
/* ---------- the real one ---------- */
/* [colour, rough, metal, lamp (GLOW), pattern: 1 ribs up and down, 2 ribs across, 3 leather, 4 carpet, 5 little holes, 6 a tyre, 7 a door card, 8 a seat's pleats] */
var CAR_M={paint:[0xf26410,.15,0],wing:[0xf26410,.15,0],inpaint:[0xe25a0e,.22,0],chrome:[0xe9edf0,.08,1],black:[0x141416,.55,0],dark:[0x0b0b0d,.9,0],rubber:[0x17171a,.72,0,0,1],tyre:[0x1b1b1e,.86,0,0,6],rim:[0x141518,.38,.25],steel:[0xf26410,.20,0],metal:[0x8d9196,.36,.85],white:[0xf0efe8,.35,0],bowl:[0xf4f6f8,.10,1,'head'],bulb:[0xfff2d0,.2,0,'head'],
 leather:[0x3a2b21,.46,0,0,3],pleat:[0x3a2b21,.46,0,0,8],piping:[0x171210,.4,0],card:[0x3a2b21,.52,0,0,7],pad:[0x17171a,.62,0,0,3],visor:[0xe0d5bb,.65,0,0,3],case:[0x8f5c2c,.48,0,0,3],mat:[0x17171a,.78,0,0,1],boot:[0x17171a,.7,0],strap:[0x17171b,.75,0],tread:[0xb4b8bb,.34,.8,0,1],
 paper:[0xf4b52e,.55,0,'dash'],redk:[0xbf2a1c,.4,0],ivory:[0xe6dcc4,.3,0],turq:[0x2fb8ae,.25,0],wood:[0xb27a42,.42,0,0,11],caseB:[0x3b8c88,.5,0,0,3],lstrap:[0x4b2e1a,.5,0,0,3],board:[0xf6eeda,.16,0],board2:[0xf26410,.16,0],gild:[0xe0a93c,.16,1],sign:[0xfff3cf,.35,0,'dash'],taxi:[0xffffff,.35,0,'dash'],duck:[0xf8c81c,.30,0],beak:[0xf07414,.35,0],
 emblem:[0xffffff,.25,.3],radio:[0xffffff,.35,0,'dash'],domelens:[0xf4efe0,.35,0,'dome'],
 cloth:[0xe2d6ba,.95,0,0,5],carpet:[0x4b423b,1,0,0,4],mirror:[0xe8eef2,.03,1],amber:[0xf08a1c,.10,0,'ind'],red:[0xb8140e,.10,0,'tail'],rev:[0xf1f1ec,.12,0,'rev'],dial:[0xffffff,.4,0,'dash'],badge:[0xffffff,.25,.3],plate:[0xffffff,.45,0]},
 GLOW=['no','head','side','tail','left','right','rev','dome','dash'],
 /* what moves; the whole car is one draw, every point knows its part (aPt) and the shader turns it with that part's matrix (uPM) */
 CARP=['body','doorL','doorR','hood','lid','wh0','wh1','wh2','wh3','steer','gear','hand','gas','brake','clutch','needle','wipL','wipR','belt','lant'],
 CARG={f:null,ok:0,on:0,wait:[],geo:new Map(),sel:new Map(),pal:new Map(),art:new Map()};
{const V=THREE.Vector3,M4=THREE.Matrix4;
/* long work in small steps: a generator goes on for 4 ms at a time; run() does all of it at once */
const JOBS=[];let jt=0;const tick=()=>{jt=0;const t=performance.now();while(JOBS.length){const[it,done]=JOBS[0];let r;try{r=it.next();}catch(e){console.error(e);r={done:true};}if(r.done){JOBS.shift();if(done)done();}if(performance.now()-t>4)break;}if(JOBS.length)jt=setTimeout(tick,8);},work=(it,done)=>{JOBS.push([it,done]);if(!jt)jt=setTimeout(tick,0);},run=it=>{let r;do r=it.next();while(!r.done);return r.value;};
/* the file: one set of points, lists of triangles one after the other (near + what is only drawn beside it, mid, far) */
const get=()=>{if(CARG.on)return;CARG.on=1;ASSET.load('deco/beetle').then(b=>{ASSET.free('deco/beetle');const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{let o;gl.scene.updateMatrixWorld(true);gl.scene.traverse(m=>{if(m.isMesh)o=m;});
   work((function*(){const G=o.geometry,c=G.attributes.color,n=c.count,A=new Uint8Array(n*4),X=G.index.array,p0=G.attributes.position,U=G.attributes.uv,P=new Float32Array(n*3),N=new Float32Array(n*3),q=new V();let at=0;
    for(let i=0;i<n;i++){q.fromBufferAttribute(p0,i).applyMatrix4(o.matrixWorld);P[i*3]=q.x;P[i*3+1]=q.y;P[i*3+2]=q.z;let x=U.getX(i)/511,y=U.getY(i)/511;const z=1-Math.abs(x)-Math.abs(y);if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];const h=Math.hypot(x,y,z)||1;N[i*3]=x/h;N[i*3+1]=y/h;N[i*3+2]=z/h;
     A[i*4]=Math.round(c.getX(i)*255/63*255);A[i*4+1]=Math.round(c.getY(i)*255);A[i*4+2]=Math.round(c.getZ(i)*255);A[i*4+3]=c.getW(i)>.5?1:0;if((i&1023)===1023)yield;}
    CARG.f={P,N,A,fine:o.userData.n[0],I:[o.userData.n[0]+o.userData.n[1],o.userData.n[2],o.userData.n[3]].map(k=>X.subarray(at,at+=k)),parts:o.userData.parts,mats:o.userData.mats};
    for(const l of[1,0,2]){yield;yield*build(l);}yield;if(typeof HULL_D!=='undefined')hull();yield;sheet();yield;for(const[l,k]of[[0,'o'],[0,'g'],[1,'k'],[2,'o']]){pick(l,k,['lat']);yield;}})(),()=>{CARG.ok=1;for(const f of CARG.wait.splice(0))try{f();}catch(e){console.error(e);}});},e=>console.error(e));}).catch(e=>{CARG.on=0;console.warn(e.message);});};
CARG.get=get;
/* parts drawn once in the file and turned over for the other side; lamps by where they are */
const OVER={doorL:'doorR',lf0:'lf1',lr0:'lr1',si0:'si1',si2:'si3',rv0:'rv1'},LAMP={lf0:'head',lf1:'head',lr0:'tail',lr1:'tail',si0:'left',si1:'right',si2:'left',si3:'right',rv0:'rev',rv1:'rev'};
const GLASS={glass:[0xa8c4c0,.30],lens:[0xf4f8fa,.34]},FAR={glass:[0x4b5a62,.12,0],lens:[0xdfe5e8,.15,.2]};
const SWM=new M4().compose(new V(...CARM.sw.p),new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),new V(...CARM.sw.ax).normalize()),new V(1,1,1));
/* every car there can be at one detail (0 near, 1 mid, 2 far) in its own axes, shut and at rest: solid (o) and see-through (g). A part 'name+choice' is only there when the look says so.
   at: the points (aPt: part · 1 if covered + 2 × lamp + 32 if ribbed + 64 if in the boot or the engine bay · material · shade), X: triangles, runs: [stretch, choice, from, to]; stretch 0 always drawn, 1 only beside it, 2 under bonnet and lid */
const cut=n0=>{const[a,m]=n0.split('|'),[n,on='']=a.split('+');return{n,on,m};};
function whole(l){return CARG.geo.get(l)||(run(build(l)),CARG.geo.get(l));}
function*build(l){if(CARG.geo.has(l))return;const F=CARG.f,I=F.I[l],nv=F.P.length/3,seen=m=>GLASS[m]&&1+Object.keys(GLASS).indexOf(m),G=F.mats.map(m=>l<2&&!!GLASS[m]),far=F.mats.map((m,i)=>l===2&&seen(m)?F.mats.length+seen(m)-1:i),Q=F.parts.map(cut),late=Q.map(q=>/^(boot|motor|belt)/.test(q.n)),tags=[...new Set(Q.map(q=>q.on))],out={},
  own=F.mats.map(m=>{const r=CAR_M[m]||CAR_M[m.replace(/[FR]$/,'')];return r&&r[3]?Math.max(0,GLOW.indexOf(r[3])):0;}),glows=F.mats.map(m=>!!(CAR_M[m]||[])[3]),lens=F.mats.indexOf('lens'),bulb=F.mats.indexOf('bulb'),pics=F.mats.map(m=>!!PIC[m]);
 const copies=Q.map(({n,m})=>{if(n==='wh')return[0,1,2,3].map(i=>[5+i,0,n,i]);const on=k=>Math.max(0,CARP.indexOf(k)),L=[[on(n),0,n]];if(m==='m')L.push([on(n),1,n]);else if(OVER[n])L.push([on(OVER[n]),1,OVER[n]]);for(const q of L)q[4]=LAMP[q[2]]?GLOW.indexOf(LAMP[q[2]]):0;return L;});
 for(const kind of[0,1]){const tri=[0,1,2].map(()=>F.parts.map(()=>[]));let nt=0,x=0,n=0,c=0,mk=0;for(let i=0;i<I.length;i+=3){const a=I[i]*4,p=F.A[a+2];if(G[F.A[a+1]]===!!kind){tri[late[p]?2:!l&&i>=F.fine?1:0][p].push(i);nt+=copies[p].length;}if(i%24576===24573)yield;}if(!nt)continue;yield;
  const X=new Uint32Array(nt*3),id=new Int32Array(nv),was=new Int32Array(nv),src=[],how=[],runs=[];
  for(let y=0;y<3;y++)for(const t of tags){const x0=x;for(let p=0;p<Q.length;p++){const L=tri[y][p];if(L.length&&Q[p].on===t)for(const q of copies[p]){mk++;for(const i of L)for(let k=0;k<3;k++){const v=I[i+(q[1]&&k?3-k:k)];if(was[v]!==mk){was[v]=mk;id[v]=n++;src.push(v);how.push(q);}X[x++]=id[v];}if((c+=L.length)>2500){c=0;yield;}}}if(x>x0)runs.push([y,t,x0,x]);}
  const P=new Float32Array(n*3),N=new Int16Array(n*3),U=new Float32Array(n*2).fill(.5),W=new Uint8Array(n*4),pic={},spots=[],a=new V(),b=new V();yield;
  for(let j=0;j<n;j++){const v=src[j],q=how[j],s=q[1]?-1:1;a.set(F.P[v*3]*s,F.P[v*3+1],F.P[v*3+2]);b.set(F.N[v*3]*s,F.N[v*3+1],F.N[v*3+2]);if(q[3]!==undefined){const w=CARM.wheel[q[3]],r=q[3]&1?-1:1;a.set(a.x*r+w[0],a.y+CARM.r,a.z*r+w[1]);b.x*=r;b.z*=r;}else if(q[2]==='steer'||q[2]==='steerAx'){a.applyMatrix4(SWM);b.transformDirection(SWM);}
   P[j*3]=a.x;P[j*3+1]=a.y;P[j*3+2]=a.z;N[j*3]=Math.round(b.x*32767);N[j*3+1]=Math.round(b.y*32767);N[j*3+2]=Math.round(b.z*32767);U[j*2]=.25;/* a white place on the sheet */
   const m=F.A[v*4+1],L=m===lens,on=q[4];W[j*4]=q[0];W[j*4+1]=(late[F.A[v*4+2]]?64:F.A[v*4+3])+2*(on&&(L||glows[m])?on:own[m])+(L||on&&!kind&&m!==bulb&&glows[m]?32:0);W[j*4+2]=far[m];W[j*4+3]=255-(255-F.A[v*4])*(1-l*.3);
   if(pics[m]){let k=F.mats[m];if(k==='emblem'){/* there are several of these */const s=spots.findIndex(s=>s.distanceTo(a)<.12);k+=':'+(s<0?spots.push(a.clone())-1:s);}(pic[k]??=[]).push(j);}if((j&1023)===1023)yield;}
  for(const m in pic)picUV(P,N,pic[m],PIC[m.split(':')[0]],U);const f=(a,n,q)=>new THREE.BufferAttribute(a,n,q);out[kind?'g':'o']={X:n>65535?X:new Uint16Array(X),runs,at:{position:f(P,3),normal:f(N,3,true),uv:f(U,2),aPt:f(W,4)},box:new THREE.Box3().setFromArray(P)};yield;}
 /* the ink line round it, for near and mid: a hull from the mid version, only of what is seen from outside, its normals smoothed over every edge; small things get a thinner line */
 if(l===1){const E=out.o,A=E.at.aPt.array,P=E.at.position.array,n=P.length/3,I=[],runs=[],EX=/rack|bag|surf|visor|pla|rok|duk|taxi/,ok=(i,t)=>{const m=F.mats[A[i*4+2]],p=A[i*4];if(EX.test(t))return m!=='emblem'&&m!=='metal'&&m[0]+m[1]!=='ta';return p<5||p>8?INKM.has(m):m==='tyre'&&Math.hypot(P[i*3+1]-CARM.r,P[i*3+2]-CARM.wheel[p-5][1])>.24;};for(const[y,t,a,b]of E.runs){const x0=I.length;for(let i=a;i<b;i+=3)if(ok(E.X[i],t)&&ok(E.X[i+1],t)&&ok(E.X[i+2],t))I.push(E.X[i],E.X[i+1],E.X[i+2]);if(I.length>x0)runs.push([y,t,x0,I.length]);yield;}
  const key=new Map(),id=new Int32Array(n).fill(-1),sum=new Float64Array(n*3),r=v=>Math.round((v+4)*1e4);for(let c=0;c<I.length;c++){const i=I[c];if(id[i]<0){const k=(r(P[i*3])*131072+r(P[i*3+1]))*131072+r(P[i*3+2]),j=key.get(k);if(j===undefined)key.set(k,id[i]=i);else id[i]=j;}if((c&4095)===4095)yield;}
  for(let c=0;c<I.length;c+=3){const a=I[c]*3,b=I[c+1]*3,d=I[c+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let k=0;k<3;k++){const j=id[I[c+k]]*3;sum[j]+=x;sum[j+1]+=y;sum[j+2]+=z;}if(c%12288===12285)yield;}yield;
  const N=new Int16Array(n*3),T=A.slice();for(let i=0;i<n;i++){T[i*4+3]=255;if(id[i]<0)continue;const j=id[i]*3,h=32767/(Math.hypot(sum[j],sum[j+1],sum[j+2])||1);N[i*3]=sum[j]*h;N[i*3+1]=sum[j+1]*h;N[i*3+2]=sum[j+2]*h;}for(const[,t,a,b]of runs)if(/pla|rok|duk/.test(t))for(let i=a;i<b;i++)T[I[i]*4+3]=95;
  out.k={X:new E.X.constructor(I),runs,at:{position:E.at.position,normal:new THREE.BufferAttribute(N,3,true),aPt:new THREE.BufferAttribute(T,4)},box:E.box};}
 CARG.geo.set(l,out);}
const INKM=new Set(['paint','wing','tyre','chrome']);
/* the car of a look: the points are the same for all, only the list of triangles is its own (on: the choices that are there). userData.n: where the three stretches end */
function pick(l,kind,on){const E=whole(l)[kind];if(!E)return null;const key=l+kind+on.join();let g=CARG.sel.get(key);if(g)return g;const L=E.runs.filter(r=>!r[1]||on.includes(r[1])),X=new E.X.constructor(L.reduce((n,r)=>n+r[3]-r[2],0)),e=[];let x=0;for(let y=0;y<3;y++){for(const r of L)if(r[0]===y){X.set(E.X.subarray(r[2],r[3]),x);x+=r[3]-r[2];}e.push(x);}
 g=new THREE.BufferGeometry();for(const k in E.at)g.setAttribute(k,E.at[k]);g.setIndex(new THREE.BufferAttribute(X,1));g.boundingSphere=new THREE.Sphere(new V(0,.75,0),3.1);g.boundingBox=E.box;g.userData.n=e;if(CARG.sel.size>30)CARG.sel.delete(CARG.sel.keys().next().value);CARG.sel.set(key,g);return g;}
/* pictures on it: [u0, v0, u1, v1] on one sheet, up = which way is up in them */
const PIC={plateF:[0,0,.5,.25],plateR:[0,0,.5,.25],badge:[.5,.75,.75,1,'back'],dial:[.5,.25,1,.75],emblem:[.5,.75,.75,1],radio:[0,.8828,.5,1],taxiF:[0,.6328,.5,.7617],taxiR:[0,.6328,.5,.7617]};
function picUV(P,NN,L,[a,b,c,d,up],U){const m=new V(),N=new V(),lo=new V(1e9,1e9,1e9),hi=new V(-1e9,-1e9,-1e9),q=new V();for(const k of L){q.fromArray(P,k*3);lo.min(q);hi.max(q);N.add(q.fromArray(NN,k*3));}N.normalize();m.addVectors(lo,hi).multiplyScalar(.5);const u=up==='back'?new V(0,0,-1):new V(0,1,0),r=new V().crossVectors(u,N).normalize();u.crossVectors(N,r);let w=0,h=0;for(const k of L){q.fromArray(P,k*3).sub(m);w=Math.max(w,Math.abs(q.dot(r)));h=Math.max(h,Math.abs(q.dot(u)));}
 for(const k of L){q.fromArray(P,k*3).sub(m);U[k*2]=a+(c-a)*(.5+q.dot(r)/w/2);U[k*2+1]=b+(d-b)*(.5+q.dot(u)/h/2);}}
function sheet(){if(CARG.tex)return CARG.tex;const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1024,1024);
 {/* the plate: Ecuador's, with a number of our own */x.save();x.translate(0,768);x.fillStyle='#f3f1ea';x.fillRect(0,0,512,256);x.strokeStyle='#1b1b1d';x.lineWidth=7;x.beginPath();x.roundRect(9,9,494,238,22);x.stroke();x.fillStyle='#1b1b1d';x.textAlign='center';x.textBaseline='middle';x.font='700 50px "Chakra Petch",sans-serif';x.fillText('ECUADOR',256,50);x.font='700 136px "Chakra Petch",sans-serif';x.fillText('LTO-1930',256,158,456);for(const u of[52,460]){x.beginPath();x.arc(u,48,9,0,7);x.fill();}x.restore();}
 {/* the sign of a taxi: black letters on the light, a line round them */x.save();x.translate(0,244);x.fillStyle='#fff4d2';x.fillRect(0,0,512,132);x.fillStyle='#15151a';x.textAlign='center';x.textBaseline='middle';x.font='700 134px Fredoka,sans-serif';for(const[i,c]of[...'TAXI'].entries())x.fillText(c,[92,205,325,424][i],73);x.fillRect(12,5,488,7);x.fillRect(12,121,488,7);x.restore();}
 {/* the badge: a small planet with a ring */x.save();x.translate(640,128);x.fillStyle='#15203a';x.beginPath();x.arc(0,0,128,0,7);x.fill();x.lineWidth=11;x.strokeStyle='#eef2f5';x.beginPath();x.arc(0,0,112,0,7);x.stroke();x.fillStyle='#eef2f5';x.beginPath();x.arc(0,0,50,0,7);x.fill();x.rotate(-.42);x.lineWidth=13;x.beginPath();x.ellipse(0,0,88,25,0,-.35,Math.PI+.35);x.stroke();x.restore();}
 {/* the speedometer, 0 to 140 */x.save();x.translate(768,512);x.fillStyle='#0c0c0e';x.beginPath();x.arc(0,0,256,0,7);x.fill();x.strokeStyle=x.fillStyle='#f2efe4';x.textAlign='center';x.textBaseline='middle';const A=k=>(135+270*k/140)*Math.PI/180;for(let k=0;k<=140;k+=5){const a=A(k),b=k%20===0;x.lineWidth=b?9:4;x.beginPath();x.moveTo(Math.cos(a)*236,Math.sin(a)*236);x.lineTo(Math.cos(a)*(b?196:214),Math.sin(a)*(b?196:214));x.stroke();if(b){x.font='600 44px Fredoka,sans-serif';x.fillText(k,Math.cos(a)*158,Math.sin(a)*158);}}
  x.font='500 30px Fredoka,sans-serif';x.fillText('km/h',0,-66);x.fillStyle='#1d1d20';x.fillRect(-78,74,156,46);x.fillStyle='#f2efe4';x.font='600 36px "Chakra Petch",monospace';x.fillText('01930',0,99);x.restore();}
 {/* the radio's scale */x.fillStyle='#0b0b0c';x.fillRect(0,0,512,120);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffc65c';x.font='600 34px "Chakra Petch",sans-serif';['54','60','70','80','100','130','160'].forEach((k,i)=>x.fillText(k,40+i*72,34));x.font='600 24px "Chakra Petch",sans-serif';x.fillText('ORBITON',256,96);x.fillRect(16,62,480,3);for(let i=0;i<=48;i++)x.fillRect(16+i*10,i%4?56:50,2,i%4?8:14);x.fillStyle='#ff4a30';x.fillRect(322,14,5,64);}
 {/* the number on a racer's doors */x.save();x.translate(896,128);x.fillStyle='#f7f5ee';x.fillRect(-128,-128,256,256);x.strokeStyle='#141416';x.lineWidth=7;x.beginPath();x.arc(0,0,112,0,7);x.stroke();x.fillStyle='#141416';x.textAlign='center';x.textBaseline='middle';x.font='700 158px Fredoka,sans-serif';x.fillText('30',0,9);x.restore();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return CARG.tex=t;}
/* ---- painted on the body ---- one picture a kind, 2048×1024, made when first wanted. Its upper part is the car's side (z -2.10 .. 1.996, y .20 .. 1.50, 2 mm a dot; the same for both sides), the strip below it the car from above (s = along the car
   and down over nose and tail: z ± (1.467 - y), -3.10 .. 3.04; x -.62 .. .62). side(f) and top(f) give a canvas in metres: x.f(z,y) and x.f(s,x) */
const ART={
 /* two stripes from nose to tail, a thin one beside each */
 str({top}){top(x=>{x.fillStyle='#fff';for(const m of[-1,1]){x.fillRect(-3.1,m>0?.050:-.175,6.2,.125);x.fillRect(-3.1,m>0?.195:-.213,6.2,.018);}});},
 /* big round dots, like a ladybird's */
 dot({side,top}){const d=(x,a,b,r,k=1)=>{x.beginPath();x.ellipse(a,b,r*k,r,0,0,7);x.fill();};side(x=>{x.fillStyle='#fff';for(const q of[[.04,.60,.155],[-.62,.63,.105],[-1.335,.752,.070],[1.0,.712,.042]])d(x,...q);});
  top(x=>{x.fillStyle='#fff';for(const m of[-1,1])for(const[a,b,r,k]of[[1.62,.25,.115,1.3],[2.10,.17,.085,1.33],[-.05,.22,.125,1.05],[-.62,.24,.135,1.05],[-2.42,.27,.085,1.35]])d(x,a,b*m,r,k);});},
 /* flowers as people painted them on their vans */
 flo({side,top}){const C=['#fff7e6','#ff7fa8','#ffd23f','#3fc1c9','#ff8f3f','#b07cf0'],M=['#ffb81f','#fff3d6','#ff5f7a','#fff3d6','#7a3cc8','#ffd23f'];
  const f=(x,a,b,r,c,n=7,t=0,k=1)=>{x.save();x.translate(a,b);x.scale(k,1);x.rotate(t);x.fillStyle=C[c];for(let i=0;i<n;i++){x.save();x.rotate(i*6.2832/n);x.beginPath();const w=r*2.15/n+r*.06;x.moveTo(r*.12,0);x.bezierCurveTo(r*.35,-w*1.15,r*1.02,-w*1.1,r,0);x.bezierCurveTo(r*1.02,w*1.1,r*.35,w*1.15,r*.12,0);x.fill();x.restore();}
    x.fillStyle=M[c];x.beginPath();x.arc(0,0,r*.31,0,7);x.fill();x.restore();},leaf=(x,a,b,r,t,k=1)=>{x.save();x.translate(a,b);x.scale(k,1);x.rotate(t);x.fillStyle='#3f9a55';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(r*.5,-r*.42,r,0);x.quadraticCurveTo(r*.5,r*.42,0,0);x.fill();x.restore();};
  side(x=>{for(const q of[[-.10,.47,.17,2.6],[.17,.70,.13,.5],[-.72,.60,.10,3.6],[-1.40,.70,.08,3.9]])leaf(x,...q);for(const q of[[.02,.595,.165,0,8,.2],[.285,.715,.072,1,6,.4],[-.235,.50,.092,2,7,0],[-.30,.715,.055,3,6,.7],[.245,.455,.058,4,6,.1],[-.63,.66,.105,1,7,.3],[-.80,.80,.050,2,6,0],[-1.34,.752,.070,3,7,.2],[-.93,.620,.040,0,6,.5],[1.0,.712,.044,2,7,.1],[.62,.62,.052,5,6,.2]])f(x,...q);});
  top(x=>{for(const[a,b,r,t]of[[1.50,.14,.13,.4],[1.98,-.05,.14,3.6],[-.30,.05,.15,.8],[-.82,.27,.13,3.0]])leaf(x,a,b,r,t,1.2);for(const[a,b,r,c,n,t,k]of[[1.63,.255,.125,0,8,.1,1.3],[1.50,-.27,.085,2,7,.2,1.3],[1.93,-.185,.130,1,7,.3,1.33],[2.10,.165,.080,3,7,0,1.33],[2.36,-.10,.050,4,6,.2,1.35],[1.42,.02,.045,5,6,.2,1.25],
    [-.06,.20,.155,3,8,.2,1.03],[.16,-.20,.100,4,7,.1,1.1],[-.36,-.17,.135,0,8,.3,1],[-.74,.20,.145,1,8,.1,1.05],[-.80,-.25,.080,2,7,0,1.08],[-.42,.33,.060,5,6,.3,1],[-1.84,.38,.060,2,7,.1,1.3],[-1.86,-.37,.075,0,7,.1,1.3],[-2.52,.24,.080,1,7,.3,1.35],[-2.40,-.27,.070,3,7,.1,1.35]])f(x,a,b,r,c,n,t,k);});},
 /* a taxi: a band of chequers along the doors and round the back */
 chk({side}){side(x=>{const y0=.668,a=.042;for(let j=0;j<3;j++)for(let i=0;i<40;i++){const z=.42-a*(i+1);if(z<-1.02)break;x.fillStyle=(i+j)&1?'#f7f4ea':'#141416';x.fillRect(z-.0006,y0+j*a-.0006,a+.0012,a+.0012);}x.fillStyle='#141416';for(const y of[y0-.012,y0+a*3+.005])x.fillRect(-1.02+a*.24,y,1.44-a*.24,.007);});},
 /* flames: tongues licking backwards, [where it starts and ends, how far forward its notch is, its tip], round notches between them */
 fla({side,top}){const go=(x,z0,T,g0,g1,w)=>{x.beginPath();x.moveTo(z0,T[0][0]);T.forEach(([a,b,zn,zt,yt],i)=>{const L=zn-zt,u=Math.sign(a-b),n=T[i+1];x.lineTo(zn,a);x.bezierCurveTo(zn-L*.42,a+u*.012,zt+L*.46,yt+u*.030,zt,yt);x.bezierCurveTo(zt+L*.34,yt-u*.004,zn-L*.46,b-u*.016,zn,b);if(n){const r=1.35*Math.abs(b-n[0])+.05;x.bezierCurveTo(zn+r,b+u*.012,n[2]+r,n[0]-u*.012,n[2],n[0]);}});x.lineTo(z0,T[T.length-1][1]);x.closePath();
   const g=x.createLinearGradient(g0,0,g1,0);g.addColorStop(0,'#fff27a');g.addColorStop(.28,'#ffc21f');g.addColorStop(.60,'#ff7a12');g.addColorStop(1,'#e01f12');x.lineJoin='round';x.lineWidth=w*2;x.strokeStyle='#8fd8ff';x.stroke();x.fillStyle=g;x.fill();};
  side(x=>go(x,1.0,[[.842,.752,.34,-.22,.800],[.712,.600,.22,-.70,.715],[.560,.470,.30,-.26,.545],[.430,.340,.24,-.62,.440]],.72,-.62,.0065));
  top(x=>{const h=[[.55,.41,1.74,1.40,.44],[.375,.255,1.84,1.26,.33],[.215,.095,1.98,1.52,.135]];go(x,3.0,[...h,[.055,-.055,2.06,1.36,0],...[...h].reverse().map(([a,b,n,t,y])=>[-b,-a,n,t,-y])],2.45,1.36,.008);});}};
/* the picture k as a texture: empty at first and drawn a little a frame; at once for the pictures in the panel (STY.shot) */
const TODO=new Map();
function art(k){let t=CARG.art.get(k);const now=typeof STY!=='undefined'&&STY.shot;if(!t){t=new THREE.DataTexture(new Uint8Array(4),1,1);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;CARG.art.set(k,t);if(!ART[k])return t;const it=draw(k,t);TODO.set(k,it);if(!now)work(it);}if(now&&TODO.has(k))run(TODO.get(k));return t;}
function*draw(k,t){const W=2048,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),part=(y0,h,m)=>f=>{x.save();x.beginPath();x.rect(0,y0,W,h);x.clip();x.setTransform(...m);f(x);x.restore();};ART[k]({side:part(375,649,[500,0,0,500,1050,274]),top:part(0,373,[1000/3,0,0,374/1.24,3100/3,187])});yield;
 /* a dot that is half covered holds half the light of its colour: no dark rims, near or far */const D=new Uint8Array(W*H*4),L=v=>v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
 for(let y=0;y<H;y+=32){const d=x.getImageData(0,y,W,32).data;for(let i=3;i<d.length;i+=4){const a=d[i];if(a&&a<255)for(let j=i-3;j<i;j++){const v=L(d[j]/255)*a/255;d[j]=Math.round(255*(v<.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055));}else if(!a)d[i-3]=d[i-2]=d[i-1]=0;}D.set(d,y*W*4);yield;}
 t.dispose();t.image={data:D,width:W,height:H};t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;TODO.delete(k);}
/* ---- a look ---- the rows of its panel (styled, at the end of this file) → m {material: a row as in CAR_M}, on: the choices of parts that are there, c2: the second colour, art: what's painted on.
   Finishes by name, or numbers for colours (tests); nothing at all = the user's own car */
const FINE={chrome:[.08,1],steel:[.30,1],brass:[.20,1],gold:[.15,1],copper:[.20,1],gunm:[.32,1]},ON={taxi:['taxi'],rack:['rack'],bag:['rack','bag'],surf:['rack','surf']};
function carLook(o){o=o||{};if(o.on)return o;const col=(x,d)=>typeof x==='number'?x:x&&typeof DFIN!=='undefined'&&DFIN[x]?DFIN[x].c:d,mul=(c,k)=>c3.setHex(c).multiplyScalar(k).getHex(),
 p=o.m?.paint?.[0]??col(o.p,0xf26410),q=col(o.q,0xf0e3c4),s=col(o.i,0x3a2b21),two=o.d==='top'||o.d==='wing',k=ART[o.d]||o.d==='top'?9:0,m={paint:[p,.15,0,0,k],wing:[o.d==='wing'?q:p,.15,0,0,o.d==='flo'||o.d==='dot'?9:0],inpaint:[p===0xf26410?0xe25a0e:mul(p,.86),.22,0],steel:[two?q:p,.20,0],leather:[s,.46,0,0,3],pleat:[s,.46,0,0,8],card:[s,.52,0,0,7],piping:[s===0x3a2b21?0x171210:mul(s,.35),.4,0]};
 if(o.t&&o.t!=='chrome')m.chrome=FINE[o.t]?[col(o.t,0xe9edf0),...FINE[o.t]]:[col(o.t,0x18181b),.32,0];if(o.y==='wht')m.tyre=[0x1b1b1e,.86,0,0,10];m.board2=[p===0xf0e3c4||p===0xf4f3ee?0x2fa7a0:p,.16,0];/* a car of a story: materials of its own */if(o.m)Object.assign(m,o.m);if(k&&!m.paint[4])m.paint=[...m.paint.slice(0,3),0,k];
 return{m,c2:q,art:k?o.d:'',on:[o.w==='cap'?'cap':'lat',...(ON[o.r]||[]),...(o.v==='yes'?['visor']:[]),...(o.o&&o.o!=='no'?[o.o]:[])]};}
window.carLook=carLook;
/* ---- the materials of a car: solid, glass, ink, and the one that casts its shadow. Its lamps (uGl) and parts (uPM) are its own; the shaders are the same for all cars ---- */
const HEAD=`attribute vec4 aPt;uniform mat4 uPM[${CARP.length}];
`,TURN=`transformed=(carM*vec4(transformed,1.)).xyz;`;
/* vRM: how rough, how metal, how much it faces sideways, which fine pattern · vCl: colour and shade (glass: how thick) · vGw: how bright its lamp is · vCv: covered (1; .6 in the boot and the engine bay: never snow, but daylight) · vOp: where on the car at rest */
const VARS='varying vec4 vRM,vCl;varying float vGw,vCv;varying vec3 vOp,vUv3;\n';
/* the reflection's own piece of shader stands long before main and needs these: they go right in front of it */
const lib0=VARS+`float carEd=.45,carEs=.45,carMe=0.,carK=0.;vec3 carSC;
vec3 carGrey(vec3 c,float k){return mix(vec3(dot(c,vec3(.25,.60,.15))),c,k);}
`,lib=`float carN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.)))*43758.5453),k=fract(sin(vec4(1.,58.,114.,171.)+dot(i,vec3(1.,57.,113.)))*43758.5453);h=mix(h,k,f.x);return mix(mix(h.x,h.y,f.y),mix(h.z,h.w,f.y),f.z);}
/* how high (metres) the fine pattern stands, and what it does to the colour */
float carH=0.,carD=1.;
void carPat(float k,float f){
 if(k>8.5&&k<9.5)return;if(k>10.5){float q=1.-smoothstep(.002,.010,f),a=carN(vec3(vOp.xy*150.,vOp.z*5.)),b=carN(vec3(vOp.xy*420.+7.,vOp.z*9.));carD=mix(.92,(.62+.50*a)*(1.-.35*smoothstep(.62,.86,b)),q);return;}float ww=0.;if(k>9.5){k=6.;ww=1.;}
 if(k<1.5){float a=vOp.x*503.;carH=.0011*sin(a);carH*=1.-smoothstep(.002,.006,f);}
 else if(k<2.5){carH=.0007*sin(vOp.y*900.)*(1.-smoothstep(.001,.0035,f));}
 else if(k<3.5){float q=1.-smoothstep(.0006,.0022,f);if(q>0.)carH=.00022*q*carN(vOp*620.);}
 else if(k<4.5){float q=1.-smoothstep(.001,.005,f);if(q>0.){float a=carN(vOp*420.);carH=.0012*q*a;carD=mix(1.,.72+.5*a,q);}}
 else if(k<5.5){vec3 u=abs(cross(dFdx(vOp),dFdy(vOp)));vec2 a=fract((u.x>u.y?vOp.zy:vOp.xz)*90.)-.5;float q=1.-smoothstep(.0012,.004,f);carD=1.-.45*q*smoothstep(.16,.08,length(a));}
 else if(k<6.5){float r=length(vOp.yz),t=atan(vOp.y,vOp.z)*7.0028,s=abs(vOp.x),q=1.-smoothstep(.003,.011,f),w=s<.021?0.:s<.054?1.:2.,u=fract(t+w*.5+vOp.x*(w==1.?-7.:7.)),d=min(min(abs(s-.021),abs(s-.054)),min(u,1.-u)*.045),g=smoothstep(.0045,.0020,d)*smoothstep(.293,.300,r);
  carH=-.0045*g*q;carD=1.-.72*g*q;if(r<.293){float e=smoothstep(.0035,.0015,abs(r-.274))+smoothstep(.0035,.0015,abs(r-.222));carH=.0016*e*q;if(ww>.5){float o=max(f,.0004);carD=mix(carD,66.,smoothstep(-o,o,r-.2085)*smoothstep(o,-o,r-.2655));}}}
 else{float q=1.-smoothstep(.0012,.006,f),g=1.-smoothstep(.0006,.0022,f);
  if(k<7.5){float y=vOp.y,w=smoothstep(.499,.503,y)*smoothstep(.747,.743,y),a=abs(sin(vOp.z*98.17)),s=smoothstep(.0024,.0008,abs(y-.4985))+smoothstep(.0024,.0008,abs(y-.7475)),t=(smoothstep(.0012,.0005,abs(y-.4910))+smoothstep(.0012,.0005,abs(y-.7550)))*smoothstep(.16,.24,abs(fract(vOp.z*118.)-.5))*g;
   carH=q*(.0030*sqrt(a)*w-.0012*s);carD=mix(1.-.5*q*(w*smoothstep(.34,.0,a)+s*.8),6.5,t);}
  else{float a=abs(sin(vOp.x*104.72));carH=.0036*sqrt(a)*q;carD=1.-.55*q*smoothstep(.34,.0,a);}
  if(g>0.)carH+=.00020*g*carN(vOp*620.);}}
vec3 carBump(vec3 n,float h){vec3 p=-vViewPosition,X=dFdx(p),Y=dFdy(p),a=cross(Y,n),b=cross(n,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}
`;
const paint=`/* what's painted on it: rgb already times how much of it covers. uC2: the second colour and what is painted (1 all above the chrome strip, 2 the picture uDc, 3 the picture and a number on the doors) */
uniform sampler2D uDc;uniform vec4 uC2;
float carBelt(vec3 p){float z=clamp(p.z,-1.45,.5),y=.878813+z*(-.028659+z*(-.009679+z*(.006914-z*.002444))),x=abs(p.x);return y+.30*smoothstep(.415,.52,p.z)+(.115*smoothstep(.68,.50,x))*smoothstep(-1.10,-1.24,p.z);}
vec4 carArt(vec3 X,vec3 Y){if(uC2.w<1.5){float a=clamp((vOp.y-carBelt(vOp))/(fwidth(vOp.y)+fwidth(vOp.z)*.12+1e-5)+.5,0.,1.);return vec4(uC2.rgb*a,a);}
 vec4 c;if(vRM.z>.5){vec2 k=vec2(1./4.096,.6348/1.30);c=textureGrad(uDc,(vOp.zy-vec2(-2.10,.20))*k+vec2(0.,.3652),X.zy*k,Y.zy*k);}
 else{/* from above: along the car the way is z and how far it goes down */float s=clamp((vOp.z+.36)*4.,-1.,1.);vec2 k=vec2(1./6.144,.3652/1.24);c=textureGrad(uDc,vec2(vOp.z+s*(1.467-vOp.y)+3.10,vOp.x+.62)*k,vec2(X.z-s*X.y,X.x)*k,vec2(Y.z-s*Y.y,Y.x)*k);}
 c.rgb*=uC2.rgb;if(uC2.w>2.5&&vRM.z>.5){vec2 q=(vOp.zy-vec2(.005,.590))/.172;q.x*=vOp.x>0.?-1.:1.;float r=length(q),w=fwidth(r);if(r<1.+w){vec2 k=vec2(.1215,.1215);float a=clamp((1.-r)/w+.5,0.,1.);vec3 t=textureGrad(map,vec2(.875)+q*k,(X.zy*vec2(vOp.x>0.?-1.:1.,1.))/.172*k,(Y.zy*vec2(vOp.x>0.?-1.:1.,1.))/.172*k).rgb;c=mix(c,vec4(t,1.),a);}}
 return c;}
`;
const WCS=`const vec3 carWC[4]=vec3[4](${CARM.wheel.map(([x,z])=>`vec3(${x.toFixed(3)},${CARM.r.toFixed(3)},${z.toFixed(3)})`).join()});
`;
function dress(m,Q,glass){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,Q);sh.vertexShader=(HEAD+VARS+'uniform float uGl['+GLOW.length+'];uniform highp sampler2D uMt;\n'+WCS+sh.vertexShader).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nint carI=int(aPt.x+.5);mat4 carM=uPM[carI];vec3 carN=objectNormal;objectNormal=mat3(carM)*objectNormal;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n'+TURN+`{int f=int(aPt.y+.5),k=int(aPt.z+.5);vec4 r=texelFetch(uMt,ivec2(k,1),0);vCl=texelFetch(uMt,ivec2(k,0),0);${glass?'vCl.rgb*=aPt.w/255.;':'vCl.a=aPt.w/255.;'}vRM=vec4(r.xy,abs(carN.x)/(abs(carN.x)+length(carN.yz)),(f&32)!=0?2.:r.w);vGw=uGl[(f>>1)&15];vCv=f>63?.6:float(f&1);}
vOp=position;if(carI>4&&carI<9)vOp-=carWC[carI-5];{vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;vUv3=(viewMatrix*vec4(length(q)>9.?normalize(q):vec3(0.,1.,0.),0.)).xyz;}`);
  const env=THREE.ShaderChunk.envmap_physical_pars_fragment.split('envMapIntensity');let e=env[0];for(let i=1;i<env.length;i++)e+=(/getIBLIrradiance[^}]*$/.test(e)?'carEd':'carEs')+env[i];
  /* the ground's green stays out of the chrome (and mostly out of the paint): what it mirrors from below is silver */e=e.replace(/return envMapColor\.rgb \* carEs;/,'float carU=smoothstep(-.15,.4,dot(normalize(vUv3),reflect(-viewDir,normal)));return carGrey(envMapColor.rgb,mix(mix(.4,.08,carMe),mix(.9,.6,carMe),carU))*carEs*mix(mix(1.,1.45,carMe),1.,carU);');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',(glass?'':paint)+lib+'void main() {').replace('#include <envmap_physical_pars_fragment>',lib0+e).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 X=dFdx(vOp),Y=dFdy(vOp),w=abs(X)+abs(Y);carK=floor(vRM.w+.5);${glass?'diffuseColor*=vCl;':`vec3 c=vCl.rgb;if(carK>8.5&&carK<9.5&&!gl_FrontFacing)c*=.04;/* the back of painted steel shows only through seams: a shadow there */else if(carK>8.5&&carK<9.5&&uC2.w>.5&&vCv<.5){vec4 a=carArt(X,Y);c=c*(1.-a.a)+a.rgb;}diffuseColor.rgb*=c*vCl.a;`}if(carK>.5){carPat(carK,max(w.x,max(w.y,w.z)));diffuseColor.rgb*=carD;}}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=vRM.y;carEs=metalnessFactor>.5?1.:roughnessFactor<.3?1.05:.45;carEd=metalnessFactor>.5?.9:.45;carMe=metalnessFactor>.5?1.:0.;`)
   /* the game's second light comes from the side away from the sun, so from below the horizon: it brightens the shaded side, but shiny paint must not mirror it as a white patch */
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('vSnS<.5','vSnS+vCv<.5').replace(/(DirectionalLight directionalLight;[\s\S]*?)(RE_Direct\([^;]*;)/,'$1carSC=material.specularColor;if(UNROLLED_LOOP_INDEX>0)material.specularColor*=.10;\n#if NUM_DIR_LIGHT_SHADOWS == 0\ndirectLight.color*=1.-.7*vCv;\n#endif\n$2material.specularColor=carSC;'))
   .replace('#include <lights_fragment_end>','{float k=vCv>.5?.10:.5;irradiance=carGrey(irradiance,k);iblIrradiance=carGrey(iblIrradiance,k);}\n#include <lights_fragment_end>')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(carK>.5)normal=carBump(normal,carH);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGw;'+(glass?'diffuseColor.a=min(1.,diffuseColor.a+vGw*.12);':''));};
 m.customProgramCacheKey=()=>'car7'+(glass?'g':'');m.userData.envSet=1;m.envMapIntensity=1;return m;}
function mats(Q){const o=dress(new THREE.MeshStandardMaterial({map:sheet(),side:THREE.DoubleSide,shadowSide:THREE.BackSide,roughness:1,metalness:0}),Q),g=dress(new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:1,metalness:0}),Q,1);o.name='car_body';g.name='car_glass';g.forceSinglePass=true;
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=sh=>{sh.uniforms.uPM=Q.uPM;sh.vertexShader=(HEAD+sh.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nmat4 carM=uPM[int(aPt.x+.5)];'+TURN);};d.customProgramCacheKey=()=>'car3d';
 const k=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0055},uPM:Q.uPM},vertexShader:HEAD+'uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*uPM[int(aPt.x+.5)]*vec4(position+normalize(normal)*uW*aPt.w/255.,1.);}',fragmentShader:TOOL_INK.fragmentShader});return{o,g,d,k};}
/* the colours of a look, two numbers' rows a material: what the shader reads as uMt. m[material] = [colour, rough, metal, lamp, pattern] in place of CAR_M's; the last two are glass from far away */
const c3=new THREE.Color();
function tint(m){const key=JSON.stringify(m);let t=CARG.pal.get(key);if(t)return t;const N=64,a=new Float32Array(N*8);[...CARG.f.mats,'glass','lens'].forEach((k,i)=>{const see=i<CARG.f.mats.length&&GLASS[k],r=see?[see[0],.04,0]:i>=CARG.f.mats.length?FAR[k]:m[k]||CAR_M[k]||CAR_M[k.replace(/[FR]$/,'')]||CAR_M.dark;c3.setHex(r[0]);a.set([c3.r,c3.g,c3.b,see?see[1]:1],i*4);a.set([r[1],r[2],0,r[4]||(k==='paint'||k==='wing'?9:0)],(N+i)*4);});
 t=new THREE.DataTexture(a,N,2,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;if(CARG.pal.size>30)CARG.pal.delete(CARG.pal.keys().next().value);CARG.pal.set(key,t);return t;}
/* what you bump into (itemHull, 11): the outline of the shut car between ankle and head height, worked out once */
function hull(){if(CARG.hull)return CARG.hull;const E=whole(1).o,P=E.at.position.array,s=new Float64Array(16).fill(-1e9);let r=0;for(const[,t,a,b]of E.runs)if(!t)for(let j=a,i;j<b;j++)if(i=E.X[j]*3,P[i+1]>.10&&P[i+1]<1.6)for(let d=0;d<16;d++)s[d]=Math.max(s[d],P[i]*HULL_D[d][0]+P[i+2]*HULL_D[d][1]);for(const x of s)r=Math.max(r,x);return CARG.hull={s,r};}
/* one car: C.P are Groups with nothing in them, moved by C.set and whoever holds the car; turn() hands them to the shader */
const _a=new M4(),_b=new M4(),NO=()=>{};
/* the paper lantern: a pendulum that feels how the car moves and leans */
const _p=new V(),_v=new V(),_u=new V(),_q=new THREE.Quaternion();
function lantern(g,C){const S=C.sw||(C.sw={x:0,z:0,vx:0,vz:0,p:new V(),v:new V(),t:0}),now=performance.now()/1e3,dt=now-S.t;if(dt<.005)return;S.t=now;_p.setFromMatrixPosition(g.matrixWorld);if(dt>.3){S.p.copy(_p);S.v.set(0,0,0);return;}
 _v.subVectors(_p,S.p).divideScalar(dt);S.p.copy(_p);_u.copy(_p);if(_u.length()>9)_u.normalize();else _u.set(0,1,0);_u.multiplyScalar(-9.8);const a=_v.clone().sub(S.v).divideScalar(dt);if(a.length()<60)_u.addScaledVector(a.clampLength(0,14),-1);S.v.copy(_v);
 _u.applyQuaternion(_q.setFromRotationMatrix(_b.extractRotation(g.matrixWorld)).invert());const tx=Math.atan2(-_u.z,Math.max(1,-_u.y)),tz=Math.atan2(_u.x,Math.max(1,-_u.y)),n=Math.ceil(dt/.016),h=dt/n;for(let i=0;i<n;i++){S.vx+=((tx-S.x)*58-S.vx*1.3)*h;S.vz+=((tz-S.z)*58-S.vz*1.3)*h;S.x+=S.vx*h;S.z+=S.vz*h;}
 for(const k of['x','z'])if(Math.abs(S[k])>1.1){S[k]=Math.sign(S[k])*1.1;S['v'+k]*=-.3;}C.P.lant.rotation.set(S.x,0,S.z);}
const at=(q,g,o)=>{q.updateMatrix();o.copy(q.matrix);while((q=q.parent)&&q!==g){q.updateMatrix();o.premultiply(q.matrix);}return o;};
function real(g,C){const L=C.look,m=L.m,on=L.on,P=C.P,Q={uGl:{value:C.gl=new Float32Array(GLOW.length)},uPM:{value:new Float32Array(CARP.length*16)},uMt:{value:tint(m)},uDc:{value:art(L.art)},uC2:{value:new THREE.Vector4(1,1,1,0)}};{const k=L.art==='top'?1:L.art==='str'?3:L.art?2:0;if(k){c3.setHex(k===2&&L.art!=='dot'?0xffffff:L.c2);Q.uC2.value.set(c3.r,c3.g,c3.b,k);}}
 for(const o of[...g.children])if(!Object.values(P).includes(o))g.remove(o);for(const n in P)for(const o of[...P[n].children])if(!Object.values(P).includes(o))P[n].remove(o);
 if(typeof STY!=='undefined'&&STY.thin){/* far copies of a planet: plain colours, no shader of its own */const E=pick(2,'o',on),q=new THREE.BufferGeometry(),A=E.attributes.aPt.array,X=E.attributes.position.array,n=A.length/4,c=new Float32Array(n*3),T=tint(m).image.data;c3.setHex(L.c2);const two=L.art==='top'?[c3.r,c3.g,c3.b]:null;for(let i=0;i<n;i++){const k=A[i*4+2],v=two&&T[(64+k)*4+3]===9&&X[i*3+1]>.88&&X[i*3+2]<.5?two:null;for(let j=0;j<3;j++)c[i*3+j]=(v?v[j]:T[k*4+j])*A[i*4+3]/255;}
  q.setAttribute('position',E.attributes.position.clone());q.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from({length:n*3},(_,i)=>E.attributes.normal.array[i]/32767),3));q.setAttribute('color',new THREE.BufferAttribute(c,3));q.setIndex(E.index.clone());g.add(new THREE.Mesh(q,CARG.thin||(CARG.thin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35}))));C.lod=NO;C.real=1;return;}
 const M=mats(Q),turn=C.turn=()=>{for(let i=0;i<CARP.length;i++){const q=P[CARP[i]];if(q)at(q,g,_a).multiply(C.rest[CARP[i]]);else _a.identity();_a.toArray(Q.uPM.value,i*16);}};turn();
 const D=[null,null,null],hit=new THREE.Mesh(pick(2,'o',on),M.o),put=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.raycast=NO;m.matrixAutoUpdate=false;return m;};
 const make=l=>{const o=put(pick(l,'o',on),M.o),r=[o],n=o.geometry.userData.n;o.name='car';o.castShadow=o.receiveShadow=true;o.customDepthMaterial=M.d;o.onBeforeShadow=turn;o.onBeforeRender=()=>{if(!l)lantern(g,C);turn();o.geometry.setDrawRange(0,n[C.now.hood||C.now.lid?2:C.close?1:0]);};o.raycast=(rc,h)=>{hit.matrixWorld.copy(o.matrixWorld);const n=h.length;hit.raycast(rc,h);for(let i=n;i<h.length;i++)h[i].object=o;};
  if(l<2){const k=C.inkM||(C.inkM=put(pick(1,'k',on),M.k));k.userData.ink=1;r.push(k);const q=pick(l,'g',on);if(q){const m=put(q,M.g);m.name='car_glass';m.renderOrder=2;r.push(m);}}return r;};
 C.lod=l=>{if(C.l===l)return;if(C.l>=0)for(const m of D[C.l])g.remove(m);C.l=l;for(const m of D[l]||(D[l]=make(l))){g.add(m);m.matrixWorld.copy(g.matrixWorld);}};C.lod(0);
 /* which detail: by how far your eye is, looked at when it's drawn */{const q=new V(),b=new THREE.Mesh(CARG.dot||(CARG.dot=(()=>{/* one point in the middle of the car, drawn whenever the car could be in sight: it counts in nobody's box */const d=new THREE.BufferGeometry();d.setAttribute('position',new THREE.Float32BufferAttribute([0,.7,0,0,.7,0,0,.7,0],3));d.boundingSphere=new THREE.Sphere(new V(0,.7,0),2.3);return d;})()),CARG.dotM||(CARG.dotM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})));b.raycast=NO;b.userData.noShadow=b.userData.ink=b.userData.fine=1;b.renderOrder=-9;b.onBeforeRender=(r,sc,cam)=>{if(cam!==camera)return;if(C.hold!=null){C.close=!C.hold;return;}const d=q.setFromMatrixPosition(g.matrixWorld).distanceTo(cam.position)*(cam.fov||60)/60,n=C.l;C.close=d<(C.close?6:5);C.lod(d<(n<1?14:12)?0:d<(n<2?42:38)?1:2);};g.add(b);C.eye=b;}
 if(typeof HULL_D!=='undefined')g.userData.zxHull=hull();C.real=1;}
window.carReal=(g,C)=>{if(CARG.ok)real(g,C);else{CARG.wait.push(()=>{real(g,C);C.set(C.now);});get();}};
const WA=new V(...CARM.wip.ax).normalize(),GEARS={n:[0,0],1:[1,1],2:[1,-1],3:[-.7,1],4:[-.7,-1],r:[1.5,-1]};
window.carNew=function(look){const g=carStandIn(look=carLook(look)),C=g.userData.car,s0=C.set,P=C.P;C.now={};C.gl=null;C.l=-1;
 for(const n in P)if(P[n].isMesh){const m=P[n],q=P[n]=new THREE.Group();q.position.copy(m.position);g.add(q);m.position.set(0,0,0);q.add(m);}for(const[n,p]of[['needle',CARM.dial],['wipL',CARM.wip.l],['wipR',CARM.wip.r],['belt',CARM.belt],['lant',CARM.lant],...[0,1,2,3].map(i=>['si'+i,i<2?[i?-.52:.52,.79,1.25]:CARM.lamp.r[i-2]]),['dome',CARM.dome]]){const q=P[n]=new THREE.Group();q.position.set(...p);g.add(q);}
 C.rest={};for(const n of CARP)if(P[n])C.rest[n]=at(P[n],g,new M4()).invert();
 C.set=o=>{Object.assign(C.now,o);s0(o);const n=C.now,p=P,w=(n.wip||0)*CARM.wip.a;p.needle.rotation.z=(-135+270*Math.min(150,Math.abs(n.kmh||0))/140)*Math.PI/180;for(const q of[p.wipL,p.wipR])q.quaternion.setFromAxisAngle(WA,w);if(n.belt!==undefined)p.belt.rotation.z=n.belt;
  if(n.gear){const v=Array.isArray(n.gear)?n.gear:GEARS[n.gear]||[0,0];p.gear.rotation.set(v[1]*.20,0,-v[0]*.16);}
  const G=C.gl;if(!G)return;const l=n.lights||0;G[1]=l>1?3.2:l>0?.35:0;G[2]=l?1:0;G[3]=(l?.7:0)+(n.stop?2.4:0);G[4]=n.left?2.6:0;G[5]=n.right?2.6:0;G[6]=n.rev?2.2:0;G[7]=n.dome?1.4:0;G[8]=l?.7:0;};
 carReal(g,C);return g;};
}
var carModel=window.carNew;window.CAR_REAL=1;
/* the item: Build → House → Cars. It stands on open ground or on a lot; right click gets in (13zy-car-cabin.js) */
{const icon={configurable:true,enumerable:true,get(){return imgUri('ic_beetle');},set(){}},it={id:'beetle',name:'Escarabajo',cat:'home',th:'earth',price:12000,make(rec){return carModel(rec&&rec.lk||{});}};
 /* players get it once the real model stands in for the boxes: window.CAR_REAL, set by carModel's file */if(!DEV_BUILD&&!window.CAR_REAL)it.hide=1;ITEMS.push(it);ITEM_BY.beetle=it;RAD.beetle=1.9;Object.defineProperty(it,'icon',icon);
 if(!it.hide){const i=BROOMS.house.findIndex(r=>r[0]==='rockets');BROOMS.house.splice(i+1,0,['cars','Cars',['beetle']]);}
 /* its looks: the panel, the choosing and the saving are styled()'s (12w8b), the drawing is the car's own (carLook above). The first style is the user's own car, exactly as on their photo: never change it. A new one: a line in styles; a new row: here and in carLook */
 if(typeof styled==='function'){for(const[id,n,c]of[['cbor','Escarabajo orange',0xf26410],['cbcr','Cream paint',0xf0e3c4],['cbsu','Sunflower paint',0xf6b91c],['cbto','Tomato paint',0xd8301c]])finAdd(id,n,'e',c);finAdd('cbse','Dark brown leather','e',0x3a2b21,{r:.46,tx:[.36,'leather'],n:.9});
  const PAINT='cbor,cbcr,cbsu,cbto,ENA';
  styled('beetle',{build(){},ready(){CARG.get();return!!CARG.ok;},
   fins:[['p','Paint',PAINT,'cbor'],['d','Painted on it',{no:'Nothing',top:'Two colours',wing:'Other wings',str:'Stripes',dot:'Dots',flo:'Flowers',fla:'Flames',chk:'Chequers'},'no',1],['q','Second colour',PAINT,'cbcr'],['w','Wheels',{lat:'Lattice',cap:'Hub caps'},'lat',1],['y','Tyres',{blk:'Black',wht:'White walls'},'blk',1],
    ['r','On the roof',{no:'Nothing',rack:'Roof rack',bag:'Suitcases',surf:'Surfboard',taxi:'Taxi sign'},'no',1],['v','Sun visor',{no:'No',yes:'Yes'},'no',1],['o','On the bonnet',{no:'Nothing',pla:'Planet',rok:'Rocket',duk:'Duck'},'no',1],
    ['t','Trim','chrome,steel,brass,gold,copper,gunm,enblk','chrome'],['i','Seats','cbse,LEA','cbse']],
   styles:[{id:'own',name:'Original'},{id:'two',name:'Two-tone',d:{p:'cbto',d:'top',q:'cbcr',w:'cap',y:'wht',i:'lecre'}},{id:'mint',name:'Mint and cream',d:{p:'cbcr',d:'wing',q:'enmin',w:'cap',y:'wht',i:'letan'}},{id:'flo',name:'Flower power',d:{p:'ensky',d:'flo',w:'cap'}},
    {id:'surf',name:'Surfer',d:{p:'ensky',d:'top',q:'cbcr',w:'cap',y:'wht',r:'surf',i:'lecre'}},{id:'trip',name:'Road trip',d:{p:'enmin',w:'cap',r:'bag',v:'yes',o:'pla',i:'letan'}},
    {id:'taxi',name:'Taxi',d:{p:'cbsu',d:'chk',w:'cap',r:'taxi',i:'leblk'}},{id:'race',name:'Racer',d:{p:'enwht',d:'str',q:'enblu',i:'leblk'}},{id:'bug',name:'Ladybird',d:{p:'enred',d:'dot',q:'enblk',t:'enblk',i:'leblk'}},{id:'rod',name:'Hot rod',d:{p:'enblk',d:'fla',w:'cap',i:'leoxb'}}]});
  it.make=rec=>carModel(rec&&rec.lk&&rec.lk.m?rec.lk:styLook(it,rec||null));Object.defineProperty(it,'icon',icon);}}
