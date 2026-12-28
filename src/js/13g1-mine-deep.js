/* ---------- the deep mine (13g1): a shaft, three levels and the Heart, under the caves of 13g ----------
   Files: 13g1 the place (shapes, rock, water, lava, crystals) · 13g2 digging and the pack · 13g3 lift, rails, carts · 13g4 dangers, dynamite, lamp · 13g5 life and finds.
   Saved in st.mine (mineV 3, mnUpgrade): shaft {c direction, g which way its gates look (direction)}, flats, mouths[3] (the shaft's hole), cart (the track from Level 2 up to the pit, points
   on its floor), plugs (blocked ways on Level 1) and Level 1's new passages in segs. Everything deeper comes from the seed again each time (mnLv), so it can still be changed here.
   Lengths are true metres; depth = metres under the plain; a place on Level 2 or 3 = [s metres from the shaft along that level, φ degrees round it (0 = towards the pit), depth of the floor, radius, flatness v].
     Level 1  to 24 m  coal, iron, copper        what was there, a main road from the shaft and two blocked rooms
     Level 2  28-37 m  silver, gold, amethyst    damp blue rock, crystal hall, a lake (its water stands at MN_WAT everywhere), a dive to a shut-off cave, the cart depot, the Old One's hall
     Level 3  40-47 m  ruby, emerald, sapphire   black basalt, lava at one height (MN_LAV), vents
     Heart    r 9.5-20.5 m from the planet's middle   diamond, starstone: a ball you walk all the way round inside a geode
   mnSegs(M,x,y,z) = the passages near a point (a table of 8 m cells), mnMore = shaft and Heart; both are read by mineCave (13g), so walking, bumping, the mesh and the camera agree.
   Meshes: L1 with the landing; the others a slice a frame (mnWork) once the Great Drill has opened them (mnOpen), and only the level you're on is in the scene (mnShow). MN.lv = where you are (0 up top … 4 the Heart). */
var MN={on_:false,lv:0,g:[],job:null,ready:[0,1,0,0,0],glow:[],test:-1,T:0,st:null};
/* on: the world you're on right now is the one built here (the moment another world is loaded it's false, before any tick has cleared up) */
Object.defineProperty(MN,'on',{get:()=>!!MN.on_&&MN.st===state});
const MN_WAT=34.6,MN_LAV=46,MN_CORE=9.5,MN_SKY=20.5,MN_SR=2.3,MN_NAME=['','Level 1','Level 2','Level 3','The Heart'],MN_NEED=[0,0,3,6,10],MN_FL=[0,20,32,43.6,60.5];
const MN_U={uMnH:{value:0},uMnB:{value:0}};
/* the planet kit's things for this world. MN.tu = {pick:5, …} stands in for the workshop's levels in a test */
const mnK=()=>PW,mnS=()=>PW.S('mining'),mnUp=k=>MN.tu&&MN.tu[k]!=null?MN.tu[k]:PW.up('mining',k)||0;
/* ================= shapes ================= */
const mnBear=(M,s,ph,R1,out)=>{/* direction s metres from the shaft (on a ball of radius R1) */const c=M.shaft.c,t=mnTan(M),a=s/R1,p=ph*Math.PI/180,x=Math.cos(p),y=Math.sin(p),sa=Math.sin(a),ca=Math.cos(a);return(out||new THREE.Vector3()).set(c[0]*ca+(t[0][0]*x+t[1][0]*y)*sa,c[1]*ca+(t[0][1]*x+t[1][1]*y)*sa,c[2]*ca+(t[0][2]*x+t[1][2]*y)*sa).normalize();};
function mnTan(M){if(M.shaft._t)return M.shaft._t;const c=new THREE.Vector3(...M.shaft.c),t=new THREE.Vector3(...M.pit.c);t.addScaledVector(c,-t.dot(c)).normalize();const b=new THREE.Vector3().crossVectors(c,t);Object.defineProperty(M.shaft,'_t',{value:[t.toArray(),b.toArray()],enumerable:false});return M.shaft._t;}
/* the levels' halls and the ways between them. w: filled up to the level's water or lava; k: what stands in it (mnDress) */
const MN_HALL={2:{S:[0,0,32,6.2,.58],W:[21,12,32.6,7.5,.52],K:[34,-32,34,12.5,.40],L:[43,50,37.2,14,.5,1],Ls:[29,43,34,6.5,.6],Lf:[58,58,33.9,6,.65],E:[63,18,33.8,10,.48],T:[54,-60,33.6,5.5,.7],N:[32,-105,33,9.5,.46],O:[37,170,34.1,12,.42],G:[31,108,33,6,.6],X:[79,4,33.4,5,.72],Y:[47,-112,33.2,4.6,.75]},
  3:{S:[0,0,43.6,5.5,.46],F:[24,25,44.6,11,.36],M:[45,-12,44.2,9,.4],R:[25,-62,44,8,.42],V:[27,95,44.2,8,.42],D:[31,175,43.8,9,.42],X:[43,62,44,5.4,.55],Y:[60,-22,44,4.8,.6],Fw:[25,25,46.9,5.4,.42,1]}};
const MN_WAY={2:[['S','W',2.3],['W','K',2.4],['S','Ls',2.2],['Lf','E',2.1],['E','K',2.4],['K','T',1.9,{dip:37.7,w:1}],['S','N',2.3],['N','K',2],['N','O',2.3],['S','O',2.5],['O','G',2.1],['G','Ls',2.1],['E','X',1.8,{plug:1}],['N','Y',1.8,{plug:1}]],
  3:[['S','F',2.2],['F','M',2.5],['M','R',2.2],['R','S',2.2],['F','V',2.2],['V','D',2.3],['D','S',2.2],['V','X',1.8,{plug:1}],['M','Y',1.8,{plug:1}]]};
/* lava streams: [from s,φ, to s,φ, r]; the gaps between two of them are natural bridges */
const MN_FLOW=[[39,-24,43.2,-15.4,1.2],[45.9,-10,50,-1,1.25],[34.5,18,36,3,1.2],[21,88,24,92,1.1],[26.5,97,33,104,1.1]];
var MN_LV=new WeakMap();
function mnLv(M){let L=MN_LV.get(M);if(L)return L;L=[null,null,null,null,null];MN_LV.set(M,L);const rnd=mineNoise(M.seed+31).rnd,V=(d,dep)=>d.clone().multiplyScalar(MINE_R-dep).toArray();
  for(const lv of[2,3]){const R1=lv===2?36:26,H=MN_HALL[lv],X=L[lv]={lv,R1,segs:[],halls:{},wet:[],plugs:[],ways:[]};
    for(const[k,q]of Object.entries(H)){const[s,ph,fl,r,v,w]=q,d=mnBear(M,s,ph,R1),c=V(d,fl-.55*r*v),S={a:c,b:c.slice(),ra:r,rb:r,v,hall:k};X.segs.push(S);if(w)X.wet.push(S);if(k!=='Fw')X.halls[k]={k,d,fl,r,v,c:new THREE.Vector3(...c),h:1.55*r*v};}
    for(const[A,B,r,o={}]of MN_WAY[lv]){const a=X.halls[A],b=X.halls[B],ang=a.d.angleTo(b.d),len=ang*R1,ax=new THREE.Vector3().crossVectors(a.d,b.d).normalize(),n=Math.max(2,Math.round(len/3.6)),wig=(rnd()-.5)*Math.min(5,len*.16),wg2=(rnd()-.5)*2.4,P=[];
      for(let i=0;i<=n;i++){const t=i/n,sm=mSS(a.r*.6/len,1-b.r*.6/len,t);let f=a.fl+(b.fl-a.fl)*sm;if(o.dip)f+=(o.dip-f)*mSS(.28,.44,t)*mSS(.80,.62,t);else f-=.35*Math.sin(t*9+wig)*Math.sin(t*Math.PI);
        const d=a.d.clone().applyAxisAngle(ax,ang*t).addScaledVector(ax,(wig*Math.sin(t*Math.PI)+wg2*Math.sin(t*6.283))/R1).normalize();P.push({d,f});}
      const w={a:A,b:B,P,r,o,len};X.ways.push(w);for(let i=0;i<n;i++){const S={a:V(P[i].d,P[i].f-.55*r),b:V(P[i+1].d,P[i+1].f-.55*r),ra:r,rb:r,way:w};X.segs.push(S);if(o.w&&Math.max(P[i].f,P[i+1].f)>MN_WAT-.1)X.wet.push(S);}
      if(o.plug){const m=P[Math.round(n*.5)],q=P[Math.round(n*.5)+1]||P[n];X.plugs.push(mnPlug('p'+lv+A,lv,m.d,m.f,r,q.d));}}
    if(lv===3)for(const[s0,p0,s1,p1,r]of MN_FLOW){const n=Math.max(1,Math.round(mnBear(M,s0,p0,R1).angleTo(mnBear(M,s1,p1,R1))*R1/3));let d0=mnBear(M,s0,p0,R1);for(let i=1;i<=n;i++){const d1=mnBear(M,s0+(s1-s0)*i/n,p0+(p1-p0)*i/n,R1),S={a:V(d0,45.6),b:V(d1,45.6),ra:r,rb:r,v:1.95,flow:1};X.segs.push(S);X.wet.push(S);d0=d1;}}}
  L[1]={lv:1,segs:M.segs.slice(),plugs:(M.plugs||[]).map(q=>mnPlug(q.id,1,new THREE.Vector3(...q.d),q.f,q.r,new THREE.Vector3(...q.q)))};L[4]={lv:4,segs:[],plugs:[],wet:[]};
  if(M.cart)for(let i=0;i+1<M.cart.length;i++){const ax=q=>{const p=new THREE.Vector3(...q),l=p.length();return p.multiplyScalar((l+.55*1.75)/l).toArray();},S={a:ax(M.cart[i]),b:ax(M.cart[i+1]),ra:1.75,rb:1.75,cart:1},dp=MINE_R-Math.hypot(...M.cart[i]);if(dp<27.5)L[1].segs.push(S);if(dp>22.5)L[2].segs.push(S);}
  /* who's near: a table of 8 m cells */const T=L.T=new Map();const all=new Set();for(const X of[L[1],L[2],L[3]])for(const S of X.segs)all.add(S);
  for(const S of all){const ln=Math.hypot(S.b[0]-S.a[0],S.b[1]-S.a[1],S.b[2]-S.a[2]),n=Math.max(1,Math.ceil(ln/3)),rr=Math.max(S.ra,S.rb)*Math.max(1,S.v||1)+3.4;for(let i=0;i<=n;i++){const p=[0,1,2].map(q=>S.a[q]+(S.b[q]-S.a[q])*i/n),a=p.map(q=>Math.floor((q-rr)/8)),b=p.map(q=>Math.floor((q+rr)/8));
    for(let x=a[0];x<=b[0];x++)for(let y=a[1];y<=b[1];y++)for(let z=a[2];z<=b[2];z++){const k=(x+32)*4096+(y+32)*64+z+32;let q=T.get(k);if(!q)T.set(k,q=[]);if(q[q.length-1]!==S)q.push(S);}}}
  return L;}
const mnPlug=(id,lv,d,f,r,q)=>({id,lv,d,f,r,q,p:d.clone().multiplyScalar(MINE_R-f)}),MN_NONE=[];
function mnSegs(M,x,y,z){const L=MN_LV.get(M)||mnLv(M);return L.T.get((Math.floor(x/8)+32)*4096+(Math.floor(y/8)+32)*64+Math.floor(z/8)+32)||MN_NONE;}
const mnSm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
function mnMore(M,x,y,z,rp,D,N){const c=M.shaft.c,al=x*c[0]+y*c[1]+z*c[2];if(al>19){const q=Math.sqrt(Math.max(0,rp*rp-al*al));if(q<MN_SR+4)D=mnSm(D,q-MN_SR+.12*N(x*.8,y*.8,z*.8),.5);}
  if(rp<25){const n=N(x*.16,y*.16,z*.16),h=Math.max(rp-MN_SKY-1.5*n-.35*N(x*.55,y*.55,z*.55),MN_CORE+.22*N(x*.5+9,y*.5,z*.5)-(al>0?.62*mSS(3.9,2.9,Math.sqrt(Math.max(0,rp*rp-al*al))):0)-rp);D=mnSm(D,h,.6);}return D;}
/* which level a height belongs to */
const mnLvOf=y=>y>-1.2?0:y>-26.2?1:y>-38.3?2:y>-48.4?3:4;
/* the water's height where you are, under the ground (-1e4: none) */
function mnSurf(p,y){return MN.on&&y!=null&&mnLvOf(y+1)===2&&!(MN.ax&&p.dot(MN.ax)>.998*p.length())?-MN_WAT:-1e4;}
/* march from p along unit d till rock: true if it hit (out = the place) */
function mnHit(M,p,d,max,out){let t=.05;for(let i=0;i<120&&t<max;i++){const x=p.x+d.x*t,y=p.y+d.y*t,z=p.z+d.z*t,f=mineFree(M,x,y,z);if(f<.03){out.set(x,y,z);return true;}t+=Math.max(.06,f*.7);}return false;}
const mnGrad=(M,p,o,h=.35)=>o.set(mineFree(M,p.x+h,p.y,p.z)-mineFree(M,p.x-h,p.y,p.z),mineFree(M,p.x,p.y+h,p.z)-mineFree(M,p.x,p.y-h,p.z),mineFree(M,p.x,p.y,p.z+h)-mineFree(M,p.x,p.y,p.z-h)).normalize();
/* ================= the upgrade of a saved world to version 3 ================= the land, buildings, veins on the surface and the storage stay as they are */
function mnShaftOk(st,d){const M=st.mine;if(M.pit&&d.angleTo(new THREE.Vector3(...M.pit.c))*MINE_R<24)return false;for(let h=2;h<25;h+=1){const r=MINE_R-h;if(mineCave(M,d.x*r,d.y*r,d.z*r,4.5)<3.6)return false;}return true;}
function mnUpgrade(st){const M=st.mine,V=(...a)=>new THREE.Vector3(...a),keepR=R;Object.defineProperty(M,'st',{value:st,enumerable:false,configurable:true});R=MINE_R;
  try{delete M.shaft;delete M.cart;if(typeof mcSite==='function')mcSite(st);M.flats=M.flats||[];const pc=V(...M.pit.c),e1=V(...M.pit.e1),e2=V(...M.pit.e2),near=(it,d,m)=>it.p&&!it.lot&&d.angleTo(V(...it.p))*MINE_R<m;let sh=null;
    if(M.camp&&typeof mcP==='function')sh=mcP(-12,15,M).clone().normalize();
    else{const L=V(...(st.landing||M.land)),rnd=mineNoise(M.seed+5).rnd,mine=[...Object.values(st.items)].filter(i=>i.placed!==0&&i.p&&!i.lot&&['boulder','mrocks','pine','mvein','mlantern','gcrystal'].indexOf(i.type)<0);let best=1e9;
      for(let k=0;k<900;k++){const[a,b]=basisAt(L),t=rnd()*6.283,s=11+rnd()*13,d=L.clone().addScaledVector(a,Math.cos(t)*s/MINE_R).addScaledVector(b,Math.sin(t)*s/MINE_R).normalize();if(waterDist(d,st.water)<8||M.mouths.some(q=>d.angleTo(V(...q.c))*MINE_R<q.r+8)||Object.values(st.lots||{}).some(l=>l.c&&d.angleTo(V(...l.c))*MINE_R<9)||mine.some(i=>near(i,d,6))||!mnShaftOk(st,d))continue;const sc=Math.abs(mineH(d,M))*4+Math.abs(d.angleTo(pc)*MINE_R-29);if(sc<best){best=sc;sh=d;}}
      if(!sh)throw new Error('no room for the shaft');M.flats.push({c:sh.toArray(),r0:6,r1:12,h:0});}
    const g=M.camp&&typeof mcP==='function'?mcP(0,0,M).clone():V(...(st.landing||M.land));g.addScaledVector(sh,-g.dot(sh)).normalize();
    /* the ground moved: wild things on it move with it, those in the way of the hole go */
    for(const[k,it]of Object.entries(st.items)){if(!it.p||it.lot||it.y==null||it.y<-3.5)continue;const d=V(...it.p).normalize();if(['boulder','mrocks','pine','mvein','mcart'].includes(it.type)&&it.placed!==true&&d.angleTo(sh)*MINE_R<6.5){delete st.items[k];continue;}/* the camp has seated everything itself (13g6) */if(!M.camp)for(const F of M.flats)if(d.angleTo(V(...F.c))*MINE_R<F.r1){it.y=mineH(d,M)-(it.type==='mvein'?.22:.06);break;}}
    /* the ore in the caves is 13g2's now */for(const[k,it]of Object.entries(st.items))if(it.type==='mvein'&&it.y<-4&&!it.lot&&it.placed===0)delete st.items[k];
    /* Level 1: the main road under the pit to the first hall, and two rooms off it behind fallen rock */
    const P=(x,y,z)=>{const a=Math.hypot(x,y)/MINE_R,t=e1.clone().multiplyScalar(x).addScaledVector(e2,y);if(t.lengthSq()>1e-9)t.normalize();return pc.clone().multiplyScalar(Math.cos(a)).addScaledVector(t,Math.sin(a)).normalize().multiplyScalar(MINE_R-z);},sa=sh.angleTo(pc)*MINE_R,sx=sh.dot(e1),sy=sh.dot(e2),sl=Math.hypot(sx,sy),X0=sx/sl*sa,Y0=sy/sl*sa;
    const seg=(a,b,r)=>M.segs.push({a:P(a[0],a[1],a[2]-.55*r).toArray(),b:P(b[0],b[1],b[2]-.55*r).toArray(),ra:r,rb:r}),line=(a,b,r,wig)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(l/4.5)),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;let q=a;for(let i=1;i<=n;i++){const t=i/n,w=wig*Math.sin(t*6.283),z=[a[0]+(b[0]-a[0])*t+nx*w,a[1]+(b[1]-a[1])*t+ny*w,a[2]+(b[2]-a[2])*t];seg(q,z,r);q=z;}};
    {const c=P(X0,Y0,MN_FL[1]-.55*5.6*.6).toArray();M.segs.push({a:c,b:c.slice(),ra:5.6,rb:5.6,v:.6});}
    const A=[18.2,14.6,17.6],mid=[(X0+A[0])*.5,(Y0+A[1])*.5+3,19.8];line([X0,Y0,MN_FL[1]],mid,2.5,1.2);line(mid,A,2.5,-1.1);
    {const c=P(mid[0],mid[1],20-.55*5.4*.62).toArray();M.segs.push({a:c,b:c.slice(),ra:5.4,rb:5.4,v:.62});}
    M.plugs=[];const dx=A[0]-X0,dy=A[1]-Y0,dl=Math.hypot(dx,dy);[[.5,1],[.30,-1]].forEach(([t,sd],i)=>{const o=t===.5?mid:[X0+dx*t,Y0+dy*t,20],nx=-dy/dl*sd,ny=dx/dl*sd;for(const far of[17,14.5,12.5]){const e=[o[0]+nx*far,o[1]+ny*far,20.6],c=P(e[0],e[1],e[2]-1.7);if(mineCave(M,c.x,c.y,c.z,6)<6.2&&far>12.5)continue;line(o,e,1.8,.6);M.segs.push({a:c.toArray(),b:c.toArray(),ra:4.6,rb:4.6,v:.7});
      const k=.48,q=[o[0]+(e[0]-o[0])*k,o[1]+(e[1]-o[1])*k,20+.6*k];M.plugs.push({id:'p1'+'AB'[i],f:q[2],r:1.8,d:P(q[0],q[1],0).normalize().toArray(),q:P(e[0],e[1],0).normalize().toArray()});break;}});
    M.mouths.length=Math.min(3,M.mouths.length);M.mouths.push({c:sh.toArray(),r:4.6});
    M.shaft={c:sh.toArray(),g:g.toArray()};MN_LV.delete(M);M.cart=mnTrack(st);if(!M.cart)delete M.cart;MN_LV.delete(M);st.mineV=3;
  }finally{R=keepR;}}
/* the cart's way: from the depot on Level 2 to the foot of the pit's wall, twisting up through the rock clear of everything else. Worked out from the top down, two metres a step: many tracks
   grow side by side, bend and drop a little differently each time, and the best few hundred go on (points on its floor, from the depot up) */
function mnTrack(st,easy){const M=st.mine,L=mnLv(M),W=L[2].halls.W,V3_=THREE.Vector3,pc=new V3_(...M.pit.c),e1=new V3_(...M.pit.e1),e2=new V3_(...M.pit.e2),at=(x,y,z)=>pc.clone().addScaledVector(e1,x/MINE_R).addScaledVector(e2,y/MINE_R).normalize().multiplyScalar(MINE_R-z),sc=new V3_(...M.shaft.c),ST=2,q=new V3_(),r1=new V3_();
  const segs=[...L[1].segs,...L[2].segs].filter(S=>S.hall!=='W'),clr=(p,end)=>{let D=99;for(const S of segs){if(end&&S.way&&(S.way.a==='W'||S.way.b==='W'))continue;const a=S.a,ex=S.b[0]-a[0],ey=S.b[1]-a[1],ez=S.b[2]-a[2],l=ex*ex+ey*ey+ez*ez;let t=l>1e-6?((p.x-a[0])*ex+(p.y-a[1])*ey+(p.z-a[2])*ez)/l:0;t=t<0?0:t>1?1:t;D=Math.min(D,Math.hypot(p.x-a[0]-ex*t,p.y-a[1]-ey*t,p.z-a[2]-ez*t)-S.ra);if(D<2.9)return D;}return D;};
  const need=p=>{const d=p.angleTo(W.d)*(p.length()+36)/2,dz=p.length()-(MINE_R-W.fl);return[Math.max(d-6,0),dz];};
  /* the ways out: where there's enough wall over the hole, away from the way into the caves */let B=[];for(let k=4;k<=32;k++){const t=k/36*6.283,cs=Math.cos(t),sn=Math.sin(t);if(Math.min(...[7,8.5,10].map(u=>mineH(at(cs*u,sn*u,0).normalize(),M)))<-8.1)continue;const P=[[4.2,11],[6,11.05],[8,11.35],[10,11.85]].map(([u,z])=>at(cs*u,sn*u,z)),p=P[3];q.copy(p).multiplyScalar(1+1/p.length());if(clr(q)<2.9)continue;const u=p.clone().normalize(),h=p.clone().sub(P[2]);h.addScaledVector(u,-h.dot(u)).normalize();B.push({p,h,s:.25,par:{p:P[2],par:{p:P[1],par:{p:P[0],par:null}}},c:0,bend:0});}
  for(let step=0;step<70&&B.length;step++){const N=[],seen=new Map();for(const b of B)for(const tn of[-.36,-.18,0,.18,.36])for(const ds of[-.16,0,.16]){const s=Math.max(-.22,Math.min(.62,b.s+ds)),u=r1.copy(b.p).normalize(),h=b.h.clone().applyAxisAngle(u,tn),p=b.p.clone().addScaledVector(h,ST).setLength(b.p.length()-ST*s),r=p.length();if(r<MINE_R-W.fl-.8)continue;
      const[d,dz]=need(p),end=d<6;q.copy(p).multiplyScalar(1+1/r);if(clr(q,end)<2.9)continue;const al=p.dot(sc);if(Math.sqrt(Math.max(0,r*r-al*al))<6.3)continue;if(r>MINE_R-14&&MINE_R+mineH(q.copy(p).normalize(),M)-r<5.2)continue;
      const u2=p.clone().normalize();h.addScaledVector(u2,-h.dot(u2)).normalize();const c=b.c+Math.abs(tn-b.bend)*.9+(easy?0:Math.abs(tn-.26*Math.sin(step*.31+1))*.8+Math.abs(s-.27-.36*Math.sin(step*.62))*1.1),f=c+Math.max(d,dz/.30)*.5+Math.abs(dz)*.1,o={p,h,s,par:b,c,f,bend:tn};
      if(d<1.6&&Math.abs(dz)<.75&&step>(easy?8:26)){/* there: on into the hall */const P=[];for(let k=o;k;k=k.par)P.push(k.p);const z=W.d.clone().multiplyScalar(MINE_R-W.fl),l=P[0].clone();for(const t of[.35,.7])P.unshift(l.clone().lerp(z,t).setLength(l.length()+(z.length()-l.length())*t/.7));return P.map(v=>v.toArray().map(k=>+k.toFixed(3)));}
      const key=[Math.round(p.x/1.3),Math.round(p.y/1.3),Math.round(p.z/1.3),Math.round(Math.atan2(h.dot(e2),h.dot(e1))*2.5)].join(),w=seen.get(key);if(w&&w.f<=f)continue;if(w)w.f=1e9;seen.set(key,o);N.push(o);}
    N.sort((a,b)=>a.f-b.f);B=N.filter(o=>o.f<1e9).slice(0,260);}
  return easy?null:mnTrack(st,1);}
/* how far a point is from every passage's wall (no noise) */
function mnClr(L,p){let D=99;for(const X of[L[1],L[2]])for(const S of X.segs){const a=S.a,ex=S.b[0]-a[0],ey=S.b[1]-a[1],ez=S.b[2]-a[2],l=ex*ex+ey*ey+ez*ez;let t=l>1e-6?((p.x-a[0])*ex+(p.y-a[1])*ey+(p.z-a[2])*ez)/l:0;t=t<0?0:t>1?1:t;D=Math.min(D,Math.hypot(p.x-a[0]-ex*t,p.y-a[1]-ey*t,p.z-a[2]-ez*t)-S.ra);}return D;}
/* blocks of the mesh the shaft and the Heart need besides the passages */
function mnMark(mark,M,lv){const c=M.shaft.c,b=[[0,0],[-1.5,27.2],[25.6,39.6],[38,49.6],[47.5,51]][lv];for(let h=b[0];h<=b[1];h+=2){const r=MINE_R-h;mark(c[0]*r,c[1]*r,c[2]*r,MN_SR+1.2);}
  if(lv===4){const v=new THREE.Vector3();for(let i=0;i<900;i++){const y=1-2*(i+.5)/900,q=Math.sqrt(1-y*y),t=i*2.39996;v.set(q*Math.cos(t),y,q*Math.sin(t));for(const r of[MN_CORE,MN_SKY-.5,MN_SKY+1.2])if(r!==MN_CORE||i%3===0)mark(v.x*r,v.y*r,v.z*r,1.6);}}}
/* how much of the lava's (or the lake's) light falls on a corner of the mesh: 0..1, added to aDk */
function mnGlowAt(X){const W=X.wet,rl=MINE_R-(X.lv===3?MN_LAV:MN_WAT),k=X.lv===3?1:.45;return(x,y,z)=>{const r=Math.sqrt(x*x+y*y+z*z);let b=0;for(const S of W){const a=S.a,ex=S.b[0]-a[0],ey=S.b[1]-a[1],ez=S.b[2]-a[2],l=ex*ex+ey*ey+ez*ez;let t=l>1e-6?((x-a[0])*ex+(y-a[1])*ey+(z-a[2])*ez)/l:0;t=t<0?0:t>1?1:t;const m=rl/Math.hypot(a[0]+ex*t,a[1]+ey*t,a[2]+ez*t),d=Math.max(0,Math.hypot(x-(a[0]+ex*t)*m,y-(a[1]+ey*t)*m,z-(a[2]+ez*t)*m)-S.ra*.8);const q=Math.min(1,S.ra/3)/(1+d*d*.16);b=Math.max(b,q);}return Math.min(1,b*k*(r<rl-.3?.6:1));};}
/* ================= the rock down there ================= the caves' shader with a look for each depth; vDk over 1 is light from lava or water; em = what shines by itself (never lit twice) */
function mnRock(f){const put=(a,b)=>{if(!f.includes(a)){console.error('mnRock: not found',a);return;}f=f.replace(a,()=>b);};
  put('void main(){vec3 n=normalize(vP);float dk=0.;','uniform float uMnH,uMnB;vec3 mnEm=vec3(0.); void main(){vec3 n=normalize(vP);float dk=0.,mnG=0.;');put('dk=vDk;','dk=min(vDk,1.);mnG=max(vDk-1.,0.);');
  put('float wd=waterD(n),','float wd=hh<-3.5?99.:waterD(n),');
  put('lk=.42*(1.-.70*dk)',`{float z2=smoothstep(-25.2,-27.6,hh+md*1.2),z3=smoothstep(-37.9,-38.9,hh+(md-.5)*.8),z4=smoothstep(-47.2,-49.4,hh);
    if(z2>0.){float up=dot(tn,n);
     if(z3<1.){/* damp blue rock: cold layers, paler blocks, threads of light mineral, a wet sheen */
      vec3 a2=mix(vec3(.105,.125,.225),vec3(.205,.195,.335),lh);a2=mix(a2,vec3(.12,.21,.27),smoothstep(.5,.7,big));a2*=.70+.62*f1;vec4 c1=P3(wq+n*hh*.4,.55,0.),c2=P3(wq,1.7,3.);a2*=.80+.42*c1.b;a2=mix(a2,vec3(.03,.035,.075),smoothstep(.07+fm*.5,.02,c1.g)*.75*nm);
      float th=smoothstep(.62,.72,P3(q,.11,5.).r)*smoothstep(.075,.015,c2.g)*nm;a2=mix(a2,vec3(.42,.66,.80),th*.7);mnEm+=vec3(.02,.10,.13)*th*(1.-z3);
      a2*=1.-.30*smoothstep(.45,.75,P3(q,.5,1.).r)*max(up,0.);col=mix(col,a2,z2);mnEm+=vec3(.05,.30,.42)*mnG*(.35+.65*P3(q+vec3(uTime*.05,0.,uTime*.04),.55,2.).r)*a2*3.2*(1.-z3);}
     if(z3>0.){/* basalt: black six-sided blocks, embers in the cracks where it is hot */
      vec4 c1=P3(wq,.60,0.),c2=P3(wq,1.55,3.);vec3 a3=mix(vec3(.050,.045,.055),vec3(.120,.100,.105),c1.b)*(.65+.75*f1);a3=mix(a3,vec3(.20,.085,.055),smoothstep(.55,.75,big)*.45);a3=mix(a3,vec3(.012),smoothstep(.085+fm*.5,.03,c1.g)*.85*nm);
      float hot=smoothstep(.47,.66,P3(q,.10,3.).r+.10*max(up,0.))+mnG*.8,cr=smoothstep(.10,.0,c1.g)*nm+.35*smoothstep(.07,.0,c2.g)*nr;float br=.75+.25*sin(uTime*.9+big*30.);mnEm+=(mix(vec3(.62,.10,.01),vec3(.95,.40,.07),clamp(cr*hot-.55,0.,1.))*cr*hot*br*.62+vec3(.62,.16,.03)*mnG*mnG*(.10+.55*a3.r*4.))*z3*(1.-z4);
      col=mix(col,a3+vec3(.55,.16,.04)*mnG*.10,z3);}
     if(z4>0.){/* the Heart: facets of violet crystal overhead, a warm pale ball below that shines from inside */
      float r=hh+uR,core=smoothstep(14.,11.,r);vec4 c1=P3(wq,.42,0.),c2=P3(wq,1.15,3.);vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-abs(dot(V,tn)),2.);
      float cb=P3(q,.05,2.).r;vec3 a4=mix(vec3(.085,.030,.20),vec3(.22,.07,.36),smoothstep(.35,.65,cb+.25*(f1-.5)));a4=mix(a4,vec3(.05,.13,.34),smoothstep(.52,.70,P3(q,.07,9.).r)*.7);a4*=.72+.45*smoothstep(.0,.5,c1.g);a4=mix(a4,vec3(.60,.42,.80),smoothstep(.05,.012,c1.g)*.35*nm);
      vec3 b4=mix(vec3(.24,.15,.27),vec3(.42,.29,.34),f1)*(.8+.3*c2.b);float hb=.72+.28*uMnB;
      mnEm+=(a4*(.30+.55*hb*max(dot(-n,tn),0.))+vec3(.55,.35,.9)*fr*.10)*(1.-core)*z4;
      mnEm+=(b4*vec3(.10,.07,.10)+mix(vec3(.80,.30,.48),vec3(.85,.56,.26),smoothstep(.4,.6,big))*(smoothstep(.13,.0,c1.g)*.62+smoothstep(.55,.8,P3(q-n*uTime*.05,.3,2.).r)*.25)*hb)*core*z4;
      col=mix(col,mix(a4,b4,core),z4);}
     /* close by: small cracks with a lit lip, grain */
     float nk=smoothstep(.016,.004,fm)*z2*(1.-.7*z4);if(nk>.01){vec4 d1=P3(wq,2.9,6.),d2=P3(wq+vec3(.026,.034,.018),2.9,6.);float g1=smoothstep(.015,.075,d1.g);col*=1.+nk*(.55*(g1-smoothstep(.015,.075,d2.g))+.22*(P3(q,5.1,2.).r-.5)+.16*(d1.b-.5));col*=1.-nk*.62*(1.-g1);}}}
   lk=.42*(1.-.70*dk)`);
  put('gl_FragColor=vec4(gc,wd<.45&&uSea<.5?.98:1.);','gl_FragColor=vec4(gc+mnEm,1.);');return f;}
/* ================= water and lava ================= the surface, only where there's room for it */
var MN_LIQ={};
function mnLiqMat(lava){if(MN_LIQ[lava])return MN_LIQ[lava];const U=Object.assign({},WU,MN_U);return MN_LIQ[lava]=new THREE.ShaderMaterial({uniforms:U,transparent:!lava,depthWrite:!!lava,side:THREE.DoubleSide,vertexShader:'attribute float aE;varying vec3 vW;varying float vE;void main(){vW=position;vE=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform highp sampler3D uN3;uniform float uTime;uniform vec4 uLmP[8];uniform vec3 uLmC[8];uniform int uLmN;varying vec3 vW;varying float vE;${WL_GLSL}void main(){vec3 n=normalize(vW),V=normalize(cameraPosition-vW);if(uWlA.w>.5&&wlUn(vW)==(dot(n,V)>0.))discard;/* the waterline (13zz5b) */float t=uTime;
  ${lava?`vec3 q=vW*.055+vec3(t*.006,t*.004,-t*.005);float w=texture(uN3,q*1.3).r;vec4 c=texture(uN3,q+vec3(w,-w,w*.6)*.16);vec4 d=texture(uN3,q*2.7+vec3(w*.2)-t*.008);float cr=smoothstep(.55,.05,c.g)*(.5+w),crust=smoothstep(.42,.60,texture(uN3,vW*.03-vec3(t*.004)).r)*smoothstep(.10,.42,c.g);
   vec3 col=mix(vec3(1.35,.42,.05),vec3(1.7,1.15,.32),clamp(cr+.35*(d.r-.5),0.,1.))*.52;col=mix(col,vec3(.085,.022,.018)+vec3(.45,.075,.01)*smoothstep(.35,.05,d.g),crust*.9);col+=vec3(.45,.20,.04)*smoothstep(.8,.1,vE)*.5;gl_FragColor=vec4(col,1.);`
   :`float a=texture(uN3,vW*.10+vec3(t*.010,0.,t*.007)).r,b=texture(uN3,vW*.27-vec3(t*.013,t*.009,0.)).r;vec3 g=vec3(texture(uN3,vW*.27+vec3(.02,0.,0.)-vec3(t*.013,t*.009,0.)).r-b,texture(uN3,vW*.27+vec3(0.,.02,0.)-vec3(t*.013,t*.009,0.)).r-b,a-.5)*1.1;vec3 N=normalize(n+(g-n*dot(g,n))*.8);if(dot(N,V)<0.)N=-N;float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.);
   vec3 col=mix(vec3(.010,.085,.13),vec3(.04,.30,.36),smoothstep(1.6,.0,vE)*.8+.15*b);col+=vec3(.10,.30,.42)*fr*.55;
   for(int i=0;i<8;i++){if(i>=uLmN)break;vec3 L=uLmP[i].xyz-vW;float dd=length(L);L/=dd;float s=pow(max(dot(reflect(-L,N),V),0.),70.);col+=uLmC[i]*s*.5/(1.+dd*dd*.05);col+=uLmC[i]*vec3(.02,.07,.08)*max(dot(n,L),0.)/(1.+dd*dd*.2);}
   float f=smoothstep(.16,.03,vE+.10*(b-.5));col=mix(col,vec3(.55,.75,.80),f*.35);gl_FragColor=vec4(col,clamp(.52+fr*.5+f*.2,0.,.94));`}
  }`});}
function*mnPools(M,X,g){const lava=X.lv===3,rl=MINE_R-(lava?MN_LAV:MN_WAT),pos=[],e=[],I=[],seen=new Set();
  for(const S of X.wet){const a=new THREE.Vector3(...S.a),b=new THREE.Vector3(...S.b),c=a.clone().add(b).normalize(),t=b.clone().sub(a),len=t.length();if(len<.1)t.copy(basisAt(c)[0]);t.addScaledVector(c,-t.dot(c)).normalize();const s=new THREE.Vector3().crossVectors(c,t),st=.8,nx=Math.ceil((len/2+S.ra+1.8)/st),ny=Math.ceil((S.ra+1.8)/st),o=pos.length/3,F=[];
    const v=new THREE.Vector3();for(let j=-ny;j<=ny;j++){for(let i=-nx;i<=nx;i++){v.copy(c).multiplyScalar(rl).addScaledVector(t,i*st).addScaledVector(s,j*st).setLength(rl);pos.push(v.x,v.y,v.z);const f=mineFree(M,v.x,v.y,v.z);F.push(f);e.push(Math.max(0,f));}yield;}
    const w=2*nx+1;for(let j=0;j<2*ny;j++)for(let i=0;i<2*nx;i++){const k=j*w+i;if(Math.max(F[k],F[k+1],F[k+w],F[k+w+1])<-.25)continue;if(X.wet.length>2&&!lava){/* two sheets must not lie on each other */const m=[0,1,2].map(q=>Math.round((pos[(o+k)*3+q]+pos[(o+k+w+1)*3+q])/1.1)).join();if(seen.has(m))continue;seen.add(m);}I.push(o+k,o+k+1,o+k+w,o+k+1,o+k+w+1,o+k+w);}}
  if(!I.length)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('aE',new THREE.Float32BufferAttribute(e,1));G.setIndex(I);G.computeBoundingSphere();const o=new THREE.Mesh(G,mnLiqMat(lava?1:0));o.raycast=()=>{};o.renderOrder=lava?0:3;o.userData.lsw=-1;g.add(o);}
/* ================= crystals ================= one six-sided shape, set out by the hundred; lit from inside, the lamps glint in their faces. uX: light that breathes */
var MN_GEM=null,MN_XG=null;
function mnGemMat(){if(MN_GEM)return MN_GEM;return MN_GEM=new THREE.ShaderMaterial({uniforms:Object.assign({},WU,MN_U),vertexShader:`varying vec3 vN,vW,vC;varying float vH;void main(){mat4 m=mat4(1.);vC=vec3(1.);
  #ifdef USE_INSTANCING
  m=instanceMatrix;
  #endif
  #ifdef USE_INSTANCING_COLOR
  vC=instanceColor;
  #endif
  vec4 w=modelMatrix*m*vec4(position,1.);mat3 b=mat3(modelMatrix)*mat3(m);vN=normalize(b*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));vH=position.y;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform highp sampler3D uN3;uniform float uTime,uMnB;uniform vec4 uLmP[8];uniform vec3 uLmC[8];uniform int uLmN;varying vec3 vN,vW,vC;varying float vH;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=dot(N,V),fr=pow(1.-nv,3.);
  /* what you see through a face: a bent look into a cloud of broken planes */vec3 r=refract(-V,N,.66);vec4 a=texture(uN3,vW*.16+r*.30),b=texture(uN3,vW*.41+r*.72);float in1=a.b*a.b,cr=smoothstep(.09,.02,b.g);
  vec3 c=vC*(.07+.55*in1+.16*b.r)*(.45+.75*vH);c+=mix(vC,vec3(1.),.45)*(fr*.45+cr*.10);c+=vC*vC*.16*(1.-nv);
  for(int i=0;i<8;i++){if(i>=uLmN)break;vec3 L=uLmP[i].xyz-vW;float d=length(L),q=uLmP[i].w;if(d>=q)continue;L/=d;float f=1.-d/q;f*=f;c+=uLmC[i]*f*(pow(max(dot(reflect(-L,N),V),0.),40.)*.55+vC*(.05+.10*max(dot(N,L),0.)));}
  float sp=step(.985,texture(uN3,floor(vW*9.)*.137+V*.35).b)*step(.2,nv);c+=mix(vC,vec3(1.),.8)*sp*.5;gl_FragColor=vec4(c,1.);}`});}
function mnXGeo(){if(MN_XG)return MN_XG;const P=[],q=(a,b,c)=>P.push(...a,...b,...c),R0=[],R1=[],tip=[.10,1,.05];for(let i=0;i<6;i++){const a=i/6*6.2832+.2,w=1+(i%2?.10:-.08);R0.push([Math.cos(a)*.17*w,-.12,Math.sin(a)*.17*w]);R1.push([Math.cos(a)*.21*w,.70+.09*Math.sin(i*2.6),Math.sin(a)*.21*w]);}
  for(let i=0;i<6;i++){const j=(i+1)%6;q(R0[i],R1[i],R1[j]);q(R0[i],R1[j],R0[j]);q(R1[i],tip,R1[j]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();g.userData.shared=1;return MN_XG=g;}
const _mxq=new THREE.Quaternion(),_mxy=new THREE.Vector3(0,1,0),_mxm=new THREE.Matrix4();
/* one bunch: a big one and its little ones, growing out of p along n */
function mnBunch(L,rnd,p,n,h,col,k=5){const[a,b]=basisAt(n);for(let i=0;i<k;i++){const t=rnd()*6.283,s=i?h*(.28+.45*rnd()):h,o=i?h*(.10+.22*rnd()):0,ln=i?.35+.45*rnd():.12*rnd(),d=n.clone().addScaledVector(a,Math.cos(t)*ln).addScaledVector(b,Math.sin(t)*ln).normalize(),w=s*(.55+.35*rnd())*(i?1:.9);
  _mxq.setFromUnitVectors(_mxy,d);const at=p.clone().addScaledVector(a,Math.cos(t)*o).addScaledVector(b,Math.sin(t)*o).addScaledVector(n,-.05*s);L.push({m:new THREE.Matrix4().compose(at,_mxq,new THREE.Vector3(w,s,w)),c:col});}}
function mnInst(g,geo,mat,L,o={}){if(!L.length)return null;const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((q,i)=>{m.setMatrixAt(i,q.m);if(q.c!=null)m.setColorAt(i,q.c.isColor?q.c:_mnC.set(q.c));});m.raycast=()=>{};m.userData.lsw=-1;m.computeBoundingSphere();if(o.cull===false)m.frustumCulled=false;g.add(m);return m;}
const _mnC=new THREE.Color();
/* ================= building a level ================= */
function*mnBuild(st,lv){const M=st.mine,X=mnLv(M)[lv],g=new THREE.Group();g.name='mn'+lv;const geos=yield*mineMesh(st,{segs:X.segs,mark:mk=>mnMark(mk,M,lv),glow:lv===4?null:mnGlowAt(X)}),m=mineCaveMat();for(const G of geos){const o=new THREE.Mesh(G,m);o.userData.lsw=-1;g.add(o);}yield;
  if(X.wet.length)yield*mnPools(M,X,g);yield*mnDress(st,lv,X,g);g.updateMatrixWorld(true);mnThin(g,lv);return g;}
function*mnDress(st,lv,X,g){const M=st.mine,rnd=mineNoise(M.seed+100+lv).rnd,V=(...a)=>new THREE.Vector3(...a),hit=V(),nn=V(),up=V(),xs=[],mu=[],out={P:[],D:[],I:[]},glow=MN.glow[lv]=[],lamp=(w,c,i,r)=>glow.push({w:w.clone(),k:'mn'+lv+'_'+glow.length,L:[c,i,r,.4]});
  const wall=(H,e,down)=>{/* a random spot on a hall's roof (up), wall or floor */const t=rnd()*6.283,[a,b]=basisAt(H.d),d=a.multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t)).multiplyScalar(Math.sqrt(1-e*e)).addScaledVector(H.d,e);return mnHit(M,H.c.clone().addScaledVector(H.d,down||0),d,40,hit)?(mnGrad(M,hit,nn),true):false;};
  if(lv===4)yield*mnHeart(M,g,xs,rnd,lamp);
  for(const H of Object.values(X.halls||{})){
    const big=H.k==='K'?1:H.k==='L'?.3:H.k==='X'||H.k==='Y'?.55:.16;
    if(lv===2){const pal=[0x4fd8ff,0x6a8cff,0xa46bff,0x5fffe0];
      for(let i=0;i<H.r*3.4*big+1;i++){yield;const roof=rnd()<.35;if(!wall(H,roof?.35+.6*rnd():-.12-.35*rnd()))continue;up.copy(hit).normalize();const y=hit.length()-MINE_R;if(!roof&&(mineOnWay2(X,hit,2.2)||y<-MN_WAT))continue;const h=(H.k==='K'?.7+rnd()*rnd()*3.6:.35+rnd()*.8)*(roof?.8:1);mnBunch(xs,rnd,hit.clone(),nn.clone().addScaledVector(up,roof?-.25:.35).normalize(),h,pal[Math.floor(rnd()*(H.k==='K'?3:4))],4+Math.floor(rnd()*4));if(h>1.1&&glow.length<26)lamp(hit.clone().addScaledVector(nn,h*.5),pal[0],3.2,7.5);}
      /* stone icicles */for(let i=0;i<H.r*2.2;i++){yield;if(!wall(H,.55+.44*rnd()))continue;up.copy(hit).normalize();const h=(.5+rnd()*1.5)*Math.min(1,H.h/6);mineSpike(out,hit.clone().addScaledVector(up,.1),up.clone().negate(),h*(.12+.07*rnd()),h,rnd,1);}}
    else if(lv===3){/* columns of basalt standing along the walls */for(let i=0;i<H.r*2.6;i++){yield;if(!wall(H,-.10-.10*rnd()))continue;if(mineOnWay2(X,hit,2.1))continue;up.copy(hit).normalize();const n=3+Math.floor(rnd()*5),[a,b]=basisAt(up);for(let k=0;k<n;k++){const p=hit.clone().addScaledVector(a,(k%3-1)*.52+(k>2?.26:0)).addScaledVector(b,Math.floor(k/3)*.46);mnCol(out,p,up,.30,.5+rnd()*rnd()*2.6,mnGlowAt(X)(p.x,p.y,p.z));}}
      if(H.k==='X'||H.k==='Y'||H.k==='M'||H.k==='R')for(let i=0;i<(H.k==='M'||H.k==='R'?5:9);i++){if(!wall(H,-.2+.7*rnd()))continue;mnBunch(xs,rnd,hit.clone(),nn.clone(),.3+rnd()*.7,[0xff3a5c,0x3dff9a,0x4f86ff][Math.floor(rnd()*3)],4);}}
    /* clumps of glowing mushrooms; down on Level 3 only a few */
    for(let i=0,m=lv===2?Math.round(H.r*(H.k==='N'?1.6:.55)):0;i<m;i++){yield;if(!wall(H,-.18-.5*rnd()))continue;if(mineOnWay2(X,hit,1.5)||hit.length()<MINE_R-MN_WAT)continue;const kind=rnd()<.6?0:1,c=hit.clone(),[a,b]=basisAt(c.clone().normalize());for(let w=0,k=3+Math.floor(rnd()*6);w<k;w++){const s=w?.35+rnd()*.8:1.2+rnd()*(H.k==='N'?1.8:.5),t=rnd()*6.283,q=w?.2+rnd()*.9:0,p=c.clone().addScaledVector(a,Math.cos(t)*q).addScaledVector(b,Math.sin(t)*q),d=p.clone().normalize();p.addScaledVector(d,1);if(!mnHit(M,p,d.clone().negate(),3,hit))continue;const x=basisAt(d)[0].clone().applyAxisAngle(d,rnd()*6.28),z=V().crossVectors(x,d);mu.push({k:kind,m:new THREE.Matrix4().makeBasis(x.multiplyScalar(s),d.clone().multiplyScalar(s*(.85+.4*rnd())),z.multiplyScalar(s)).setPosition(hit)});}lamp(c.addScaledVector(c.clone().normalize(),.6),kind?0xb060ff:0x30e8c8,2.8,6.5);}}
  /* the lava lights its caves */if(lv===3){let i=0;for(const S of X.wet){if(S.flow&&i++%2)continue;const p=V(...S.a);p.setLength(MINE_R-MN_LAV+1.1);lamp(p,0xff7a28,S.flow?6:15,S.flow?8:14);}}
  /* icicles and pebbles along the ways */
  for(const w of X.ways||[]){for(let i=0;i<w.len*.28;i++){yield;const k=Math.floor(rnd()*(w.P.length-1)),q=w.P[k],p=q.d.clone().multiplyScalar(MINE_R-q.f+w.r*.6),[a,b]=basisAt(q.d),t=rnd()*6.283;p.addScaledVector(a,Math.cos(t)*w.r*.6).addScaledVector(b,Math.sin(t)*w.r*.6);if(mineFree(M,p.x,p.y,p.z)<.1||!mnHit(M,p,q.d,5,hit))continue;const h=.25+rnd()*.55;if(lv===2)mineSpike(out,hit.clone().addScaledVector(q.d,.08),q.d.clone().negate(),h*.17,h,rnd,1);}}
  if(out.P.length){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(out.P,3));G.setAttribute('aDk',new THREE.Float32BufferAttribute(out.D,1));G.setIndex(out.I);G.computeVertexNormals();G.computeBoundingSphere();const o=new THREE.Mesh(G,mineCaveMat());o.raycast=()=>{};o.userData.lsw=-1;g.add(o);}yield;
  mnInst(g,mnXGeo(),mnGemMat(),xs,{cull:lv!==4});if(mu.length){const ink=new THREE.MeshBasicMaterial({color:0x140f1c,side:THREE.BackSide}),C=[0x1fc7a8,0x9a4df0];NAT.shrooms().forEach((S,k)=>{const L=mu.filter(q=>q.k===k).map(q=>({m:q.m,c:C[k]}));mnInst(g,S.geo,new THREE.MeshBasicMaterial({vertexColors:true}),L);mnInst(g,S.ink,ink,L.map(q=>({m:q.m})));});}}
/* a six-sided column with a slightly tipped top */
function mnCol(out,p,up,r,h,gl){const[a,b]=basisAt(up),n=out.P.length/3,q=new THREE.Vector3();for(const[y,k]of[[-.4,1],[h,1],[h+.02,.86]])for(let i=0;i<6;i++){const t=i/6*6.2832;q.copy(p).addScaledVector(up,y+(y>0?.05*Math.cos(t+h*9):0)).addScaledVector(a,Math.cos(t)*r*k).addScaledVector(b,Math.sin(t)*r*k);out.P.push(q.x,q.y,q.z);out.D.push(1+gl*(y>0?.6:1));}q.copy(p).addScaledVector(up,h+.02);out.P.push(q.x,q.y,q.z);out.D.push(1+gl*.5);for(let j=0;j<2;j++)for(let i=0;i<6;i++){const o=n+j*6+i,o2=n+j*6+(i+1)%6;out.I.push(o,o+6,o2,o2,o+6,o2+6);}for(let i=0;i<6;i++)out.I.push(n+12+i,n+18,n+12+(i+1)%6);}
/* the Heart: big crystals hanging in from all round, small ones on the ball, leaving room for the lift */
function*mnHeart(M,g,xs,rnd,lamp){const c=new THREE.Vector3(...M.shaft.c),d=new THREE.Vector3(),n=new THREE.Vector3(),hit=new THREE.Vector3(),pal=[0xc05cff,0xff6fd0,0x7a7dff,0x58d6ff,0xffb35a];
  for(let i=0;i<230;i++){yield;const y=1-2*(i+.5)/230,q=Math.sqrt(1-y*y),t=i*2.39996+rnd()*.3;d.set(q*Math.cos(t),y,q*Math.sin(t));if(d.dot(c)>.90)continue;n.copy(d).multiplyScalar(17);if(!mnHit(M,n,d,9,hit))continue;const h=1+rnd()*rnd()*6.2;mnBunch(xs,rnd,hit.clone(),d.clone().negate().addScaledVector(n.randomDirection(),.18).normalize(),h,pal[Math.floor(rnd()*(i%6?4:5))],5+Math.floor(rnd()*4));}
  for(let i=0;i<46;i++){yield;d.set(rnd()-.5,rnd()-.5,rnd()-.5).normalize();if(d.dot(c)>.86)continue;n.copy(d).multiplyScalar(MN_CORE+2.5);if(!mnHit(M,n,d.clone().negate(),4,hit))continue;mnBunch(xs,rnd,hit.clone(),d.clone(),.25+rnd()*rnd()*1.7,pal[Math.floor(rnd()*5)],4);}
  for(let i=0;i<14;i++){const y=1-2*(i+.5)/14,q=Math.sqrt(1-y*y),t=i*2.39996;lamp(d.set(q*Math.cos(t),y,q*Math.sin(t)).clone().multiplyScalar(MN_CORE+3.2),i%2?0xffa8d8:0xffd9a0,9,13);}}
function mineOnWay2(X,p,m){for(const w of X.ways||[])for(const q of w.P){const l=p.dot(q.d);if(Math.abs(l-(MINE_R-q.f))<3&&Math.sqrt(Math.max(0,p.lengthSq()-l*l))<m+.6)return true;}return false;}
/* ================= coming and going ================= */
function mnOpen(i){return i<=1||(MN.test>=0?MN.test:CREATIVE?10:MN.drill||0)>=MN_NEED[i];}
function mnDrop(o){if(!o)return;o.traverse(q=>{if(q.geometry&&!q.geometry.userData.shared)q.geometry.dispose();if(q.isInstancedMesh)q.dispose();});if(o.parent)o.parent.remove(o);}
function mnReset(){MN.nr=[];MN.nrG=null;for(const g of MN.g)mnDrop(g);MN.g=[];MN.glow=[];MN.job=null;MN.ready=[0,1,0,0,0];MN.on_=!!(MW.on&&state&&state.mine&&state.mine&&state.mine.shaft);MN.st=MN.on_?state:null;MN.lv=0;MN.shown=-1;if(!MN.on)return;MN.drillT=0;MN.L=mnLv(state.mine);MN.ax=new THREE.Vector3(...state.mine.shaft.c);for(const f of MN_ENTER)f();}
/* what the other files want done on arrival, every frame, on leaving */
var MN_ENTER=[],MN_TICK=[],MN_LEAVE=[];
function mnOff(){for(const f of MN_LEAVE)try{f();}catch(e){console.error(e);}mnReset();planet.visible=water.visible=true;}
/* build on: the levels that are open, ms milliseconds of it */
function mnWork(ms){const t=performance.now();do{if(!MN.job){const i=[2,3,4].find(k=>!MN.ready[k]&&mnOpen(k));if(!i)return true;MN.job={i,it:mnBuild(state,i)};}const r=MN.job.it.next();if(r.done){MN.g[MN.job.i]=r.value;MN.ready[MN.job.i]=1;for(const f of MN_BUILT)f(MN.job.i,r.value);MN.job=null;MN.shown=-1;}}while(performance.now()-t<ms);return false;}
var MN_BUILT=[];
function mnShow(y){const k=(y>-29.5?1:0)|(y<-21?2:0)&(y>-43?2:0)|(y<-36?4:0)&(y>-50.5?4:0)|(y<-42?8:0);if(k===MN.shown)return;MN.shown=k;if(MW.g1)MW.g1.visible=!!(k&1);for(const i of[2,3,4]){const g=MN.g[i];if(!g)continue;const on=!!(k&(1<<(i-1)));if(on&&!g.parent)MW.g.add(g);else if(!on&&g.parent)MW.g.remove(g);}
  const deep=y<-29.5;planet.visible=!deep;water.visible=!deep;MN.gl=null;MW.glow=(MN.glow1=MN.glow1&&MN.glowS===MN.st?MN.glow1:(MN.glowS=MN.st,MW.glow)).slice();if(!(k&1))MW.glow.length=0;for(const i of[2,3,4])if(k&(1<<(i-1))&&MN.glow[i])MW.glow.push(...MN.glow[i]);}
/* instanced things: only the near ones are sent to be drawn (ink nearer still). MN.nr: {m, M matrices, C colours, n, ink} */
MN.nr=[];const _mnN=new THREE.Vector3(1e9,0,0);
function mnThin(root,lv){root.traverse(m=>{if(!m.isInstancedMesh||m.count<16||m.userData.mnN)return;m.userData.mnN=1;MN.nr.push({m,g:root,lv,n:m.count,M:m.instanceMatrix.array.slice(0,m.count*16),C:m.instanceColor?m.instanceColor.array.slice(0,m.count*3):null,ink:m.material.side===THREE.BackSide});m.frustumCulled=false;});_mnN.x=1e9;}
function mnNear(){const c=camera.position;if(_mnN.distanceToSquared(c)<1.4)return;_mnN.copy(c);const lo=GFX.q==='low';for(const q of MN.nr){if(!q.g.parent||!q.g.visible)continue;const r=q.ink?(lo?9:15):q.lv===4?60:lo?26:36,r2=r*r,A=q.m.instanceMatrix.array,B=q.m.instanceColor&&q.m.instanceColor.array,M=q.M;let n=0;for(let i=0;i<q.n;i++){const k=i*16,x=M[k+12]-c.x,y=M[k+13]-c.y,z=M[k+14]-c.z;if(x*x+y*y+z*z>r2)continue;const w=n*16;for(let j=0;j<16;j++)A[w+j]=M[k+j];if(B){B[n*3]=q.C[i*3];B[n*3+1]=q.C[i*3+1];B[n*3+2]=q.C[i*3+2];}n++;}q.m.count=n;q.m.visible=n>0;q.m.instanceMatrix.needsUpdate=true;if(B)q.m.instanceColor.needsUpdate=true;}}
/* called from mineTick, on this planet only */
function mnTick(dt){if(!MN.on)return;if(MW.it)return;MN.T+=dt;const now=MN.T;if(now>MN.drillT){MN.drillT=now+1;MN.drill=+(mnS().drill)||0;}
  MN_U.uMnB.value=.5+.5*Math.sin(now*1.35)*Math.max(0,Math.sin(now*.675));if(fp&&fp.y!=null&&!flight){const l=MW.inT||fp.y<-3?mnLvOf(fp.y+.5):0;MN.lv=l;mnShow(camera.position.length()-MINE_R);}else mnShow(0);
  if(MW.g1&&MN.nrG!==MW.g1){MN.nrG=MW.g1;MN.nr=MN.nr.filter(q=>q.g!==MN.nrO);MN.nrO=MW.g1;mnThin(MW.g1,1);}{const c=camera.position,far=y=>MW.inT&&y<-11&&!state.mine.mouths.some(q=>Math.hypot(q.c[0]*MINE_R-c.x,q.c[1]*MINE_R-c.y,q.c[2]*MINE_R-c.z)<16);clouds.visible=!far(c.length()-MINE_R);}mnNear();mnWork(MN.hurry||(LND.on?1:2));for(const f of MN_TICK)f(dt);}
/* ================= walking down there ================= the planet is smaller the deeper you are: a step is a bigger angle. mnMove slides you along the rock by itself */
const _mnm=new THREE.Vector3(),_mnq=new THREE.Quaternion(),_mng=new THREE.Vector3(),_mnp=new THREE.Vector3(),_mnv=new THREE.Vector3();
function mnMove(v){const L=v.length();if(L<1e-6)return false;const M=state.mine,r=R+fp.y,n=Math.max(1,Math.ceil(L/.22));let any=false;for(let i=0;i<n;i++){_mnv.copy(fp.p).applyQuaternion(_mnq.setFromAxisAngle(_mnm.crossVectors(fp.p,v).normalize(),L/n/r)).normalize();
    for(let k=0;k<4;k++){let w=0;for(const h of[.5,1,1.5]){_mnp.copy(_mnv).multiplyScalar(r+h);const f=.31-mineFree(M,_mnp.x,_mnp.y,_mnp.z);if(f>w){w=f;mnGrad(M,_mnp,_mng);}}if(w<=0)break;_mng.addScaledVector(_mnv,-_mng.dot(_mnv));const l=_mng.length();if(l<.05)break;_mnv.addScaledVector(_mng,Math.min(w,.3)/l/r).normalize();}
    const pn=fpBlocked(_mnv,fp.y);if(pn>.02&&pn>=fpBlocked(fp.p,fp.y)-1e-5){/* along what stands there */let ok=false;for(const a of[.45,-.45,.9,-.9,1.3,-1.3]){_mnp.copy(v).applyAxisAngle(fp.p,a).multiplyScalar(Math.cos(a));_mng.copy(fp.p).applyQuaternion(_mnq.setFromAxisAngle(_mnm.crossVectors(fp.p,_mnp).normalize(),_mnp.length()/n/r)).normalize();if(fpBlocked(_mng,fp.y)<=.02){_mnp.copy(_mng).multiplyScalar(r+1);if(mineFree(M,_mnp.x,_mnp.y,_mnp.z)<.29)continue;_mnv.copy(_mng);ok=true;break;}}if(!ok)break;}if(!fp.swim&&groundH(_mnv)-fp.y>.55)break;if(_mnv.dot(fp.p)<1-1e-12)any=true;_mnq.setFromUnitVectors(fp.p,_mnv);fp.f.applyQuaternion(_mnq);fp.p.copy(_mnv);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();}return any;}
{const n0=fpNudge;fpNudge=function(v){if(MW.inT&&MN.on)return mnMove(v);return n0(v);};const s0=fpStep;fpStep=function(dt,fw,st){if(!(MW.inT&&MN.on)||fp.wr||NEED.trip||fp.sit||fp.board||fp.inRocket||fp.dive||scope||flight||dlg||!$('inv').hidden||!$('diary').hidden||(!fw&&!st))return s0(dt,fw,st);if(MN.held&&MN.held())return;
  const run=(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&needRunOK(),sp=(fp.swim?1.7*swimV()*(skillHas('e1')?SKX.swim:1)*Math.max(.3,Math.cos(fp.pitch)):run?(NEED.run=true,6*(skillHas('e2')?SKX.run:1)):3)*buffMul('speed')*dt;mnMove(_mnm.crossVectors(fp.f,fp.p).normalize().multiplyScalar(st).addScaledVector(fp.f,fw).normalize().multiplyScalar(sp).clone());};}
/* the floor as you feel it: rock, or the lava's crust, or something laid over it (MN_FLOOR: f(direction, rock's height, your height) → height) */
var MN_FLOOR=[];
function mnFloor(n,f,y){if(y<-38&&y>-48&&f<-MN_LAV)f=-MN_LAV;for(const q of MN_FLOOR){const h=q(n,f,y);if(h>f)f=h;}return f;}
/* what stands in your way besides rock: other files push f(d,y) → how deep you'd be in it */
var MN_PEN=[];
function mnPen(d,y){let p=0;for(const f of MN_PEN){const q=f(d,y);if(q>p)p=q;}return p;}
/* which of the planet's things are drawn while you're under the ground */
function mnSee(o,cp){const d=o.position.distanceTo(cp);if(d>60)return false;if(cp.length()<MINE_R-27)return Math.abs(o.position.length()-cp.length())<7;return true;}
/* E on something: files push {k, at() world place, r, t title, s what a click does, on(), use(), aim} into MN_SPOT; the nearest one you look at wins */
var MN_SPOT=[];const _mns=new THREE.Vector3(),_mnt=new THREE.Vector3(),_mnu=new THREE.Vector3();
function mnReach(){if(!MN.on||!fp||flight||fp.inRocket||dlg||fp.y==null||mousePanel())return null;const me=_mns.copy(fp.p).multiplyScalar(R+fp.y+1.4),lk=camera.getWorldDirection(_mnt);let b=null,bs=1e9;for(const s of MN_SPOT){if(s.on&&!s.on())continue;const p=s.at();if(!p)continue;const d=p.distanceTo(me);if(d>s.r)continue;const c=_mnu.copy(p).sub(camera.position).normalize().dot(lk);if(c<(s.aim||.5)&&(d>.9||s.aim>.9)/* close by counts without looking, but not for the lift's buttons: they went off behind his back */)continue;const q=(1-c)*(s.aim?14:4)+d*.25;if(q<bs){bs=q;b=s;}}return b;}
{const f0=fpInteract;fpInteract=function(how){if(MN.on&&how!=='click'&&!dlg){const q=mnReach();if(q){q.use();return;}}return f0(how);};const u0=updateBpTip0;updateBpTip0=function(el){const q=MN.on?mnReach():null;if(q){const t=typeof q.t==='function'?q.t():q.t,s=typeof q.s==='function'?q.s():q.s;el.innerHTML=`<b>${t}</b>`+(s?`<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${s}</span></div>`:'');el.classList.add('on');return;}return u0(el);};}
