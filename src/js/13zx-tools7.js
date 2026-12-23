/* ---------- the four suits of armour (13zx-tools.js is the kit; what a suit does is 12s4) ----------
   Drawn in Little's own rest pose, 1 tall, and moved by the same vertex shader as his body: every corner has aPart (1/2 shoes, 3/4 gloves, 5/6 arms, 7 head, 8 chest, 0 with aSide ±1 a leg, 0 with 0 his body itself) as in 12s4.
   A suit = one kit per part, sewn together into ONE mesh and one ink shell (armorSuit). skin(): a piece cut from his own body and pushed out, so boots, hides and hand plates fit exactly: `clip` lists functions of a point (kept where > 0,
   cut cleanly along the line), `off` how far out. surf(): a thick sheet from a function. Frames: chest(K) round his middle, arm(t) down the arm (+y back up to the shoulder), leg, shoe (+z to the toe, +x to the side), glove, head (+z his face). */
{
const P=tkP,V=(x,y,z)=>new V3(x,y,z),PI=Math.PI,X0=-.0255,HC=[-.046,.8,-.077],TC=[-.03,0,-.045],S0=[-.135,.548,-.095],W0=[-.222,.395,-.143],AD=[W0[0]-S0[0],W0[1]-S0[1],W0[2]-S0[2]],AL=Math.hypot(...AD),UP=AD.map(v=>-v/AL),
  LEG=[[-1,-.126,-.095,140.7],[1,.067,-.028,63.3]],{ss,lin}=TGL.kit,S=Math.sin,C=Math.cos;
/* his body, its corners gathered a little (cell), by part */
let BODY=null;const body=()=>{if(BODY)return BODY;let g=null;TOON.tplLittle.traverse(o=>{if(o.isMesh&&!g)g=o.geometry;});return BODY=g;};
const partOf={};const tris=(part,side,cell)=>{const k=[part,side,cell]+'';if(partOf[k])return partOf[k];const g=body(),p=g.attributes.position,A=g.attributes.aPart,D=g.attributes.aSide,ix=g.index,n=ix?ix.count:p.count,mp=new Map(),Q=[],F=[];
  const at=i=>{const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=Math.round(x/cell)+','+Math.round(y/cell)+','+Math.round(z/cell);let j=mp.get(q);if(j===undefined){mp.set(q,j=Q.length);Q.push([0,0,0,0]);}const c=Q[j];c[0]+=x;c[1]+=y;c[2]+=z;c[3]++;return j;};
  for(let i=0;i<n;i+=3){const v=[0,1,2].map(q=>ix?ix.getX(i+q):i+q);if(v.some(a=>Math.round(A.getX(a))!==part||(side!=null&&Math.sign(Math.round(D.getX(a)*4))!==side)))continue;const f=v.map(at);if(f[0]!==f[1]&&f[1]!==f[2]&&f[0]!==f[2])F.push(f);}
  const N=Q.map(()=>V(0,0,0)),PP=Q.map(c=>V(c[0]/c[3],c[1]/c[3],c[2]/c[3])),a=V(),b=V();for(const f of F){a.subVectors(PP[f[1]],PP[f[0]]);b.subVectors(PP[f[2]],PP[f[0]]);a.cross(b);for(const j of f)N[j].add(a);}for(const v of N)v.normalize();return partOf[k]={P:PP,N,F};};
const skin=(K,part,side,mat,o)=>{const B=tris(part,side,o.cell||.012),pos=[],src=[],F=[],mp=new Map(),E=new Map(),key=v=>Math.round(v.x*2e4)+','+Math.round(v.y*2e4)+','+Math.round(v.z*2e4);
  const add=q=>{const k=key(q.p);let j=mp.get(k);if(j===undefined){mp.set(k,j=pos.length);const d=typeof o.off==='function'?o.off(q.p,q.n):o.off;pos.push([q.p.x+q.n.x*d,q.p.y+q.n.y*d,q.p.z+q.n.z*d]);src.push(q);}return j;};
  for(const f of B.F){let G=f.map(j=>({p:B.P[j],n:B.N[j]}));for(const c of o.clip||[]){const R=[];for(let i=0;i<G.length;i++){const a=G[i],b=G[(i+1)%G.length],x=c(a.p),y=c(b.p);if(x>0)R.push(a);if(x>0!==y>0){const t=x/(x-y);R.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize()});}}G=R;if(G.length<3)break;}if(G.length<3)continue;
    const L=G.map(add).filter((v,i,l)=>v!==l[(i+1)%l.length]);if(L.length<3)continue;F.push(L);for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],r=b+'_'+a;if(E.has(r))E.delete(r);else E.set(a+'_'+b,[a,b]);}}
  const outer=F.length,inn=new Map(),low=i=>{let j=inn.get(i);if(j===undefined){inn.set(i,j=pos.length);const q=src[i],d=o.in??-.003;pos.push([q.p.x+q.n.x*d,q.p.y+q.n.y*d,q.p.z+q.n.z*d]);}return j;};for(const[a,b]of E.values())F.push([b,a,low(a),low(b)]);
  K.raw(pos,F,mat,{cr:o.cr??40,uv:o.uv||(p=>[p[1],Math.atan2(p[0]-X0,p[2]-TC[2])*.12]),vc:o.vc,vw:o.vw,ink:o.ink});/* the edge as a line, for piping */return[...E.values()].map(([a,b])=>[src[a],src[b]]);};
/* a thick sheet: f(u,v) → a point, th thick towards c (a point, or a function of the point) */
const surf=(K,f,nu,nv,th,mat,o={})=>{const Q=[],F=[],m=nv+1,g=(nu+1)*m,st=[],c=o.c||(p=>[0,p[1],0]);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){Q.push(f(o.us?o.us(i/nu):i/nu,j/nv));st.push([i/nu,j/nv]);}for(let k=0;k<g;k++){const p=Q[k],q=c(p),d=V(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),t=typeof th==='function'?th(...st[k]):th;Q.push([p[0]+d.x*t,p[1]+d.y*t,p[2]+d.z*t]);}
  let s=0;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=Q[i*m+j],b=Q[(i+1)*m+j],e=Q[i*m+j+1],w=Q[g+i*m+j],n=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V(e[0]-a[0],e[1]-a[1],e[2]-a[2]));s+=n.x*(a[0]-w[0])+n.y*(a[1]-w[1])+n.z*(a[2]-w[2]);}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*m+j;F.push([a,a+m,a+m+1,a+1],[g+a,g+a+1,g+a+m+1,g+a+m]);}const E=[];if(!o.closed){for(let j=0;j<nv;j++)E.push([nu*m+j,nu*m+j+1],[j+1,j]);}for(let i=0;i<nu;i++)E.push([(i+1)*m+nv,i*m+nv],[i*m,(i+1)*m]);for(const[a,b]of E)F.push([a,g+a,g+b,b]);if(s<0)for(const q of F)q.reverse();
  K.raw(Q,F,mat,{cr:32,uv:p=>[p[1],Math.atan2(p[0],p[2])*.13],...o,vc:o.fc?(p,i)=>o.fc(...st[i%g]):o.vc,vw:o.fw?(p,i)=>o.fw(...st[i%g]):o.vw});};
/* the suits' own drawing board */
const board=()=>{const KS=new Map(),B={},kit=(p,s=0)=>{const k=p+'|'+s;if(!KS.has(k))KS.set(k,tkKit(p*7+s+11));return KS.get(k);};B.kit=kit;
  B.chest=f=>{const K=kit(8);K.at(...TC,()=>f(K));};
  /* a spot on his chest: height, how far out, angle (0 front, + to his left) */B.cp=(y,g,a)=>{const w=y<.42?1:1-.16*Math.min(1,(y-.42)/.16);return[S(a)*(.114*w+g),y,C(a)*(.101*w+g)];};
  B.on=(K,y,g,a,f,rz=0,s=1)=>{const p=B.cp(y,g,a);K.at(...p,()=>K.at(0,0,0,f,0,0,rz,s),0,a,0);};
  B.band=(K,keys,mat,o={})=>{const a0=o.a0??-PI,a1=o.a1??PI,n=keys.length-1;surf(K,(u,v)=>{const a=a0+(a1-a0)*u,k=v*n,i=Math.min(n-1,k|0),t=k-i,y=keys[i][0]+(keys[i+1][0]-keys[i][0])*t,g=keys[i][1]+(keys[i+1][1]-keys[i][1])*t+(o.gf?o.gf(a,v,y):0);return B.cp(y+(o.yf?o.yf(a,v):0),g,a);},o.n||44,o.m||n*(o.k||2),o.th||.010,mat,{closed:a1-a0>6.28,...o});};
  B.hoop=(K,y,g,r,mat,o={})=>{const p=[],n=o.n||40;for(let i=0;i<n;i++)p.push(B.cp(y+(o.yf?o.yf(i/n*2*PI):0),g,i/n*2*PI));K.tube(p,r,o.seg||8,mat,{loop:1,n,ref:[0,1,0],...o});};
  B.arm1=f=>{const K=kit(5);f(K,1);};B.arms=f=>{f(kit(5),1);const K=kit(6);K.at(2*X0,0,0,()=>f(K,-1),0,0,0,[-1,1,1]);};
  /* t: 0 shoulder … 1 wrist */B.am=(K,t,f,spin=0)=>K.along([S0[0]+AD[0]*t,S0[1]+AD[1]*t,S0[2]+AD[2]*t],UP,f,spin);
  B.legs=f=>{for(const[s,x,z,d]of LEG){const K=kit(0,s);K.at(x,0,z,()=>f(K,s),0,PI/2-d*PI/180,0);}};
  B.shoes=f=>{for(const[s,x,z,d]of LEG){const K=kit(s<0?1:2,s),h=PI/2-d*PI/180;K.at(x,0,z,()=>f(K,s),0,h,0);}};
  /* a piece of the shoe itself: clip and off get (forward, side, height) */B.shoeSkin=(mat,o)=>{for(const[s,x,z,d]of LEG){const K=kit(s<0?1:2,s),h=PI/2-d*PI/180,sh=S(h),ch=C(h),L=p=>[(p.x-x)*sh+(p.z-z)*ch,((p.x-x)*ch-(p.z-z)*sh)*s,p.y];
      const oo={...o};if(o.clip)oo.clip=o.clip.map(c=>p=>c(...L(p)));if(typeof o.off==='function')oo.off=(p,n)=>o.off(...L(p),n);const wrap=c=>c&&((p,i)=>c(...L({x:p[0],y:p[1],z:p[2]})));oo.vc=wrap(o.vc);oo.vw=wrap(o.vw);oo.uv=o.uv?p=>o.uv(...L({x:p[0],y:p[1],z:p[2]})):p=>[p[1]*1.4+p[0]*.3,p[2]-p[0]];const e=skin(K,s<0?1:2,null,mat,oo);if(o.pipe)pipe(K,e,...o.pipe);}};
  B.gloves=f=>{f(kit(3),1);const K=kit(4);K.at(2*X0,0,0,()=>f(K,-1),0,0,0,[-1,1,1]);};B.gl=(K,f)=>K.along(W0,UP,f);
  B.gloveSkin=(mat,o)=>{for(const[p,m]of[[3,1],[4,-1]]){const K=kit(p),L=q=>{const x=(m<0?2*X0-q.x:q.x)-W0[0],y=q.y-W0[1],z=q.z-W0[2],d=-(x*UP[0]+y*UP[1]+z*UP[2]);return[d,x+UP[0]*d,z+UP[2]*d];};/* down the hand, across from his side, forward */const oo={...o,clip:o.clip.map(c=>q=>c(...L(q)))};if(typeof o.off==='function')oo.off=q=>o.off(...L(q));skin(K,p,null,mat,oo);}};
  B.head=f=>{const K=kit(7);K.at(...HC,()=>f(K));};B.hp=(r,p,t)=>[S(t)*S(p)*r,C(t)*r,S(t)*C(p)*r];
  /* a shell of the helmet from p0 to p1 round, t0 to t1 down (t may be a function of p) */B.shell=(K,r,p0,p1,t0,t1,th,mat,o={})=>surf(K,(u,v)=>{const p=p0+(p1-p0)*u,a=typeof t0==='function'?t0(p):t0,b=typeof t1==='function'?t1(p):t1,t=a+(b-a)*v;return B.hp(typeof r==='function'?r(p,t):r,p,t);},o.nu||30,o.nv||8,th,mat,{c:()=>[0,0,0],uv:p=>[p[1],Math.atan2(p[0],p[2])*.2],...o});
  B.done=()=>{const N={},n0={},I=[],J=[];let vb=0,kb=0;const push=(D,k,a)=>{(D[k]=D[k]||[]).push(a);};for(const[k,K]of KS){const[p,s]=k.split('|').map(Number),{g,k:q}=K.done();for(const[G,D,ix,b]of[[g,N,I,vb],[q,n0,J,kb]]){for(const a in G.attributes)push(D,a,G.attributes[a]);const n=G.attributes.position.count;push(D,'aPart',new THREE.BufferAttribute(new Float32Array(n).fill(p),1));push(D,'aSide',new THREE.BufferAttribute(new Float32Array(n).fill(s),1));for(const v of G.index.array)ix.push(v+b);}vb+=g.attributes.position.count;kb+=q.attributes.position.count;}
    const mk=(D,ix)=>{const g=new THREE.BufferGeometry();for(const a in D){const L=D[a],T=L[0].array.constructor,n=L.reduce((s,x)=>s+x.array.length,0),A=new T(n);let o=0;for(const x of L){A.set(x.array,o);o+=x.array.length;}g.setAttribute(a,new THREE.BufferAttribute(A,L[0].itemSize,L[0].normalized));}g.setIndex(new THREE.Uint32BufferAttribute(ix,1));g.computeBoundingSphere();return g;};return{g:mk(N,I),k:mk(n0,J)};};
  return B;};
/* a cord or a bead of metal laid along a cut edge */
const pipe=(K,E,r,mat,out=0)=>{const key=v=>Math.round(v.x*2e4)+','+Math.round(v.y*2e4)+','+Math.round(v.z*2e4),nx=new Map(E.map(([a,b])=>[key(a.p),[a,b]]));while(nx.size){const[k0]=nx.keys();let k=k0;const L=[];while(nx.has(k)){const[a,b]=nx.get(k);nx.delete(k);L.push(a);k=key(b.p);}if(L.length<8)continue;const st=Math.max(1,Math.round(L.length/34)),p=L.filter((_,i)=>i%st===0).map(q=>[q.p.x+q.n.x*out,q.p.y+q.n.y*out,q.p.z+q.n.z*out]);
  /* the kit may be standing somewhere (it isn't when skin runs) */K.tube(p,r,6,mat,{loop:k===k0,n:p.length,cap:1});}};
const SUITS={};TGL.suits=SUITS;TGL.sk={board,skin,surf,pipe,HC,TC,S0,W0,AL,X0,ss,lin};
const made={};
window.armorSuit=id=>made[id]||(SUITS[id]&&TOON.tplLittle?(made[id]=(()=>{const B=board();SUITS[id](B);return B.done();})()):null);
const suitMat=U=>{const m=tkMat(0).clone();m.envMapIntensity=.45;m.userData.envSet=1;m.onBeforeCompile=sh=>{tkMat(0).onBeforeCompile(sh);Object.assign(sh.uniforms,U);sh.vertexShader=LITTLE_UNI+sh.vertexShader.replace('void main() {',LITTLE_LEG+'void main() {').replace('vTw=aTw;','vTw=aTw;\n'+LITTLE_GLSL);};const k=tkMat(0).customProgramCacheKey();m.customProgramCacheKey=()=>'suit'+k;return m;};
{const a0=armorTick;armorTick=function(T,st){const mine=T===TOON.av||T===TOON.inv,id=st.armor!==undefined?st.armor:mine?profile.armor||null:null,k=ARMORS[id]?id:null;if(T.armK===k)return;const G=k&&armorSuit(k);if(k&&!G)return a0(T,st);
  T.armK=k;for(const o of T.armO||[])o.removeFromParent();T.armO=[];if(T.head)T.head.visible=!k;if(!k)return;const b=T.mov.children.find(c=>c.isMesh);
  for(const[g,m,ink]of[[G.k,armorMat(T.U,'m',1),1],[G.g,suitMat(T.U),0]]){const o=new THREE.Mesh(g,m);o.scale.setScalar(LITTLE.S);o.frustumCulled=false;o.position.y=-.5*LITTLE.S;if(ink)o.userData.ink=1;else{o.castShadow=true;o.customDepthMaterial=littleDepth(T.U);}if(b)o.layers.mask=b.layers.mask;T.mov.add(o);T.armO.push(o);}};}
/* standing by itself: the inventory and the Diary */
window.armorModel=id=>{const G=armorSuit(id);if(!G)return null;const g=new THREE.Group(),m=new THREE.Mesh(G.g,tkMat(0)),k=new THREE.Mesh(G.k,tkInk());m.castShadow=true;k.userData.ink=1;m.frustumCulled=k.frustumCulled=false;g.add(m,k);return g;};
}
