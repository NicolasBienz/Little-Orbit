/* ---------- Mining facilities (13g): a rocky 140 m planet with real hills, and caves running under them ----------
   The first world with height in its ground. st.mine.hills: round hills with ragged, ridged outlines (the radius wobbles
   with the angle round the centre) and a gentle swell; their height (mineH) is the same sum in JS (walking, placing) and in the
   planet shader (hillH in 03: the ground is pushed up, lit by the slope, painted as rock and gravel by uMine).
   st.mine.tunnels: under the bigger hills, a rock tube from one foot of the hill to the other, swelling into a chamber with
   glowing crystals under the top. Its floor is level with the plain; the shader cuts the hillside away where the tube comes out
   (inTunnel), so the mouths are real holes. Inside: groundH gives the tunnel floor while you're down there (MW.inT), the tube's
   sides stop you (minePen), and the camera keeps inside it (05 raycasts MW.g). Walk over the hill instead and you're on top.
   The world is made once and saved (MKEY), like your own planets */
var MINING_POS=new THREE.Vector3(-260,-40,120),MKEY='neon-orbit-mining-v1',MAXHILL=10,MAXTSEG=48;
var MINE_TV=new WeakMap();var MW={on:false,inT:false,g:new THREE.Group(),st:null,tun:[]};scene.add(MW.g);
function miningState(){let st=null;try{st=fixUp(JSON.parse(localStorage.getItem(MKEY)||'null'));}catch(e){}
  if(!st||!st.mine||st.mineV!==1){st=makeMiningWorld();try{localStorage.setItem(MKEY,JSON.stringify(st));}catch(e){}}
  if(mineExtras(st))try{localStorage.setItem(MKEY,JSON.stringify(st));}catch(e){}return st;}
/* height of the hills at unit direction n, metres above the plain (the planet radius Rr) */
function mineH(n,M,Rr){M=M||(state&&state.mine);if(!M)return 0;Rr=Rr||R;let H=0;
  for(const h of M.hills){const c=h.c,dc=n.x*c[0]+n.y*c[1]+n.z*c[2];if(dc<.3)continue;
    const x=(n.x*h.e1[0]+n.y*h.e1[1]+n.z*h.e1[2])*Rr,y=(n.x*h.e2[0]+n.y*h.e2[1]+n.z*h.e2[2])*Rr,th=Math.atan2(y,x),ph=h.ph;
    const rr=h.r*(1+.22*Math.sin(3*th+ph)+.1*Math.sin(5*th+2.1*ph)+.06*Math.sin(9*th+3.7*ph)),t=Math.sqrt(x*x+y*y)/rr;if(t>=1)continue;
    let b=1-t*t;b*=b;H+=h.h*b*(1+.12*Math.sin(x*.35+ph)*Math.sin(y*.31-ph));}return H;}
function makeMiningWorld(){const size=140,R0=size/2,keepR=R;
  const s={v:2,size,theme:'earth',mineV:1,name:'Mining facilities',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],target:.05},nature:1,loose:1,plantsV:99,mine:{hills:[],tunnels:[]}};
  R=R0;try{genWater(s);const M=s.mine;
    /* hills: big ones first, kept apart and off the water */
    const want=[[26,15],[24,14],[22,13],[20,12],[17,10],[15,8],[13,7],[11,6],[10,5]];
    for(const[r0,h0]of want){for(let k=0;k<300;k++){const c=new THREE.Vector3().randomDirection();if(waterDist(c,s.water)<r0+4)continue;
        if(M.hills.some(h=>c.angleTo(new THREE.Vector3(...h.c))*R0<(h.r+r0)*.8))continue;
        const[e1,e2]=basisAt(c);M.hills.push({c:c.toArray(),e1:e1.toArray(),e2:e2.toArray(),r:r0*(.9+Math.random()*.25),h:h0*(.85+Math.random()*.3),ph:Math.random()*6.28});break;}}
    /* tunnels under the four biggest hills */
    M.hills.slice(0,4).forEach((h,hi)=>{const c=new THREE.Vector3(...h.c),e1=new THREE.Vector3(...h.e1),e2=new THREE.Vector3(...h.e2),a0=Math.random()*6.28;
      const at=(a,f)=>c.clone().addScaledVector(e1,Math.cos(a)*h.r*f/R0).addScaledVector(e2,Math.sin(a)*h.r*f/R0).normalize();
      const ctrl=[at(a0,1.15),at(a0+.35,.55),at(a0+1.6,.12),at(a0+Math.PI+.45,.55),at(a0+Math.PI+.2,1.15)];
      const curve=new THREE.CatmullRomCurve3(ctrl.map(d=>d.clone().multiplyScalar(R0)),false,'centripetal'),N=64,pts=[],rad=[];
      const mid=curve.getPoint(.5);
      for(let i=0;i<=N;i++){const p=curve.getPoint(i/N),d=p.clone().normalize(),dm=p.distanceTo(mid),r=1.9+1.7*Math.exp(-(dm*dm)/30);
        pts.push(d.clone().multiplyScalar(R0+r*.72).toArray());rad.push(r);}
      /* trim the ends to just inside the hillside: the tube starts where the hill rises over its roof */
      /* trim the ends where the hill has fallen away to nothing: past there it's open ground */
      const hH=i=>mineH(new THREE.Vector3(...pts[i]).normalize(),M,R0);let i0=0,i1=N;while(i0<N/2&&hH(i0+1)<.05)i0++;while(i1>N/2&&hH(i1-1)<.05)i1--;
      if(i1-i0<8)return;M.tunnels.push({pts:pts.slice(i0,i1+1),rad:rad.slice(i0,i1+1),hill:hi});});
    let n=0;const things=[];const put=(type,d,extra)=>{const f=new THREE.Vector3().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();
      s.items['m'+(n++)]=Object.assign({type,p:d.toArray(),f:f.toArray(),t0:Date.now()-1e7,y:mineH(d,M,R0)},extra||{});things.push([d.clone(),RAD[type]||.8]);};
    const ends=[];for(const T of M.tunnels)for(const k of[0,T.pts.length-1])ends.push(new THREE.Vector3(...T.pts[k]).normalize());
    const free=(d,r)=>waterDist(d,s.water)>r+1&&!things.some(([p,rr])=>d.distanceTo(p)*R0<r+rr+.4)&&!ends.some(e=>e.distanceTo(d)*R0<7);/* the cave mouths stay clear */
    /* the landing spot: flat, dry, clear of hills */
    let land=null;for(let k=0;k<600&&!land;k++){const d=new THREE.Vector3().randomDirection();if(waterDist(d,s.water)>8&&mineH(d,M,R0)<.02&&!M.hills.some(h=>d.angleTo(new THREE.Vector3(...h.c))*R0<h.r*1.5+6))land=d;}
    s.landing=(land||new THREE.Vector3(0,1,0)).toArray();things.push([new THREE.Vector3(...s.landing),6]);
    /* at each tunnel mouth: a timber entrance frame facing out, a lantern; crystals in the chamber */
    for(const T of M.tunnels){for(const end of[0,1]){const k=end?T.pts.length-1:0,kk=end?T.pts.length-4:3,a=new THREE.Vector3(...T.pts[k]).normalize(),b=new THREE.Vector3(...T.pts[kk]).normalize(),out=a.clone().sub(b);out.addScaledVector(a,-out.dot(a)).normalize();
        const side=new THREE.Vector3().crossVectors(a,out).normalize(),lp=a.clone().addScaledVector(out,1.2/R0).addScaledVector(side,2.4/R0).normalize();put('mlantern',lp,{placed:1});}
      const m=Math.floor(T.pts.length/2),cdir=new THREE.Vector3(...T.pts[m]).normalize(),[e1]=basisAt(cdir);
      for(const o of[-1.6,1.6]){const d=cdir.clone().addScaledVector(e1,o/R0).normalize();s.items['m'+(n++)]={type:'gcrystal',p:d.toArray(),f:e1.toArray(),y:0,placed:1};}}
    for(const[type,count]of[['boulder',70],['mrocks',26],['pine',22],['mcart',6]]){let made=0;for(let k=0;k<count*30&&made<count;k++){const d=new THREE.Vector3().randomDirection();if(!free(d,RAD[type]||.8))continue;
      if(mineTun(d,M,R0))continue;if(type==='pine'&&mineH(d,M,R0)>3)continue;put(type,d);made++;}}
  }finally{R=keepR;}return s;}
/* is direction d over a tunnel's floor? → {i, lat (sideways metres from the line), half (floor half-width), ceil (roof height)} */
function mineTun(d,M,Rr){M=M||(state&&state.mine);if(!M||!M.tunnels.length)return null;Rr=Rr||R;const u=d.clone?d.clone().normalize():d;let best=null;
  for(const T of M.tunnels){let P=MINE_TV.get(T);if(!P){P=T.pts.map(p=>new THREE.Vector3(...p).normalize());MINE_TV.set(T,P);}/* cached off the saved data, so nothing extra gets saved */if(u.dot(P[(P.length/2)|0])<Math.cos(40/Rr))continue;
    for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],ab=B.clone().sub(A),t=Math.max(0,Math.min(1,u.clone().sub(A).dot(ab)/ab.lengthSq())),q=A.clone().addScaledVector(ab,t),lat=q.distanceTo(u)*Rr;
      if(!best||lat<best.lat){const r=T.rad[i]+(T.rad[i+1]-T.rad[i])*t;best={lat,r,half:r*.69,ceil:r*1.72,end:(i===0&&t<=0)||(i===P.length-2&&t>=1)};}}}
  return best&&best.lat<best.r+1.5&&!best.end?best:null;}
/* ---- walking: the tunnel floor while you're down in it, the hill otherwise; the tube's sides stop you ---- */
{const gH0=groundH;groundH=function(d){const g=gH0(d);if(!MW.on)return g;const T=MW.inT?mineTun(d):null;if(T&&T.lat<T.half+.6)return Math.min(g,0)+0;return g+mineH(d.clone().normalize());};}
function minePen(d,y){if(!MW.on||!MW.inT)return 0;const T=mineTun(d);if(!T)return 0;return T.lat>T.half?T.lat-T.half+.01:0;}
{const fb0=fpBlocked;fpBlocked=function(d,y){const p=minePen(d,y);if(p>0)return p;return fb0(d,y);};}
function mineTick(dt){const on=!!(state&&state.mine);try{planetMat.uniforms.uMine.value=on?1:0;}catch(e){}
  if(on!==MW.on||MW.st!==state){MW.on=on;MW.st=state;mineBuild();}
  if(!on){MW.inT=false;return;}
  if(fp&&fp.y!=null){const T=mineTun(fp.p);const was=MW.inT;MW.inT=!!(T&&T.lat<T.half+.3&&fp.y<T.ceil-.6);if(MW.inT&&!was&&!MW.said){MW.said=1;toast('⛏️ A cave under the hill · glowing crystals deeper in');}}}
/* the tube meshes and the planet shader's copy of the hills and tunnels */
function mineBuild(){for(const c of MW.g.children.slice()){c.traverse(o=>{if(o.geometry)o.geometry.dispose();});}MW.g.clear();MW.tun=[];
  const U=planetMat.uniforms;if(!MW.on){if(U.uHN)U.uHN.value=0;if(U.uTN)U.uTN.value=0;return;}
  mineUpload(state,U,R);
  const rockM=mineMat(new THREE.MeshStandardMaterial({color:0x8d877c,map:ROCK.map,bumpMap:ROCK.bump,bumpScale:2.2,roughness:.95,metalness:0,flatShading:true,side:THREE.DoubleSide}),'rock');
  const floorM=mineMat(new THREE.MeshStandardMaterial({color:0x6a5a48,roughness:1,metalness:0}),'floor');
  for(const T of state.mine.tunnels){const P=T.pts.map(p=>new THREE.Vector3(...p)),N=P.length,RS=18,pos=[],idx=[],fpos=[],fidx=[];
    for(let i=0;i<N;i++){const c=P[i],up=c.clone().normalize(),tg=(i<N-1?P[i+1].clone().sub(c):c.clone().sub(P[i-1])).normalize(),sd=new THREE.Vector3().crossVectors(tg,up).normalize(),u2=new THREE.Vector3().crossVectors(sd,tg).normalize(),r=T.rad[i];
      for(let k=0;k<RS;k++){const a=k/RS*Math.PI*2,j=1+.1*Math.sin(i*1.7+k*2.3)+.06*Math.sin(i*.6+k*5.1);const v=c.clone().addScaledVector(sd,Math.cos(a)*r*j).addScaledVector(u2,Math.sin(a)*r*j);pos.push(v.x,v.y,v.z);}
      const fl=c.clone().addScaledVector(up,-r*.72+.02),hw=r*.69;for(const s of[-1,1]){const v=fl.clone().addScaledVector(sd,s*hw);fpos.push(v.x,v.y,v.z);}}
    for(let i=0;i<N-1;i++){for(let k=0;k<RS;k++){const a=i*RS+k,b=i*RS+(k+1)%RS,c=(i+1)*RS+k,d=(i+1)*RS+(k+1)%RS;idx.push(a,c,b,b,c,d);}const f0=i*2;fidx.push(f0,f0+2,f0+1,f0+1,f0+2,f0+3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const uv=[];for(let i=0;i<N;i++)for(let k=0;k<RS;k++)uv.push(i/4,k/RS*3);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const tube=new THREE.Mesh(g,rockM);MW.g.add(tube);
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fpos,3));fg.setIndex(fidx);fg.computeVertexNormals();
    const fv=fg.attributes.normal;for(let i=0;i<fv.count;i++){const p=new THREE.Vector3(fpos[i*3],fpos[i*3+1],fpos[i*3+2]).normalize();fv.setXYZ(i,p.x,p.y,p.z);}MW.g.add(new THREE.Mesh(fg,floorM));}}
/* hills and tunnel segments into a planet material's uniforms (also used for the far copy in the sky) */
function mineUpload(st,U,Rr){if(!U.uHN)return;if(U.uRh&&U.uRh!==U.uR)U.uRh.value=Rr;const M=st&&st.mine;if(!M){U.uHN.value=0;U.uTN.value=0;return;}
  const k=Rr/((st.size||140)/2);/* a far copy is smaller: everything scales */
  M.hills.slice(0,MAXHILL).forEach((h,i)=>{U.uHc.value[i].set(h.c[0],h.c[1],h.c[2],h.r*k);U.uHe1.value[i].set(h.e1[0],h.e1[1],h.e1[2],h.h*k);U.uHe2.value[i].set(h.e2[0],h.e2[1],h.e2[2],h.ph);});U.uHN.value=Math.min(MAXHILL,M.hills.length);
  let n=0;for(const T of M.tunnels){const step=Math.max(1,Math.ceil((T.pts.length-1)/12));for(let i=0;i<T.pts.length-1&&n<MAXTSEG;i+=step){const j=Math.min(T.pts.length-1,i+step),a=T.pts[i],b=T.pts[j];
      U.uTa.value[n].set(a[0]*k,a[1]*k,a[2]*k,T.rad[i]*k);U.uTb.value[n].set(b[0]*k,b[1]*k,b[2]*k,T.rad[j]*k);n++;}}U.uTN.value=n;}
/* tunnel materials: whatever part of the tube or its floor sits above the hill's surface is not drawn, so out on the slope
   only the hole shows (the planet shader cuts the hillside there), never the tube's outside */
var MINE_MATS={};
function mineMat(m,k){if(MINE_MATS[k])return MINE_MATS[k];const U=planetMat.uniforms;
  m.onBeforeCompile=sh=>{for(const n of['uHc','uHe1','uHe2','uHN','uRh','uTa','uTb','uTN','uMine'])sh.uniforms[n]=U[n];
    sh.vertexShader='varying vec3 vMineW;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvMineW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vMineW;\n'+HILL_GLSL+'\n'+sh.fragmentShader.replace('void main() {','void main() {\n float mineDeep=uRh+hillH(normalize(vMineW))-length(vMineW);if(mineDeep<-.04)discard;').replace('#include <dithering_fragment>','gl_FragColor.rgb*=mix(1.,.32,smoothstep(.5,4.,mineDeep));/* daylight fades the deeper under the hill you are */\n#include <dithering_fragment>');};
  m.customProgramCacheKey=()=>'mine-'+k;MINE_MATS[k]=m;return m;}
