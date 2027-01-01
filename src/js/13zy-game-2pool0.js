/* ---------- pool: the balls and the rules ---------- (what all games share: 13zy-game-0core; the table and the play: 13zy-game-2pool1)
   POOL = measures in the table's own metres: x along it, z across, 0 = its middle; L W the cloth between the noses of the cushions, R a ball, y the cloth's height. The cue ball breaks from -x, the rack stands at +x.
   The balls are a real calculation: they slide and then roll (POOL.MU, POOL.RO), their spin turns into way on the cloth, the side spin bites on a cushion, pockets have jaws. Only + - * / and a root are used, and a shot starts from whole numbers, so it comes out the same on every computer: friends send the shot, not the balls.
   s = POOL.load(g.b): {x z vx vz wx wy wz on mv}[16], 0 the cue ball, 1-7 solids, 8, 9-15 stripes. POOL.hit(s,dx,dz,v,sx,sy) the cue's push (sx to the right, sy up, in ball radii, at most .55), POOL.step(s,ev) one STEP, POOL.run(s) to the end → {first, pots, t}.
   State g: {b [[x,z] in 1/100 mm | 0]…16, turn, gr what seat 0 plays: 0 open 1 solids 2 stripes, brk 1 = the break, hand 1 = cue ball in hand behind the line, 2 = anywhere, done, n [shots of each]}. POOL.rule(g,res,two) → what happened.
   POOL.plan(g,lv,two) = the computer player's head, a generator (a shot tried out at each step) → {dx,dz,v,sx,sy}. Test: node tools/games/pool.mjs. */
var POOL={L:1.88,W:.94,R:.027,y:.62,G:9.81,MU:.20,RO:.0108,SP:.022,H:.002,EB:.95,EC:.80,top:.655};
{const P=POOL,{R,L,W,G,H}=P,hl=L/2,hw=W/2,cc=.084,sc=.068,jd=.055,jt=.070,sq=Math.sqrt;P.hl=hl;P.hw=hw;P.cc=cc;P.sc=sc;P.jd=jd;
/* pockets: [x, z, how near its middle a ball falls, where one aims] */
P.K=[];for(const a of[-1,1])for(const b of[-1,1])P.K.push([a*(hl+.022),b*(hw+.022),.047,a*(hl-.006),b*(hw-.006)]);for(const b of[-1,1])P.K.push([0,b*(hw+.046),.043,0,b*(hw+.004)]);
const SG=P.SG=[];for(const b of[-1,1]){for(const a of[-1,1]){SG.push([a*sc,b*hw,a*(hl-cc),b*hw],[a*(hl-cc),b*hw,a*(hl-cc+jt),b*(hw+jd)],[a*sc,b*hw,a*(sc-.012),b*(hw+jd)],[a*hl,b*(hw-cc),a*(hl+jd),b*(hw-cc+jt)]);}}for(const a of[-1,1])SG.push([a*hl,-(hw-cc),a*hl,hw-cc]);
const F=()=>new Float64Array(16);P.load=b=>{const s={x:F(),z:F(),vx:F(),vz:F(),wx:F(),wy:F(),wz:F(),on:new Uint8Array(16),mv:new Uint8Array(16)};b.forEach((q,i)=>{if(q){s.on[i]=1;s.x[i]=q[0]/1e5;s.z[i]=q[1]/1e5;}});return s;};
P.save=s=>Array.from({length:16},(_,i)=>s.on[i]?[Math.round(s.x[i]*1e5),Math.round(s.z[i]*1e5)]:0);
P.hit=(s,dx,dz,v,sx,sy)=>{const l=sq(dx*dx+dz*dz)||1;dx/=l;dz/=l;const k=2.5*v/R;s.vx[0]=dx*v;s.vz[0]=dz*v;s.wx[0]=k*sy*dz;s.wz[0]=-k*sy*dx;s.wy[0]=k*sx;s.mv[0]=1;};
/* ev(what,i,how hard,j): 'ball' | 'rail' | 'pot' (j = pocket) */
P.step=(s,ev)=>{const{x,z,vx,vz,wx,wy,wz,on,mv}=s;let any=0;
 for(let i=0;i<16;i++){if(!on[i]||!mv[i])continue;const ux=vx[i]+wz[i]*R,uz=vz[i]-wx[i]*R,u=sq(ux*ux+uz*uz),f=P.MU*G*H;
  if(u>3.5*f){const fx=-f*ux/u,fz=-f*uz/u;vx[i]+=fx;vz[i]+=fz;wx[i]-=2.5*fz/R;wz[i]+=2.5*fx/R;}
  else{vx[i]-=ux*2/7;vz[i]-=uz*2/7;const v=sq(vx[i]*vx[i]+vz[i]*vz[i]),d=P.RO*G*H*(v<.12?1.8:1);if(v<=d){vx[i]=vz[i]=wx[i]=wz[i]=wy[i]=0;mv[i]=0;continue;}const k=1-d/v;vx[i]*=k;vz[i]*=k;wz[i]=-vx[i]/R;wx[i]=vz[i]/R;}
  const w=2.5*P.SP*G*H/R;wy[i]=wy[i]>w?wy[i]-w:wy[i]<-w?wy[i]+w:0;x[i]+=vx[i]*H;z[i]+=vz[i]*H;any=1;}
 if(!any)return false;
 for(let i=0;i<16;i++)if(on[i])for(let j=i+1;j<16;j++){if(!on[j]||!mv[i]&&!mv[j])continue;const dx=x[j]-x[i],dz=z[j]-z[i],q=dx*dx+dz*dz;if(q>=4*R*R||q<1e-12)continue;const d=sq(q),nx=dx/d,nz=dz/d,o=(2*R-d)/2;x[i]-=nx*o;z[i]-=nz*o;x[j]+=nx*o;z[j]+=nz*o;const vn=(vx[i]-vx[j])*nx+(vz[i]-vz[j])*nz;if(vn<=0)continue;const J=vn*(1+P.EB)/2;vx[i]-=J*nx;vz[i]-=J*nz;vx[j]+=J*nx;vz[j]+=J*nz;mv[i]=mv[j]=1;if(ev)ev('ball',i,vn,j);}
 for(let i=0;i<16;i++){if(!on[i]||!mv[i])continue;const X=x[i],Z=z[i],ax=X<0?-X:X,az=Z<0?-Z:Z;if(ax<hl-R&&az<hw-R)continue;
  let p=-1;for(let k=0;k<6;k++){const q=P.K[k],a=X-q[0],b=Z-q[1];if(a*a+b*b<q[2]*q[2])p=k;}if(p<0&&(ax>hl+.05||az>hw+.05)){let b=1e9;for(let k=0;k<6;k++){const q=P.K[k],d=(X-q[0])*(X-q[0])+(Z-q[1])*(Z-q[1]);if(d<b){b=d;p=k;}}}
  if(p>=0){const v=sq(vx[i]*vx[i]+vz[i]*vz[i]);on[i]=mv[i]=0;if(ev)ev('pot',i,v,p);continue;}
  for(let k=0;k<SG.length;k++){const g=SG[k],ex=g[2]-g[0],ez=g[3]-g[1];let t=((x[i]-g[0])*ex+(z[i]-g[1])*ez)/(ex*ex+ez*ez);t=t<0?0:t>1?1:t;const qx=x[i]-g[0]-ex*t,qz=z[i]-g[1]-ez*t,q=qx*qx+qz*qz;if(q>=R*R||q<1e-12)continue;const d=sq(q),nx=qx/d,nz=qz/d;x[i]+=nx*(R-d);z[i]+=nz*(R-d);const vn=vx[i]*nx+vz[i]*nz;if(vn>=0)continue;
   /* straight back with a loss; along it the rubber holds on: side spin turns into way */const ut=-vx[i]*nz+vz[i]*nx+wy[i]*R,m=-vn*(1+P.EC)*.22,au=ut<0?-ut:ut,J=(ut<0?1:-1)*(m<au*2/7?m:au*2/7);vx[i]+=-nx*vn*(1+P.EC)-nz*J;vz[i]+=-nz*vn*(1+P.EC)+nx*J;wy[i]+=2.5*J/R;wx[i]*=.55;wz[i]*=.55;if(ev)ev('rail',i,-vn,k);}}
 return true;};
P.run=(s,max=20)=>{const r={first:0,pots:[],rail:0};let n=0;const ev=(k,i,v,j)=>{if(k==='ball'){if(!r.first&&i===0)r.first=j;}else if(k==='pot')r.pots.push(i);else r.rail++;};while(P.step(s,ev)&&n++<max/H);r.t=n*H;return r;};
/* ================= the rules ================= */
P.kind=n=>n===0?0:n===8?3:n<8?1:2;P.of=(g,i)=>!g.gr?0:i?3-g.gr:g.gr;P.left=(g,k)=>{let n=0;for(let i=1;i<16;i++)if(g.b[i]&&P.kind(i)===k)n++;return n;};
/* what he may hit first */P.legal=(g,two)=>{const L=[];for(let i=1;i<16;i++)if(g.b[i])L.push(i);if(!two){const q=L.filter(i=>i!==8);return q.length?q:L;}const m=P.of(g,g.turn);if(!m)return L.filter(i=>i!==8);const q=L.filter(i=>P.kind(i)===m);return q.length?q:[8];};
P.rack=()=>{const b=Array(16).fill(0),S=[1,2,3,4,5,6,7,9,10,11,12,13,14,15],mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};mix(S);const so=S.splice(S.findIndex(n=>n<8),1)[0],st=S.splice(S.findIndex(n=>n>8),1)[0],two=mix([so,st]);b[0]=[-hl/2*1e5,0];let k=0;for(let r=0;r<5;r++)for(let c=0;c<=r;c++){const n=r===2&&c===1?8:r===4&&c===0?two[0]:r===4&&c===4?two[1]:S[k++],e=()=>(Math.random()-.5)*.0003;b[n]=[hl/2+r*R*1.7325*1.004+e(),(c-r/2)*2*R*1.006+e()].map(v=>Math.round(v*1e5));}return b;};
P.fresh=()=>({b:P.rack(),turn:0,gr:0,brk:1,hand:0,done:-1,n:[0,0]});
/* nothing on top of each other, and on the cloth */
P.place=(g,x,z)=>{const m=g.hand===1?-hl/2:hl-R;for(let n=0;n<40;n++){x=Math.max(-hl+R,Math.min(m,x));z=Math.max(-hw+R,Math.min(hw-R,z));let h=0;for(let i=1;i<16;i++){const q=g.b[i];if(!q)continue;const a=x-q[0]/1e5,b=z-q[1]/1e5,d=sq(a*a+b*b);if(d<2*R+.001){h=1;const u=(2*R+.002-d)/(d||1);if(d<1e-6)x-=2*R+.002;else{x+=a*u;z+=b*u;}}}if(!h)break;}return[x,z];};
const spot=(g,n)=>{for(let k=0;k<60;k++){const x=hl/2+(k%2?-1:1)*Math.ceil(k/2)*.02,q=[Math.round(x*1e5),0];if(Math.abs(x)<hl-R&&!g.b.some((o,i)=>o&&i!==n&&(o[0]-q[0])**2+(o[1]-q[1])**2<(2*R*1e5+40)**2)){g.b[n]=q;return;}}};
/* res = {first, pots}; g.b is the table after the shot, b0 before it */
P.rule=(g,res,two,b0)=>{const i=g.turn,m=two?P.of(g,i):0,L0={b:b0},own=m?P.left(L0,m):0,cue=res.pots.includes(0),P8=res.pots.includes(8),o=res.pots.filter(n=>n&&n!==8),out={foul:false,got:0,go:false,win:-1};g.n[i]++;
 out.foul=cue||!res.first||two&&(m?own?P.kind(res.first)!==m:res.first!==8:!g.brk&&res.first===8);
 if(P8){if(g.brk||!two&&P.left(L0,1)+P.left(L0,2)>0)spot(g,8);else if(!two){if(cue)spot(g,8);else out.win=0;}else out.win=m&&!own&&!out.foul?i:1-i;}
 if(out.win>=0){g.done=out.win;if(cue)g.b[0]=[-hl/2*1e5,0];return out;}
 if(two&&!m&&!g.brk&&!out.foul&&o.length){const k=P.kind(o[0]);g.gr=i?3-k:k;out.got=k;}const me=two?P.of(g,i):0;out.go=!out.foul&&(two?o.some(n=>!me||g.brk||P.kind(n)===me):true);
 if(cue)g.b[0]=[-hl/2*1e5,0];g.hand=out.foul?2:0;if(cue&&g.hand){const q=P.place(g,-hl/2,0);g.b[0]=q.map(v=>Math.round(v*1e5));}g.brk=0;if(two&&!out.go)g.turn=1-i;return out;};
/* ================= the computer player's head ================= */
const clear=(b,ax,az,bx,bz,no)=>{const ex=bx-ax,ez=bz-az,q=ex*ex+ez*ez;for(let i=1;i<16;i++){if(!b[i]||no.includes(i))continue;const px=b[i][0]/1e5-ax,pz=b[i][1]/1e5-az;let t=(px*ex+pz*ez)/q;t=t<0?0:t>1?1:t;const a=px-ex*t,c=pz-ez*t;if(a*a+c*c<4*R*R*.985)return false;}return true;};
P.ways=(g,two,cx,cz)=>{const b=g.b,out=[];for(const n of P.legal(g,two)){const x=b[n][0]/1e5,z=b[n][1]/1e5;P.K.forEach((k,ki)=>{let dx=k[3]-x,dz=k[4]-z;const d1=sq(dx*dx+dz*dz);if(d1<1e-3)return;dx/=d1;dz/=d1;if(ki>3&&Math.abs(dz)<.5)return;const gx=x-dx*2*R,gz=z-dz*2*R;if(Math.abs(gx)>hl-R||Math.abs(gz)>hw-R)return;const ex=gx-cx,ez=gz-cz,d2=sq(ex*ex+ez*ez),c=d2<1e-4?1:(ex*dx+ez*dz)/d2;if(c<.22||!clear(b,x,z,k[3],k[4],[n])||!clear(b,cx,cz,gx,gz,[n]))return;const vo=sq(2*P.RO*G*(d1+.35)+.10);out.push({n,k:ki,dx:ex,dz:ez,v:Math.min(5,sq(vo*vo/(c*c)*1.9+2*P.RO*G*d2)*1.12),q:Math.pow(c,1.4)/((.35+d1)*(.55+d2))});});}return out.sort((a,b)=>b.q-a.q);};
P.plan=function*(g,lv,two){const cx=g.b[0][0]/1e5,cz=g.b[0][1]/1e5;
 const tryIt=q=>{const s=P.load(g.b);P.hit(s,q.dx,q.dz,q.v,q.sx||0,q.sy||0);const r=P.run(s),h={...g,b:P.save(s),n:[0,0]},o=P.rule(h,r,two,g.b);let w=o.win>=0?(o.win===g.turn?500:-500):o.foul?-90:0;if(o.win<0){if(o.go&&r.pots.length)w+=100;const N=P.ways(h,two,h.b[0][0]/1e5,h.b[0][1]/1e5),b=N.length?N[0].q:0;w+=(o.go?1:-1)*Math.min(30,b*14);}return w;};
 if(g.brk)return{dx:hl/2-cx,dz:-cz+(Math.random()-.5)*.01,v:[4.2,4.9,5.4][lv],sx:0,sy:.05};
 const L=P.ways(g,two,cx,cz);let best=null,bw=-1e9;const see=q=>{const w=tryIt(q);if(w>bw){bw=w;best=q;}};
 if(lv===0){if(L.length){const q=L[Math.floor(Math.random()*Math.min(2,L.length))];return{...q,sx:0,sy:0};}}
 else for(const q of L.slice(0,lv===1?3:7)){for(const[sy,f]of lv===1?[[0,1]]:[[0,1],[.35,1.1],[-.4,1.25],[0,1.5]]){see({...q,v:Math.min(5.4,q.v*f),sx:0,sy});yield;}}
 if(bw>=90)return best;/* nothing falls: a shot that isn't a foul and leaves little */
 const T=P.legal(g,two);for(const n of T.slice(0,8)){const x=g.b[n][0]/1e5-cx,z=g.b[n][1]/1e5-cz,d=sq(x*x+z*z);for(const o of lv?[0,-1.3,1.3]:[0]){const px=-z/d*o*R,pz=x/d*o*R;see({dx:x+px,dz:z+pz,v:[1.3,1.1,1.0][lv]+d*.5,sx:0,sy:0});yield;}}
 if(bw<-60)for(let i=0,n=lv?60:20;i<n;i++){const a=(i+Math.random())/n*Math.PI*2;see({dx:Math.cos(a),dz:Math.sin(a),v:2.2,sx:0,sy:0});yield;if(bw>-30)break;}
 return best;};
P.err=(q,lv)=>{/* how far off he is */const a=GAM.gauss()*[.017,.0062,.0021][lv],c=Math.cos(a),s=Math.sin(a),l=Math.hypot(q.dx,q.dz),x=q.dx/l,z=q.dz/l;return{...q,dx:x*c-z*s,dz:x*s+z*c,v:q.v*(1+GAM.gauss()*[.12,.06,.03][lv])};};
/* where a ball sent this way goes first: → {t, n (0 = a cushion), x, z} */
P.cast=(b,cx,cz,dx,dz)=>{let t=1e9,n=0;for(let i=1;i<16;i++){if(!b[i])continue;const x=b[i][0]/1e5-cx,z=b[i][1]/1e5-cz,p=x*dx+z*dz;if(p<=0)continue;const q=x*x+z*z-p*p;if(q>=4*R*R)continue;const u=p-sq(4*R*R-q);if(u<t){t=u;n=i;}}const X=dx>0?(hl-R-cx)/dx:dx<0?(-hl+R-cx)/dx:1e9,Z=dz>0?(hw-R-cz)/dz:dz<0?(-hw+R-cz)/dz:1e9,w=Math.max(0,Math.min(X,Z));if(w<t){t=w;n=0;}return{t,n,x:cx+dx*t,z:cz+dz*t};};
}
