/* ---------- the big signs of a hotel, a restaurant, a zoo and a theme park ----------
   Two things for each business: one that stands (bsg_hotel …) and one for a wall (bsg_hotelw …), both drawn from the same styles (BSG.add in 13zx-signs2 hotel, 3 restaurant, 4 zoo, 5 theme park).
   Where a sign counts, and what the business says about it: 13n5fc-biz-sign. The letters: 13zx-signs0-letters.
   A style: {id,name,d:finishes,fins,draw(Z,K,M,q),np:M=>[[x,y,z,w,h,ry]…],sz…}. M: {w: on a wall, z: the plane its board lies in, W: the wall's face}. Drawn facing +z.
     q.L(text,font,h,x,y,z,o) letters, foot at y, middle at x: o.k 'plate' thick t in m, 'rim' an edge of o.rm round it, 'neon' tubes o.n round it, 'bulb' little lamps in it · o.col: one under the other, that far apart · o.arc: bent round a circle of that radius, x y its middle top
     q.bulbs(points [x,y,z], r, colour, m) lamps that run round (they are parts c0 c1 c2) · q.at(x,y,z,fn) a frame that the lamps know about
     np: plates with the business's own name: the frame is drawn, the text comes from the lot (its label's name), redrawn when that changes.
   They glow by themselves; at night each also asks the lamp pool for its light (lamp), no light of its own. */
/* metal as a sign painter does it: real metal looks green under a blue sky */
for(const[id,n,c]of[['sggold','Gold paint',0xdf9a22],['sgbras','Brass paint',0xbb7d22],['sgsilv','Silver paint',0xc9cdd2],['sgcop','Copper paint',0xc87448]]){finAdd(id,n,'e',c,{r:.32});(FSETS.SGM=FSETS.SGM||[]).push(id);}
var BSG={by:{},K:{hotel:'Hotel',rest:'Restaurant',zoo:'Zoo',park:'Theme park'},word:{hotel:'Rooms',rest:'Kitchen',zoo:'Animals',park:'Rides'}};
{const PI=Math.PI,TAU=PI*2,S=SHP,GC=new Map(),W0=-1+.084,GL=()=>dMat('g_clear');
const glyph=(f,c)=>{const k=f+c;let g=GC.get(k);if(!g){const a=BSG_F[f][c];if(!a){console.error('BSG: no letter '+c+' in '+f);return[60,[]];}g=[a[0],a[1].map(s=>s.split('/').map(p=>{const v=p.trim().split(/\s+/).map(Number),o=[];for(let i=0;i+1<v.length;i+=2)o.push([v[i],v[i+1]]);return o;}))];GC.set(k,g);}return g;};
/* points every d along a closed outline */
const along=(P,d)=>{let L=0;const n=P.length,l=P.map((a,i)=>{const b=P[(i+1)%n],q=Math.hypot(b[0]-a[0],b[1]-a[1]);L+=q;return q;}),m=Math.max(3,Math.round(L/d)),o=[];let i=0,s=0;for(let k=0;k<m;k++){const t=k/m*L;while(s+l[i]<t){s+=l[i];i++;}const u=(t-s)/(l[i]||1),a=P[i],b=P[(i+1)%n];o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);}return o;};
const tubeP=(e,r,z)=>[...Array(7)].map((_,i)=>{const a=-i/6*TAU;return[e+Math.cos(a)*r,z+Math.sin(a)*r];}).reverse();
BSG.along=along;BSG.W0=W0;
/* the pen for one sign */
const pen=(Z,K)=>{const q={o:[0,0,0],B:[]};
  q.at=(x,y,z,fn)=>Z.at(x,y,z,0,()=>{const o=q.o;q.o=[o[0]+x,o[1]+y,o[2]+z];try{fn();}finally{q.o=o;}});
  q.bulbs=(P,r=.028,c=0xffd27a,m=Z.br)=>{for(const p of P){Z.cy(r*1.05,r*.9,m,p[0],p[1],p[2],{d:(p[3]||'z').replace('-',''),n:8});const n=p[3]==='x'?[1,0,0]:p[3]==='-x'?[-1,0,0]:p[3]==='y'?[0,1,0]:p[3]==='-y'?[0,-1,0]:[0,0,1],k=r*1.0;q.B.push([p[0]+q.o[0]+n[0]*k,p[1]+q.o[1]+n[1]*k,p[2]+q.o[2]+n[2]*k,r*1.22,c]);}};
  q.rim=(O,prof,m,x=0,y=0,z=0)=>Z.put(S.swp(O,prof,{f:null}),m,x,y,z,{gr:'r'});
  /* a glowing tube along an outline, e out of it */q.neon=(O,m,x,y,z,r=.012,e=0)=>q.rim(O,tubeP(e,r,0),m,x,y,z);
  q.L=(text,font,h,x,y,z,o={})=>{const s=h/100,T_=[...text],gap=(o.gap??.04)*h,sx=o.sx||1;let W=-gap;const A=T_.map(c=>{const g=c===' '?[34,[]]:glyph(font,c),w=g[0]*s*sx;W+=w+gap;return{g,w,c};});let X=-W/2;
    A.forEach((a,i)=>{const mid=X+a.w/2;X+=a.w+gap;const fr=o.col?[x,y-i*o.col,0]:o.arc?[x+Math.sin(mid/o.arc)*o.arc,y+(Math.cos(mid/o.arc)-1)*o.arc,-mid/o.arc]:[x+mid,y+(o.wob?Math.sin(i*2.4+1)*h*o.wob:0),o.wob?Math.sin(i*1.9)*o.wob*.7:0];if(o.pick&&!o.pick(i))return;
      Z.at(fr[0],fr[1],z,0,()=>{for(const sh of a.g[1]){const P=sh.map(p=>p.map(v=>[(v[0]*s*sx-a.w/2),v[1]*s])),k=o.k||'plate',t=o.t||h*.12;
          if(o.m)Z.pl(P[0],t,typeof o.m==='function'?o.m(i):o.m,0,0,t/2,{holes:P.slice(1),b:o.b??Math.min(t*.3,h*.02)});
          if(o.rm)for(const p of P)q.rim(p,[[-h*.022,t],[-h*.022,t+h*.035],[h*.018,t+h*.035],[h*.018,-.001]],o.rm);
          if(o.n)for(const p of P)q.neon(p,o.n,0,0,t+(o.nz??.012),o.nr||Math.max(.007,h*.022),o.ne??-h*.055);
          if(o.lamp){const M=K.inset(P[0],h*(o.li||.11));for(const p of along(M,h*(o.ld||.17))){Z.sp(h*.040,Z.e(o.lamp),p[0],p[1],t+h*.02,null,{n:7});}}
          if(o.each)o.each(i,P,a.w,t);}},0,fr[2]);});return W;};
  /* the lamps of all rows, as three parts */
  q.end=()=>{if(!q.B.length)return;for(const b of q.B)Z.sp(b[3]*.86,Z.g(0x9a7a4a),b[0],b[1],b[2],null,{n:6});/* all lamps of a part and a colour in one piece: the lighter shapes (12w8b2 stySmall) leave small pieces out, and a sign without its lamps is dead */for(let c=0;c<3;c++)Z.part('c'+c,0,0,0,()=>{const C=new Map();q.B.forEach((b,i)=>{if(i%3!==c)return;const g=SHP.ball(b[3],8,6);const h=g.clone();h.translate(b[0],b[1],b[2]);if(!C.has(b[4]))C.set(b[4],[]);C.get(b[4]).push(h);});for(const[k,A]of C)Z.put(A.length>1?mergeGeometries(A):A[0],Z.e(k),0,0,0);});};
  return q;};
/* ---- the plates with the name ---- */
const NT=new Map();
const nameTex=(t,w,h,ink,bg)=>{const k=[t,(w/h).toFixed(2),ink,bg].join('|');let m=NT.get(k);if(m){NT.delete(k);NT.set(k,m);return m;}const H=128,W=Math.min(1024,Math.round(H*w/h)),c=cv(W,H,x=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';bkT(x,t,W/2,H/2+4,W*.92,92,ink,{w:700});}),tx=tex(c);tx.anisotropy=8;
  m=new THREE.MeshStandardMaterial({map:tx,roughness:.6,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.30/* over .3 the lamps' switch (13e2 lampParts) would take the picture away by day */});m.name='bsg_name';m.userData.noInk=1;NT.set(k,m);if(NT.size>40){const a=NT.keys().next().value;const o=NT.get(a);NT.delete(a);o.map.dispose();o.dispose();}return m;};
/* what the business on its lot is called */
BSG.kindOf=id=>{const m=/^bsg_(hotel|rest|zoo|park)w?$/.exec(id||'');return m&&m[1];};
BSG.name=(rec,k)=>{const L=rec&&rec.lot&&state.lots[rec.lot];if(!L||STY.shot)return BSG.word[k];const t=k==='rest'?L.rs&&L.rn:L.bz===k&&L.bn;return(t||'').trim()||BSG.word[k];};
/* at night: a soft shine round every lamp (one flat piece for each of the three chasing thirds) and one round the whole sign. No light of its own, only brightness laid over the picture; gone by day */
let HT=null;const HM=new Map(),halo=(c,k)=>{let m=HM.get(c+'|'+k);if(m)return m;HT=HT||tex(cv(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.55)');g.addColorStop(.55,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle='#000';x.fillRect(0,0,64,64);x.fillStyle=g;x.fillRect(0,0,64,64);}));
 m=new THREE.MeshBasicMaterial({map:HT,color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});m.name='bsg_halo';m.userData={noInk:1,k};HM.set(c+'|'+k,m);return m;};
const quads=L=>{const n=L.length,P=new Float32Array(n*12),U=new Float32Array(n*8),I=[];L.forEach(([x,y,z,w,h],i)=>{[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],j)=>{P.set([x+a*w,y+b*h,z],(i*4+j)*3);U.set([(a+1)/2,(b+1)/2],(i*4+j)*2);});I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return g;};
const shine=(st,wall,g,G)=>{const B=st['B'+wall]||[],H=G.userData.bsgH=[],b=st.box&&st.box[wall],add=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.userData={noShadow:1,noSnap:1,ink:1};o.raycast=()=>{};o.castShadow=o.receiveShadow=false;o.visible=false;o.renderOrder=3;g.add(o);return o;};
 for(let c=0;c<3;c++){const L=B.filter((q,i)=>i%3===c);H.push(L.length?add(quads(L.map(q=>[q[0],q[1],q[2]+(q[2]<-.05&&!wall?-1:1)*q[3]*1.1,q[3]*4.2,q[3]*4.2])),halo(L[0][4],.85)):null);}
 const w=wall?1.5:1.7,h=wall?1.15:1.3,y=wall?1.75:2.35;H.push(add(quads([[0,y,wall?W0+.03:0,w*1.35,h*1.35]]),halo(st.lc||0xffc98a,.34)));/* and a breath of it over the front, as if its lamps shone on it */H.push(add(quads([[0,y,wall?W0+1.0:.95,w*1.15,h*1.25]]),halo(st.lc||0xffc98a,.13)));/* a panel lit from behind: st.back(M) = [x, y, z, half width, half height] just behind its letters */if(st.back)H.push(add(quads(st.back(mode(wall,st))),lit_(st.lc||0xffc98a)));};
/* its animation sleeps when nobody is near or looks (12w8b2): the shine then follows the switch of its lamp (13e2) */
{const l0=lampShow;lampShow=function(o,on){const was=o.userData.lit;l0(o,on);const H=o.userData.bsgH;if(H&&was!==on)for(const h of H)if(h)h.visible=!!on&&LIT.dayK<.85;};}
const lit_=c=>{let m=HM.get('b'+c);if(!m){m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});m.name='bsg_halo';m.userData={noInk:1,k:.62};HM.set('b'+c,m);}return m;};
const after=(st,k,wall)=>(g,rec,L,G)=>{if(STY.thin)return;if(!STY.shot)shine(st,wall,g,G);if(!st.np)return;const U=[],M=mode(wall,st),set=()=>{const t=BSG.name(rec,k);if(G.userData.bsgN===t)return;G.userData.bsgN=t;U.forEach(([o,p])=>{o.material=nameTex(t,p[3],p[4],st.ink||'#2a1a12',st.bg||'#fff0cf');});};
  for(const p of st.np(M)){const o=new THREE.Mesh(new THREE.PlaneGeometry(p[3],p[4]),nameTex(BSG.word[k],p[3],p[4],st.ink||'#2a1a12',st.bg||'#fff0cf'));o.position.set(p[0]+Math.sin(p[5]||0)*.012,p[1],p[2]+Math.cos(p[5]||0)*.012);o.rotation.y=p[5]||0;o.userData.noShadow=1;g.add(o);U.push([o,p]);}set();/* one walks through a gate: only what it stands on is in the way (11 itemPen) */if(st.gate&&!wall){const z=rec.sz||1;G.userData.posts=[-1,1].map(e=>[e*(st.gate+.30)*z,0,.30*z]);}G.userData.bsgSet=set;};
const mode=(w,st)=>({w,W:W0,z:w?W0+(st.off??.10):0});
const anim=st=>(P,rec,L,G)=>{let n=-1,s=-1;const C=[P.c0,P.c1,P.c2],f=st.move&&st.move(P,L);return t=>{if(C[0]){const k=Math.floor(t*(st.v||3.2))%3;if(k!==n){n=k;if(STY.shot)n=9;for(let i=0;i<3;i++)C[i].visible=STY.shot?true:i!==k;}}const H=G.userData.bsgH;if(H){const lit=G.userData.lit!==false&&LIT.dayK<.6;for(let i=0;i<H.length;i++)if(H[i]){H[i].visible=lit&&(i>2||i!==n);if(lit)H[i].material.opacity=H[i].material.userData.k*(1-LIT.dayK/.6);}}if(f)f(t);const q=Math.floor(t);if(q!==s){s=q;G.userData.bsgSet&&G.userData.bsgSet();}};};
/* draw(Z,K,M,q); its plates' frames in the metal */
BSG.build=(st,wall)=>(K,L,rec,Z)=>{const M=mode(wall,st),q=pen(Z,K);q.look=L;st.draw(Z,K,M,q);for(const p of st.np?st.np(M):[])Z.at(p[0],p[1],p[2],p[5]||0,()=>{Z.b(p[3]+.03,p[4]+.03,.020,Z.dk,0,0,-.004,{b:.003});q.rim(K.rectP(p[3],p[4]),[[-.004,.008],[-.002,.020],[.012,.026],[.030,.018],[.034,-.014],[.02,-.02]],K.h);});q.end();if(q.B.length)st['B'+wall]=q.B;};
BSG.add=(kind,L,o={})=>{BSG.by[kind]=L;for(const w of[0,1]){const id='bsg_'+kind+(w?'w':'');zxStyled(id,{near:20,sz:w?[.7,1.3,{w:1.6}]:[.8,1.5,{w:2.4}],fins:o.fins,...o.all,styles:L.map(s=>({...s,build:BSG.build(s,w),after:after(s,kind,w),anim:anim(s),lamp:w?s.lampw||[s.lc||0xffc98a,2.6,7,1.6,0,0]:s.lamp||[s.lc||0xffc98a,3.2,9,3,0,0],rad:s.rad||1.8}))});}};
/* ---- parts many of them use ---- */
BSG.p={GL,
/* a post from y0 to y1: 'iron' round with rings and a ball, 'wood' a square beam, 'log' a trunk with rope, 'pier' bricks or stone with a cap, 'steel' a lattice */
post(Z,K,k,x,z,y1,m,o={}){const r=o.r||.07,m2=o.m2||m;
  if(k==='iron'){Z.la([[0,0],[r*2.6,0],[r*2.6,.05],[r*2.0,.09],[r*1.7,.20],[r*1.25,.26],[r*1.25,.32],[r,.36],[r,y1-.10],[r*1.3,y1-.07],[r*1.3,y1-.02],[r*.8,y1],[0,y1]],m,x,0,z,{n:20});for(const y of[.36,y1*.5,y1-.16])Z.la([[r,-.03],[r*1.35,-.02],[r*1.45,0],[r*1.35,.02],[r,.03]],m2,x,y,z,{n:18});if(o.ball!==0)Z.sp(r*1.7,m2,x,y1+r*1.4,z,null,{n:16});Z.ring(8,(c,s)=>Z.b(.02,.012,.02,Z.st,x+c*r*2.2,.052,z+s*r*2.2,{b:0}));}
  else if(k==='wood'){Z.b(r*2,y1,r*2,m,x,y1/2,z,{gr:'v',b:r*.28});Z.b(r*3.2,.20,r*3.2,m2,x,.10,z,{b:.02});Z.la([[r*1.5,0],[r*1.5,.03],[r*.9,.09],[0,.12]],m2,x,y1,z,{n:4});for(const e of[-1,1])Z.rv([x-r*.5,.14,z+e*r*1.61],[x+r*.5,.14,z+e*r*1.61],2,.014,Z.ir,e>0?'z':'-z');}
  else if(k==='log'){Z.la([[0,0],[r*1.25,0],[r*1.12,.12],[r,.5],[r*1.05,y1*.55],[r*.94,y1-.03],[r*.8,y1],[0,y1]],m,x,0,z,{n:14});for(const y of o.rope||[.7,y1-.35])for(let i=0;i<4;i++)Z.put(new THREE.TorusGeometry(r*1.08,.018,6,18),Z.c(i&1?0xc9a468:0xb8925a),x,y+i*.031,z,{rx:PI/2});for(let i=0;i<4;i++)Z.sp(r*.28,m,x+Math.cos(i*2.3+x)*r*.9,y1*(.25+i*.17),z+Math.sin(i*2.3+x)*r*.9,[1,.8,1],{n:8});}
  else if(k==='pier'){const n=Math.round(y1/.17),h=y1/n,w=o.w||.42;for(let i=0;i<n;i++){const e=i&1;Z.b(w-.006,h-.014,w-.006,m,x,h*(i+.5),z,{b:.012});for(const s of[-1,1]){Z.b(.012,h-.012,.012,Z.c(0x4a3a30),x+(e?.25:-.25)*w*.7,h*(i+.5),z+s*(w/2-.004),{b:0});}}K.top(Z.G,[w+.14,w+.14],.09,m2,x,y1+.09,z,{edge:'ogee'});if(o.ball!==0)Z.sp(w*.30,m2,x,y1+.09+w*.27,z,null,{n:18});K.top(Z.G,[w+.10,w+.10],.12,m2,x,.12,z,{edge:'bev'});}
  else{const w=r*1.9;Z.four(w,w,(a,b)=>Z.beam('L',[x+a,0,z+b],[x+a*.7,y1,z+b*.7],.045,m));const n=Math.max(3,Math.round(y1/.42));for(let i=0;i<n;i++){const f=u=>w*(1-.3*u),u=i/n,v=(i+1)/n,a=f(u),b=f(v);for(const e of[-1,1]){Z.tb([x-a,y1*u,z+e*a],[x+b,y1*v,z+e*b],.013,m,{s:5});Z.tb([x+e*a,y1*u,z+a],[x+e*b,y1*v,z-b],.013,m,{s:5});Z.tb([x-b,y1*v,z+e*b],[x+b,y1*v,z+e*b],.013,m,{s:5});}}Z.b(w*3,.10,w*3,m2,x,.05,z,{b:.02});}},
/* arms from the wall to what hangs before it */
arms(Z,K,M,P,m,r=.022){for(const[x,y,z]of P){Z.la([[0,0],[r*3.2,0],[r*3.2,.012],[r*2,.028],[0,.030]],m,x,y,M.W,{d:'z',n:14});Z.tb([x,y,M.W],[x,y,z],r,m);Z.rvc(r*2.5,4,r*.36,Z.st,x,y,M.W+.012,'z');}},
/* a curl of iron from [x,y] going dir e, in the plane z */
curl(Z,m,x,y,z,s=1,e=1,r=.014){const P=[];for(let i=0;i<=26;i+=2){const t=i/26,a=t*TAU*1.35,q=.16*s*(1-t*.82);P.push([x+e*(.17*s-Math.cos(a)*q),y+Math.sin(a)*q,z]);}Z.rd(P,u=>r*(1.1-.4*u),m,{n:22,s:6});Z.sp(r*1.6,m,...P[13],null,{n:8});},
star(R,r,n=5,a0=PI/2){const P=[];for(let i=0;i<n*2;i++){const a=a0+i*PI/n,q=i&1?r:R;P.push([Math.cos(a)*q,Math.sin(a)*q]);}return P;},
/* a goose-neck lamp shining on the board: from (x,y) over it */
goose(Z,m,sh,x,y,z,o={}){const h=o.h||.24,d=o.d||.38;Z.la([[0,0],[.045,0],[.045,.012],[.02,.026],[0,.026]],m,x,y,z,{d:'z',n:14});Z.rd([[x,y,z],[x,y+h*.55,z+d*.18],[x,y+h,z+d*.55],[x,y+h*.72,z+d]],.013,m,{n:18,s:7});Z.at(x,y+h*.60,z+d*1.02,0,()=>{Z.la([[.030,.07],[.036,.05],[.05,.035],[.12,-.03],[.125,-.045],[.118,-.045],[.05,.02],[0,.03]],sh,0,0,0,{n:20});Z.sp(.042,Z.e(0xffdf9a),0,-.022,0,null,{n:10});},.45);}};
/* ---- the eight things ---- */
const PR={hotel:[620,540],rest:[480,420],zoo:[760,560],park:[880,640]};
for(const k in BSG.K)for(const w of[0,1]){const id='bsg_'+k+(w?'w':''),it={id,name:w?BSG.K[k]+' wall sign':BSG.K[k]+' sign',cat:'home',th:'earth',price:PR[k][w],make:LATER,sign:k,...(w?{wall:1}:{})};ITEMS.push(it);ITEM_BY[id]=it;Object.defineProperty(it,'icon',{value:'',writable:true,configurable:true,enumerable:true});}
for(const[r,k]of[['mgfood','rest'],['mghot','hotel'],['mgzo','zoo'],['mgpark','park']]){const b=BROOMS.manage.find(q=>q[0]===r);if(b)b[2].unshift('bsg_'+k,'bsg_'+k+'w');}
}
