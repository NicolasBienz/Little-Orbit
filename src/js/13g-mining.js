/* ---------- Mining facilities (13g): a rocky 140 m planet with natural ground, an open pit and a real cave system under it ----------
   The ground. st.mine.seed makes everything: mineRaw(n) is the height (metres over the plain) at a direction, from noise the way land
   forms: rolling ground, ridged mountains where a mask allows them, ledges worn into the high rock, dunes on the flats; level round the
   landing, the water and the cave mouths; and the open pit (a quarry with a spiral road down its terraces). It is worked out once into
   a cube of heights (mineField: 6 faces of floats) which both sides read the same way: mineH in JS and hillH in the planet shader.
   The caves. st.mine.segs: passages and chambers {a, b (points, metres), ra, rb}, from the bottom of the pit down to 24 m under the
   plain, two more ways out. mineCave(p) is the distance to the caves' wall (negative inside), with uneven rock walls and flat floors.
   Rock is where you are under the ground and not in a cave: that one rule (mineSolid) is what you walk on, bump into, and what the
   mesh is made from (mineMesh: surface nets over blocks round the caves), so what you see is what you touch, and the mesh is closed:
   there is nothing to fall through. Where a cave or the pit comes out, that mesh also carries the ground of a round patch (st.mine.mouths);
   the planet leaves the patch out (inMouth in 03) and the mesh reaches a metre under its edge.
   MW.inT: you're underground. The world is made once and saved (MKEY); mineV 2 replaced the first version (round hills with tubes);
   mineV 3 (13g1) added the shaft, the main road and the three levels under it: M.shaft, M.flats [{c, r0, r1, h}] = ground made level */
var MINING_POS=new THREE.Vector3(-260,-40,120),MKEY='neon-orbit-mining-v1',MINE_R=70;
var MW={on:false,inT:false,g:new THREE.Group(),st:null,deep:0,glow:[],spike:[]};scene.add(MW.g);
function miningState(){let st=null;try{st=fixUp(STORE.get(MKEY));}catch(e){}
  if(!st||!st.mine||!(st.mineV>=2)){const old=st;st=makeMiningWorld();if(old&&old.items){/* the first version of this world: what you built or stored there waits in this one's storage */st.storage=Object.assign({},old.storage);for(const it of Object.values(old.items))if(it.lot&&ITEM_BY[it.type])st.storage[it.type]=(st.storage[it.type]||0)+1;st.credits=old.credits||0;}try{STORE.set(MKEY,st);}catch(e){}}if(st.mineV<3)try{mnUpgrade(st);STORE.set(MKEY,st);}catch(e){console.error(e);}return st;}
/* ---- noise ---- */
function mineNoise(seed){const p=new Uint8Array(512);let s=seed>>>0||1;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}for(let i=0;i<512;i++)p[i]=a[i&255];
  const G=[1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1],g=(h,x,y,z)=>{h=(h%12)*3;return G[h]*x+G[h+1]*y+G[h+2]*z;};
  const f=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10),A=p[X&255]+(Y&255),B=p[(X+1)&255]+(Y&255),AA=p[A&511]+(Z&255),AB=p[(A+1)&511]+(Z&255),BA=p[B&511]+(Z&255),BB=p[(B+1)&511]+(Z&255);
    const l=(t,a,b)=>a+t*(b-a);return l(w,l(v,l(u,g(p[AA&511],x,y,z),g(p[BA&511],x-1,y,z)),l(u,g(p[AB&511],x,y-1,z),g(p[BB&511],x-1,y-1,z))),l(v,l(u,g(p[(AA+1)&511],x,y,z-1),g(p[(BA+1)&511],x-1,y,z-1)),l(u,g(p[(AB+1)&511],x,y-1,z-1),g(p[(BB+1)&511],x-1,y-1,z-1))));};f.rnd=rnd;return f;}
const mSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/* ---- the shape of the land: height at unit direction (x,y,z) ---- */
function mineRaw(M,x,y,z,wat){const N=M.noise||(Object.defineProperty(M,'noise',{value:mineNoise(M.seed),enumerable:false}),M.noise),R0=MINE_R,px=x*R0,py=y*R0,pz=z*R0,fb=(f,o,n)=>{let a=1,s=0,k=0;for(let i=0;i<n;i++){s+=a*N(px*f+o,py*f-o,pz*f+o*.7);k+=a;a*=.5;f*=2.03;o+=11.7;}return s/k;};
  const wx=8*N(px*.03,py*.03+7,pz*.03),wy=8*N(px*.03+31,py*.03,pz*.03),wz=8*N(px*.03,py*.03,pz*.03-19),qx=px+wx,qy=py+wy,qz=pz+wz;
  const mask=mSS(-.02,.30,N(px*.021+3.1,py*.021,pz*.021)+.35*N(px*.055,py*.055+9,pz*.055));
  let r=0,a=1,k=0,f=.034,pr=1;for(let i=0;i<4;i++){let v=1-Math.abs(N(qx*f+i*17,qy*f,qz*f)*1.75);v=Math.max(0,v);v*=v*pr;pr=Math.min(1,v*1.6);r+=v*a;k+=a;a*=.5;f*=2.05;}r/=k;
  let h=fb(.030,2,3)*3.6+mask*Math.pow(r,1.35)*24;
  /* ledges: the high rock is worn into steps, more in some places than others */
  {const st=2.3,q=h/st,fl=Math.floor(q),t=fl+mSS(.55,.97,q-fl),w=.62*mSS(2.5,5.5,h)*mSS(-.15,.25,N(px*.05+40,py*.05,pz*.05));h+=(t*st-h)*w;}
  h+=fb(.21,5,3)*.75*(.25+mask);
  /* dunes on the open sand: long crests, steeper on the lee side */
  {const u=(px*.62+py*.25+pz*.55)*.62+3.4*N(px*.05,py*.05,pz*.05+5)+1.2*N(px*.16,py*.16,pz*.16),c=.5+.5*Math.sin(u+.55*Math.sin(u));h+=(1-mask)*.55*c*mSS(-.2,.3,N(px*.026+60,py*.026,pz*.026));}
  h=Math.max(h,-1.2);if(wat!=null)h*=mSS(.8,8,wat);
  const at=c=>Math.acos(Math.max(-1,Math.min(1,x*c[0]+y*c[1]+z*c[2])))*R0;
  if(M.land){const d=at(M.land);if(d<17)h*=mSS(7,17,d);}
  for(const E of M.exits||[]){const d=at(E.c);if(d<14)h=h*mSS(5,14,d)+E.h*(1-mSS(5,14,d));}
  for(const F of M.flats||[]){const d=at(F.c);if(d<F.r1)h=F.h+(h-F.h)*mSS(F.r0,F.r1,d);}
  /* the open pit: one road that winds down its walls to the floor, 4.2 m lower each time round; it lands just past the way into the caves
     (on the +x side) and has climbed clear over it when it comes round again */
  const Q=M.pit;if(Q){const d=at(Q.c);if(d<Q.r+9){const u=x*Q.e1[0]+y*Q.e1[1]+z*Q.e1[2],v=x*Q.e2[0]+y*Q.e2[1]+z*Q.e2[2],th0=Math.atan2(v,u)/6.28319+.5+Q.ph,th=th0-Math.floor(th0),dd=d+1.1*N(px*.16,py*.16,pz*.16)*mSS(6,11,d),s=Q.s,t=Math.max(0,Math.min(1,(Q.r-dd)/(Q.r-6.2))),deep=t*Q.d,kk=deep/s+th,fl=Math.floor(kk),
      stp=Math.max(0,Math.min(Q.d,(fl+mSS(.60,.93,kk-fl)-th)*s)),pit=-(d<5.2?Q.d:stp)+.16*N(px*.5,py*.5,pz*.5),rim=.9*Math.exp(-(((d-Q.r-1.5)/1.8)**2));
      const inn=1-mSS(Q.r-1.5,Q.r+7,d);h=h*(1-inn)+(d<Q.r?pit*mSS(Q.r+.2,Q.r-1.2,d):0)+rim;}}
  return h;}
/* ---- the cube of heights ---- faces in WebGL's order and orientation; read with the same bilinear filter as the graphics card */
const MCF=[(u,v)=>[1,-v,-u],(u,v)=>[-1,-v,u],(u,v)=>[u,1,v],(u,v)=>[u,-1,-v],(u,v)=>[u,-v,1],(u,v)=>[-u,-v,-1]];
var MINE_FLD=new WeakMap(),MINE_ALL=new Map(),MINE_N=224;
/* heights are worked out where they're asked for, and kept (NaN: not yet); mineFill does the rest. Worlds with the same seed and water share them */
function mineField(st,n=MINE_N){const M=st.mine;let F=MINE_FLD.get(M);if(!F)MINE_FLD.set(M,F={});if(F[n])return F[n];const W=st.water||{lakes:[],rivers:[]},id=[M.seed,W.lakes.length,W.rivers.length,(M.pit||{c:[]}).c.join(),n,JSON.stringify(M.flats||0)].join('|');let G=M.pit&&MINE_ALL.get(id);
  if(!G){G={n,faces:MCF.map(()=>new Float32Array(n*n).fill(NaN)),tex:null,full:false,M,W:W.lakes.length+W.rivers.length?W:null};if(M.pit){MINE_ALL.set(id,G);if(MINE_ALL.size>4)MINE_ALL.delete(MINE_ALL.keys().next().value);}}return F[n]=G;}
const _mv=new THREE.Vector3();
function mineTexel(F,f,i,j){const A=F.faces[f],k=j*F.n+i;let h=A[k];if(h===h)return h;_mv.set(...MCF[f]((i+.5)/F.n*2-1,(j+.5)/F.n*2-1)).normalize();let wat=null;if(F.W){const r=R;R=MINE_R;wat=waterDist(_mv,F.W);R=r;}return A[k]=mineRaw(F.M,_mv.x,_mv.y,_mv.z,wat);}
function*mineFill(F){if(F.full)return;for(let f=0;f<6;f++)for(let j=0;j<F.n;j++){for(let i=0;i<F.n;i++)mineTexel(F,f,i,j);yield;}F.full=true;}
function mineFull(F){for(const _ of mineFill(F));return F;}
function mineTex(F){if(F.tex)return F.tex;mineFull(F);const im=F.faces.map(A=>{const H=new Uint16Array(A.length);for(let i=0;i<A.length;i++)H[i]=THREE.DataUtils.toHalfFloat(A[i]);const t=new THREE.DataTexture(H,F.n,F.n,THREE.RedFormat,THREE.HalfFloatType);t.needsUpdate=true;return t;});
  const c=new THREE.CubeTexture(im,THREE.CubeReflectionMapping);c.format=THREE.RedFormat;c.type=THREE.HalfFloatType;c.minFilter=c.magFilter=THREE.LinearFilter;c.generateMipmaps=false;c.needsUpdate=true;return F.tex=c;}
/* the ready-made patterns the ground's shader reads (uN3, see 03): a repeating 64³ block, 8 cells across: r soft noise (three sizes), g the
   gap between the nearest and second nearest cell middles (0 on the crack between two cells), b a number per cell, a the distance to the nearest stone (.5 is
   its edge): about a quarter of the cells hold one, cut by a few flat faces */
var MINE_N3=null;
/* a slice at a time (mineN3Job), or all of it now */
function mineN3(){if(!MINE_N3)for(const _ of mineN3Job());return MINE_N3;}
function* mineN3Job(){if(MINE_N3)return MINE_N3;const n=64,C=8,D=new Uint8Array(n*n*n*4),rnd=mineNoise(77).rnd,fx=new Float32Array(C*C*C*4),G=new Float32Array(32*32*32*3);for(let i=0;i<fx.length;i++)fx[i]=rnd();
  for(let i=0;i<32768;i++){const a=rnd()*6.28319,z=rnd()*2-1,r=Math.sqrt(1-z*z);G[i*3]=r*Math.cos(a);G[i*3+1]=r*Math.sin(a);G[i*3+2]=z;}
  /* the stones */const St=[];for(let q=0;q<C*C*C;q++){if(rnd()>.27){St.push(null);continue;}const pl=[];for(let i=0;i<6;i++){const a=rnd()*6.28319,z=rnd()*2-1,r=Math.sqrt(1-z*z);pl.push([r*Math.cos(a),r*Math.sin(a),z,.55+.35*rnd()]);}St.push({r:.13+.27*rnd(),pl});}
  const F=t=>t*t*t*(t*(t*6-15)+10),per=(x,y,z,c)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z,fu=F(u),fv=F(v),fw=F(w);let s=0;for(let k=0;k<8;k++){const a=k&1,b=k>>1&1,e=k>>2&1,g=((((X+a)%c)+((Y+b)%c)*32+((Z+e)%c)*1024))*3;s+=(a?fu:1-fu)*(b?fv:1-fv)*(e?fw:1-fw)*(G[g]*(u-a)+G[g+1]*(v-b)+G[g+2]*(w-e));}return s;};
  let o=0;for(let k=0;k<n;k++,yield)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n*C,y=(j+.5)/n*C,z=(k+.5)/n*C,N=per(x,y,z,8)*.62+per(x*2,y*2,z*2,16)*.28+per(x*4,y*4,z*4,32)*.14;
    let a=9,b=9,id=0,sd=.5;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);for(let e=-1;e<=1;e++)for(let f=-1;f<=1;f++)for(let g=-1;g<=1;g++){const q=((X+g+C)%C+((Y+f+C)%C)*C+((Z+e+C)%C)*C*C)*4,dx=X+g+.12+.76*fx[q]-x,dy=Y+f+.12+.76*fx[q+1]-y,dz=Z+e+.12+.76*fx[q+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<a){b=a;a=d;id=fx[q+3];}else if(d<b)b=d;const S=St[q>>2];if(S&&d<1.2){let e=Math.sqrt(d)-S.r;for(const l of S.pl)e=Math.max(e,-(dx*l[0]+dy*l[1]+dz*l[2])-S.r*l[3]);if(e<sd)sd=e;}}
    a=Math.sqrt(a);b=Math.sqrt(b);D[o++]=Math.max(0,Math.min(255,(.5+N*.95)*255));D[o++]=Math.min(255,(b-a)*255);D[o++]=id*255;D[o++]=Math.max(0,Math.min(255,(.5+sd)*255));}
  const t=new THREE.Data3DTexture(D,n,n,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return MINE_N3=t;}
/* height at unit direction n, metres over the plain */
function mineH(d,M,Rr){M=M||(state&&state.mine);if(!M)return 0;const F=(MINE_FLD.get(M)||{})[MINE_N]||mineField(M===state?.mine?state:M.st),n=F.n,x=d.x,y=d.y,z=d.z,ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);let f,s,t,m;
  if(ax>=ay&&ax>=az){m=ax;f=x>0?0:1;s=x>0?-z:z;t=-y;}else if(ay>=az){m=ay;f=y>0?2:3;s=x;t=y>0?z:-z;}else{m=az;f=z>0?4:5;s=z>0?x:-x;t=-y;}
  const u=(s/m+1)*.5*n-.5,v=(t/m+1)*.5*n-.5,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,i0=i<0?0:i,i1=i+1>n-1?n-1:i+1,j0=j<0?0:j,j1=j+1>n-1?n-1:j+1,A=F.faces[f];let a=A[j0*n+i0],b=A[j0*n+i1],c=A[j1*n+i0],e=A[j1*n+i1];
  if(!F.full){if(a!==a)a=mineTexel(F,f,i0,j0);if(b!==b)b=mineTexel(F,f,i1,j0);if(c!==c)c=mineTexel(F,f,i0,j1);if(e!==e)e=mineTexel(F,f,i1,j1);}
  return(a*(1-fu)+b*fu)*(1-fv)+(c*(1-fu)+e*fu)*fv;}
/* ---- the caves ---- distance to their wall at a point (metres from the planet's middle), negative inside */
function mineCave(M,x,y,z,far=1.5){let D=1e9;const N=M.noise||mineRaw(M,1,0,0)*0||M.noise,K=.9;let nz=null,fz=0;const rp=Math.sqrt(x*x+y*y+z*z);
  for(const S of M.shaft?mnSegs(M,x,y,z):M.segs){const a=S.a,ex=S.b[0]-a[0],ey=S.b[1]-a[1],ez=S.b[2]-a[2],l2=ex*ex+ey*ey+ez*ez,qx=x-a[0],qy=y-a[1],qz=z-a[2];let t=l2>1e-6?(qx*ex+qy*ey+qz*ez)/l2:0;t=t<0?0:t>1?1:t;const dx=qx-ex*t,dy=qy-ey*t,dz=qz-ez*t,r=S.ra+(S.rb-S.ra)*t;let d;const vv=S.v;if(vv){/* a flattened hall */const h=(dx*x+dy*y+dz*z)/rp,h2=h/vv;d=(Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-h*h)+h2*h2)-r)*(Math.abs(h2)>r*.6?vv:1);}else d=Math.sqrt(dx*dx+dy*dy+dz*dz)-r;if(d>far+1.2)continue;
    if(nz==null){nz=.62*N(x*.33,y*.33,z*.33)+.30*N(x*.9+5,y*.9,z*.9);fz=.12*N(x*.6,y*.6,z*.6);}
    d+=nz*Math.min(1.5,.45+r*.12);const cx=a[0]+ex*t,cy=a[1]+ey*t,cz=a[2]+ez*t,fl=Math.sqrt(cx*cx+cy*cy+cz*cz)-r*.55*(vv||1)+fz-rp;   /* below the floor: rock again */
    {const h=Math.max(.45-Math.abs(d-fl),0)/.45;d=Math.max(d,fl)+h*h*.45*.25;}
    if(D>1e8)D=d;else{const h=Math.max(K-Math.abs(D-d),0)/K;D=Math.min(D,d)-h*h*K*.25;}}
  return M.shaft?mnMore(M,x,y,z,rp,D,N):D;}
/* free space at a point (metres from the planet's middle): how far from rock, roughly; negative in it */
function mineFree(M,x,y,z){const r=Math.sqrt(x*x+y*y+z*z),t=r-(MINE_R+mineH({x:x/r,y:y/r,z:z/r},M));return t>.6?t:Math.max(t,-mineCave(M,x,y,z));}
/* ---- the mesh: surface nets over blocks of cells round the caves, the pit and the mouths ---- */
function*mineMesh(st,o){const M=st.mine,Sg=o?o.segs:M.shaft?mnLv(M)[1].segs:M.segs;const VS=.55,B=8,blocks=new Map(),R0=MINE_R,key=(i,j,k)=>(i+512)*1048576+(j+512)*1024+(k+512),bk=x=>Math.floor(x/(VS*B));
  const mark=(x,y,z,r)=>{const a=[x,y,z].map(v=>bk(v-r)),b=[x,y,z].map(v=>bk(v+r));for(let i=a[0];i<=b[0];i++)for(let j=a[1];j<=b[1];j++)for(let k=a[2];k<=b[2];k++)blocks.set(key(i,j,k),[i,j,k]);};
  if(o)o.mark(mark);else if(M.shaft)mnMark(mark,M,1);
  for(const S of Sg){const L=Math.hypot(S.b[0]-S.a[0],S.b[1]-S.a[1],S.b[2]-S.a[2]),n=Math.max(1,Math.ceil(L/2));for(let i=0;i<=n;i++){const t=i/n;mark(...[0,1,2].map(q=>S.a[q]+(S.b[q]-S.a[q])*t),S.ra+(S.rb-S.ra)*t+1.6);}}
  const mo=(o?[]:M.mouths).map(m=>({v:new THREE.Vector3(...m.c),a:m.r/R0}));const v=new THREE.Vector3();
  for(const m of mo){const[e1,e2]=basisAt(m.v),rr=m.a*R0+1.6;for(let x=-rr;x<=rr;x+=1.6)for(let y=-rr;y<=rr;y+=1.6){if(x*x+y*y>rr*rr*1.1)continue;v.copy(m.v).addScaledVector(e1,x/R0).addScaledVector(e2,y/R0).normalize();const h=mineH(v,M);v.multiplyScalar(R0+h);mark(v.x,v.y,v.z,1.7);}}
  /* values at the grid's corners, block by block (neighbouring blocks share their faces through one table) */
  const val=new Map(),gk=(i,j,k)=>(i+4096)*67108864+(j+4096)*8192+(k+4096),at=(i,j,k)=>{const q=gk(i,j,k);let d=val.get(q);if(d===undefined){d=mineFree(M,i*VS,j*VS,k*VS);val.set(q,d);}return d;};
  const vid=new Map(),pos=[],quads=[],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],c=new Float64Array(8);
  const cells=[];let bn=0;for(const[bi,bj,bk2]of blocks.values()){if(++bn%4===0)yield;for(let a=0;a<B;a++)for(let b=0;b<B;b++)for(let e=0;e<B;e++){const i=bi*B+a,j=bj*B+b,k=bk2*B+e;let mask=0;for(let q=0;q<8;q++){c[q]=at(i+(q&1),j+(q>>1&1),k+(q>>2&1));if(c[q]<0)mask|=1<<q;}if(mask===0||mask===255)continue;
      let x=0,y=0,z=0,n=0;for(const[p,q]of E){if((mask>>p&1)===(mask>>q&1))continue;const t=c[p]/(c[p]-c[q]);x+=(p&1)+((q&1)-(p&1))*t;y+=(p>>1&1)+((q>>1&1)-(p>>1&1))*t;z+=(p>>2&1)+((q>>2&1)-(p>>2&1))*t;n++;}
      vid.set(gk(i,j,k),pos.length/3);pos.push((i+x/n)*VS,(j+y/n)*VS,(k+z/n)*VS);cells.push([i,j,k,mask]);}}yield;
  for(const[i,j,k,m]of cells){const s=m&1;const q=(a,b,e)=>vid.get(gk(a,b,e));
    if(s!==(m>>1&1)){const A=q(i,j,k),B1=q(i,j-1,k),C=q(i,j-1,k-1),D=q(i,j,k-1);if(B1!==undefined&&C!==undefined&&D!==undefined)quads.push(s?[A,B1,C,D]:[A,D,C,B1]);}
    if(s!==(m>>2&1)){const A=q(i,j,k),B1=q(i,j,k-1),C=q(i-1,j,k-1),D=q(i-1,j,k);if(B1!==undefined&&C!==undefined&&D!==undefined)quads.push(s?[A,B1,C,D]:[A,D,C,B1]);}
    if(s!==(m>>4&1)){const A=q(i,j,k),B1=q(i-1,j,k),C=q(i-1,j-1,k),D=q(i,j-1,k);if(B1!==undefined&&C!==undefined&&D!==undefined)quads.push(s?[A,B1,C,D]:[A,D,C,B1]);}}
  /* normals from the field itself (smooth); how deep and shut in each corner is, for the light; and whether it's plain ground */
  const nv=pos.length/3,nor=new Float32Array(nv*3),dk=new Float32Array(nv),gnd=new Uint8Array(nv),h=.3;
  for(let i=0;i<nv;i++){if(i%400===399)yield;const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],f=mineFree(M,x,y,z),nx=mineFree(M,x+h,y,z)-mineFree(M,x-h,y,z),ny=mineFree(M,x,y+h,z)-mineFree(M,x,y-h,z),nz=mineFree(M,x,y,z+h)-mineFree(M,x,y,z-h),l=Math.hypot(nx,ny,nz)||1;nor[i*3]=nx/l;nor[i*3+1]=ny/l;nor[i*3+2]=nz/l;
    const r=Math.hypot(x,y,z);v.set(x/r,y/r,z/r);const H=mineH(v,M),t=r-(R0+H);dk[i]=mSS(.3,5.5,-t);if(o&&o.glow)dk[i]=1+o.glow(x,y,z);let near=9;for(const q of mo)near=Math.min(near,(v.angleTo(q.v)-q.a)*R0);const gr=t>-.22;gnd[i]=gr&&near>1.1?1:0;
    /* past the rim of its patch the ground tucks in just under the planet's own */if(near>-.25&&gr){const s=.07;pos[i*3]-=x/r*s;pos[i*3+1]-=y/r*s;pos[i*3+2]-=z/r*s;}}
  /* in pieces of about 9 m, so only what's in view is drawn and rays skip the rest */
  const ch=new Map();for(const q of quads){if(gnd[q[0]]&&gnd[q[1]]&&gnd[q[2]]&&gnd[q[3]])continue;const a=q[0]*3,k=[0,1,2].map(o=>Math.floor(pos[a+o]/9)).join();(ch.get(k)||ch.set(k,[]).get(k)).push(q);}
  const out=[];for(const Q of ch.values()){const re=new Map(),P=[],N=[],D=[],I=[],g=i=>{let j=re.get(i);if(j===undefined){j=P.length/3;re.set(i,j);P.push(pos[i*3],pos[i*3+1],pos[i*3+2]);N.push(nor[i*3],nor[i*3+1],nor[i*3+2]);D.push(dk[i]);}return j;};
    for(const[a,b,c2,d]of Q){const A=g(a),B2=g(b),C=g(c2),D2=g(d);I.push(A,B2,C,A,C,D2);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('aDk',new THREE.Float32BufferAttribute(D,1));geo.setIndex(I);geo.computeBoundingSphere();out.push(geo);}
  return out;}
/* the heavy part of a landing (all the heights, then the caves' mesh), done a few milliseconds a frame while you fly there */
var MINE_JOB=null;
function mineJob(st){const F=mineField(st);if(MINE_JOB&&MINE_JOB.F===F)return MINE_JOB;const J=MINE_JOB={F,geos:null};J.it=(function*(){yield*mineFill(F);mineTex(F);mineN3();yield;J.geos=yield*mineMesh(st);})();return J;}
function mineWork(st,ms){const J=mineJob(st),t=performance.now();while(!J.geos&&(ms==null||performance.now()-t<ms))if(J.it.next().done)break;return J.geos;}
/* ---- making the world ---- */
function makeMiningWorld(){const R0=MINE_R,keepR=R,V=(...a)=>new THREE.Vector3(...a);
  const s={v:2,size:R0*2,theme:'earth',mineV:2,name:'Mining facilities',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],target:.04},nature:1,loose:1,plantsV:99,mine:{seed:1+Math.floor(Math.random()*1e9)}};
  R=R0;try{genWater(s);const M=s.mine;Object.defineProperty(M,'st',{value:s,enumerable:false,configurable:true});
    /* where the pit goes, and which way the caves run from it: everywhere they come up must be dry */
    const at=(Q,e1,e2,x,y,z)=>{const p=Q.clone().multiplyScalar(R0),a=Math.hypot(x,y)/R0,t=e1.clone().multiplyScalar(x).addScaledVector(e2,y);if(t.lengthSq()>1e-9)t.normalize();return Q.clone().multiplyScalar(Math.cos(a)).addScaledVector(t,Math.sin(a)).normalize().multiplyScalar(R0-z);};
    let Q,e1,e2;for(let k=0;k<4000;k++){Q=V().randomDirection();[e1,e2]=basisAt(Q);const a=Math.random()*6.283,c=e1.clone();e1.multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a));e2=V().crossVectors(e1,Q).normalize();if(e2.dot(c)===9)break;const dry=(x,y,r)=>waterDist(at(Q,e1,e2,x,y,0).normalize(),s.water)>r;
      if(dry(0,0,24)&&dry(-30,-33,11)&&dry(-6.5,56.5,11)&&dry(-19,16,11)&&dry(24,8,3)&&dry(34,26,3))break;}
    M.pit={c:Q.toArray(),e1:e1.toArray(),e2:e2.toArray(),r:17,d:11,s:4.2,ph:Math.ceil(11/4.2)-11/4.2-(.5+27/360)};const P=(x,y,z)=>at(Q,e1,e2,x,y,z);
    /* the passages: [x, y, how deep the floor is, radius]; a passage comes into a hall at that hall's floor level */
    const way=(...n)=>{for(let i=0;i+1<n.length;i++)M.segs.push({a:P(n[i][0],n[i][1],n[i][2]-.55*n[i][3]).toArray(),b:P(n[i+1][0],n[i+1][1],n[i+1][2]-.55*n[i+1][3]).toArray(),ra:n[i][3],rb:n[i+1][3]});},room=(x,y,z,r)=>{const c=P(x,y,z-.55*r).toArray();M.segs.push({a:c,b:c.slice(),ra:r,rb:r});};M.segs=[];
    way([3.5,0,11,2],[10.5,.5,11.4,2],[16,3,14.2,2.5],[20.5,6,17.4,3]);room(25,9,17.5,8.2);                              /* A: the first hall */
    way([27.5,13.5,17.5,3],[31,19,20,2.6],[33,23,22.4,3.2]);room(35,30,22.4,11);                                         /* B: the great hall, 17 m high */
    way([25,3.5,17.5,2.6],[24,-7,20,2.4],[20,-19.5,23.4,2.6]);room(18,-24,23.4,7.4);                                     /* C: the crystal cave */
    way([13.5,-27.5,23.4,2.4],[3,-32,20,2.3],[-6,-34,15,2.3],[-15,-34,9.8,2.4],[-23,-33.5,5,2.5],[-31,-32.7,-.6,2.7]);    /* a way out to the west */
    way([30.5,37,22.4,2.7],[24,45,19,2.4],[16,51,14,2.4],[7,54.5,8.8,2.4],[0,56,4.6,2.5],[-7.5,56.6,-.6,2.7]);            /* and to the north */
    way([37,23,22.4,2.4],[36.5,12,23,2.2],[34.5,1,23.2,2.2],[33,-10,23.3,2.2],[29,-19.5,23.4,2.2],[22.8,-23.8,23.4,2.4]);                       /* B to C, the low road */
    /* lines people walk across the halls: nothing stands on these (or down the middle of a passage) */
    M.clr=[[20.5,6,15.5,25,9,15.5],[25,9,15.5,27.5,13.5,15.5],[25,9,15.5,25,3.5,15.5],[33,23,20.5,35,30,20.5],[35,30,20.5,30.5,37,20.5],[35,30,20.5,37,23,20.5],[20,-19.5,21.5,18,-24,21.5],[18,-24,21.5,13.5,-27.5,21.5],[18,-24,21.5,22.8,-23.8,21.5]].map(q=>({a:P(q[0],q[1],q[2]).toArray(),b:P(q[3],q[4],q[5]).toArray()}));
    M.exits=[[-30,-32.8],[-6.5,56.5]].map(([x,y])=>({c:P(x,y,0).normalize().toArray(),h:.5}));
    M.land=P(-22,17,0).normalize().toArray();s.landing=M.land.slice();
    /* the patches of ground the caves' mesh carries: the pit, and round each way out as far as the hole reaches */
    M.mouths=[{c:Q.toArray(),r:19.5}];
    for(const E of M.exits){const c=V(...E.c),[a,b]=basisAt(c);let far=0,mx=0,my=0,n=0;const pt=[];for(let x=-11;x<=11;x+=.5)for(let y=-11;y<=11;y+=.5){const d=c.clone().addScaledVector(a,x/R0).addScaledVector(b,y/R0).normalize(),r=R0+mineH(d,M);if(mineCave(M,d.x*r,d.y*r,d.z*r)<.35){pt.push([x,y]);mx+=x;my+=y;n++;}}
      mx/=n||1;my/=n||1;for(const[x,y]of pt)far=Math.max(far,Math.hypot(x-mx,y-my));M.mouths.push({c:c.clone().addScaledVector(a,mx/R0).addScaledVector(b,my/R0).normalize().toArray(),r:far+1.4});}
    mineThings(s,P);
  }finally{R=keepR;}return s;}
/* the floor of the cave under a point, as a height over the plain (null: solid rock) */
function mineFloorAt(M,d,y){let r=MINE_R+y;if(mineFree(M,d.x*r,d.y*r,d.z*r)<0)return null;for(let i=0;i<400;i++){const f=mineFree(M,d.x*r,d.y*r,d.z*r);if(f<.02)return r-MINE_R;r-=Math.max(.03,f*.6);}return r-MINE_R;}
/* is this spot on a line people walk (down the middle of a passage, or across a hall)? */
function mineOnWay(M,d,y,m){const r=MINE_R+y,x=d.x*r,yy=d.y*r,z=d.z*r;for(const L of[M.segs,M.clr||[]])for(const S of L){const a=S.a,ex=S.b[0]-a[0],ey=S.b[1]-a[1],ez=S.b[2]-a[2],l=ex*ex+ey*ey+ez*ez;if(l<1)continue;const t=Math.max(0,Math.min(1,((x-a[0])*ex+(yy-a[1])*ey+(z-a[2])*ez)/l)),px=a[0]+ex*t,py=a[1]+ey*t,pz=a[2]+ez*t,pr=Math.sqrt(px*px+py*py+pz*pz);
    if(Math.abs(pr-r)<6&&Math.acos(Math.min(1,(px*d.x+py*d.y+pz*d.z)/pr))*MINE_R<m)return true;}return false;}
/* rocks, trees, ore, lights, crystals and the crate */
function mineThings(s,P){const M=s.mine,R0=MINE_R,V=(...a)=>new THREE.Vector3(...a);let n=0;const things=[],mins=['iron','iron','copper','copper','gold','crystal'];
  const put=(type,d,y,extra)=>{const f=V().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();s.items['m'+(n++)]=Object.assign({type,p:d.toArray(),f:f.toArray(),t0:Date.now()-1e7,y},extra||{});things.push([d.clone(),RAD[type]||.8,y]);};
  const slope=d=>{const[a,b]=basisAt(d),h=mineH(d,M);return Math.max(...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>Math.abs(mineH(d.clone().addScaledVector(a,x*.8/R0).addScaledVector(b,y*.8/R0).normalize(),M)-h)/.8));};
  const L=V(...s.landing),inM=(d,m)=>M.mouths.some(q=>d.angleTo(V(...q.c))*R0<q.r+m),free=(d,r,y)=>waterDist(d,s.water)>r+1&&d.angleTo(L)*R0>r+5&&!things.some(([p,rr,yy])=>Math.abs(yy-y)<4&&d.distanceTo(p)*R0<r+rr+.4);
  {const[a]=basisAt(L);put('mdrillbox',L.clone().addScaledVector(a,4.5/R0).normalize(),0,{placed:0});}
  for(const[type,count,ms]of[['boulder',84,.7],['mrocks',30,.8],['pine',20,.35],['mcart',5,.25],['mvein',40,1.2]]){let made=0;for(let k=0;k<count*60&&made<count;k++){const d=V().randomDirection(),y=mineH(d,M);if(inM(d,1.5)||!free(d,RAD[type]||.8,y)||slope(d)>ms||(type==='pine'&&y>4)||(type==='mvein'&&y<.8))continue;put(type,d,y-(type==='mvein'?.22:.06),type==='mvein'?{min:mins[made%6],placed:0}:type==='mcart'?{placed:1}:null);made++;}}
  /* carts and rocks on the pit's floor, lanterns by the way in and all along the caves, ore in their walls, crystals in the halls */
  const pit=(x,y,t,e)=>{const d=P(x,y,0).normalize();put(t,d,mineH(d,M)-.03,e);};pit(-3,1.5,'mcart',{placed:1});pit(-1.5,-3,'mrocks');pit(3.6,2.9,'mlantern',{placed:1});pit(3.6,-2.9,'mlantern',{placed:1});
  const on=(p,side,r,type,extra)=>{const d=p.clone().normalize(),q=d.clone().addScaledVector(side,r/R0).normalize(),y=mineFloorAt(M,q,p.length()-R0);if(y==null||y>mineH(q,M)-1.5||!free(q,.3,y)||(r>2.6||type==='boulder')&&mineOnWay(M,q,y,(RAD[type]||.6)+.95))return false;put(type,q,y-.04,extra);return true;};
  let li=0,vi=0;for(const S of M.segs){const a=V(...S.a),b=V(...S.b),len=a.distanceTo(b);if(len<1){/* a hall */const R1=S.ra,up=a.clone().normalize(),[x,y]=basisAt(up);
      for(let k=0,m=Math.round(R1*1.1);k<m;k++){const t=k/m*6.283+.4,sd=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));if(k%3===0)on(a,sd,R1*.62,'mlantern',{placed:1});else if(k%3===1)on(a,sd,R1*.70,'mvein',{min:mins[(vi++)%6],placed:0});else on(a,sd,R1*.66,'gcrystal',{placed:1});}
      for(let k=0;k<R1*.8;k++){const t=Math.random()*6.283;on(a,x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t)),R1*(.2+.4*Math.random()),Math.random()<.5?'boulder':'mrocks');}continue;}
    const tg=b.clone().sub(a).normalize();for(let t=2.5;t<len;t+=5){const p=a.clone().lerp(b,t/len),r=S.ra+(S.rb-S.ra)*t/len,sd=V().crossVectors(p.clone().normalize(),tg).normalize().multiplyScalar(li%2?1:-1);if(li%2===0)on(p,sd,r*.60,'mlantern',{placed:1});else on(p,sd,r*.62,'mvein',{min:mins[(vi++)%6],placed:0});li++;}}}
/* are you in the caves right under this spot (a lake up there is no water down here)? */
function mineUnder(M,n,H){if(!fp||fp.y==null||fp.y>H-2.2)return false;const r=MINE_R+fp.y+.9;return mineCave(M,n.x*r,n.y*r,n.z*r)<.6;}
/* ---- walking on it ---- the ground under where you are: in a cave its floor, else the land. Far from you it's always the land */
{const gH0=groundH;groundH=function(d){if(!MW.on||!state.mine)return gH0(d);/* the flag is a frame late when you go from one world to the next */const M=state.mine,n=d.lengthSq()>.99&&d.lengthSq()<1.01?d:d.clone().normalize(),H=mineH(n,M),g=gH0(n);if(waterDist(n)<.8&&!mineUnder(M,n,H))return g+H;
    if(!fp||fp.y==null||n.angleTo(fp.p)*R>14)return H;const y=Math.max(fp.y,-61)+.95;if(y>H+1.2&&!M.mouths.some(q=>n.x*q.c[0]+n.y*q.c[1]+n.z*q.c[2]>Math.cos((q.r+1)/R)))return H;
    const f=mineFloorAt(M,n,y);if(f!=null)return MN.on?mnFloor(n,f,y):f;/* the chest would be in rock: a step up, if there's room above it */for(let k=1;k<=4;k++){const q=mineFloorAt(M,n,y+k*.35);if(q!=null)return q;}return Math.max(H,fp.y);};}
/* bumping into rock: knees, chest and head each need .3 m */
function minePen(d,y){if(!MW.on||!state.mine||y<-1e8)return 0;const M=state.mine;let pen=0;for(const h of[.5,1.0,1.5]){const r=R+y+h,f=mineFree(M,d.x*r,d.y*r,d.z*r);pen=Math.max(pen,.3-f);}
  for(const q of MW.spike){if(Math.abs(q.y-y)>2||y>q.y+q.h)continue;pen=Math.max(pen,q.r+.28-Math.acos(Math.min(1,q.d.dot(d)))*R);}{const q=mnPen(d,y);if(q>pen)pen=q;}return pen>.02?pen:0;}
{const fb0=fpBlocked;fpBlocked=function(d,y){const p=minePen(d,y);if(p>0)return p;return fb0(d,y);};}
function mineTick(dt){const on=!!(state&&state.mine);if(!on&&MN.on_)mnOff();try{planetMat.uniforms.uMine.value=on?1:0;}catch(e){}
  if(on!==MW.on||MW.st!==state){MW.on=on;MW.st=state;if(on)Object.defineProperty(state.mine,'st',{value:state,enumerable:false,configurable:true});if(on&&LND.on){MW.it=mineBuildJ();MW.glow=[];MW.spike=[];}else mineBuild();}
  if(!on){MW.inT=false;MW.deep=0;if(typeof flight!=='undefined'&&flight&&flight.dest==='mining'&&flight.dst&&flight.dst.mine){const M=flight.dst.mine;if(!M.st)Object.defineProperty(M,'st',{value:flight.dst,enumerable:false,configurable:true});mineWork(flight.dst,5);}return;}
  let dp=0;if(fp&&fp.y!=null){const H=mineH(fp.p,state.mine),was=MW.inT;MW.inT=fp.y+1<H-.6&&(waterDist(fp.p)>.8||mineUnder(state.mine,fp.p,H));dp=MW.inT?mSS(.6,5,H-fp.y-1):0;if(MW.inT&&!was&&!MW.said&&!(MN.cg&&MN.cg.in)){MW.said=1;toast('⛏️ The old mine · it goes a long way down');}
    /* no jumping through the roof */if(fp.vy>0){const r=R+fp.y+1.72+fp.vy*dt;if(mineFree(state.mine,fp.p.x*r,fp.p.y*r,fp.p.z*r)<.05)fp.vy=0;}}
  MW.deep+=(dp-MW.deep)*Math.min(1,dt*3);mnTick(dt);}
/* the caves' mesh, and the heights and patches into the planet's shader */
/* all at once, or (a landing, 13p) a piece at a time */
function mineBuild(){MW.it=null;for(const _ of mineBuildJ());}
function*mineBuildJ(){for(const c of MW.g.children.slice()){c.traverse(o=>{if(o.geometry&&!o.userData.shared)o.geometry.dispose();});}MW.g.clear();MW.g.add(MW.g1=new THREE.Group());mnReset();const U=planetMat.uniforms;if(!MW.on){U.uHN.value=0;U.uTN.value=0;MW.glow=[];MW.spike=[];return;}
  mineUpload(state,U,R);yield;const m=mineCaveMat(),geos=mineWork(state);for(const g0 of geos){const g=g0.clone();const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=false;MW.g1.add(o);yield;}yield*mineShade(state);yield*mineDecor(state);MW.g.updateMatrixWorld(true);}
function mineUpload(st,U,Rr){const M=st&&st.mine;if(!M){U.uHN.value=0;U.uTN.value=0;return;}const main=U===planetMat.uniforms;if(!M.st)Object.defineProperty(M,'st',{value:st,enumerable:false,configurable:true});
  U.uN3.value=mineN3();U.uHt.value=mineTex(mineField(st,main?MINE_N:80));U.uRh.value=Rr;U.uHN.value=1;let n=0;if(main)for(const q of M.mouths.slice(0,4))U.uMo.value[n++].set(q.c[0],q.c[1],q.c[2],Math.cos(q.r/MINE_R));U.uTN.value=n;}
/* the land's shadow: a coarse copy of it that only the sun's camera sees (mountains and the pit's walls throw shadows on the ground and on
   everything standing on it, and no sun gets into the caves). Its back faces are drawn, so lit slopes never shade themselves */
function*mineShade(st){const M=st.mine,N=72,Pn=4,q=N/Pn,m=new THREE.MeshBasicMaterial(),v=new THREE.Vector3();for(const f of MCF)for(let a=0;a<Pn;a++)for(let b=0;b<Pn;b++){const P=[],I=[];
    for(let j=0;j<=q;j++)for(let i=0;i<=q;i++){v.set(...f((a*q+i)/N*2-1,(b*q+j)/N*2-1)).normalize();const h=mineH(v,M);P.push(...v.clone().multiplyScalar(MINE_R+h-.25).toArray());}
    for(let j=0;j<q;j++)for(let i=0;i<q;i++){const o=j*(q+1)+i;I.push(o,o+1,o+q+1,o+1,o+q+2,o+q+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));/* facing out */const A=new THREE.Vector3(...P.slice(0,3)),B=new THREE.Vector3(...P.slice(3,6)).sub(A),C=new THREE.Vector3(...P.slice((q+1)*3,(q+1)*3+3)).sub(A);if(B.cross(C).dot(A)<0)for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t;}
    g.setIndex(I);g.computeBoundingSphere();const o=new THREE.Mesh(g,m);o.layers.set(2);o.castShadow=true;o.userData.lsw=-1;o.raycast=()=>{};MW.g1.add(o);yield;}
  sun.shadow.camera.layers.enable(2);}
/* one stalactite: a bent, lumpy cone with a rounded tip, grown out of the rock at p along d */
function mineSpike(out,p,d,r,h,rnd,rock){const[a,b]=basisAt(d),W=10,H=13,base=out.P.length/3,bx=(rnd()-.5)*.35*h,by=(rnd()-.5)*.35*h,ph=rnd()*6.28,lob=2+Math.floor(rnd()*3);
  for(let j=0;j<=H;j++){const t=j/H,rr=r*(.10+.90*Math.pow(1-t,1.25))*(1+.13*Math.sin(t*h*6+ph))+r*.75*Math.exp(-t*9)-(j===H?r*.10:0),y=t*h-.18*r;for(let i=0;i<W;i++){const an=i/W*6.2832,k=rr*(1+.14*Math.sin(an*lob+ph+t*2)+(i&1?.05:-.05)*(1-t)+.10*(j&1?1:-1)*(j>1&&j<H?1:0));/* flutes down it, a ring for every few hundred years */const v=p.clone().addScaledVector(d,y).addScaledVector(a,Math.cos(an)*k+bx*t*t).addScaledVector(b,Math.sin(an)*k+by*t*t);out.P.push(v.x,v.y,v.z);out.D.push(rock);}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=base+j*W+i,o2=base+j*W+(i+1)%W;out.I.push(o,o2,o+W,o2,o2+W,o+W);}}
/* stalactites and stalagmites (the same rock as the walls), glowing mushrooms in clumps, timber frames */
function*mineDecor(st){const M=st.mine,rnd=mineNoise(M.seed+7).rnd,V=(...a)=>new THREE.Vector3(...a),up=V(),R0=MINE_R;MW.glow=[];MW.spike=[];const mu=[],fr=[],mat=mineCaveMat();
  const ceil=(d,y0)=>{const H=mineH(d,M);let y=y0;for(let k=0;k<300;k++){const rr=R0+y,f=mineFree(M,d.x*rr,d.y*rr,d.z*rr);if(f<.03)return y;y+=Math.max(.04,f*.6);if(y>H-.4)break;}return null;/* open sky */},depth=(d,y)=>mSS(.3,5.5,mineH(d,M)-y);
  const onWay=(d,y,m)=>mineOnWay(M,d,y,m);
  for(const S of M.segs){const a=V(...S.a),b=V(...S.b),len=a.distanceTo(b),hall=len<1,out={P:[],D:[],I:[]},cl=Math.round(hall?S.ra*2.1:len*.45),sp=(d,s,q,e1,e2)=>d.clone().addScaledVector(e1,Math.cos(s)*q/R0).addScaledVector(e2,Math.sin(s)*q/R0).normalize();
    for(let i=0;i<cl;i++){yield;const p=a.clone().lerp(b,rnd()),r=S.ra+(S.rb-S.ra)*(hall?0:.5);up.copy(p).normalize();const[e1,e2]=basisAt(up),c=sp(up,rnd()*6.28,r*(hall?.15+.75*rnd():.45+.4*rnd()),e1,e2),y0=p.length()-R0,fl=mineFloorAt(M,c,y0);if(fl==null||fl>mineH(c,M)-3)continue;
      const top=ceil(c,y0);if(top==null)continue;const room=top-fl,big=Math.min(1,room/7),m=1+Math.floor(rnd()*(hall?5:3));
      for(let k=0;k<m;k++){const d=k?sp(c,rnd()*6.28,.35+rnd()*1.1*big,e1,e2):c,y=k?ceil(d,fl+room*.5):top;if(y==null)continue;const h=(k?.35+.55*rnd():1)*(.7+rnd()*1.1)*(hall?2.1:.75)*big;if(y-fl<h+2.1&&onWay(d,fl,1.6))continue;mineSpike(out,d.clone().multiplyScalar(R0+y),d.clone().negate(),h*(.13+.07*rnd()),h,rnd,depth(d,y));
        /* what drips from it has grown a stump below */if(hall&&rnd()<.42){const f2=mineFloorAt(M,d,fl+room*.5);if(f2!=null&&!onWay(d,f2,2.1)){const hh=h*(.35+.4*rnd()),rr=hh*(.20+.10*rnd());mineSpike(out,d.clone().multiplyScalar(R0+f2),d,rr,hh,rnd,depth(d,f2));if(hh>.55)MW.spike.push({d,y:f2,h:hh,r:rr*1.2});}}}}
    if(out.P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(out.P,3));g.setAttribute('aDk',new THREE.Float32BufferAttribute(out.D,1));g.setIndex(out.I);g.computeVertexNormals();g.computeBoundingSphere();const o=new THREE.Mesh(g,mat);o.raycast=()=>{};MW.g1.add(o);}
    /* mushrooms: clumps by the walls; each clump lights the rock round it */
    for(let i=0,m=Math.round(hall?S.ra*.75:len*.16+.35);i<m;i++){yield;const p=a.clone().lerp(b,rnd()),r=S.ra+(S.rb-S.ra)*(hall?0:.5);up.copy(p).normalize();const[e1,e2]=basisAt(up),c=sp(up,rnd()*6.28,r*(hall?.55+.35*rnd():.62+.2*rnd()),e1,e2),fl=mineFloorAt(M,c,p.length()-R0);if(fl==null||fl>mineH(c,M)-3)continue;const kind=rnd()<.5?0:1,k=3+Math.floor(rnd()*5);
      for(let w=0;w<k;w++){const d=sp(c,rnd()*6.28,w?.18+rnd()*.75:0,e1,e2),f2=mineFloorAt(M,d,fl+.6);if(f2==null)continue;const s=w?.35+rnd()*.75:1.25+rnd()*.5,ax=basisAt(d)[0].clone().applyAxisAngle(d,rnd()*6.28),bz=V().crossVectors(ax,d),lean=d.clone().addScaledVector(ax,(rnd()-.5)*.35).normalize();mu.push({k:kind,m:new THREE.Matrix4().makeBasis(ax.multiplyScalar(s),lean.multiplyScalar(s*(.85+.4*rnd())),bz.multiplyScalar(s)).setPosition(d.clone().multiplyScalar(R0+f2-.02))});}
      MW.glow.push({w:c.clone().multiplyScalar(R0+fl+.55),k:'mu'+MW.glow.length,L:[kind?0xb060ff:0x30e8c8,2.6,5.5,.5]});}
    /* timber frames holding the roof up along the passages near the ways in */
    if(!hall&&len>4&&Math.min(S.ra,S.rb)>2.3)for(const t of[.25,.75]){const p=a.clone().lerp(b,t),u=p.clone().normalize(),y0=p.length()-R0,H=mineH(u,M);if(y0>H-3.4||y0<-14)continue;const fl=mineFloorAt(M,u,y0);if(fl==null)continue;const tg=b.clone().sub(a);tg.addScaledVector(u,-tg.dot(u)).normalize();const sd=V().crossVectors(u,tg).normalize(),r=S.ra+(S.rb-S.ra)*t;fr.push({p:u.clone().multiplyScalar(R0+fl),u,sd,tg,w:r*.80,h:r*1.24});}}
  yield;const inst=(g,m,L)=>{if(!L.length)return null;const o=new THREE.InstancedMesh(g,m,L.length);L.forEach((x,i)=>o.setMatrixAt(i,x));o.frustumCulled=false;MW.g1.add(o);o.raycast=()=>{};return o;},ink=new THREE.MeshBasicMaterial({color:0x1b1420,side:THREE.BackSide});
  const C=[0x1fc7a8,0x9a4df0].map(x=>new THREE.Color(x)),col=(o,L,w)=>{if(o){L.forEach((q,i)=>o.setColorAt(i,C[q.k].clone().lerp(new THREE.Color(1,1,1),w)));o.instanceColor.needsUpdate=true;}};
  NAT.shrooms().forEach((S,k)=>{const L=mu.filter(q=>q.k===k),m=L.map(q=>q.m);col(inst(S.geo,new THREE.MeshBasicMaterial({vertexColors:true}),m),L,.10);inst(S.ink,ink,m);});
  const box=new THREE.BoxGeometry(1,1,1),wood=toonMat('#8a5a32'),bx=[];for(const f of fr){const B2=(c,sx,sy,sz)=>bx.push(new THREE.Matrix4().makeBasis(f.sd.clone().multiplyScalar(sx),f.u.clone().multiplyScalar(sy),f.tg.clone().multiplyScalar(sz)).setPosition(c));for(const s of[-1,1])B2(f.p.clone().addScaledVector(f.sd,s*f.w).addScaledVector(f.u,f.h/2),.22,f.h,.22);B2(f.p.clone().addScaledVector(f.u,f.h),f.w*2.35,.26,.26);}
  inst(box,wood,bx);inst(box,ink,bx.map(q=>{const p=V(),r=new THREE.Quaternion(),s=V();q.decompose(p,r,s);return new THREE.Matrix4().compose(p,r,s.addScalar(.045));}));}
/* the caves' rock: the planet's own ground shader (so the two match where they meet), with its shape taken from the mesh */
var CAVE_ROCK=null;
function mineCaveMat(){if(CAVE_ROCK)return CAVE_ROCK;return CAVE_ROCK=new THREE.ShaderMaterial({uniforms:Object.assign({},WU,MN_U),side:THREE.FrontSide,defines:{MINE_CAVE:''},
  vertexShader:'attribute float aDk;uniform float uR;varying vec3 vP,vW,vNo;varying float vDk;void main(){vW=position;vP=normalize(position)*uR;vNo=normal;vDk=aDk;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:mnRock(planetMat.fragmentShader).replace('pow(max(d,.1),-1.25));}return c;}','pow(max(d,.1),-1.25));}/* a lamp right at the wall never burns it out */c/=1.+max(0.,max(c.r,max(c.g,c.b))-1.15)*.62;return c;}')});}
