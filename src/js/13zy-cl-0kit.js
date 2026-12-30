/* ---------- clothes: the kit ----------  (the manual for designers: notes/clothes.md)
   Every garment is drawn in Little's rest pose (1 tall, facing +z) and goes through his own vertex shader, so it moves with him. New here against the armour's kit (13zx-tools7):
   · every corner has a BASE (aBs): the spot on his skin it lies over. The shader takes all its weights (which arm, which leg, how far down) from the base and moves the corner itself, so cloth bends exactly like the skin under it,
     whatever its shape. aPart 1/2 shoes, 3/4 gloves, 7 head go whole; 0 = by its base; 9 = a skirt or tail (follows both legs, opens before the knee).
   · cloth is a field (a distance to his body plus room to move, sleeves and trouser legs melted on), meshed evenly and cut clean along any line: no seams that gape, edges as sharp as the pattern says. Everything else (hems, pockets,
     zips, stitches) is laid on that same field, so it lies on the cloth.
   · fabrics: one shader. A corner knows only the number of its fabric; kind, pattern and colours are uniforms: a new colour is no new mesh.
   CLO.add(garment) · CLO.kit() · CLO.dress(T,wear,dt,st) puts things on an avatar · CLO.geo(id,style) the finished mesh (kept) */
var CLO={L:{},O:[],SLOTS:['hat','face','neck','top','coat','full','bottom','socks','shoes','gloves','wrist','back'],G:new Map(),err:{}};
{
const PI=Math.PI,TAU=2*PI,S=Math.sin,C=Math.cos,ab=Math.abs,mn=Math.min,mx=Math.max,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t,hyp=(a,b=0,c=0)=>Math.sqrt(a*a+b*b+c*c);
/* ===== his body in numbers (measured from his model): round his middle (radius by height .27.. and angle, 0 = front, + to his left), the legs (middle, radius), the arms */
const TOR='32,34,40,59,85,103,110,109,98,86,75,70,70,75,94,115,126,122,103,59,43,35,33,33 64,67,73,81,91,101,107,109,105,97,94,91,93,98,106,116,122,118,104,88,79,74,67,65 83,84,84,89,96,103,108,111,108,105,103,101,104,108,113,119,121,117,109,99,94,89,86,85 91,93,94,96,99,105,110,112,110,109,107,106,108,112,117,121,124,121,114,106,103,98,95,92 97,98,100,101,102,106,110,112,111,109,108,108,110,113,117,121,124,123,117,112,109,105,102,99 100,100,101,104,104,106,109,111,109,107,106,106,107,110,114,118,120,120,117,113,111,108,104,102 102,101,102,104,104,104,107,107,106,104,103,102,103,106,109,112,114,114,113,112,112,109,106,103 101,101,102,103,105,102,103,102,101,100,98,98,98,100,102,104,106,107,107,107,110,107,104,102 98,99,100,102,103,98,97,96,96,95,93,92,91,93,94,96,98,98,99,100,106,103,101,99 94,96,98,99,100,93,92,91,92,91,90,88,86,88,89,91,91,91,91,93,99,99,97,96 88,90,92,96,96,90,88,89,90,90,88,85,83,85,86,87,87,86,85,86,92,93,91,89 81,83,87,90,91,88,88,90,91,91,88,84,82,84,86,87,86,85,82,82,86,88,84,82 73,76,79,84,87,87,90,91,92,94,90,85,82,84,86,88,86,84,82,80,80,80,77,74 64,67,71,77,84,88,94,98,102,97,91,85,82,85,88,90,92,88,85,80,76,74,69,66 56,57,62,70,79,90,99,104,103,98,92,86,84,86,90,97,102,102,95,84,73,66,60,57 43,45,49,58,70,86,100,108,107,101,92,85,82,85,93,102,107,105,95,80,66,55,48,44 27,28,31,38,52,72,90,100,102,96,88,80,78,80,87,95,100,98,85,67,49,37,30,27 39,37,37,38,40,45,59,77,87,85,78,72,70,72,77,82,85,84,78,70,61,54,47,42',LEGS=[[[-0.126,-0.1011,0.0242],[-0.1261,-0.1029,0.0327],[-0.1265,-0.0972,0.0333],[-0.1261,-0.0917,0.0339],[-0.1247,-0.0876,0.0352],[-0.1211,-0.0854,0.0373],[-0.1154,-0.0838,0.0396],[-0.0993,-0.0795,0.0492]],[[0.0659,-0.027,0.0244],[0.0671,-0.0278,0.0322],[0.067,-0.0269,0.0328],[0.0662,-0.0271,0.0334],[0.0643,-0.0296,0.0348],[0.0595,-0.0344,0.037],[0.0521,-0.0412,0.0397],[0.0387,-0.0487,0.0465]]],ARM=[[-0.0017, -0.0009, 0.0334], [-0.0001, 0.0013, 0.0329], [0.0012, 0.0023, 0.0319], [0.0025, 0.0028, 0.0309], [0.0031, 0.0033, 0.0299], [0.0038, 0.003, 0.029], [0.0041, 0.0031, 0.028], [0.0039, 0.0033, 0.0273], [0.0044, 0.0022, 0.026]];
const TX=-.03,TZ=-.045,X0=-.0255,S0=[-.135,.548,-.095],W0=[-.222,.395,-.143],AV=W0.map((v,i)=>v-S0[i]),AL=hyp(...AV),AD=AV.map(v=>v/AL),HC=[-.046,.8,-.077];
/* across his arm: AX points out and up from his body, AZ forward */const AX=(()=>{const v=[AD[1],-AD[0],0],l=-hyp(...v);return v.map(q=>q/l*-1);})(),AZ=[AX[1]*AD[2]-AX[2]*AD[1],AX[2]*AD[0]-AX[0]*AD[2],AX[0]*AD[1]-AX[1]*AD[0]];
const YA=.27,YB=.61,NY=85,NA=96,RT=(()=>{const R=TOR.split(' ').map(r=>r.split(',').map(v=>v/1000)),o=new Float32Array((NY+1)*NA),cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),n=R.length,row=(r,x)=>{const i=x|0,t=x-i,q=k=>R[r][(i+k+24)%24];return cr(q(-1),q(0),q(1),q(2),t);};
  for(let i=0;i<=NY;i++){const y=i/NY*(n-1),j=mn(n-2,y|0),t=y-j;for(let k=0;k<NA;k++){const x=k/4;o[i*NA+k]=cr(row(mx(0,j-1),x),row(j,x),row(j+1,x),row(mn(n-1,j+2),x),t);}}return o;})();
/* his skin round the middle */const torR=(y,a)=>{const u=cl((y-YA)/(YB-YA))*NY,i=mn(NY-1,u|0),t=u-i;let v=a/TAU*NA;v-=Math.floor(v/NA)*NA;const j=v|0,w=v-j,j2=(j+1)%NA,A=RT[i*NA+j%NA]*(1-w)+RT[i*NA+j2]*w,B=RT[i*NA+NA+j%NA]*(1-w)+RT[i*NA+NA+j2]*w;return A+(B-A)*t;};
const legAt=(sd,y)=>{const L=LEGS[sd<0?0:1],u=cl((y-.12)/.02,0,7),i=mn(6,u|0),t=u-i,a=L[i],b=L[i+1];return[mix(a[0],b[0],t),mix(a[1],b[1],t),y>.24?.0385:mx(.031,mix(a[2],b[2],t))];};
const armR=t=>.031;
/* a point against his right arm (his left is its mirror): [t 0 shoulder .. 1 wrist, across x, across z] */const toArm=(x,y,z)=>{if(x>X0)x=2*X0-x;const a=x-S0[0],b=y-S0[1],c=z-S0[2];return[(a*AD[0]+b*AD[1]+c*AD[2])/AL,a*AX[0]+b*AX[1]+c*AX[2],a*AZ[0]+b*AZ[1]+c*AZ[2]];};
const fromArm=(sd,t,q,r)=>{const u=C(q)*r,w=S(q)*r,p=[0,1,2].map(i=>S0[i]+AD[i]*AL*t+AX[i]*u+AZ[i]*w);if(sd>0)p[0]=2*X0-p[0];return p;};
const smin=(a,b,k)=>{const h=mx(k-ab(a-b),0)/k;return mn(a,b)-h*h*k*.25;};
/* the spot on his skin under a point: what the shader takes its weights from */
const armD=(x,y,z)=>{const q=toArm(x,y,z),t=cl(q[0],-.05,1.1);return[hyp(q[1],q[2],(q[0]-t)*AL)-.031,q];};
const baseOf=(x,y,z)=>{const a=Math.atan2(x-TX,z-TZ),r=hyp(x-TX,z-TZ);if(y<.262){const sd=x<-.028?-1:1,L=legAt(sd,y),dx=x-L[0],dz=z-L[1],l=hyp(dx,dz)||1,q=mn(l,L[2]);return[L[0]+dx/l*q,y,L[1]+dz/l*q,sd];}
  const[dA,q]=armD(x,y,z),dT=r-torR(y,a),k=q[0]<-.05?0:ss(-.010,.014,dT-dA)*ss(.02,.12,q[0]+.08),R=mn(r,torR(y,a)*.985);let bx=TX+S(a)*R,bz=TZ+C(a)*R,by=y;if(k>0){const l=hyp(q[1],q[2])||1,e=mn(l,.031),b=fromArm(x>X0?1:-1,mn(q[0],1.02),Math.atan2(q[2],q[1]),e);bx+=(b[0]-bx)*k;by+=(b[1]-by)*k;bz+=(b[2]-bz)*k;}return[bx,mn(by,.592),bz,0];};

/* how much a spot of cloth goes with the arm: soft across the armpit, so it stretches like a web there instead of tearing */
const armW=(x,y,z)=>{if(y<.262&&ab(x-X0)<.13)return 0;const q=toArm(x,y,z),t=q[0];if(t<=0||t>1.6)return 0;const r=hyp(q[1],q[2]);if(r>.17)return 0;const dT=hyp(x-TX,z-TZ)-torR(mx(.3,y),Math.atan2(x-TX,z-TZ));return ss(0,.26,t)*ss(-.022,.020,dT-(r-.031));};
/* ===== fabrics ===== */
const KINDS=['smooth','cotton','jersey','denim','twill','corduroy','knit','cable','tweed','flannel','satin','velvet','leather','suede','canvas','fleece','fur','straw','felt','rubber','sequin','lace','rib','metal','stitch','patent','quilt','cord','wood','glow','terry','glass','seam','mesh','teeth','feather'];
const PATS=['none','stripes','pin','gingham','tartan','dots','argyle','herring','flowers','palms','stars','camo','fairisle','tiedye','blocks','checker','hounds','zigzag','hearts','leopard','fade','pane','confetti','bands','waves','paisley','bricks','zebra'];
/* a colour is a number of the garment's colours (c[0] ..), '#rrggbb', or made from others: K.mix, K.shade */
const colOf=(q,cols)=>{if(q==null)return'#808080';if(typeof q==='string')return q;if(q.i!=null)return cols[q.i]||cols[0];const a=new THREE.Color(colOf(q.a,cols)),b=new THREE.Color(colOf(q.b,cols));a.convertLinearToSRGB();b.convertLinearToSRGB();a.lerp(b,q.t);a.convertSRGBToLinear();return'#'+a.getHexString();};
const pack=h=>parseInt(h.slice(1),16);
CLO.col=colOf;
/* ===== the kit: one for each garment while it's drawn ===== */
CLO.kit=()=>{
  const pos=[],nor=[],bs=[],ps=[],uv=[],fx=[],idx=[],ii=[],inn=[],FB=[],fk=new Map();let ride={part:0,side:0},swf=null,M=new THREE.Matrix4(),F=null,net=null,inkOn=1;
  const K=tkKit(5);K.fabs=FB;K.X0=X0;K.HC=HC;K.TC=[TX,0,TZ];K.AL=AL;K.ss=ss;K.mixn=mix;K.cl=cl;
  K.mix=(a,b,t=.5)=>({a,b,t});K.shade=(a,t)=>({a,b:t<0?'#000000':'#ffffff',t:ab(t)});
  /* a fabric. o: pat, c2, c3, s (size of the pattern), a (its angle), k (its share, 0..1), q (extra), cr crumpled 0..1, w worn 0..1, sc weave size */
  K.fab=(kind,c,o={})=>{const j=JSON.stringify([kind,c,o]);let f=fk.get(j);if(!f){const k=KINDS.indexOf(kind),p=PATS.indexOf(o.pat||'none');if(k<0||p<0)console.error('clothes: no fabric '+kind+' / '+o.pat);f={i:FB.length,k:mx(0,k),p:mx(0,p),c,c2:o.c2??K.shade(c,-.25),c3:o.c3??K.shade(c,.4),s:o.s??.03,a:o.a??0,kk:o.k??.5,q:o.q??0,cr:o.cr??.35,w:o.w??0,sc:o.sc??1};fk.set(j,f);FB.push(f);if(FB.length>24)console.error('clothes: more than 24 fabrics');}return f;};
  const add=(p,n,b,u,v,f,sh,sw,pt=ride.part,sd=null)=>{pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);bs.push(b[0],b[1],b[2]);ps.push(pt,sd??(ride.side||b[3]||0));uv.push(u,v);fx.push(f.i,sh,sw,pt===0?armW(p[0],p[1],p[2]):0);inn.push(n[0],n[1],n[2]);return pos.length/3-1;};
  const base=p=>ride.part===0?baseOf(p[0],p[1],p[2]):[p[0],p[1],p[2],ride.side];
  /* ---- where things are drawn ---- */
  const _q=new THREE.Quaternion(),_e=new THREE.Euler(),sv=v=>Array.isArray(v)?new V3(...v):new V3(v,v,v);
  K.at=(x,y,z,f,rx=0,ry=0,rz=0,s=1)=>{const m=M.clone();_e.set(rx,ry,rz,'ZYX');M.multiply(new THREE.Matrix4().compose(new V3(x,y,z),_q.setFromEuler(_e),sv(s)));f();M=m;};
  K.round=(n,f,a0=0)=>{for(let i=0;i<n;i++)K.at(0,0,0,()=>f(i),0,a0+i/n*TAU,0);};
  K.along=(p,d,f,spin=0,s=1)=>{const m=M.clone();M.multiply(new THREE.Matrix4().compose(new V3(...p),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(...d).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),spin)),sv(s)));f();M=m;};
  /* what the pieces drawn in f ride on: 1/2 his right/left shoe, 3/4 his right/left glove, 7 head, 9 skirt, 0 the skin under them (side ±1: that leg) */
  K.ride=(part,f,side=0)=>{const r=ride;ride={part,side:side||(part===1?-1:part===2?1:0)};f();ride=r;};
  K.head=f=>K.ride(7,()=>K.at(...HC,f));
  /* how much what's drawn in f hangs and swings: a number or g(p) → 0..1 */K.sway=(g,f)=>{const s=swf;swf=typeof g==='function'?g:()=>g;f();swf=s;};
  K.noink=f=>{const q=inkOn;inkOn=0;f();inkOn=q;};
  const toW=p=>{const v=new V3(p[0],p[1],p[2]).applyMatrix4(M);return[v.x,v.y,v.z];};
  /* every shape of tkKit (tube, ring, lathe, ball, box, cut, sheet, loft) ends here. o.cr crease angle, o.uv, o.sh light/dark per point, o.ink 0 */
  K.raw=(P,FF,f,o={})=>{if(f.i==null){console.error('clothes: a shape without a fabric (K.fab)');return K;}const flip=M.determinant()<0,V=P.map(toW),key=new Map(),W=new Int32Array(V.length),nw=[];V.forEach((v,i)=>{const k=Math.round(v[0]*2e4)+','+Math.round(v[1]*2e4)+','+Math.round(v[2]*2e4);let j=key.get(k);if(j===undefined){key.set(k,j=nw.length);nw.push([0,0,0]);}W[i]=j;});
    const T=[],adj=nw.map(()=>[]);for(const f0 of FF){const q=flip?[...f0].reverse():f0;for(let k=1;k<q.length-1;k++){const a=q[0],b=q[k],c=q[k+1];if(W[a]===W[b]||W[b]===W[c]||W[a]===W[c])continue;const A=V[a],B=V[b],D=V[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hyp(nx,ny,nz);if(l<1e-12)continue;const t={v:[a,b,c],n:[nx/l,ny/l,nz/l],l};T.push(t);for(const e of t.v){const w=W[e],m=nw[w];adj[w].push(t);m[0]+=nx;m[1]+=ny;m[2]+=nz;}}}
    const cr=C((o.cr??38)*PI/180),seen=new Map();for(const t of T){const tri=t.v.map(a=>{let x=0,y=0,z=0;for(const q of adj[W[a]])if(q.n[0]*t.n[0]+q.n[1]*t.n[1]+q.n[2]*t.n[2]>cr){x+=q.n[0]*q.l;y+=q.n[1]*q.l;z+=q.n[2]*q.l;}const l=hyp(x,y,z)||1;x/=l;y/=l;z/=l;const k=a+'|'+Math.round(x*50)+'|'+Math.round(y*50)+'|'+Math.round(z*50);let j=seen.get(k);
        if(j===undefined){const v=V[a],u=o.uv?o.uv(P[a],a):[P[a][0]+P[a][2],P[a][1]],m=nw[W[a]],L=hyp(...m)||1;j=add(v,[x,y,z],o.bs?o.bs(v):base(v),u[0],u[1],f,o.sh?o.sh(P[a],a):1,o.sw?o.sw(P[a],a):swf?swf(v):0);inn[j*3]=m[0]/L;inn[j*3+1]=m[1]/L;inn[j*3+2]=m[2]/L;seen.set(k,j);}return j;});idx.push(...tri);if(o.ink!==0&&inkOn)ii.push(...tri);}return K;};

  /* ===== cloth: the field ===== */
  /* K.cloth({top:{ease}, arm:{w}, leg:{w}, folds, h, y0, y1, t1}) : what the cloth's shape is. ease(y,a) room round his middle, w(t,q) room round the arm (t 0..1.1 along it, q round it: 0 outside, + forward), leg.w(y,q,side) round a leg */
  K.cloth=o=>{const fn=v=>typeof v==='function'?v:()=>v,e=o.top?fn(o.top.ease??.012):null,w=o.arm?fn(o.arm.w??.012):null,lw=o.leg?fn(o.leg.w??.010):null,fo=o.folds,yb=o.leg?.262:-1,k0=o.k??.03;
    const f=(x,y,z)=>{let d=9;if(e){const dx=x-TX,dz=z-TZ,a=Math.atan2(dx,dz);d=hyp(dx,dz)-torR(mx(y,o.leg?.27:.30),a)-e(y,a);if(y>.60)d+=(y-.60)*.4;if(yb>0&&y<yb+.02){const q=yb-y;d=q>-.02?mx(d,q)+(d>-.03&&q>-.03?hyp(mx(0,d+.02),mx(0,q+.02))-mx(d+.02,q+.02,0):0):d;}}
      if(w){const q=toArm(x,y,z),t=cl(q[0],-.10,1.25),A=hyp(q[1],q[2],(q[0]-t)*AL)-armR(t)-w(t,Math.atan2(q[2],q[1]));d=d>8?A:smin(d,A,mix(k0,.004,ss(.12,.45,q[0])));}
      if(lw&&y<.31){const l=sd=>{const L=legAt(sd,y),dx=x-L[0],dz=z-L[1];let v=hyp(dx,dz)-L[2]-lw(y,Math.atan2(dx,dz),sd);const g=(-.028-x)*sd+.0035;/* the legs never melt together below the fork */v=mx(v,g*ss(.262,.245,y)+(-1)*(1-ss(.262,.245,y)));if(y>.295)v=mx(v,y-.295);return v;};const A=mn(l(-1),l(1));d=d>8?A:smin(d,A,.022);}
      return fo?d-fo(x,y,z):d;};F=f;net=null;K.F=f;K.fo=fo;K.fopt=o;return K;};
  const grad=(p,h=.0024)=>{const x=p[0],y=p[1],z=p[2],q=F(x+h,y-h,z-h),r=F(x-h,y-h,z+h),s=F(x-h,y+h,z-h),t=F(x+h,y+h,z+h),a=q-r-s+t,b=s+t-q-r,c=r+t-q-s,l=Math.sqrt(a*a+b*b+c*c)||1;grad.d=(q+r+s+t)/4;return[a/l,b/l,c/l];};K.nor=grad;
  /* onto the cloth, off above it */const proj=(p,off=0,it=3)=>{let q=[p[0],p[1],p[2]],n=null;for(let i=0;i<it;i++){n=grad(q);const d=grad.d-off;q=[q[0]-n[0]*d,q[1]-n[1]*d,q[2]-n[2]*d];if(ab(d)<2e-5)break;}return{p:q,n};};K.proj=proj;
  /* its even mesh (surface nets) */
  const mesh=()=>{if(net)return net;const o=K.fopt,h=o.h||.0112,y0=(o.y0??.10)-h,y1=(o.y1??.61)+h,t1=(o.t1??1)+.06,arm=!!o.arm,R=o.rad??.19,ax=arm?S0[0]+AV[0]*mx(0,t1)-.075-(o.armw||0):TX-R,x0=arm?mn(ax,TX-R):TX-R,x1=arm?mx(2*X0-ax,TX+R):TX+R,z0=mn(TZ-R,arm?S0[2]+AV[2]*mx(0,t1)-.07:9),z1=TZ+R*.92,nx=Math.ceil((x1-x0)/h)+1,ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1,D=new Float32Array(nx*ny*nz),at=(i,j,k)=>(j*nz+k)*nx+i;
    /* every second place first; the rest only where the cloth is near */const far=h*1.95;for(let j=0;j<ny;j+=2)for(let k=0;k<nz;k+=2)for(let i=0;i<nx;i+=2)D[at(i,j,k)]=F(x0+i*h,y0+j*h,z0+k*h);
    for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){if(!(i&1)&&!(j&1)&&!(k&1))continue;const v=D[at(i&~1,j&~1,k&~1)];D[at(i,j,k)]=ab(v)>far?v:F(x0+i*h,y0+j*h,z0+k*h);}
    const id=new Int32Array(nx*ny*nz).fill(-1),P=[],Q=[];
    for(let j=0;j<ny-1;j++)for(let k=0;k<nz-1;k++)for(let i=0;i<nx-1;i++){let m=0;const c=[];for(let e=0;e<8;e++){const v=D[at(i+(e&1),j+(e>>1&1),k+(e>>2))];c.push(v);if(v<0)m++;}if(!m||m===8)continue;let sx=0,sy=0,sz=0,n=0;for(let e=0;e<8;e++)for(const b of[1,2,4]){if(e&b)continue;const u=c[e],v=c[e|b];if(u<0===v<0)continue;const t=u/(u-v);sx+=(e&1)+(b===1?t:0);sy+=(e>>1&1)+(b===2?t:0);sz+=(e>>2)+(b===4?t:0);n++;}
      id[at(i,j,k)]=P.length;P.push([x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h]);}
    for(let j=1;j<ny-1;j++)for(let k=1;k<nz-1;k++)for(let i=1;i<nx-1;i++){const v=D[at(i,j,k)]<0;let w=D[at(i+1,j,k)]<0;if(v!==w){const q=[id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)]];if(!v)q.reverse();Q.push(q);}w=D[at(i,j+1,k)]<0;if(v!==w){const q=[id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)]];if(!v)q.reverse();Q.push(q);}w=D[at(i,j,k+1)]<0;if(v!==w){const q=[id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)]];if(!v)q.reverse();Q.push(q);}}
    const V=P.map(p=>proj(p,0,1));return net={V,Q};};
  /* which part of him a spot of cloth belongs to: 0 middle, ±1 arm (−1 his right), ±2 leg */
  const reg=(x,y,z)=>{const o=K.fopt;if(o.leg&&y<.262)return x<-.028?-2:2;if(o.arm){const q=toArm(x,y,z),dT=hyp(x-TX,z-TZ)-torR(y,Math.atan2(x-TX,z-TZ)),dA=hyp(q[1],q[2])-.031;if(q[0]>.02&&dA<dT)return x<X0?-1:1;}return 0;};K.reg=reg;
  /* flat places on the cloth for weave and pattern, in his heights: x round, y up (or up the arm) */
  const cuv=(p,r)=>{if(ab(r)===1){const q=toArm(...p);return[Math.atan2(q[2],q[1])*.045,.55-q[0]*AL];}if(ab(r)===2){const L=legAt(r,p[1]);return[Math.atan2(p[0]-L[0],p[2]-L[1])*.045+(r<0?-.095:.095),p[1]];}return[Math.atan2(p[0]-TX,p[2]-TZ)*.118,p[1]];};const PER=r=>(r?.045:.118)*TAU;
  /* cut a piece out of the cloth. clip: functions of a point (x,y,z), kept where > 0; the edges come back as loops [{p,n,t (into the cloth)}], one list for each clip. off lifts it (a yoke, a patch), th turns its edges down that far */
  K.panel=(f,clip,o={})=>{const{V,Q}=mesh(),L=V.map((v,i)=>({p:v.p,n:v.n,i})),ek=new Map(),E=clip.map(()=>[]),polys=[];let nid=L.length;
    const val=clip.map(()=>[]),vv=(k,a)=>{let v=val[k][a.i];if(v===undefined){v=clip[k](a.p[0],a.p[1],a.p[2]);if(ab(v)<1e-6)v=1e-6;val[k][a.i]=v;}return v;};
    const cutE=(k,a,b)=>{const key=(mn(a.i,b.i)*262144+mx(a.i,b.i))*8+k;let v=ek.get(key);if(!v){let x=vv(k,a),y=vv(k,b),A=a.p,B=b.p,t=x/(x-y),p=null;p=[mix(A[0],B[0],t),mix(A[1],B[1],t),mix(A[2],B[2],t)];const m=clip[k](...p);/* one more step for curved lines */if(ab(m)>1e-5){if(m>0===x>0){const s=m/(m-y);p=[mix(p[0],B[0],s),mix(p[1],B[1],s),mix(p[2],B[2],s)];}else{const s=x/(x-m);p=[mix(A[0],p[0],s),mix(A[1],p[1],s),mix(A[2],p[2],s)];}}const q=proj(p,0,1);v={p:q.p,n:q.n,i:nid++};ek.set(key,v);for(let j=0;j<=k;j++)val[j][v.i]=1e-6;}return v;};
    for(const q of Q)for(const t of[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){if(t[0]<0||t[1]<0||t[2]<0)continue;let G=t.map(i=>({v:L[i],e:-1}));for(let k=0;k<clip.length&&G.length>2;k++){const R=[];const n=G.length;let any=0;for(let i=0;i<n;i++)if(vv(k,G[i].v)>0)any++;if(any===n)continue;if(!any){G=[];break;}for(let i=0;i<n;i++){const a=G[i],b=G[(i+1)%n],x=vv(k,a.v)>0,y=vv(k,b.v)>0;if(x)R.push(x&&!y?{v:a.v,e:a.e}:a);if(x!==y)R.push({v:cutE(k,a.v,b.v),e:x?k:a.e});}G=R;}
      if(G.length<3)continue;polys.push(G);for(let i=0;i<G.length;i++)if(G[i].e>=0&&G[i].v!==G[(i+1)%G.length].v)E[G[i].e].push([G[i].v,G[(i+1)%G.length].v]);}
    const seen=new Map(),off=o.off||0,sh=o.sh,emit=(v,r,u,inside)=>{const k=o.uv?v.i+'|'+Math.round(u[0]*4e3)+'|'+Math.round(u[1]*4e3)+(inside?'i':''):v.i*64+(r+2)*6+(u[2]||0)+1+inside*32;let j=seen.get(k);if(j===undefined){const d=inside?off-(o.th||.004):off,s=inside?-1:1,p=[v.p[0]+v.n[0]*d,v.p[1]+v.n[1]*d,v.p[2]+v.n[2]*d],b=v.b||(v.b=base(v.p));let fo=1;if(K.fo&&!inside){const h=K.fo(...v.p);fo=1+cl(h*55,-.30,.12);}j=add(p,[v.n[0]*s,v.n[1]*s,v.n[2]*s],b,u[0],u[1],inside?o.lining:f,(sh?sh(...v.p):1)*(inside?.62:fo),swf?swf(v.p):0,ride.part,b[3]);seen.set(k,j);}return j;};
    for(const G of polys){const n=G.length;let cx=0,cy=0,cz=0;for(const g of G){cx+=g.v.p[0]/n;cy+=g.v.p[1]/n;cz+=g.v.p[2]/n;}const r=o.uvr??reg(cx,cy,cz),c0=(o.uv||cuv)([cx,cy,cz],r),U=G.map(g=>{const u=(o.uv||cuv)(g.v.p,r);if(!o.uv){const P=PER(r);const w=Math.round((u[0]-c0[0])/P);u[0]-=w*P;u[2]=w;}return u;}),J=G.map((g,i)=>emit(g.v,r,U[i],0));for(let i=1;i<n-1;i++){idx.push(J[0],J[i],J[i+1]);if(o.ink!==0&&inkOn)ii.push(J[0],J[i],J[i+1]);}
      if(o.lining&&G.some(g=>{const l=o.lind??.045;for(let k=0;k<clip.length;k++)if(vv(k,g.v)<l)return true;return false;})){const I=G.map((g,i)=>emit(g.v,r,U[i],1));for(let i=1;i<n-1;i++)idx.push(I[0],I[i+1],I[i]);}}
    /* the cut lines, chained */const out=E.map((e,k)=>chain(e,clip[k]));if(off&&o.edge!==0)for(const LL of out)for(const l of LL)K.band(l,[[.0004,off],[-.0010,off*.55],[-.0004,-.001]],f,{ink:0});return out;};
  const chain=(e,c)=>{const nx=new Map(),inc=new Set();for(const[a,b]of e){nx.set(a.i,[a,b]);inc.add(b.i);}const R=[];const st=[...nx.keys()].filter(k=>!inc.has(k));while(nx.size){const k0=st.length?st.pop():nx.keys().next().value;if(!nx.has(k0))continue;const L=[];let k=k0,last=null;while(nx.has(k)){const[a,b]=nx.get(k);nx.delete(k);L.push(a.p);last=b;k=b.i;}const loop=k===k0;if(!loop)L.push(last.p);let len=0;for(let i=1;i<L.length;i++)len+=hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1],L[i][2]-L[i-1][2]);if(len<.02)continue;
      R.push(K.smooth(L,loop,c));}return R.sort((a,b)=>b.len-a.len);};
  /* even steps along a line on the cloth; c: the pattern's line it has to stay on */
  K.smooth=(L,loop,c,step=.0125)=>{let P=L;if(loop)P=[...L,L[0]];const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));const len=D[D.length-1],n=mx(loop?8:2,Math.round(len/step));let out=[],j=0;for(let i=0;i<(loop?n:n+1);i++){const s=len*i/n;while(j<D.length-2&&D[j+1]<s)j++;const t=(s-D[j])/mx(1e-9,D[j+1]-D[j]);out.push([0,1,2].map(q=>mix(P[j][q],P[j+1][q],t)));}
    const m=out.length;for(let k=0;k<2;k++)out=out.map((p,i)=>{if(!loop&&(i===0||i===m-1))return p;const a=out[(i-1+m)%m],b=out[(i+1)%m];return[0,1,2].map(q=>(a[q]+2*p[q]+b[q])/4);});
    const pts=out.map(p=>{let q=proj(p,0,3),t=null;if(c){for(let k=0;k<2;k++){const h=.002,g=[c(q.p[0]+h,q.p[1],q.p[2])-c(q.p[0]-h,q.p[1],q.p[2]),c(q.p[0],q.p[1]+h,q.p[2])-c(q.p[0],q.p[1]-h,q.p[2]),c(q.p[0],q.p[1],q.p[2]+h)-c(q.p[0],q.p[1],q.p[2]-h)].map(v=>v/(2*h)),d=g[0]*q.n[0]+g[1]*q.n[1]+g[2]*q.n[2];t=g.map((v,i)=>v-q.n[i]*d);const l2=t[0]*t[0]+t[1]*t[1]+t[2]*t[2]||1,v=cl(c(...q.p)/l2,-.006,.006);q=proj([q.p[0]-t[0]*v,q.p[1]-t[1]*v,q.p[2]-t[2]*v],0,2);const l=Math.sqrt(l2);t=t.map(v=>v/l);}}return{p:q.p,n:q.n,t};});
    /* without a pattern line: into the cloth = to the left of the way it runs */pts.forEach((q,i)=>{const a=pts[loop?(i-1+m)%m:mx(0,i-1)].p,b=pts[loop?(i+1)%m:mn(m-1,i+1)].p,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hyp(...d)||1;q.d=d.map(v=>v/l);if(!q.t){const n=q.n;q.t=[n[1]*q.d[2]-n[2]*q.d[1],n[2]*q.d[0]-n[0]*q.d[2],n[0]*q.d[1]-n[1]*q.d[0]];}});
    pts.loop=loop;pts.len=len;return pts;};
  /* a strip along an edge or line. pf = its section: [[s into the cloth (− = beyond the edge), h above it], ..] from the inside of the cloth outwards and round. Ribbed collars, cuffs, hems, waistbands, piping */
  K.band=(L,pf,f,o={})=>{const n=L.length,m=pf.length,P=[],Fc=[],U=[],Sh=[],st=L.len/(L.loop?n:n-1);let w=0;const wy=pf.map((q,i)=>i?w+=hyp(q[0]-pf[i-1][0],q[1]-pf[i-1][1]):0);for(let i=0;i<=(L.loop?n:n-1);i++){const q=L[i%n];pf.forEach(([s,h],j)=>{const k=o.f?o.f(i/(L.loop?n:n-1),j):1;s*=o.fs?k:1;h*=o.fh?k:1;let p;if(s>.0015){const r=proj([q.p[0]+q.t[0]*s,q.p[1]+q.t[1]*s,q.p[2]+q.t[2]*s],0,2);p=r.p.map((v,a)=>v+r.n[a]*h);}else{const b=o.bend||0;p=q.p.map((v,a)=>v+q.t[a]*s+q.n[a]*(h+b*s*s));}P.push(p);U.push([i*st,wy[j]]);});}
    const N=L.loop?n:n-1;for(let i=0;i<N;i++)for(let j=0;j<m-1;j++){const a=i*m+j;Fc.push([a,a+1,a+m+1,a+m]);}/* outside out */{const a=P[0],b=P[1],c=P[m],q=L[0];let s=0;for(let j=0;j<m-1;j++){const A=P[j],B=P[j+1],D=P[m+j],x=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],y=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],nn=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],mid=[0,1].map(e=>pf.reduce((z,r)=>z+r[e],0)/m),e=[(pf[j][0]+pf[j+1][0])/2-mid[0],(pf[j][1]+pf[j+1][1])/2-mid[1]+(m<4?1e-3:0)];s+=nn[0]*(q.t[0]*e[0]+q.n[0]*e[1])+nn[1]*(q.t[1]*e[0]+q.n[1]*e[1])+nn[2]*(q.t[2]*e[0]+q.n[2]*e[1]);}if(s<0)for(const x of Fc)x.reverse();}
    if(!L.loop&&m>3&&o.ends!==0)for(const e of[0,N]){const c=[...Array(m)].map((_,j)=>e*m+j);Fc.push(e?c:c.reverse());}
    const M0=M;M=new THREE.Matrix4();const wb=o.edgeBase===0?null:new Map();K.raw(P,Fc,f,{cr:o.cr??50,uv:o.uv?(p,i)=>o.uv(U[i][0],U[i][1]):(p,i)=>U[i],ink:o.ink,sh:o.sh?(p,i)=>o.sh(...U[i]):o.shade!=null?()=>o.shade:null,...(ride.part===0?{bs:p=>baseOf(...p)}:{})});M=M0;return K;};
  /* ready-made sections: a turned hem w wide · a ribbed or bound edge that stands e beyond the cut */
  K.hem=(L,f,o={})=>{const w=o.w??.013,h=o.h??.0016,th=o.th??.004;for(const l of [].concat(L[0]&&L[0].p?[L]:L)){K.band(l,[[w,-th-.001],[.002,-th-.0006],[-.0016,-th*.5],[-.0012,h*.6],[.0008,h],[w*.96,h],[w+.0006,-.0006]],f,o);if(o.st!==0)K.stitch(l,{s:w*.72,h:h+.0004,c:o.stc,n:o.sn});}};
  K.rib=(L,f,o={})=>{const e=o.e??.016,h=o.h??.0035,th=o.th??.003,g=o.in??.003;for(const l of [].concat(L[0]&&L[0].p?[L]:L)){K.band(l,[[g+.002,-th-.001],[-e*.5,-th],[-e+.001,-th*.6],[-e-.001,h*.3],[-e+.002,h],[-e*.5,h*1.15],[g*.4,h*.9],[g+.0015,-.0008]],f,{uv:(x,y)=>[x,y],...o});}};
  /* stitches along a line, s into the cloth from it: dashes of thread */
  const thread={};K.stitch=(L,o={})=>{if(L[0]&&!L[0].p){L.forEach(l=>K.stitch(l,o));return;}if(!L.length)return;const c=o.c??K.stc??'#f2e6c8',f=K.fab('stitch',c,{s:o.d??.0075,cr:0}),w=o.w??.0011,h=o.h??.0009;for(let k=0;k<(o.n||1);k++){const s=(o.s??0)+k*(o.gap??.0045);K.band(L,[[s+w,h],[s-w,h]],f,{ink:0,uv:(x,y)=>[x,y/w-1],cr:80});}};
  /* ---- a spot on the cloth: {p,n,e1 (round, to his left),e2 (up)} ---- */
  const frame=(q,up)=>{const n=q.n,d=up[0]*n[0]+up[1]*n[1]+up[2]*n[2],e2=up.map((v,i)=>v-n[i]*d),l=hyp(...e2)||1;for(let i=0;i<3;i++)e2[i]/=l;return{p:q.p,n,e2,e1:[e2[1]*n[2]-e2[2]*n[1],e2[2]*n[0]-e2[0]*n[2],e2[0]*n[1]-e2[1]*n[0]]};};
  const cast=(c,d,r)=>{let q=[c[0]+d[0]*r,c[1]+d[1]*r,c[2]+d[2]*r];for(let i=0;i<12;i++){const v=F(...q);q=[q[0]+d[0]*-v,q[1]+d[1]*-v,q[2]+d[2]*-v];if(ab(v)<1e-5)break;}return{p:q,n:grad(q)};};
  K.spot=(y,a)=>frame(cast([TX,y,TZ],[S(a),0,C(a)],torR(mx(.3,y),a)+.01),[0,1,0]);
  K.armSpot=(sd,t,q)=>{const c=fromArm(sd,t,0,0),e=fromArm(sd,t,q,1);return frame(cast(c,[e[0]-c[0],e[1]-c[1],e[2]-c[2]],.04),[-AD[0]*(sd>0?-1:1),-AD[1],-AD[2]]);};
  K.legSpot=(sd,y,a)=>{const L=legAt(sd,y);return frame(cast([L[0],y,L[1]],[S(a),0,C(a)],.045),[0,1,0]);};
  /* draw there: +z out of the cloth, +y up, +x to his left */K.on=(s,f,h=0,rz=0,k=1)=>{const m=M.clone();M.multiply(new THREE.Matrix4().makeBasis(new V3(...s.e1),new V3(...s.e2),new V3(...s.n)).setPosition(s.p[0]+s.n[0]*h,s.p[1]+s.n[1]*h,s.p[2]+s.n[2]*h));K.at(0,0,0,f,0,0,rz,k);M=m;};
  /* a place x to his left and y up from a spot, on the cloth */const laid=(s,x,y,h=0)=>{const q=proj([0,1,2].map(i=>s.p[i]+s.e1[i]*x+s.e2[i]*y),0,4);return{p:q.p.map((v,i)=>v+q.n[i]*h),n:q.n};};K.laid=laid;
  /* a line drawn on the cloth from a spot: [[x,y],..] */K.line=(s,P,o={})=>{const L=[];for(let i=0;i<P.length-(o.loop?0:1);i++){const a=P[i],b=P[(i+1)%P.length],n=mx(1,Math.round(hyp(b[0]-a[0],b[1]-a[1])/.008));for(let k=0;k<n;k++)L.push(laid(s,mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)).p);}if(!o.loop){const e=P[P.length-1];L.push(laid(s,e[0],e[1]).p);}return K.smooth(L,!!o.loop,null,o.step||.008);};
  /* a flat piece laid on the cloth (pocket, patch, flap, label, badge): rows from the bottom (v 0) to the top (v 1): row(v) → [x left end, x right end, y]. th thick, off above the cloth, puff rounder in its middle */
  K.patch=(s,row,f,o={})=>{const nu=o.nu||6,nv=o.nv||5,th=o.th??.003,off=o.off||0,P=[],U=[],Fc=[],m=nu+1,ring=[];for(let j=0;j<=nv;j++){const[a,b,y]=row(j/nv);for(let i=0;i<=nu;i++){const x=mix(a,b,i/nu),yy=typeof y==='function'?y(i/nu):y,e=mn(i,nu-i,j,nv-j)?1:0,q=laid(s,x,yy,off+th*(e?1:.80)+(o.puff||0)*S(PI*i/nu)*S(PI*mx(.0,mn(1,j/nv))));P.push(q.p);U.push([x,yy]);}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*m+i;Fc.push([a,a+1,a+m+1,a+m]);}for(let i=0;i<nu;i++)ring.push(i);for(let j=0;j<nv;j++)ring.push(j*m+nu);for(let i=nu;i>0;i--)ring.push(nv*m+i);for(let j=nv;j>0;j--)ring.push(j*m);const g=P.length;ring.forEach(a=>{const u=U[a],q=laid(s,u[0]*1.0+Math.sign(u[0]-(row(.5)[0]+row(.5)[1])/2)*.0008,u[1],off-.0008);P.push(q.p);U.push(u);});ring.forEach((a,i)=>{const b=(i+1)%ring.length;Fc.push([a,g+i,g+b,ring[b]]);});
    const M0=M;M=new THREE.Matrix4();const u0=o.uv||(u=>u);K.raw(P,Fc,f,{cr:46,uv:(p,i)=>u0(U[i]),ink:o.ink,sh:o.sh?(p,i)=>o.sh(...U[i]):null});M=M0;if(o.st!==0&&o.st!=null||o.stc){const e=o.sti??.0035,pts=[];const put=(v,k)=>{const[a,b,y]=row(v),c=(a+b)/2,yy=typeof y==='function'?y(k?1:0):y;return[(k?b:a)+(k?-e:e),yy];};for(let j=nv;j>=0;j--){const q=put(j/nv,0);if(j===0)q[1]+=e;if(j===nv&&!o.top)q[1]-=0;pts.push(q);}{const[a,b,y]=row(0);if(typeof y==='function')for(let i=1;i<6;i++)pts.push([mix(a+e,b-e,i/6),y(i/6)+e]);}for(let j=0;j<=nv;j++){const q=put(j/nv,1);if(j===0)q[1]+=e;pts.push(q);}if(o.top){const[a,b,y]=row(1);pts[0][1]-=e;pts[pts.length-1][1]-=e;}
      const L=[];for(let i=0;i<pts.length-(o.top?0:1);i++){const a=pts[i],b=pts[(i+1)%pts.length],n=mx(1,Math.round(hyp(b[0]-a[0],b[1]-a[1])/.007));for(let k=0;k<n;k++)L.push(laid(s,mix(a[0],b[0],k/n),mix(a[1],b[1],k/n),off).p);}if(!o.top)L.push(laid(s,...pts[pts.length-1],off).p);const l=K.smooth(L,!!o.top,null,.007);K.stitch(l,{h:off+th+.0009+(o.puff||0)*.25,c:o.stc,n:o.stn});}return K;};
  /* a button with a rim, four holes and thread; a rivet; a snap */
  K.button=(s,o={})=>{const r=o.r??.0072,f=o.f||K.fab(o.kind||'smooth',o.c||'#f4ecd8',{cr:0}),h=o.h??.0012;K.on(s,()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[r*.9,0],[r,r*.16],[r,r*.34],[r*.86,r*.44],[r*.70,r*.34],[r*.66,r*.30]],o.seg||14,f,{cr:30,dome:.02});if(o.holes!==0)for(let i=0;i<4;i++){const a=PI/4+i*PI/2;K.at(C(a)*r*.27,r*.33,S(a)*r*.27,()=>K.lathe([[r*.11,0],[r*.11,r*.03]],6,K.fab('smooth','#2a1d16',{cr:0}),{ink:0,dome:0}));}}),h);};
  K.rivet=(s,r,f,h=.001)=>K.on(s,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[r,0],[r,r*.25],[r*.7,r*.55]],10,f,{cr:50,ink:0,dome:.3})),h);
  /* a zip along a line on the cloth: tape, teeth, pull at `at` 0..1. */
  K.zip=(L,o={})=>{const w=o.w??.0075,tape=o.tape||K.fab('twill',o.tc||'#22242c',{cr:0}),me=o.metal||K.fab('metal',o.c||'#d9dde2',{cr:0}),h=o.h??.0012;K.band(L,[[w,-.0005],[w,h],[-w,h],[-w,-.0005]],tape,{ink:0});K.band(L,[[.0029,h],[.0027,h+.0016],[-.0027,h+.0016],[-.0029,h]],K.fab('teeth',o.c||'#d9dde2',{s:.0052,cr:0}),{ink:0,uv:(x,y)=>[x,y]});
    if(o.pull!==0){const q=L[Math.round((L.length-1)*(o.at??1))],dn=o.dn||[0,-1,0];K.on(frame(q,dn.map(v=>-v)),()=>{K.box(.0095,.011,.004,me,{ch:.0015});K.at(0,-.004,.0025,()=>{K.ring(.0032,.0009,me,{n:12,seg:5,ink:0});K.at(0,-.0125,.0006,()=>K.cut([[-.0028,.009],[.0028,.009],[.0036,-.008],[.0022,-.0105],[-.0022,-.0105],[-.0036,-.008]],.0018,o.pf||me));},PI*.03);},h+.0022);}};
  /* a sheet of its own (skirt, cape, coat tails, lapel, collar, scarf end): p(u,v) → point; outside, lining, edges. o: th, lin, closed (u goes round), part 9, sw(u,v) how much it hangs, sh(u,v), uvs(u,v), base(p) */
  K.drape=(p,nu,nv,f,o={})=>{const th=o.th??.004,m=nv+1,P=[],N=[],Fo=[],Fi=[],Fe=[],st=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(p(o.us?o.us(i/nu):i/nu,j/nv));st.push([i/nu,j/nv]);}const at=(i,j)=>P[(o.closed?(i+nu)%nu:cl(i,0,nu))*m+cl(j,0,nv)];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=at(i-1,j),b=at(i+1,j),c=at(i,j-1),d=at(i,j+1),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=(hyp(...n)||1)*(o.flip?-1:1);N.push(n.map(q=>q/l));}
    const g=P.length;for(let k=0;k<g;k++){const t=typeof th==='function'?th(...st[k]):th;P.push(P[k].map((v,i)=>v-N[k][i]*t));}const q4=(L,a,b,c,d)=>L.push(o.flip?[d,c,b,a]:[a,b,c,d]);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*m+j;q4(Fo,a,a+m,a+m+1,a+1);q4(Fi,g+a,g+a+1,g+a+m+1,g+a+m);}
    for(let i=0;i<nu;i++){q4(Fe,i*m,g+i*m,g+i*m+m,i*m+m);const b=i*m+nv;q4(Fe,b+m,g+b+m,g+b,b);}if(!o.closed)for(let j=0;j<nv;j++){q4(Fe,j+1,g+j+1,g+j,j);const b=nu*m+j;q4(Fe,b,g+b,g+b+1,b+1);}
    const uvf=o.uvs?(q,i)=>o.uvs(...st[i%g]):(()=>{const A=new Float32Array(g*2);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const k=i*m+j,a=i?P[k-m]:0,b=j?P[k-1]:0;A[k*2]=i?A[(k-m)*2]+hyp(P[k][0]-a[0],P[k][1]-a[1],P[k][2]-a[2]):0;A[k*2+1]=j?A[(k-1)*2+1]-hyp(P[k][0]-b[0],P[k][1]-b[1],P[k][2]-b[2]):0;}return(q,i)=>[A[(i%g)*2],A[(i%g)*2+1]];})(),
      go=()=>{const e={cr:o.cr??50,uv:uvf,bs:o.base,sw:o.sw?(q,i)=>o.sw(...st[i%g]):null},sh=o.sh?(q,i)=>o.sh(...st[i%g]):null;K.raw(P,o.rim?Fo:Fo.concat(Fe),f,{...e,sh,ink:0});if(o.rim)K.raw(P,Fe,o.rim,{...e,ink:0});if(o.inn!==0)K.raw(P,Fi,o.lin||f,{...e,sh:(q,i)=>.66*(sh?sh(q,i):1),ink:0});/* one skin of ink round the whole sheet */if(o.ink!==0&&inkOn){const a=pos.length/3;const s0=idx.length;K.raw(P,Fo.concat(Fi,Fe),f,{...e,cr:180});idx.length=s0;}};
    if(o.part!=null)K.ride(o.part,go,o.side||0);else go();return K;};
  K.count=()=>[pos.length/3,ii.length/3];
  K.done=()=>{const g=new THREE.BufferGeometry(),n=pos.length/3,Fl=(a,s)=>new THREE.BufferAttribute(new Float32Array(a),s),IX=n>65535?Uint32Array:Uint16Array,A=new Float32Array(n),D=new Float32Array(n);for(let i=0;i<n;i++){A[i]=ps[i*2];D[i]=ps[i*2+1];}g.setAttribute('position',Fl(pos,3));g.setAttribute('normal',Fl(nor,3));g.setAttribute('aBs',Fl(bs,3));g.setAttribute('aPart',new THREE.BufferAttribute(A,1));g.setAttribute('aSide',new THREE.BufferAttribute(D,1));g.setAttribute('aCu',Fl(uv,2));g.setAttribute('aCf',Fl(fx,4));g.setIndex(new THREE.BufferAttribute(new IX(idx),1));
    const k=new THREE.BufferGeometry();for(const a of['position','aBs','aPart','aSide','aCf'])k.setAttribute(a,g.attributes[a]);k.setAttribute('normal',Fl(inn,3));k.setIndex(new THREE.BufferAttribute(new IX(ii),1));g.boundingSphere=k.boundingSphere=new THREE.Sphere(new V3(0,.5,0),1.2);return{g,k,F:FB,n,tri:idx.length/3};};
  return K;};
CLO.m={baseOf,torR,legAt,toArm,fromArm,smin,ss,mix,cl,TX,TZ,X0,AL,HC,S0,AD};
/* ===== the shader: his own (12s), but every weight comes from the base (aBs) and the corner itself is what moves ===== */
{
const rep=(s,a,b)=>{if(!s.includes(a))console.error('clothes: Little\'s shader has changed: '+a.slice(0,50));return s.split(a).join(b);};
let LEG=LITTLE_LEG,GL=LITTLE_GLSL;
LEG=rep(LEG,'vec3 gLN;','vec3 gLN;float gSk;');LEG=rep(LEG,'smoothstep(.15,.125,p0.y)','gSk*smoothstep(.15,.125,p0.y)');LEG=rep(LEG,'smoothstep(.15,.125,r0.y)','gSk*smoothstep(.15,.125,r0.y)');
GL=rep(GL,'{vec3 o=transformed,p=o;vPt=aPart;vLo=o;','{vec3 o=aBs,p=transformed,p9=transformed;bool aSk=aPart>8.5;gSk=aSk?0.:1.;vPt=aPart;vLo=o;');
GL=rep(GL,'aCh=aPart>7.5;','aCh=aPart>7.5&&aPart<8.5;');GL=rep(GL,'if(aCh||aHd){la=0.;ra=0.;}','if(aCh||aHd||aSk){la=0.;ra=0.;}');GL=rep(GL,'if(aRm)am=1.;else if(aCh||aHd)am=0.;','if(aRm)am=1.;else if(aCh||aHd||aSk)am=0.;');
GL=rep(GL,'float tr=dot(o-S0,a0)/al','float tr=dot((aPart<.5?p9:o)-S0,a0)/al');GL=rep(GL,'if(aRm)am=1.;else if','if(aPart>-.5&&aPart<.5)am=aCf.w;else if(aRm)am=1.;else if');GL=rep(GL,'d=o-W0;','d=p9-W0;');GL=rep(GL,'off=o-(S0+a0*al*tt),kx','off=p9-(S0+a0*al*tt),kx');
/* a skirt: every spot goes with the leg on its side, the front with the one that's further ahead, the back with the one further behind */
GL=rep(GL,'vec3 wN;{vec3 pr=littleLeg(p,-1.,t,leg,fm,walk,rN),nr=gLN;p=mix(pr,littleLeg(p,1.,t,leg,fm,walk,rN),ws);wN=mix(nr,gLN,ws);}',
 `if(aSk){fm=0.;ws=smoothstep(-.11,.05,o.x);leg=smoothstep(.31,.17,o.y);}
  vec3 wN;{vec3 q9=p,pr=littleLeg(p,-1.,t,leg,fm,walk,rN),nr=gLN,pl=littleLeg(p,1.,t,leg,fm,walk,rN);p=mix(pr,pl,ws);wN=mix(nr,gLN,ws);
   if(aSk){float fr=smoothstep(-.6,.6,(o.z+.045)/max(length(o.xz-vec2(-.03,-.045)),.02));p.z=mix(p.z,mix(min(pr.z,pl.z),max(pr.z,pl.z),fr),.8*(1.-uSit));}}`);
/* what hangs swings (uSwy: where to, in his own space; uSwf: fluttering), never into his body */
const SWAY=`{float sw=aCf.z;if(sw>.001){vec2 rd=transformed.xz-vec2(-.03,-.045);rd/=max(length(rd),.01);vec3 s=uSwy*sw;float in9=min(0.,dot(s.xz,rd));s.xz-=rd*in9*(aPart>6.5&&aPart<7.5?0.:.92);
 float f9=sin(uT*7.+transformed.y*26.+transformed.x*9.)*uSwf*sw;s.xz+=rd*(f9*.5+.5*abs(f9));s.x+=sin(uT*5.3+transformed.y*18.)*uSwf*sw*.6;transformed+=s;}}\n`;
CLO.VU='uniform vec3 uSwy;uniform float uSwf;attribute vec3 aBs;attribute vec4 aCf;\n';CLO.LEG=LEG;CLO.GL=SWAY+GL;
/* what other clothes cover is not drawn. uCv[i]: arm down to t, from y, to y, half the width of an open front · uCw[i]: legs down to y, shoes above this height, 1 gloves, neck (V: how much lower in front) */
const COV=`uniform vec4 uCv[6],uCw[6];
bool cvHid(vec3 o,float pt){float ax=abs(o.x+.0255);vec3 q=vec3(-.0255-ax,o.y,o.z)-vec3(-.135,.548,-.095),a0=vec3(-.087,-.153,-.048);float tt=dot(q,a0)/dot(a0,a0),da=length(q-a0*tt);bool leg=o.y<.262,arm=tt>.10&&da<.046;
 for(int i=0;i<6;i++){vec4 v=uCv[i],w=uCw[i];if(pt>.5&&pt<2.5){if(o.y>w.y)return true;continue;}if(pt>2.5&&pt<4.5){if(w.z>.5)return true;continue;}if(pt>4.5&&pt<8.5||pt<-.5)continue;
  if(arm){if(tt<v.x)return true;continue;}if(leg){if(o.y>w.x&&(v.y<.27||w.x<.25))return true;continue;}
  float n=w.w*smoothstep(.075,.0,abs(o.x+.03))*step(-.045,o.z);if(o.y>v.y&&o.y<v.z-n&&!(v.w>0.&&o.z>-.045&&abs(o.x+.03)<v.w))return true;}return false;}\n`;CLO.COV=COV;
const FS=`uniform float uHero,uNoHd;flat varying vec4 vF0,vF1,vF2;varying vec4 vCu;varying vec3 vPo,vLo;varying float vPt;float cRo,cSh,cHl;vec3 cEm;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 upk(float v){vec3 c=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.;return pow(c,vec3(2.2));}
float tri(float x){return abs(fract(x)-.5)*2.;}
float aa(float d,float w){return smoothstep(-w,w,d);}
/* how high the cloth stands (0..1) and in o its shade: the weave itself. u in his heights */
float wv(int k,vec2 u,vec3 w,float sc,out float o){o=1.;u/=sc;
 if(k==1||k==14){float p=k==1?.0026:.0052;vec2 q=u/p;float a=mod(floor(q.x)+floor(q.y),2.);vec2 f=fract(q)-.5;float h=a>.5?(1.-2.4*f.x*f.x)*(1.-.9*abs(f.y)):(1.-2.4*f.y*f.y)*(1.-.9*abs(f.x));o=.80+.28*h;return h;}
 if(k==2||k==29){vec2 q=u/vec2(.0030,.0036);q.y+=abs(fract(q.x)-.5)*1.1;float h=(1.-pow(tri(q.x),4.))*(.55+.45*tri(q.y));o=.84+.22*h;return h;}
 if(k==3||k==4){float p=k==3?.0036:.0030;vec2 q=u/p;float d=fract(q.x+q.y),h=smoothstep(0.,.25,d)*smoothstep(1.,.62,d);h*=.72+.28*tri(q.x*1.9-q.y*.7);o=k==3?mix(1.62,.86,smoothstep(.10,.45,h)):.82+.24*h;o*=.90+.20*h1(floor(vec2(q.x*1.,q.y*.14)));return h;}
 if(k==5){float x=u.x/.0078,h=sqrt(max(0.,1.-pow(tri(x+.5),2.)));o=mix(.50,1.12,h)*(.93+.14*n3(w*900.));return h*1.3;}
 if(k==6||k==7){vec2 q=u;float h2=0.,z=1.;if(k==7){/* cables: two strands that cross, between ribs of purl */float P=.056,x=(fract(u.x/P)-.5)*P,t=u.y/.052*6.2832,a=.0088*sin(t),da=abs(x-a),db=abs(x+a),wd=.0082;float A=sqrt(max(0.,1.-da*da/(wd*wd)))*(1.+.35*cos(t)),B=sqrt(max(0.,1.-db*db/(wd*wd)))*(1.-.35*cos(t));h2=max(A,B)*2.2;float in1=step(abs(x),.0195);z=in1;if(h2>.05){q.x=A>B?x-a:x+a;q.y+=q.x*.6;}else if(in1<.5){/* moss between */}}
  vec2 st=vec2(.0086,.0066)*(k==7?.82:1.);q/=st;float side=fract(q.x)-.5;float y=fract(q.y+abs(side)*1.25);vec2 e=vec2((abs(side)-.245)*st.x/st.y,y-.5);float l=length(e*vec2(1.35,.92)+vec2(e.y*.28,0.));float h=sqrt(max(0.,1.-min(1.,l*l*4.2)));o=mix(.46,1.08,h)*(k==7?mix(.78,1.05,clamp(h2*.55,0.,1.)):1.);if(k==7&&h2<.05)o*=.82;return h*.9+h2;}
 if(k==8){vec2 q=u/.0058;float a=mod(floor(q.x)+floor(q.y),2.);float n=h1(floor(q*2.));o=.72+.55*n*n+(a-.5)*.16;vec2 f=fract(q)-.5;return (1.-1.6*dot(f,f))*.7+.5*n;}
 if(k==9){vec2 q=u/.0040;o=.90+.20*n3(w*420.);return .5*n3(w*620.)+.25*tri(q.x+q.y);}
 if(k==10){vec2 q=u/vec2(.0016,.011);o=.97+.06*h1(floor(q));return .12*tri(q.x);}
 if(k==11){o=.86+.26*n3(w*300.);return .35*n3(w*900.);}
 if(k==12||k==25){float a=n3(w*340.),b=n3(w*150.+7.);float v=smoothstep(.16,.0,abs(a-.5))*.6+smoothstep(.10,.0,abs(b-.5))*.5;o=k==12?1.-.26*v+.08*(b-.5):1.;return k==12?(1.-v)*.7:.05*b;}
 if(k==13){o=.84+.34*n3(w*170.)*n3(w*820.+3.)+.08*n3(w*40.);return .5*n3(w*900.);}
 if(k==15){float a=n3(w*165.),b=n3(w*330.+5.);o=mix(.66,1.12,smoothstep(.25,.7,.65*a+.35*b));return 1.6*(.65*a+.35*b);}
 if(k==16){vec3 q=vec3(w.x*150.+3.*n3(w*22.),w.y*38.,w.z*150.);float a=.6*n3(q)+.4*n3(q*2.2+7.),l=fract(w.y*21.+1.6*n3(w*vec3(52.,6.,52.)));o=(.50+.80*a)*mix(.72,1.10,smoothstep(0.,.4,l));return 1.6*a*l;}
 if(k==17){vec2 q=u/.0105;float a=mod(floor(q.x)+floor(q.y),2.);vec2 f=fract(q);float s=a>.5?f.y:f.x,l=a>.5?f.x:f.y;float h=.35+.65*sin(3.1416*l);float r=.82+.18*tri(s*3.);o=mix(.46,1.10,h)*r*(.86+.26*h1(floor(q)));return h*r*1.1;}
 if(k==18){o=.88+.12*n3(w*260.)+.10*n3(w*900.);return .35*n3(w*700.);}
 if(k==20){vec2 q=u/.0088;float r=floor(q.y);q.x+=.5*mod(r,2.);vec2 f=fract(q)-.5;float d=length(f);float h=h1(floor(q)+7.);o=mix(.35,.75+.6*h,smoothstep(.50,.42,d));return smoothstep(.5,.40,d)*(.6+.8*h)+f.x*(h-.5)*2.;}
 if(k==22){float x=u.x/.0088,h=sqrt(max(0.,1.-pow(tri(x+.5),2.)));o=mix(.52,1.08,h)*(.90+.12*tri(u.y/.0040+tri(x)*.4));return h*1.3;}
 if(k==26){vec2 q=vec2(u.x+u.y,u.x-u.y)/.036;vec2 f=vec2(tri(q.x),tri(q.y));float e=min(1.-f.x,1.-f.y);float h=pow(clamp(min(1.-f.x,1.-f.y)*1.6,0.,1.),.45);vec2 g=vec2(tri(q.x+.5),tri(q.y+.5));h=pow(clamp(min(g.x,g.y)*1.9,0.,1.),.5);o=mix(.62,1.04,h);return h*5.;}
 if(k==27){float s=abs(sin(3.1416*(u.x/.0060+u.y/.0050)));o=mix(.50,1.08,s);return s*1.2;}
 if(k==28){float g=n3(vec3(u.x*30.,u.y*300.,3.));o=.62+.55*g;return .25*g;}
 if(k==30){float a=n3(w*420.);o=.74+.34*a;return 1.3*a;}
 if(k==33){vec2 q=u/.0046;vec2 f=fract(q)-.5;o=1.;return smoothstep(.30,.42,length(f));}
 if(k==35){float x=tri(u.x/.024+.5),b=u.y/.006+x*1.6;o=.66+.40*tri(b)*(.6+.4*x);o*=mix(.6,1.,smoothstep(0.,.10,x));return .7*tri(b)+x;}
 return 0.;}
float wAmp(int k){return k==5?.0017:k==6?.0019:k==7?.0022:k==14?.0010:k==15?.0022:k==16?.0030:k==17?.0022:k==20?.0012:k==22?.0019:k==26?.0011:k==27?.0011:k==8?.0011:k==12?.0007:k==30?.0018:k==35?.0012:k==3?.0008:.0006;}
float wPer(int k){return k==5?.0078:k==6?.0066:k==7?.0060:k==14?.0052:k==15?.006:k==16?.0045:k==17?.0105:k==20?.0088:k==22?.0088:k==26?.018:k==27?.0055:k==8?.0050:k==12?.0030:k==30?.0024:k==33?.0046:k==35?.006:.0028;}
float star(vec2 p,float r){float a=atan(p.x,p.y),s=1.2566;a=mod(a+s*.5,s)-s*.5;p=length(p)*vec2(cos(a),abs(sin(a)));vec2 A=vec2(r,0.),B=r*.45*vec2(cos(.6283),sin(.6283)),e=B-A,d=p-A;return -(d.x*e.y-d.y*e.x)/length(e);}
/* the pattern: x = how much of colour 2, y = how much of colour 3 */
vec2 pat(int m,vec2 u0,vec3 w,vec4 F,vec4 G){float s=F.z,k=G.x;float c=cos(F.w),n=sin(F.w);vec2 u=vec2(c*u0.x+n*u0.y,-n*u0.x+c*u0.y),q=u/s;vec2 fw=fwidth(u0)/s;float f=max(max(fw.x,fw.y),1e-4)*.8,far=smoothstep(.55,1.3,f);
 if(m==1)return vec2(mix(aa(k*.5-abs(fract(q.y)-.5),f),k,far),0.);
 if(m==2)return vec2(mix(aa(max(.04,k*.12)-abs(fract(q.x)-.5),f)*(.72+.28*tri(u.y/.005)),k*.12,far),0.);
 if(m==3){float a=aa(tri(q.x)-.5,f*2.),b=aa(tri(q.y)-.5,f*2.);return vec2(mix(.5*a+.5*b,.5,far),0.);}
 if(m==4){/* tartan: wide bands, thin lines of colour 3 */vec2 g=fract(q);vec2 t=vec2(aa(.23-abs(g.x-.5),f),aa(.23-abs(g.y-.5),f));float dk=.5*(t.x+t.y);vec2 l=max(vec2(aa(.022-abs(g.x-.06),f),aa(.022-abs(g.y-.06),f)),vec2(aa(.018-abs(abs(g.x-.5)-.14),f),aa(.018-abs(abs(g.y-.5)-.14),f))*.8);float tw=step(.5,fract((u.x+u.y)/.0052));float li=mix(l.x,l.y,mix(tw,.5,smoothstep(.0015,.004,f*s)));return vec2(mix(dk,.46,far),mix(max(l.x,l.y)*.55+li*.45,.08,far));}
 if(m==5){float r=floor(q.y);vec2 g=vec2(fract(q.x+.5*mod(r,2.)),fract(q.y))-.5;return vec2(mix(aa(k*.62-length(g),f),k*k*1.2,far),0.);}
 if(m==6){vec2 g=vec2(q.x,q.y*.62);vec2 e=fract(g)-.5;float a=aa(.5-abs(e.x)-abs(e.y),f);float l=aa(.028-abs(fract(g.x+g.y+.5)-.5)*.7,f)+aa(.028-abs(fract(g.x-g.y+.5)-.5)*.7,f);l=max(aa(.020-abs(fract(g.x+g.y)-.5),f),aa(.020-abs(fract(g.x-g.y)-.5),f));vec2 e2=fract(g)-.5;return vec2(mix(a,.5,far),mix(min(l,1.)*step(.3,tri(u.x/.006+u.y/.006)),.04,far));}
 if(m==7){float z=tri(q.x*.5);float d=fract(q.y*1.+z*1.6);return vec2(mix(aa(.25-abs(d-.5),f*1.6)*mix(1.,.6,step(.94,z)+step(z,.06)),.5,far),0.);}
 if(m==8){vec2 o=vec2(0.);for(int i=0;i<2;i++){vec2 g=q+float(i)*vec2(.5,.5),id=floor(g);float h=h1(id+float(i)*17.);vec2 e=fract(g)-.5-(vec2(h1(id+3.),h1(id+9.))-.5)*.22;float a=atan(e.y,e.x)+h*6.28,l=length(e),r=(i==0?.30:.19)*(.82+.18*cos(a*5.));r*=.75+.25*k*2.;float p=aa(r-l,f);float ce=aa((i==0?.085:.055)-l,f);
   /* a leaf or two */vec2 e2=e-vec2(cos(h*6.),sin(h*6.))*.30;float ca=cos(h*6.),sa=sin(h*6.);e2=vec2(ca*e2.x+sa*e2.y,-sa*e2.x+ca*e2.y);float lf=i==0?aa(1.-length(e2/vec2(.15,.065)),f*9.)*(1.-p):0.;o=mix(o,vec2(1.,0.),p*(1.-ce));o=mix(o,vec2(0.,1.),max(ce,lf*.9));}return mix(o,vec2(.28,.08),far);}
 if(m==9){/* palm leaves */vec2 o=vec2(0.);for(int i=0;i<2;i++){vec2 g=q+float(i)*vec2(.5,.37),id=floor(g);float h=h1(id+float(i)*31.),a=h*6.28;vec2 e=fract(g)-.5;e=vec2(cos(a)*e.x+sin(a)*e.y,-sin(a)*e.x+cos(a)*e.y);e.y+=e.x*e.x*.9-.06;float L=1.-pow(abs(e.x)/.44,2.);float comb=tri(e.x*11.-abs(e.y)*7.);float lf=aa(.20*L-abs(e.y),f)*aa(comb-.30,f*8.);lf=max(lf,aa(.016-abs(e.y),f)*step(abs(e.x),.44));if(i==0)o=mix(o,vec2(1.,0.),lf);else o=mix(o,vec2(0.,1.),lf);}return mix(o,vec2(.2,.2),far);}
 if(m==10){float r=floor(q.y);vec2 g=vec2(q.x+.5*mod(r,2.),q.y),e=fract(g)-.5;float a=(h1(floor(g))-.5)*.9*G.y;e=vec2(cos(a)*e.x+sin(a)*e.y,-sin(a)*e.x+cos(a)*e.y);return vec2(mix(aa(star(e,.18+.34*k),f),k*.3,far),0.);}
 if(m==11){vec3 p=w/s;float a=n3(p*1.)+.35*n3(p*2.3+4.),b=n3(p*1.1+17.)+.35*n3(p*2.4+9.),z=max(f*.5,.012);return vec2(aa(a-.76,z)*(1.-aa(b-.86,z)),aa(b-.86,z));}
 if(m==12){/* Fair Isle: rows of small shapes */float r=q.y*6.,row=mod(floor(r),6.),y=fract(r)-.5,x=q.x*6.;vec2 st=vec2(floor(x*2.)/2.,0.);float d;if(row<1.)d=aa(.26-abs(y),f*6.);else if(row<2.)d=aa(.5-tri(x)*.9-abs(y),f*8.);else if(row<3.){float X=fract(x*.5)*2.-1.;d=max(aa(.42-abs(X)-abs(y)*1.,f*8.),aa(.10-abs(abs(X)-.72),f*6.)*step(abs(y),.34));}else if(row<4.)return vec2(0.,aa(.30-abs(y+.16-.34*tri(x*.5)),f*6.));else if(row<5.){vec2 e=vec2(fract(x*.5)-.5,y);e.x*=2.;d=aa(.30-max(abs(e.x)*.8,abs(e.y))*(.55+.45*step(.12,min(abs(e.x),abs(e.y)))),f*6.);}else d=aa(.17-abs(y),f*6.)*step(.5,fract(x));return mix(vec2(d,0.),vec2(.4,.06),far);}
 if(m==13){/* tie-dye: a spiral from the middle of his chest */vec2 e=(u0-vec2(.015,.44))/s;float l=length(e),a=atan(e.y,e.x);float z=n3(w*42.)*.7+n3(w*110.)*.35;float t=fract((a/6.2832)*3.+l*1.1+z*.35);return vec2(smoothstep(.18,.36,t)*smoothstep(.80,.62,t),smoothstep(.55,.72,t)*smoothstep(1.02,.9,t))*(.70+.45*z);}
 if(m==14)return vec2(aa(q.y-k,f)*(1.-aa(q.y-G.y,f)),G.y>0.?aa(q.y-G.y,f):0.);
 if(m==15){float a=mod(floor(q.x)+floor(q.y),2.);vec2 e=abs(fract(q)-.5);float b=.5-max(e.x,e.y);return vec2(mix(mix(.5,a,smoothstep(0.,f,b)),.5,far),0.);}
 if(m==16){vec2 g=q*4.,i=mod(floor(g),4.);float a=step(2.,i.x),b=step(2.,i.y),d=step(2.,mod(i.x+i.y,4.));float v=a>.5&&b>.5?1.:a<.5&&b<.5?0.:d;return vec2(mix(v,.5,smoothstep(.12,.45,f)),0.);}
 if(m==17)return vec2(mix(aa(k*.5-abs(fract(q.y+tri(q.x)*.5)-.5),f*1.3),k,far),0.);
 if(m==18){float r=floor(q.y);vec2 e=vec2(fract(q.x+.5*mod(r,2.)),fract(q.y))-.5;e.y=e.y*1.05+.03;e/=.30+.3*k;e.y-=abs(e.x)*.62;return vec2(mix(aa(.62-length(e),f*2.4),.25,far),0.);}
 if(m==19){vec2 o=vec2(0.);vec2 g=q,id=floor(g);float d1=9.;vec2 b=vec2(0.);float hh=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c2=id+vec2(i,j);vec2 pp=c2+.5+.38*(vec2(h1(c2),h1(c2+5.))-.5)*2.;float l=length((g-pp)*vec2(1.,.86));if(l<d1){d1=l;b=g-pp;hh=h1(c2+11.);}}float a=atan(b.y,b.x),r=.33+.05*sin(a*3.+hh*9.);float ring=aa(.085-abs(d1-r),f)*step(-.72,sin(a*1.+hh*12.)+.25*sin(a*4.));float in1=aa(r-.05-d1,f);return mix(vec2(in1,ring),vec2(.3,.3),far);}
 if(m==20)return vec2(smoothstep(0.,1.,clamp(q.y-G.y+.10*(n3(w*60.)-.5)*k*2.,0.,1.)),0.);
 if(m==21){vec2 g=abs(fract(q)-.5);float l=max(aa(.5*k*.25-g.x,f),aa(.5*k*.25-g.y,f));return vec2(mix(l,.1,far),0.);}
 if(m==22){vec2 id=floor(q),e=fract(q)-.5;float h=h1(id),a=h*6.28;e-=(vec2(h1(id+2.),h1(id+4.))-.5)*.4;e=vec2(cos(a)*e.x+sin(a)*e.y,-sin(a)*e.x+cos(a)*e.y);float d=aa(min(.24*k*2.-abs(e.x),.075-abs(e.y)),f);return mix(h1(id+8.)>.5?vec2(d,0.):vec2(0.,d),vec2(.08),far);}
 if(m==23){float y=fract(q.y);return mix(vec2(aa(.17-abs(y-.25),f),aa(.10-abs(y-.68),f)),vec2(.34,.2),far);}
 if(m==24)return vec2(mix(aa(k*.5-abs(fract(q.y+.13*sin(q.x*6.2832))-.5),f*1.2),k,far),0.);
 if(m==25){vec2 id=floor(q),e=fract(q)-.5;float h=h1(id),a=floor(h*4.)*1.5708;e=vec2(cos(a)*e.x+sin(a)*e.y,-sin(a)*e.x+cos(a)*e.y);e.x+=.9*max(0.,e.y)*max(0.,e.y)*2.;float l=length(e*vec2(1.5,1.)+vec2(0.,.05));float o1=aa(.045-abs(l-.34),f),o2=aa(.03-abs(l-.22),f),ce=aa(.10-l,f);float dt=aa(.03-abs(l-.43),f)*step(.4,tri(atan(e.y,e.x)*3.));return mix(vec2(max(o1,max(ce,dt)),o2),vec2(.3,.06),far);}
 if(m==26){vec2 g=vec2(q.x*.5+.5*mod(floor(q.y),2.),q.y);vec2 e=abs(fract(g)-.5);return vec2(mix(max(aa(e.x-.47,f*.5),aa(e.y-.44,f)),.15,far),0.);}
 if(m==27){float a=q.y+.32*sin(q.x*3.1+2.*n3(w*24.))+.5*n3(w*36.);return vec2(mix(aa(k*.5-abs(fract(a)-.5)+.12*(n3(w*50.)-.5),f*1.2),k,far),0.);}
 return vec2(0.);}
vec3 cloth(inout vec3 N,vec3 V){int k=int(vF0.x+.5),m=int(vF0.y+.5);vec2 u=vCu.xy;float sc=vF2.x,cr=vF1.w,wo=vF2.y,sh=vCu.z;
 vec3 wx=dFdx(vPo),wy=dFdy(vPo);vec2 ux=dFdx(u),uy=dFdy(u);float px=max(length(wx),length(wy)),pr=wPer(k)*sc,near=1.-smoothstep(.22,.62,px/pr);
 if(k==24){vec2 q=vec2(u.x/vF0.z,u.y);float d=abs(fract(q.x)-.5);if(d>.34)discard;}
 if(k==21||k==33){vec2 q=u/(k==21?.0125*sc:.0046*sc);if(k==21){float r=floor(q.y);q.x+=.5*mod(r,2.);vec2 e=fract(q)-.5;float l=length(e);if(l<.27&&near>.05)discard;}else{vec2 e=fract(q)-.5;if(length(e)<.33&&near>.3)discard;}}
 float o=1.,h0=wv(k,u,vPo,sc,o);o=mix(1.,o,near);
 /* relief: the weave near by, soft crumples from further away */
 {float o2,am=wAmp(k)*sc*near;float cw=cr*.0042*(1.-smoothstep(.004,.016,px));float hx=0.,hy=0.;if(am>1e-6){hx=(wv(k,u+ux,vPo+wx,sc,o2)-h0)*am;hy=(wv(k,u+uy,vPo+wy,sc,o2)-h0)*am;}
  if(cw>1e-6){vec3 q=vPo*vec3(34.,22.,34.);float c0=n3(q)+.4*n3(q*2.3+5.);hx+=(n3(q+wx*vec3(34.,22.,34.))+.4*n3((q+wx*vec3(34.,22.,34.))*2.3+5.)-c0)*cw;hy+=(n3(q+wy*vec3(34.,22.,34.))+.4*n3((q+wy*vec3(34.,22.,34.))*2.3+5.)-c0)*cw;}
  vec3 p1=-dFdx(vViewPosition),p2=-dFdy(vViewPosition);float z=(length(p1)+length(p2))/max(length(wx)+length(wy),1e-9);vec3 r1=cross(p2,N),r2=cross(N,p1);float dt=dot(p1,r1),ad=abs(dt);if(ad>1e-14)N=normalize(ad*N-(r1*hx+r2*hy)*sign(dt)*z);}
 vec2 pt=pat(m,u,vPo,vF0,vF2.zwxy);vec3 c=mix(mix(upk(vF1.x),upk(vF1.y),pt.x),upk(vF1.z),pt.y);
 float fr=1.-clamp(abs(dot(N,V)),0.,1.);cRo=.92;cSh=0.;cHl=0.;cEm=vec3(0.);
 /* worn: paler where it rubs, in patches */if(wo>.001){float a=n3(vPo*vec3(26.,15.,26.))*.6+n3(vPo*vec3(90.,60.,90.))*.4;float b=smoothstep(.35,.8,a)*wo;c=mix(c,c*.35+vec3(.55,.60,.66)*.62,b*.55);}
 c*=o;
 /* light and dark given by the tailor: over 1 = washed out */c=sh<=1.?c*mix(.30,1.,sh):mix(c,c*.4+vec3(.60,.64,.68)*.60,(sh-1.)*1.0);
 if(k==0){cRo=.42;cHl=.16;}else if(k==10){cRo=.38;float a=pow(max(0.,N.y*.55+N.z*.35+.25),3.);c*=.72+.75*a;cHl=.10;c+=c*fr*.55;}
 else if(k==11){c*=.55+.25*(1.-fr);c+=upk(vF1.x)*pow(fr,1.6)*1.25;}else if(k==12){cRo=.46;cHl=.12;}else if(k==25){cRo=.12;cHl=.75;}
 else if(k==16||k==15||k==9||k==6||k==7||k==30||k==18)c+=c*pow(fr,2.)*.55;else if(k==19){cRo=.62;cHl=.06;}
 else if(k==20){float g=h1(floor(u/.0088/sc)+floor(V.xy*9.));c*=mix(1.,.7+1.5*g*g,near);cRo=.25;cHl=.45;}else if(k==23||k==34){cRo=.26;cHl=.95;}else if(k==28)cRo=.5;else if(k==29){cEm=c*1.1;c*=.2;}else if(k==31){cRo=.05;cHl=.8;c*=.6;}
 if(k==34){float d=fract(u.x/vF0.z);float a=step(.5,fract(u.y/.0060));c*=mix(1.,.22,smoothstep(.34,.44,abs(fract(u.x/vF0.z+a*0.)-.5)));}
 if(cHl>.01){vec3 r=reflect(-V,N);float y=r.y+.2*r.x,b=.34+1.2*smoothstep(-.1,.6,y)-.5*smoothstep(.6,.8,y)+.7*smoothstep(.8,.96,y)+.25*smoothstep(-.35,-.85,y);c=mix(c,c*b*1.1+vec3(.12)*max(0.,b-1.2),cHl);}
 return c;}
`;
const VER=(()=>{let h=0;for(const q of[FS,COV,CLO.LEG,CLO.GL])for(let i=0;i<q.length;i++)h=(h*31+q.charCodeAt(i))|0;return h;})();CLO.VER=VER;const NF=24;CLO.NF=NF;
const VS=(ink)=>CLO.VU+LITTLE_UNI+(ink?'varying float vPt9;varying float vNi;\n':`uniform vec4 uF0[${NF}],uF1[${NF}],uF2[${NF}];attribute vec2 aCu;flat varying vec4 vF0,vF1,vF2;varying vec4 vCu;varying vec3 vPo;\n`);
const FHEAD='if(uNoHd>.5&&(vPt>6.5&&vPt<7.5||vLo.y>.57&&vPt<.5))discard;if(cvHid(vLo,vPt))discard;\n';
/* his skin under cloth isn't drawn either */CLO.bodyU=U=>{if(U.uCv)return;U.uCv={value:[...Array(6)].map(()=>new THREE.Vector4(-9,9,-9,0))};U.uCw={value:[...Array(6)].map(()=>new THREE.Vector4(9,9,0,0))};};
CLO.mat=(U,X)=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});m.envMapIntensity=.3;m.userData.envSet=1;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,X);sh.uniforms.uHero=HERO;
  sh.vertexShader=VS(0)+sh.vertexShader.replace('void main() {',CLO.LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n{int i=int(aCf.x+.5);vF0=uF0[i];vF1=uF1[i];vF2=uF2[i];vCu=vec4(aCu,aCf.y,0.);vPo=position;}\n'+CLO.GL).replace('#include <project_vertex>','#include <project_vertex>\nif(vF0.x>23.5&&vF0.x<24.5||vF0.x>31.5&&vF0.x<32.5)gl_Position.z-=.0004*gl_Position.w;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',FS.replace('varying vec3 vPo,vLo;varying float vPt;','varying vec3 vPo,vLo;varying float vPt;'+COV)+'void main() {\n'+FHEAD).replace('#include <roughnessmap_fragment>','float roughnessFactor=.8;').replace('#include <normal_fragment_maps>','diffuseColor.rgb*=cloth(normal,normalize(vViewPosition));roughnessFactor=cRo;').replace('#include <emissivemap_fragment>','').replace('#include <lights_physical_fragment>','totalEmissiveRadiance+=cEm+diffuseColor.rgb*vec3(.13,.115,.10);\n#include <lights_physical_fragment>').replace('#include <opaque_fragment>',HERO_GLSL+'#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'cloth'+VER;return m;};
CLO.ink=(U,X)=>{const m=new THREE.MeshBasicMaterial({color:0x14100e,side:THREE.BackSide});m.defines={FLAT_SHADED:''};m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,X);sh.vertexShader=CLO.VU+LITTLE_UNI+sh.vertexShader.replace('void main() {',CLO.LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*.0040;\n'+CLO.GL);
  sh.fragmentShader='uniform float uNoHd;varying vec3 vLo;varying float vPt;\n'+COV+sh.fragmentShader.replace('void main() {','void main() {\n'+FHEAD);};m.customProgramCacheKey=()=>'clothI'+VER;return m;};
CLO.depth=(U,X)=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});m.defines={FLAT_SHADED:''};m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,X);sh.vertexShader=CLO.VU+LITTLE_UNI+sh.vertexShader.replace('void main() {',CLO.LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n'+CLO.GL);};m.customProgramCacheKey=()=>'clothD'+VER;return m;};
/* his own body: what clothes cover is cut away */
if(!window.CLOW){const n0=newLittle;newLittle=function(C){const T=n0.apply(this,arguments);if(!T)return T;CLO.bodyU(T.U);T.mov.children.forEach(o=>{if(!o.isMesh||!o.geometry.attributes.aPart)return;const m=o.material,f=m.onBeforeCompile;o.userData.skin=1;if(m.userData.clo)return;m.userData.clo=1;m.onBeforeCompile=(sh,r)=>{f(sh,r);sh.fragmentShader=sh.fragmentShader.replace('varying float vPt;','varying float vPt;\n'+CLO.COV).replace('void main() {','void main() {if(cvHid(vLo,vPt))discard;\n');};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'c'+CLO.VER;});return T;};}
}
/* ===== the list and what is worn ===== */
{
const find=(id,st)=>{const G=CLO.L[id];if(!G)return null;return[G,G.styles.find(s=>s.id===st)||G.styles[0]];};CLO.find=find;
CLO.add=G=>{if(CLO.L[G.id])console.error('clothes: '+G.id+' is there twice');if(!CLO.SLOTS.includes(G.slot))console.error('clothes: no slot '+G.slot);G.styles.forEach((s,i)=>{if(!s.c)s.c=G.styles[0].c;s.i=i;});CLO.L[G.id]=G;CLO.O.push(G.id);return G;};
CLO.geo=(id,st)=>{const f=find(id,st);if(!f)return null;const[G,s]=f,k=id+':'+s.id;let g=CLO.G.get(k);if(!g){const t=performance.now(),K=CLO.kit();K.s=s;try{G.draw(K,s,s.c.map((_,i)=>({i})));g=K.done();}catch(e){if(!CLO.err[k]){CLO.err[k]=1;console.error('clothes '+k,e);}g=CLO.kit().done();}g.ms=performance.now()-t;CLO.G.set(k,g);}return g;};
const fv=(F,cols)=>{const P=[0,1,2].map(()=>[...Array(CLO.NF)].map(()=>new THREE.Vector4()));F.forEach((f,i)=>{if(i>=CLO.NF)return;P[0][i].set(f.k,f.p,f.s,f.a);P[1][i].set(pack(colOf(f.c,cols)),pack(colOf(f.c2,cols)),pack(colOf(f.c3,cols)),f.cr);P[2][i].set(f.sc,f.w,f.kk,f.q);});return P;};
CLO.fabU=(g,cols)=>{const P=fv(g.F,cols);return{uF0:{value:P[0]},uF1:{value:P[1]},uF2:{value:P[2]}};};
/* cover: {arm: down to t, y0, y1 (round his middle), open: half an open front, leg: legs down to this height, shoe, glove, top: shoes cut off above this height (they're inside the trousers), v: how much deeper in front the neck is} */
const cvOf=(G,s)=>{const c=typeof G.cover==='function'?G.cover(s):{...G.cover,...s.cover};return c;};CLO.coverOf=cvOf;
const ORD={socks:0,shoes:3,bottom:1,top:2,full:2,gloves:4,coat:5,wrist:4,neck:6,face:6,hat:7,back:7};
const TUCK=(G,s)=>(s.tuck??G.tuck)?1:0;
/* put `wear` {slot:[id,style,[colours]]} on an avatar; nothing is done when it's the same as before */
CLO.put=(T,wear)=>{const k=JSON.stringify(wear||{});if(T.clK===k)return;T.clK=k;if(T.clF===undefined)T.clF={uSwy:{value:new V3()},uSwf:{value:0}};for(const o of T.clO||[]){o.removeFromParent();o.material.dispose();o.customDepthMaterial?.dispose();}T.clO=[];const U=T.U;CLO.bodyU(U);const L=[];
  for(const sl in wear||{}){const w=wear[sl];if(!w)continue;const f=find(w[0],w[1]);if(!f||f[0].slot!==sl)continue;if(wear.full&&find(...wear.full)&&(sl==='top'||sl==='bottom'))continue;L.push([sl,f[0],f[1],w[2]||[]]);}
  const LV=(sl,G,s)=>ORD[sl]+(sl==='top'&&TUCK(G,s)?-1.5:0),put=(U2,list)=>{for(let i=0;i<6;i++){const c=list[i];U2.uCv.value[i].set(c?.arm??-9,c?.y0??9,c?.y1??-9,c?.open||0);U2.uCw.value[i].set(c?.leg??9,c?.shoe?-1:c?.top??9,c?.glove?1:0,c?.v||0);}};
  put(U,L.map(([,G,s])=>cvOf(G,s)).filter(c=>c&&(c.arm||c.y0||c.leg||c.shoe||c.glove||c.top)).slice(0,6));const b=T.mov.children.find(c=>c.isMesh);
  for(const[sl,G,s,cc]of L){const g=CLO.geo(G.id,s.id),cols=s.c.map((v,i)=>cc[i]||v),X={...T.clF,...CLO.fabU(g,cols)};CLO.bodyU(X);const me=LV(sl,G,s);put(X,L.filter(q=>LV(q[0],q[1],q[2])>me).map(([,G2,s2])=>{const c=cvOf(G2,s2),u=c&&(c.over||c);return u&&{...u,arm:u.arm?u.arm-(u===c.over?0:.04):0,y0:u.y0!=null?u.y0+.012:undefined,y1:u.y1!=null?u.y1-.004:undefined,leg:u.leg!=null?u.leg+.012:undefined,open:u.open?u.open+.006:0};}).filter(Boolean).slice(0,6));
   for(const[q,m,ink]of[[g.k,CLO.ink(U,X),1],[g.g,CLO.mat(U,X),0]]){const o=new THREE.Mesh(q,m);o.scale.setScalar(LITTLE.S);o.frustumCulled=false;o.position.y=-.5*LITTLE.S;o.userData.cloth=sl;if(ink)o.userData.ink=1;else{o.castShadow=true;o.customDepthMaterial=CLO.depth(U,X);}if(b)o.layers.mask=b.layers.mask;T.mov.add(o);T.clO.push(o);}}};
/* swinging: a spring behind his speed, his turning, jumps and landings */
CLO.tick=(T,dt,st)=>{if(!T.clF||!T.clO?.length)return;const s=T.clS||(T.clS={v:new V3(),p:new V3(),a:null,w:0}),r=T.root;let tr=0;const q=r.quaternion;const yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x));if(s.a!=null){let d=yaw-s.a;d-=Math.round(d/TAU)*TAU;tr=cl(d/mx(dt,.001),-8,8);}s.a=yaw;const sp=st.swim?.6:(st.speed||0),run=T.run||0,ph=T.ph||0,am=T.amp||0;
  const tx=-tr*.010+S(ph)*.010*am,tz=-mn(1,sp/6)*.050*(1-T.sit)-.012*run,ty=cl(-(T.jv||0),-.4,1)*.045*(T.air||0)+ab(C(ph))*.006*am,k=95,d=9;for(const[a,t]of[['x',tx],['y',ty],['z',tz]]){let n=mx(1,Math.ceil(dt/.017));const h=dt/n;while(n--){s.v[a]+=((t-s.p[a])*k-s.v[a]*d)*h;s.p[a]+=s.v[a]*h;}s.p[a]=cl(s.p[a],-.09,.09);}
  T.clF.uSwy.value.copy(s.p);T.clF.uSwf.value+=((.0016+.010*mn(1,sp/6)+.006*(T.air||0))-T.clF.uSwf.value)*mn(1,dt*5);};
}
/* ===== the tailor: whole garments from a few measures (K.top, K.pants, K.shoe ...); everything they use is above and free to use alone ===== */
{
const kit0=CLO.kit;CLO.kit=()=>{const K=kit0(),{ss,cl}=K,num=v=>typeof v==='function'?v:()=>v,ang=(x,z)=>Math.atan2(x-TX,z-TZ);
 /* folds where cloth folds: {pit, waist, elbow, knee, ankle, all}: 0..1.5 each */
 K.folds=o=>{const p=o.pit??0,w=o.waist??0,e=o.elbow??0,k=o.knee??0,an=o.ankle??0,al=o.all??0,wy=o.wy??.30;return(x,y,z)=>{let f=0;const a=ang(x,z);
  if(al)f+=al*.0016*S(a*5+y*34+S(y*19)*1.5)*ss(.60,.52,y);
  if((p||e)&&y>.30){const q=toArm(x,y,z),t=q[0],r=hyp(q[1],q[2]),on=ss(.07,.05,r);if(p){/* from the armpit down over his chest and back */const sx=x>X0?2*X0-x:x,dx=sx+.135,dy=y-.485,d=hyp(dx,dy),g=Math.atan2(dy,dx+.001);f+=p*.0042*S(g*7+1.2)*ss(.012,.035,d)*ss(.125,.05,d)*(1-on);if(t>-.05)f+=p*.0030*S(t*46+2*S(Math.atan2(q[2],q[1])))*on*ss(.42,.12,t)*ss(-.05,.08,t);}
   if(e){const g=Math.atan2(q[2],q[1]),d=ab(t-.55);f+=e*.0046*S(t*40+1.3*S(g)+.6*S(g*2+1))*ss(.34,.02,d)*on*(.55+.45*C(g-2.2));}}
  if(w){const d=(y-wy);f+=w*(.0034*S(a*8+S(y*30)*1.2)*ss(.13,.02,d)*ss(-.02,.02,d)+.0030*S((y+.010*S(a*3))*150)*ss(.11,.03,d)*ss(-.01,.02,d)*.6);}
  if(y<.29&&(k||an)){const sd=x<-.028?-1:1,Q=legAt(sd,y),g=Math.atan2(x-Q[0],z-Q[1]);if(k)f+=k*.0032*S(y*165+1.5*S(g+1)+sd)*ss(.262,.235,y)*ss(.155,.19,y)*(.5+.5*C(g-PI));if(an)f+=an*.0046*S(y*205+1.1*S(g*1.0+sd)+.7*S(g*2))*ss(.185,.155,y)*(.65+.35*C(g));}
  return f;};};
 /* how deep the neck is cut: {f front height, b back height, w half width of a V or square, shape: round|v|square|boat} → height for a place */
 K.neck=o=>{const f=o.f??.566,b=o.b??.596,s=o.shape||'round',w=o.w??.06;return(x,z)=>{const a=ang(x,z),u=ab(x-TX);let y=mix(b,s==='round'?f:o.s??.600,ss(-.6,1,C(a)));if(s!=='round'&&z>TZ){if(s==='v')y=mn(y,mix(f,o.s??.600,cl(u/w,0,1.3)));else if(s==='square')y=u<w?f:y;else if(s==='scoop')y=mn(y,f+(.60-f)*Math.pow(cl(u/w,0,1.2),2.4));}return y;};};
 /* the arm's end and the arm hole as pattern lines */
 K.C={y0:v=>{const f=num(v);return(x,y,z)=>y-f(ang(x,z),x,z);},y1:v=>{const f=num(v);return(x,y,z)=>f(ang(x,z),x,z)-y;},neck:fn=>(x,y,z)=>fn(x,z)-y,
  arm:(t1,bend=0)=>(x,y,z)=>{const q=toArm(x,y,z);if(q[0]<.02||hyp(q[1],q[2])>.115||K.reg(x,y,z)===0&&y<.44)return .05;return(t1+bend*Math.atan2(q[2],q[1])-q[0])*AL;},
  /* the seam between sleeve and body: across the shoulder at t0, below it along the fold of the armpit */isarm:t0=>(x,y,z)=>{const q=toArm(x,y,z),r=hyp(q[1],q[2]);if(q[0]<-.3)return -.05;return mn((q[0]-t0)*AL,(hyp(x-TX,z-TZ)-torR(mx(.3,y),ang(x,z))-r+.031)*.55+.004);},noarm:t0=>{const f=K.C.isarm(t0);return(x,y,z)=>-f(x,y,z);},
  open:(w,sd=0)=>(x,y,z)=>z<TZ?.05:ab(x-TX-sd)-num(w)(y),
  /* everything on his left (1) or right (-1) of the middle */half:sd=>(x,y,z)=>(x-TX)*sd,
  leg:(y,tilt=0)=>(x,yy,z)=>{const sd=x<-.028?-1:1,Q=legAt(sd,yy);return yy-num(y)(sd,Math.atan2(x-Q[0],z-Q[1]));}};
 /* a shirt, jumper, jacket: returns its lines {hem, neck, cuffs:[r,l], front:[..], arm:[..]}
    o: fab, sfab (sleeves), ease, y0 hem, neck (K.neck options), t1 sleeve end (0 none), sw room in the sleeve, folds, open (half width of an open front), lining, th, arm t of the arm hole, clip extra lines, seam: false */
 K.top=o=>{const t1=o.t1??0,nk=K.neck(o.neck||{}),y0=num(o.y0??.285),ea=num(o.ease??.013),sw=num(o.sw??.012);let ymin=9;for(let i=0;i<24;i++)ymin=mn(ymin,y0(i/24*TAU-PI,TX,TZ));
  K.cloth({top:{ease:(y,a)=>ea(y,a)},arm:{w:t1>0?sw:o.shw??.004},folds:o.folds===0?null:K.folds(o.folds||{pit:1,waist:.7,elbow:1,all:.6,wy:ymin}),y0:ymin,y1:.612,t1:t1>0?t1:.12,h:o.h,rad:o.rad,armw:o.armw,k:o.k});
  const Cc=K.C,at=o.arm??.10,body=[Cc.y0(y0),Cc.neck(nk),Cc.noarm(t1>0?at:o.hole??.02)];if(o.open!=null)body.push(Cc.open(o.open));if(o.clip)body.push(...o.clip);const po={lining:o.lining,th:o.th??.004,sh:o.sh};
  const B=K.panel(o.fab,body,po),R={hem:B[0],neck:B[1],arm:B[2],front:o.open!=null?B[3]:[],more:B.slice(o.open!=null?4:3)};
  if(t1>0){const S1=K.panel(o.sfab||o.fab,[Cc.isarm(at),Cc.arm(t1,o.bend||0),Cc.neck(nk),...(o.sclip||[])],{...po,lining:o.slining??o.lining});R.cuffs=S1[1].sort((a,b)=>a[0].p[0]-b[0].p[0]);R.hole=S1[0];if(S1[2].length)R.neck2=S1[2];
   if(o.seam!==false)for(const l of R.arm)K.stitch(l,{s:.0035,c:o.stc,h:.0006});}
  R.nk=nk;return R;};
 /* trousers: o: fab, ease (hips), y1 waist, w room in the leg (y,q,side), y0 where the legs end, folds, lining. Lines {waist, legs:[r,l]} */
 K.pants=o=>{const y0=o.y0??.112;K.cloth({top:{ease:o.ease??.008},leg:{w:num(o.w??.010)},folds:o.folds===0?null:K.folds(o.folds||{knee:1,ankle:1,all:.3}),y0:mn(...[-1,1].map(s=>num(y0)(s,0)))-.012,y1:o.y1??.36,h:o.h??.0088,rad:o.rad});
  const R=K.panel(o.fab,[K.C.y1(o.y1??.36),K.C.leg(y0),...(o.clip||[])],{lining:o.lining,th:o.th??.004,sh:o.sh,lind:o.lind});return{waist:R[0],legs:R[1].sort((a,b)=>a[0].p[0]-b[0].p[0]),more:R.slice(2)};};
 /* a line up or down the cloth at angle a round his middle */K.vline=(a,y0,y1)=>{const P=[],n=mx(3,Math.round(ab(y1-y0)/.008));for(let i=0;i<=n;i++)P.push(K.spot(mix(y0,y1,i/n),num(a)(mix(y0,y1,i/n))).p);return K.smooth(P,false,null,.008);};
 K.hline=(y,a0,a1)=>{const P=[],n=mx(3,Math.round(ab(a1-a0)*.12/.009));for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n);P.push(K.spot(num(y)(a),a).p);}return K.smooth(P,a1-a0>6.28,null,.009);};
 /* down a leg (outside = a) or an arm */K.legline=(sd,a,y0,y1)=>{const P=[],n=mx(3,Math.round(ab(y1-y0)/.008));for(let i=0;i<=n;i++)P.push(K.legSpot(sd,mix(y0,y1,i/n),a).p);return K.smooth(P,false,null,.008);};
 K.armline=(sd,q,t0,t1)=>{const P=[],n=mx(3,Math.round(ab(t1-t0)*AL/.008));for(let i=0;i<=n;i++)P.push(K.armSpot(sd,mix(t0,t1,i/n),q).p);return K.smooth(P,false,null,.008);};
 K.armring=(sd,t)=>{const P=[];for(let i=0;i<16;i++)P.push(K.armSpot(sd,t,-i/16*TAU*sd).p);return K.smooth(P,true,null,.010);};
 K.legring=(sd,y)=>{const P=[];for(let i=0;i<16;i++)P.push(K.legSpot(sd,num(y)(sd,i/16*TAU),-i/16*TAU).p);return K.smooth(P,true,null,.010);};
 /* a seam: a dark line between two pieces (and a row of stitches beside it) */K.seam=(l,f,o={})=>{K.band(l,[[.0009,.0004],[-.0009,.0004]],K.fab('seam',K.shade(f.c,-.55),{cr:0}),{ink:0});if(o.st!==0)K.stitch(l,{s:o.s??.0045,n:o.n||1,c:o.c,h:.0006});};
 return K;};
/* he puts his things on as the last thing of littleAnim (after armour and water gear) */
if(!window.CLOW){window.CLOW=1;const a0=littleAnim;littleAnim=function(T,dt,st){const r=a0.apply(this,arguments);try{CLO.wearTick(T,dt,st);}catch(e){if(!CLO.err.tick){CLO.err.tick=1;console.error('clothes',e);}}return r;};}
CLO.wearOf=(T,st)=>st.wear!==undefined?st.wear:T.wear!==undefined?T.wear:TOON.cfg.wear;
CLO.wearTick=(T,dt,st)=>{const w=CLO.wearOf(T,st);if(!w&&!T.clK)return;if(T.clW!==w||T.clAr!==T.armK){T.clW=w;T.clAr=T.armK;CLO.put(T,T.armK?null:w);}CLO.tick(T,dt,st);};
}
}
