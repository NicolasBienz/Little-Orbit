/* ---------- the popcorn: a cinema's paper bag with LITTLECINES on it (the user's picture, 29 Dec) ----------
   Made here, no file: foodGet('popcorn') gives {Dish, Food} like the other dishes' models (12v4), 1 unit = an eighth of a metre, y up, front at +z.
   POP.W, D, H the bag (front width : depth : height = 1 : .55 : 1.75) · POP.tex() its print, drawn once on a canvas: front (the back has the same), side, a patch of plain paper (POP.UV: where each lies)
   · POP.bag(seg) the paper: four panels with folded edges, thickness, a glued seam down the back; Dish.m is its material (foodMesh takes it) · POP.KS six burst kernels, made of rounded lobes
   · the heap: copies of them from the bottom up in one mesh (Food.at = where each one ends in the index), so eating takes them off the top (popLeft, a draw range, called by plateLeft).
   In his hands: popHand/popShow (called by 12v4's littleHeld and plateAtTable), plateVM below in first person: one glove holds the bag, the other takes kernels out and brings them up, some drop. All of it depends on the time of
   VIT.use alone, nothing is remembered.
   In a restaurant (13n5e): RSP.own3.f_popcorn builds the same bag for its shader, pattern 14 = the print, each kernel goes by itself (what happens: 2). In the cooking film (12v9): POP.film. In Bolon people's hands: 13n5a thing 5.
   Tests and pictures: tools/items/popcorn.js. */
var popHand,popShow,popTable,POP={W:.914,D:.503,H:1.60,TW:1024,TH:1152,F:[8,8,640,1120],S:[664,8,352,1120]};
{
const W=POP.W,D=POP.D,H=POP.H,PI=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
/* ================= the print ================= */
const star=(x,X,Y,R,a,c)=>{x.beginPath();for(let i=0;i<10;i++){const r=i%2?R*.40:R,q=a+i*PI/5;x[i?'lineTo':'moveTo'](X+Math.sin(q)*r,Y-Math.cos(q)*r);}x.closePath();x.fillStyle=c;x.fill();};
/* rays from (X,Y): n pairs, light and dark, soft at their edges and towards the middle */
const rays=(x,X,Y,n,R,li,dk)=>{for(let i=0;i<n*2;i++){const a=(i+.35)*PI/n,[c,al]=i%2?dk:li,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.10,`rgba(${c},${al*.35})`);g.addColorStop(.45,`rgba(${c},${al})`);g.addColorStop(1,`rgba(${c},${al})`);x.fillStyle=g;for(const w of[.50,.44,.38,.32]){const h=w*PI/n;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a-h)*R,Y+Math.sin(a-h)*R);x.lineTo(X+Math.cos(a+h)*R,Y+Math.sin(a+h)*R);x.closePath();x.fill();}}};
/* the letters, 1 high from the top down: [width, draw(x)]; heavy and wide, only the seven that are needed */
const RC=(x,...L)=>{x.beginPath();for(const[a,b,c,d]of L)x.rect(a,b,c-a,d-b);x.fill();},V_=.33,A_=.245;
const GL={L:[.80,x=>RC(x,[0,0,V_,1],[0,1-A_-.02,.80,1])],I:[V_+.02,x=>RC(x,[0,0,V_+.02,1])],T:[.90,x=>RC(x,[0,0,.90,A_+.02],[.285,0,.615,1])],E:[.82,x=>RC(x,[0,0,V_,1],[0,0,.82,A_],[0,.5-A_/2,.76,.5+A_/2],[0,1-A_,.82,1])],
  N:[.98,x=>{RC(x,[0,0,V_-.02,1],[.98-V_+.02,0,.98,1]);x.beginPath();x.moveTo(0,0);x.lineTo(.36,0);x.lineTo(.98,1);x.lineTo(.62,1);x.closePath();x.fill();}],
  C:[.92,x=>{const t=.27,q=t/2,w=.92,r=.24;x.lineWidth=t;x.beginPath();x.moveTo(w-q+.0,.36);x.lineTo(w-q,q+r*.8);x.arcTo(w-q,q,w-q-r,q,r*.8);x.lineTo(q+r,q);x.arcTo(q,q,q,q+r,r);x.lineTo(q,1-q-r);x.arcTo(q,1-q,q+r,1-q,r);x.lineTo(w-q-r,1-q);x.arcTo(w-q,1-q,w-q,1-q-r*.8,r*.8);x.lineTo(w-q,.64);x.stroke();}],
  S:[.88,x=>{const t=A_,q=t/2,w=.88,r=.17;x.lineWidth=t;x.beginPath();x.moveTo(w-.03,q);x.lineTo(q+r,q);x.arcTo(q,q,q,.31,r);x.arcTo(q,.5,q+r,.5,r);x.lineTo(w-q-r,.5);x.arcTo(w-q,.5,w-q,.69,r);x.arcTo(w-q,1-q,w-q-r,1-q,r);x.lineTo(.03,1-q);x.stroke();}]};
const WORD='LITTLECINES',GAP=.115,wordW=[...WORD].reduce((s,c)=>s+GL[c][0]+GAP,-GAP);
function front(x,X,Y,w,h){x.save();x.beginPath();x.rect(X-8,Y-8,w+16,h+16);x.clip();const cx=X+w/2,cy=Y+h/2,g=x.createRadialGradient(cx,cy,0,cx,cy,h*.56);g.addColorStop(0,'#ffdc2e');g.addColorStop(.35,'#ffd61f');g.addColorStop(1,'#f7b500');x.fillStyle=g;x.fillRect(X-8,Y-8,w+16,h+16);
  rays(x,cx,cy,17,h*.64,['255,236,84',.17],['238,150,0',.075]);const k=w/640,B='#12489c';
  /* four big ones, seven small */for(const[a,b,r,t]of[[122,196,68,-.22],[494,262,80,.30],[142,908,71,.26],[498,892,69,-.34],[318,104,30,.5],[300,356,24,-.15],[74,418,28,.7],[584,392,25,-.5],[66,722,26,.1],[330,760,32,-.42],[318,1022,29,.22]])star(x,X+a*k,Y+b*k,r*k,t,B);
  /* the banner: leans to the right, rises to the right */x.save();x.translate(cx,cy);x.rotate(-.105);x.transform(1,0,-.36,1,0,0);const bw=482*k,bh=112*k;x.fillStyle=B;x.fillRect(-bw/2,-bh/2,bw,bh);x.strokeStyle='#ffd21f';x.lineWidth=4.5*k;x.strokeRect(-bw/2+9*k,-bh/2+8*k,bw-18*k,bh-16*k);
  const s=(bw-52*k)/wordW;x.lineJoin='miter';x.lineCap='butt';const word=(c,dx,dy)=>{x.fillStyle=x.strokeStyle=c;x.save();x.translate(-wordW*s/2+dx,-s*1.12/2+dy);x.scale(s,s*1.12);for(const q of WORD){GL[q][1](x);x.translate(GL[q][0]+GAP,0);}x.restore();};
  /* its outline: the word pushed round in a dark blue */for(let i=0;i<20;i++){const a=i*PI/10;word('#071f52',Math.cos(a)*3.4*k,Math.sin(a)*3.4*k);}word('#ffd61f',0,0);x.restore();x.restore();}
function side(x,X,Y,w,h){x.save();x.beginPath();x.rect(X-8,Y-8,w+16,h+16);x.clip();const cx=X+w/2,cy=Y+h/2,g=x.createRadialGradient(cx,cy,0,cx,cy,h*.55);g.addColorStop(0,'#0f4a94');g.addColorStop(1,'#0a3a7c');x.fillStyle=g;x.fillRect(X-8,Y-8,w+16,h+16);rays(x,cx,cy,15,h*.64,['70,140,215',.12],['4,34,84',.05]);
  for(const[a,b,r,t]of[[204,372,66,.28],[92,168,27,-.3],[262,742,31,.5],[106,946,25,-.15]])star(x,X+a,Y+b,r,t,'rgba(196,214,74,.42)');x.restore();}
POP.draw=()=>{const c=document.createElement('canvas');c.width=POP.TW;c.height=POP.TH;const x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);front(x,...POP.F);side(x,...POP.S);x.fillStyle='#ffffff';x.fillRect(0,1137,1024,15);return c;};
let TX=null;POP.tex=()=>{if(TX)return TX;TX=new THREE.CanvasTexture(POP.draw());TX.colorSpace=THREE.SRGBColorSpace;TX.anisotropy=8;TX.generateMipmaps=true;TX.minFilter=THREE.LinearMipmapLinearFilter;return TX;};
/* where a place on a panel lies in the picture: u from left to right as you look at it, v from the bottom up */
POP.uv=(f,u,v)=>{const R=f==='f'?POP.F:f==='s'?POP.S:null;return R?[(R[0]+R[2]*u)/POP.TW,1-(R[1]+R[3]*(1-v))/POP.TH]:[.5,1-1145/POP.TH];};
/* ================= the paper ================= */
/* lo 0 fine, 1, 2 coarse → {P,U,C,X,K: what each point is on: 0 front, 1 back, 2 its right side, 3 left side, 4 plain paper} */
POP.bag=(lo=0)=>{const P=[],U=[],C=[],X=[],K=[],col=new THREE.Color();const v3=(p,uv,c,k)=>{P.push(...p);U.push(...uv);col.set(c);C.push(col.r,col.g,col.b);K.push(k);return P.length/3-1;};
  const r=.020,TH=.024,NV=[16,6,2][lo],nl=[14,5,1][lo],ns=[8,3,1][lo];
  /* a fold isn't quite straight: how far it leans out at height v, the four of them differ */const fold=(k,v)=>.0075*Math.sin(v*(5.1+k*.9)+k*2.1)*Math.sin(PI*v);
  /* a place on panel k (0 front, 1 its right, 2 back, 3 left) at t -1..1 across, height v, pushed in by q */
  const at=(k,t,v,q)=>{const L=k%2?D:W,O=k%2?W:D,h=L/2,s=t*h,e=Math.abs(s)-(h-r);let a=s,o=O/2;if(e>0){const g=e/r*PI/4;a=Math.sign(s)*(h-r+r*Math.sin(g));o=O/2-r+r*Math.cos(g);}
    const m=1-t*t,f0=fold(k,v),f1=fold((k+1)%4,v),near=(t<0?f0:f1)*Math.pow(Math.abs(t),6);o+=near+m*((k%2?.014:.020)*(.30+.70*Math.sin(PI*Math.min(1,v*.9+.06)))+.0035*Math.sin(v*9+k*2+t*2.2)*Math.sin(PI*v));a+=Math.sign(t)*near;o-=q;const lim=h-q*1.05;a=Math.max(-lim,Math.min(lim,a));
    const y=v*H;return k===0?[a,y,o]:k===1?[o,y,-a]:k===2?[-a,y,-o]:[-o,y,a];};
  const col0=n=>{const T=[-1];if(lo<2)T.push(-1+r/(n%2?1:1)*2);for(let i=1;i<n;i++)T.push(-1+2*i/n);if(lo<2)T.push(1-r*2);T.push(1);return T;};
  const sheet=(k,T,V,q,c,face,inw)=>{const b=P.length/3,n=T.length;for(const v of V)for(const t of T)v3(at(k,t,v,q),face?POP.uv(face,(t+1)/2,v):POP.uv('',0,0),typeof c==='function'?c(v):c,face?[0,2,1,3][k]:4);for(let j=0;j<V.length-1;j++)for(let i=0;i<n-1;i++){const a=b+j*n+i,d=a+n;inw?X.push(a,d+1,a+1,a,d,d+1):X.push(a,a+1,d+1,a,d+1,d);}};
  const Vs=Array.from({length:NV+1},(_,i)=>i/NV),paper='#f3ead6',cm=new THREE.Color(),inC=v=>'#'+cm.set('#6e5f4c').lerp(new THREE.Color(paper),sm(.15,1,v)).getHexString();
  for(let k=0;k<4;k++){const T=col0(k%2?ns:nl);sheet(k,T,Vs,0,'#ffffff',k%2?'s':'f');sheet(k,T,lo?[.35,1]:Vs.filter((_,i)=>i%2===0),TH,inC,null,true);
    /* the cut edge at the top */const b=P.length/3;for(const t of T){v3(at(k,t,1,0),POP.uv(''),'#fffaf0',4);v3(at(k,t,1,TH),POP.uv(''),'#fffaf0',4);}for(let i=0;i<T.length-1;i++){const a=b+i*2;X.push(a,a+2,a+3,a,a+3,a+1);}}
  /* underneath, and the floor inside */for(const[y,q,c,up]of[[0,0,'#e2d2b0',0],[lo?.35*H:.02,TH,'#6e5f4c',1]]){const b=P.length/3,w=W/2-q,d=D/2-q;for(const[x,z]of[[-w,d],[w,d],[w,-d],[-w,-d]])v3([x,y,z],POP.uv(''),c,4);up?X.push(b,b+1,b+2,b,b+2,b+3):X.push(b,b+2,b+1,b,b+3,b+2);}
  /* the seam: the back's end glued over its beginning, a step in the paper */if(!lo){const T=[.70,.78,.88,.955],b0=P.length/3;sheet(2,T,Vs,-.013,'#ffffff','f');for(const[t,s]of[[.70,1],[.955,-1]]){const b=P.length/3;for(const v of Vs){v3(at(2,t,v,-.013),POP.uv(''),'#c98f10',4);v3(at(2,t,v,.002),POP.uv(''),'#c98f10',4);}for(let j=0;j<Vs.length-1;j++){const a=b+j*2;s>0?X.push(a,a+2,a+3,a,a+3,a+1):X.push(a,a+3,a+2,a,a+1,a+3);}}const b=P.length/3;for(const t of T){v3(at(2,t,1,-.013),POP.uv(''),'#fffaf0',4);v3(at(2,t,1,.002),POP.uv(''),'#fffaf0',4);}for(let i=0;i<T.length-1;i++){const a=b+i*2;X.push(a,a+2,a+3,a,a+3,a+1);}}
  return{P,U,C,X,K};};
/* ================= the kernels ================= */
/* each: lobes (direction, how far out, how big); its skin is the outermost of them in every direction, with creases between */
const KDEF=[3,4,5,6,5,4].map((n,i)=>{const r=rng(911+i*77),L=[],add=(x,y,z,q,R)=>L.push({c:new V3(x,y,z).normalize().multiplyScalar(q),r:R});for(let j=0;j<n;j++){const a=j/n*2*PI+r()*.4,y=(n<4?.15:j%2?.55:-.35)+.3*(r()-.5),q=.56+.12*r(),R=(n<4?.47:.40)+.08*r();add(Math.cos(a),y,Math.sin(a),q,R);
    /* a small bud beside every lobe */const b=a+(.42+.2*r())*(r()<.5?-1:1);add(Math.cos(b),y+.75*(r()-.5),Math.sin(b),.62+.10*r(),.27+.07*r());}add(.2,1,.1,.50,.38);add(-.1,-1,.2,.45,.36);
  /* hull: where the brown shell still sits, in a crease between two lobes */const h=[new V3().addVectors(L[0].c,L[2].c).normalize()];if(i%2)h.push(new V3().addVectors(L[2].c,L[L.length-2].c).normalize());return{L,h};});
const KG=new Map();
POP.kern=(i,d)=>{const key=i+'|'+d;let q=KG.get(key);if(q)return q;const g=new THREE.IcosahedronGeometry(1,d),ps=g.attributes.position,by=new Map(),P=[],C=[],X=[],p=new V3(),K=KDEF[i],wh=new THREE.Color('#fffdf4'),cr=new THREE.Color('#fff3cf'),bu=new THREE.Color('#ffbe20'),tn=new THREE.Color('#b06a24'),c=new THREE.Color();
  for(let j=0;j<ps.count;j++){p.fromBufferAttribute(ps,j).normalize();const k=Math.round(p.x*1e4)+','+Math.round(p.y*1e4)+','+Math.round(p.z*1e4);let id=by.get(k);if(id==null){id=P.length/3;by.set(k,id);let a=.36,b=.36;for(const l of K.L){const m=p.dot(l.c),e=m*m-l.c.lengthSq()+l.r*l.r;if(e<=0)continue;const t=m+Math.sqrt(e);if(t>a){b=a;a=t;}else if(t>b)b=t;}
      /* where two lobes meet it's a crease: rounded a little, buttery */const s=a-b,R=a-.03*Math.exp(-s*s*200),cz=Math.exp(-s*s*45)*.62+.80*sm(.95,.64,a);P.push(p.x*R,p.y*R,p.z*R);c.copy(wh).lerp(cr,sm(1.04,.86,a)).lerp(bu,cl(cz));for(const h of K.h)c.lerp(tn,sm(.925,.965,p.dot(h)));C.push(c.r,c.g,c.b);}X.push(id);}
  g.dispose();KG.set(key,q={P,C,X});return q;};
/* where they lie: [x,y,z,size,turn,which,layer], from the bottom up; the heap stands a quarter of the bag's height above the rim, some hang over it */
POP.heap=(()=>{let L=null;return()=>{if(L)return L;L=[];const r=rng(4242),e=new THREE.Euler(),put=(x,y,z,s,l,k)=>L.push({p:new V3(x,y,z),s,q:new THREE.Quaternion().setFromEuler(e.set(r()*6.3,r()*6.3,r()*6.3)),k:k??Math.floor(r()*6),l});
   const dome=(x,z,a,b)=>Math.pow(Math.max(0,1-Math.pow(Math.abs(x/a),2.3)),.62)*Math.pow(Math.max(0,1-Math.pow(Math.abs(z/b),2.5)),.55);
   const layer=(l,a,b,y0,h,gap,s0)=>{const A=[];for(let t=0;t<900;t++){const x=(r()*2-1)*a,z=(r()*2-1)*b,d=dome(x,z,a*1.02,b*1.04),y=y0+h*d+.05*(r()-.5);if(A.some(q=>Math.hypot(q[0]-x,(q[1]-y)*.8,q[2]-z)<gap))continue;A.push([x,y,z]);}for(const[x,y,z]of A)put(x,y,z,s0*(.88+.28*r()),l);};
   layer(0,W/2-.12,D/2-.11,H*.46,.02,.160,.112);layer(1,W/2-.12,D/2-.11,H*.64,.03,.160,.112);layer(2,W/2-.12,D/2-.11,H*.82,.05,.155,.112);layer(3,W/2-.09,D/2-.08,H-.055,.13,.145,.110);layer(4,W/2+.012,D/2+.012,H+.030,.275,.134,.113);
   /* a few on top, and over the edge: two about to fall */put(-.10,H+.345,.03,.135,5,4);put(.14,H+.325,-.05,.125,5,2);put(.03,H+.300,.13,.120,5,3);put(-.475,H+.045,.10,.118,5,1);put(.455,H+.070,.16,.122,5,4);put(.20,H+.020,.292,.112,5,3);put(-.24,H+.050,.285,.120,5,2);put(-.30,H+.035,-.280,.118,5,3);put(.33,H+.04,-.275,.115,5,1);
   L.sort((a,b)=>a.p.y-b.p.y);return L;};})();
const kerns=(list,d,sc=1)=>{const P=[],C=[],X=[],at=[0],m=new THREE.Matrix4(),p=new V3(),s=new V3();for(const h of list){const g=POP.kern(h.k,d(h)),b=P.length/3;m.compose(h.p,h.q,s.setScalar(h.s*sc));for(let i=0;i<g.P.length;i+=3){p.set(g.P[i],g.P[i+1],g.P[i+2]).applyMatrix4(m);P.push(p.x,p.y,p.z);}for(const v of g.C)C.push(v);for(const i of g.X)X.push(b+i);at.push(X.length);}return{P,C,X,at};};
const geo=(o,ink)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.P,3));if(!ink){g.setAttribute('color',new THREE.Float32BufferAttribute(o.C,3));if(o.U)g.setAttribute('uv',new THREE.Float32BufferAttribute(o.U,2));}g.setIndex(o.X);if(ink)smoothSeamNormals(g);else g.computeVertexNormals();g.computeBoundingBox();return g;};
/* ================= the dish, as the game asks for it ================= */
let SC=null;POP.mat=()=>POP.m||(POP.m=(()=>{const m=machMats().toon.clone();m.map=POP.tex();return m;})());
POP.model=()=>{if(SC)return SC;const b=POP.bag(0),L=POP.heap(),f=kerns(L,h=>h.l>3?4:2),i=kerns(L,h=>h.l>3?2:1);SC={Dish:{g:geo(b),i:geo(b,1),m:POP.mat()},Food:{g:geo(f),i:geo(i,1),at:f.at,ati:i.at,y:L.map(h=>h.p.y),n:L.length,n0:L.findIndex(h=>h.p.y>H*.88)}};return SC;};
{const f0=foodGet;foodGet=function(f,then){return f==='popcorn'?POP.model():f0(f,then);};}
/* how much is left 0..1: the topmost go first; deep down ones are drawn only once the heap has gone down to them */
function popLeft(f,left){const F=POP.model().Food,u=f.userData;if(u.left===left)return;u.left=left;const y=(.36+.94*Math.pow(cl(left),.55))*H;let n=left>=.999?F.n:0;if(left>.02&&n<F.n)while(n<F.n&&F.y[n]<y)n++;const a=left>.97?F.n0:0;f.visible=n>0;f.scale.set(1,1,1);const[m,k]=f.children;m.geometry.setDrawRange(F.at[a],F.at[n]-F.at[a]);k.geometry.setDrawRange(F.ati[a],F.ati[n]-F.ati[a]);}
const own=m=>{const g=new THREE.BufferGeometry(),q=m.geometry;g.index=q.index;for(const k in q.attributes)g.setAttribute(k,q.attributes[k]);g.boundingBox=q.boundingBox;m.geometry=g;};
{const p0=plateMake;plateMake=function(k,then){const G=p0(k,then);if(k!=='f_popcorn'||!G)return G;G.children[0].scale.setScalar(1);/* its own numbers, the corners are shared */const f=G.userData.food;f.children.forEach(own);/* many small things: a thinner line */f.children[1].material=foodMesh(POP.model().Food,.007).children[1].material;f.userData.pop=1;popLeft(f,1);return G;};
 const l0=plateLeft;plateLeft=function(G,left){const f=G.userData.food;return f&&f.userData.pop?popLeft(f,left):l0(G,left);};}
/* ================= eating, by the time of VIT.use alone ================= */
/* his glove: d over the heap, dip into it, m at his mouth; n how much of a handful is in it; left in the bag */
const cyc=t=>{let m=0,dip=0,n=0,left=1;for(const b of PLATE_BITE){m=Math.max(m,sm(b-.27,b-.05,t)*(1-sm(b+.07,b+.27,t)));dip=Math.max(dip,1-Math.min(1,Math.abs(t-(b-.31))/.10));n=Math.max(n,sm(b-.34,b-.29,t)*(1-sm(b-.02,b+.06,t)));left-=sm(b-.33,b-.27,t)/3;}return{d:sm(.02,.22,t)*(1-sm(1.78,2.25,t)),m,dip,n,left:Math.max(0,left)};};
/* one loose kernel, r in the space it's put in */
POP.one=(i,r,ink=.10)=>{const k=i%6,M=POP.o1||(POP.o1=[]),q=M[k]||(M[k]=(()=>{const a=POP.kern(k,3),b=POP.kern(k,2);return{g:geo(a),i:geo(b,1)};})()),g=new THREE.Group(),w=foodMesh(q,ink);w.scale.setScalar(r);g.add(w);return g;};
/* a handful and what falls: 5 in the glove, 9 that drop (3 a bite). at(t) → where the glove is */
const handful=(G,t,at,r,g=2.6)=>{let U=G.userData;if(!U.h){U.h=[];U.f=[];for(let i=0;i<5;i++)G.add(U.h[i]=POP.one(i,r));for(let i=0;i<9;i++)G.add(U.f[i]=POP.one(i+2,r*.92));}
  const c=t==null?null:cyc(t),P=c&&at(t);U.h.forEach((o,i)=>{o.visible=!!c&&c.n>.05;if(!o.visible)return;const a=i*2.4;o.position.set(P.x+(i?1:0)*r*1.15*Math.cos(a),P.y+r*(i?.1:.9),P.z+(i?1:0)*r*1.15*Math.sin(a));o.rotation.set(i*1.3,i*2.1,i);o.scale.setScalar(c.n);});
  U.f.forEach((o,i)=>{const b=PLATE_BITE[Math.floor(i/3)],t0=b-.25+.06*(i%3),u=c?t-t0:-1;o.visible=u>0&&u<.46;if(!o.visible)return;const p=at(t0),a=i*2.2+.4,k=r*16;o.position.set(p.x+Math.cos(a)*k*u,p.y+k*1.3*u-k*g*3.2*u*u,p.z+(.5+.5*Math.sin(a))*k*u);o.rotation.set(u*9+i,i,u*7);o.scale.setScalar(1-sm(.36,.46,u));});};
/* ---- third person (his own space: he is 1 high, z ahead) ---- */
const TP={y:.300,z:.250,s:.145,w:.066},X0=()=>LITTLE_X0;
const /* left: under it, the bag stands on his palm; right: at its side */side3=s=>s>0?new V3(X0()+.105,TP.y-.050,TP.z-.075):new V3(X0()-TP.w-.052,TP.y-.005,TP.z-.075),glove3=t=>{const c=cyc(t),p=side3(-1).lerp(new V3(X0()-.055,TP.y+.350-.050*c.dip,TP.z-.095),c.d);p.lerp(new V3(X0()-.140,.575,.215),c.m);p.y+=.03*Math.sin(PI*c.m)*c.d;return p;};
const dir3=c=>[new V3(1,0,.10).lerp(new V3(.35,-1,.1),c.d).lerp(new V3(.15,.25,-1),c.m),new V3(-.02,.85,.62).lerp(new V3(.30,-.30,1),c.d).lerp(new V3(.95,.34,.12),c.m)];
/* where the handful lies: in the fingers */const inGlove=(p,c)=>{const[n,f]=dir3(c);return p.addScaledVector(f.normalize(),.150).addScaledVector(n.normalize(),.045);};
popHand=function(T,eat){const A=T.arm,c=eat?cyc(eat.t):{d:0,m:0,dip:0};laHand(A[1],1,side3(1),new V3(1,-.6,-.35),new V3(0,1,0),new V3(-.80,.02,.62));const[n,f]=dir3(c);laHand(A[0],1,eat?glove3(eat.t):side3(-1),new V3(-1,-.6+.3*c.d,-.35),n,f);};
const _pm=new THREE.Matrix4();const extra=(T,o,eat,at,mov)=>{let G=o.userData.pk;if(!eat){if(G)G.visible=false;return;}if(!G){G=o.userData.pk=new THREE.Group();G.matrixAutoUpdate=false;o.add(G);}G.visible=true;const S=LITTLE.S;o.updateMatrix();G.matrix.copy(o.matrix).invert();if(mov){T.mov.updateMatrix();G.matrix.multiply(T.mov.matrix);}G.matrix.multiply(_pm.makeScale(S,S,S).setPosition(0,-.5*S,0));handful(G,eat.t,at,.0150);};
popShow=function(T,o,eat){const S=LITTLE.S,c=eat?cyc(eat.t):null;plateLeft(o,c?c.left:1);o.scale.setScalar(TP.s*S);o.position.set(X0(),TP.y-.5,TP.z).multiplyScalar(S);o.rotation.set(-.05-.10*(c?c.d:0),.12,.02,'XYZ');extra(T,o,eat,t=>inGlove(glove3(t),cyc(t)));};
/* ---- at a table: the bag stands there, his right glove goes to and fro ---- */
popTable=function(T,o,eat,toM,y,z){const S=LITTLE.S,x=X0()*S,R=toM(new V3((X0()-.17)*S,y+.10,z-.05)),H=toM(new V3((X0()-.05)*S,y+(1.60+.50)*TP.s*S,z-.10*S)),B=new V3(X0()-.140,.575,.215),at=t=>{const c=cyc(t),p=R.clone().lerp(H,c.d);p.y+=.10*Math.sin(PI*c.d)*(1-c.m)-.045*c.dip;return p.lerp(B,c.m);},c=eat?cyc(eat.t):{d:0,m:0,left:1};
  if(o===null){const[n,f]=dir3(c);laHand(T.arm[0],1,eat?at(eat.t):R,new V3(-.9,-.75+.4*c.d,-.6),n.lerp(new V3(0,-1,0),1-c.d),f.lerp(new V3(.45,0,1),1-c.d));return;}
  plateLeft(o,c.left);o.rotation.set(0,.25,0);extra(T,o,eat,t=>inGlove(at(t),cyc(t)),true);};
/* ---- first person ---- */
const FPV={g:null};
{const v0=plateVM;plateVM=function(dt,held){v0(dt,held);const g=PVM.g;if(!g||!g.visible||PVM.k!=='f_popcorn'){if(FPV.g)FPV.g.visible=false;return;}
  const X=VIT.use,eat=X&&X.k==='f_popcorn'?X:null,c=eat?cyc(eat.t):{d:0,m:0,dip:0,left:1},t=performance.now()/1000,go=keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')?1:0,P=PVM.P,o=PVM.set.f_popcorn;if(o)plateLeft(o,c.left);
  const by=.004*Math.sin(t*2.2)+.009*go*Math.sin(t*9)-.30*(1-PVM.e);P.position.set(-.020,-.262+by+.012*c.d-.006*c.dip,-.50+.02*c.d);P.rotation.set(.20+.05*c.d,-.16,.012*go*Math.sin(t*4.5)+.02*c.dip);P.scale.setScalar(.112);P.updateMatrix();
  const rest=new V3(.78,.34,.10).applyMatrix4(P.matrix),glove=t=>{const c=cyc(t),p=rest.clone().lerp(new V3(.34,2.20-.30*c.dip,.14).applyMatrix4(P.matrix),c.d);p.y+=.05*Math.sin(PI*c.d);return p.lerp(new V3(.040,-.155,-.230),c.m);};
  for(const i of[0,1]){const s=i?-1:1,H=i?PVM.L:PVM.R;if(i)H.position.set(-.84,.34,.10).applyMatrix4(P.matrix);else H.position.copy(eat?glove(eat.t):rest);const k=i?0:c.d;
    H.quaternion.copy(_pvB(new V3(-s*.75,.10,-.62).lerp(new V3(-.50,-.28,-.85),k).lerp(new V3(-.35,.30,.9),i?0:c.m),new V3(-s*.05,1,-.10).lerp(new V3(-1,.35,.05),k)));H.updateMatrix();const v=UVM.arm;UVM.arm=PVM.arm;try{uvArm(i,H,new V3(s*.40,-.52-.2*(1-PVM.e),-.14));}finally{UVM.arm=v;}}
  if(!FPV.g){FPV.g=new THREE.Group();g.add(FPV.g);}FPV.g.visible=!!eat;if(eat){handful(FPV.g,eat.t,t=>{const c=cyc(t);return glove(t).add(new V3(-.034,.046+.012*c.m,-.022));},.0155,2.2);FPV.g.traverse(o=>{o.frustumCulled=false;});}};}
/* ================= the cooking film's bag ================= */
/* its front turned to where the film looks from; the finished one stands the same way */const TURN=1.02;POP.film=(K,s=.125)=>{const S=POP.model(),G=new THREE.Group(),d=foodMesh(S.Dish,.030),w0=K.whole;d.scale.setScalar(s);d.rotation.y=TURN;G.add(d);G.visible=false;K.G.add(G);K.whole=function(q){const W=w0.call(this,q);if(W.children[0])W.children[0].rotation.y=TURN;return W;};return G;};
/* where the i-th of n caught ones comes to lie in it, filling up from below to a heap */
POP.lie=(i,n,s=.125)=>{const L=POP.heap(),h=L[Math.min(L.length-1,Math.floor((.15+.85*(i+.5)/n)*L.length))];return kv(h.p.x*s,h.p.y*s-.004,h.p.z*s).applyAxisAngle(kv(0,1,0),TURN);};
/* ================= in a restaurant: the same for its shader ================= */
RSP.own3={...RSP.own3,f_popcorn(K,lo,laid){const T=K.raw,s=.115,b=POP.bag(lo),L=POP.heap().filter(h=>lo<2||h.l>3),f=kerns(L,h=>lo?(lo>1?0:1):h.l>3?3:1,lo>1?1.25:1),ik=lo>1?null:kerns(L,h=>lo?0:h.l>3?1:0),c=new THREE.Color(),FL=[0,64/255,128/255,192/255,0];
  const put=(o,food,ink)=>{const g=geo(o,ink),N=g.attributes.normal,n0=T.P.length/3,n=o.P.length/3;let q=0;const own=new Int32Array(n);if(food)for(let i=0;i<o.at.length-1;i++)for(let j=o.at[i];j<o.at[i+1];j++)own[o.X[j]]=i;
    for(let i=0;i<n;i++){T.P.push(o.P[i*3]*s,o.P[i*3+1]*s,o.P[i*3+2]*s);T.N.push(N.getX(i),N.getY(i),N.getZ(i));if(ink)T.C.push(0,0,0,0);else{c.setRGB(o.C[i*3],o.C[i*3+1],o.C[i*3+2]).convertLinearToSRGB();T.C.push(c.r,c.g,c.b,food?.15:.30);}
      const pr=!food&&!ink&&o.K[i]<4;T.I.push(pr?FL[o.K[i]]:0,0,0,pr?14/255:0);if(food){const h=L[own[i]],a=.04+.86*(1-(own[i]+1)/L.length);T.E.push(ink?12:2,a,a+.07,ink?.0016:0);T.A.push(h.p.x*s,h.p.y*s-.012,h.p.z*s,0);}else{T.E.push(ink?10:0,0,0,ink?.0018:0);T.A.push(0,0,0,0);}}
    for(let i=0;i<o.X.length;i+=3)ink?T.X.push(n0+o.X[i],n0+o.X[i+2],n0+o.X[i+1]):T.X.push(n0+o.X[i],n0+o.X[i+1],n0+o.X[i+2]);g.dispose();};
  put(b,0,0);if(lo<2)put(b,0,1);put(f,1,0);if(ik)put(ik,1,1);laid(K,{r:.085,with:[]});return K.done();}};
POP.glsl=`uniform sampler2D uPop;vec3 popC(vec3 p,float f){vec3 q=p/.115;float u=f<.12?.5+q.x/${W}:f<.37?.5-q.x/${W}:f<.62?.5-q.z/${D}:.5+q.z/${D};vec4 R=f<.37?vec4(${POP.F.map(x=>x+'.').join()}):vec4(${POP.S.map(x=>x+'.').join()});vec2 t=vec2(R.x+R.z*clamp(u,0.,1.),R.y+R.w*(1.-clamp(q.y/${H.toFixed(2)},0.,1.)))/vec2(${POP.TW}.,${POP.TH}.);return pow(texture2D(uPop,vec2(t.x,1.-t.y)).rgb,vec3(1./2.2));}
`;
}
