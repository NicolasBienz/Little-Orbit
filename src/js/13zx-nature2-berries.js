/* ---------- berry bushes (looks) ----------
   About half of the wild flowering bushes (wplant v 4) carry berries. Which ones, and which berries, is worked out from where they stand (NAT.plantPick), so nothing is saved and every bush on every planet has its own; never on Lumbra.
   BBS = the six kinds: rasp, blue, black, gold are good to eat, night (glossy black-violet) and bane (red) are poisonous. bane looks a little like rasp: rasp has a berry made of many small beads, wide leaves in threes and a pale green star on top;
   bane is smooth with a black eye, on red stalks with a dark cap, its leaves are long, narrow and dark.
   What hangs on a bush is a word: '' nothing, b blossom, g green, h half ripe, r ripe, w a few frosty ones (brWhen, 12q7b). One mesh for the lot, like all plants: leaves first, always the same, then what hangs on it.
   aL.z 9 = a shiny berry, 10 = a dull one with a bloom on it: the glint is drawn by the plants' own shader (added to floraMats here), and the seasons leave their colour alone. */
var BBS;
{const{Flora,HEAD,PROF,petals,roundOf,FV,FC,spots,bushLumps}=NAT,DN=FV(0,-1,0),WH=FC('#ffffff'),lt=(c,k)=>FC(c).clone().lerp(WH,k),dk=(c,k)=>FC(c).clone().multiplyScalar(k);
const kind=(F,k,f)=>{const a=F.n;f();for(let i=a;i<F.n;i++)F.L[i*4+2]=k;};
/* leaflets on a common stalk, three or five, with a toothed edge */
const spray=(F,p,D,N,s,n,o)=>{const S=FV().crossVectors(D,N).normalize(),q=p.clone().addScaledVector(D,s*.75);if(F.q===0)F.stem([p,p.clone().addScaledVector(D,s*.4).addScaledVector(N,.012),q],.006,.004,o.st,o.st);
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(n>3?.92:1.25),d=D.clone().multiplyScalar(Math.cos(a)).addScaledVector(S,Math.sin(a)),l=s*(i===(n-1)/2?1.15:.92);F.leaf(q,d,N,l,l*o.w,o.c0,o.c1,{prof:o.prof||PROF.leaf,seg:o.lite?3:6,bend:.5,fold:.28,wave:o.wave||0,wn:26,lite:o.lite});}};
/* a berry of many beads: A = the way it hangs */
const beads=(F,p,A,r,c,t)=>{if(F.q){kind(F,9,()=>F.ball(p,A,r*1.02,r*1.2,c,{d:1,bump:.12,top:t}));return;}
  const[X,Y]=roundOf(A);kind(F,9,()=>{F.ball(p,A,r*.86,r*1.06,dk(c,.62),{d:0});const n=10;for(let i=0;i<n;i++){const u=-.72+1.70*(i+.5)/n,h=Math.sqrt(Math.max(0,1-u*u)),a=i*2.39996,e=X.clone().multiplyScalar(Math.cos(a)*h).addScaledVector(Y,Math.sin(a)*h).addScaledVector(A,u),b=r*.46;F.ball(FV(p.x,p.y,p.z).addScaledVector(X,Math.cos(a)*h*r*.74).addScaledVector(Y,Math.sin(a)*h*r*.74).addScaledVector(A,u*r*.98),e,b,b,i%3?c:t,{d:0});}});};
/* a smooth one */
const bead=(F,p,A,r,c,t,k=9)=>kind(F,k,()=>F.ball(p,A,r,r*1.02,c,{d:1,top:t}));
/* the little green star a berry hangs on */
const star=(F,p,A,r,n,c0,c1,o)=>{if(F.q<2)petals(F,p,A,n,r,r*(o?.w||.42),c0,c1,{open:o?.open??1.35,bend:o?.bend??-.5,seg:2,lite:1,kind:0,prof:o?.prof||PROF.point,fold:.2,r0:r*.08});};
const stem=(F,a,b,w,c)=>{const m=a.clone().lerp(b,.5);m.y+=a.distanceTo(b)*.22;if(F.q<2)F.stem([a,m,b],w,w*.8,c,c);};
/* the colours of a berry while it ripens: g, h (some of them are ahead), r, w */
const tone=(S,st,i,r)=>st==='g'?[S.g,lt(S.g,.22)]:st==='h'?(i%3===0?[S.c,S.t]:[S.m,lt(S.m,.15)]):st==='w'?[FC(S.c).clone().lerp(FC('#5a4660'),.35),lt(S.t,.72)]:[S.c,S.t];
const size=(st,i)=>st==='g'?.62:st==='h'?(i%3?.82:.95):st==='w'?.86:1;
/* small flowers. five: open, bells: hanging */
const five=(F,p,d,s,c0,c1,m,n=5)=>{petals(F,p,d,n,s,s*.86,c0,c1,{open:1.15,bend:.25,seg:2,lite:1,min:n,kind:0,fold:.2});if(F.q<2)F.ball(p.clone().addScaledVector(d,s*.14),d,s*.26,s*.2,m,{d:0,top:lt(m,.3)});};
/* L lumps [x y z r] · f(F,p,d,st,i,r) one bunch at p, d the way out */
BBS={
 rasp:{n:'raspberry',c:'#d3123c',t:'#ff5a72',m:'#f2a27c',g:'#b9cf86',out:.075,k:15,gap:.17,
  L:r=>[[0,.44,0,.38],...[0,1,2,3].map(i=>{const a=i*1.571+r()*.6,k=.30+.10*r(),R=.24+.06*r();return[Math.cos(a)*k,R*.9+.10*r(),Math.sin(a)*k,R];}),[.06,.80,-.04,.22]],
  leaf:{n:150,ls:.155,lw:.72,c0:'#3b7a30',c1:'#8fc456',wave:.05},spray:{n:14,s:.125,k:3,w:.74,c0:'#3a7c30',c1:'#a2d066',st:'#a86a4c',wave:.045},canes:['#9a5a44','#c98a62'],
  f(F,p,d,st,i,r){if(st==='b'){for(let k=0;k<(F.q?1:3);k++){const e=d.clone().add(FV(r()-.5,r()*.4,r()-.5).multiplyScalar(.9)).normalize(),q=p.clone().addScaledVector(e,.05+.02*k);stem(F,p,q,.003,'#7fae52');five(F,q,e,.058,'#f2f4e2','#ffffff','#d8c25a');}return;}
   const[X,Y]=roundOf(d),n=st==='w'?1+i%2:F.q===2?1:3;for(let k=0;k<n;k++){const a=k*2.1+i,R=(F.q===2?.060:.040)*size(st,k+i),q=p.clone().addScaledVector(d,.055+.02*(k%2)).addScaledVector(X,Math.cos(a)*.046).addScaledVector(Y,Math.sin(a)*.046);q.y-=.030+.012*k;const A=d.clone().multiplyScalar(.45).add(DN).normalize(),h=q.clone().addScaledVector(A,-R*1.12),[c,t]=tone(this,st,k+i,r);stem(F,p,h,.0035,'#86a854');star(F,h,A.clone().negate(),R*1.35,5,'#7fae58','#cfe6a2',{open:1.15,bend:.7,w:.40});beads(F,q,A,R,c,t);}}},
 blue:{n:'blueberry',c:'#33479e',t:'#a6bbee',m:'#a45a8a',g:'#a9c98a',k:17,gap:.15,
  L:r=>[[0,.36,0,.36],...[0,1,2,3,4].map(i=>{const a=i*1.257+r()*.5,k=.36+.10*r(),R=.24+.07*r();return[Math.cos(a)*k,R*.85+.08*r(),Math.sin(a)*k,R];}),[-.08,.62,.06,.22]],
  leaf:{n:330,ls:.118,lw:.58,c0:'#2c6a4c',c1:'#74b478'},
  f(F,p,d,st,i,r){const[X,Y]=roundOf(d);if(st==='b'){for(let k=0;k<(F.q===2?1:F.q?2:4);k++){const a=k*1.57+i,q=p.clone().addScaledVector(d,.045).addScaledVector(X,Math.cos(a)*.030).addScaledVector(Y,Math.sin(a)*.030),A=d.clone().multiplyScalar(.4).add(DN).normalize();if(F.q===2)F.ball(q,A,.038,.045,'#f6dfe6',{d:0});else HEAD.bell(F,q,A,.033,'#f8e4ea');}return;}
   const n=st==='w'?2:F.q===2?2:F.q?4:6;for(let k=0;k<n;k++){const a=k*2.4+i,R=(F.q===2?.050:.031)*size(st,k+i),q=p.clone().addScaledVector(d,.040+.020*(k%3)).addScaledVector(X,Math.cos(a)*.034*Math.sqrt(k)).addScaledVector(Y,Math.sin(a)*.034*Math.sqrt(k));q.y-=.008*k;const A=q.clone().sub(p).normalize().lerp(DN,.25).normalize(),[c,t]=tone(this,st,k+i,r);if(F.q===0)F.stem([p,q],.003,.0028,'#8a7a4a','#8fae62');bead(F,q,A,R,c,t,10);if(F.q===0&&k%2===0)star(F,q.clone().addScaledVector(A,R*.90),A,R*.62,5,dk(c,.55),st==='r'?'#8fa2dc':lt(c,.2),{open:.85,bend:-.3,w:.62});}}},
 black:{n:'blackberry',c:'#2a1338',t:'#7a4a94',m:'#c8283e',g:'#b6cf7e',out:.085,k:14,gap:.18,
  L:r=>[[0,.34,0,.36],[.36,.30,.10,.28],[-.36,.28,-.06,.29],[.08,.24,-.36,.26],[-.10,.25,.36,.26]],
  leaf:{n:165,ls:.150,lw:.80,c0:'#23542c',c1:'#5f9a44',wave:.05},spray:{n:12,s:.130,k:5,w:.66,c0:'#245a2e',c1:'#6aa84c',st:'#7a4a56',wave:.05},canes:['#6a3448','#9a5a62'],arch:1,
  f(F,p,d,st,i,r){if(st==='b'){for(let k=0;k<(F.q?1:2);k++){const e=d.clone().add(FV(r()-.5,r()*.5,r()-.5).multiplyScalar(.8)).normalize(),q=p.clone().addScaledVector(e,.055+.02*k);stem(F,p,q,.0035,'#7fae52');five(F,q,e,.074,'#f0a8c8','#ffe4f0','#e6d88a');}return;}
   const[X,Y]=roundOf(d),n=st==='w'?1+i%2:F.q===2?1:4;for(let k=0;k<n;k++){const a=k*1.7+i,late=st==='r'&&k===3,R=(F.q===2?.062:.040)*size(st,k+i)*(late?.8:1),q=p.clone().addScaledVector(d,.060+.018*(k%2)).addScaledVector(X,Math.cos(a)*.052).addScaledVector(Y,Math.sin(a)*.052);const A=d.clone().multiplyScalar(late?1:.8).add(DN.clone().multiplyScalar(.5)).normalize(),h=q.clone().addScaledVector(A,-R*1.1),[c,t]=late?[this.m,lt(this.m,.25)]:tone(this,st,k+i,r);stem(F,p,h,.0042,'#8a5a5a');star(F,h,A.clone().negate(),R*1.1,5,'#7a9a5a','#c2d49a',{open:1.4,bend:.5,w:.5});beads(F,q,A,R,c,t);}}},
 gold:{n:'golden berry',c:'#f2a212',t:'#ffe27a',m:'#d9cf6a',g:'#b8d484',out:.085,k:15,gap:.17,
  L:r=>[[0,.48,0,.40],...[0,1,2,3].map(i=>{const a=i*1.571+.4+r()*.5,k=.33+.08*r(),R=.25+.06*r();return[Math.cos(a)*k,R*.95+.14*r(),Math.sin(a)*k,R];})],
  leaf:{n:185,ls:.150,lw:.92,c0:'#336f30',c1:'#79b04a',prof:PROF.heart,wave:.05},
  f(F,p,d,st,i,r){const m=st==='b'?6:st==='w'?3:F.q===2?2:F.q?5:8,H=F.q===2?.13:.030*m,A=d.clone().multiplyScalar(.25).add(DN).normalize(),o=p.clone().addScaledVector(d,.045),q=o.clone();if(F.q<2)F.stem([p,o,o.clone().addScaledVector(A,H*.5),o.clone().addScaledVector(A,H)],.0032,.0022,'#9ab85a','#c2d07a');const[X,Y]=roundOf(A);
   for(let k=0;k<m;k++){const a=k*2.3+i,u=k/m,R=(F.q===2?.050:.031)*(1-.32*u)*size(st,k+i),e=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a));q.copy(o).addScaledVector(A,H*u).addScaledVector(e,F.q===2?0:R*.80);if(st==='b'){five(F,q,e,.040,'#f6d23a','#ffee8e','#e89a2c');continue;}const[c,t]=tone(this,st,k+i,r),D=e.clone().addScaledVector(A,1.1).normalize();bead(F,q,D,R,c,t);if(F.q===0){F.ball(q.clone().addScaledVector(D,R*1.02),D,R*.20,R*.34,'#5a3c1c',{d:0});}}}},
 night:{n:'night berry',bad:1,c:'#170a26',t:'#5c3a86',m:'#5a3a5c',g:'#86ac62',out:.06,k:13,gap:.19,
  L:r=>[[0,.52,0,.38],...[0,1,2,3].map(i=>{const a=i*1.571+.8+r()*.5,k=.30+.10*r(),R=.26+.06*r();return[Math.cos(a)*k,R*1.0+.14*r(),Math.sin(a)*k,R];})],
  leaf:{n:120,ls:.205,lw:.60,c0:'#274a3a',c1:'#5c8a5a',prof:PROF.point},canes:['#4a2c56','#7a4a7e'],
  f(F,p,d,st,i,r){const[X,Y]=roundOf(d);if(st==='b'){const A=d.clone().multiplyScalar(.7).add(DN.clone().multiplyScalar(.6)).normalize(),q=p.clone().addScaledVector(d,.05);stem(F,p,q,.004,'#6a4a6e');if(F.q===2)F.ball(q,A,.045,.055,'#8a5a9a',{d:0});else HEAD.bell(F,q,A,.052,'#8f5aa6');return;}
   const n=st==='w'?1:F.q===2?1:2+i%2;for(let k=0;k<n;k++){const a=k*2.2+i,R=(F.q===2?.066:.047)*size(st,k+i),A=d.clone().addScaledVector(X,Math.cos(a)*.7).addScaledVector(Y,Math.sin(a)*.7).normalize(),h=p.clone().addScaledVector(A,.055),q=h.clone().addScaledVector(A,R*.86),[c,t]=tone(this,st,k+i,r);stem(F,p,h,.0045,'#6a4a6e');/* a wide star lies behind it, bigger than the berry */star(F,h,A,R*1.95,5,'#4a6a3e','#93b46a',{open:1.32,bend:.35,w:.60});bead(F,q,A,R,c,t);}}},
 bane:{n:'red bane',bad:1,c:'#c00f22',t:'#ff4a4a',m:'#e8b49a',g:'#c6d49a',k:14,gap:.18,
  L:r=>[[0,.46,0,.38],...[0,1,2,3].map(i=>{const a=i*1.571+.2+r()*.6,k=.30+.10*r(),R=.24+.06*r();return[Math.cos(a)*k,R*.9+.12*r(),Math.sin(a)*k,R];}),[-.05,.82,.03,.20]],
  leaf:{n:215,ls:.185,lw:.30,c0:'#1f4a34',c1:'#5a8a4e',prof:PROF.long},canes:['#8a2c34','#b8504a'],
  f(F,p,d,st,i,r){const[X,Y]=roundOf(d);if(st==='b'){const A=d.clone().lerp(FV(0,1,0),.5).normalize();for(let k=0;k<(F.q===2?1:F.q?4:9);k++){const a=k*2.4,q=p.clone().addScaledVector(A,.03+.012*k).addScaledVector(X,Math.cos(a)*.024).addScaledVector(Y,Math.sin(a)*.024);if(F.q===2)F.ball(q.addScaledVector(A,.03),A,.040,.06,'#f4f0e0',{d:0});else F.ball(q,A,.019-.0008*k,.021-.0008*k,k%3?'#fbf8ec':'#efe6c4',{d:0});}return;}
   const n=st==='w'?1+i%2:F.q===2?1:4;for(let k=0;k<n;k++){const a=k*1.6+i,R=(F.q===2?.060:.036)*size(st,k+i),q=p.clone().addScaledVector(d,.075+.018*(k%2)).addScaledVector(X,Math.cos(a)*.054).addScaledVector(Y,Math.sin(a)*.054);q.y-=.012*(k%3);const A=q.clone().sub(p).normalize().lerp(DN,.2).normalize(),h=q.clone().addScaledVector(A,-R*.95),[c,t]=tone(this,st,k+i,r);if(F.q<2)F.stem([p,h],.0060,.0066,'#c8364a','#d8506a');star(F,h,A,R*.85,4,'#3a1a2a','#6a3448',{open:1.1,bend:-.7,w:.55});bead(F,q,A,R,c,t);if(F.q===0)F.ball(q.clone().addScaledVector(A,R*.93),A,R*.30,R*.16,'#14070c',{d:1});}}}};
/* the leaves all over it: like the other bushes' (13zx-nature bushLumps), rounder close up */
const _b=FV();function foliage(F,r,L,o,at){if(F.q===2)return bushLumps(F,r,L,o);bushLumps(F,r,L,{...o,n:0});const tot=L.reduce((s,l)=>s+l[3]*l[3],0),c0=FC(o.c0),c1=FC(o.c1);L.forEach(([x,y,z,R],i)=>{const n=Math.round(o.n*2.5*R*R/tot*(F.q===1?.45:1)),ls=o.ls*1.30*(F.q===1?1.4:1);for(let k=0;k<n;k++){const u=1-1.72*(k+.5)/n,a=k*2.39996+i,h=Math.sqrt(1-u*u),d=FV(Math.cos(a)*h,u,Math.sin(a)*h),p=FV(x,y,z).addScaledVector(d,R*.91);p.y=y+d.y*R*.85;const e=FV(r()-.5,r()-.35,r()-.5),q=[r(),r(),r()];if(p.y<.03||L.some(([X,Y,Z,Q],j)=>j!==i&&p.distanceTo(_b.set(X,Y,Z))<Q*.86)||at.some(q=>q[0].distanceTo(p)<.105))continue;
  const out=d.clone().add(e),t=out.addScaledVector(d,.22-.8*out.dot(d)).normalize(),lt=.72+.5*Math.max(0,d.y)+.18*q[0];F.leaf(p,t,d,ls*(.8+.5*q[1]),ls*(o.lw||.66)*(.85+.3*q[2]),c0.clone().multiplyScalar(lt),c1.clone().multiplyScalar(lt),{lite:1,seg:3,bend:.5,fold:.3,prof:o.prof||PROF.leaf,wave:o.wave||0,wn:20});}});}
/* canes out of the ground: upright, or in wide bows (arch) */
const canes=(F,r,S)=>{const n=F.q===2?0:S.arch?7:6;for(let i=0;i<n;i++){const y=i/n*6.28+r()*.6,h=S.arch?.86+.16*r():.86+.22*r(),P=[],N=F.q?5:8,p=FV(Math.cos(y)*.06,-.02,-Math.sin(y)*.06);P.push(p.clone());for(let j=1;j<=N;j++){const k=j/N;p.addScaledVector(NAT.dirOf(y,(S.arch?.35:.12+.16*r())+(S.arch?1.9:.45)*k*k),h/N);P.push(p.clone());}F.stem(P,.011,.005,S.canes[0],S.canes[1]);
  if(S.spray&&F.q<2)for(const j of S.arch?[N*.42,N*.56,N*.7,N*.85,N]:[N*.62,N*.8,N]){const i=Math.round(j),q=P[i],e=j===N,a=y+(i%2?1.2:-1.2),D=e?P[N].clone().sub(P[N-1]).normalize():NAT.dirOf(a,1.1),U=FV(0,1,0).addScaledVector(D,-D.y).normalize();spray(F,q,D,U,S.spray.s*(j===N?1.05:.9),S.spray.k,{...S.spray,lite:1});}}};
const GREY=C=>{for(let i=0;i<C.length;i+=4){const l=.3*C[i]+.55*C[i+1]+.15*C[i+2],k=l>.16?.45+l*.7:l*.7;C[i]=C[i+1]=C[i+2]=k;}};
function berryGeo(id,va,q,st,gr){return NAT.cached(['bb',id,va,q,st||0,gr?1:0].join('|'),()=>{const S=BBS[id],F=new Flora(q,1.2),r=NAT.rng(.271+va*.233+id.length*.0171+id.charCodeAt(0)*.0043),L=S.L(r);const at=spots(L,NAT.rng(.53+va*.17+id.length*.013),S.k,S.gap,-.05).map(([p,d])=>[p.addScaledVector(d,q===2?-.035:S.out||.04),d]);foliage(F,r,L,S.leaf,at);if(S.canes)canes(F,NAT.rng(.63+va*.1),S);
  if(S.spray&&q<2){const r2=NAT.rng(.77+va*.1);spots(L,r2,q?14:S.spray.n,.13,-.1).forEach(([p,d])=>{const N=d.clone().lerp(FV(0,1,0),.25).normalize(),D=FV(r2()-.5,r2()*.5-.1,r2()-.5);D.addScaledVector(N,.35-D.dot(N)).normalize();if(!at.some(t=>t[0].distanceTo(p)<.15))spray(F,p.clone().addScaledVector(d,-.03),D,N,S.spray.s*(.85+.3*r2()),S.spray.k,{...S.spray,lite:q||r2()<.6?1:0});});}
  if(st){const r3=NAT.rng(.41+va*.1);at.forEach(([p,d],i)=>{if(st==='w'&&i%3)return;S.f(F,p,d,st,i,r3);});}if(gr)GREY(F.C);return F.geo();});}
/* ---- the glint, and no autumn on the berries ---- */
{const m0=NAT.floraMats;let on=0;const add=M=>{if(on)return M;on=1;const m=M.toon,b0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=function(sh,r){b0.call(this,sh,r);sh.fragmentShader=sh.fragmentShader.replace('else if(k>2.5){','else if(k>2.5&&k<8.5){')
   .replace('#include <alphatest_fragment>','if(vL.z>8.5&&vL.z<10.5)diffuseColor.rgb=vColor.rgb;\n#include <alphatest_fragment>')
   .replace('#include <opaque_fragment>',`if(vL.z>8.5&&vL.z<10.5){vec3 bV=normalize(vViewPosition),bH=normalize(bV+vec3(-.42,.78,.30));float bs=dot(normal,bH),bw=fwidth(bs)+.004,dl=vL.z>9.5?1.:0.,lm=clamp(dot(outgoingLight,vec3(.4))/max(.03,dot(vColor.rgb,vec3(.4))),0.,1.);
     float gl=smoothstep(mix(.955,.975,dl)-bw,mix(.955,.975,dl)+bw,bs)*mix(.92,.55,dl);outgoingLight*=1.-.30*smoothstep(.50,.10,dot(normal,bV));outgoingLight=mix(outgoingLight,vec3(1.,.98,.95)*lm,gl);}\n#include <opaque_fragment>`);};m.customProgramCacheKey=()=>k0+':bb';return M;};
 NAT.floraMats=()=>add(m0());add(m0());}
/* ---- which bush ---- 3.4 m cells as for all wild plants, so what stands together is mostly the same */
const fr=x=>x-Math.floor(x),GOOD=['rasp','blue','black','gold'],BAD=['night','bane'],PLAIN=['hydrangea','roses','lilac','azalea','forsythia'],P0=NAT.plantPick,M0=NAT.plantMake;
NAT.plantPick=rec=>{const K=P0(rec);if(K.v!==4||!rec||!rec.p||rec.pk||NAT.rockOf(rec)==='magic')return K;const s=NAT.seed(rec);let a=fr(s*613.7),b=fr(s*89.3),c=fr(s*271.9);
  if(fr(s*53)>.25){const q=rec.p.map(x=>Math.round(x*(state?.size||20)/2/3.4)),h=Math.abs(Math.sin(q[0]*41.31+q[1]*97.17+q[2]*13.73))*24634.6345;a=fr(h);c=fr(h*7.13);}
  if(a<.5){const bad=b<.21;return{v:4,id:bad?BAD[c*2|0]:GOOD[c*4|0],cl:null,va:Math.floor(s*7919)%2,turn:s*61%6.283,bb:bad?2:1};}
  return K.id==='berries'?P0({...rec,pk:PLAIN[c*5|0]}):K;};
NAT.plantMake=rec=>{const K=NAT.plantPick(rec);if(!K.bb)return M0(rec&&rec.p&&!rec.pk&&K.v===4?{...rec,pk:K.id}:rec);
  const M=NAT.floraMats(),gr=NAT.rockOf(rec)==='noir',thin=typeof STY!=='undefined'&&!!STY.thin,g=NAT.thing({...rec,t0:0,bp:rec.bp},{geo:(q,k)=>berryGeo(K.id,K.va,q,k==='-'?'':k,gr),mat:M.toon,ink:M.ink,depth:M.depth,grow:1,turn:K.turn,first:2,far:[7,17],inkD:11,stage:()=>[(thin?'r':brWhen(rec))||'-',1]});g.scale.setScalar(rec.sc||1);return g;};
NAT.berryGeo=berryGeo;ITEM_BY.wplant.make=NAT.plantMake;
for(const[k,it]of Object.entries(state.items))if(it.type==='wplant'&&objs.items.has(k)){removeObj('items',k);addObj('items',k,it);}
}
/* ---- in the hand and in the bag ---- three of the good ones on their leaves; two black ones and a red one on their stars */
{const{Flora,FV,FC,PROF,petals,roundOf}=NAT,k9=(F,f)=>{const a=F.n;f();for(let i=a;i<F.n;i++)F.L[i*4+2]=9;};
Object.assign(NAT.HELDF,{
 fberry(F,r){const lf=(x,y,z,a,b,l,c0,c1)=>F.leaf(FV(x,y,z),FV(a,b,.15),FV(-.1,.3,1),l,l*.62,c0,c1,{seg:7,bend:.5,fold:.25,wave:.04,wn:24});lf(-.02,-.02,-.03,-.9,.35,.10,'#3b7a30','#9ccc5a');lf(.02,.01,-.03,.75,.75,.10,'#3b7a30','#9ccc5a');lf(.01,-.05,-.03,.8,-.5,.08,'#2f6a2a','#86bc4c');
  const beads=(p,A,R,c,t)=>{const[X,Y]=roundOf(A);k9(F,()=>{F.ball(p,A,R*.82,R*1.02,FC(c).clone().multiplyScalar(.6),{d:2});for(let i=0;i<30;i++){const u=-.80+1.78*(i+.5)/30,h=Math.sqrt(Math.max(0,1-u*u)),a=i*2.39996;F.ball(p.clone().addScaledVector(X,Math.cos(a)*h*R*.80).addScaledVector(Y,Math.sin(a)*h*R*.80).addScaledVector(A,u*R*1.02),X.clone().multiplyScalar(Math.cos(a)*h).addScaledVector(Y,Math.sin(a)*h).addScaledVector(A,u),R*.31,R*.31,i%3?c:t,{d:1});}});
   const q=p.clone().addScaledVector(A,-R*1.0);petals(F,q,A.clone().negate(),5,R*.95,R*.42,'#5f9a40','#b4dc78',{open:1.25,bend:.6,seg:4,kind:0,prof:PROF.point});F.stem([q,q.clone().addScaledVector(A,-.028)],.0045,.004,'#7fae52','#a6cc6a');};
  beads(FV(-.040,.012,.012),FV(-.25,-1,.25).normalize(),.046,'#dc1540','#ff6a80');beads(FV(.046,-.020,.020),FV(.35,-1,.25).normalize(),.043,'#f2a212','#ffe27a');
  for(const[x,y,z,R]of[[.000,-.066,.045,.030],[-.050,-.074,.020,.027],[.004,.046,.018,.028]]){const p=FV(x,y,z),A=FV(x*4,y*3,1).normalize();k9(F,()=>F.ball(p,A,R,R,'#33479e',{d:3,top:'#8fa6e4'}));petals(F,p.clone().addScaledVector(A,R*.93),A,5,R*.55,R*.34,'#1c2660','#7f92d0',{open:.95,bend:-.2,seg:2,lite:1,kind:0,prof:PROF.point});}},
 tberry(F,r){const lf=(x,y,z,a,b,l)=>F.leaf(FV(x,y,z),FV(a,b,.1),FV(-.1,.3,1),l,l*.34,'#1f3f34','#5c8a56',{seg:7,bend:.45,fold:.3,prof:PROF.long});lf(-.01,.03,-.03,-.85,.7,.125);lf(.01,.03,-.03,.95,.45,.12);lf(.0,-.02,-.035,-.9,-.45,.10);
  const j=FV(.0,.070,-.01),one=(x,y,z,R,c,t,eye)=>{const p=FV(x,y,z),A=p.clone().sub(j).add(FV(0,0,.05)).normalize(),h=p.clone().addScaledVector(A,-R*.95),m=j.clone().lerp(h,.5);m.z+=.012;F.stem([j,m,h],.0050,.0055,'#7a3a6a','#a8507a');petals(F,h,A,5,R*1.75,R*.95,'#3f6236','#9cbc6c',{open:1.25,bend:.35,seg:5,kind:0,prof:PROF.point});k9(F,()=>F.ball(p,A,R,R*1.02,c,{d:3,top:t}));if(eye)F.ball(p.clone().addScaledVector(A,R*.95),A,R*.28,R*.12,'#14070c',{d:2});};
  F.stem([FV(-.012,.118,-.02),j],.0060,.0055,'#5a3a4a','#7a3a6a');one(-.046,-.020,.020,.044,'#170a26','#5c3a86');one(.046,-.034,.024,.042,'#170a26','#5c3a86');one(.002,-.074,.044,.034,'#c00f22','#ff4a4a',1);}});}
