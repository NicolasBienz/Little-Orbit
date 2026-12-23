/* ---------- stairs and ladders in styles ----------
   Every stair here climbs from one floor to the next in a tile. One set of numbers says where its steps are, for the drawing and for the feet: stLay(rec) → the flights; stairBox (11) is made from it, so change a step there and both follow.
   A flight f = {n steps, go: how deep a step, h: how high, y0: where it starts, w: how wide, top}: drawn in its own group, its foot at z 0, climbing to -z, right = +x; f.nose(z) = the height of the line over the noses.
   The last step's top is the floor above, its back edge the edge of the tile (z -1; L: x +1; switchback: z +1), whether or not there's a floor under the stairs or the ground there is raised (stRise).
   A construction (S) knows how to draw a flight (S.fl), a landing (S.land) and what its railing is made of (S.rl); stairs, L stairs and switchbacks share them. */
{const PI=Math.PI,{V,rr,swp,rod,ball,ell,curl}=SHP,both=f=>{f(1);f(-1);},N=12;
/* ================= where the steps are ================= */
/* from this floor to the one above, metres */
const stRise=rec=>{if(!rec||!rec.lot||rec.i==null)return WALL_H;try{return Math.round(((rec.l||0)+1)*WALL_H*1000+40-lotY(rec)*1000)/1000;}catch(e){return WALL_H;}};
const mkF=(n,go,h,y0,w,o)=>({n,go,h,y0,w,top:y0+n*h,nose:z=>y0+h-z*h/go,...o});
const LAYS=new Map();
/* kind: one, ell, sw (and what they stand in for). x, z, ry: where a flight's group stands */
const stLay=(kind,H=WALL_H)=>{const k=kind+H;let q=LAYS.get(k);if(q)return q;const n=Math.max(4,Math.abs(H-WALL_H)<.2?N:Math.round(H/.25)),h=H/n;
  if(kind==='one')q={H,h,fl:[mkF(n,2/n,h,0,1.12,{x:0,z:1,ry:0})]};
  else{const a=Math.ceil(n/2)-1,b=n-a-1,yl=(a+1)*h;
    if(kind==='ell')q={H,h,fl:[mkF(a,1.05/a,h,0,.85,{x:-.475,z:1,ry:0}),mkF(b,1.05/b,h,yl,.85,{x:-.05,z:-.475,ry:-PI/2})],land:{x0:-.9,x1:-.05,z0:-.9,z1:-.05,y:yl}};
    else q={H,h,fl:[mkF(a,1.4/a,h,0,.88,{x:-.46,z:1,ry:0}),mkF(b,1.4/b,h,yl,.88,{x:.46,z:-.4,ry:PI})],land:{x0:-.9,x1:.9,z0:-.9,z1:-.4,y:yl}};}
  /* what you walk on: [x0, x1, z0, z1, top] in the thing's own frame */
  q.box=[];for(const f of q.fl)for(let i=0;i<f.n;i++){const c=Math.round(Math.cos(f.ry)),s=Math.round(Math.sin(f.ry)),P=[[-f.w/2,-i*f.go],[f.w/2,-(i+1)*f.go]].map(([x,z])=>[f.x+x*c+z*s,f.z-x*s+z*c]);q.box.push([Math.min(P[0][0],P[1][0]),Math.max(P[0][0],P[1][0]),Math.min(P[0][1],P[1][1]),Math.max(P[0][1],P[1][1]),f.y0+(i+1)*f.h]);}
  if(q.land)q.box.push([q.land.x0,q.land.x1,q.land.z0,q.land.z1,q.land.y]);LAYS.set(k,q);return q;};
const KIND={stairs:'one',neonstairs:'one',nstairs:'one',logstairs:'one',lstairs:'ell',switchstairs:'sw'};
{const b0=stairBox;stairBox=it=>KIND[it.type]?stLay(KIND[it.type],stRise(it)).box:b0(it);}

/* ================= shapes ================= */
const area=P=>{let a=0;for(let i=0,n=P.length;i<n;i++){const p=P[i],q=P[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1];}return a/2;},
 tidy=P=>{P=P.filter((p,i)=>{const q=P[(i+P.length-1)%P.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4;});return area(P)<0?P.slice().reverse():P;},
 /* what's left of an outline where a x + b y ≤ c */clip=(P,a,b,c)=>{const o=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],u=a*p[0]+b*p[1]-c,v=a*q[0]+b*q[1]-c;if(u<=1e-9)o.push(p);if((u<-1e-9&&v>1e-9)||(u>1e-9&&v<-1e-9)){const t=u/(u-v);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});return o;},
 insP=(P,o)=>{const n=P.length;return P.map((p,k)=>{const a=P[(k-1+n)%n],b=P[(k+1)%n],e=(q,r)=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return[(r[1]-q[1])/l,-(r[0]-q[0])/l];},u=e(a,p),v=e(p,b),d=Math.max(.3,1+u[0]*v[0]+u[1]*v[1]);return[p[0]-(u[0]+v[0])/d*o,p[1]-(u[1]+v[1])/d*o];});},
 shp=(P,H=[])=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(...p)));for(const h of H)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));return s;};
/* a solid from an outline in x y, t thick round z 0, its edges broken by b (or o.prof: [[outwards, z]...] from the front to the back). The pattern is laid in metres: o.a the way the grain runs on its faces (radians from +x), o.thru: through its thickness
   (boards seen end on), o.iso: bricks and stone, level all round. o.H: holes */
const ext=(P,t,o={})=>{P=tidy(P);const h=t/2,b=Math.min(o.b??.003,h*.9),E=o.prof||(b?[[-b,h],[0,h-b],[0,-h+b],[-b,-h]]:[[0,h],[0,-h]]),L=[swp(P,E,{cs:o.cs??.8})],cap=(off,z,s)=>{const g=new THREE.ShapeGeometry(shp(off<-1e-5?insP(P,-off):P,o.H),6),q=g.attributes.position,n=g.attributes.normal;for(let i=0;i<q.count;i++){q.setZ(i,z);n.setZ(i,s);}if(s<0){const X=g.index.array;for(let i=0;i<X.length;i+=3){const t=X[i];X[i]=X[i+1];X[i+1]=t;}}L.push(g);};
  if(o.H)for(const q of o.H)L.push((()=>{const g=swp(tidy(q),[[0,h],[0,-h]],{cs:.8}),X=g.index.array,n=g.attributes.normal;for(let i=0;i<X.length;i+=3){const t=X[i];X[i]=X[i+1];X[i+1]=t;}for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return g;})());
  if(o.f!==0)cap(E[0][0],E[0][1],1);if(o.f!==0)cap(E[E.length-1][0],E[E.length-1][1],-1);const nc=L.length-(o.f===0?0:2);
  const a=o.a??(o.iso?PI/2:0),dx=Math.cos(a),dy=Math.sin(a),ou=o.ou||0,ov=o.ov||0;L.forEach((g,gi)=>{const p=g.attributes.position,n=g.attributes.normal,U=g.attributes.uv,side=gi<nc;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=x*dx+y*dy,e=y*dx-x*dy;let u,v;
      if(o.thru){if(side){u=U.getY(i)*1.8;v=z;}else{u=x;v=y*.3;}}else if(!side){u=e;v=d;}else if(Math.abs(n.getX(i)*dx+n.getY(i)*dy)>.7){u=z;v=e*(o.iso?1:.3);}else{u=z;v=d;}U.setXY(i,u/.6+ou,v/1.8+ov);}});
  const g=mergeGeometries(L);g.userData.uvok=1;return g;};
/* that solid standing in the plane of a flight: outline in [z, y], its middle at x */
const pz=(K,g,P,t,m,x,o={})=>K.put(g,ext(P,t,{ou:o.iso?0:K.rnd(),ov:o.iso?0:K.rnd(),...o}),m,x,0,0,{ry:-PI/2,gr:'r'});
/* a board across the flight with its cross-section in [z, y] */
const px=(K,g,P,w,m,x=0,o={})=>pz(K,g,P,w,m,x,{thru:1,b:.004,...o});
/* cross-section of a tread: top at y, front at z0, back at z1; e: bull, bev, sq, cove (a small moulding under the nose) */
const trP=(z0,z1,y,t,e='bull')=>{const P=[[z1,y-t]];if(e==='bull'){for(let i=0;i<=6;i++){const a=-PI/2+PI*i/6;P.push([z0-t*.42+Math.cos(a)*t*.42,y-t/2+Math.sin(a)*t/2]);}}else if(e==='bev'){P.push([z0-t*.55,y-t],[z0,y-t*.45],[z0,y-.006],[z0-.006,y]);}else P.push([z0-.004,y-t],[z0,y-t+.004],[z0,y-.006],[z0-.006,y]);P.push([z1,y]);return P;};
/* strings. closed: a plank from dn under the line of the noses to up over it; cut: sawn out under every step (tt: how thick the treads are, rt: the risers) */
const strP=(f,up,dn,o={})=>{const L=f.n*f.go,z0=o.z0??0,z1=-L+(o.e||0);let P=[[z0+.5,f.nose(z0+.5)-dn],[z0+.5,f.nose(z0+.5)+up],[z1-.5,f.nose(z1-.5)+up],[z1-.5,f.nose(z1-.5)-dn]];P=clip(P,0,-1,-(o.yb??f.y0));P=clip(P,1,0,z0);P=clip(P,-1,0,-z1);return clip(P,0,1,o.yt??f.top);},
 cutP=(f,dn,tt,o={})=>{const P=[],L=f.n*f.go,yb=o.yb??f.y0,ln=z=>f.nose(z)-dn;for(let k=0;k<f.n;k++)P.push([-k*f.go,f.y0+k*f.h-(k?tt:0)],[-k*f.go,f.y0+(k+1)*f.h-tt]);P.push([-L,f.top-tt]);const e=ln(-L);P.push([-L,Math.max(e,yb)]);const zc=(yb-f.y0-f.h+dn)*f.go/-f.h;/* where it comes down to the floor */if(zc<0&&zc>-L)P.push([zc,yb],[0,yb]);else P.push([0,Math.max(ln(0),yb)]);return P;};
/* a handrail's cross-section, w wide and round on top, swept round its long outline */
const RND=(w,r=.4)=>{const h=w/2,q=h*r;return[[-q,h],[-q*.3,h-q*.3],[0,h-q],[0,-h+q],[-q*.3,-h+q*.3],[-q,-h]];};
/* ================= railings =================
   S.rl = {in: how far its middle is from the side, rh: its underside over the noses, nb/nt: how far the posts stand from the ends, per: balusters a step, post(K,g,x,z,y0,y1,{top, s}), rail(K,g,f,x,z0,z1,y=>…,s), bal(K,g,x,y0,y1,z,i,f), up: balusters start this high over the noses (else on the treads), extra(...)} */
const railing=(K,g,f,s,R)=>{const inn=f.kind!=='one'&&s>0&&!f.flat,x=f.kind==='sw'&&inn?s*(f.w/2-.016):s*(f.w/2-R.in),L=f.n*f.go,zb=-(f.nb??R.nb??.05),zt=-L+(f.nt??R.nt??.05),rh=R.rh+(f.h?0:R.lh??.10),y=z=>f.nose(z)+rh;
  if(f.pb!==0)R.post(K,g,x+(f.pbx||0),zb,f.pyb??f.y0,Math.max(y(zb),f.ymin||0)+(R.pt||.10),{s,flat:f.flat});if(f.pt!==0)R.post(K,g,x+(f.ptx||0),zt,f.pyt??(f.flat?f.y0:f.top-(R.drop??.34)),Math.max(y(zt)-(f.flat||f.pyt!=null?0:f.h*.35),f.ymax||0)+(R.pt||.10),{top:!f.flat&&f.last,s,flat:f.flat,mid:f.pyt!=null});
  R.rail&&R.rail(K,g,f,x,zb,zt,y,s);if(R.bal){const per=f.flat?1:R.per||2;let i=0;for(let k=0;k<f.n;k++)for(let m=0;m<per;m++){const z=-(k+(m+.5)/per)*f.go;if(z>zb-(R.clr||.055)||z<zt+(R.clr||.055))continue;R.bal(K,g,x,R.up!=null?f.nose(z)+(f.h?R.up:R.upf??0):f.y0+(k+1)*f.h,y(z)+.012,z,i++,f);}}
  if(R.extra)R.extra(K,g,f,x,zb,zt,y,s);};
/* a straight piece of handrail between two z, along the pitch: h high */
const strip=(z0,z1,y,h,d=0)=>[[z0,y(z0)+d],[z0,y(z0)+h+d],[z1,y(z1)+h+d],[z1,y(z1)+d]];
const pitch=f=>Math.atan2(f.h,-f.go);
/* the group for a flight's small parts */const fine=(K,g)=>g.userData.fine||K.fine;
const two=(K,F,x,y,z,ry)=>{const g=K.grp(F,x,y,z,0,ry,0);g.userData.fine=K.grp(K.fine,x,y,z,0,ry,0);return g;};
/* a level railing from A to B ([x, z]) at height y: the same railing on a flight that doesn't climb */
const level=(K,A,B,y,R,o={})=>{const d=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(d/(R.gap||.12)));if(d<.05)return;const g=two(K,K.F,A[0],0,A[1],Math.atan2(-(B[0]-A[0]),-(B[1]-A[1])));railing(K,g,mkF(n,d/n,0,y,R.in*2,{flat:1,nb:0,nt:0,...o}),1,R);};
/* ================= putting a stair together ================= */
const SIDES={both:'Both sides',r:'Right side',l:'Left side',gal:'Round the opening too',none:'None'},SIDE2={both:'Both sides',in:'Open side',gal:'Round the opening too',none:'None'};
const build=(S,kind)=>(K,L,rec)=>{const q=stLay(kind,stRise(rec)),F=K.F,r=L.r||'none',R=S.rl,all=r==='both'||r==='gal',ON=R&&r!=='none',e=R?R.in:0;
  q.fl.forEach((f,i)=>{const g=two(K,F,f.x,0,f.z,f.ry),f2={...f,i,first:i===0,last:i===q.fl.length-1,kind,rail:ON,g};S.fl(K,g,f2,L,q);if(!ON)return;const y2=q.land?q.land.y+q.h+R.rh:0;
    if(all||r==='r'||r==='in')railing(K,g,{...f2,/* one post in the corner of the turn */...(q.land?(i?{pb:0,nb:kind==='ell'?-.015:-.01}:{nt:kind==='ell'?-.015:-.01,ptx:kind==='ell'?.03-e+.0:.036,pyt:R.legs?0:f.top-.34,ymax:y2}):{})},1,R);
    if(all||r==='l')railing(K,g,{...f2,...(q.land?(i?{nb:-.045,pyb:f.y0}:{pyt:R.legs?0:f.top-.34}):{})},-1,R);});
  if(q.land){const l={...q.land,kind,rail:ON};S.land(K,two(K,F,0,0,0,0),l,L,q);
    if(all){const t=R.nt??.05;if(kind==='ell'){level(K,[l.x0+e,l.z1+t],[l.x0+e,l.z0+e],l.y,R,{pb:0});level(K,[l.x0+e,l.z0+e],[l.x1-.045,l.z0+e],l.y,R,{pb:0,pt:0});}
      else{level(K,[l.x0+e,l.z1+t],[l.x0+e,l.z0+e],l.y,R,{pb:0});level(K,[l.x0+e,l.z0+e],[l.x1-e,l.z0+e],l.y,R,{pb:0});level(K,[l.x1-e,l.z0+e],[l.x1-e,l.z1-.045],l.y,R,{pb:0,pt:0});}}}
  if(R&&r==='gal'){const e=.05,c=[[-1+e,-1+e],[1-e,-1+e],[1-e,1-e],[-1+e,1-e]],/* open where you step off */open=kind==='one'?0:kind==='ell'?1:2;for(let k=1;k<4;k++)level(K,c[(open+k)%4],c[(open+k+1)%4],q.H,R,{pb:k===1?1:0});}};
/* ================= constructions ================= */
const sq=(K,g,x,z,y0,y1,w,m,b=.006)=>K.box(g,w,y1-y0,w,m,x,(y0+y1)/2,z,{b});
/* a four-sided cap: w wide, h high */
const cap4=(K,g,x,y,z,w,h,m)=>K.put(g,(()=>{const g=new THREE.CylinderGeometry(w*.16,w*.7071,h,4,1);g.rotateY(PI/4);const q=g.toNonIndexed();q.computeVertexNormals();q.deleteAttribute('uv');return q;})(),m,x,y+h/2,z);
/* a handrail with rounded edges, hh high, ww wide, from post to post */
const hrail=(K,g,f,x,z0,z1,y,m,ww,hh,r=.4,o={})=>pz(K,g,strip(z0,z1,y,hh,o.d||0),ww,m,x,{a:pitch(f),prof:RND(Math.min(ww,hh),r).map(([a,b])=>[a,b*ww/Math.min(ww,hh)]),...o});
/* a round tube through points [x, y, z] */
const tub=(K,g,P,r,m,o={})=>K.rod(g,P,r,m,{s:8,...o});
/* turned from [radius, height 0..1] of h metres */
const lathe=(K,g,P,h,m,x,y,z,n=8)=>K.turn(g,P.map(([r,q])=>[r,q*h]),m,x,y,z,{n});
/* a square bar twisted along its length: r half its diagonal */
const twG={},twist=(r,h,turns,s=6,n=16,k=.24,lobes=2)=>{const id=[r,h.toFixed(3),turns,s,n,k,lobes].join();if(twG[id])return twG[id];const p=[],uv=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=s;i++){const a=i/s*2*PI+j/n*turns*2*PI,q=r*(1-k+k*Math.cos(lobes*(i/s*2*PI)));p.push(Math.cos(a)*q,j/n*h,Math.sin(a)*q);uv.push(i/s*r*8,j/n*h/1.8);}for(let j=0;j<n;j++)for(let i=0;i<s;i++){const a=j*(s+1)+i,b=a+1,c=a+s+1,d=c+1;I.push(a,c,b,b,c,d);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();g.userData.uvok=1;return twG[id]=g;};
/* everything under the steps, down to the floor (yb): the outline of the flight in [z, y], tt under the treads */
const solidP=(f,tt,yb=0)=>{const P=[];for(let k=0;k<f.n;k++)P.push([-k*f.go,k?f.y0+k*f.h-tt:yb],[-k*f.go,f.y0+(k+1)*f.h-tt]);P.push([-f.n*f.go,f.top-tt],[-f.n*f.go,yb]);return P;};
/* an arch cut out of the foot of an outline, from z a to z b (a > b), springing at y s, top at y t */
const archCut=(a,b,s,t,n=16,yb=0)=>{const P=[[a,yb]],r=(a-b)/2,c=(a+b)/2;for(let i=0;i<=n;i++){const q=PI*i/n;P.push([c+Math.cos(q)*r,s+Math.sin(q)*(t-s)]);}P.push([b,yb]);return P;};
/* the stones round that arch, standing out d on the face at x (s: which side) */
const vous=(K,g,a,b,s0,t,m,x,s,o={})=>{const n=o.n||9,w=o.w||.12,r=(a-b)/2,c=(a+b)/2,h=t-s0;for(let i=0;i<n;i++){const q0=PI*(i+.03)/n,q1=PI*(i+.97)/n,key=i===(n-1)/2,W=key?w*1.45:w,E=(q,k)=>[c+Math.cos(q)*(r+k),s0+Math.sin(q)*(h+k)],P=[];for(let j=0;j<=3;j++)P.push(E(q0+(q1-q0)*j/3,-.012));for(let j=3;j>=0;j--)P.push(E(q0+(q1-q0)*j/3,W+(key?0:(i&1)*.02)));pz(K,g,P,key?.075:.055,m,x-s*(key?.012:.014),{iso:1,b:.008});}};
const S={};
/* ---- planks: two thick strings, the treads housed in them and wedged from outside, bolts, square posts and boards along the side ---- */
S.plank={rl:{in:.036,rh:.80,nb:.055,nt:.055,pt:.13,legs:1,drop:.06,post(K,g,x,z,y0,y1,o){const w=.078,F=fine(K,g);sq(K,g,x,z,y0,y1-.02,w,K.b,.007);K.box(g,.096,.018,.096,K.b,x,y1-.013,z,{b:.005,gr:'h'});cap4(K,g,x,y1-.004,z,.086,.032,K.b);if(!o.top&&!o.flat&&!o.mid)for(const y of[.10,.24])K.bolt(F,K.M,x+o.s*.040,y0+y,z,{d:o.s>0?'x':'-x',r:.011});},
   rail(K,g,f,x,z0,z1,y,s){const a=pitch(f),i=f.kind==='sw'&&s>0&&!f.flat?x:x-s*.046;hrail(K,g,f,i===x?x:x-s*.010,z0-.036,z1+.036,y,K.b,i===x?.062:.080,.050,.3);for(const d of[-.24,-.47])pz(K,g,strip(z0-(i===x?.036:-.036),z1+(i===x?.036:-.036),y,.110,d),.024,K.b,i,{a});if(i!==x)for(const z of[z0,z1])for(const d of[-.24,-.47])both(q=>K.screw(fine(K,g),K.M,i-s*.012,y(z+q*.018)+d+.057+q*.018,z+q*.018,{d:s>0?'-x':'x',r:.007}));}},
 fl(K,g,f){const w=f.w,a=pitch(f),t=.052,G=fine(K,g);both(s=>pz(K,g,strP(f,.055,.27,{yb:f.y0-(f.first?0:.30)}),t,K.b,s*(w/2-t/2),{a,b:.007}));
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,last=k===f.n-1;px(K,g,trP(-k*f.go+.034,-(k+1)*f.go-(last?0:.026),y,.044,'bull'),w-2*t+.004,K.a);
     both(s=>{const X=s*(w/2+.004);K.box(G,.012,.030,.085,K.a,X,y-.023,-(k+.5)*f.go,{gr:'z',b:.003});K.box(G,.015,.011,.092,K.b,X,y-.023,-(k+.5)*f.go,{gr:'z',b:.003,rx:.07});});}
   for(const k of[1,Math.floor(f.n/2),f.n-2]){const y=f.y0+(k+1)*f.h-.062,z=-(k+.62)*f.go;K.tube(g,[-w/2,y,z],[w/2,y,z],.007,K.M,{s:7});both(s=>K.bolt(G,K.M,s*w/2,y,z,{d:s>0?'x':'-x',r:.012}));}
   if(f.last){/* the beam it hangs on, and its two legs */const z=-f.n*f.go;K.box(g,w-2*t,.17,.045,K.b,0,f.top-.135,z+.0245,{gr:'h',b:.005});both(s=>{const X=s*(w/2-.036);sq(K,g,X,z+.055,0,f.top-.055,.078,K.b,.007);if(f.kind==='one')pz(K,g,[[z+.09,1.02],[z+.09,1.13],[z+.62,.42],[z+.62,.31]],.040,K.b,X,{a:PI/2+.9,b:.005});});K.box(g,w-.10,.10,.035,K.b,0,.62,z+.055,{gr:'h',b:.005});}},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,n=Math.round(d/.14);for(let i=0;i<n;i++)K.box(g,w,.044,d/n-.003,K.a,cx,l.y-.022,l.z0+d/n*(i+.5),{gr:'h',b:.005});
   for(const z of[l.z0+.03,l.z1-.03])K.box(g,w-.02,.17,.045,K.b,cx,l.y-.130,z,{gr:'h',b:.005});for(const x of[l.x0+.03,cx,l.x1-.03])K.box(g,.045,.16,d-.10,K.b,x,l.y-.127,cz,{gr:'z',b:.005});
   for(const x of[l.x0+.045,l.x1-.045])for(const z of[l.z0+.045,l.z1-.045]){sq(K,g,x,z,0,l.y-.05,.078,K.b,.007);const e=x<cx?1:-1;K.bar2(g,x,l.y-.52,x+e*.26,l.y-.215,.045,.045,z,K.b,.005);}}};
/* ---- a country house: strings sawn out in steps, painted risers, wooden treads that lap over, scrolls under their ends, turned balusters ---- */
const BAL=[[.017,0],[.017,.10],[.011,.115],[.019,.14],[.019,.155],[.012,.17],[.0205,.27],[.017,.40],[.0105,.66],[.017,.70],[.0105,.73],[.0105,.90],[.0125,1]];
S.country={rl:{in:.055,rh:.80,nb:.045,nt:.050,per:2,pt:.12,drop:.42,post(K,g,x,z,y0,y1,o){const w=.088,m=K.c,h=y1-y0,b=o.flat?.30:Math.min(.42,h*.38);if(o.top||o.mid&&y0>.01){const e=y0+.02;K.turn(g,[[0,-.075],[.018,-.068],[.030,-.045],[.026,-.020],[.016,-.010],[.036,0],[.036,.02]],m,x,e,z,{n:14});}
     const yb=o.top||o.mid?y0+.02:y0,y2=y1-.20,y3=o.top||o.mid?Math.max(yb+.55,y1-.62):yb+b;sq(K,g,x,z,yb,y3,w,m,.008);sq(K,g,x,z,y2,y1-.02,w,m,.008);const H=y2-y3;if(H>.02)lathe(K,g,[[.040,0],[.040,.06],[.026,.09],[.036,.16],[.040,.28],[.034,.50],[.025,.78],[.038,.86],[.026,.92],[.040,.96],[.040,1]],H,m,x,y3,z,14);
     K.box(g,w+.024,.020,w+.024,m,x,y1-.010,z,{b:.007,gr:'h'});K.turn(g,[[.030,0],[.020,.010],[.018,.018],[.034,.030],[.046,.052],[.047,.068],[.040,.090],[.022,.106],[0,.110]],m,x,y1,z,{n:16});},
   rail(K,g,f,x,z0,z1,y){hrail(K,g,f,x,z0-.03,z1+.03,y,K.c,.062,.050,.42,{d:.012});hrail(K,g,f,x,z0-.03,z1+.03,y,K.c,.048,.020,.2);},
   bal(K,g,x,y0,y1,z){K.box(g,.034,.10,.034,K.b,x,y0+.05,z,{b:.003});lathe(K,g,BAL.slice(2),y1-y0-.095,K.b,x,y0+.09,z,7);}},
 fl(K,g,f){const w=f.w,t=.034,tt=.034,ov=f.kind==='one'?.022:0,wd=w-.05;both(s=>pz(K,g,cutP(f,.41,tt,{yb:f.first?0:f.y0-.32}),t,K.b,s*(wd/2-t/2),{a:pitch(f),b:.004}));pz(K,g,cutP(f,.41,tt,{yb:f.first?0:f.y0-.32}),t,K.b,0,{a:pitch(f),b:.002});
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1;px(K,g,trP(z+.036,z-f.go-(last?0:.004),y,tt),wd+.05+ov*2,K.a);/* a small moulding under the nose */px(K,g,[[z,y-tt-.022],[z+.007,y-tt-.020],[z+.016,y-tt-.010],[z+.020,y-tt],[z,y-tt]],wd+.012,K.b,0,{b:.001});
     K.box(g,wd-2*t,f.h-tt-.002,.016,K.b,0,y-f.h/2-tt/2,z-.009,{gr:'h',b:.0015});
     /* a scroll under the end of each tread */if(f.kind==='one')both(s=>{const P=[[z-.006,y-tt-.004]],c=[[0,.140],[.012,.150],[.030,.142],[.034,.122],[.022,.108],[.034,.088],[.058,.074],[.080,.052],[.112,.040],[.134,.028],[.146,.006]];for(const[a,b]of c)P.push([z-.006-a,y-tt-.004-b]);pz(K,g,P,.009,K.c,s*(wd/2+.004),{a:PI,b:.003});});}
   if(f.last){const z=-f.n*f.go;K.box(g,wd-2*t,.22,.030,K.b,0,f.top-tt-.112,z+.0165,{gr:'h'});}},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,n=Math.round(d/.12);for(let i=0;i<n;i++)K.box(g,w,.034,d/n-.002,K.a,cx,l.y-.017,l.z0+d/n*(i+.5),{gr:'h',b:.003});
   for(const z of[l.z0+.032,l.z1-.032])K.box(g,w-.03,.24,.034,K.b,cx,l.y-.156,z,{gr:'h',b:.003});for(const x of[l.x0+.032,l.x1-.032])K.box(g,.034,.24,d-.03,K.b,x,l.y-.155,cz,{gr:'z',b:.003});K.box(g,w-.06,.012,d-.06,K.b,cx,l.y-.262,cz,{gr:'h'});
   for(const x of[l.x0+.055,l.x1-.055])for(const z of[l.z0+.055,l.z1-.055]){sq(K,g,x,z,0,.34,.086,K.c,.008);sq(K,g,x,z,l.y-.46,l.y-.036,.086,K.c,.008);lathe(K,g,[[.040,0],[.026,.04],[.038,.09],[.040,.30],[.027,.88],[.038,.94],[.040,1]],l.y-.80,K.c,x,.34,z,14);}}};
/* ---- a town house: closed below with panels and a cupboard door, a runner held by rods, twisted balusters, stout newels ---- */
const panelled=(K,g,O,x,s,m,o={})=>{/* an area of wall O in [z, y] on the side x: frame and raised panel */const P=tidy(O);if(area(P)<.01)return;const I=insP(P,o.st||.05),q=K.grp(g,x,0,0,0,s>0?PI/2:-PI/2,0),M=s>0?I.map(([z,y])=>[-z,y]):I;const T=tidy(M);
   K.put(q,swp(T,[[-.014,.004],[-.008,.012],[-.001,.013],[.006,.018],[.013,.016],[.016,0]]),m,0,0,0,{gr:'r'});const J=insP(T,.045);if(area(J)>.004&&J.every((p,i)=>true))K.put(q,ext(J,.022,{b:.009,a:PI/2,ou:K.rnd()}),m,0,0,.0,{gr:'r'});};
S.house={rl:{in:.055,rh:.80,nb:.060,nt:.060,per:2,up:.050,upf:0,pt:.10,drop:.36,clr:.075,post(K,g,x,z,y0,y1,o){const w=.112,m=K.a,yb=o.top?y0:y0;sq(K,g,x,z,yb,y1-.02,w,m,.006);if(!o.top&&!o.mid)K.put(g,swp(K.rectP(w,w),[[0,.14],[.008,.135],[.014,.120],[.014,.004],[.012,0],[0,0]],{f:null}),m,x,y0,z,{gr:'r',rx:-PI/2});
     /* a sunk panel on each face */const h=Math.min(.42,y1-yb-.40);if(h>.1)for(let i=0;i<4;i++){const q=K.grp(g,x,y1-.20-h/2,z,0,i*PI/2,0);K.put(q,swp(K.rectP(w-.036,h),[[-.004,w/2+.0005],[-.002,w/2+.006],[.003,w/2+.007],[.006,w/2]]),m,0,0,0,{gr:'r'});}
     K.put(g,swp(K.rectP(w,w),[[0,0],[.004,.004],[.016,.014],[.020,.020],[.020,.032],[-.02,.034]].reverse(),{f:null}),m,x,y1-.034,z,{gr:'r',rx:-PI/2});K.box(g,w,.012,w,m,x,y1-.006,z,{b:.001});K.turn(g,[[.034,0],[.030,.012],[.020,.020],[.024,.032],[.046,.050],[.058,.078],[.056,.100],[.042,.124],[.020,.138],[.010,.144],[0,.150]],m,x,y1,z,{n:18});},
   rail(K,g,f,x,z0,z1,y){hrail(K,g,f,x,z0-.04,z1+.04,y,K.a,.076,.040,.45,{d:.020});hrail(K,g,f,x,z0-.04,z1+.04,y,K.a,.046,.026,.2);},
   bal(K,g,x,y0,y1,z){const h=y1-y0;K.box(g,.034,h*.20,.034,K.a,x,y0+h*.09,z,{b:.003});K.put(g,twist(.021,h*.60,2.5),K.a,x,y0+h*.19,z,{gr:'r'});K.box(g,.034,h*.23,.034,K.a,x,y1-h*.105,z,{b:.003});}},
 fl(K,g,f){const w=f.w,t=.045,tt=.034,L=f.n*f.go,rw=w*.62;/* strings with a moulded cap */both(s=>{const X=s*(w/2-t/2-.008);pz(K,g,strP(f,.045,.30,{yb:f.first?0:f.y0-.3}),t,K.a,X,{a:pitch(f),b:.004});hrail(K,g,f,X,0,-L,z=>Math.min(f.nose(z)+.040,1e9),K.a,.066,.022,.4,{});});
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1;px(K,g,trP(z+.030,z-f.go-(last?0:.004),y,tt),w-2*t-.012,K.a);K.box(g,w-2*t-.014,f.h-tt,.016,K.b,0,y-f.h/2-tt/2,z-.009,{gr:'h',b:.0015});
     /* the runner: over the nose, down the riser */const C=[],n=5;C.push([z-f.go+(last?.02:.001),y+.0005],[z+.016,y+.0005]);for(let i=0;i<=n;i++){const a=PI/2-PI*i/n;C.push([z+.016+Math.cos(a)*.020,y-tt/2+Math.sin(a)*(tt/2+.0005)]);}C.push([z+.002,y-tt-.004],[z+.002,y-f.h+.001]);const O=[];C.forEach(([a,b],i)=>{const p=C[Math.max(0,i-1)],q=C[Math.min(C.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1]);O.push([a-(q[1]-p[1])/l*.008,b+(q[0]-p[0])/l*.008]);});const cl=O.map(([a,b],i)=>{const c=C[i];return[Math.max(a,c[0]),b];});
     px(K,g,[...C,...C.map((c,i)=>{const p=C[Math.max(0,i-1)],q=C[Math.min(C.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[c[0]-(q[1]-p[1])/l*.008,c[1]-(p[0]-q[0])/l*-.008];}).reverse()],rw,K.c,0,{b:0});
     const yr=y-f.h+.016,zr=z+.013;if(k){K.tube(g,[-rw/2-.05,yr,zr],[rw/2+.05,yr,zr],.0055,K.M,{s:7});both(s=>{K.put(fine(K,g),ball(.010,8,6),K.M,s*(rw/2+.052),yr,zr);K.box(fine(K,g),.010,.028,.012,K.M,s*(rw/2+.026),yr,zr-.004,{b:.002});});}}
   /* below: panels between uprights */const yb=0,W=w-.05,z1=-L+.004;for(const s of[1,-1]){const X=s*(W/2-.012);let P=[[-.02,f.nose(-.02)-.29],[-.02,yb],[z1,yb],[z1,f.nose(z1)-.29]];P=clip(P,0,-1,-yb);pz(K,g,P,.022,K.b,X,{a:PI/2,b:.002});K.box(g,.030,.11,L-Math.max(.0,f.first?.42:0),K.b,X+s*.004,.055,-(L+Math.max(0,f.first?.42:0))/2,{gr:'z',b:.005});
     const n=Math.max(2,Math.round(L/.42));for(let i=0;i<n;i++){const a=-.02-(L-.03)*i/n,b=-.02-(L-.03)*(i+1)/n;let Q=[[a,.12],[a,f.nose(a)-.30],[b,f.nose(b)-.30],[b,.12]];if(Q[1][1]<.30){const zz=(.30-f.nose(0)+.30)/-f.h*f.go;if(zz<b+.12)continue;Q=[[zz,.12],[zz,.31],[b,f.nose(b)-.30],[b,.12]];}panelled(K,g,Q,X+s*.011,s,K.b,{st:.045});}}
   if(f.last){/* the back: a door to the cupboard under the stairs */const H=f.top-tt,z=-L+.012;K.box(g,W,H,.022,K.b,0,H/2,z+.001,{b:.002});const q=K.grp(g,0,0,z-.008,0,PI,0);const dw=W*.72;K.put(q,swp(K.rectP(dw,2.05,.02),[[0,0],[0,.010],[.01,.014],[.045,.014],[.052,.008],[.052,0]]),K.b,0,0,0,{gr:'r'});K.front(q,'raised',dw-.01,.86,K.b,0,.47,-.002,{t:.014,s:.09});K.front(q,'raised',dw-.01,1.14,K.b,0,1.49,-.002,{t:.014,s:.09});K.pull(q,'knob',K.M,dw/2-.05,1.0,.012,{r:1.3,fine:fine(K,g)});panelled(K,g,[[0,0]],0,1,K.b);K.box(q,W-.04,.24,.012,K.b,0,H-.40,.004,{gr:'h',b:.004});}},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2;const n=Math.round(d/.12);for(let i=0;i<n;i++)K.box(g,w,.034,d/n-.0015,K.a,cx,l.y-.017,l.z0+d/n*(i+.5),{gr:'h',b:.002});K.put(g,swp(K.rectP(w,d),[[0,0],[.010,-.002],[.014,-.012],[.010,-.030],[.004,-.034],[0,-.036]],{f:null}),K.a,cx,l.y,cz,{gr:'r',rx:-PI/2});K.box(g,w-.05,l.y-.034,d-.05,K.b,cx,(l.y-.034)/2,cz,{b:.002});
   const side=(x,z,ry,W)=>{const q=K.grp(g,x,0,z,0,ry,0),k=Math.max(1,Math.round(W/.45));for(let i=0;i<k;i++)K.front(q,'raised',(W-.02)/k-.004,l.y-.22,K.b,-W/2+W*(i+.5)/k,(l.y-.22)/2+.12,-.002,{t:.014,s:.055});K.box(q,W+.02,.11,.018,K.b,0,.055,.006,{gr:'h',b:.005});};side(cx,l.z0+.025,PI,w-.05);side(l.x0+.025,cz,-PI/2,d-.05);if(l.kind==='sw')side(l.x1-.025,cz,PI/2,d-.05);
   /* the runner goes round */K.box(g,w*(l.kind==='sw'?.86:.72),.010,d*.72,K.c,cx+(l.kind==='sw'?0:.0),l.y+.004,cz,{b:.003});}};
/* ---- a castle: solid stone, each step one block, an arch below with its ring of stones, a wrought iron rail between stone piers ---- */
const pier=(K,g,x,z,y0,y1,w,m,o={})=>{sq(K,g,x,z,y0,y1,w,m,.010);if(o.base)sq(K,g,x,z,y0,y0+.13,w+.036,m,.012);K.put(g,swp(K.rectP(w,w),[[0,0],[.008,.004],[.026,.018],[.030,.026],[.030,.046],[.022,.054],[-.03,.062]].reverse(),{f:null}),m,x,y1-.004,z,{gr:'r',rx:-PI/2});};
S.stone={rl:{in:.078,rh:.80,nb:.082,nt:.040,per:2,pt:.10,drop:.02,clr:.05,gap:.14,lh:.10,post(K,g,x,z,y0,y1,o){if(o.top||o.flat||o.mid){const w=.034,b=o.mid?Math.max(y0,y1-1.30):y0;K.box(g,w,y1-b,w,K.h,x,(b+y1)/2,z,{b:.004});for(const q of[.30,.62])K.put(g,ball(.030,8,6),K.h,x,b+(y1-b)*q,z).scale.y=.7;K.put(g,ball(.034,10,8),K.h,x,y1+.022,z);K.box(g,.07,.014,.07,K.h,x,b+.007,z,{b:.004});}
     else{pier(K,g,x,z,y0,y1-.06,.15,K.a,{base:1});K.put(g,ball(.074,14,10),K.a,x,y1+.060,z);K.put(g,DK.CYL(.034,.03,10),K.a,x,y1+.004-.006,z);}},
   rail(K,g,f,x,z0,z1,y){const a=pitch(f),e=f.flat||f.i?0:.05;hrail(K,g,f,x,z0-e,z1,y,K.h,.046,.016,.35);hrail(K,g,f,x,z0-e,z1,y,K.h,.018,.012,.1,{d:-.17});if(f.flat)hrail(K,g,f,x,z0,z1,z=>f.y0+.07,K.h,.018,.012,.1);},
   bal(K,g,x,y0,y1,z,i,f){K.box(g,.015,y1-y0+.02,.015,K.h,x,(y0+y1)/2-.01,z,{b:.002});if(i%2){const y=y0+(y1-y0)*.42;/* a basket */K.put(g,twist(.030,.13,.75,8,8,.45,4),K.h,x,y-.065,z,{gr:'r'});for(const s of[-1,1])K.put(g,ball(.0125,7,5),K.h,x,y+s*.070,z);}else{const y=y1-.092;K.put(g,new THREE.TorusGeometry(.032,.0055,5,12),K.h,x,y,z+f.go/4*(f.flat?0:1),{ry:PI/2});}}},
 fl(K,g,f,L,q){const w=f.w,W=w-.05,tt=.085,len=f.n*f.go,m=K.b;let P=solidP(f,tt,0);const a=f.first?(f.kind==='one'?-.72:-.55):-.10,b=-len+.14,hi=f.nose(a)-.62,A=f.last&&f.kind!=='one'?{a:-.14,b:-len+.16,s:1.05,t:1.62}:f.first&&f.last?{a:-.86,b:-len+.17,s:.70,t:1.17}:null;
   if(A){const c=archCut(A.a,A.b,A.s,A.t);/* the outline goes round the arch: up the front, down the steps, along the floor */P.push(...c.slice().reverse());}
   pz(K,g,P,W,m,0,{iso:1,b:.006});if(A)both(s=>{vous(K,g,A.a,A.b,A.s,A.t,K.a,s*W/2,s,{n:f.kind==='one'?11:9,w:.115});for(const z of[A.a+.035,A.b-.035]){sq(K,g,s*(W/2-.02),z,A.s-.09,A.s-.01,.11,K.a,.010);}});
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1,j=(k*37%7)/7;/* one block of stone, a little hollow in the middle of its nose from all the feet */
     px(K,g,[[z-f.go-(last?0:.03),y-tt],[z+.012,y-tt],[z+.030,y-tt+.020],[z+.036,y-tt*.45],[z+.030,y-.014],[z+.016,y]].concat([[z-f.go-(last?0:.03),y]]),w-(k&1?.012:0),K.a,0,{iso:1,b:.010,ou:j,ov:j*2});}
   /* big corner stones at the foot of the back */if(f.last)both(s=>{for(let i=0;i<Math.floor((f.top-.2)/.30);i++){const l=i&1?.26:.17;K.box(g,.10,.285,l,K.a,s*(W/2-.044),.145+i*.30,-len+l/2+.004,{b:.012});}});},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,W=w-.05,D=d-.05;K.box(g,W,l.y-.085,D,K.b,cx,(l.y-.085)/2,cz,{b:.006});const n=l.kind==='sw'?3:2;for(let i=0;i<n;i++)for(let j=0;j<(l.kind==='sw'?1:2);j++){const a=w/n,b=d/(l.kind==='sw'?1:2);K.box(g,a-.003,.085,b-.003,K.a,l.x0+a*(i+.5),l.y-.0425,l.z0+b*(j+.5),{b:.010});}
   for(const x of[l.x0+.025,l.x1-.025])for(let i=0;i<Math.floor((l.y-.12)/.30);i++){const e=i&1?.26:.17,s=x<cx?1:-1;K.box(g,e,.285,.10,K.a,x+s*(e/2-.006),.145+i*.30,l.z0+.025+.044,{b:.012});}}};
/* ---- a hacienda: white plaster, painted tiles on the risers, terracotta treads, a wall for a railing, a niche for the firewood ---- */
S.tile={rl:{in:.060,rh:.66,nb:.075,nt:.070,pt:.12,drop:.34,lh:.04,post(K,g,x,z,y0,y1,o){const w=.145;if(o.mid&&!y0)y0=y1-1.3;sq(K,g,x,z,y0,y1-.03,w,K.c,.020);K.box(g,w+.05,.030,w+.05,K.a,x,y1-.015,z,{b:.008});cap4(K,g,x,y1-.002,z,w+.03,.060,K.a);K.put(g,ball(.026,10,7),K.a,x,y1+.066,z);},
   rail(K,g,f,x,z0,z1,y){const lo=z=>f.flat?f.y0-.02:f.nose(z)-f.h-.04;let P=[[z0,lo(z0)],[z0,y(z0)],[z1,y(z1)],[z1,lo(z1)]];if(f.flat)P=[[z0,f.y0-.02],[z0,y(z0)],[z1,y(z1)],[z1,f.y0-.02]];else P=clip(clip(P,0,-1,-Math.max(0,f.y0-.3)),0,1,1e9);
     /* openings like keyholes, a tile let in between */const H=[],n=Math.max(1,Math.round((z0-z1)/.34)),c=[];for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n,b=y(z)-(f.flat?.36:.34);if(z0-z1<.3)break;c.push([z,b]);if(i%2===0||f.flat){const Q=[],r=.058;for(let k=0;k<=10;k++){const a=PI*k/10;Q.push([z+Math.cos(a)*r,b+.10+Math.sin(a)*r*1.25]);}Q.push([z-r,b-.10],[z+r,b-.10]);H.push(Q);}}
     pz(K,g,P,.100,K.c,x,{iso:1,b:.004,H});c.forEach(([z,b],i)=>{if(!(i%2===0||f.flat))both(s=>K.box(g,.008,.13,.13,K.b,x+s*.0525,b+.02,z,{rx:PI/4,b:.003}));});
     hrail(K,g,f,x,z0+.05,z1-.05,y,K.a,.150,.034,.45,{iso:1});}},
 fl(K,g,f){const w=f.w,tt=.036,len=f.n*f.go,W=w;let P=solidP(f,tt,0);const A=f.last&&f.kind!=='one'?{a:-.16,b:-len+.18,s:.95,t:1.45}:f.last?{a:-1.02,b:-len+.18,s:.62,t:1.02}:null,wood=K.mat('stlog',{color:0x8a5f3a,roughness:.95});if(A){P.push(...archCut(A.a,A.b,A.s,A.t,18).reverse());}
   pz(K,g,P,W,K.c,0,{iso:1,b:.010});if(A){K.box(g,.03,A.t+.05,A.a-A.b+.1,K.c,0,(A.t+.05)/2,(A.a+A.b)/2,{b:.002});/* firewood in the niche, on both sides */const r=.052,n=Math.floor((A.a-A.b-.06)/(r*2));both(s=>{for(let j=0;j<4;j++)for(let i=0;i<n-(j&1);i++){const rr=r*(.86+.14*((i*7+j*5)%4)/3),z=A.a-.03-r*(2*i+1+(j&1)),y=r+j*r*1.76;K.put(g,DK.CYL(rr,.36,9),wood,s*(W/2-.21-.02*((i+j)%3)),y,z,{rz:PI/2,gr:'h'});K.put(g,DK.CYL(rr*.90,.004,9),K.fin('cutlt'),s*(W/2-.21-.02*((i+j)%3)+.181),y,z,{rz:PI/2,gr:'h'});}});
     both(s=>{const Q=archCut(A.a+.02,A.b-.02,A.s,A.t+.02,12);pz(K,g,[...archCut(A.a+.055,A.b-.055,A.s,A.t+.055,14),...archCut(A.a+.004,A.b-.004,A.s,A.t+.004,14).reverse()],.05,K.a,s*(W/2-.008),{iso:1,b:.008});});}
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1,n=5,e=f.rail?.115:0,iw=w-.01-e*2+ .01;/* terracotta slabs with round noses */
     for(let i=0;i<n;i++)px(K,g,trP(z+.032,z-f.go-(last?0:.002),y-(last?0:((i*3+k*5)%4)*.0006),tt),iw/n-.005,K.a,-iw/2+iw*(i+.5)/n,{iso:1,b:.004,ou:i*.17,ov:k*.23});K.box(g,iw,tt*.8,f.go-.012,K.c,0,y-tt*.55,z-f.go/2,{b:.001});
     K.put(g,ext(K.rectP(iw,f.h-tt-.002),.010,{iso:1,b:.001,ou:.02,ov:(k*.14)/1.8}),K.b,0,y-f.h/2-tt/2,z+.004,{gr:'r'});}},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,n=Math.round(w/.21),m=Math.round(d/.21);K.box(g,w,l.y-.030,d,K.c,cx,(l.y-.030)/2,cz,{b:.012});for(let i=0;i<n;i++)for(let j=0;j<m;j++)K.box(g,w/n-.006,.030,d/m-.006,K.a,l.x0+w/n*(i+.5),l.y-.015,l.z0+d/m*(j+.5),{b:.004});
   K.box(g,w+.008,.15,d+.008,K.b,cx,.075,cz,{b:.004});}};
/* ---- a factory: channel irons, treads of open grating, tube railings with ball joints ---- */
S.steel={rl:{in:.036,rh:.82,nb:.10,nt:.10,pt:.0,drop:.22,clr:.2,lh:.10,post(K,g,x,z,y0,y1,o){const r=.0205,b=o.top?y0:y0;K.tube(g,[x,b,z],[x,y1-.004,z],r,K.c,{s:10});if(!o.top&&!o.mid){K.box(g,.09,.012,.09,K.c,x,y0+.006,z,{b:.002});}K.put(g,ball(.031,12,9),K.c,x,y1+.020,z);},
   rail(K,g,f,x,z0,z1,y,s){tub(K,g,[[x,y(z0)+.020,z0],[x,y(z1)+.020,z1]],.0205,K.c,{n:1,s:10});tub(K,g,[[x,y(z0)-.38,z0],[x,y(z1)-.38,z1]],.0165,K.c,{n:1});for(const z of[z0,z1])K.put(g,ball(.027,10,8),K.c,x,y(z)-.38,z);
     /* two stanchions between */if(!f.flat||z0-z1>.9)for(const u of f.kind==='one'?[1/3,2/3]:[.5]){const z=z0+(z1-z0)*u;K.tube(g,[x,(f.flat?f.y0:f.nose(z)-.10),z],[x,y(z)+.02,z],.0165,K.c);K.put(g,ball(.027,10,8),K.c,x,y(z)+.020,z);K.put(g,ball(.024,8,6),K.c,x,y(z)-.38,z);}
     if(f.flat)K.box(g,.006,.10,z0-z1,K.c,x+s*.0,f.y0+.055,(z0+z1)/2,{b:.001});}},
 fl(K,g,f){const w=f.w,a=pitch(f),t=.008,len=f.n*f.go,G=fine(K,g);both(s=>{const X=s*(w/2-.006),P=strP(f,.045,.225,{yb:f.first?0:f.y0-.24});pz(K,g,P,t,K.b,X,{a,b:.001});/* the channel's flanges */for(const[u,v]of[[.045,.031],[-.225,-.211]]){let Q=[[.4,f.nose(.4)+v],[.4,f.nose(.4)+u],[-len-.4,f.nose(-len-.4)+u],[-len-.4,f.nose(-len-.4)+v]];Q=clip(clip(clip(clip(Q,0,-1,-(f.first?0:f.y0-.24)),1,0,0),-1,0,len),0,1,f.top);if(Q.length>2)pz(K,g,Q,.052,K.b,s*(w/2-.028),{a,b:.002});}
       if(f.first)K.box(g,.11,.014,.20,K.b,s*(w/2-.045),.007,-.13,{b:.003});});
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1,z0=z+.030,z1=z-f.go-(last?0:.022),W=w-.020,d=z0-z1;/* a frame of flat iron, a ribbed nose, bars across it */
     K.box(g,W,.034,.006,K.a,0,y-.017,z1+.003,{gr:'h',b:.001});K.box(g,W,.030,.034,K.a,0,y-.015,z0-.017,{gr:'h',b:.004});for(const q of[.008,.017,.026])K.box(G,W-.10,.003,.004,K.b,0,y+.0002,z0-q,{b:.001});
     const n=4;for(let i=0;i<n;i++)K.box(g,W,.024,.005,K.a,0,y-.013,z1+(d-.034)*(i+1)/(n+1),{gr:'h',b:.0008});for(let i=0;i<=9;i++)K.box(g,.006,.022,d-.036,K.a,-W/2+.004+(W-.008)*i/9,y-.0125,z1+(d-.034)/2,{gr:'z',b:.0008});
     both(s=>{K.box(g,.006,.062,d-.02,K.a,s*(w/2-.013),y-.031,(z0+z1)/2,{gr:'z',b:.001});for(const e of[-.05,.05])K.bolt(G,K.b,s*(w/2-.002),y-.040,(z0+z1)/2+e,{d:s>0?'x':'-x',r:.009});});}
   if(f.last){const z=-len;/* the beam at the top and two posts */K.box(g,w-.02,.15,.008,K.b,0,f.top-.110,z+.005,{b:.001});for(const v of[-.040,-.182])K.box(g,w-.02,.010,.05,K.b,0,f.top+v,z+.028,{b:.001});both(s=>{const X=s*(w/2-.034);K.box(g,.008,f.top-.19,.055,K.b,X,(f.top-.19)/2,z+.036,{b:.001});for(const e of[-1,1])K.box(g,.058,f.top-.19,.008,K.b,X,(f.top-.19)/2,z+.036+e*.028,{b:.001});K.box(g,.12,.012,.12,K.b,X-s*.012,.006,z+.065,{b:.002});});
     const Y0=.30,Y1=f.top-.70,X=w/2-.045;both(s=>K.tube(g,[-s*X,Y0,z+.036],[s*X,Y1,z+.036],.009,K.b,{s:6}));}},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2;const n=Math.round(d/.040),m=Math.round(w/.11);for(let i=1;i<n;i++)K.box(g,w-.02,.026,.005,K.a,cx,l.y-.013,l.z0+d*i/n,{gr:'h',b:.0008});for(let i=1;i<m;i++)K.box(g,.006,.022,d-.02,K.a,l.x0+w*i/m,l.y-.0125,cz,{gr:'z',b:.0008});
   for(const z of[l.z0+.008,l.z1-.008])K.box(g,w,.17,.014,K.b,cx,l.y-.086,z,{b:.002});for(const x of[l.x0+.008,l.x1-.008])K.box(g,.014,.17,d,K.b,x,l.y-.086,cz,{b:.002});K.box(g,.05,.10,d-.03,K.b,cx,l.y-.08,cz,{b:.002});
   for(const x of[l.x0+.045,l.x1-.045])for(const z of[l.z0+.045,l.z1-.045]){sq(K,g,x,z,.012,l.y-.17,.070,K.b,.004);K.box(g,.13,.012,.13,K.b,x,.006,z,{b:.002});for(const[a,b]of[[.045,.045],[-.045,.045],[.045,-.045],[-.045,-.045]])K.bolt(fine(K,g),K.b,x+a,.012,z+b,{d:'y',r:.009});}
   both(s=>{const z=l.z0+.045;K.tube(g,[cx-s*(w/2-.05),.35,z],[cx+s*(w/2-.05),l.y-.35,z],.009,K.b,{s:6});});}};
/* ---- thick boards on one steel spine, a railing of thin wires ---- */
S.spine={rl:{in:.030,rh:.82,nb:.10,nt:.050,pt:-.005,drop:.075,clr:9,lh:.10,post(K,g,x,z,y0,y1,o){const y=o.top||o.mid?y0:y0;K.box(g,.012,y1-y,.045,K.b,x,(y+y1)/2,z,{b:.003});},
   rail(K,g,f,x,z0,z1,y,s){hrail(K,g,f,x,z0+.03,z1-.03,y,K.c,.050,.042,.45);const n=f.flat?0:f.kind==='one'?3:1;/* a slim post on every third or fourth step */for(let i=1;i<=n;i++){const k=Math.round(f.n*i/(n+1)),z=-(k+.5)*f.go;K.box(g,.012,y(z)+.02-(f.y0+(k+1)*f.h)+.055,.040,K.b,x,(y(z)+.02+f.y0+(k+1)*f.h-.055)/2,z,{b:.003});}
     for(let i=1;i<=6;i++)tub(K,g,[[x,y(z0)-i*.113,z0],[x,y(z1)-i*.113,z1]],.0038,K.b,{n:1,s:5});}},
 fl(K,g,f){const w=f.w,len=f.n*f.go,bw=.13,t=.062;/* the spine: a box beam bent in steps, a plate under every board */const P=[],d=.155;for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h-t-.010;P.push([-k*f.go-.028+(k?0:.0),(k?f.y0+k*f.h-t-.010:(f.first?0:f.y0-.20))],[-k*f.go-.028,y]);}P.push([-len+.004,f.top-t-.010],[-len+.004,f.top-t-.010-.30]);
   const low=[];/* its underside runs straight */const ln=z=>f.nose(z)-f.h-t-.21;const zb=f.first?((0+f.h+t+.21-f.y0-f.h)/-f.h)*f.go:0;low.push([-len+.004,ln(-len+.004)]);if(f.first)low.push([Math.min(-.12,zb),0]);else low.push([-.028,ln(-.028)]);pz(K,g,[...P,...low],bw,K.b,0,{a:pitch(f),b:.006});if(f.first)K.box(g,.30,.016,.26,K.b,0,.008,-.11,{b:.003});
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1;px(K,g,trP(z+.040,z-f.go-(last?0:.012),y,t,'sq'),w,K.a,0,{b:.006});K.box(g,.40,.010,f.go-.030,K.b,0,y-t-.005,z-f.go/2-.004,{b:.002});both(s=>K.bolt(fine(K,g),K.b,s*.17,y-t-.010,z-f.go/2,{d:'-y',r:.009}));}
   if(f.last){K.box(g,w,.20,.014,K.b,0,f.top-t-.112,-len+.0085,{b:.002});}},
 land(K,g,l){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,n=Math.round(d/.17);for(let i=0;i<n;i++)K.box(g,w,.062,d/n-.004,K.a,cx,l.y-.031,l.z0+d/n*(i+.5),{gr:'h',b:.006});
   for(const x of[l.x0+.10,l.x1-.10])K.box(g,.07,.10,d-.04,K.b,x,l.y-.112,cz,{b:.004});K.box(g,w-.10,.10,.07,K.b,cx,l.y-.112,cz,{b:.004});const px2=l.kind==='sw'?[l.x0+.44,l.x1-.44]:[cx];for(const x of px2){K.box(g,.13,l.y-.16,.13,K.b,x,(l.y-.16)/2,cz,{b:.006});K.box(g,.32,.016,.32,K.b,x,.008,cz,{b:.003});for(const[a,b]of[[.12,.12],[-.12,.12],[.12,-.12],[-.12,-.12]])K.bolt(fine(K,g),K.b,x+a,.016,cz+b,{d:'y',r:.012});}}};
/* ---- glass treads between two steel blades, glass panes held by round clamps, a steel tube along their top ---- */
S.glass={rl:{in:.024,rh:.84,nb:.05,nt:.03,lh:.08,post(){},
   rail(K,g,f,x,z0,z1,y,s){const gl=dMat('g_'+K.look.g),yb=z=>f.flat?f.y0+.02:f.nose(z)-.055,a=z0+.02,b=z1-.02,n=f.flat?1:f.kind==='one'?3:2;for(let i=0;i<n;i++){const p=a+(b-a)*i/n-(i?.008:0),q=a+(b-a)*(i+1)/n+(i<n-1?.008:0),O=[[p,Math.max(yb(p),f.flat?0:f.y0+.04)],[p,y(p)+.012],[q,y(q)+.012],[q,yb(q)]];const G=ext(O,.013,{b:0,f:1});K.put(g,G,gl,x,0,0,{ry:-PI/2,gr:'u'});/* its green edges */for(const z of[p,q])K.box(g,.0135,y(z)+.012-Math.max(yb(z),f.flat?0:f.y0+.04),.004,dMat('edge'),x,(y(z)+.012+Math.max(yb(z),f.flat?0:f.y0+.04))/2,z,{b:.0005});
       if(!f.flat)for(const u of[.18,.82]){const z=p+(q-p)*u,yy=f.nose(z)-.005;both(e=>K.put(g,DK.CYL(.024,.012,14),K.h,x+e*.013,yy,z,{rz:PI/2}));}}
     tub(K,g,[[x,y(a)+.026,a+.03],[x,y(b)+.026,b-.03]],.021,K.h,{n:1,s:12});both(e=>K.put(g,ball(.021,12,8),K.h,x,y(e>0?a:b)+.026,e>0?a+.03:b-.03));if(f.flat)K.box(g,.040,.065,a-b,K.h,x,f.y0+.0325,(a+b)/2,{b:.004});}},
 fl(K,g,f,L){const w=f.w,a=pitch(f),len=f.n*f.go,gl=dMat('g_'+L.g),X=w/2-.050;both(s=>pz(K,g,strP(f,.03,.24,{yb:f.first?0:f.y0-.24}),.016,K.h,s*X,{a,b:.003}));
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,z=-k*f.go,last=k===f.n-1,z0=z+.034,z1=z-f.go-(last?0:.018),W=X*2-.018,c=(z0+z1)/2,d=z0-z1;/* three sheets glued together: you see their edge */
     K.put(g,new THREE.BoxGeometry(W,.040,d),gl,0,y-.020,c,{gr:'u'});for(const q of[-.0125,0,.0125])for(const e of[z0-.0015,z1+.0015])K.box(g,W,.0105,.004,dMat('edge'),0,y-.020+q,e,{b:.0005});K.box(g,W-.03,.0012,.022,K.fin('cewht'),0,y+.0001,z0-.030,{b:.0004});
     both(s=>{K.box(g,.045,.010,d-.03,K.h,s*(X-.030),y-.046,c,{b:.002});for(const e of[-.05,.05])K.put(g,DK.CYL(.013,.006,10),K.h,s*(X-.036),y+.0008,c+e);});}
   if(f.last)K.box(g,2*X,.14,.016,K.h,0,f.top-.115,-len+.0095,{b:.003});for(const k of[Math.floor(f.n/2)]){const y=f.y0+k*f.h-.02,z=-(k+.1)*f.go;K.tube(g,[-X,y-.05,z],[X,y-.05,z],.014,K.h);}},
 land(K,g,l,L){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,gl=dMat('g_'+L.g);K.put(g,new THREE.BoxGeometry(w-.03,.040,d-.03),gl,cx,l.y-.020,cz,{gr:'u'});for(const z of[l.z0+.008,l.z1-.008])K.box(g,w,.15,.016,K.h,cx,l.y-.075,z,{b:.003});for(const x of[l.x0+.008,l.x1-.008])K.box(g,.016,.15,d,K.h,x,l.y-.075,cz,{b:.003});K.box(g,w-.03,.06,.03,K.h,cx,l.y-.075,cz,{b:.003});
   for(const x of[l.x0+.04,l.x1-.04])for(const z of[l.z0+.04,l.z1-.04]){K.tube(g,[x,0,z],[x,l.y-.05,z],.024,K.h,{s:12});K.put(g,DK.CYL(.055,.012,16),K.h,x,.006,z);}}};
/* ================= the things ================= */
const RW={a:['a','Treads','W,P','honey'],b:['b','Frame','W,P','teak'],h:['h','Bolts','MET','iron']},rr1=['r','Railing',SIDES,'both'],rr2=['r','Railing',SIDE2,'both'];
const LIST=[
 {id:'plank',name:'Plank',S:S.plank,fins:[RW.a,RW.b,RW.h]},
 {id:'country',name:'Country house',S:S.country,fins:[['a','Treads','W','oak'],['b','Paint','P,W','white'],['c','Handrail','W,P','walnut']]},
 {id:'house',name:'Town house',S:S.house,fins:[['a','Wood','W','mahog'],['b','Panels','P,W','cream'],['c','Runner','VEL,TWE,PLA,LIN','vred'],['h','Rods','MET','brass']]},
 {id:'stone',name:'Castle',S:S.stone,fins:[['a','Steps','STO,GRA','stlim'],['b','Walls','MAS,STO','fifld'],['h','Railing','MET','iron']]},
 {id:'tile',name:'Hacienda',S:S.tile,fins:[['a','Treads','stclay,STO,MAR','stclay'],['b','Risers','TIL','tidel'],['c','Walls','STO,MAS','stpla']]},
 {id:'steel',name:'Factory',S:S.steel,fins:[['a','Grating','MEX,MET','galv'],['b','Frame','ENA,MET,MEX','gunm'],['c','Railing colour','ENA,MET','enyel']]},
 {id:'spine',name:'Steel spine',S:S.spine,fins:[['a','Steps','W,STO','walnut'],['b','Steel','MET,ENA','bsteel'],['c','Handrail','W,LEA','walnut']]},
 {id:'glass',name:'Glass',S:S.glass,fins:[['h','Metal','MET','chrome'],['g','Glass',{clear:'Clear',frost:'Frosted',smoke:'Smoked',bronze:'Bronze'},'clear']]},
];
const mk=(id,kind,ids)=>styled(id,{grain:1,near:16,key:rec=>stRise(rec),styles:ids.map(k=>{const q=LIST.find(x=>x.id===k);return{id:q.id,name:q.name,from:q.from,d:{...q.d},fins:[...q.fins,...(q.S.rl?[(r=>q.r?[r[0],r[1],r[2],q.r]:r)(kind==='one'?rr1:rr2)]:[])],build:build(q.S,kind)};})});
mk('stairs','one',LIST.map(q=>q.id));mk('lstairs','ell',['plank','country','house','stone','tile','steel','spine','glass']);mk('switchstairs','sw',['plank','country','house','stone','tile','steel','spine','glass']);
}
