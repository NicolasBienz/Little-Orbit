/* Sky bridges, floors, connectors and roofs from below: test houses and a robot that tries to get through.
   After tools/worlds/go.js and tools/items/lot.js (on nhome):  r.sh file tools/build/skybridge.js, then r.sh eval 'SKB.all()' */
(()=>{const S=window.SKB={};
/* a house of w x h tiles on lot id at x, z metres from the middle; doors: [[i,j,d,l]] */
S.house=(id,x,z,o={})=>{const c0=new V3(.2,.9,.3).normalize(),[a,b]=basisAt(c0),l=Math.hypot(x,z)||1,c=c0.clone().multiplyScalar(Math.cos(l/R)).addScaledVector(a.clone().multiplyScalar(x/l).addScaledVector(b,z/l),Math.sin(l/R)).normalize(),ex=a.clone().addScaledVector(c,-a.dot(c)).normalize();
  if(o.turn)ex.applyAxisAngle(c,o.turn);const w=o.w||6;state.lots[id]={c:c.toArray(),ex:ex.toArray(),w,h:w,...(o.fh?{fh:o.fh}:{})};LF.set(id,prepLot(state.lots[id]));const st=o.st||'plaster',n=o.n||2;
  for(let q=0;q<n;q++){for(let i=1;i<w-1;i++){for(const j of[1,w-1])state.walls[wk(id,i,j,0,q)]={lot:id,i,j,d:0,l:q,style:st};for(const j of[1,w-1])state.walls[wk(id,j,i,1,q)]={lot:id,i:j,j:i,d:1,l:q,style:st};for(let j=1;j<w-1;j++)state.floors[fk(id,i,j,q)]={lot:id,i,j,l:q,style:'oak'};}}
  for(const d of o.doors||[])state.doors[wk(id,...d)]={type:o.door||Object.keys(DOOR_BY)[0]};};
S.clear=()=>{if(fp)exitFP();for(const k in state.items){const it=state.items[k];if(it.lot||it.p&&new V3(...it.p).normalize().angleTo(new V3(.2,.9,.3).normalize())*R<40&&it.type!=='wreck')delete state.items[k];}state.lots={};LF.clear();state.walls={};state.floors={};state.doors={};state.windows={};state.fills={};state.bridges={};state.water={lakes:[],rivers:[],v:6};};
/* kinds: up (storey 1 to 1), slope (0 to 1), curve (long, doors that look past each other), tall (5 m storeys); all in style s */
S.build=(kind,s)=>{S.clear();const D=kind==='slope'?0:1,w=6;
  if(kind==='curve'){S.house('a',-14,-8,{doors:[[3,1,0,1]]});S.house('b',14,8,{doors:[[1,3,1,1]],turn:.3});}
  else{const o=kind==='tall'?{fh:{0:2,1:1}}:{};S.house('a',-11,0,{doors:[[5,3,1,D]],...o});S.house('b',11,0,{doors:[[1,3,1,1]],...o});}
  const[ka,kb]=Object.keys(state.doors);state.bridges.t={a:ka,b:kb,...(s?{style:s}:{})};rebuild();commit();rebuildSky();S.P=skyPaths.get('t');if(!S.P)return'NO BRIDGE';enterFP(S.P.dirs[S.P.N>>1],S.P.dirs[S.P.N]);fp.tp=true;NODRAW(4,.05);return kind+' len '+S.P.len.toFixed(1)+' h '+S.P.hs[0].toFixed(2)+'..'+S.P.hs[S.P.N].toFixed(2)+' under '+(S.P.hs[S.P.N>>1]-groundH(S.P.dirs[S.P.N>>1])).toFixed(2);};
/* a place at k (0..1) along it, s metres to the side */
S.at=(k,s=0)=>{const P=S.P,q=Math.min(P.N-1,Math.floor(k*P.N)),t=k*P.N-q;return P.pts[q].clone().lerp(P.pts[q+1],t).addScaledVector(P.side[q],s).normalize();};
S.along=k=>{const P=S.P,q=Math.min(P.N-1,Math.floor(k*P.N));return P.dirs[q+1].clone().sub(P.dirs[q]).normalize();};
S.off=()=>{keys.clear();fp.kick=null;fp.wr=null;fp.dash=null;fp.roll=null;fp.vy=0;fp.dj=0;fp.sit=null;NEED.sta!=null&&(NEED.sta=100);try{for(const k in NEED)if(/^(st|en|food|water|sleep)/.test(k)&&typeof NEED[k]==='number')NEED[k]=100;}catch(e){}VIT.down=0;};
S.put=(d,y,f)=>{S.off();fp.p.copy(d);fp.y=y;fp.up=fp.p.clone();if(f)fp.f.copy(f);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();lastP.copy(fp.p);fp.jy=0;fp.gnd=null;};
S.tap=c=>{dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c==='Space'?' ':c,bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:c,bubbles:true}));};
/* one frame, and what's wrong after it: a deck gone through (from under to over it or back), or a body stuck in it */
S.fr=(dt,L)=>{const a=skyNear(S.P,fp.p),y0=fp.y;NODRAW(1,dt);const b=skyNear(S.P,fp.p);if(!a||!b||a.out>.01||b.out>.01)return;const hw=SKY_W/2;
  if(a.lat<hw&&b.lat<hw&&(y0<a.h-.3)!==(fp.y<b.h-.3))L.push('THROUGH y '+y0.toFixed(2)+'>'+fp.y.toFixed(2)+' deck '+b.h.toFixed(2)+' lat '+a.lat.toFixed(2)+'>'+b.lat.toFixed(2));
  const u=b.h-SKY_U-fp.y;if(b.lat<hw&&u>.1&&u<1.6)L.push('IN u '+u.toFixed(2)+' lat '+b.lat.toFixed(2));
  if(Math.min(y0-a.h,fp.y-b.h)>-.2&&Math.max(y0-a.h,fp.y-b.h)<.8&&(a.lat<hw-.05)!==(b.lat<hw-.05))L.push('RAIL lat '+a.lat.toFixed(2)+'>'+b.lat.toFixed(2)+' y-h '+(fp.y-b.h).toFixed(2));};
/* from below: jump with speed v at k, s to the side, walking along it (go: a key) */
S.up=(k,s,v,go,dt=.05,n=60)=>{let d=S.at(k,s);const L=[];/* no room to stand under it there: from beside it */if(skyNear(S.P,d).h-SKY_U-groundH(d)<1.75)d=S.at(k,1.05);S.put(d,groundH(d),S.along(k));NODRAW(2,.02);let top=-9;if(go)for(const g of go)keys.add(g);if(v==='jump'){S.tap('Space');}else if(v==='double'){S.tap('Space');}else fp.vy=v;for(let i=0;i<n;i++){if(v==='double'&&i===6)S.tap('Space');S.fr(dt,L);top=Math.max(top,fp.y);}keys.clear();return{L,top,y:fp.y};};
S.sum=(name,R_)=>{const b=R_.filter(r=>r.L.length);return name+': '+R_.length+' tries, '+(b.length?b.length+' BAD '+b.slice(0,3).map(r=>r.n+' '+r.L.slice(0,2).join('; ')).join(' | '):'ok');};
S.below=(V=['jump','double',9,16,40,90])=>{const O=[];for(const v of V)for(const k of[.15,.35,.5,.65,.85])for(const s of[0,.4,.6,.75,.95])for(const go of[null,['KeyW'],['KeyD','ShiftLeft'],['KeyA','ShiftLeft']])if(typeof v!=='number'||v!==16||s<.7)for(const dt of[.05])O.push({n:[v,k,s,go].join(','),...S.up(k,s,v,go,dt,typeof v==='number'?34:26)});return S.sum('from below '+V,O);};
/* from above: dropped with speed v from h over the deck */
S.above=()=>{const O=[];for(const v of[0,-8,-30,-80])for(const k of[.1,.3,.5,.7,.9])for(const s of[0,.3,-.45]){const d=S.at(k,s),q=skyNear(S.P,d),L=[];S.put(d,q.h+5,S.along(k));fp.jy=1;fp.vy=v;for(let i=0;i<30;i++)S.fr(.05,L);const e=skyNear(S.P,fp.p);if(!e||Math.abs(fp.y-e.h)>.05)L.push('NOT ON IT '+fp.y.toFixed(2)+' '+(e&&e.h.toFixed(2)));O.push({n:[v,k,s].join(','),L});}return S.sum('from above',O);};
/* over it from one house into the other, through both doors, and back; how long it took */
S.walk=(run,back)=>{const P=S.P,L=[];const A=back?P.dirs[P.N]:P.dirs[0],B=back?P.dirs[1]:P.dirs[1],n0=back?P.dirs[P.N].clone().sub(P.dirs[P.N-1]):P.dirs[0].clone().sub(P.dirs[1]),d=A.clone().addScaledVector(n0.normalize(),1.6/R).normalize(),h0=back?P.hs[P.N]:P.hs[0];S.put(d,h0+.02,A.clone().sub(d));keys.add('KeyW');if(run)keys.add('ShiftLeft');
  let q=0,t=0,stall=0,mx=0;const end=(back?P.dirs[0]:P.dirs[P.N]).clone().addScaledVector((back?P.dirs[0].clone().sub(P.dirs[1]):P.dirs[P.N].clone().sub(P.dirs[P.N-1])).normalize(),1.2/R).normalize(),path=(back?[...P.dirs].reverse():P.dirs).concat([end]);
  for(let i=0;i<900&&q<path.length;i++){const f=path[Math.min(path.length-1,q)].clone().sub(fp.p);f.addScaledVector(fp.p,-f.dot(fp.p));if(f.length()*R<.35){q++;i--;continue;}fp.f.copy(f.normalize());const p=fp.p.clone(),y=fp.y;NEED.sta=100;S.fr(.05,L);t+=.05;mx=Math.max(mx,Math.abs(fp.y-y));if(p.distanceTo(fp.p)*R<.05)stall++;}
  keys.clear();if(q<path.length)L.push('STUCK at '+q+'/'+path.length+' y '+fp.y.toFixed(2)+' pen '+fpBlocked(fp.p,fp.y).toFixed(3));if(stall>2)L.push('stalled '+stall);if(mx>.45)L.push('step '+mx.toFixed(2));return{n:(run?'run':'walk')+(back?' back':''),L,t};};
S.over=()=>{const O=[S.walk(0,0),S.walk(0,1),S.walk(1,0),S.walk(1,1)];return S.sum('over it',O)+' '+O.map(o=>o.t.toFixed(1)+' s').join(' ');};
/* under it, across and along, without jumping */
S.under=()=>{const O=[];for(const k of[.2,.35,.5,.7,.85])for(const s of[-2.5,2.5])for(const a of[0,.5,-.5]){const d=S.at(k,s),q0=S.at(k,-s),f=q0.sub(d).applyAxisAngle(d,a),L=[];S.put(d,groundH(d),f);keys.add('KeyW');const room=skyNear(S.P,S.at(k,0));let c=0;for(let i=0;i<50;i++){const p=fp.p.clone();S.fr(.05,L);if(p.distanceTo(fp.p)*R<.1)c++;}keys.clear();if(room.h-SKY_U-groundH(S.at(k,0))>2.1&&c>2&&!a)L.push('held up '+c);O.push({n:[k,s,a].join(','),L});}return S.sum('under it',O);};
/* pressed against the rails, walking, running, dashing, on the deck */
S.rails=()=>{const O=[];for(const k of[.2,.5,.8])for(const a of[.3,.8,1.57,-1.57,-.8,-.3])for(const how of['walk','run','dash','roll','jump']){const d=S.at(k,0),q=skyNear(S.P,d),L=[];S.put(d,q.h,S.along(k).applyAxisAngle(d,a));keys.add('KeyW');if(how==='run')keys.add('ShiftLeft');NODRAW(2,.02);if(how==='dash')DSH.go();if(how==='roll')fp.roll={t:0,dir:fp.f.clone()};if(how==='jump')S.tap('Space');for(let i=0;i<24;i++)S.fr(.05,L);O.push({n:[k,a,how].join(','),L});}return S.sum('rails',O);};
S.BUILDS=[['up'],['up','log'],['slope'],['slope','log'],['curve'],['tall']];/* a minute or two each part: one by one */
S.all=()=>{const O=[];for(const[k,s]of S.BUILDS)try{O.push('== '+S.build(k,s)+(s?' '+s:''),S.below(),S.above(),S.over(),S.under(),S.rails());}catch(e){O.push(k+' '+e.stack);}return O.join('\n');};
return'SKB';})()
