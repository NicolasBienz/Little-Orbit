/* ---------- shapes for things to sit, eat and sleep on ----------
   FRM, used by 13zx-beds, -seats and -tables on top of the styles' kit (12w8b); every one takes the kit K and the group g first:
     loft(rings, {c closed along, cap 0, disp})   a skin over rings of points (all equally many), turned the right way out by itself. disp: buttons and folds, see tuft
     lath(K,g,P,w,t,m,{side,r,n,ex})              a bent board along points P: w wide towards `side` ([x,y,z] or u→), t thick (numbers or u→); ex: evenly spaced ends stay straight cuts
     slab(K,g,O,t,m,x,y,z,{top(x,z),r,n,gr})      a seat or a board of any outline O (x z, anticlockwise from above), its top hollowed by top(); y = its rim's upper side
     pad(K,g,O,h,m,x,y,z,{puff,sag,pipe,r})       a cushion of any outline, y = its foot
     tub(K,g,C,sec,m,{n,er,tuft,btn,close})       a stuffed back: sec(u) = a ring of [outwards, up] carried round the plan curve C (points [x,z], its outside on the left hand of the way it runs), its ends rounded off er
     sect(w,h,r,x,y)                              a rounded ring for tub · bez(points,n) a smooth line in 2D
   tuft = {k:'dia'|'ch'|'sq', du, dv, v0, v1, d, s0}: buttons du apart along, dv apart round the ring between v0 and v1 (metres round the ring from its first point), d deep; 'ch' = upright channels only
   The seats' legs (last part): sitting on anything (fp.sit with a key) he sets his shoes on the floor, his thighs over the front of the seat. A style's seat may say
     fr how far the front edge is from the middle of the seat (.22), legs:0 legs straight out (an ottoman, a bowl), ft how high what his feet stand on is, rock: r the rockers' radius (the chair's part 'rock' and he sway together) */
var FRM={};{const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),{rod,rr,ell,ball}=SHP,cl1=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl1((x-a)/(b-a));return x*x*(3-2*x);},fn=f=>typeof f==='function'?f:()=>f;
const loft=(R,o={})=>{const n=R.length,m=R[0].length,W=m+1,N1=o.c?n+1:n,p=[],uv=[],I=[],P=(k,i)=>R[k%n][i%m];
  const build=()=>{p.length=0;for(let k=0;k<N1;k++)for(let i=0;i<W;i++){const q=P(k,i);p.push(q.x,q.y,q.z);}};build();
  const av=[];{let run=0;for(let k=0;k<N1;k++){if(k){let s=0;for(let i=0;i<m;i++)s+=P(k,i).distanceTo(P(k-1,i));run+=s/m;}av.push(run);}}const mid=R[n>>1],rl=[0];for(let i=1;i<W;i++)rl.push(rl[i-1]+mid[i%m].distanceTo(mid[i-1]));
  for(let k=0;k<N1;k++)for(let i=0;i<W;i++)uv.push(rl[i]/.6+(o.u||.13),av[k]/1.8+(o.v||.07));
  for(let k=0;k+1<N1;k++)for(let i=0;i<m;i++){const a=k*W+i,b=a+1,d=a+W,e=d+1;I.push(a,b,e,a,e,d);}
  /* inside or outside? */const vol=()=>{let v=0;const g=i=>V(p[i*3],p[i*3+1],p[i*3+2]);for(let t=0;t<I.length;t+=3)v+=g(I[t]).dot(g(I[t+1]).cross(g(I[t+2])));if(!o.c)for(const[k,s]of[[0,-1],[n-1,1]]){const c=V(0,0,0);for(const q of R[k])c.add(q);c.divideScalar(m);for(let i=0;i<m;i++)v+=s*c.dot(P(k,i).clone().cross(P(k,i+1)));}return v;};const inv=vol()<0;if(inv)for(let t=0;t<I.length;t+=3){const x=I[t+1];I[t+1]=I[t+2];I[t+2]=x;}
  const norm=()=>{const N=new Float32Array(p.length),a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),id=i=>{let k=Math.floor(i/W),j=i%W;if(j===m)j=0;if(o.c&&k===n)k=0;return(k*W+j)*3;};for(let t=0;t<I.length;t+=3){a.fromArray(p,I[t]*3);b.fromArray(p,I[t+1]*3);c.fromArray(p,I[t+2]*3);b.sub(a);c.sub(a);b.cross(c);for(let q=0;q<3;q++){const j=id(I[t+q]);N[j]+=b.x;N[j+1]+=b.y;N[j+2]+=b.z;}}
    for(let i=0;i<p.length/3;i++){const j=id(i);a.set(N[j],N[j+1],N[j+2]);if(a.lengthSq()<1e-16)a.set(0,1,0);a.normalize();N[i*3]=a.x;N[i*3+1]=a.y;N[i*3+2]=a.z;}/* the copies on the seams were written from a changed first one: same direction, so fine */return N;};let N=norm();const btn=[];
  if(o.disp){for(let k=0;k<n;k++)for(let i=0;i<m;i++){const q=(k*W+i)*3,d=o.disp(av[k],rl[i],k/(n-1||1));if(d)R[k][i]=R[k][i].clone().add(V(N[q],N[q+1],N[q+2]).multiplyScalar(d));}build();N=norm();
    /* where the buttons sit */for(const[s,v]of(o.at?o.at(av[N1-1]):[])){let k=0,i=0;while(k<N1-2&&av[k+1]<s)k++;while(i<m-1&&rl[i+1]<v)i++;if(av[k+1]-s<s-av[k])k++;if(rl[i+1]-v<v-rl[i])i++;const q=P(k,i),j=(k*W+i)*3;btn.push([q.clone(),V(N[j],N[j+1],N[j+2])]);}}
  const nn=Array.from(N);if(!o.c&&o.cap!==0)for(const[k,s]of[[0,-1],[n-1,1]]){const c=V(0,0,0),b=p.length/3;for(const q of R[k])c.add(q);c.divideScalar(m);const M=V(0,0,0);for(let i=0;i<m;i++)M.add(P(k,i).clone().sub(c).cross(P(k,i+1).clone().sub(c)));M.normalize().multiplyScalar(s*(inv?-1:1));/* flat across: its own uv */const e1=R[k][0].clone().sub(c).normalize(),e2=M.clone().cross(e1);
      const put=q=>{p.push(q.x,q.y,q.z);nn.push(M.x,M.y,M.z);const d=q.clone().sub(c);uv.push(d.dot(e1)/.6+.3,d.dot(e2)/1.8+.2);};put(c);for(let i=0;i<m;i++)put(R[k][i]);for(let i=0;i<m;i++){const a=b+1+i,e=b+1+(i+1)%m;(s>0)!==inv?I.push(b,a,e):I.push(b,e,a);}}
  const g=DK.geo(p,nn,I,uv);g.userData.uvok=1;g.userData.btn=btn;return g;};
const v3=q=>q.isVector3?q:V(...q);
/* a rounded ring, its first point at the middle of its right side */
/* q: [points along its top and bottom, along its two sides] (for buttons, folds), pf: its inner side swells so far */const sect=(w,h,r,x=0,y=0,n=3,q,pf)=>{r=Math.min(r,w/2*.999,h/2*.999);const P=[];for(const[sx,sy,a]of[[1,1,0],[-1,1,PI/2],[-1,-1,PI],[1,-1,PI*1.5]])for(let k=0;k<=n;k++){const t=a+PI/2*k/n;P.push([x+sx*(w/2-r)+r*Math.cos(t),y+sy*(h/2-r)+r*Math.sin(t)]);}if(!q&&!pf)return P;const Q=[],k1=n+1;q=q||[0,5];for(let c=0;c<4;c++){for(let k=0;k<k1;k++)Q.push(P[c*k1+k]);const a=P[c*k1+n],b=P[(c*k1+k1)%P.length],m=q[c&1];for(let k=1;k<=m;k++)Q.push([a[0]+(b[0]-a[0])*k/(m+1),a[1]+(b[1]-a[1])*k/(m+1)]);}if(pf)for(const p of Q)if(p[0]<x)p[0]-=pf*Math.max(0,1-((p[1]-y)/(h/2))**2)*Math.min(1,(x-p[0])/(w/2));return Q;};
const lath=(K,g,P,w,t,m,o={})=>{P=P.map(v3);const c=P.length>2?new THREE.CatmullRomCurve3(P,!!o.c,'centripetal'):new THREE.LineCurve3(P[0],P[1]),n=P.length>2?o.n||P.length*5:o.n||1,Wf=fn(w),Tf=fn(t),S=typeof o.side==='function'?o.side:()=>o.side||[1,0,0],R=[],T=V(0,0,0);
  for(let k=0;k<(o.c?n:n+1);k++){const u=k/n,q=c.getPointAt(u);c.getTangentAt(cl1(u,.0001,.9999),T);const s=v3(S(u)).clone();s.addScaledVector(T,-s.dot(T)).normalize();const b=T.clone().cross(s),a=Wf(u),e=Tf(u);R.push(sect(a,e,Math.min(o.r??.006,a*.49,e*.49),0,0,o.k||2).map(([x,y])=>q.clone().addScaledVector(s,x).addScaledVector(b,y)));}
  return K.put(g,loft(R,{c:o.c,u:K.rnd(),v:K.rnd()}),m,o.x||0,o.y||0,o.z||0,{gr:'r',rx:o.rx,ry:o.ry,rz:o.rz});};
/* outline O scaled in towards its middle */
const slabG=(O,t,o={})=>{const top=o.top||(()=>0),r=Math.min(o.r??.008,t*.49),n=o.n||6,cx=O.reduce((a,p)=>a+p[0],0)/O.length,cz=O.reduce((a,p)=>a+p[1],0)/O.length,IN=K0.inset(O,r),IN2=K0.inset(O,r*.3),R=[],ri=(Q,s,y)=>Q.map(([x,z])=>{const X=cx+(x-cx)*s,Z=cz+(z-cz)*s;return V(X,y+top(X,-Z),-Z);});
  for(let k=1;k<=n;k++)R.push(ri(IN,Math.pow(k/n,.85),0));R.push(ri(IN2,1,-r*.3));R.push(ri(O,1,-r));const lo=o.under;R.push(O.map(([x,z])=>V(x,(lo?0:top(x,-z))-t+r,-z)));R.push(IN2.map(([x,z])=>V(x,(lo?0:top(x,-z))-t+r*.3,-z)));R.push(IN.map(([x,z])=>V(x,(lo?0:top(x,-z))-t,-z)));
  /* its first ring closes over the middle */const c0=V(cx,top(cx,-cz),-cz);R.unshift(O.map(()=>c0.clone()));const g=loft(R,{});/* wood runs along z over the whole of it */if(o.flat!==0){const P=g.attributes.position,U=g.attributes.uv,q=o.gr==='h';for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=P.getY(i);U.setXY(i,((q?z:x)+y*.6)/.6+(o.ou||0),((q?x:z)+y*.3)/1.8+(o.ov||0));}}return g;};
const K0=SHP.kit({id:'frm',w:1,h:1},{fin:'oak',fr:'oak',hw:'steel'});
const slab=(K,g,O,t,m,x,y,z,o={})=>K.put(g,slabG(O,t,{...o,ou:K.rnd(),ov:K.rnd()}),m,x,y,z,{gr:'r',ry:o.ry,rx:o.rx,rz:o.rz});
const padG=(O,h,o={})=>{const r=Math.min(o.r??h*.45,h*.49),pf=o.puff??h*.25,cx=O.reduce((a,p)=>a+p[0],0)/O.length,cz=O.reduce((a,p)=>a+p[1],0)/O.length,n=o.n||8,R=[],ring=(Q,s,y)=>Q.map(([x,z])=>V(cx+(x-cx)*s,y,-(cz+(z-cz)*s)));const A=[];for(let k=0;k<=5;k++){const a=PI/2*k/5;A.push([r*(1-Math.sin(a)),h-r+r*Math.cos(a)]);}A.reverse();
  R.push(ring(O,.0001,h+pf-(o.sag||0)));const e=K0.inset(O,r);for(let k=1;k<n;k++){const s=k/n;R.push(ring(e,s,h+pf*Math.pow(1-s*s,.8)-(o.sag||0)*Math.pow(1-s*s,1.6)));}for(let k=A.length-1;k>=0;k--){const[i,y]=A[A.length-1-k];R.push(ring(K0.inset(O,Math.max(0,i)),1,y));}for(let k=1;k<=4;k++){const a=PI/2*k/4;R.push(ring(K0.inset(O,r*(1-Math.cos(a))),1,r-r*Math.sin(a)));}
  R.sort(()=>0);const g=loft(R,{});const P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/.6+.3,(P.getZ(i)-P.getY(i))/1.8+.2);return g;};
const pad=(K,g,O,h,m,x,y,z,o={})=>{const G=K.grp(g,x,y,z,o.rx||0,o.ry||0,o.rz||0);K.put(G,padG(O,h,o),m,0,0,0,{gr:'r'});const r=Math.min(o.r??h*.45,h*.49);if(o.pipe)for(const y of o.p1?[h-r*.3]:[h-r*.3,r*.3])K.put(G,rod(K0.inset(O,r*.28).map(([x,z])=>V(x,y,-z)),o.pr||.0048,null,{c:1,s:6,n:Math.min(120,O.length*2)}),o.pipe,0,0,0,{gr:'r'});return G;};
/* where buttons and folds go: → {disp, at} for loft */
const tuftF=T=>{const{du,dv=du,v0,v1,d}=T,k=T.k||'dia',s0=T.s0??0,rows=Math.max(1,Math.round((v1-v0)/dv)),g=v=>(v-v0)/dv,F=(s,v,L)=>{const n=Math.max(1,Math.round((L-2*s0)/du)),D=(L-2*s0)/n,a=(s-s0)/D,b=g(v),fade=ss(-.75,-.05,b)*(1-ss(rows+.05-0,rows+.75,b))*ss(-.35,.05,a)*(1-ss(n-.05,n+.35,a));if(fade<=0)return 0;const w1=.012,li=x=>Math.abs(x-Math.round(x));
     if(k==='ch'){const q=li(a),r=q*2;return fade*d*(Math.sqrt(Math.max(0,1-Math.pow(1-r,2.4)))-1);}
     let e;if(k==='sq'){e=Math.min(li(a)*D,li(b)*dv);}else{/* a fold along each side of the diamonds */const p=a+b*.5,q=a-b*.5,c=1/Math.hypot(1/D,.5/dv);e=Math.min(li(p),li(q))*c;}
     const bu=k==='sq'?Math.hypot(li(a)*D,li(b)*dv):(()=>{let m=9;const j=Math.round(b);for(const J of[j-1,j,j+1]){const A=a+(J&1?.5:0);m=Math.min(m,Math.hypot(li(A)*D,(b-J)*dv));}return m;})();
     return-fade*d*(.95*Math.exp(-(bu*bu)/(.0011+.012*D*D))+.62*Math.exp(-e/(w1*.9))*(1-.5*Math.exp(-(bu*bu)/.0006)));};
  return{rows,at:L=>{if(k==='ch')return[];const n=Math.max(1,Math.round((L-2*s0)/du)),D=(L-2*s0)/n,A=[];for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){const s=s0+(i-(k==='dia'&&j&1?.5:0))*D;if(s<s0-1e-6||s>L-s0+1e-6)continue;A.push([s,v0+j*dv]);}return A;},F};};
const tub=(K,g,C,sec,m,o={})=>{const cu=new THREE.CatmullRomCurve3(C.map(([x,z,y=0])=>V(x,y,z)),!!o.close,'centripetal',.5),L=cu.getLength(),n=o.n||Math.round(L/.05),er=o.er??.03,R=[],T=V(0,0,0),at=(u,sh=0,sc=null)=>{const q=cu.getPointAt(u);cu.getTangentAt(cl1(u,.0005,.9995),T);const w=V(T.z,0,-T.x).normalize(),S=sec(u);let P=S;if(sc!=null){const y0=Math.min(...S.map(p=>p[1])),y1=Math.max(...S.map(p=>p[1])),x0=Math.min(...S.map(p=>p[0])),x1=Math.max(...S.map(p=>p[0])),cx=(x0+x1)/2,cy=(y0+y1)/2,kx=Math.max(.05,1-2*sc/(x1-x0)),ky=Math.max(.05,1-2*sc/(y1-y0));P=S.map(([x,y])=>[cx+(x-cx)*kx,o.flatB?y1-(y1-y)*Math.max(.05,1-sc/(y1-y0))-sc*(y-y0)/(y1-y0):cy+(y-cy)*ky]);}
     return P.map(([x,y])=>q.clone().addScaledVector(w,x).addScaledVector(T,sh).add(V(0,y,0)));};
  if(!o.close&&er)for(const a of[0,.35,.7,1.05,1.32])R.push(at(0,er*(1-Math.sin(a))-er*0-er*(1-0)*0,er*(1-Math.sin(a+.25>PI/2?PI/2:a+.25))));if(!o.close&&er){for(let i=0;i<R.length;i++){const a=[0,.35,.7,1.05,1.32][i];R[i]=at(0,-er*Math.cos(a)*1,er*(1-Math.sin(a)));}}
  const N=o.close?n:n+1;for(let k=0;k<N;k++)R.push(at(k/n));if(!o.close&&er)for(const a of[1.32,1.05,.7,.35,0])R.push(at(1,er*Math.cos(a),er*(1-Math.sin(a))));
  const tf=o.tuft?tuftF(o.tuft):null,L2=L+(o.close||!er?0:2*er),ge=loft(R,{c:o.close,disp:tf?(s,v)=>tf.F(s,v,L2):o.disp,at:tf&&tf.at});K.put(g,ge,m,o.x||0,o.y||0,o.z||0,{gr:'r',ry:o.ry,rx:o.rx,rz:o.rz});
  if(o.btn!==0&&ge.userData.btn.length){const G=K.grp(g,o.x||0,o.y||0,o.z||0,o.rx||0,o.ry||0,o.rz||0),b=ball(o.br||.0105,9,6);b.scale(1,.55,1);for(const[q,nr]of ge.userData.btn){const w=K.put(G,b,o.btn||m,q.x+nr.x*.002,q.y+nr.y*.002,q.z+nr.z*.002,{gr:'r'});w.quaternion.setFromUnitVectors(V(0,1,0),nr);}}return ge;};
/* smooth 2D line through points, n steps */const bez=(P,n=24,c=false)=>new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],0)),c,'centripetal').getSpacedPoints(n).slice(0,c?-1:undefined).map(p=>[p.x,p.y]);
/* nail heads along points */const nails=(K,g,P,m,o={})=>{const C=new THREE.CatmullRomCurve3(P.map(v3),!!o.c,'centripetal'),n=Math.round(C.getLength()/(o.l||.017)),ge=new THREE.SphereGeometry(o.r||.0058,7,3,0,PI*2,0,PI/2);ge.scale(1,.6,1);const d=v3(o.d||[0,0,1]).clone().normalize();for(let i=0;i<=(o.c?n-1:n);i++){const q=K.put(g,ge,m,0,0,0,{gr:'r'});q.position.copy(C.getPointAt(i/n));q.quaternion.setFromUnitVectors(V(0,1,0),o.nd?v3(o.nd(i/n)).normalize():d);}};
const four=f=>{for(const x of[-1,1])for(const z of[-1,1])f(x,z);},two=f=>{f(-1);f(1);};
Object.assign(FRM,{V,ss,cl1,loft,lath,sect,slab,slabG,pad,padG,tub,bez,nails,four,two});}

/* ================= his legs when he sits ================= (littleHeld runs last in littleAnim; the leg curves are the wall ride's: 12s3, and the drill's: 12s7) */
{const h0=littleHeld.sh0||littleHeld,E=(x,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
 littleHeld=function(T,dt,st){const r=h0(T,dt,st),U=T.U,S=LITTLE.S,q=st.seat!==undefined?st.seat:T===TOON.av&&fp&&fp.sit&&fp.sit.key&&!fp.sit.bed&&!fp.sit.bath&&!fp.sit.wc?fp.sit.st:null;
  if(!q||!st.sit||st.dv||T.wl||q.legs===0&&!q.rock){if(T.stLeg){T.stLeg=0;if(!T.wl&&!T.drLeg&&!T.dvOn)U.uWl.value=0;}return r;}
  const t=T.t,k=Math.min(1,T.sit);
  if(q.rock){/* rolling on the rockers: about their middle, which stays at the same height */const a=.075*Math.sin(t*1.9)*k,h=q.rock-(q.fl||0),Q=E(a),c=new V3(0,h-.0*S,q.rz||0);const M=T.mov;M.position.sub(c).applyQuaternion(Q).add(c);M.position.z+=q.rock*a;M.quaternion.premultiply(Q);T.rock=a;}
  if(q.legs===0)return r;
  T.mov.updateMatrix();const Mi=T.mov.matrix.clone().invert(),Bq=T.mov.quaternion.clone().invert(),toM=p=>{const v=p.applyMatrix4(Mi);v.y+=.5*S;return v.multiplyScalar(1/S);},dirM=v=>v.applyQuaternion(Bq).normalize();
  T.stLeg=1;U.uWl.value=k;U.uUb.value.set(0,0,0);U.uHr.value=0;const fr=(q.fr??.22)+.02,fy=(q.ft||0)-(q.fl||0);
  for(let li=0;li<2;li++){const s=li?1:-1,H=LW.hip[li],sw=.5+.5*Math.sin(t*.5+li*2.2),tap=Math.max(0,Math.sin(t*(li?.31:.23)+li*2))>.86?Math.max(0,Math.sin(t*9)):0;/* now and then a foot taps */
    const N=dirM(new V3(s*.03,1,-.05-.35*tap).normalize()),Tb=dirM(new V3(s*.30,.30*tap,1));Tb.addScaledVector(N,-Tb.dot(N)).normalize();
    const b=toM(new V3((LITTLE_X0+s*.115)*S,fy+.012*0,fr+.135+.02*sw)),A=b.addScaledVector(N,.105).addScaledVector(Tb,-LW.BALL),kz=toM(new V3((LITTLE_X0+s*.115)*S,(q.sh??.45)-(q.fl||0)+.085,fr+.035));
    /* thigh along the seat, knee round its edge, shin down */
    U.uLg.value[li*3].copy(A);U.uLg.value[li*3+1].copy(kz).lerp(H,.12).addScaledVector(dirM(new V3(0,1,.2)),.018);U.uLg.value[li*3+2].copy(A).lerp(kz,.72).addScaledVector(dirM(new V3(0,0,1)),.045);
    const w=lwTurn(LW.toe[li],N,Tb);U.uLq.value[li].set(w.x,w.y,w.z,w.w);}
  return r;};littleHeld.sh0=h0;}
