/* ---------- light in rooms (13e2) ----------
   How much daylight gets into every room, worked out on a grid of a third of a tile for every storey of the lots near you, and handed to all the materials (RM in 00):
   - outdoors, and wherever there's no roof overhead, is 1. Light spreads from there from square to square, a little lost at each, and walls stop it; it comes in through
     windows (their glass as a share of the wall), open doors and archways, glass doors, stairwells and glass roofs. A room with none of them gets none
   - lamps that are on spread a soft warm light round their room the same way (g), and out through its openings
   - rooms are numbered; a lamp's direct light stays in its own room but for what its doors and windows let through (rows 248..255 of the picture)
   Lamps (LAMP_AUTO) switch themselves on where it's dark and off where it isn't (Settings, `SET.lamp`); E on one switches it by hand until the light there next changes. */
var ROOM={list:[],cache:new Map(),t:0,dirty:1,ver:0,cur:null,tgt:null,ease:0,sig:'',lampT:0,lit:1,lamps:new Map(),conn:new Map(),doorSig:''},LAMP_AUTO=new Set(['mlampf','mlampt','mlampa','clight','cspot','lamp','lantern','nlamp','mirled','mirvan']),ROOM_LOSS=.013,ROOM_LOSS_B=.022,ROOM_LAMP=.030;for(const d of ITEMS)if(styLamp(d))LAMP_AUTO.add(d.id);
{const c0=commit;commit=function(...a){const r=c0.apply(this,a);ROOM.dirty=1;ROOM.ver++;return r;};const r0=rebuild;rebuild=function(...a){const r=r0.apply(this,a);ROOM.dirty=1;ROOM.ver++;try{lampLook();}catch(e){}return r;};}
/* the eye gets used to it: a room with a window looks much brighter than its share of the daylight */
const roomDay=v=>v<=0?0:Math.min(1,1.22*Math.pow(v,.42));
/* what a closed door lets through: its glass */
function doorLight(def){return !def?1:def.open?1:def.gl?(def.set==='glass'||def.id==='slidedoor'?.72:.3):.015;}
/* the grid of one lot: what covers each square, what separates it from its neighbours */
function roomGrid(id,F,old,ver){const walls=[];let tl=0;for(const[k,w]of Object.entries(state.walls))if(w.lot===id&&!w.bp&&!isFence(w)){walls.push([k,w]);tl=Math.max(tl,w.l||0);}if(!walls.length)return null;
  const roofs=[];for(const it of Object.values(state.items))if(it.lot===id&&it.type==='roof')roofs.push(it);
  const W=F.w*3,H=F.h*3,nl=Math.min(maxLv()+1,tl+1),L=W*H,N=L*nl,one=n=>new Float32Array(n).fill(1),G={id,F,W,H,nl,L,cov:new Uint8Array(N),sky:new Float32Array(N),hx:one(N),hy:one(N),gz:new Float32Array(N),out:new Float32Array(N),dg:new Uint8Array(N),v:new Float32Array(N),b:new Float32Array(N),rid:new Int16Array(N)},
    ex0=one(H*nl),ex1=one(H*nl),ey0=one(W*nl),ey1=one(W*nl);
  /* overhead: a floor or ceiling on the storey above, or a roof. A square open to the one right above shares its light. (Doors opening don't change it: kept from last time) */
  G.ver=ver;if(old&&old.cov&&old.ver===ver&&old.cov.length===N){G.cov=old.cov;G.sky=old.sky;G.gz=old.gz;}else for(let l=nl-1;l>=0;l--)for(let j=0;j<F.h;j++)for(let i=0;i<F.w;i++){let f=state.floors[fk(id,i,j,l+1)],c=state.floors[fk(id,i,j,l)+'|c'];if(f&&overStairs(f))f=null;if(c&&overStairs(c))c=null;const q=f||c,hv=q?floorHalf(q):null;
    for(let y=0;y<3;y++)for(let x=0;x<3;x++){const a=i*3+x,b=j*3+y,n=l*L+b*W+a;if(q&&(!hv||(hv.f?hv.f((x+.5)/3+1e-4,(y+.5)/3+2e-4):(hv.d===2?x>y:x+y<2)===hv.top))){G.cov[n]=1;continue;}
      if(l+1<nl&&G.cov[n+L]){G.cov[n]=1;G.gz[n]=1;continue;}
      for(const r of roofs){if((r.l||0)<=l)continue;const c0=itemC(r),u=((a+.5)/3-c0[0])*T,v=((b+.5)/3-c0[1])*T,t=(r.rot||0)*Math.PI/2,X=u*Math.cos(t)-v*Math.sin(t),Z=u*Math.sin(t)+v*Math.cos(t),d=roofDims(r);if(Math.abs(X)>d.W/2+.02||Math.abs(Z)>d.D/2+.02||roofAt(r,X,Z)==null)continue;G.cov[n]=1;if(r.mat==='glass')G.sky[n]=.75;}}}
  /* walls: how much light each third of one lets through */
  for(const[k,w]of walls){const l=w.l||0,d=w.d||0,z=l*L,o=[0,0,0],ad=(t0,t1,q)=>{for(let s=0;s<3;s++){const f=Math.min(t1,(s+1)/3)-Math.max(t0,s/3);if(f>0)o[s]+=f*3*q;}},A=wallA(w),B=wallB(w)-A;if(w.h)ad(0,1,1-1/w.h);if(wallPart(w)){ad(0,A,1);ad(A+B,1,1);}/* a low or short piece lets it by */
    for(const h of winHoles(w))ad(A+B*h[0],A+B*h[1],(h[3]-h[2])/WALL_H*1.15);for(const q of doorsOn(k)||[])ad(A+B*q.t0,A+B*q.t1,q.h/WALL_H*(doorPass(q)?1:doorLight(q.def)));
    for(let s=0;s<3;s++){const g=Math.min(1,o[s]),st=(A,n,v=g)=>{if(n>=0&&n<A.length)A[n]=Math.min(A[n],v);};
      if(d===4){if(!s)cvLight(w,o,(x,y,down,g)=>{if(x>=0&&y>=0&&x<W&&y<H)st(down?G.hy:G.hx,z+y*W+x,g);});continue;}
      if(d===0){const a=w.i*3+s,b=w.j*3;if(a<0||a>=W)continue;if(b<=0)st(ey0,l*W+a);else if(b>=H)st(ey1,l*W+a);else st(G.hy,z+(b-1)*W+a);}
      else if(d===1){const b=w.j*3+s,a=w.i*3;if(b<0||b>=H)continue;if(a<=0)st(ex0,l*H+b);else if(a>=W)st(ex1,l*H+b);else st(G.hx,z+b*W+a-1);}
      else{/* a diagonal: the squares it crosses go with their lower half */const a=w.i*3+s,b=d===2?w.j*3+s:w.j*3-1-s,n=z+b*W+a;if(a<0||b<0||a>=W||b>=H)continue;G.dg[n]=d===2?128:255;if(b>0)st(G.hy,n-W);if(d===2){if(a<W-1)st(G.hx,n);}else if(a>0)st(G.hx,n-1);}}}
  for(let l=0;l<nl;l++){for(let b=0;b<H;b++){G.out[l*L+b*W]+=ex0[l*H+b];G.out[l*L+b*W+W-1]+=ex1[l*H+b];}for(let a=0;a<W;a++){G.out[l*L+a]+=ey0[l*W+a];G.out[l*L+(H-1)*W+a]+=ey1[l*W+a];}}
  cvSquares(G,id);return G;}
/* every square's four (six) ways on: f(neighbour, how open) */
function roomNb(G,n,f){const{W,H,L,nl}=G,l=Math.floor(n/L),r=n-l*L,b=Math.floor(r/W),a=r-b*W;if(a<W-1)f(n+1,G.hx[n]);if(a>0)f(n-1,G.hx[n-1]);if(b<H-1)f(n+W,G.hy[n]);if(b>0)f(n-W,G.hy[n-W]);if(l<nl-1&&G.gz[n])f(n+L,1);if(l>0&&G.gz[n-L])f(n-L,1);}
/* number the rooms: squares joined without a wall between them. A covered place open to the outside (a porch, a carport) counts as outdoors */
function roomIds(G){const{cov,rid}=G,N=cov.length;rid.fill(-1);let id=0,kn=0;const comp=G.comp=new Int16Array(N);for(let s=0;s<N;s++){if(!cov[s]){rid[s]=0;continue;}if(rid[s]!==-1)continue;id++;kn++;const q=[s],m=[];rid[s]=id;let open=0;while(q.length){const n=q.pop();m.push(n);comp[n]=kn;if(G.out[n]>.8)open++;roomNb(G,n,(k,g)=>{if(g<.8)return;if(!cov[k])open++;else if(rid[k]===-1){rid[k]=id;q.push(k);}});}if(open>=3){for(const n of m)rid[n]=-2;id--;}}
  for(let n=0;n<N;n++)if(rid[n]<0)rid[n]=0;G.rooms=id;G.comps=kn;}
/* spread it: sweeps across the grid each way until it settles. base: what the open squares hold, src: what lamps add */
function roomSolve(...a){for(const _ of roomSolving(...a));}
function*roomSolving(G,v,base,src,loss,sweeps){const{cov,hx,hy,gz,out,sky,W,H,L,nl}=G,N=cov.length;for(let n=0;n<N;n++)if(!cov[n])v[n]=base;
  const cell=(n,a,b,l)=>{let s=(out[n]+sky[n])*base+(src?src[n]:0),d=loss+out[n]+sky[n];if(a<W-1){const g=hx[n];s+=g*v[n+1];d+=g;}if(a>0){const g=hx[n-1];s+=g*v[n-1];d+=g;}if(b<H-1){const g=hy[n];s+=g*v[n+W];d+=g;}if(b>0){const g=hy[n-W];s+=g*v[n-W];d+=g;}if(l<nl-1&&gz[n]){s+=v[n+L];d++;}if(l>0&&gz[n-L]){s+=v[n-L];d++;}v[n]+=1.55*(s/d-v[n]);};
  /* sweeping evens out a room slowly as a whole: every few sweeps the rooms' own balance (what comes in against what's lost) shifts each of them at once */
  const K=G.comps+1,cp=G.comp,dg=new Float64Array(K),rs=new Float64Array(K),e=new Float64Array(K),EM=new Map();for(let n=0;n<N;n++){const r=cp[n];if(!r)continue;dg[r]+=loss+out[n]+sky[n];roomNb(G,n,(m,g)=>{const q=cp[m];if(!q)dg[r]+=g;else if(q!==r&&g>0){const y=r*4096+q;EM.set(y,(EM.get(y)||0)+g);}});}
  const ED=[...EM].map(([y,g])=>[Math.floor(y/4096),y%4096,g]),sm=new Float64Array(K);for(const[r,,g]of ED)sm[r]+=g;
  const level=()=>{rs.fill(0);e.fill(0);for(let n=0;n<N;n++){const r=cp[n];if(!r)continue;let s=(out[n]+sky[n])*base+(src?src[n]:0),d=loss+out[n]+sky[n];roomNb(G,n,(m,g)=>{s+=g*v[m];d+=g;});rs[r]+=s-d*v[n];}
    for(let k=0;k<30;k++){const a=rs.slice();for(const[r,q,g]of ED)a[r]+=g*e[q];for(let r=1;r<K;r++)e[r]=a[r]/(dg[r]+sm[r]);}for(let n=0;n<N;n++)if(cp[n])v[n]=Math.max(0,v[n]+e[cp[n]]);};
  for(let k=0;k<sweeps;k++){if(k%6===2)level();let mx=0;for(let l=0;l<nl;l++){const z=l*L,fa=k&1,fb=(k>>1)&1;for(let q=0;q<H;q++){const b=fb?H-1-q:q;for(let p=0;p<W;p++){const a=fa?W-1-p:p,n=z+b*W+a;if(!cov[n])continue;const o=v[n];cell(n,a,b,l);const e=Math.abs(v[n]-o);if(e>mx)mx=e;}}}if(mx<.0010&&k>8)break;yield;}for(let n=0;n<N;n++)if(v[n]<1e-5)v[n]=0;}
/* one lot, a slice at a time */
function*roomWork(q,key,ver){const c=ROOM.cache.get(q.id),G=roomGrid(q.id,q.F,c,ver)||{F:q.F};G.key=key;yield;if(G.cov){roomIds(G);yield;if(c&&c.cov&&c.cov.length===G.cov.length){G.v.set(c.v);G.b.set(c.b);}yield*roomSolving(G,G.v,1,null,ROOM_LOSS,48);}ROOM.cache.set(q.id,G);return true;}
/* where a point is: its lot's grid and square, if one of the lots worked out covers it */
function roomAt(w){for(const G of ROOM.cache.values()){if(!G||!G.cov)continue;const F=G.F,q=_rmA.copy(w).addScaledVector(F.c,-(R-(F.s||0))),Y=q.dot(F.c),a=Math.floor(q.dot(F.ex)*1.5+G.W/2),b=Math.floor(q.dot(F.ez)*1.5+G.H/2),l=lvOf(F,Y);if(a<0||b<0||a>=G.W||b>=G.H||Y<-3||l>=G.nl)continue;const n=l*G.L+b*G.W+a;return{G,n,v:G.v[n],id:G.rid[n],gid:G.rid[n]?G.id0+G.rid[n]:0};}return null;}
var _rmA=new V3();
var _rmB=new V3();
/* what you hold in first person has lights of its own: they go down with the room's, but never far (nothing of his is ever too dark, the user's rule) */
let handK=1;function roomHands(dt){let k=1,q=1;if(fp&&!fp.inRocket&&RM.b[0]){const c=roomAt(_rmB.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.2));if(c&&c.id){q=Math.min(1,roomDay(c.v)*1.6+1.2*(1-Math.exp(-c.G.b[c.n]*1.3)));k=Math.max(.55,Math.min(1,RM.b[2]+(1-RM.b[2])*roomDay(c.v)+.75*(1-Math.exp(-c.G.b[c.n]*1.3))));}}ROOM.lit+=(q-ROOM.lit)*Math.min(1,dt*2);if(Math.abs(k-handK)<.004)return;handK+=(k-handK)*Math.min(1,dt*3);for(const l of vmScene.children)if(l.isLight){l.userData.i0??=l.intensity;l.intensity=l.userData.i0*handK;}}
/* ---- the lots near you, worked out one at a time and laid into the picture ---- */
function roomTick(dt){if(!renderer.capabilities.isWebGL2)return;roomHands(dt);const now=performance.now()/1000,off=!state||!!flight||!!(scope&&!scope.near)||!!(intro&&!fp)||!LF.size||camera.position.length()>R*3+40;if(off){if(RM.b[0]){RM.b[0]=0;ROOM.sig='';ROOM.dirty=1;}lampTick(now);return;}
  RM.b[2]=fp?(.035+.055*(1-LIT.dayK)):.6;RM.b[1]=fp&&(LOTCAM.on||!renderer.shadowMap.enabled)?1:0;RM.b[3]=1.15;
  if(ROOM.ease>0)roomEase(dt);let ch=false;if(ROOM.job){const t0=performance.now();let r;do r=ROOM.job.next();while(!r.done&&performance.now()-t0<3);if(!r.done)return;ROOM.job=null;ch=true;ROOM.t=0;}
  if(!ch&&now-ROOM.t<.2&&!(ROOM.dirty===1&&now-ROOM.t>.05))return;ROOM.t=now;
  /* an edit, or a door that opened or shut */const ds=[...openDoors].join()+(DOOR_E.size?[...DOOR_E.entries()].map(([k,e])=>e>.55?k:'').join():'');if(ds!==ROOM.doorSig){ROOM.doorSig=ds;ROOM.dirty=Math.max(ROOM.dirty,.5);ROOM.dv=(ROOM.dv||0)+1;}
  const cp=camera.position,L=[];for(const[id,F]of LF){const d=lp(F,F.w/2,F.h/2,1.5).distanceTo(cp)-Math.hypot(F.w,F.h);if(d<60)L.push({id,F,d});}L.sort((a,b)=>a.d-b.d);
  const ver=ROOM.ver+'/'+DMV,key=ver+'/'+(ROOM.dv||0);for(const id of[...ROOM.cache.keys()])if(!LF.has(id)){ROOM.cache.delete(id);ch=true;}
  for(const q of L.slice(0,8)){const c=ROOM.cache.get(q.id);if(c&&c.key===key&&(c.F===q.F||!c.cov))continue;ROOM.job=roomWork(q,key,ver);break;}
  lampTick(now);
  const use=L.map(q=>ROOM.cache.get(q.id)).filter(G=>G&&G.cov&&G.rooms!=null).slice(0,4),sig=use.map(G=>G.id+':'+G.key).join('|')+'#'+(ROOM.bv||0);if(sig===ROOM.sig&&!ch){if(!ROOM.job)ROOM.dirty=0;return;}ROOM.sig=sig;roomLay(use);}
function roomLay(use){let x=0,y=0,row=0,id0=0,n=0;const lay=[],old=ROOM.layKey;for(const G of use){let nl=G.nl;while(nl>1&&G.H*nl>247)nl--;const h=G.H*nl;if(G.W>256||h>247)continue;if(x+G.W>256){x=0;y+=row;row=0;}if(y+h>247)continue;lay.push([G,x,y,nl]);G.id0=id0;id0+=G.rooms;if(id0>250)break;x+=G.W;row=Math.max(row,h);}
  const T0=ROOM.tgt||(ROOM.tgt=new Float32Array(RM.S*RM.S*2)),C=ROOM.cur||(ROOM.cur=new Float32Array(RM.S*RM.S*2)),P=RM.px;ROOM.lay=lay;let cn=0;ROOM.layKey=lay.map(([G,a,b,l])=>[G.id,a,b,l,G.W,G.H].join()).join('|');const same=old===ROOM.layKey;
  lay.forEach(([G,ox,oy,nl],i)=>{const F=G.F,A=RM.a,q=i*16;A.set([F.c.x,F.c.y,F.c.z,R-(F.s||0),F.ex.x,F.ex.y,F.ex.z,G.W,F.ez.x,F.ez.y,F.ez.z,G.H,ox,oy,nl,F.fh?[5,4,3,2,1,0].reduce((n,l)=>n*3+(F.fh[l]|0),0):0],q);roomLamps(G);
    for(let l=0;l<nl;l++)for(let b=0;b<G.H;b++)for(let a=0;a<G.W;a++){const s=l*G.L+b*G.W+a,t=((oy+l*G.H+b)*RM.S+ox+a),r=G.rid[s];T0[t*2]=roomDay(G.v[s]);T0[t*2+1]=1-Math.exp(-G.b[s]);P[t*4+2]=r?Math.min(255,G.id0+r):0;let dg=G.dg[s];if(G.cv){const c=G.cv.get(s);if(c){dg=0;if(cn<252){cn++;dg=cn<128?cn:cn+1;P.set(c,(247*RM.S+dg)*4);}}}P[t*4+3]=dg;if(!same){C[t*2]=T0[t*2];C[t*2+1]=T0[t*2+1];}}});
  RM.b[0]=lay.length;roomConn(lay);ROOM.ease=same?1:.001;ROOM.pool='';roomEase(same?0:1);}
/* a change (a door, a lamp) comes in over a moment */
function roomEase(dt){const C=ROOM.cur,D=ROOM.tgt,P=RM.px,k=Math.min(1,dt*5);ROOM.ease=Math.max(0,ROOM.ease-dt*.8);const e=ROOM.ease<=0?1:k;for(const[G,ox,oy,nl]of ROOM.lay||[])for(let y=oy;y<oy+G.H*nl;y++){let t=y*RM.S+ox;for(let a=0;a<G.W;a++,t++){const i=t*2;C[i]+=(D[i]-C[i])*e;C[i+1]+=(D[i+1]-C[i+1])*e;P[t*4]=C[i]*255+.5;P[t*4+1]=C[i+1]*255+.5;}}RM.tex.needsUpdate=true;}
/* the lamps' own glow, spread round the room */
function roomLamps(G){const src=new Float32Array(G.cov.length);let any=0;for(const[k,q]of ROOM.lamps){if(q.lot!==G.id||q.k<.5||!q.w)continue;const c=roomAt(q.w);if(!c||c.G!==G||!G.cov[c.n])continue;src[c.n]+=q.L[1]*(q.sz||1)*ROOM_LAMP*8;any=1;}if(any){G.b.fill(0);roomSolve(G,G.b,0,src,ROOM_LOSS_B,24);}else G.b.fill(0);}
/* how open every room is to every other (0: outdoors), from the openings between them: 1.6 m² of opening lets half through */
function roomConn(lay){const M=new Map(),ad=(a,b,g)=>{if(a===b||g<.02)return;const k=a<b?a*1000+b:b*1000+a;M.set(k,(M.get(k)||0)+g*2);};for(const[G]of lay){const id=n=>G.rid[n]?G.id0+G.rid[n]:0;for(let n=0;n<G.cov.length;n++){const a=id(n);if(a&&G.out[n])ad(a,0,Math.min(1,G.out[n]));roomNb(G,n,(m,g)=>{if(m>n)ad(a,id(m),g);});}}
  ROOM.conn=new Map([...M].map(([k,v])=>[k,v/(v+1.8)]));}
/* each light of the pool: how much of it gets into every room (13e litLamps calls this when its lamps have changed) */
function roomPool(pool){if(!RM.b[0])return;const sig=pool.map(l=>l.userData.gid??0).join()+'/'+ROOM.sig;if(sig===ROOM.pool)return;ROOM.pool=sig;pool.forEach((l,i)=>{const g=l.userData.gid||0,y=(255-i)*RM.S*4;if(i>7)return;for(let r=0;r<256;r++){const v=r===g?1:(ROOM.conn.get(r<g?r*1000+g:g*1000+r)||0)*.55;RM.px[y+r*4]=v*255;}});RM.tex.needsUpdate=true;}
/* ---- lamps ---- */
const lampOffM=new Map();function lampOff(m){let o=lampOffM.get(m);if(o)return o;const c=(m.isMeshBasicMaterial?m.color:m.emissive).clone(),x=Math.max(c.r,c.g,c.b,.001);c.multiplyScalar(1/x).lerp(new THREE.Color(1,1,1),.6).multiplyScalar(.72);o=new THREE.MeshStandardMaterial({color:c,roughness:.45,side:m.side});lampOffM.set(m,o);return o;}
/* its bulbs: whatever glows (not the light shapes of 12w8b2: they follow the full one) */
function lampParts(o){if(o.userData.bulbs)return o.userData.bulbs;const L=[];o.traverse(q=>{const m=q.material;if(!q.isMesh||Array.isArray(m)||!m||q.userData.sty)return;if((m.isMeshBasicMaterial&&(m===LAMP_GLOW||m===LAMP_IN||(m.toneMapped===false&&m.side!==THREE.BackSide)))||(m.emissive&&m.emissiveIntensity>.3&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05))L.push([q,m]);});return o.userData.bulbs=L;}
function lampShow(o,on){if(o.userData.lit===on)return;o.userData.lit=on;for(const[q,m]of lampParts(o))q.material=on?m:lampOff(m);}
/* after a redraw: the new models as their lamps were */
function lampLook(){for(const[k,q]of ROOM.lamps){const o=objs.items.get(k);if(o&&q.on===false)lampShow(o,false);}}
/* is it dark there? the daylight in the room × the day outside at that spot on the planet */
function lampDark(w){const d=_rmB.copy(w).normalize().dot(sunDir),day=THREE.MathUtils.smoothstep(d,-.1,.18),c=roomAt(w);return{v:(c?roomDay(c.v):1)*day,c};}
function lampTick(now){if(now-ROOM.lampT<.25)return;ROOM.lampT=now;if(!state||!state.items||flight)return;const seen=new Set(),auto=SET.lamp!==false;let ch=false;
  for(const[k,it]of Object.entries(state.items)){const L=styLampOf(it);if(!L||it.bp)continue;const o=objs.items.get(k);if(!o)continue;seen.add(k);let q=ROOM.lamps.get(k);const fresh=!q;q&&(q.L=L);if(!q){q={k:0,on:null,L,wait:0};ROOM.lamps.set(k,q);}
    if(q.o!==o||!q.w||q.sz!==(it.sz||1)){q.o=o;q.sz=it.sz||1;q.lot=it.lot;const w=o.getWorldPosition(new V3()),hh=ITEM_BY[it.type]?.ceil?WALL_H-(WALL_H-L[3])*q.sz:L[3]*q.sz;w.addScaledVector(it.lot&&LF.get(it.lot)?LF.get(it.lot).c:w.clone().normalize(),hh);if(L[5]||L[6])w.add(new V3(L[5]||0,0,L[6]||0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())));q.w=w;}
    const D=lampDark(q.w),lim=q.on?.52:.40,want=!LAMP_AUTO.has(it.type)||!auto||D.v<lim;q.v=D.v;q.gid=D.c?D.c.gid:0;
    if(q.auto!==undefined&&q.auto!==want)it.sw=undefined,delete it.sw;/* the light there has changed: back to looking after itself */q.auto=want;const see=CUZ.on&&popSel&&popSel.key===k&&popSel.kind==='items'/* its looks are open (Customize): it burns, or nobody sees the colour he picks */,on=see||(it.sw!=null?!!it.sw:want);
    if(fresh||q.on===null){q.on=on;q.wait=0;ch=true;lampShow(o,on);}
    else if(on!==q.on){/* not all at the very same moment */if(!q.wait)q.wait=now+(it.sw!=null||see?0:Math.random()*1.3);if(now>=q.wait){q.wait=0;q.on=on;lampShow(o,on);ch=true;}}else{q.wait=0;if(o.userData.lit===undefined&&!on)lampShow(o,false);}
    const nk=q.on?1:0;if(nk!==q.k){q.k=nk;ch=true;}}
  for(const k of[...ROOM.lamps.keys()])if(!seen.has(k)){ROOM.lamps.delete(k);ch=true;}if(ch){ROOM.bv=(ROOM.bv||0)+1;ROOM.dirty=1;LIT.lampT=0;}if(LED)LED.rooms();}
/* by hand: E */
function lampThing(){if(!fp||fp.inRocket||fp.sit||fp.swim||fp.board||!ROOM.lamps.size)return null;aimCenter();const o=pickObj([groups.items],3.4),it=o&&state.items[o.userData.key];if(it)return!it.bp&&LAMP_AUTO.has(it.type)&&ROOM.lamps.has(o.userData.key)?{o,it,key:o.userData.key}:null;
  /* thin things: looking near enough at the bulb or the stem will do */const e=ray.ray.origin,d=ray.ray.direction,me=_rmB.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.4);let b=null;for(const[k,q]of ROOM.lamps){if(!q.w||q.w.distanceTo(me)>3.2)continue;const r=state.items[k],u=objs.items.get(k);if(!r||r.bp||!u||!LAMP_AUTO.has(r.type))continue;const up=ITEM_BY[r.type].ceil?2.9:0;/* what hangs from the ceiling has its foot on the floor, but nothing of it is there */for(const h of up?[1,.6,0]:[1,.6]){const v=_rmA.copy(u.position);if(up)v.setLength(v.length()+up);const a=v.lerp(q.w,h).sub(e).angleTo(d);if(a<.17&&(!b||a<b.a))b={a,o:u,it:r,key:k};}}return b;}
function lampUse(){const t=lampThing();if(!t)return false;const q=ROOM.lamps.get(t.key);t.it.sw=q.on?0:1;ROOM.lampT=0;try{sample('mechanical-switch-heavy',{rate:1.7,g:.3});}catch(e){}save();return true;}
