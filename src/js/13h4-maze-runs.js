/* ---------- The Depths under the Maze (13h4 to 13h9): runs ----------
   In the camp at the landing (13h8) stands the Hatch. Under it lies one floor after another, each a small maze of its own, made from a seed. This file: the floors, how they look, going down
   and up, the bag, what's on the screen during a run. 13h5 what stands in the rooms, 13h6 relics, 13h7 monsters, 13h8 the camp, 13h9 the career.
   Everything the files share is in MZRN (functions) and MZRD (what is now): MZRD.on you're down there; MZRD.F the floor; MZRD.run the run.
   - A run (kept in the save, MZRN.S().run, from every hatch on): {d depth 1.., seed, rel {relic: how many}, bag {credits, mzamber, gold...}, hp, key, ...}. Faint and the bag is gone.
   - A floor is n x n cells in the middle of one face of the maze's own grid (state.mzrF = which; mazeNew keeps landmarks, landing and boss away from it, MZRface), so walls, monsters' ways, bumping into things and the
     dark map all work with the surface's code: MZ.open, MZ.mons... are put away (swapIn/swapOut) while you're below, and the floor's own stand in their place.
   - MZRN.gen(seed, depth, face) → F: {cells Set, open Set of open sides, rooms [{t type, a, b, w, h, cells}], doors [{e, c, n, k kind, open}], put [{k, c, ...}] what goes where, dist cells from the start}. Same seed, same floor.
     Every room but the start hangs on the rest by doors; a locked door never cuts off its own key: the hatch room has one door only.
   - Looks: MZR_TH, one a part (three floors): fog, tints, lamps, which wall pieces (MZXK kinds of 13zx-maze plus the r… ones drawn here), floor and ceiling picture. Under the ceiling there's no sun: its shadows aren't drawn at all (lightTick wrap).
   - Test: MZRN.go(depth) straight to a floor; MZRN.check(n) makes n floors and looks for mistakes. */
var MZRD={on:false,st:null,F:null,run:null,S:null,g:null,tr:null,lamp:{w:new THREE.Vector3(),d:0,L:[0xffc98a,5.5,11,0],k:'mzrlan'},lamps:[],anim:[],t:0,look:null},MZRN={};
/* which face of the grid the floors use: far from the landing, the boss and the Heart (-1: none, choose other places) */
function MZRface(land,boss){for(let f=0;f<6;f++){const n=MZ_FACES[f][0];if(n.angleTo(land)>.86&&n.angleTo(boss)>1.02&&Math.PI-n.angleTo(land)>.68)return f;}return-1;}
/* may a landmark stand here? */
function MZRfar(s,d,a=.64){return s.mzrF==null||MZ_FACES[s.mzrF][0].angleTo(d)>a;}
var MZR_TH=[
 {n:'Mossy Ruins',br:1.0,fog:0x16241a,fk:.030,am:0x9fc4a0,tint:[.98,1.06,.88],lamp:[0xffa050,6,12],wall:0xb4b8a4,w:['w00','w00','w10','w25','w40'],p:['p0','p1'],f:['f0','f1','f4','f5'],o:[['r0a',.34],['r0b',.20]],lk:'torch',ink:'#1b2417',fl:['#5d6351','#6b705c','#4e5644'],gr:'#3b4a2a',ce:'#4b5246'},
 {n:'Flooded Halls',br:0.9,fog:0x0d2630,fk:.034,am:0x86c4d4,tint:[.74,1.0,1.06],lamp:[0x6fe0e8,6,12],wall:0x92b2b4,w:['w00','w40','w51','w02'],p:['p0','p2'],f:['f1','f2'],o:[['r1a',.20],['r1b',.36]],lk:'r1l',ink:'#0e2329',fl:['#47666a','#557478','#3c585d'],gr:'#23484a',ce:'#3c5558',water:.17},
 {n:'Bones & Vines',br:1.0,fog:0x24160f,fk:.032,am:0xd8b48c,tint:[1.14,.98,.82],lamp:[0xff8a3c,6,12],wall:0xc0a88c,w:['w36','w00','w25','w02'],p:['p0','p3'],f:['f2','f5','f0'],o:[['r2a',.24],['r2b',.30]],lk:'r2l',ink:'#241710',fl:['#6b5844','#7a6650','#5a4938'],gr:'#4a3826',ce:'#54443a'},
 {n:'Clockwork',br:1.0,fog:0x20180e,fk:.026,am:0xe0c08c,tint:[1.10,.96,.76],lamp:[0xffc45c,6.5,12],wall:0xbca680,w:['w00','w73','w02'],p:['p2'],f:['r3f','f1'],o:[['r3a',.34],['r3b',.22]],lk:'r3l',ink:'#20170c',fl:['#6e5a3c','#806a46','#5c4a32'],gr:'#3c2f1e',ce:'#5a4a34'},
 {n:'Crystal Deep',br:0.75,fog:0x170f2e,fk:.030,am:0xa898f0,tint:[.86,.82,1.18],lamp:[0xa880ff,6.5,12],wall:0x9c94c4,w:['w00','w40','w25'],p:['p1','p3'],f:['f1','f2'],o:[['r4a',.36],['r4b',.26]],lk:'r4l',ink:'#140e26',fl:['#4a4568','#585278','#3e395a'],gr:'#2a2448',ce:'#3c3656'}];
{
const N=28,V3=THREE.Vector3,RM=THREE.MathUtils;
const S=()=>MZRN.S();
/* our corner of the save */
MZRN.S=()=>typeof PW!=='undefined'?PW.S('maze'):(profile.pwMaze||(profile.pwMaze={}));
MZRN.save=()=>{if(typeof PW!=='undefined')PW.save();else saveProfile();};
MZRN.part=d=>d>15?-1:Math.floor((d-1)/3);
/* below 15 every floor has some look, never the one above it */
MZRN.look=(d,ord)=>{const p=MZRN.part(d),i=p>=0?p:(Math.floor((d-16)/3)*2+1+(Math.floor((d-1)/15)))%5;return ord?ord[i]:i;};
/* no two runs alike. ord: which place comes when (five numbers, from the run's seed; the first one is never Clockwork or Crystal Deep, nor the one the last run began with: ls), once he has been down to 2; before that always from Mossy Ruins on.
   The next run's seed lies ready in the save (nx), so the Hatch can already show it */
MZRN.nx=()=>{const s=S();if(s.nx==null)s.nx=(Math.random()*4294967295)>>>0;return s.nx;};
MZRN.ord=seed=>{if((S().best||0)<2)return null;const r=mzRand((seed^0x51ed270b)>>>0);r();r();const f=[0,1,2].filter(i=>i!==(S().ls??0)),a=f[Math.floor(r()*f.length)],L=[0,1,2,3,4].filter(i=>i!==a);for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return[a,...L];};
/* twists: at a hatch there's the plain way down and one with a twist (run.tw, F.tw). cr, am: money and amber times this; mon: monsters; only: these only; ch: more chests; tr: traps; dark: no lamps */
MZRN.TW={gold:{n:'Gold rush',t:'Money ×2 · monsters ×1.5',cr:2,mon:1.5},dark:{n:'Lights out',t:'Amber ×3 · no lamps',am:3,dark:1},fry:{n:'Small fry',t:'Money ×1.5 · small monsters only, ×1.5',cr:1.5,mon:1.5,only:['runt','runt','runt']},traps:{n:'Booby traps',t:'2 more chests · more traps',ch:2,tr:2},calm:{n:'Quiet halls',t:'Monsters ×0.5 · money ×0.5',cr:.5,mon:.5}};
MZRN.twist=r=>{const d=r.d+1;if(d%3===0||(S().best||0)<2)return null;const K=Object.keys(MZRN.TW).filter(k=>k!==r.tw),q=mzRand((r.seed^(d*7368787))>>>0);q();q();return K[Math.floor(q()*K.length)];};
const TWI=()=>MZRD.on&&MZRD.F&&MZRN.TW[MZRD.F.tw]||0;MZRN.tw=TWI;
const cid=(f,i,j)=>f*N*N+i*N+j;
/* ================= a floor from its seed ================= */
MZRN.gen=(seed,d,f,o={})=>{for(let t=0;t<60;t++){const F=gen1((seed+t*7919)>>>0,d,f,o);if(F){F.seed0=seed;return F;}}throw new Error('no floor for '+seed+' '+d);};
function gen1(seed,d,f,o){const G=mzGrid(),rnd=mzRand((seed^(d*2654435761))>>>0);for(let i=0;i<5;i++)rnd();
  const n=Math.min(13,7+Math.floor((d-1)*.55)),i0=Math.floor((N-n)/2),pick=a=>a[Math.floor(rnd()*a.length)],guard=d%3===0,F={seed,d,f,n,i0,rnd,guard,look:MZRN.look(d,o.ord),tw:o.tw||null,cells:new Set(),open:new Set(),rooms:[],doors:[],put:[],used:new Set()};
  const C=(a,b)=>a<0||b<0||a>=n||b>=n?-1:cid(f,i0+a,i0+b),AB=c=>{const r=c%(N*N);return[Math.floor(r/N)-i0,r%N-i0];};F.C=C;F.AB=AB;const room=new Map();
  /* bites out of the corners, so it isn't always a square */
  const bite=new Set();if(n>7)for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])if(rnd()<.5){const w=1+Math.floor(rnd()*(n>10?3:2)),h=1+Math.floor(rnd()*(n>10?3:2));for(let a=0;a<w;a++)for(let b=0;b<h;b++)bite.add(C(x?n-1-a:a,y?n-1-b:b));}
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(!bite.has(C(a,b)))F.cells.add(C(a,b));
  const place=(t,w,h,ok)=>{for(let k=0;k<70;k++){const a=Math.floor(rnd()*(n-w+1)),b=Math.floor(rnd()*(n-h+1));let good=!ok||ok(a+(w-1)/2,b+(h-1)/2);for(let x=-1;x<=w&&good;x++)for(let y=-1;y<=h&&good;y++){const c=C(a+x,b+y),core=x>=0&&y>=0&&x<w&&y<h;if(core&&(c<0||!F.cells.has(c)))good=false;if(c>=0&&room.has(c))good=false;}if(!good)continue;const R={t,a,b,w,h,cells:[],doors:[]};for(let x=0;x<w;x++)for(let y=0;y<h;y++){const c=C(a+x,b+y);R.cells.push(c);room.set(c,R);}F.rooms.push(R);return R;}return null;};
  const m=(n-1)/2,far=(r,q)=>(a,b)=>Math.hypot(a-(r.a+(r.w-1)/2),b-(r.b+(r.h-1)/2))>=q;
  const st=place('start',2,2,(a,b)=>Math.max(Math.abs(a-m),Math.abs(b-m))>n*.28);if(!st)return null;
  const hw=2,ht=place('hatch',hw,hw,far(st,n*.62));if(!ht)return null;
  let hall=null;if(guard){hall=place('guard',Math.min(4,n-4),Math.min(4,n-4),far(st,n*.34))||place('guard',3,3);if(!hall)return null;}else if(d>=4&&(seed>>>5)%5<2){/* a mini boss lives here (13h9c) */hall=place('ambush',4,4,far(st,n*.3))||place('ambush',3,3);if(hall)F.mini=1;}else if(d>=2&&rnd()<.72)hall=place('ambush',3,3,far(st,n*.3));
  const kinds=['riddle','shrine','store','riddle','shrine','store'];for(let i=kinds.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]];}if(d===1)kinds[0]='riddle';const side=n<8?1:n<10?2:n<12?3:4;let ks=[...new Set(kinds)];for(let i=0;i<side;i++)place(ks[i%ks.length],2,rnd()<.4&&n>9?3:2);
  /* the corridors: a walk through every cell that's no room */
  const cor=[...F.cells].filter(c=>!room.has(c));if(!cor.length)return null;const seen=new Set(),nb=(c,s)=>{const q=G.nb[c*4+s];return F.cells.has(q)?q:-1;};{const c0=pick(cor),K=[c0];seen.add(c0);while(K.length){const c=K[K.length-1],o=[];for(let s=0;s<4;s++){const q=nb(c,s);if(q>=0&&!room.has(q)&&!seen.has(q))o.push(q);}if(!o.length){K.pop();continue;}
      /* it likes to go straight on: long corridors to see down, and for things that roll */const pv=K[K.length-2],str=pv==null?-1:o.find(q=>mzSideTo(c,q)===mzSideTo(pv,c)),q=str!=null&&str>=0&&rnd()<.45?str:pick(o);F.open.add(mzEdge(c,q));seen.add(q);K.push(q);}}
  if(seen.size!==cor.length)return null;const tree=new Set(F.open);
  for(const c of cor)for(let s=0;s<4;s++){const q=nb(c,s);if(q>c&&!room.has(q)&&!F.open.has(mzEdge(c,q))&&rnd()<.11)F.open.add(mzEdge(c,q));}
  for(const R of F.rooms)for(const c of R.cells)for(let s=0;s<4;s++){const q=G.nb[c*4+s];if(room.get(q)===R)F.open.add(mzEdge(c,q));}
  /* doors: [how many] */
  const ways=R=>{const L=[];for(const c of R.cells)for(let s=0;s<4;s++){const q=nb(c,s);if(q>=0&&!room.has(q))L.push({c,n:q,e:mzEdge(c,q)});}return L;},lock=guard?'guard':d===1?'key':pick(['key','key','lever','lever','none']);
  for(const R of F.rooms){const L=ways(R);if(!L.length)return null;const k=R.t==='start'?2:R===hall?Math.min(3,L.length):1;for(let i=0;i<k&&L.length;i++){let D=null;for(let q=0;q<12;q++){D=pick(L);if(!R.doors.some(o=>o.c===D.c||mzCellDir(o.n,_a).angleTo(mzCellDir(D.n,_b))*100<7))break;}if(R.doors.some(o=>o.e===D.e))continue;const o={...D,R,k:R.t==='hatch'?(lock==='none'?'arch':lock):R===hall?'grate':R.t==='store'?pick(d<3?['lever']:['lever','coin','crack']):'arch',open:true};if(o.k==='key'||o.k==='lever'||o.k==='guard'||o.k==='coin'||o.k==='crack')o.open=false;R.doors.push(o);if(o.k!=='arch')F.doors.push(o);F.open.add(o.e);}}
  F.st=st;F.ht=ht;F.hall=hall;F.lock=lock;
  /* how far everything is from the start (through doors as if they were open) */
  const D=F.dist=new Map([[st.cells[0],0]]),Q=[st.cells[0]];for(let k=0;k<Q.length;k++){const c=Q[k];for(let s=0;s<4;s++){const q=G.nb[c*4+s];if(!D.has(q)&&F.open.has(mzEdge(c,q))){D.set(q,D.get(c)+1);Q.push(q);}}}if(D.size!==F.cells.size)return null;
  const deg=c=>{let k=0;for(let s=0;s<4;s++)if(F.open.has(mzEdge(c,G.nb[c*4+s])))k++;return k;},ends=cor.filter(c=>deg(c)===1).sort((a,b)=>D.get(b)-D.get(a));F.ends=ends.slice();F.room=room;F.cor=cor;F.tree=tree;F.deg=deg;
  const take=(k,o={},c)=>{if(c==null){c=ends.length?ends.splice(Math.min(ends.length-1,Math.floor(Math.pow(rnd(),1.6)*ends.length)),1)[0]:null;if(c==null){const L=cor.filter(q=>!F.used.has(q)&&D.get(q)>2&&deg(q)===2);if(!L.length)return null;c=pick(L);}}F.used.add(c);const P={k,c,...o};F.put.push(P);return P;};
  /* what must be there */
  const inHall=!guard&&hall&&rnd()<.55;if(lock==='key'){if(inHall)hall.prize='key';else take('key',{},ends.length?ends.splice(0,1)[0]:null);}
  F.doors.forEach((q,i)=>{q.i=i;if(q.k==='lever'){const o=take('lever',{door:i});if(!o)q.k='arch',q.open=true;}});F.doors=F.doors.filter(q=>q.k!=='arch');F.doors.forEach((q,i)=>{for(const p of F.put)if(p.door===q.i)p.d2=i;});for(const p of F.put)if(p.d2!=null){p.door=p.d2;delete p.d2;}F.doors.forEach((q,i)=>q.i=i);
  /* a cracked wall in front of a dead end, something good behind it */
  if(ends.length&&rnd()<.8){const c=ends.splice(Math.floor(rnd()*ends.length),1)[0],s=[0,1,2,3].find(s=>F.open.has(mzEdge(c,G.nb[c*4+s]))),q=G.nb[c*4+s];if(!room.has(q)){const o={c,n:q,e:mzEdge(c,q),k:'crack',open:false,i:F.doors.length,secret:1};F.doors.push(o);F.used.add(c);F.put.push({k:'secret',c});}else ends.push(c);}
  MZRN.furnish&&MZRN.furnish(F,{take,ends,rnd,pick,deg,room,cor,D,tree,G,ways});
  /* dead ends with nothing in them are opened through (the user's rule), corridor to corridor: no door is passed by */
  for(const c of cor){if(F.used.has(c)||F.put.some(p=>p.c===c)||deg(c)!==1)continue;let b=-1,bs=-1;for(let s=0;s<4;s++){const q=nb(c,s);if(q<0||room.has(q)||F.open.has(mzEdge(c,q))||F.put.some(p=>p.c===q&&(p.k==='secret'||deg(q)===1)))continue;const w=(deg(q)===1?2:0)+((c*7+s*13)%5)/5;if(w>bs){bs=w;b=q;}}if(b>=0)F.open.add(mzEdge(c,b));}
  for(const q of F.doors)if(!q.open)F.open.delete(q.e);
  return F;}
const _a=new V3(),_b=new V3(),_c=new V3(),_x=new V3(),_z=new V3(),_m=new THREE.Matrix4();
/* the frame of a cell: its middle on the ground, x towards the next i, z towards the next j; MZRN.at(c, x, z, y) a place in it */
MZRN.fr=c=>{const o=mzCellDir(c,new V3()),n=mzCellDir(mzGrid().nb[c*4],new V3()),x=n.sub(o);x.addScaledVector(o,-x.dot(o)).normalize();const z=new V3().crossVectors(x,o),j=mzCellDir(mzGrid().nb[c*4+2],new V3()).sub(o);if(z.dot(j)<0)z.negate();return{o,x,z};};
MZRN.at=(c,x=0,z=0,y=0)=>{const F=typeof c==='number'?MZRN.fr(c):c;return F.o.clone().multiplyScalar(R).addScaledVector(F.x,x).addScaledVector(F.z,z).setLength(R+y);};
/* the frame of a side: the middle of it, x along the wall, z out of cell c towards the next one */
MZRN.side=(c,s)=>{const G=mzGrid(),[A,B]=G.cor[c*4+s],o=A.clone().add(B).normalize(),z=mzCellDir(G.nb[c*4+s],new V3()).sub(mzCellDir(c,_c));z.addScaledVector(o,-z.dot(o));const x=B.clone().sub(A);x.addScaledVector(o,-x.dot(o)).normalize();const z2=new V3().crossVectors(x,o);if(z2.dot(z)<0){x.negate();z2.negate();}return{o,x,z:z2,A,B,len:A.distanceTo(B)*100};};
/* stands an object at a frame: x, up, z */
MZRN.set=(g,F,x=0,z=0,y=0,a=0)=>{const p=MZRN.at(F,x,z,y),u=p.clone().normalize(),X=F.x.clone().addScaledVector(u,-F.x.dot(u)).normalize();if(a)X.applyAxisAngle(u,a);const Z=new V3().crossVectors(X,u);g.position.copy(p);g.quaternion.setFromRotationMatrix(_m.makeBasis(X,u,Z));return g;};
/* ================= the look ================= */
/* floor and ceiling: two cells across, painted once a part */
const TX=[];
function pics(p){if(TX[p])return TX[p];const T=MZR_TH[p],rn=mzRand(991+p*77),mk=(f)=>{const c=document.createElement('canvas');c.width=c.height=512;f(c.getContext('2d'),512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;},speck=(x,w,n,a,b)=>{for(let i=0;i<n;i++){x.fillStyle=rn()<.5?a:b;x.beginPath();x.ellipse(rn()*w,rn()*w,1+rn()*4,1+rn()*2.5,rn()*3,0,7);x.fill();}};
  const slabs=(x,w,cols,ink,k,jit)=>{x.fillStyle=ink;x.fillRect(0,0,w,w);const q=w/k;for(let i=0;i<k;i++)for(let j=0;j<k;j++){const g=1.4+rn()*1.2,h=v=>v+(rn()-.5)*jit*q,X=i*q,Y=j*q;x.fillStyle=cols[Math.floor(rn()*cols.length)];x.beginPath();x.moveTo(h(X+g)+g,h(Y+g)+g);x.lineTo(h(X+q-g)-g,h(Y+g)+g);x.lineTo(h(X+q-g)-g,h(Y+q-g)-g);x.lineTo(h(X+g)+g,h(Y+q-g)-g);x.closePath();x.fill();x.strokeStyle='rgba(255,255,255,.10)';x.lineWidth=2.5;x.stroke();}};
  const fl=mk((x,w)=>{slabs(x,w,T.fl,T.ink,p===3?6:9,p===3?0:.06);speck(x,w,500,'rgba(0,0,0,.12)','rgba(255,255,255,.05)');
    if(p===0||p===2)for(let i=0;i<70;i++){x.fillStyle=p?'rgba(58,40,24,.34)':'rgba(62,88,38,.42)';x.beginPath();x.ellipse(rn()*w,rn()*w,8+rn()*30,5+rn()*16,rn()*3,0,7);x.fill();}
    if(p===3){for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(const[u,v]of[[.12,.12],[.88,.12],[.12,.88],[.88,.88]]){x.fillStyle='#b08c4c';x.beginPath();x.arc((i+u)*w/6,(j+v)*w/6,4,0,7);x.fill();x.fillStyle='rgba(255,240,200,.6)';x.beginPath();x.arc((i+u)*w/6-1.2,(j+v)*w/6-1.2,1.5,0,7);x.fill();}x.strokeStyle='rgba(34,24,12,.55)';x.lineWidth=7;for(let i=0;i<3;i++){x.beginPath();x.arc(w*(.2+.3*i),w*(.25+.25*i),40+18*i,0,7);x.stroke();}}
    if(p===4){x.lineCap='round';for(let i=0;i<11;i++){let a=rn()*w,b=rn()*w,t=rn()*6;x.strokeStyle=i%2?'rgba(150,110,255,.65)':'rgba(90,210,255,.55)';x.lineWidth=2+rn()*3;x.beginPath();x.moveTo(a,b);for(let k=0;k<6;k++){t+=(rn()-.5)*1.4;a+=Math.cos(t)*30;b+=Math.sin(t)*30;x.lineTo(a,b);}x.stroke();}}
    if(p===1)for(let i=0;i<40;i++){x.strokeStyle='rgba(150,220,220,.12)';x.lineWidth=3;x.beginPath();x.arc(rn()*w,rn()*w,10+rn()*30,rn()*6,rn()*6+2);x.stroke();}}),
  ce=mk((x,w)=>{slabs(x,w,[T.ce,T.ce,T.fl[2]],T.ink,5,.05);speck(x,w,300,'rgba(0,0,0,.18)','rgba(255,255,255,.03)');x.fillStyle=p===3?'#7a5c30':p===2?'#4e3a28':'#33362f';for(const v of[0,w/2]){x.fillRect(0,v-13,w,26);x.fillRect(v-13,0,26,w);}x.fillStyle='rgba(255,255,255,.08)';for(const v of[0,w/2]){x.fillRect(0,v-13,w,4);x.fillRect(v-13,0,4,w);}});
  const rough=p===1?.35:p===3?.55:.92;return TX[p]={fl:new THREE.MeshStandardMaterial({map:fl,roughness:rough,metalness:p===3?.25:0}),ce:new THREE.MeshStandardMaterial({map:ce,roughness:.95})};}
MZRN.pics=pics;
const CEIL=7.15;MZRN.CEIL=CEIL;
/* the ground and the ceiling: every cell in 2 x 2 pieces, bent to the planet */
function sheet(F,y,flip,use){const P=[],Nn=[],U=[],I=[],q=new V3(),K=4;for(const c of F.cells){if(use&&!use(c))continue;const r=c%(N*N),i=Math.floor(r/N),j=r%N,b=P.length/3;for(let a=0;a<=K;a++)for(let e=0;e<=K;e++){mzGridDir(F.f,(i+a/K)/N*2-1,(j+e/K)/N*2-1,q);P.push(q.x*(R+y),q.y*(R+y),q.z*(R+y));const s=flip?-1:1;Nn.push(q.x*s,q.y*s,q.z*s);U.push((i+a/K)/2,(j+e/K)/2);}
    for(let a=0;a<K;a++)for(let e=0;e<K;e++){const v=b+a*(K+1)+e;I.push(v,v+K+1,v+1,v+1,v+K+1,v+K+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  /* the side that shows is the one the normals say */{const A=_a.fromArray(P,I[0]*3).clone(),B=_b.fromArray(P,I[1]*3).clone(),C=_c.fromArray(P,I[2]*3).clone(),w=B.sub(A).cross(C.sub(A)).dot(A)*(flip?-1:1);if(w<0)for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t;}}g.setIndex(I);g.computeBoundingSphere();return g;}
MZRN.sheet=sheet;
let WM=null;function waterMat(){if(WM)return WM;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),rn=mzRand(5);x.fillStyle='#6fb4b8';x.fillRect(0,0,256,256);x.lineWidth=5;x.lineJoin='round';for(let i=0;i<26;i++){const a=rn()*256,b=rn()*256,r=16+rn()*26;for(const[u,v]of[[0,0],[256,0],[0,256],[-256,0],[0,-256]]){x.strokeStyle='rgba(214,250,248,.55)';x.beginPath();for(let k=0;k<=9;k++){const t=k/9*6.283,q=r*(1+.22*Math.sin(t*3+i));x.lineTo(a+u+Math.cos(t)*q,b+v+Math.sin(t)*q);}x.stroke();}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return WM=new THREE.MeshStandardMaterial({map:t,color:0x4aa0a8,transparent:true,opacity:.58,roughness:.12,depthWrite:false});}
/* the walls as plain boxes (far off, and for the camera), as in mzBuild */
function boxes(F){const G=mzGrid(),M=[],pil=new Map(),xa=new V3(),za=new V3(),pk=P=>P.x.toFixed(4)+','+P.y.toFixed(4)+','+P.z.toFixed(4),door=new Set(F.doors.map(d=>d.e)),cl=[];
  for(const c of F.cells)for(let s=0;s<4;s++){const n=G.nb[c*4+s],e=mzEdge(c,n);if(F.cells.has(n)&&n<c)continue;if(F.open.has(e)||door.has(e)){if(door.has(e))for(const P of G.cor[c*4+s])pil.set(pk(P),P);continue;}const[A,B]=G.cor[c*4+s],up=A.clone().add(B).normalize();xa.copy(B).sub(A);const len=xa.length()*R;xa.addScaledVector(up,-xa.dot(up)).normalize();za.crossVectors(xa,up);M.push(new THREE.Matrix4().makeBasis(xa,up,za).scale(new V3(len+.05,MZ_H,MZ_T)).setPosition(up.clone().multiplyScalar(R+MZ_H/2-.15)));cl.push([c,s]);pil.set(pk(A),A);pil.set(pk(B),B);}
  for(const P of pil.values()){const up=P.clone(),x=new V3(0,1,0).cross(up);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();const z=new V3().crossVectors(x,up);M.push(new THREE.Matrix4().makeBasis(x,up,z).scale(new V3(1.2,MZ_H+.4,1.2)).setPosition(up.clone().multiplyScalar(R+(MZ_H+.4)/2-.15)));}
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mzMat(),M.length);M.forEach((m,i)=>im.setMatrixAt(i,m));im.computeBoundingSphere();im.userData.noShadow=im.userData.deep=1;
  F.pilH=new Float32Array(G.C*8);for(const c of F.cells)for(let s=0;s<4;s++)G.cor[c*4+s].forEach((P,k)=>{F.pilH[c*8+s*2+k]=pil.has(pk(P))?MZ_H+.4:0;});F.pil=pil;F.closed=cl;return im;}
/* the walls in detail, for mzxTick (13zx-maze): the same list it makes for the surface */
function lay(F){const G=mzGrid(),T=MZR_TH[F.look],rnd=mzRand((F.seed^0x9e3779b9)>>>0),L=[],pick=a=>a[Math.floor(rnd()*a.length)],hue=()=>{const j=.94+.12*rnd();return T.tint.map(v=>v*j);};F.lamps=[];
  const put=(k,x,up,z,h=0,sx=1,t)=>{const o={k:mzxId(k),M:new THREE.Matrix4().makeBasis(x,up,z).scale(new V3(sx,1,1)).setPosition(up.clone().multiplyScalar(R+h)),p:up.clone().multiplyScalar(R),d:up.clone(),t:t||hue(),c:0};L.push(o);return o;};
  const lampAt=new Map(),near=(c,m)=>[...lampAt.keys()].some(q=>mzCellDir(q,_a).angleTo(mzCellDir(c,_b))*R<m);
  for(const[c,s]of F.closed){const W=MZRN.side(c,s),inw=F.cells.has(G.nb[c*4+s]),k=pick(T.w);/* W.z points out of c */const fl=rnd()<.5;put(k,fl?W.x:W.x.clone().negate(),W.o,fl?W.z.clone().negate().multiplyScalar(1):W.z.clone(),0,(W.len+.03)/5.6);
    for(const sd of inw?[-1,1]:[-1]){const cc=sd<0?c:G.nb[c*4+s],z=W.z.clone().multiplyScalar(sd),x=new V3().crossVectors(W.o,z).normalize(),r=rnd();/* a lamp every now and then, always one in each room */
      if(F.tw!=='dark'&&!near(cc,F.room.has(cc)?8:10.5)&&!F.used.has(cc)){lampAt.set(cc,1);put(T.lk,x,W.o,z,0,1,[1,1,1]);F.lamps.push({w:W.o.clone().multiplyScalar(R+2.9).addScaledVector(z,1.05),d:0,L:[T.lamp[0],T.lamp[1],T.lamp[2],0],k:'mzr'+c+'_'+s+sd});continue;}
      let q=0;for(const[id,p]of T.o)if(r<(q+=p)){put(id,x,W.o,z,0,1,[1,1,1]);break;}}}
  for(const P of F.pil.values()){const up=P.clone().normalize(),x=new V3(0,1,0).cross(up).normalize(),f=MZ_FACES[F.f][1];x.copy(f).addScaledVector(up,-f.dot(up)).normalize();const z=new V3().crossVectors(x,up),a=Math.floor(rnd()*4)*Math.PI/2;x.applyAxisAngle(up,a);z.applyAxisAngle(up,a);put(pick(T.p),x,up,z);}
  for(const Q of F.rooms)for(const D of Q.doors)if(D.k!=='crack'){const W=MZRN.side(D.c,mzSideTo(D.c,D.n));put(Q.t==='start'?'a1':'a0',W.x.clone(),W.o,new V3().crossVectors(W.x,W.o),0,(W.len-1.2)/4.4);}
  for(const c of F.cells){const r=rnd(),W=MZRN.fr(c),q=Math.floor(rnd()*4)*Math.PI/2;if(r>.9&&T.water==null)continue;const x=W.x.clone().applyAxisAngle(W.o,q);put(pick(F.used.has(c)||F.room.has(c)?T.f.filter(k=>k[0]!=='r'):T.f),x,W.o,new V3().crossVectors(x,W.o));}
  const p=new V3();for(const o of L)p.add(o.p);p.multiplyScalar(1/L.length);let r=0;for(const o of L)r=Math.max(r,p.distanceTo(o.p));return[{p,r,L}];}
/* ================= down and up again ================= */
/* the far walls off; a floor's own are thrown away (the surface's come back) */
function wgOff(){for(const c of MZ.wg.children.slice()){MZ.wg.remove(c);if(c.userData.deep){c.geometry.dispose();c.dispose();}}}
/* what the surface has in hand is put away, and comes back untouched */
function swapOut(){const s=MZRD.S;if(!s)return;MZRN.clear();wgOff();for(const c of s.chunks)MZ.wg.add(c);for(const E of MZ.mons){mzAim(E,false);if(E.mdl)MZ.g.remove(E.mdl.root);}
  Object.assign(MZ,{chunks:s.chunks,open:s.open,safe:s.safe,boss:s.boss,doors:s.doors,pilH:s.pilH,mons:s.mons,respawn:s.respawn,inSafe:null});Object.assign(MZXM,{L:s.xmL,dens:s.dens});Object.assign(MZX,{L:s.xL,lamps:s.xlamps,doors:s.xdoors,open:s.xopen,at:null});for(const m of MZV.L)m.userData.mzr=0;MZ_MAT&&MZ_MAT.color.set(0xffffff);
  planet.visible=true;MZRD.on=false;MZRD.F=null;MZRD.S=null;MW.deep=0;LIT.envT=-99;document.body.classList.remove('mzrun');}
MZRN.up=swapOut;
MZRN.clear=()=>{if(MZRD.g){scene.remove(MZRD.g);MZRD.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own&&o.geometry)o.geometry.dispose();});}MZRD.g=null;MZRD.lamps=[];MZRD.anim=[];if(MZRN.roomsOff)MZRN.roomsOff();if(MZRN.monsOff)MZRN.monsOff();};
function swapIn(F){MZRN.kinds();if(!MZRD.S){for(const E of MZ.mons){mzAim(E,false);if(E.mdl)MZ.g.remove(E.mdl.root);}MZRD.S={chunks:MZ.chunks,open:MZ.open,safe:MZ.safe,boss:MZ.boss,doors:MZ.doors,pilH:MZ.pilH,mons:MZ.mons,respawn:MZ.respawn,xmL:MZXM.L,dens:MZXM.dens,xL:MZX.L,xlamps:MZX.lamps,xdoors:MZX.doors,xopen:MZX.open};for(const D of MZXM.dens)if(D.o&&D.o.parent)D.o.parent.remove(D.o);}
  else{MZRN.clear();for(const E of MZ.mons){mzAim(E,false);if(E.mdl)MZ.g.remove(E.mdl.root);}}
  wgOff();
  planet.visible=false;MZRD.on=true;MZRD.st=state;MZRD.F=F;MZRD.look=MZR_TH[F.look];const T=MZRD.look,g=MZRD.g=new THREE.Group();scene.add(g);const im=boxes(F);MZ.wg.add(im);
  Object.assign(MZ,{chunks:[im],open:F.open,safe:new Set([...F.st.cells,...F.ht.cells]),boss:null,doors:[],pilH:F.pilH,mons:[],respawn:[],inSafe:null});MZXM.L=MZ.mons;MZXM.dens=[];mzMat().color.set(T.wall);
  if(!MZX.g){MZX.g=new THREE.Group();scene.add(MZX.g);}Object.assign(MZX,{st:state,L:lay(F),lamps:[],doors:[],open:F.open,at:null});for(const m of MZV.L)m.visible=false;
  const P=pics(F.look),fl=new THREE.Mesh(sheet(F,.03,0),P.fl),ce=MZRD.ceil=new THREE.Mesh(sheet(F,CEIL,1),P.ce);for(const m of[fl,ce]){m.userData.own=1;m.userData.noShadow=1;m.raycast=()=>{};g.add(m);}fl.receiveShadow=true;
  if(T.water!=null){const w=new THREE.Mesh(sheet(F,T.water,0),waterMat());w.userData.own=1;w.userData.noShadow=1;w.userData.ink=1;w.renderOrder=3;w.raycast=()=>{};g.add(w);MZRD.water=w;}else MZRD.water=null;
  MZRD.lamps=F.lamps;document.body.classList.add('mzrun');MW.deep=1;LIT.envT=-99;if(MZRN.rooms)MZRN.rooms(F);if(MZRN.monsters)MZRN.monsters(F);}
/* stand him somewhere: a place, looking at another */
MZRN.stand=(p,to,y=0)=>{fp.p.copy(p).normalize();fp.up&&fp.up.copy(fp.p);fp.y=y;fp.vy=0;fp.lp=null;fp.kick=null;if(fp.sit)fp.sit=null;if(to){const v=to.clone().addScaledVector(fp.p,-to.dot(fp.p));if(v.lengthSq()>1e-9)fp.f.copy(v.normalize());}else fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.pitch=0;MZ.pl=null;try{lastP.copy(fp.p);}catch(e){}};
/* the picture goes black, something happens, and it comes back: title and line under it */
MZRN.fade=(mid,t='',s='',hold=1.0,s2='')=>{if(MZRD.tr)return false;let el=$('mzrFade');if(!el){el=document.createElement('div');el.id='mzrFade';el.setAttribute('role','status');document.body.appendChild(el);}el.innerHTML=t?`<b>${esc(t)}</b><i></i><span>${esc(s)}</span>${s2?`<em>${esc(s2)}</em>`:''}`:'';el.className='';void el.offsetWidth;el.classList.add('on');MZRD.tr={t:0,mid,hold,done:0};return true;};
function fadeTick(dt){const X=MZRD.tr;if(!X)return;X.t+=dt;VIT.inv=Math.max(VIT.inv,.2);if(!X.done&&X.t>.42){X.done=1;X.t=.42;try{X.mid();}catch(e){console.error(e);}}else if(X.done===1&&X.t>.42+X.hold){X.done=2;$('mzrFade').classList.remove('on');}else if(X.done===2&&X.t>.9+X.hold)MZRD.tr=null;}
/* a run: a new one, or the one you left at a hatch */
MZRN.done=r=>!!(r&&r.offer&&r.offer.d===r.d);
MZRN.start=(o={})=>{const s=S();if(o.run&&MZRN.done(o.run))o.run.back=1;/* he had finished that floor: he stands at its hatch again, bag and choice as they were */else if(o.run&&o.run.b0){/* picked up again: that floor starts afresh, with what he had when he came to it */const c=JSON.parse(JSON.stringify(o.run.b0));Object.assign(o.run,c);o.run.offer=null;}const run=MZRD.run=o.run||{d:o.d||1,seed:MZRN.nx(),ord:MZRN.ord(MZRN.nx()),rel:{},bag:{},t:0,kills:0,hits:0,n0:o.d||1,...(o.x||{})};if(!o.run){s.nx=null;s.ls=run.ord?run.ord[0]:0;}if(!o.run&&MZRN.onStart)MZRN.onStart(run);floor(run);return run;};
function floor(run){const T=MZR_TH[MZRN.look(run.d,run.ord)],W=MZRN.TW[run.tw];MZRN.fade(()=>{const F=MZRN.gen((run.seed+run.d*104729)>>>0,run.d,state.mzrF,run);swapIn(F);const bk=run.back;delete run.back;run.hits=0;if(!bk)run.b0=JSON.parse(JSON.stringify({bag:run.bag,rel:run.rel,key:run.key||0,kills:run.kills,n:run.n||{}}));if(run.rel.ring&&!bk)run.key=(run.key||0)+1;const a=F.st.cells[0],b=F.st.cells[3]??F.st.cells[1],mid=mzCellDir(a,new V3()).add(mzCellDir(b,new V3())).normalize(),D=F.st.doors[0];MZRN.stand(mid.clone().multiplyScalar(R),MZRN.at(D.c),3.4);if(bk&&F.hatchAt){const h=F.hatchAt.clone().normalize(),c=F.ht.cells.map(q=>mzCellDir(q,new V3())).sort((a,b)=>b.angleTo(h)-a.angleTo(h))[0];MZRN.stand(h.clone().lerp(c,Math.min(1,2.6/R/Math.max(1e-6,h.angleTo(c)))),h);/* he had got in here, so its door is open again (a guardian's door, a lever's), and a guardian who is beaten doesn't come back */for(const D of F.doors)if(D.R===F.ht)MZRN.door(D.i,true,1);if(F.guard&&MZRN.hall())MZRN.hall().st=2;MZRN.after(()=>{if(MZRD.run===run)MZRN.hatch();},700);}if(!run.co)/* with friends: not the one in his own save */S().run=run;MZRN.save();MZRN.hud(1);},`Depth ${run.d}`,T.n+(run.d%3===0?' · Guardian':W?' · '+W.n:''),W?1.5:.9,W?W.t:'');try{sample('whoosh-medium-hard',{g:.5,rate:.6});sample('impact-heavy-soft',{g:.5,rate:.7,at:.9});}catch(e){}}
MZRN.next=tw=>{const r=MZRD.run;if(!r||MZRD.tr)return;r.tw=tw||null;r.d++;r.hp=hpNow();floor(r);};
/* home with the bag */
MZRN.home=()=>{const r=MZRD.run;if(!r||MZRD.tr)return;MZRN.fade(()=>{const b={...r.bag};finish(r,true);if(Object.keys(b).length)lootGive(b);},'Home','with the bag',.5);};
function finish(r,won){const s=S();if(MZRN.tease)try{r.tz=MZRN.tease(r,won);}catch(e){console.error(e);}if(!r.co)s.run=null;MZRD.run=null;MZRN.relOff();swapOut();const L=new V3(...state.landing),h=MZRN.hatchAt?MZRN.hatchAt():L.clone().applyAxisAngle(basisAt(L)[0],3/R);MZRN.stand(h,L);profile.hp=Math.min(hpNow(),hpMax());if(MZRN.onEnd)MZRN.onEnd(r,won);MZRN.save();MZRN.hud(1);}
MZRN.finish=finish;
/* fainted: what's in the bag stays down there */
{const w0=hpWake;hpWake=function(){const r=MZRD.on?MZRD.run:null;if(r){finish(r,false);}w0();if(r){if(MZRN.wake)MZRN.wake();}};}
/* to the title screen in the middle of a floor: he can go on later, from where that floor began */
MZRN.park=()=>{if(!MZRD.on)return;MZRD.run=null;MZRD.tr=null;swapOut();MZRN.stand(MZRN.hatchAt?MZRN.hatchAt():new V3(...state.landing),new V3(...state.landing));MZRN.save();MZRN.hud(1);};
{const g0=goMainMenu;goMainMenu=function(){try{MZRN.park();}catch(e){console.error(e);}return g0();};}
MZRN.quit=()=>{const r=MZRD.run;if(r&&!MZRD.tr)MZRN.fade(()=>finish(r,false),'Out','the bag stays here',.5);};
/* put something in the bag */
MZRN.give=(o,p)=>{const r=MZRD.run;if(CREATIVE&&o.credits){/* money says nothing there */o={...o};const n=Math.max(1,Math.round(o.credits/90));delete o.credits;o.mzamber=(o.mzamber||0)+n;}if(!r){lootGive(o);return;}/* star metal and whole weapons go straight home: fainting doesn't take them */{let g=null;for(const k in o)if(o[k]>0&&(k==='starmetal'||WPN.W[k])){(g=g||{})[k]=o[k];}if(g){lootGive(g);lootCard('Chest',g,0);if(p)MZRN.pop(p,Object.keys(g).map(k=>'+'+g[k]+' '+nameOf(k)).join('  '),'#8fe3ff');o={...o};for(const k in g)delete o[k];}}{const w=TWI();if(w&&(w.cr||w.am)){o={...o};if(w.cr&&o.credits>0)o.credits*=w.cr;if(w.am&&o.mzamber>0)o.mzamber*=w.am;}}for(const k in o)if(o[k])r.bag[k]=(r.bag[k]||0)+Math.round(o[k]);MZRN.hud(1);if(p)MZRN.pop(p,Object.entries(o).filter(([,n])=>n).map(([k,n])=>k==='credits'?'+₵'+fmt(Math.round(n)):`+${Math.round(n)} ${nameOf(k)}`).join('  '));};
/* a few words going up at a place */
const POPS=[];MZRN.pop=(p,t,c='#ffe08a')=>{const el=document.createElement('b');el.className='mzrPop';el.textContent=t;el.style.color=c;document.body.appendChild(el);POPS.push({el,p:p.clone(),t:0});if(POPS.length>14)POPS.shift().el.remove();};
function popTick(dt){for(let i=POPS.length-1;i>=0;i--){const o=POPS[i];o.t+=dt;if(o.t>1.5){o.el.remove();POPS.splice(i,1);continue;}_a.copy(o.p).setLength(o.p.length()+.4+o.t*.7).project(camera);const v=_a.z<1;o.el.style.opacity=v?Math.min(1,(1.5-o.t)*2.5):0;if(v){o.el.style.left=(_a.x+1)/2*innerWidth+'px';o.el.style.top=(1-_a.y)/2*innerHeight+'px';}}}
/* ================= every frame ================= */
/* later on, by the game's own clock (ms): it stops when the game stops */
const AFT=[];MZRN.after=(f,ms)=>{AFT.push({f,t:ms/1000,st:state});};
MZRN.tick=dt=>{fadeTick(dt);for(let i=AFT.length-1;i>=0;i--){const o=AFT[i];if((o.t-=dt)>0)continue;AFT.splice(i,1);if(o.st===state)try{o.f();}catch(e){console.error(e);}}popTick(dt);if(MZRD.on&&(!state||state!==MZRD.st)){/* another world came in between */const m=MZRD.S;swapOut();MZRD.run=null;MZRD.tr=null;const f=$('mzrFade');if(f)f.className='';return;}if(!MZRD.on)return;MZRD.t+=dt;MW.deep=1;MZ.inSafe=null;const r=MZRD.run;if(r)r.t+=dt;if(fp.y>4.9){fp.y=4.9;if(fp.vy>0)fp.vy=0;}
  /* your lantern: a warm light at your side */const L=MZRD.lamp;L.w.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.5).addScaledVector(fp.f,.5);if(MZRD.water)WM.map.offset.set(Math.sin(MZRD.t*.13)*.3,MZRD.t*.02);
  if(MZRN.roomsTick)MZRN.roomsTick(dt);for(const f of MZRD.anim)f(MZRD.t,dt);if(MZRN.relTick)MZRN.relTick(dt);MZRN.hud();};
{const t0=mazeTick;mazeTick=function(dt){try{MZRN.tick(dt);}catch(e){if(!window._mzrE){window._mzrE=1;console.error(e);}}t0(dt);if(MZ.on&&!MZRD.on&&MZRN.campTick)try{MZRN.campTick(dt);}catch(e){if(!window._mzrF){window._mzrF=1;console.error(e);}}};}
/* no sun down here: a little light from everywhere in the part's colour, haze, and the shadow map isn't drawn at all */
{const l0=lightTick;lightTick=function(dt){l0(dt);if(!MZRD.on)return;const T=MZRD.look,F=farBlur.uniforms;const br=T.br*(MZRN.bright||1)*(TWI().dark?.5:1);scene.background.set(T.fog);sun.intensity=0;rim.intensity=0;renderer.shadowMap.needsUpdate=false;amb.color.set(T.am);amb.intensity=br;LIT.hemi.color.set(T.am);LIT.hemi.groundColor.set(T.fog);LIT.hemi.intensity=br;F.uHazeC.value.set(T.fog);F.uHazeK.value=T.fk;F.uHazeMax.value=.93;F.uShaftK.value=0;};
 const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!MZRD.on)return;const M=MZRD.lamp;M.d=.5;list.push(M);for(const l of MZRD.lamps){if(l.off)continue;l.d=l.w.distanceTo(cp);if(l.d<30)list.push(l);}};
 /* the big map holds the whole floor, with you in the middle, and no more */invMapSize.own=()=>{if(!MZRD.on||!MZRD.F||!fp)return 0;let m=1;for(const c of MZRD.F.cells)m=Math.min(m,mzCellDir(c,_a).dot(fp.p));return Math.min(R*1.05,Math.max(14,Math.sin(Math.min(1.5,Math.acos(m)))*R+5));};
 /* the map: no ceiling, a bit of light, its own dark */const f0=mzFogShow;mzFogShow=function(on){f0(on);if(!MZRD.on)return;MZRD.ceil.visible=!on;if(on){MZRD.hm=LIT.hemi.intensity;LIT.hemi.intensity=5;}else if(MZRD.hm!=null){LIT.hemi.intensity=MZRD.hm;MZRD.hm=null;}};
 const n0=mapNameSet;mapNameSet=function(t){if(t.classList.contains('mzn')!==!!MZRD.on)t.classList.toggle('mzn',!!MZRD.on);if(!MZRD.on)return n0(t);const n=`Depth ${MZRD.F.d} · ${MZRD.look.n}`;if(t.textContent!==n)t.textContent=t.title=n;};}
/* ---- on the screen: how deep, the bag, relics ---- */
MZRN.hud=force=>{let el=$('mzrHud');const r=MZRD.run,on=MZRD.on&&r&&!MZRD.tr;if(!el){if(!on)return;el=document.createElement('div');el.id='mzrHud';document.body.appendChild(el);}if(el.hidden!==!on)el.hidden=!on;if(!on)return;const hl=MZRN.healWhat(),sig=[r.d,JSON.stringify(r.bag),JSON.stringify(r.rel),r.key||0,hl].join();if(sig===el.dataset.s&&!force)return;el.dataset.s=sig;
  el.innerHTML=`<div class="top"><b class="dp">${r.d}</b><span class="bag">${ic('bag')}${Object.entries(r.bag).filter(([,n])=>n>0).map(([k,n])=>`<i>${k==='credits'?'<u>₵</u>':ICON[k]||''}${fmt(n)}</i>`).join('')||'<i>empty</i>'}</span>${r.key?`<span class="key">${ic('key')}</span>`:''}${hl?`<span class="heal"><kbd>${kbName(kbBind('horn'))}</kbd>${ICON[hl]||''}</span>`:''}</div><div class="rel">${Object.entries(r.rel).map(([k,n])=>MZRN.relIcon?`<span title="${esc(MZRN.relName(k))}">${MZRN.relIcon(k)}${n>1?`<small>${n}</small>`:''}</span>`:'').join('')}</div>`;};
/* hurt, and something against it in the bag (or your own): H uses it (the car's horn elsewhere: one binding). The quick one when it's bad or they're on you, else the bandage */
MZRN.healWhat=()=>{const r=MZRD.run;if(!r||!fp||VIT.down||hpNow()>hpMax()*.7||VIT.use)return'';const n=k=>(r.bag[k]||0)+(profile.res[k]||0),p=n('potion'),b=n('bandage');if(!p&&!b)return'';const hot=hpNow()<hpMax()*.45||MZ.mons.some(E=>!E.dead&&E.near<12&&E.mode!=='wander'&&E.mode!=='idle');return p&&(hot||!b)?'potion':b?'bandage':'potion';};
addEventListener('keydown',e=>{if(e.code!=='KeyH'||e.repeat||!MZRD.on||!fp||mousePanel()||MZRN.shown()||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))return;const k=MZRN.healWhat(),r=MZRD.run;if(!k)return;if(r.bag[k]>0){r.bag[k]--;profile.res[k]=(profile.res[k]||0)+1;}useItem(k);});
/* our own drawings, on 28 x 28 */
const IC=MZRN.IC={bag:'<path d="M9 9c-4 4-5 14 5 14s9-10 5-14Z" fill="#c98a4a"/><path d="M9 9h10l1.500-4.500-3 1.500L14 4l-3.500 2-3-1.500Z" fill="#e0a868"/><path d="M8.500 9.500h11" stroke-width="2.600"/>',key:'<circle cx="9" cy="14" r="5" fill="#ffd24a"/><circle cx="9" cy="14" r="1.500" fill="#14112b"/><path d="M14 12.500h10v3h-2v3h-3v-3h-5Z" fill="#ffd24a"/>'};
function ic(k){return MZRN.svg(IC[k]);}
MZRN.svg=(a,c)=>`<svg viewBox="0 0 28 28" aria-hidden="true">${c?`<circle cx="14" cy="14" r="12.400" fill="${c}" stroke="#14112b" stroke-width="2.400"/>`:''}<g fill="#fff" stroke="#14112b" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">${a}</g></svg>`;
/* ---- tests ---- */
MZRN.go=(d=1,x)=>{MZRD.tr=null;MZRN.start({d,x});MZRD.tr.t=.5;fadeTick(.01);MZRD.tr=null;$('mzrFade').className='';fp.y=0;return MZRD.F.seed+' '+MZRD.look.n+' n '+MZRD.F.n;};
MZRN.check=(n=100)=>{const o={bad:0,t:0,mx:0,put:{}};for(let i=0;i<n;i++){const d=1+i%24,t=performance.now();let F;try{F=MZRN.gen(i*7331+5,d,2);}catch(e){o.bad++;o.err=String(e);continue;}const q=performance.now()-t;o.t+=q/n;o.mx=Math.max(o.mx,q);for(const p of F.put)o.put[p.k]=(o.put[p.k]||0)+1;
    /* from the start, through what's open now: the key, and every lever of a needed door */const G=mzGrid(),see=new Set([F.st.cells[0]]),Q=[F.st.cells[0]];for(const c of Q)for(let s=0;s<4;s++){const m=G.nb[c*4+s];if(!see.has(m)&&F.open.has(mzEdge(c,m))){see.add(m);Q.push(m);}}for(const p of F.put)if((p.k==='key'||p.k==='lever')&&!see.has(p.c)){o.bad++;o.why=p.k+' '+d+' '+i;}if(F.lock==='key'&&!F.put.some(p=>p.k==='key')&&!(F.hall&&F.hall.prize==='key')){o.bad++;o.why='no key '+d+' '+i;}}return JSON.stringify(o);};
}
