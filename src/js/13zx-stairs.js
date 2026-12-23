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
   S.rl = {in: how far its middle is from the side, rh: its underside over the noses, nb/nt: how far the posts stand from the ends, per: balusters a step, post(K,g,x,z,y0,y1,{top}), rail(K,g,f,x,z0,z1,y=>…), bal(K,g,x,y0,y1,z,i,k), up: balusters start this high over the noses (else on the treads), extra(...)} */
const railing=(K,g,f,s,R)=>{const x=s*(f.w/2-R.in),L=f.n*f.go,zb=-(f.nb??R.nb??.05),zt=-L+(f.nt??R.nt??.05),rh=R.rh+(f.h?0:.10),y=z=>f.nose(z)+rh;
  if(f.pb!==0)R.post(K,g,x,zb,f.pyb??f.y0,y(zb)+(R.pt||.10),{foot:f.flat?0:1,s});if(f.pt!==0)R.post(K,g,x,zt,f.pyt??(f.flat?f.y0:f.top-(R.drop??.34)),y(zt)+(R.pt||.10)-(f.h?f.h*.35:0),{top:!f.flat,s});
  R.rail&&R.rail(K,g,f,x,zb,zt,y,s);if(R.bal){const per=f.flat?1:R.per||2;let i=0;for(let k=0;k<f.n;k++)for(let m=0;m<per;m++){const z=-(k+(m+.5)/per)*f.go;if(z>zb-(R.clr||.055)||z<zt+(R.clr||.055))continue;R.bal(K,g,x,R.up!=null?f.nose(z)+(f.h?R.up:R.upf??.05):f.y0+(k+1)*f.h,y(z)+.012,z,i++,f);}}
  if(R.extra)R.extra(K,g,f,x,zb,zt,y,s);};
/* a straight piece of handrail between two z, along the pitch: h high */
const strip=(z0,z1,y,h)=>[[z0,y(z0)],[z0,y(z0)+h],[z1,y(z1)+h],[z1,y(z1)]];
const pitch=f=>Math.atan2(f.h,-f.go);
/* a level railing from A to B ([x, z]) at height y: the same railing on a flight that doesn't climb */
const level=(K,A,B,y,R,o={})=>{const d=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(2,Math.round(d/(R.gap||.125)));const g=K.grp(K.F,A[0],0,A[1],0,Math.atan2(-(B[0]-A[0]),-(B[1]-A[1])),0);railing(K,g,mkF(n,d/n,0,y,R.in*2,{flat:1,nb:0,nt:0,...o}),1,R);};
/* ================= putting a stair together ================= */
const SIDES={both:'Both sides',r:'Right side',l:'Left side',gal:'Round the opening too',none:'None'},SIDE2={both:'Both sides',in:'Open side',gal:'Round the opening too',none:'None'};
const build=(S,kind)=>(K,L,rec)=>{const q=stLay(kind,stRise(rec)),F=K.F,r=L.r||'none',R=S.rl,all=r==='both'||r==='gal';q.fl.forEach((f,i)=>{const g=K.grp(F,f.x,0,f.z,0,f.ry,0),f2={...f,i,first:i===0,last:i===q.fl.length-1,kind};S.fl(K,g,f2,L,q);
    if(R&&r!=='none'){if(all||r==='r'||r==='in')railing(K,g,{...f2,...(i?{pb:0}:{}),...(q.land&&!i?{pyt:R.land?f.top-.30:0}:{})},1,R);if(all||r==='l')railing(K,g,{...f2,...(i?{pb:0}:{}),...(q.land&&!i?{pyt:0}:{})},-1,R);}});
  if(q.land)S.land(K,F,{...q.land,kind},L,q);
  if(R&&q.land&&r!=='none'){const l=q.land,e=R.in,y=l.y,m=(f,s)=>f.w/2-e;/* posts at the turn, and rails round its outer sides */
    if(kind==='ell'){if(all){level(K,[l.x0+e,l.z1+.05-.0],[l.x0+e,l.z0+e],y,R,{pb:0});level(K,[l.x0+e,l.z0+e],[l.x1-.05,l.z0+e],y,R,{pb:0,pt:1});}}
    else if(all){level(K,[l.x0+e,l.z1],[l.x0+e,l.z0+e],y,R,{pb:0});level(K,[l.x0+e,l.z0+e],[l.x1-e,l.z0+e],y,R,{pb:0});level(K,[l.x1-e,l.z0+e],[l.x1-e,l.z1],y,R,{pb:0,pt:1});}
    }
  if(R&&r==='gal'){const e=.05,Y=q.H,c=[[-1+e,-1+e],[1-e,-1+e],[1-e,1-e],[-1+e,1-e]],/* open where you step off */open=kind==='one'?0:kind==='ell'?1:2;for(let k=1;k<4;k++){const a=c[(open+k)%4],b=c[(open+k+1)%4];level(K,a,b,Y,R,{pb:k===1?1:0});}}};
/* ================= constructions ================= */
const sq=(K,g,x,z,y0,y1,w,m,b=.006)=>K.box(g,w,y1-y0,w,m,x,(y0+y1)/2,z,{b});
const S={};
/* ---- planks: two thick strings, the treads housed in them and wedged from outside, bolts, square posts and three boards along the side ---- */
S.plank={rl:{in:.030,rh:.80,nb:.055,nt:.055,pt:.13,post(K,g,x,z,y0,y1,o){const w=.078;if(o.top)y0=0;sq(K,g,x,z,y0,y1-.02,w,K.b,.007);K.put(g,ext([[-.047,0],[.047,0],[.047,.014],[.028,.036],[-.028,.036],[-.047,.014]],.094,{thru:1,b:.012}),K.b,x,y1-.024,z,{ry:PI/2,gr:'r'});if(!o.top)for(const y of[.10,.24])K.bolt(K.fine,K.M,x+o.s*.040,y0+y,z,{d:o.s>0?'x':'-x',r:.011});},
   rail(K,g,f,x,z0,z1,y,s){const a=pitch(f),i=x-s*.052;pz(K,g,strip(z0+.045,z1-.045,z=>y(z)+.0,.052),.092,K.b,x-s*.012,{a,prof:RND(.092,.3)});for(const d of[-.24,-.47])pz(K,g,strip(z0+.036,z1-.036,z=>y(z)+d,.115),.024,K.b,i,{a});for(const z of[z0,z1])for(const d of[-.24,-.47])both(q=>K.screw(K.fine,K.M,i-s*.012,y(z+q*.018)+d+.057+q*.018,z+q*.018,{d:s>0?'-x':'x',r:.007}));}},
 fl(K,g,f){const w=f.w,a=pitch(f),t=.052;both(s=>{pz(K,g,strP(f,.055,.27,{yb:f.y0-(f.first?0:.30)}),t,K.b,s*(w/2-t/2),{a,b:.007});});
   for(let k=0;k<f.n;k++){const y=f.y0+(k+1)*f.h,last=k===f.n-1;px(K,g,trP(-k*f.go+.034,-(k+1)*f.go-(last?0:.026),y-(k%3)*.0012*(last?0:1),.044,'bull'),w-2*t+.004,K.a);
     both(s=>{const G=K.fine;/* the tenon and its wedge */const x=f.x,q=K.grp(g===K.F?g:g,0,0,0);K.box(q,.012,.030,.085,K.a,s*(w/2+.004),y-.023,-(k+.5)*f.go,{gr:'z',b:.003});K.box(q,.015,.012,.090,K.b,s*(w/2+.004),y-.023,-(k+.5)*f.go,{gr:'z',b:.003,rx:.06});});}
   for(const k of[1,Math.floor(f.n/2),f.n-2]){const y=f.y0+(k+1)*f.h-.062,z=-(k+.62)*f.go;K.tube(g,[-w/2,y,z],[w/2,y,z],.007,K.M,{s:7});both(s=>K.bolt(g,K.M,s*w/2,y,z,{d:s>0?'x':'-x',r:.012}));}
   if(f.last){/* the beam it hangs on, and its two legs */const z=-f.n*f.go;K.box(g,w-2*t,.17,.045,K.b,0,f.top-.135,z+.0245,{gr:'h',b:.005});if(f.first)both(s=>{sq(K,g,s*(w/2-.030),z+.055,0,f.top-.06,.078,K.b,.007);});if(f.first){K.box(g,w-.10,.10,.035,K.b,0,.62,z+.055,{gr:'h',b:.005});}}},
 land(K,g,l,L,q){const w=l.x1-l.x0,d=l.z1-l.z0,cx=(l.x0+l.x1)/2,cz=(l.z0+l.z1)/2,n=Math.round(d/.14);for(let i=0;i<n;i++)K.box(g,w,.044,d/n-.003,K.a,cx,l.y-.022,l.z0+d/n*(i+.5),{gr:'h',b:.005});
   for(const z of[l.z0+.03,l.z1-.03])K.box(g,w-.02,.17,.045,K.b,cx,l.y-.130,z,{gr:'h',b:.005});for(const x of[l.x0+.03,cx,l.x1-.03])K.box(g,.045,.16,d-.10,K.b,x,l.y-.127,cz,{gr:'z',b:.005});
   for(const x of[l.x0+.045,l.x1-.045])for(const z of[l.z0+.045,l.z1-.045]){sq(K,g,x,z,0,l.y-.05,.078,K.b,.007);const c=z<cz?1:-1,e=x<cx?1:-1;K.bar2(g,x,l.y-.52,x+e*.26,l.y-.215,.045,.045,z,K.b,.005);}}};
styled('stairs',{grain:1,near:16,key:rec=>stRise(rec),fins:[['a','Treads','W,P','honey'],['b','Frame','W,P','teak'],['h','Bolts','MET','iron'],['r','Railing',SIDES,'both']],styles:[{id:'plank',name:'Plank',build:build(S.plank,'one')}]});
styled('lstairs',{grain:1,near:16,key:rec=>stRise(rec),fins:[['a','Treads','W,P','honey'],['b','Frame','W,P','teak'],['h','Bolts','MET','iron'],['r','Railing',SIDE2,'both']],styles:[{id:'plank',name:'Plank',build:build(S.plank,'ell')}]});
styled('switchstairs',{grain:1,near:16,key:rec=>stRise(rec),fins:[['a','Treads','W,P','honey'],['b','Frame','W,P','teak'],['h','Bolts','MET','iron'],['r','Railing',SIDE2,'both']],styles:[{id:'plank',name:'Plank',build:build(S.plank,'sw')}]});
}
