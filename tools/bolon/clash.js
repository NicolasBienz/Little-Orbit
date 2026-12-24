/* clash.js: what on Bolon passes through what.
     sh tools/items/r.sh file tools/bolon/clash.js        (after bol0.js: you must be on Bolon)
     sh tools/items/r.sh eval 'CLASH("store")'            plaza food hotel store zoo park; a text, worst first
     CLASH(place,{min:.05,  metres deep before it counts
                  in:1,     also parts of one thing against each other (nested K.at groups)
                  max:80, only:/rack/,
                  top:4})   forget what happens above 4 m (ironwork of roofs meets on purpose)
   It draws the place's buildings again without showing them (its generator with a bolMake that only writes down where every part goes, bent to the ball as built) and compares the parts as solid
   shapes. A "thing" is an outermost K.at group or a kit call (K.lamp...); parts drawn outside any group are only compared with things. Lists:
     WALL    a thing deep in a wall             FLOOR  a thing through a floor or ceiling (K.slab, K.rslab)
     CLASH   two things in each other           WINDOW something stands before a window inside (up to .55 m)      DOOR something in a doorway (.8 m either side)
     GHOST   you can walk through it: a thing as big as you'd bump into, without a solid (K.cb, K.cc)                AIR   a solid with nothing in it
     BENT    a straight piece so long that its middle sinks into the curved ground (over 3 cm)
   Names: kind of parts @ x,y,z in the place's own metres (as in BP(place,x,z,h)). After "zoo" or "park" start the browser again: their lists of rides and animals are filled a second time. */
window.CLASHREC=(place)=>{
  const gens={plaza:()=>bolPlaza(),food:()=>bolFood(),hotel:()=>bolHotel(),store:()=>bolStore(),zoo:()=>bolZoo(),park:()=>bolPark()};
  const P=[],Z=[],SOL=[],BENT=[],oM=bolMake,oF=bolProp,oT=bolPut,oFl=bolFlush,oPuff=bolPuff,keep={anim:BOL.anim.slice(),prop:BOL.prop.slice(),spots:BOL.spots,ST:BOL.ST,puffs:BOL.puffs&&BOL.puffs.slice(),CH:BOL.CH&&BOL.CH.slice()};let nT=0;
  const pc=v=>{const l=v.length(),[x,z]=bolXZ(place,v.clone().multiplyScalar(1/l));return[x,l-BOL_R,z];};
  const wrap=(K,id,prop)=>{let path=[],cur=null,mute=0,leafN=0;const W=(x,y,z)=>prop?prop(x,y,z):pc(K.wp(x,y,z));
    const add=(pts,name,ex={})=>{if(mute||pts.length<3)return;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of pts)for(let k=0;k<3;k++){if(p[k]<lo[k])lo[k]=p[k];if(p[k]>hi[k])hi[k]=p[k];}const c=[0,1,2].map(k=>(lo[k]+hi[k])/2);if(Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])<.05)return;const o=W(0,0,0),ax=[[1,0,0],[0,1,0],[0,0,1]].map(q=>{const w=W(q[0]*.2,q[1]*.2,q[2]*.2),d=[w[0]-o[0],w[1]-o[1],w[2]-o[2]],l=Math.hypot(...d)||1;return d.map(v=>v/l);});
      P.push({pts,lo,hi,c,ax,name,root:!path.length,path:path.length?path.slice():[{n:++nT,k:name}],prop:!!prop,...ex});};
    const V0=K.V;K.V=(x,y,z,...r)=>{if(!mute){const w=W(x,y,z);if(cur)cur.push(w);else if(path.length)(path[path.length-1].raw=path[path.length-1].raw||[]).push(w);}return V0(x,y,z,...r);};
    const grp=(k,f)=>{const g={n:++nT,k};path.push(g);try{return f();}finally{if(g.raw)add(g.raw,'raw');path.pop();}};
    const at0=K.at;K.at=(x,y,z,a,f)=>at0(x,y,z,a,()=>grp('',f));
    const leaf=(n,cut)=>{const f0=K[n];if(!f0)return;K[n]=(...a)=>{if(cur||mute)return f0(...a);cur=[];let r;const w0=path;try{r=f0(...a);}finally{const q=cur;cur=null;K.__c=q;}const q=K.__c;for(const s of cut?cut(q,a):[q])add(s,n);return r;};};
    const rows=(q,n)=>{const m=Math.floor(q.length/n),R=[];if(m<2)return[q];for(let i=0;i+1<m;i++)R.push(q.slice(i*n,(i+2)*n));return R;};
    for(const n of['box','ball','face','bar','patch','cloth','slab','rslab','rock'])leaf(n);leaf('lathe',(q,a)=>rows(q.slice(0,a[0].length*(a[1]+1)),a[1]+1));leaf('tube',(q,a)=>rows(q.slice(0,a[0].length*a[2]),a[2]));
    const bx=K.box;K.box=(w,h,d,i,o={})=>{const L=Math.max(w,d),s=L*L/8/BOL_R;if(s>.03&&W(o.x||0,o.y||0,o.z||0)[1]<1&&!prop&&!mute&&!cur)BENT.push([s,`box ${w.toFixed(1)}x${h}x${d.toFixed(1)}`,W(o.x||0,o.y||0,o.z||0)]);return bx(w,h,d,i,o);};
    for(const n of['slab','rslab']){const f=K[n];K[n]=(...a)=>{const i=P.length,r=f(...a);const o=a[a.length-1]||{};for(let k=i;k<P.length;k++)P[k].floor=1;return r;};}
    /* leaves, signs, lamps on a wire: soft or flat */for(const n of['blade','flowers','sg','bulbs','text','hedgeTop','heap'])if(K[n]){const f=K[n];K[n]=(...a)=>{mute++;try{return f(...a);}finally{mute--;}};}
    /* walls: strips between the openings */const pw=K.pw;K.pw=(L,H,T,i,o={})=>grp('wall',()=>{const op=o.open||[],X=L/2,xs=[...new Set([-X,X,...op.flatMap(q=>[q.x-q.w/2,q.x+q.w/2])].map(v=>+v.toFixed(3)))].sort((a,b)=>a-b),bxp=(x0,x1,y0,y1,z0,z1)=>[[x0,y0,z0],[x1,y0,z0],[x0,y1,z0],[x1,y1,z0],[x0,y0,z1],[x1,y0,z1],[x0,y1,z1],[x1,y1,z1]].map(p=>W(...p));
      for(let k=0;k+1<xs.length;k++){const a=xs[k],b=xs[k+1],m=(a+b)/2;if(b-a<.02)continue;let y=0;for(const q of op.filter(q=>Math.abs(q.x-m)<q.w/2).sort((p,r)=>p.y-r.y)){if(q.y>y+.02)add(bxp(a,b,y,q.y,-T/2,T/2),'wall',{wall:1});y=q.y+q.h;}if(y<H-.02)add(bxp(a,b,y,H,-T/2,T/2),'wall',{wall:1});}
      if(o.inn!==null)for(const q of op){const dr=q.y<.15&&q.h>1.8,e=.10;const[z0,z1]=dr?[-T/2-.8,T/2+.8]:[-T/2-.55,-T/2-.02],pts=bxp(q.x-q.w/2+e,q.x+q.w/2-e,dr?.12:q.y+.06,dr?1.9:q.y+q.h-.1,z0,z1),n=P.length;add(pts,dr?'door':'window');if(P.length>n){const z=P.pop();z.path=path.slice();z.door=dr;Z.push(z);}}
      mute++;try{return pw(L,H,T,i,o);}finally{mute--;}});
    /* names: the kit's own things */for(const n in K){if(typeof K[n]!=='function'||n.length<3||'box ball face bar patch cloth slab rslab rock lathe tube blade flowers sg bulbs text hedgeTop heap pw push pop tone wear shade into sway spot out wallSolid pick'.split(' ').includes(n))continue;const f=K[n];K[n]=(...a)=>grp(n,()=>f(...a));}
    const cb=K.cb,cc=K.cc,sol=(pts,y0)=>{if(prop)return;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of pts)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}SOL.push({pts,lo,hi,path:path.map(g=>g)});};
    K.cb=(x,y,z,a,b,c)=>{sol([-1,1].flatMap(i=>[-1,1].flatMap(j=>[-1,1].map(k=>W(x+i*a,y+j*b,z+k*c)))));return cb(x,y,z,a,b,c);};K.cc=(r,y0,y1,x=0,z=0)=>{const q=[];for(let i=0;i<12;i++)for(const y of[y0,y1])q.push(W(x+Math.cos(i*.5236)*r,y,z+Math.sin(i*.5236)*r));sol(q);return cc(r,y0,y1,x,z);};
    return K;};
  const buf=()=>bkBuf();
  try{BOL.spots={};BOL.ST=[];
    bolMake=function*(id,x,z,yaw,o,f){const C={a:buf(),i:buf(),g:buf(),l:buf(),lamps:[],id,...o},K=wrap(bkExt(atlBuild(0,0,0,0,(o.seed||7)+x*3+z*7,{frame:bolLocal(id,x,z,yaw),r0:BOL_R,buf:C.a,st:[]}),C),id);K.spot=(k,x,y,z,a=0,e={})=>{const s={k,p:K.wp(x,y,z),f:new THREE.Vector3(1,0,0),at:id,...e};(BOL.spots[id]=BOL.spots[id]||[]).push(s);return s;};const r=f(K,C);if(r&&r.next)yield*r;return C;};
    bolFlush=function*(){};bolPuff=()=>{};bolProp=(f)=>{const o=new THREE.Group();o.userData.mk=f;return o;};
    bolPut=(m,K,x,y,z,yaw=0)=>{if(m.userData.mk&&K&&K.wp){const p=K.wp(x,y,z),u=p.clone().normalize(),f=K.wp(x+Math.sin(yaw)*.3,y,z+Math.cos(yaw)*.3).sub(p).normalize(),r=new THREE.Vector3().crossVectors(u,f).normalize(),ff=new THREE.Vector3().crossVectors(r,u);m.position.copy(p);const C={a:buf(),g:buf(),i:buf(),l:buf(),lamps:[]};let Q;const K2=bkExt(atlBuild(0,0,0,0,11,{frame:{o:new THREE.Vector3(0,1,0),x:new THREE.Vector3(1,0,0),z:new THREE.Vector3(0,0,1)},r0:1,buf:C.a,st:[],flat:1,nosolid:1}),C),wp=K2.wp;wrap(K2,place,(a,b,c)=>{const w=wp(a,b,c);return pc(p.clone().addScaledVector(r,w.x).addScaledVector(u,w.y).addScaledVector(ff,w.z));});K2.at(0,0,0,0,()=>m.userData.mk(K2));}m.userData.q0=m.quaternion.clone();return m;};
    const g=gens[place]();let n=0;while(!g.next().done&&n++<5000);}
  finally{bolMake=oM;bolProp=oF;bolPut=oT;bolFlush=oFl;bolPuff=oPuff;BOL.anim.length=0;BOL.anim.push(...keep.anim);BOL.prop.length=0;BOL.prop.push(...keep.prop);if(keep.puffs){BOL.puffs.length=0;BOL.puffs.push(...keep.puffs);}if(keep.CH){BOL.CH.length=0;BOL.CH.push(...keep.CH);}window.CLSPOT=BOL.spots;BOL.spots=keep.spots;BOL.ST=keep.ST;}
  return{P,Z,SOL,BENT};};
/* how deep two solid shapes are in each other (0: apart) */
window.CLDEEP=(A,B,min=0)=>{for(let k=0;k<3;k++)if(Math.min(A.hi[k]-B.lo[k],B.hi[k]-A.lo[k])<=min)return 0;let best=1e9;const dc=[A.c[0]-B.c[0],0,A.c[2]-B.c[2]],l=Math.hypot(dc[0],dc[2]),X=[...(A.ax||[]),...(B.ax||[]),[0,1,0]];if(l>.01)X.push([dc[0]/l,0,dc[2]/l]);for(let i=0;i<6;i++)X.push([Math.cos(i*.5236),0,Math.sin(i*.5236)]);
  for(const a of X){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of A.pts){const d=p[0]*a[0]+p[1]*a[1]+p[2]*a[2];if(d<a0)a0=d;if(d>a1)a1=d;}for(const p of B.pts){const d=p[0]*a[0]+p[1]*a[1]+p[2]*a[2];if(d<b0)b0=d;if(d>b1)b1=d;}const o=Math.min(a1-b0,b1-a0);if(o<=min)return 0;if(o<best)best=o;}return best;};
window.CLASH=(place,o={})=>{const min=o.min??.05,D=window.CLASHD=CLASHREC(place),{P,Z,SOL,BENT}=D,cell=1.5,G=new Map(),out=new Map(),f=v=>v.toFixed(1),T=new Map();
  for(const p of P){const t=p.path[0];let e=T.get(t.n);if(!e)T.set(t.n,e={k:{},lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],wall:0,P:[]});e.P.push(p);if(p.wall)e.wall=1;for(const g of p.path)if(g.k)e.k[g.k]=1;e.k[p.name]=1;for(let k=0;k<3;k++){e.lo[k]=Math.min(e.lo[k],p.lo[k]);e.hi[k]=Math.max(e.hi[k],p.hi[k]);}}
  const nm=p=>{const e=T.get(p.path[0].n),s=p.path.map(g=>g.k).filter(Boolean);return`${(s.length?s.join('>')+'>':'')+p.name}${p.prop?'(moves)':''} of [${Object.keys(e.k).slice(0,7)}] ${f((e.lo[0]+e.hi[0])/2)},${f(e.lo[1])}..${f(e.hi[1])},${f((e.lo[2]+e.hi[2])/2)}`;};
  const put=(kind,key,d,txt,at)=>{const k=kind+key,q=out.get(k);if(!q||d>q.d)out.set(k,{kind,d,txt,at,n:(q?q.n:0)+1});else q.n++;};
  const cells=(p,f)=>{for(let x=Math.floor(p.lo[0]/cell);x<=Math.floor(p.hi[0]/cell);x++)for(let y=Math.floor(p.lo[1]/cell);y<=Math.floor(p.hi[1]/cell);y++)for(let z=Math.floor(p.lo[2]/cell);z<=Math.floor(p.hi[2]/cell);z++)f(x+','+y+','+z);};
  P.forEach((p,i)=>{p.i=i;p.seen=-1;cells(p,k=>{let g=G.get(k);if(!g)G.set(k,g=[]);g.push(p);});});
  const lev=(a,b)=>{const n=Math.min(a.path.length,b.path.length);for(let i=0;i<n;i++)if(a.path[i].n!==b.path[i].n)return i;return a.path.length===b.path.length?-1:-2;};
  for(const a of P)cells(a,k=>{for(const b of G.get(k)){if(b.i<=a.i||b.seen===a.i)continue;b.seen=a.i;const L=lev(a,b);if(L<0||L>0&&!o.in)continue;const wl=a.wall||b.wall,fl=a.floor||b.floor;if((a.wall||a.floor)&&(b.wall||b.floor)||a.root&&b.root)continue;const d=CLDEEP(a,b,min);if(!d)continue;const at=[0,1,2].map(k=>(Math.max(a.lo[k],b.lo[k])+Math.min(a.hi[k],b.hi[k]))/2);if(o.top&&at[1]>o.top)continue;put(wl?'WALL':fl?'FLOOR':'CLASH',a.path[L].n+'_'+b.path[L].n,d,`${nm(a)}  ><  ${nm(b)}`,at);}});
  for(const z of Z){const wall=z.path[0].n;cells(z,k=>{for(const b of G.get(k)||[]){if(b.zs===z||b.path[0].n===wall||b.wall||b.floor)continue;b.zs=z;const d=CLDEEP(z,b,.04);if(d)put(z.door?'DOOR':'WINDOW',z.path.map(g=>g.n)+'_'+f(z.c[0])+f(z.c[2])+'_'+b.path[0].n,b.hi[1]-z.lo[1],nm(b),z.c);}});}
  /* solids against what is drawn */const near=(q,L,m)=>L.some(s=>CLDEEP(s,q,m));for(const s of SOL)s.c=[0,1,2].map(k=>(s.lo[k]+s.hi[k])/2);
  for(const[n,e]of T){if(e.wall)continue;for(const p of e.P){if(p.prop||p.floor||p.name==='cloth'||p.name==='raw')continue;const y0=Math.max(p.lo[1],.35),w=Math.max(p.hi[0]-p.lo[0],p.hi[2]-p.lo[2]),t=Math.min(p.hi[1],1.7)-y0;if(p.lo[1]>1.4||t<.12||w<.3)continue;if(!near(p,SOL,.02))put('GHOST',n,w,nm(p),p.c);}}
  for(const s of SOL){if(s.lo[1]>1.6||s.hi[1]<.3)continue;const w=Math.min(s.hi[0]-s.lo[0],s.hi[2]-s.lo[2]);if(!P.some(p=>CLDEEP(p,s,.01)))put('AIR',s.c.map(f),w,'solid',s.c);else{/* how much of it is empty: tried at its corners */const X=[0,1,2,3].map(i=>[i&1?s.hi[0]-.12:s.lo[0]+.12,s.c[1],i&2?s.hi[2]-.12:s.lo[2]+.12]);}}
  BENT.forEach(([d,t,p])=>put('BENT',t+p.map(f),d,t,p));
  const R=[...out.values()].filter(q=>!o.only||o.only.test(q.txt)).sort((a,b)=>b.d-a.d),K=['WALL','FLOOR','CLASH','WINDOW','DOOR','GHOST','AIR','BENT'];return`${place}: ${P.length} parts, ${T.size} things, ${SOL.length} solids. `+K.map(k=>k+' '+R.filter(q=>q.kind===k).length).join(', ')+'\n'+K.map(k=>{const L=R.filter(q=>q.kind===k);return L.length?`--- ${k}\n`+L.slice(0,o.max||80).map(q=>`${q.d.toFixed(2)} at ${q.at.map(f).join(',')}  ${q.txt}${q.n>1?' x'+q.n:''}`).join('\n')+'\n':'';}).join('');};
'CLASH ready'
