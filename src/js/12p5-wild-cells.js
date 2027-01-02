/* ---------- wild cells: woods, meadows and rocks on big planets ----------
   genNature (10) and genPlants (12p) never grow more than 180 trees, 120 rocks and 900 plants, enough for a planet of some 60 m. On your own planet, when that is too little for its land, the rest comes from
   here, by the square metre (WCL.T); how it's spread is a smooth pattern: woods with clearings, meadows of flowers, rocky places, bushes and tall grass along the shore, now and then a giant tree or a heap of rocks.
   Nothing of it is saved: it is worked out from a number, state.wild = {v, s the number, k [trees, rocks, plants] how much of the full amount this planet lacks (1 = all of it, a new planet), x {cell: things that are gone}}.
   · The ball is cut like a cube into 6 × C × C cells of about 12 m, each into 4 × 4 slots of 3 m. A slot has one tree or one rock at most, what lies beside it, and a tuft of plants: nothing has to look at its neighbours,
     so a cell alone always comes out the same (cellMake). A thing's key is 'wz<cell>_<number>'.
   · Near you (WCL.R metres) a cell's things are ordinary records in state.items: chopping, mining, picking, laying lots, belts, animals, the car know nothing of all this. Out of reach they're taken out again (put, drop).
     When the world is saved they leave themselves out (toJSON), unless something is different about them: a tree that grows back is saved like any other until it's whole. One that's gone from state.items was taken away
     by somebody: WCL.sync() writes it into state.wild.x.
   · What stands further off is only drawn: trees through 12p3 (CTW.W, the same shape at the same place, so nothing changes when it becomes a record), the rest in batches (WCL.G) in its far shape, the one it has there anyway.
     Small things shrink away with the distance (FAR), long before the eye would miss them; from the ground the horizon does it. Near things past NEAR metres are drawn by the batches too: a wood is some hundred draws, not a thousand.
   · A planet from before (setup): all that stands there stays; only what's missing comes, never where it would touch something nor within some metres of anything built, once and for all.
   · Other worlds' copies of it (the sky, the rocket's screen, the scanner) get the same trees and rocks (miniContent, glbBuild below).
   WCL.all(st) = every record of a planet, WCL.own(rec) = it comes from here. Test: tools/items/wild.js. ---------- */
var WCL={T:[.0222,.0141,.113],R:34,OUT:12,st:null,live:new Map(),left:new Set(),q:[],plans:[],G:null,B:new Map(),at:new THREE.Vector3(1e9,0,0),t:9,pt:9,wet:1,vis:[],bg:0,ms:1.2};
{
const TY=['pine','boulder','wplant','stick','pebble'],DEAD=.08,V=()=>new THREE.Vector3(),_d=V(),_e=V(),_c=V();
const NEAR={low:[11,12,8,8],medium:[17.4,17,11,10.6],high:[20.5,20,13,12.5],ultra:[26,28,16,17]};/* rock, bush, plant, stick and small stone: from here on its far shape is what you'd see anyway */
const FAR={B:[170,235],P:[46,66],S:[26,37]},FARQ={low:.48,medium:.8,high:1,ultra:1.3};
const ss=(a,b,x)=>{x=x<=a?0:x>=b?1:(x-a)/(b-a);return x*x*(3-2*x);},K4=Math.PI/4;
/* a number 0..1 from whole numbers */
const hs=(a,b,c,d)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+0x7f4a7c15|0,0xc2b2ae35);h=Math.imul(h^h>>>15,0x27d4eb2f)^Math.imul(c+0x165667b1|0,0x9e3779b1);h=Math.imul(h^h>>>13,0x85ebca6b)^Math.imul(d+0x2545f491|0,0xc2b2ae35);h=Math.imul(h^h>>>16,0x45d9f3b);h^=h>>>15;return(h>>>0)/4294967296;};
/* soft noise 0..1, one bump every 1/f metres */
const nz=(s,x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);const l=(a,b,t)=>a+(b-a)*t,h=(i,j,k)=>hs(s,X+i,Y+j,Z+k);
 return l(l(l(h(0,0,0),h(1,0,0),x),l(h(0,1,0),h(1,1,0),x),y),l(l(h(0,0,1),h(1,0,1),x),l(h(0,1,1),h(1,1,1),x),y),z);};
const n2=(s,p,Q,a,b,k)=>nz(s,p.x*Q/a,p.y*Q/a,p.z*Q/a)*(1-k)+nz(s+1,p.x*Q/b,p.y*Q/b,p.z*Q/b)*k;
/* the cube's sides: which way is right, up, out */
const SD=[[0,1,2],[1,2,0],[2,0,1]];
const dirOf=(f,u,v,o)=>{const x=Math.tan(u*K4),y=Math.tan(v*K4),A=SD[f%3],l=1/Math.sqrt(1+x*x+y*y);o.setComponent(A[0],x*l);o.setComponent(A[1],y*l);o.setComponent(A[2],(f<3?1:-1)*l);return o;};
/* what kind of place it is: [wood, rocky, meadow, shore], each 0..1 */
const place=(s,p,Q,wd,o)=>{const w=n2(s,p,Q,34,13,.35),c=nz(s+7,p.x*Q/10,p.y*Q/10,p.z*Q/10),r=n2(s+20,p,Q,26,9,.38),m=n2(s+40,p,Q,23,8,.3);
 o[0]=ss(.47,.60,w)*(1-.92*ss(.66,.76,c));o[1]=ss(.60,.72,r);o[2]=ss(.50,.64,m)*(1-.8*o[0]);o[3]=wd<7?ss(7,1.6,wd):0;return o;};
const wantT=o=>(.13+4.6*o[0]+.30*o[3])*(1-.75*o[1]),wantB=o=>.30+5.2*o[1]+.30*o[0]+.15*o[3],wantP=o=>(.40+.75*o[0]+2.6*o[2]+1.5*o[3])*(1-.4*o[1]);
/* ---- a planet's plan: its cells, and how many of each kind go where. The last few planets' are kept ---- */
const sigOf=st=>{const W=st.water||{},L=W.lakes||[];let a=0;for(const l of L)a+=l[0]*3+l[1]*7+l[3];return[st.wild.s,st.wild.k.join(),st.size,L.length,(W.rivers||[]).length,a.toFixed(4)].join('|');};
const withR=(st,f)=>{const k=R;R=(st.size||20)/2;try{return f();}finally{R=k;}};
function plan(st){const sig=sigOf(st),L=WCL.plans;let P=L.find(p=>p.sig===sig);if(P){if(L[0]!==P){L.splice(L.indexOf(P),1);L.unshift(P);}return P;}
 const R0=st.size/2,s=st.wild.s|0,C=Math.max(2,Math.round(Math.sqrt(4*Math.PI*R0*R0/6/9)/4)),N=C*4,n=6*C*C;P={sig,s,R0,C,N,n,cells:new Array(n),mid:new Float32Array(n*3),rad:Math.PI/2*R0/C*.78,made:0,A:Math.PI*4*R0*R0/(6*N*N)};
 for(let c=0;c<n;c++){const f=Math.floor(c/(C*C)),i=c%C,j=Math.floor(c/C)%C;dirOf(f,(i+.5)/C*2-1,(j+.5)/C*2-1,_d);P.mid[c*3]=_d.x;P.mid[c*3+1]=_d.y;P.mid[c*3+2]=_d.z;}
 /* the land, felt out at the 1500 even points: the numbers are set so that all of it together comes to WCL.T a square metre (woods can't get denser than a tree a slot, so it takes a few rounds) */
 const S=[];withR(st,()=>{for(const d of FIB){const wd=waterDist(d,st.water);if(wd>.3)S.push([wd,...place(s,d,R0,wd,[])]);}});P.land=S.length/FIB.length*4*Math.PI*R0*R0;
 const fit=(want,top,least,per)=>{let k=per;const G=S.map(q=>q[0]<least?0:want([q[1],q[2],q[3],q[4]])),goal=per*S.length;for(let r=0;r<14;r++){let a=0;for(const g of G)a+=Math.min(top,k*g);if(!(a>0))break;k*=Math.min(3,goal/a);}return k;};
 P.kT=fit(wantT,.30,1.2,WCL.T[0]*P.A);P.kB=fit(wantB,.62,1.3,WCL.T[1]*P.A);P.kP=fit(wantP,.86,.6,WCL.T[2]*P.A/4.3);
 L.unshift(P);L.length=Math.min(L.length,4);return P;}
/* the cell a direction lies in */
const cellAt=(P,d)=>{const a=[Math.abs(d.x),Math.abs(d.y),Math.abs(d.z)],z=a[0]>=a[1]&&a[0]>=a[2]?0:a[1]>=a[2]?1:2,f3=z===2?0:z===0?1:2,A=SD[f3],w=d.getComponent(A[2]),C=P.C,q=x=>Math.max(0,Math.min(C-1,Math.floor((Math.atan(x/Math.abs(w))/K4+1)/2*C)));return(f3+(w<0?3:0))*C*C+q(d.getComponent(A[1]))*C+q(d.getComponent(A[0]));};
/* ---- one cell: {T trees, B rocks, P plants, S sticks and small stones}, each thing {n number, t kind, k key, d where, a turn, v, sc} (inside withR) ---- */
const _o=[0,0,0,0],mir=x=>x<.06?Math.min(.9,.12-x):x>.94?Math.max(.1,1.88-x):x;/* stays in its slot */
function cellMake(P,c,st){const{s,C,N,R0}=P,f=Math.floor(c/(C*C)),ci=c%C,cj=Math.floor(c/C)%C,k=st.wild.k,W=st.water,O={c,T:[],B:[],P:[],S:[],all:[]},id='wz'+c.toString(36)+'_';
 _c.set(P.mid[c*3],P.mid[c*3+1],P.mid[c*3+2]);const w0=waterDist(_c,W);if(w0<-P.rad-3)return O;const dry=w0>P.rad+9;
 /* a giant tree with room round it, or a heap of rocks: in one of the four slots in the middle */
 const e=hs(s,c,1,901),gi=1+(hs(s,c,2,901)<.5?0:1),gj=1+(hs(s,c,3,901)<.5?0:1),G=e<.055*Math.min(1,k[0]*1.3)?1:e>1-.05*Math.min(1,k[1]*1.3)?2:0;
 const add=(L,t,n,d,x)=>{const r={n,t,k:id+n.toString(36),d:d.clone(),a:hs(s,c,n,77)*6.2832,...x};r.d.set(+d.x.toFixed(6),+d.y.toFixed(6),+d.z.toFixed(6));L.push(r);O.all.push(r);return r;};
 for(let b=0;b<4;b++)for(let a=0;a<4;a++){const i=ci*4+a,j=cj*4+b,q=f*4096+i,S=(b*4+a)*16,h=x=>hs(s,q,j,x),at=(x,y,o)=>dirOf(f,(i+x)/N*2-1,(j+y)/N*2-1,o);
  const u=((i+.5)/N*2-1)*K4,v=((j+.5)/N*2-1)*K4,X=Math.tan(u),Y=Math.tan(v),ar=(1+X*X)*(1+Y*Y)/Math.pow(1+X*X+Y*Y,1.5)*4*K4*K4/(N*N)*R0*R0/P.A,w=Math.sqrt(ar*P.A);/* how wide the slot is */
  at(.5,.5,_d);const wm=dry?99:waterDist(_d,W);if(wm<-2.6)continue;place(s,_d,R0,wm,_o);const big=G&&a===gi&&b===gj,by=G&&Math.abs(a-gi)<2&&Math.abs(b-gj)<2,m=.68/w;
  let px=m+(1-2*m)*h(11),py=m+(1-2*m)*h(12);if(big){px=.35+.3*h(11);py=.35+.3*h(12);}at(px,py,_d);const wd=dry?99:wm>4?wm:waterDist(_d,W);let bt=0;const pt=Math.min(.30,P.kT*wantT(_o))*ar,pb=Math.min(.62,P.kB*wantB(_o))*ar;
  if(G===1&&by){if(big&&wd>2.6){add(O.T,0,S,_d,{sc:1.75+.45*h(13)});bt=1;}}
  else if(G===2&&by){if(wd>1.3&&(big||h(14)<.42)){add(O.B,1,S,_d);bt=2;}}
  else if(h(14)<pt*k[0]){if(wd>1.2){add(O.T,0,S,_d);bt=1;}}
  else if(h(15)<pb/Math.max(.3,1-pt)*k[1]&&wd>1.3){add(O.B,1,S,_d);bt=2;}
  /* one or two sticks under a tree, small stones by a rock */
  if(bt)for(let z=0;z<(h(16)<.36?1:2);z++){const t=h(17+z)*6.2832,l=(1.1+.7*h(19+z)+(big&&bt===1?.7:0))/w,x=mir(px+Math.cos(t)*l),y=mir(py+Math.sin(t)*l);if(Math.hypot(x-px,y-py)*w<.8)continue;at(x,y,_e);if((dry?99:waterDist(_e,W))<.3)continue;add(O.S,bt===1?3:4,S+1+z,_e);}
  /* a tuft of plants, mostly of one kind: ferns and broad leaves in the woods, flowers on meadows, tall grass and bushes by the water */
  if(h(21)<Math.min(.86,P.kP*wantP(_o))*ar*k[2]){const y=h(22),v0=_o[3]>.45&&y<.62?(y<.36?2:4):_o[0]>.45?(y<.42?0:y<.74?1:y<.86?4:3):_o[2]>.35?(y<.76?3:y<.90?2:4):y<.36?2:y<.58?3:y<.74?1:y<.88?4:0,cx=.2+.6*h(23),cy=.2+.6*h(24),n=v0===4?2+Math.floor(h(25)*3):3+Math.floor(h(25)*4),rr=(bt===1?.92:1.05)*(big&&bt===1?1.5:1);
   for(let z=0;z<n;z++){const t=h(26+z)*6.2832,l=1.45*Math.sqrt(h(34+z))/w,x=mir(cx+Math.cos(t)*l),y1=mir(cy+Math.sin(t)*l);if(bt&&Math.hypot(x-px,y1-py)*w<rr)continue;at(x,y1,_e);if((dry?99:waterDist(_e,W))<.5)continue;
    add(O.P,2,S+3+z,_e,{v:h(42+z)<.78?v0:Math.floor(h(50+z)*5),sc:+(.8+.5*h(58+z)).toFixed(2)});}}}
 return O;}
const cell=(P,c,st)=>P.cells[c]||(P.made++,P.cells[c]=withR(st,()=>cellMake(P,c,st)));
/* what's gone for good, by cell: numbers in base 36 with commas between; '*' the whole cell, '~a3' all of the slots whose bits are set */
/* and what steps aside just now (state.tuck, 13zy-nature-aside): cell → numbers */const TK=new WeakMap(),tuckOf=(st,c)=>{if(!st.tuck)return null;let M=TK.get(st.tuck);if(!M){TK.set(st.tuck,M=new Map());for(const k in st.tuck)if(k.startsWith('wz')){const[a,b]=k.slice(2).split('_');(M.get(a)||M.set(a,[]).get(a)).push(b);}}return M.get(c.toString(36));};
const num=n=>n.toString(36),goneIn=(st,c)=>{const t=st.wild.x&&st.wild.x[c.toString(36)],k=tuckOf(st,c);if(!t&&!k)return null;const S=new Set(k);let m=0;if(t)for(const q of t.split(','))if(q==='*')m=65535;else if(q[0]==='~')m|=parseInt(q.slice(1),16);else S.add(q);return{has:n=>S.has(n)||m>0&&!!(m>>(parseInt(n,36)>>4)&1)};};
const goneAdd=(st,c,L)=>{const X=st.wild.x||(st.wild.x={}),k=c.toString(36);X[k]=[...(X[k]?X[k].split(','):[]),...L.map(num)].join();};
/* ---- a thing as a record ---- it leaves itself out of a save as long as it's as it grew (only as part of the world: copied by itself it's written out whole) */
const faceOf=q=>{const[a,b]=basisAt(q.d);return a.multiplyScalar(Math.cos(q.a)).addScaledVector(b,Math.sin(q.a)).toArray().map(x=>+x.toFixed(5));};
const plain=r=>{const it=ITEM_BY[r.type];return!(r.t0>1&&growP(r,it&&it.grow||60)<1);};
const same=r=>{const q=r.wzq;if(TY[q.t]!==r.type||r.p[0]!==q.d.x||r.p[1]!==q.d.y||r.p[2]!==q.d.z)return false;for(const k in r)if(!KEEP.has(k)||PICK[k]&&Date.now()-r[k]<PICK[k])return false;return true;},PICK={lt:6e4,bt:36e5},KEEP=new Set(['type','p','f','t0','lt','bt','cut','v','sc','tl']);
/* lt, bt: when its leaves or berries were picked. That counts for this long (PICK, ms), then it's as before; any other field makes it a changed thing for good */
const wear=(r,q,c)=>{Object.defineProperties(r,{wzq:{value:q,configurable:true,writable:true},wzc:{value:c,configurable:true,writable:true},toJSON:{value(k){return k===q.k&&same(r)&&plain(r)?undefined:r.wzp?undefined:{...r};},configurable:true,writable:true}});return r;};
const recOf=(q,c)=>{const r={type:TY[q.t],p:q.d.toArray(),f:faceOf(q)};if(q.t===2){r.v=q.v;r.sc=q.sc;}else r.t0=1;if(q.t===0&&q.sc)r.tl=+q.sc.toFixed(2);return wear(r,q,c);};
WCL.own=r=>!!r.wzq;
/* all of them, as records: st's cells one after another (kinds: a string of T B P S) */
WCL.job=function*(st,kinds='TBPS',face,cull=-2){const P=plan(st),L=[];for(let c=0;c<P.n;c++){if(face&&P.mid[c*3]*face.x+P.mid[c*3+1]*face.y+P.mid[c*3+2]*face.z<cull-.15)continue;const O=cell(P,c,st),g=goneIn(st,c);for(const q of kinds)for(const t of O[q])if(!(g&&g.has(num(t.n)))&&!(st.items[t.k]&&!st.items[t.k].wzq))L.push(recOf(t,c));if(c%6===5)yield;}return L;};
WCL.all=(st,kinds)=>{for(const it=WCL.job(st,kinds);;){const r=it.next();if(r.done)return r.value;}};
/* ---- does a planet need this? ---- the land in square metres, and what of each kind is missing on it */
const lack=(st,have)=>{const land=withR(st,()=>{let n=0;for(const d of FIB)if(waterDist(d,st.water)>.3)n++;return n/FIB.length*4*Math.PI*R*R;});return WCL.T.map((t,i)=>+Math.max(0,1-have[i]/Math.max(1,t*land)).toFixed(3));};
/* a new planet: true = its nature comes from here, nothing to grow */
WCL.fresh=st=>{const R0=st.size/2,m=st.lush||1,a=Math.min(60,Math.round(R0*R0*.09))*m,k=lack(st,[a,Math.min(40,Math.round(R0*R0*.05))*m,a*5]);if(Math.max(...k)<DEAD)return false;st.wild={v:1,s:Math.floor(Math.random()*2147483647),k:[1,1,1]};st.nature=st.loose=st.plants=1;return true;};
/* one from before: true = it got a number (save it). Where something stands, and some metres round all that's built, nothing will ever come */
WCL.setup=st=>{if(!st||st.wild||(st.theme||'earth')!=='earth'||!st.water||!(st.size>40))return false;const have=[0,0,0],wild=[],I=Object.values(st.items);for(const r of I){if(r.lot||!r.p)continue;const i=TY.indexOf(r.type);if(i>=0&&i<3&&isWild(r))have[i]++;}
 const k=lack(st,have);if(Math.max(...k)<DEAD)return false;let s=st.size*7919|0;for(const l of st.water.lakes||[])for(const x of l.slice(0,4))s=Math.imul(s^Math.round(x*1e5),0x85ebca6b)^s>>>13;
 st.wild={v:1,s:s&0x7fffffff,k};const P=plan(st),X={},hit=(d,r,F,rad)=>{/* cells within r metres of d */const cs=Math.cos(Math.min(Math.PI,(r+P.rad)/P.R0));for(let c=0;c<P.n;c++){if(d.x*P.mid[c*3]+d.y*P.mid[c*3+1]+d.z*P.mid[c*3+2]<cs)continue;for(const q of cell(P,c,st).all)if(F?insideLot(F,q.d,rad):d.distanceTo(q.d)*P.R0<r+(rad||0)*(RAD[TY[q.t]]||.5))(X[c]||(X[c]=new Set())).add(q.n);}};
 miniCtx(st,Object.entries(st.lots||{}).map(([k,l])=>[k,withR(st,()=>prepLot(l))]),()=>{for(const F of LF.values()){hit(F.c,Math.hypot(F.w,F.h)*T/2+7,F,6);}
  for(const r of I){if(r.lot||!r.p||!ITEM_BY[r.type])continue;const d=V().set(...r.p).normalize();if(isWild(r)){if(r.type!=='wplant')hit(d,(RAD[r.type]||.6)+.35,null,1);else wild.push(d);}else hit(d,radRec(r)+(r.type==='wreck'?5:4)+(BR[r.type]?BR[r.type][0]/2:0),null,1);}
  /* small plants: only what would stand in one */if(wild.length){const M=new Map();for(const d of wild){const c=cellAt(P,d);(M.get(c)||M.set(c,[]).get(c)).push(d);}for(const[c,L]of M)for(const q of cell(P,c,st).all)if(L.some(d=>d.distanceTo(q.d)*P.R0<.3+(RAD[TY[q.t]]||.3)))(X[c]||(X[c]=new Set())).add(q.n);}
  for(const s of st.paths||[])if(!s.e)try{const c=pathComp(s,P.R0);for(let i=0;i<=c.n;i++)hit(c.P[i],c.hw+2.2,null,1);}catch(e){console.warn('wild path',e);}
  /* connectors and the bridges between two houses */for(const f of Object.values(st.fills||{}))try{const S=fillShape(f);if(S)for(const u of[0,.25,.5,.75,1])for(let v=0;v<=1;v+=.125)hit(S.at(u,v,0).normalize(),4.5,null,1);}catch(e){console.warn('wild fill',e);}
  for(const b of Object.values(st.bridges||{}))try{const P=skyPath(b.a,b.b,b.m);if(P)for(let i=0;i<=P.N;i+=3)hit(P.dirs[i],4,null,1);}catch(e){console.warn('wild bridge',e);}
  if(st.landing)hit(V().set(...st.landing).normalize(),6,null,1);});
 st.wild.x={};for(const c in X){/* written short: whole slots, whole cells */const N=new Map(),G=X[c];for(const q of cell(P,+c,st).all){const s=q.n>>4;N.set(s,(N.get(s)??true)&&G.has(q.n));}let m=0;for(const[s,a]of N)if(a)m|=1<<s;const all=[...N.values()].every(a=>a),L=[...G].filter(n=>!(m>>(n>>4)&1)).map(num);st.wild.x[(+c).toString(36)]=all?'*':[...(m?['~'+m.toString(16)]:[]),...L].join();}return true;};
/* ---- the cells near you ---- */
const itemsNow=()=>typeof CAR!=='undefined'&&CAR&&CAR.all||state.items;/* the car swaps in a short list for a moment (13zy-car-drive) */
const mine=()=>WCL.st===state&&state&&state.wild;
/* something else stands on that spot by now, or your rocket does */
const block=(st,LFs)=>{const L=WCL.no?WCL.no(st):[];for(const r of Object.values(st.items))if(r.p&&!r.lot&&!r.y&&ITEM_BY[r.type]&&!ITEM_BY[r.type].over&&!(isWild(r)&&TY.includes(r.type)))L.push([V().set(...r.p).normalize(),radRec(r)+(r.type==='wreck'?3.4:0)+(BR[r.type]?BR[r.type][0]/2:0)]);
 for(const n of PLINE.stands(st))L.push([n,.55]);/* power lines' poles and boxes */
 return q=>{const r=q.t===2?.15:(RAD[TY[q.t]]||.5);for(const[d,k]of L)if(d.distanceTo(q.d)*R<k+r)return true;for(const F of LFs)if(insideLot(F,q.d,q.t?.6:.9))return true;return false;};};
const keyOf=c=>{const st=state,O=cell(plan(st),c,st);return O;};
/* a cell's records: which there should be now (E.on: number → thing) */
function cellIn(st,c,blk){const O=cell(plan(st),c,st),g=goneIn(st,c),E={c,O,on:new Map(),todo:[]};for(const q of O.all){if(g&&g.has(num(q.n)))continue;const r=st.items[q.k];if(r){/* saved, because it was growing back or was changed */if(!r.wzq&&r.p&&!r.lot){wear(r,q,c);}E.on.set(q.n,q);WCL.left.delete(q.k);continue;}if(blk(q))continue;E.todo.push(q);}return E;}
const count=n=>{if(typeof XPB!=='undefined'&&XPB.st===state)XPB.n+=n;/* nobody built these (12zs) */};
/* they're nothing for the belts and factories to look at again */
const quiet=f=>{const a=FAC.dirty,b=typeof BNB!=='undefined'?BNB.st:0;try{return f();}finally{FAC.dirty=a;if(typeof BNB!=='undefined')BNB.st=b;}};
function putOne(E,obj){const q=E.todo.pop();if(state.items[q.k]){E.on.set(q.n,q);return;}const r=recOf(q,E.c);state.items[q.k]=r;E.on.set(q.n,q);count(1);if(!obj)return;const w=q.t===0&&CTW.W.get(q.k);quiet(()=>addObj('items',q.k,r));/* a tree goes on as it was drawn */if(q.t===0){const e=CTW.L.get(q.k);if(e&&w&&w.q>=0){e.q=w.q;e.old=w.old;e.k=w.k;e.S=w.S;}CTW.W.delete(q.k);}}
function drop(E){syncOne(E);const I=state.items;let n=0;quiet(()=>{for(const q of E.on.values()){const r=I[q.k];if(!r)continue;if(!r.wzq||!same(r)||!plain(r)){WCL.left.add(q.k);continue;}delete I[q.k];removeObj('items',q.k);n++;}});count(-n);WCL.live.delete(E.c);E.O.bk=null;WCL.wet=1;}
/* what's missing from it was taken away */
function syncOne(E){const st=WCL.st,I=itemsNow(),L=[];for(const[n,q]of E.on)if(!I[q.k]&&!(st.tuck&&st.tuck[q.k])&&!(moving&&moving.key===q.k)){L.push(n);E.on.delete(n);}if(L.length){goneAdd(st,E.c,L);WCL.wet=1;}/* moved somewhere else: it won't grow here again either way, its key is taken */}
WCL.sync=()=>{if(mine())for(const E of WCL.live.values())syncOne(E);};
/* ---- playing with friends (13zy-co-2world) ---- WCL.grown(rec) = it's as it grew: whoever has the planet's number has it too. WCL.no(st) → [[direction, metres]...]: nothing wild stands there (the friends' rockets), or null.
   WCL.again(c): cell c is worked out anew at once: what's gone by now (state.wild.x) or in the way (no) goes, what isn't gone any more comes back. WCL.round(d,r): that for all cells within r metres. WCL.back(key): somebody had changed that thing, and now it's as it grew, or gone. WCL.near(st,d,r) = where trees and rocks of any planet stand */
WCL.no=null;WCL.grown=r=>!!r.wzq&&same(r)&&plain(r);
WCL.again=c=>{if(!mine())return;const O=plan(state).cells[c],E=WCL.live.get(c);if(O)O.bk=null;WCL.t=9;WCL.wet=1;if(!E)return;const blk=block(state,LF.values()),g=goneIn(state,c);let n=0;quiet(()=>{for(const q of E.on.values()){const r=state.items[q.k];if(!r||!WCL.grown(r)||!(g&&g.has(num(q.n)))&&!blk(q))continue;delete state.items[q.k];removeObj('items',q.k);n++;}});count(-n);WCL.live.set(c,cellIn(state,c,blk));/* what's missing is put in a frame later (stream) */};
WCL.round=(D,r)=>{if(!mine())return;WCL.sync();const S=new Set();for(const d of[].concat(D))for(const c of round(plan(state),d,r))S.add(c);for(const c of S)WCL.again(c);};
WCL.back=k=>{const r=state.items[k];if(r&&!WCL.grown(r)){delete state.items[k];quiet(()=>removeObj('items',k));count(-1);WCL.left.delete(k);}WCL.again(parseInt(k.slice(2),36));};
WCL.near=(st,d,r)=>{if(!st.wild)return[];const L=[];withR(st,()=>{const P=plan(st);for(const c of round(P,d,r)){const O=cell(P,c,st),g=goneIn(st,c);for(const t of[O.T,O.B])for(const q of t)if(!(g&&g.has(num(q.n)))&&d.distanceTo(q.d)*R<r)L.push(q.d);}});return L;};
/* leaving, or another planet came: nothing of this one stays in hand */
const clear=()=>{WCL.live.clear();WCL.left.clear();WCL.q.length=0;WCL.st=null;WCL.wet=1;CTW.W.clear();for(const b of WCL.B.values()){b.m.visible=false;b.m.count=0;}};
/* the cells within r metres of a place, nearest first */
const round=(P,d,r)=>{const L=[],cs=Math.cos(Math.min(Math.PI,(r+P.rad)/P.R0));for(let c=0;c<P.n;c++){const k=d.x*P.mid[c*3]+d.y*P.mid[c*3+1]+d.z*P.mid[c*3+2];if(k>=cs)L.push([c,k]);}return L.sort((a,b)=>b[1]-a[1]).map(x=>x[0]);};
const lots=st=>Object.values(st.lots||{}).map(prepLot);
/* where you'll be standing: everything round it is there before the world is built */
WCL.enter=st=>{clear();if(!st||!st.wild)return;WCL.st=st;withR(st,()=>{const P=plan(st),w=Object.values(st.items).find(r=>r.type==='wreck'&&r.p),d=V().set(...(w?w.p:st.landing||[0,1,0])).normalize(),blk=block(st,lots(st));for(const k in st.items)if(k.startsWith('wz'))WCL.left.add(k);
 for(const c of round(P,d,WCL.R)){const E=cellIn(st,c,blk);for(const q of E.todo){st.items[q.k]=recOf(q,c);E.on.set(q.n,q);}E.todo.length=0;WCL.live.set(c,E);}});};
/* a step back or forward in building: the state is another one, read from text, without them */
const carry=st=>{const old=WCL.st,LFs=lots(st),blk=block(st,LFs);WCL.st=st;for(const c of[...WCL.live.keys()]){const o=WCL.live.get(c),E=withR(st,()=>cellIn(st,c,blk));for(const q of E.todo){const r=old.items[q.k];st.items[q.k]=r&&r.wzq&&same(r)&&plain(r)?r:recOf(q,c);E.on.set(q.n,q);}E.todo.length=0;WCL.live.set(c,E);}WCL.wet=1;};
{const b0=bindWallet;bindWallet=function(st){const r=b0(st),o=WCL.st;if(st&&o&&st!==o&&st.wild&&o.wild&&state===o&&st.wild.s===o.wild.s&&st.visit===o.visit)try{carry(st);}catch(e){console.error('wild carry',e);}return r;};}
{const e0=enterWorld;enterWorld=function(st,k){try{WCL.enter(st);}catch(e){console.error('wild enter',e);clear();}return e0.apply(this,arguments);};}
{const n0=snapState;snapState=()=>{WCL.sync();return n0();};const s0=save;save=function(){WCL.sync();return s0.apply(this,arguments);};}
/* ---- what steps aside for a building (13zy-nature-aside) ---- WCL.slim(r): short, as it grew = 1. WCL.rec(key): that one worked out. WCL.away(d, r): [key, direction, record] of those within r metres that aren't records just now.
   WCL.give(key, record): it may come back → the record to put into state.items, or null when it's far off (it is only drawn there) */
const qOf=k=>{if(!mine()||!/^wz[0-9a-z]+_[0-9a-z]+$/.test(k))return null;const[a,b]=k.slice(2).split('_'),c=parseInt(a,36),P=plan(state);if(!(c<P.n))return null;const n=parseInt(b,36),q=cell(P,c,state).all.find(q=>q.n===n);return q?{c,q}:null;};
WCL.slim=r=>r.wzq&&same(r)&&plain(r)?1:{...r};
WCL.rec=k=>{const a=qOf(k);return a&&recOf(a.q,a.c);};
WCL.away=(d,r)=>{if(!mine())return[];const P=plan(state),L=[];for(const c of round(P,d,r)){const g=goneIn(state,c),E=WCL.live.get(c);for(const q of cell(P,c,state).all)if(!(g&&g.has(num(q.n)))&&!state.items[q.k]&&!(E&&!E.todo.includes(q))&&d.distanceTo(q.d)*R<r)L.push([q.k,q.d,recOf(q,c)]);}return L;};
WCL.skip=k=>{const E=WCL.live.get(parseInt(k.slice(2),36));if(E)E.todo=E.todo.filter(q=>q.k!==k);};
WCL.give=(k,r)=>{const a=qOf(k);if(!a)return r;const{c,q}=a,E=WCL.live.get(c),O=plan(state).cells[c];if(O)O.bk=null;const w=r.wzq?r:wear({...r},q,c);if(E){E.on.set(q.n,q);return w;}if(same(w)&&plain(w))return null;WCL.left.add(k);return w;};
/* ---- every frame (before the light) ---- */
const spot=o=>{if(fp&&fp.p)return o.copy(fp.p).normalize();return o.copy(cam.f).normalize();};
function stream(dt){const P=plan(state),out=!fp&&!intro,r=out?Math.min(60,WCL.R*.7+cam.dist*.55):WCL.R;spot(_c);
 if((WCL.t+=dt)>.25||_c.distanceTo(WCL.at)*R>1.5){WCL.t=0;WCL.at.copy(_c);const near=round(P,_c,r),keep=Math.cos(Math.min(Math.PI,(r+WCL.OUT+P.rad)/R));WCL.q=near.filter(c=>{const E=WCL.live.get(c);return!E||E.todo.length;});
  for(const E of[...WCL.live.values()]){const c=E.c*3;if(_c.x*P.mid[c]+_c.y*P.mid[c+1]+_c.z*P.mid[c+2]<keep&&!moving)drop(E);}
  /* grown back since, out of your sight */if(WCL.left.size)for(const k of WCL.left){const q=state.items[k];if(!q){WCL.left.delete(k);continue;}const c=parseInt(k.slice(2),36);if(!WCL.live.has(c)&&_c.distanceTo(_e.set(...(q.p||[0,1,0])))*R>r+WCL.OUT){if(!q.wzq){const t=cell(P,c,state).all.find(t=>t.k===k);if(!t){WCL.left.delete(k);continue;}wear(q,t,c);}
    if(same(q)&&plain(q)){delete state.items[k];quiet(()=>removeObj('items',k));count(-1);WCL.left.delete(k);WCL.wet=1;}}}}
 if(!WCL.q.length)return;const t0=performance.now();let blk=null;/* more at a time when they're close already (the car, a jump) */
 while(WCL.q.length){const c=WCL.q[0];let E=WCL.live.get(c);if(!E){blk=blk||block(state,LF.values());E=cellIn(state,c,blk);WCL.live.set(c,E);}
  const k=c*3,near=_c.x*P.mid[k]+_c.y*P.mid[k+1]+_c.z*P.mid[k+2]>Math.cos((13+P.rad)/R),ms=near?5:WCL.ms;while(E.todo.length){putOne(E,true);WCL.wet=1;if(performance.now()-t0>ms)return;}WCL.q.shift();if(performance.now()-t0>ms)return;}}
/* ---- what's drawn from afar ---- */
const _M=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=V(),_s=V(),_o3=new THREE.Object3D();
const looks=(q,st)=>{const r={type:TY[q.t],p:q.d.toArray(),v:q.v,sc:q.sc},F=NAT.far(r);freeFrame(_o3,q.d,V().set(...faceOf(q)),0);_q.setFromAxisAngle(_s.set(0,1,0),F.turn);q.F=F;q.M=new THREE.Matrix4().compose(_o3.position,_o3.quaternion.multiply(_q),_s.setScalar(F.sz));q.F.b=null;return F;};
function batch(q){const F=q.F;let b=WCL.B.get(F.k);if(b)return b;/* a shape that isn't made yet: two a frame */if(!NAT.geo.has(F.gk)){if(WCL.gn>=(LND.on||WCL.all1?40:2)){WCL.owe=1;return null;}WCL.gn++;}
 const g=F.geo(),m=new THREE.InstancedMesh(g,F.mat,16);m.count=0;m.visible=false;m.frustumCulled=false;m.raycast=()=>{};if(F.depth)m.customDepthMaterial=F.depth;m.userData.tree=1;if(F.lite)m.userData={noShadow:1,recvShadow:1,tree:1};m.castShadow=!F.lite;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(!WCL.G){WCL.G=new THREE.Group();WCL.G.matrixAutoUpdate=false;scene.add(WCL.G);}WCL.G.add(m);b={m,n:0,cap:16};WCL.B.set(F.k,b);return b;}
const push=(q,f)=>{const b=batch(q);if(!b)return false;if(b.n>=b.cap){b.cap*=2;const a=new THREE.InstancedBufferAttribute(new Float32Array(b.cap*16),16);a.array.set(b.m.instanceMatrix.array);a.setUsage(THREE.DynamicDrawUsage);b.m.dispose();b.m.instanceMatrix=a;}const A=b.m.instanceMatrix.array,o=b.n++*16,E=q.M.elements;for(let i=0;i<16;i++)A[o+i]=i<12?E[i]*f:E[i];return true;};
/* a tree that is only drawn, the way 12p3 keeps them */
const STUB={visible:true,parent:true};
const treeOf=(q,c)=>{const r=recOf(q,c),s=ctSpec(r,CTW.look),k=s.sc,e={key:q.k,rec:r,o:STUB,s,q:-1,old:-1,k:1,g:1,sz:k,at:V().copy(q.d).multiplyScalar(R+2*k),up:q.d,M:new THREE.Matrix4(),A:[s.off,s.ha,1,s.row+s.fr],S:[0,0,-9,0],N:[0,0,0,0]};freeFrame(_o3,q.d,_s.set(...r.f),0);e.M.compose(_o3.position,_o3.quaternion,_p.set(k,k,k));return e;};
function pack(){const P=plan(state),st=state,I=itemsNow(),cp=camera.position,rc=cp.length()||1,Q=GFX.q in FARQ?GFX.q:'medium',fq=FARQ[Q]*.62/Math.tan(camera.fov*Math.PI/360),N=NEAR[Q],all=mapBig||document.body.classList.contains('invopen');WCL.owe=0;WCL.gn=0;const nr=WCL.nr=performance.now();
 for(const b of WCL.B.values())b.n=0;const hc=rc<=R?.12:hzAngle(rc),aT=Math.max(all?1.7:0,hc+hzAngle(R+9)+P.rad/R),aB=hc+hzAngle(R+1.4)+P.rad/R,ux=cp.x/rc,uy=cp.y/rc,uz=cp.z/rc,cT=Math.cos(Math.min(Math.PI,aT)),cB=Math.cos(Math.min(Math.PI,aB)),W=new Set(),hz=h=>Math.cos(Math.min(Math.PI,hc+hzAngle(R+h)+.6/R)),hS=hz(.22),hP=hz(.95),hB=hz(1.7);let late=0;
 const f2=(F,d2)=>{const a=F[0]*fq,b=F[1]*fq;return d2<=a*a?1:d2>=b*b?0:(b-Math.sqrt(d2))/(b-a);},far=FAR.B[1]*fq+P.rad+2;
 for(let c=0;c<P.n;c++){const x=P.mid[c*3],y=P.mid[c*3+1],z=P.mid[c*3+2],k=x*ux+y*uy+z*uz;if(k<cT)continue;
  /* cells nobody has worked out yet: a few milliseconds a time, the rest at the next look */if(!P.cells[c]){if(performance.now()-nr>(LND.on?9:2.5)){late=1;continue;}cell(P,c,st);}
  const O=P.cells[c],E=WCL.live.get(c);if(!O.gx||O.gs!==st||O.gk!==st.tuck||O.gt!==(st.wild.x&&st.wild.x[c.toString(36)])){O.gk=st.tuck;O.gx=goneIn(st,c)||new Set();O.gs=st;O.gt=st.wild.x&&st.wild.x[c.toString(36)];if(!E)O.bk=null;}
  if(!E&&!O.bk){WCL.blk=WCL.blk||block(st,LF.values());O.bk=new Set();for(const q of O.all)if(WCL.blk(q))O.bk.add(q.n);}const no=q=>O.gx.has(num(q.n))||(E?!E.on.has(q.n)&&!E.todo.includes(q):O.bk.has(q.n));
  for(const q of O.T){if(I[q.k]||no(q))continue;W.add(q.k);if(!CTW.W.has(q.k))CTW.W.set(q.k,treeOf(q,c));}
  if(k<cB)continue;const dx=x*R-cp.x,dy=y*R-cp.y,dz=z*R-cp.z,dc=Math.sqrt(dx*dx+dy*dy+dz*dz);if(dc>far&&(fp||!E))continue;
  for(const[L,F,i]of[[O.B,FAR.B,0],[O.P,FAR.P,2],[O.S,FAR.S,3]]){if(dc-P.rad-1>F[1]*fq&&(fp||!E))continue;for(const q of L){const r=I[q.k];if(!r&&no(q))continue;const ax=q.d.x*R-cp.x,ay=q.d.y*R-cp.y,az=q.d.z*R-cp.z,d2=ax*ax+ay*ay+az*az,low=q.d.x*ux+q.d.y*uy+q.d.z*uz<(i===3?hS:i===2&&q.v!==4?hP:hB);/* below the horizon, by how tall it is */
    if(r){/* it's here: itself when near or changed, else one of the many */const o=objs.items.get(q.k);if(!o)continue;const n=N[i===2&&q.v===4?1:i],nearer=!fp||all||d2<n*n*(o.userData.wzOff?.94:1)||!r.wzq||!plain(r)||!same(r);if(nearer){if(o.userData.wzOff){o.userData.wzOff=0;if(!o.userData.hzOff)o.visible=true;}continue;}
      if(!q.F)looks(q,st);if((low||push(q,f2(F,d2)))&&!o.userData.wzOff){o.userData.wzOff=1;if(o.userData.hzOff)o.userData.hzOff=0;}if(o.userData.wzOff)o.visible=false;continue;}
    const f=f2(F,d2);if(f<=.02)continue;if(low)continue;if(!q.F){if(performance.now()-nr>(LND.on?12:4.5)){late=1;continue;}looks(q,st);}push(q,f);}}}
 WCL.blk=null;for(const k of CTW.W.keys())if(!W.has(k))CTW.W.delete(k);CTW.wet=1;
 for(const b of WCL.B.values()){const m=b.m,a=m.instanceMatrix;m.count=b.n;m.visible=b.n>0;if(b.n){a.clearUpdateRanges();a.addUpdateRange(0,b.n*16);a.needsUpdate=true;}}
 WCL.wet=late||WCL.owe?1:0;}
const _at=V();
WCL.tick=dt=>{if(!state)return;if(!state.wild){if(WCL.st||WCL.on){clear();WCL.on=0;}return;}if(WCL.st!==state){/* came in some other way */if(WCL.st)clear();WCL.st=state;for(const k in state.items)if(k.startsWith('wz'))WCL.left.add(k);}WCL.on=1;
 const go=!FLY.on&&!LND.on&&!LND.defer&&!flight;if(go&&!(typeof TRD!=='undefined'&&TRD.q.length))stream(dt);const lim=Math.max(1,(camera.position.length()-R)*.04);WCL.pt+=dt;
 if(WCL.pt>(WCL.wet?.05:1.2)||WCL.pt>.12&&camera.position.distanceTo(_at)>lim){WCL.pt=0;_at.copy(camera.position);groups.items.visible?pack():0;}
 /* the rest of the planet, bit by bit, so that nothing has to be worked out on the way */
 const P=plan(state);if(P.made<P.n&&!WCL.wet){const t0=performance.now();while(WCL.bg<P.n&&performance.now()-t0<.7){if(!P.cells[WCL.bg])cell(P,WCL.bg,state);WCL.bg++;}if(WCL.bg>=P.n)WCL.bg=0;}};
{const l0=lightTick;lightTick=function(dt){try{WCL.tick(dt);}catch(e){if(!WCL.err){WCL.err=1;console.error('wild cells',e);}}return l0(dt);};}
/* where all trees stand, for the leaves and the snow under them (13e5-slow-seasons): the number they're known by and a function that gives [where, size, early or late] */
WCL.trees=()=>{const st=state;if(!st||!st.wild)return null;let h=0,n=0;const L=[...CTW.L.values()].filter(e=>e.sz&&!(e.rec.wzq&&same(e.rec)&&plain(e.rec)));for(const e of L){n++;h=h*31+Math.round(e.sz*8)*7+Math.round(e.at.x*9)|0;}const X=st.wild.x;if(X)for(const c in X)h=h*31+X[c].length+parseInt(c,36)|0;if(st.tuck)for(const k in st.tuck)if(k.startsWith('wz'))h=h*31+k.charCodeAt(k.length-1)*7+k.length+parseInt(k.slice(2),36)|0;
 return{sig:'w'+st.wild.s+'/'+n+'/'+h,list(){const P=plan(st),I=itemsNow(),A=L.map(e=>[e.at.clone().normalize(),e.sz,e.s.off]);for(let c=0;c<P.n;c++){const O=cell(P,c,st),g=goneIn(st,c);for(const q of O.T){const r=I[q.k];if(g&&g.has(num(q.n))||O.bk&&O.bk.has(q.n)||r&&!(r.wzq&&same(r)&&plain(r)))continue;const s=ctSpec(r||recOf(q,c),CTW.look);A.push([q.d,s.sc,s.off]);}}return A;}};};
/* ---- far copies of a whole planet ---- trees join the others in ctFar (12p3), rocks are drawn as one batch per shape */
const without=st=>{const I={};for(const k in st.items)if(!st.items[k].wzq)I[k]=st.items[k];return I;};
{const m0=miniContent;miniContent=function*(st,face,cull,out,e){if(!st.wild||!CT_T){yield*m0(st,face,cull,out,e);return;}const L=yield*WCL.job(st,'TB',cull?face:null,MINI_CULL),I=without(st),rock=[];for(const r of L)if(r.type==='pine')I[r.wzq.k]=r;else rock.push(r);yield;
  yield*m0(Object.create(st,{items:{value:I,enumerable:true}}),face,cull,out,e);
  const by=new Map();let n=0;for(const r of rock){const F=NAT.far(r);freeFrame(_o3,r.wzq.d,_s.set(...r.f),0);_q.setFromAxisAngle(_s.set(0,1,0),F.turn);const M=new THREE.Matrix4().compose(_o3.position,_o3.quaternion.multiply(_q),_s.setScalar(F.sz));(by.get(F.k)||by.set(F.k,[F,[]]).get(F.k))[1].push(M);if(++n%40===0)yield;}
  for(const[F,Q]of by.values()){const m=new THREE.InstancedMesh(F.geo(),F.mat,Q.length);Q.forEach((M,i)=>m.setMatrixAt(i,M));m.frustumCulled=false;m.raycast=()=>{};m.userData={noShadow:1};out.g.add(m);yield;}};}
/* the little worlds on the rocket's screen show at most 170 things: some hundred trees and rocks to choose from, from all round */
{const g0=glbBuild;glbBuild=function*(G,st){if(!st.wild){yield*g0(G,st);return;}const L=yield*WCL.job(st,'TB'),I=without(st),T=L.filter(r=>r.type==='pine'),B=L.filter(r=>r.type!=='pine'),some=(A,n)=>{const s=Math.max(1,A.length/n);for(let i=0;i<A.length;i+=s){const r=A[Math.floor(i)];I[r.wzq.k]=r;}};some(T,1500);some(B,60);yield;yield*g0(G,Object.create(st,{items:{value:I,enumerable:true}}));};}
}
