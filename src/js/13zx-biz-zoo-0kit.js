/* ---------- the zoo at home, more of it (13zx-biz-zoo-*) ----------
   What the skill Zoo (k5) or the zoo's licence opens besides 13n8's enclosures: eight new enclosures (-2pens, their animals in -1animals), things for visitors and keepers (-3things), what people do with them, the feeding show, names and young (-4life).
   0kit: `ZOX`, what they share.
     ZOX.late   these files sort before the animal kit (13zx-creatures*) and the herds (13zy): what needs those is put here and run by ZOX.ready() when the first animal is wanted.
     ZOX.item   puts a thing in the shop: skill or licence, only coins, the room Zoo of the Management tab, the skill's list.
     ZOX.A      the animals: {f(C) draws it (13zx-creatures.js), pose(S,B,dt), o its numbers, tints, ...}; ZOX.herd = CRK.herd with an ink line round the near ones.
     ZOX.Pen    one enclosure at work: who is in it, where each walks (a small map of the free ground, `ob` = what stands in the way), eats, sleeps, what it does for a visitor (`play`), its young.
   An enclosure's group has userData.zoo = its Pen: ZHERD.meal and ZHERD.baby (13zy-zoo-herds) ask that one first.
   ZOX.pens = every Pen there is; 2live registers their animals as solid bodies (LIV, 11c) and moves the climbers and swimmers. */
var ZOX={late:[],A:{},P:{},T:{},on:0,pens:new Set()};
{
const V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
ZOX.ready=()=>{if(ZOX.on)return;ZOX.on=1;for(const f of ZOX.late)f();};
/* ---- in the shop ---- */
{const i0=iconFor;iconFor=it=>{if(it&&it.pic)return;return i0(it);};}
ZOX.item=(id,name,price,o={})=>{const it={id,name,cat:'home',th:'earth',price,skill:'k5',lic2:'zoo',make(){return new THREE.Group();},...o.it};ITEMS.push(it);/* its button is a ready picture (images/ic_<id>.webp, tools/biz/zoo_icons.js) */it.pic=1;Object.defineProperty(it,'icon',{configurable:true,enumerable:true,get(){return imgUri('ic_'+id);},set(){}});ITEM_BY[id]=it;RAD[id]=o.rad||1.2;BPCOST[id]=o.bp||{wood:14,iron:6};if(o.lamp)LIT_LAMP[id]=o.lamp;TRADE.add(id);const r=BROOMS.manage.find(q=>q[0]==='mgzo');if(r&&!r[2].includes(id))r[2].push(id);const k=SKILL_BY.k5;if(k&&!k.items.includes(id))k.items.push(id);return it;};
/* ---- the animals' ink ---- */
const IV=`attribute vec4 skinIndex,skinWeight;attribute float aRow;uniform highp sampler2D uBt;uniform float uW;
mat4 crB(float i){int x=int(i+.5)*3,y=int(aRow+.5);return transpose(mat4(texelFetch(uBt,ivec2(x,y),0),texelFetch(uBt,ivec2(x+1,y),0),texelFetch(uBt,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)));}
void main(){mat4 M=crB(skinIndex.x)*skinWeight.x;if(skinWeight.y>0.)M+=crB(skinIndex.y)*skinWeight.y;if(skinWeight.z>0.)M+=crB(skinIndex.z)*skinWeight.z;if(skinWeight.w>0.)M+=crB(skinIndex.w)*skinWeight.w;
gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4((M*vec4(position,1.)).xyz+mat3(M)*normal*uW,1.);}`;
ZOX.herd=(K,n,up,w=.007,R=5)=>{const H=CRK.herd(K,n,up),A=H.im[0];K.ink=K.ink||CRK.ink(K.full);const g=new THREE.BufferGeometry();g.setIndex(K.ink.index);for(const a in K.ink.attributes)g.setAttribute(a,K.ink.attributes[a]);g.setAttribute('aRow',A.row);
 const m=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,polygonOffset:true,polygonOffsetFactor:1.2,polygonOffsetUnits:2,uniforms:{uW:{value:w},uBt:{value:H.tex}},vertexShader:IV,fragmentShader:'void main(){gl_FragColor=vec4(.055,.04,.05,1.);}'}),n);
 m.instanceMatrix=A.m.instanceMatrix;m.raycast=()=>{};m.castShadow=m.receiveShadow=false;m.userData.ink=1;m.userData.noShadow=1;m.count=0;m.visible=false;up.add(m);H.ink=m;
 /* out of sight = not drawn: they never leave their pen */const s=new THREE.Sphere(new V3(0,1.2,0),R);for(const q of[...H.im.map(q=>q.m),m]){q.boundingSphere=s;q.frustumCulled=true;}
 const f=H.flush;H.flush=(e,a,b)=>{f(e,a,b);m.count=A.m.count;m.visible=A.m.visible;};H.off=()=>{for(const q of[...H.im.map(q=>q.m),m]){q.removeFromParent();q.dispose();}for(const q of H.im)q.m.material.dispose();m.material.dispose();H.tex.dispose();};return H;};
ZOX.kind=k=>{ZOX.ready();return CRK.kind('zx_'+k,ZOX.A[k].f,{coarse:ZOX.A[k].coarse||1.8,seed:ZOX.A[k].seed||7});};
/* the same a little at a time (a style's warm(), 12w8b2): the skins' nets are most of the work, so they are made first, in slices, and the drawing then finds them ready */
function*net(f,h){let lo=[9,9,9],hi=[-9,-9,-9];const over=()=>typeof SL!=='undefined'&&performance.now()>SL.end;for(const p of f.P){if(p.cut)continue;const R=p.a?Math.max(p.r,p.q??p.r):Math.max(...p.r);for(const c of p.a?[p.a,p.b]:[p.c])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],c[i]-R);hi[i]=Math.max(hi[i],c[i]+R);}}
  const B=4,N=[0,0,0];for(let i=0;i<3;i++){lo[i]-=h*2.5;N[i]=Math.ceil((hi[i]+h*2.5-lo[i])/h/B)*B+1;}const[nx,ny,nz]=N,F=new Float32Array(nx*ny*nz).fill(NaN),at=(i,j,k)=>i+nx*(j+ny*k),val=(i,j,k)=>{const q=at(i,j,k);let v=F[q];if(v!==v)v=F[q]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);return v;};
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],X=[],cells=[],lim=(B*.866+1)*h*1.35;
  for(let c=0;c<nz-1;c+=B)for(let b=0;b<ny-1;b+=B){if(over())yield;for(let a=0;a<nx-1;a+=B){if(Math.abs(val(a+B/2,b+B/2,c+B/2))>lim)continue;
    for(let k=c;k<c+B;k++)for(let j=b;j<b+B;j++)for(let i=a;i<a+B;i++){let sx=0,sy=0,sz=0,n=0,m=0;const v=[val(i,j,k),val(i+1,j,k),val(i,j+1,k),val(i+1,j+1,k),val(i,j,k+1),val(i+1,j,k+1),val(i,j+1,k+1),val(i+1,j+1,k+1)];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)continue;
      for(let q=0;q<8;q++)for(const s of[1,2,4])if(!(q&s)){const r=q|s;if((v[q]<0)!==(v[r]<0)){const t=v[q]/(v[q]-v[r]);sx+=(q&1)+(s===1?t:0);sy+=(q>>1&1)+(s===2?t:0);sz+=(q>>2&1)+(s===4?t:0);n++;}}
      id[at(i,j,k)]=P.length;P.push([lo[0]+(i+sx/n)*h,lo[1]+(j+sy/n)*h,lo[2]+(k+sz/n)*h]);cells.push([i,j,k,m]);}}}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?X.push(a,b,c,a,c,d):X.push(a,c,b,a,d,c);};
  for(const[i,j,k,m]of cells){const s=m&1;if(j&&k&&s!==(m>>1&1))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(i&&k&&s!==(m>>2&1))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(i&&j&&s!==(m>>4&1))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s);}
  const NN=[],ad=CRK.add;for(let i=0;i<P.length;i++){if(!(i&15)&&over())yield;let p=P[i];for(let q=0;q<2;q++){const g=CRK.grad(f,p,h*.25);p=ad(p,g,-f(p[0],p[1],p[2])*.8);}P[i]=p;NN.push(CRK.grad(f,p,h*.35));}
  return{P,N:NN,X};}
ZOX.grow=function*(k){ZOX.ready();const id='zx_'+k,A=ZOX.A[k],o={coarse:A.coarse||1.8,seed:A.seed||7};if(CRK.k[id])return;const made=[],n0=CRK.net,run=(C,f)=>{CRK.net=f;try{A.f(C);}finally{CRK.net=n0;}return C;};
 for(const lo of[0,1]){const want=[],got=[];run(CRK.make({...o,lo}),(f,h)=>{want.push([f,h]);return{P:[],N:[],X:[]};});yield;for(const[f,h]of want)got.push(yield*net(f,h));yield;let i=0;made.push(run(CRK.make({...o,lo}),(f,h)=>got[i++]||n0(f,h)));yield;}
 if(CRK.k[id])return;const K=CRK.kind(id,C=>{const S=made[C.lo?1:0];for(const q of['B','ix','P','N','C','D','S','I','W','X','K','SH','legs','f'])C[q]=S[q];},o);yield;K.ink=K.ink||CRK.ink(K.full);};
/* a bone turned a little further than its pose has it; a point of the animal's shape as it is now (p: at rest, hanging on bone n), in its own space */
ZOX.more=(B,n,x,y=0,z=0)=>{const i=B.ix[n];if(i==null)return;B.R[i*3]+=x;B.R[i*3+1]+=y;B.R[i*3+2]+=z;};
ZOX.at=(B,n,p,v)=>{const M=B.M,m=B.ix[n]*12;return v.set(M[m]*p[0]+M[m+1]*p[1]+M[m+2]*p[2]+M[m+3],M[m+4]*p[0]+M[m+5]*p[1]+M[m+6]*p[2]+M[m+7],M[m+8]*p[0]+M[m+9]*p[1]+M[m+10]*p[2]+M[m+11]);};
/* ---- drops (water, crumbs, petals) thrown about in a pen: one draw for all of them ---- */
const DG=new THREE.IcosahedronGeometry(1,1),DM={},_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new V3(),_v=new V3(),_e=new THREE.Euler();
ZOX.drops=(g,c,n=40)=>{const mt=DM[c]||(DM[c]=Object.assign(new THREE.MeshStandardMaterial({color:c,roughness:.2,emissive:c,emissiveIntensity:.16}),{name:'zox'+c}));const m=new THREE.InstancedMesh(DG,mt,n),P=[];m.frustumCulled=false;m.raycast=()=>{};m.count=0;m.visible=false;m.userData.noInk=1;m.userData.soft=1;g.add(m);
 return{m,add(x,y,z,vx,vy,vz,r=.03,T=.9,gr=6.5){if(P.length<n)P.push({x,y,z,vx,vy,vz,r,T,t:0,g:gr});},step(dt){let i=0;for(let k=P.length;k--;){const p=P[k];p.t+=dt;if(p.t>p.T||p.y<.02&&p.vy<0){P.splice(k,1);continue;}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}for(const p of P){const s=p.r*Math.min(1,(p.T-p.t)*5);m.setMatrixAt(i++,_m.compose(_v.set(p.x,p.y,p.z),_q.identity(),_s.set(s,s*1.25,s)));}m.count=i;m.visible=i>0;if(i)m.instanceMatrix.needsUpdate=true;}};};
/* ---- the free ground of a pen ---- ob: [x,z,r] round, [x0,z0,x1,z1] square; r: how much room the animal needs */
const CELL=.36;
ZOX.free=(ob,h,r)=>(x,z)=>{if(Math.abs(x)>h-r||Math.abs(z)>h-r)return false;for(const o of ob)if(o.length===3?(x-o[0])**2+(z-o[1])**2<(o[2]+r)**2:x>o[0]-r&&x<o[2]+r&&z>o[1]-r&&z<o[3]+r)return false;return true;};
class Map2{constructor(ob,h,r){this.f=ZOX.free(ob,h,r);this.h=h;const n=this.n=Math.max(3,Math.ceil(2*h/CELL));this.ok=new Uint8Array(n*n);this.L=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[x,z]=this.c(i,j);if(this.f(x,z)){this.ok[j*n+i]=1;this.L.push(j*n+i);}}
  /* only the biggest piece counts: nobody is sent where he can't walk */const seen=new Uint8Array(n*n);let best=[];for(const s of this.L){if(seen[s])continue;const q=[s],P=[];seen[s]=1;while(q.length){const c=q.pop();P.push(c);const i=c%n,j=(c-i)/n;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b,k=v*n+u;if(u<0||v<0||u>=n||v>=n||seen[k]||!this.ok[k])continue;seen[k]=1;q.push(k);}}if(P.length>best.length)best=P;}this.ok.fill(0);for(const c of best)this.ok[c]=1;this.L=best;}
 c(i,j){const n=this.n,s=2*this.h/n;return[-this.h+(i+.5)*s,-this.h+(j+.5)*s];}
 at(x,z){const n=this.n,s=2*this.h/n,i=Math.floor((x+this.h)/s),j=Math.floor((z+this.h)/s);return[cl(i,0,n-1),cl(j,0,n-1)];}
 any(){const k=this.L[Math.random()*this.L.length|0];return k==null?[0,0]:this.c(k%this.n,Math.floor(k/this.n));}
 /* the free spot nearest to (x,z) */near(x,z){let b=null,bd=1e9;for(const k of this.L){const[u,v]=this.c(k%this.n,Math.floor(k/this.n)),d=(u-x)**2+(v-z)**2;if(d<bd){bd=d;b=[u,v];}}return b||[0,0];}
 clear(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.14);for(let i=1;i<n;i++)if(!this.f(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;}
 /* a way from a to b: corners only */way(a,b){if(this.clear(a,b))return[b];const n=this.n,A=this.near(...a),S=this.at(...A),G=this.at(...b),s=S[1]*n+S[0],t=G[1]*n+G[0];if(!this.ok[t])return null;const D=new Int16Array(n*n).fill(-1),q=[t];D[t]=0;for(let h=0;h<q.length&&D[s]<0;h++){const c=q[h],i=c%n,j=(c-i)/n;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+u,y=j+v,k=y*n+x;if(x<0||y<0||x>=n||y>=n||D[k]>=0||!this.ok[k]||u&&v&&(!this.ok[j*n+x]||!this.ok[y*n+i]))continue;D[k]=D[c]+1;q.push(k);}}if(D[s]<0)return null;
  const P=[];let c=s;for(let g=0;g<400&&c!==t;g++){const i=c%n,j=(c-i)/n;let e=c;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+u,y=j+v,k=y*n+x;if(x<0||y<0||x>=n||y>=n||D[k]<0||u&&v&&(!this.ok[j*n+x]||!this.ok[y*n+i]))continue;if(D[k]<D[e])e=k;}if(e===c)break;c=e;P.push(this.c(c%n,Math.floor(c/n)));}P.push(b);
  /* pulled tight */const R=[];let p=a,i=0;while(i<P.length){let j=P.length-1;while(j>i&&!this.clear(p,P[j]))j--;R.push(p=P[j]);i=j+1;}return R;}}
const MAPS=new Map();ZOX.map=(key,ob,h,r)=>{const k=key+'|'+r.toFixed(2);let m=MAPS.get(k);if(!m)MAPS.set(k,m=new Map2(ob,h,r));return m;};
/* ---- one enclosure at work ----
   D: the enclosure (13zx-biz-zoo-2pens): {S its side, who(L) → [{k, n, sc, tn, b breed}], ...}. q: the style drawn: {ob, bed [x,z,a], ...}. L: the look chosen.
   An animal: {k, i, x, z, y, a which way it looks, v its speed now, hp head down 0..1, hy head to the side, sc, S (the pose's own state), go its way, do {n what it does, t, T}} */
ZOX.Pen=class{constructor(g,D,q,L){this.g=g;this.D=D;this.q=q;this.L=L;this.A=[];this.H=[];this.m=null;this.show=null;this.bb=0;this.t0=null;this.fr=0;this.eye=new V3();this.see=null;this.seeT=0;this.made=0;this.dr=null;this.rw=new Map();g.userData.zoo=this;ZOX.pens.add(this);}
 /* made the first time somebody is near enough to see them: shaping a kind takes about a tenth of a second */
 make(){ZOX.ready();this.made=1;for(const h of this.H)h.off();this.H=[];const old=this.A;this.A=[];let i=0;const W=this.D.who(this.L,this.q);if(this.bb)W.push({...this.D.young(this.L,this.q),bb:1});
  for(const w of W)for(let j=0;j<(w.n||1);j++){const o=ZOX.A[w.k],A=old[i]&&old[i].k===w.k&&!old[i].bb===!w.bb?old[i]:{k:w.k,bb:w.bb,v:0,hp:0,hy:0,y:0,t:rnd(0,3),S:{i,in:{v:0,hp:0,hy:0,wing:0}}};A.i=i;A.o=o;A.sc=(w.sc||1)*(1+((i*7)%3-1)*(w.dv??.03));A.b=w.b||null;A.tn=w.tn?w.tn[j%w.tn.length]:o.tints?o.tints[i%o.tints.length]:[1,1,1];A.r=(o.r||.4)*A.sc;A.map=ZOX.map(this.D.id+this.q.id,this.q.ob||[],this.D.S/2-.22,A.r);if(A.x==null){const s=this.q.at&&this.q.at[i]||A.map.any();const p=A.map.near(s[0],s[1]);A.x=p[0];A.z=p[1];A.a=s[2]??rnd(0,TAU);}this.A.push(A);i++;}
  const G={};for(const A of this.A)(G[A.k]=G[A.k]||[]).push(A);for(const k in G){const K=ZOX.kind(k),H=ZOX.herd(K,G[k].length,this.g,(ZOX.A[k].ink||.007),this.D.S*.8);G[k].forEach((A,j)=>{A.H=H;A.j=j;A.B=H.B[j];H.tint(j,1.7+j*2.3+k.length,A.tn);if(A.o.born)A.o.born(A,A.B,A.b);});this.H.push(H);}}
 /* where a meal lands, in the world */foodAt(v){const f=this.q.food||[0,.02,this.D.S*.2];return this.g.localToWorld(v.set(f[0],f[1]+(this.D.y||.125),f[2]));}
 /* where dirt no. i lies, in the world: on the free ground, for the sea lions beside their places on the deck */dirt(i,v){const t=this.q.tank,y0=this.D.y||.125;if(t){const d=t.deck[(i*3+1)%t.deck.length];v.set(d[0]+.36*(i%2*2-1),t.dy+y0+.01,d[1]+.12);}else{const M=this.A[0]&&this.A[0].map||ZOX.map(this.D.id+this.q.id,this.q.ob||[],this.D.S/2-.22,.3),n=M.L.length,k=M.L[Math.floor(((i*.381+.13)%1)*n)]||0,p=M.c(k%M.n,Math.floor(k/M.n));v.set(p[0],y0+.012,p[1]);}return this.g.localToWorld(v);}
 /* a meal: at p (this pen's own space) for T seconds */
 meal(p,T=16){this.m={x:p.x,z:p.z,y:p.y,t:0,T};for(const A of this.A){A.eat=0;A.sip=0;if(A.do)A.do=null;}}
 baby(on){if(!!on===!!this.bb)return;this.bb=on?1:0;if(this.made)this.make();}
 get eats(){return!!this.m;}
 /* something for a visitor at p (own space): the nearest one that is free comes and does what its kind is known for. → {on: has it started, t, T, end, A} or null */
 play(p,n){const D=this.D;if(!this.made||this.show||this.m||!D.act||this.dark)return null;const L=this.A.filter(A=>!A.bb&&!(A.o.act===0));if(!L.length)return null;let A=L[0],b=1e9;for(const q of L){const d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<b){b=d;A=q;}}
  const s=this.show={A,p:{x:p.x,y:p.y,z:p.z},on:0,t:0,T:D.act.T||5,n:n||D.act.n,end:0,w:0};A.sip=0;if(A.o.brain||A.up)return s;const m=D.act.in??.5,h=this.D.S/2-m-A.r*.2,e=A.map.near(cl(p.x,-h,h),cl(p.z,-h,h));this.go(A,e[0],e[1],1.5);return s;}
 /* ---- up and down a log, a ledge, some steps (q.ramp) ---- */
 ramp(A,bed){if(A.bb&&!bed)return false;const L=(this.q.ramp||[]).filter(r=>!this.rw.has(r)&&(!r.k||r.k===A.k)&&(!bed||r.bed));if(!L.length)return false;const r=L[Math.random()*L.length|0],f=A.map.near(r.p[0][0],r.p[0][2]);if(Math.hypot(f[0]-A.x,f[1]-A.z)>.05&&!this.go(A,f[0],f[1]))return false;this.rw.set(r,A);A.up={r,s:0,on:0,d:1,t:0,w:0};return true;}
 climb(A,dt,down){const U=A.up,r=U.r,o=A.o;
  if(!U.on){if(down){this.rw.delete(r);A.up=null;A.go=null;return false;}if(A.go&&A.go.length){this.step(A,dt,(o.sp||.6)*(A.gk||1));return true;}A.v*=.8;U.w+=dt;const p=r.p[0];if(!this.turn(A,Math.atan2(p[0]-A.x+(r.p[1][0]-p[0])*.5,p[2]-A.z+(r.p[1][2]-p[2])*.5),dt,1.4)&&U.w<3)return true;
   U.on=1;U.p=[[A.x,A.y,A.z],...r.p];U.l=[0];for(let i=1;i<U.p.length;i++)U.l.push(U.l[i-1]+Math.hypot(U.p[i][0]-U.p[i-1][0],U.p[i][1]-U.p[i-1][1],U.p[i][2]-U.p[i-1][2]));U.L=U.l[U.l.length-1];}
  if(down&&U.d>=0)U.d=-1;
  if(U.d){A.v+=((o.sp||.6)*(r.v||.8)*(down?1.5:1)*Math.min(1,A.sc+.2)-A.v)*Math.min(1,dt*4);U.s=cl(U.s+U.d*A.v*dt,0,U.L);let i=1;while(i<U.l.length-1&&U.l[i]<U.s)i++;const a=U.p[i-1],b=U.p[i],k=(U.s-U.l[i-1])/Math.max(.001,U.l[i]-U.l[i-1]),dx=b[0]-a[0],dz=b[2]-a[2],h=Math.hypot(dx,dz);A.x=a[0]+dx*k;A.y=a[1]+(b[1]-a[1])*k;A.z=a[2]+dz*k;if(h>.02){const e=ang(Math.atan2(dx*U.d,dz*U.d)-A.a);A.a=ang(A.a+e*Math.min(1,dt*6));}const px=-Math.atan2(b[1]-a[1],Math.max(h,.02))*U.d*.8;A.px=(A.px||0)+(px-(A.px||0))*Math.min(1,dt*6);
   if(U.d>0&&U.s>=U.L){U.d=0;U.t=rnd(9,26);}else if(U.d<0&&U.s<=0){this.rw.delete(r);A.up=null;A.px=0;A.go=null;A.t=rnd(1,4);}}
  else{A.v*=Math.exp(-dt*8);A.px=(A.px||0)*Math.exp(-dt*6);if(r.a!=null)this.turn(A,r.a,dt,.7);if(!this.dark&&(U.t-=dt)<0&&!A.do&&!(A.S.ac&&A.S.e>.05&&A.S.ac!=='look')){U.d=-1;U.t=0;}}
  return true;}
 /* deep in the shallows: its feet go under */wade(A,dt){let y=0;for(const w of this.q.low||[]){const e=1-Math.hypot((A.x-w[0])/w[2],(A.z-w[1])/w[3]);if(e>0){const k=Math.min(1,e/.24);y=Math.min(y,-Math.min(w[4],A.r*.6)*k*k*(3-2*k));}}A.y+=(y-A.y)*Math.min(1,dt*6);A.wet=y<-.03;}
 /* to the water's edge and drink */drink(A){const w=this.q.pond,o=A.o;if(!w||!o.mouth||o.sip===0)return false;const m=o.mouth*A.sc*(o.sipk||1);for(let i=0;i<8;i++){const a=rnd(0,TAU),tx=w[0]+cos(a)*w[2]*.80,tz=w[1]+sin(a)*w[3]*.80,x=tx+cos(a)*m,z=tz+sin(a)*m;if(!A.map.f(x,z))continue;if(!this.go(A,x,z))continue;A.sip=rnd(4,8);A.st=[tx,tz];return true;}return false;}
 go(A,x,z,k=1){const w=A.map.way([A.x,A.z],[x,z]);if(!w)return false;A.go=w;A.gk=k;return true;}
 /* towards a point; → arrived */
 walk(A,x,z,dt,sp,near=.12){const dx=x-A.x,dz=z-A.z,d=Math.hypot(dx,dz);if(d<near){A.v*=Math.exp(-dt*8);return true;}const e=ang(Math.atan2(dx,dz)-A.a),tr=(A.o.turn||2.6)*dt,q=cl(e,-tr,tr);A.a=ang(A.a+q);const f=Math.max(0,cos(e));const v=sp*(Math.abs(e)>.9?.16:f)*Math.min(1,.35+d*1.4);A.v+=(v-A.v)*Math.min(1,dt*5);const s=Math.min(d,A.v*dt);/* mostly where it faces, a little straight to the spot: it never circles round it */const k=Math.abs(e)>.9?.15:.55;A.x+=(sin(A.a)*k+dx/d*(1-k))*s;A.z+=(cos(A.a)*k+dz/d*(1-k))*s;return false;}
 turn(A,to,dt,k=1){const e=ang(to-A.a),tr=(A.o.turn||2.6)*.8*k*dt,q=cl(e,-tr,tr);A.a=ang(A.a+q);A.tv=Math.abs(q)/Math.max(dt,1e-3)*A.r*.7;return Math.abs(e)<.08;}
 /* who is to be looked at: whoever is nearest of the visitors and the player */
 watch(dt){if((this.seeT-=dt)>0)return;this.seeT=.35;let b=this.eye.lengthSq()<150?this.eye:null,bd=b?this.eye.x**2+this.eye.z**2:1e9;const h=this.D.S/2;if(typeof BZV!=='undefined'&&BZV.C&&BZV.C.L)for(const N of BZV.C.L){if(!N.p||N.over)continue;if(N.p.distanceToSquared(this.wp)>60)continue;const v=this.g.worldToLocal(_v.copy(N.p)),d=v.x*v.x+v.z*v.z;if(d<bd){bd=d;b=v.clone();}}this.see=b?{x:b.x,y:b.y,z:b.z}:null;}
 land(A,dt){const o=A.o,m=this.m,s=this.show;A.tv=0;let hp=0,hy=0,fl=1;
  /* on its way up, up there, or down */if(A.up&&this.climb(A,dt,!!m||!!(s&&s.A===A)||this.dark&&!A.up.r.bed)){fl=0;const U=A.up;if(this.dark&&U&&!U.d&&U.on)A.down=1;else if(!m){A.down=0;const s=this.see;if(s&&U&&U.on&&!U.d){const e=ang(Math.atan2(s.x-A.x,s.z-A.z)-A.a);if(Math.abs(e)<1.35)hy=cl(e,-1.1,1.1);}}}
  else if(s&&s.A===A){if(!s.on){s.w+=dt;const got=!A.go||this.step(A,dt,(o.sp||.6)*1.9);const f=got&&this.turn(A,Math.atan2(s.p.x-A.x,s.p.z-A.z),dt,1.6);if(got)A.v*=.7;if(f||s.w>9){s.on=1;s.t=0;A.go=null;A.v=0;A.do={n:s.n,t:0,T:s.T,p:s.p};/* the whole flock with it */if(this.D.act.all)for(const q of this.A)if(q!==A&&!q.bb&&!q.up){q.go=null;q.v=0;q.do={n:s.n,t:0,T:s.T,p:s.p,off:rnd(-.05,.05)};}}}}
  else if(m){/* round the food: each has its own side of it, its mouth over it */const k=A.eat;if(!k){const n=this.A.length,a0=Math.atan2(A.x-m.x,A.z-m.z)+.0,R=(o.mouth||.5)*A.sc;let best=null;for(let j=0;j<12&&!best;j++){const a=a0+(j%2?1:-1)*Math.ceil(j/2)*.52,x=m.x+sin(a)*R,z=m.z+cos(a)*R;if(!A.map.f(x,z)&&!A.map.f(x+.1,z))continue;if(this.A.some(q=>q!==A&&q.eat&&(q.eat[0]-x)**2+(q.eat[1]-z)**2<(q.r+A.r)**2*1.1))continue;best=[x,z];}best=best||A.map.near(m.x+sin(a0)*R*1.3,m.z+cos(a0)*R*1.3);A.eat=best;if(!this.go(A,best[0],best[1]))A.go=[best];}
   if(A.go&&A.go.length)this.step(A,dt,(o.sp||.6)*1.7);else{A.v*=.8;if(this.turn(A,Math.atan2(m.x-A.x,m.z-A.z),dt,1.4))hp=1;}}
  else if(this.dark&&!A.bb){const b=this.q.bed||[0,0];if(!A.zz){A.zz=1;A.sip=0;if(this.ramp(A,1))return;const n=A.i,a=n*2.4,p=A.map.near(b[0]+sin(a)*A.r*1.5*Math.sqrt(n),b[1]+cos(a)*A.r*1.5*Math.sqrt(n));this.go(A,p[0],p[1]);}if(A.go&&A.go.length)this.step(A,dt,o.sp||.6);else{A.v*=.8;A.down=1;}}
  else{A.zz=0;A.eat=0;if(A.go&&A.go.length){if(this.step(A,dt,(o.sp||.6)*(A.gk||1))){A.go=null;A.t=A.sip||rnd(...(o.rest||[4,11]));A.gz=!A.sip&&Math.random()<(o.graze??.4)?1:0;}}
   else if(A.sip){A.v*=.8;if(this.turn(A,Math.atan2(A.st[0]-A.x,A.st[1]-A.z),dt,1.2))hp=1;if((A.t-=dt)<0){A.sip=0;A.t=rnd(2,6);}}
   else{A.v*=Math.exp(-dt*6);if((A.t-=dt)<0&&!A.do&&!(A.S.ac&&A.S.e>.05&&A.S.ac!=='look')){if(A.bb){/* the young one stays by the first of them */const M=this.A[0],a=M.a+2.4+rnd(-.5,.5),p=A.map.near(M.x+sin(a)*(M.r+A.r)*1.1,M.z+cos(a)*(M.r+A.r)*1.1);this.go(A,p[0],p[1],1.5);A.t=rnd(1.5,4);}else if(Math.random()<.16&&this.drink(A));else if(Math.random()<(o.climb??.3)&&this.ramp(A));else{const p=A.map.any();if(Math.hypot(p[0]-A.x,p[1]-A.z)>1)this.go(A,p[0],p[1]);else A.t=.3;}}
    if(A.gz&&!A.do&&!A.go)hp=.5+.5*cl(sin(A.t*.9)*3);const s=this.see;if(s&&!hp){const e=ang(Math.atan2(s.x-A.x,s.z-A.z)-A.a);if(Math.abs(e)<1.35&&(s.x-A.x)**2+(s.z-A.z)**2<49)hy=cl(e,-1.1,1.1);}}}
  if(fl){if(!this.dark||m)A.down=0;this.wade(A,dt);}A.hp+=(hp-A.hp)*Math.min(1,dt*3);A.hy+=(hy-A.hy)*Math.min(1,dt*2.5);
  /* nobody stands in anybody */if(fl)for(const q of this.A)if(q!==A&&!q.o.brain&&!(q.up&&q.up.on)){const dx=A.x-q.x,dz=A.z-q.z,r=(A.r+q.r)*.92,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){const k=(r-d)*Math.min(1,dt*3)*(q.sc>A.sc*1.3?1:.5),x=A.x+dx/d*k,z=A.z+dz/d*k;if(A.map.f(x,z)){A.x=x;A.z=z;}}}}
 step(A,dt,sp){const w=A.go;if(!w||!w.length)return true;sp*=A.sc>.8?1:.6+.5*A.sc;if(this.walk(A,w[0][0],w[0][1],dt,sp,w.length>1?.24:.13)){w.shift();if(!w.length){A.go=null;return true;}}return false;}
 /* once a frame, near enough */
 off(){for(const h of this.H)h.off();this.H=[];this.made=0;this.show=null;}
 run(){const now=performance.now()/1000,g=this.g;this.at=now;if(!ZOX.pens.has(this))ZOX.pens.add(this);let dt=this.t0==null?.016:cl(now-this.t0,0,.12);this.t0=now;this.fr++;g.updateWorldMatrix(true,false);this.wp=(this.wp||new V3()).setFromMatrixPosition(g.matrixWorld);this.eye.copy(camera.position);g.worldToLocal(this.eye);const d=this.eye.length();if(d>75&&this.fr>3)return;if(!this.made){if(d>60&&this.fr>3)return;this.make();}
  this.dark=LIT.dayK<.2;this.watch(dt);if(this.m){this.m.t+=dt;if(this.m.t>this.m.T){this.m=null;for(const A of this.A){A.eat=0;A.go=null;A.t=rnd(1,5);}}}
  const s=this.show;if(s){if(s.on){s.t+=dt;if(s.t>=s.T){s.end=1;s.A.do=null;s.A.t=rnd(1,4);this.show=null;}}else if(s.w>12){s.end=1;this.show=null;}}
  for(const A of this.A){if(A.do&&A.do!==1){A.do.t+=dt;if(A.do.t>A.do.T)A.do=null;}if(A.o.brain)A.o.brain(this,A,dt);else this.land(A,dt);
   const S=A.S,I=S.in;S.d=(S.d||0)+dt;I.v=Math.max(A.v,A.tv||0)/A.sc;if((this.fr+A.i)%(d>40?4:d>20?2:1)===0){I.hp=A.hp;I.hy=A.hy;I.down=A.down;I.do=A.do;I.A=A;S.v=I.v;S.T=(S.T??S.i*7.3+Math.random()*9)+Math.min(.25,S.d);S.blk=0;S.k=S.k||1;S.ph=S.ph||0;A.B.rest();if(A.o.born)A.o.born(A,A.B,A.b);A.o.pose(S,A.B,Math.min(.25,S.d));if(A.sip&&A.B.ix.Bite!=null)A.B.s('Bite',.001);CRK.lids(A.B,Math.max(S.blk||0,CRK.blink(S,Math.min(.25,S.d))));A.B.solve();S.d=0;}
   _q.setFromEuler(_e.set(A.px||0,A.a,A.pz||0,'YXZ'));A.H.set(A.j,_m.compose(_v.set(A.x,A.y+(this.D.y||.125),A.z),_q,_s.setScalar(A.sc)));}
  if(ZOX.fx)ZOX.fx(this,dt);if(this.D.live)this.D.live(this,dt);if(this.dr)for(const k in this.dr)this.dr[k].step(dt);for(const H of this.H)H.flush(this.eye,10,75);}
 /* a spot of an animal's body in this pen's own space */
 spot(A,n,p,v=new V3()){ZOX.at(A.B,n,p,v).multiplyScalar(A.sc);const c=cos(A.a),s=sin(A.a),x=v.x*c+v.z*s,z=-v.x*s+v.z*c;return v.set(x+A.x,v.y+A.y+(this.D.y||.125),z+A.z);}
 drops(c){this.dr=this.dr||{};return this.dr[c]||(this.dr[c]=ZOX.drops(this.g,c));}
 snd(n,o){BZH.snd(n,this.wp||this.g.getWorldPosition(new V3()),o);}
};
/* the herds' own signals (13zy-zoo-herds) reach these enclosures too */
ZOX.late.push(()=>{const m0=ZHERD.meal,b0=ZHERD.baby,e0=ZHERD.eats,of=o=>o&&o.userData.zoo,v=new V3();ZHERD.meal=(key,o,p,T=16)=>{const Z=of(o);if(Z)Z.meal(Z.g.worldToLocal(v.copy(p)),T);else m0(key,o,p,T);};ZHERD.baby=(key,o,on)=>{const Z=of(o);if(Z)Z.baby(on);else b0(key,o,on);};ZHERD.eats=key=>{const o=objs.items.get(key),Z=of(o);return Z?Z.eats:e0(key);};});
setTimeout(()=>ZOX.ready(),0);
}
