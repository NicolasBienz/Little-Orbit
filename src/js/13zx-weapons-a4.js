/* ---------- blades 4: the long ones: scythe, poleaxe (engine: 13zx-weapons-0; blade kit BL: -a1, -a2) ---------- */
{
const P=tkP,k=WPN.k,BL=WPN.BL,ss=BL.ss,V=()=>new THREE.Vector3(),G='#d9a336';

/* ================= the scythe ================= it gathers them in; who it beats gives a little health */
/* the ghosts: small, with a tail and round eyes. They come out of the blade and look for somebody, or bring health to him */
const GH=[];let GN=0;const ghost=(p,E,o={})=>{let g=GH.length<9?null:GH[GN++%9];if(!g){const m=WPN.mesh(WPN.geo('wisp',K=>{const w=P('enamel','#c9f7e6',.1,0),d=P('enamel','#123a3a',0,0);
   K.loft([[0,0,.62],[.06,.1,.82],[.11,.25,1],[.12,.5,1],[.10,.7,.86],[.07,.95,.62],[.045,1.25,.36],[.0,1.55,.08]].map(([r,z,q],i)=>[...Array(12)].map((_,j)=>{const a=j/12*6.2832,R_=i?r*(1+(i>4?.18*Math.sin(a*3):0)):.004;return[Math.cos(a)*R_+(i>4?.03*Math.sin(i*2.1):0),Math.sin(a)*R_,-z*.30+.08];})),w,{cr:80});
   for(const s of[1,-1])K.at(s*.042,.045,.055,()=>K.ball(.022,d,{seg:8,lat:6,sy:1.5,ink:0}));K.at(0,-.022,.072,()=>K.ball(.018,d,{seg:8,lat:6,sy:1.2,ink:0}));}));m.traverse(q=>{q.raycast=()=>{};q.castShadow=false;});m.visible=false;g={m,p:V(),v:V()};GH.push(g);}
  g.p.copy(p);g.E=E;g.t=0;g.o=o;g.sd=Math.random()*6;const u=_u.copy(p).normalize();g.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).addScaledVector(u,-0).normalize().multiplyScalar(3).addScaledVector(u,2.4);if(o.d)g.v.addScaledVector(o.d,3);if(g.m.parent!==scene)scene.add(g.m);g.m.visible=true;};
const _u=V(),_w=V(),_x=V(),_m=new THREE.Matrix4();
WPN.L.push(dt=>{for(const g of GH){if(!g.m.visible)continue;g.t+=dt;const X=g.E&&(g.E.E||g.E.grp||g.E);if(!fp||g.t>2.2||g.E&&(X.dead||!ENEMIES.includes(g.E))){if(!fp||g.t>.5||!g.E){g.m.visible=false;WPN.bits('puff',g.p,3,{c:'#c9f7e6',spd:.6,size:.12,up:.5});continue;}}
   const to=g.E?_w.copy(g.E.pos()):WPN.chest(_w);_x.copy(to).sub(g.p);const d=_x.length(),pull=Math.min(1,g.t*2.2);g.v.lerp(_x.normalize().multiplyScalar(g.E?9:8),Math.min(1,dt*(2+9*pull)));_u.copy(g.p).normalize();g.v.addScaledVector(_u,Math.sin(g.t*11+g.sd)*6*dt);g.p.addScaledVector(g.v,dt);
   if(d<.42){g.m.visible=false;if(g.E){WPN.hurt(g.E,{id:'scythe',dmg:g.o.dmg,dir:g.v.clone().normalize(),kb:2,stun:.4,p:g.p.clone()});WPN.bits('puff',g.p,5,{c:'#c9f7e6',spd:1.4,size:.13,up:.6});WPN.snd('lum-hiss',{g:.10,rate:1.5});}else{heal(g.o.hp);WPN.bits('streak',g.p,6,{c:'#8dffcf',spd:2.5,size:.09});WPN.snd('shimmer-short-soft',{g:.3,rate:1.35});}continue;}
   _w.copy(g.v).normalize();_x.crossVectors(_u,_w).normalize();_m.makeBasis(_x,_u.crossVectors(_w,_x),_w);g.m.position.copy(g.p);g.m.quaternion.setFromRotationMatrix(_m);const s=Math.min(1,g.t*7)*(1+.12*Math.sin(g.t*17+g.sd))*1.25;g.m.scale.set(s,s*(2-s/1.25)*1,s);g.tr=(g.tr||0)-dt;if(g.tr<0){g.tr=.05;WPN.bits('puff',g.p,1,{c:'#8fe8cc',size:.06,life:.3});}}});
WPN.add('scythe',{n:'Scythe',hands:'two',need:{iron:24,wood:12,crystal:5,starmetal:1},from:'maze',worth:1100,dmg:6,rate:1.6,reach:2.35,weight:.78,flex:.34,tip:.80,root:.40,tx:.10,grip:{r:0,l:-.215},fs:.86,trail:{c:'#7fe3c4',w:.8},smear:1.3,hv:7,cutC:'#d6fff0',powC:'#a8ffe0',star:1,words:['Reap!','Swoosh!','Harvest!','Next!'],
 onHit(E,o,r){if(r&&r.ko){WPN.word(o.p,'Mine!','crit');ghost(o.p.clone(),null,{hp:6});}},
 draw(K,near){const wd=P('wood','#3b2c33',.1,.4),ik=P('steel','#2b2f38',.3,.35),bn=P('bone','#e9dcc0',.3,.35),st=P('steel','#aab8c2',.4,.25),ed=P('steel','#eafff8',.3,0),cl=P('cloth','#2c2436',0,.4),gl=P('enamel','#3fd6a4',.1,0);
  /* a crooked handle, swelling at the knots */
  const hx=y=>.030*Math.sin((y+.36)*3.1)-.012,H=near?[[-.44,.0130],[-.40,.0185],[-.30,.0178],[-.12,.0180],[0,.0185],[.14,.0178],[.30,.0190],[.46,.0182],[.60,.0195],[.735,.0215]]:[[-.44,.017],[0,.018],[.735,.021]];
  K.tube(H.map(([y])=>[hx(y)-hx(0),y,0]),u=>{const i=Math.min(H.length-2,Math.floor(u*(H.length-1))),f=u*(H.length-1)-i;return H[i][1]*(1-f)+H[i+1][1]*f;},near?10:4,wd,{n:near?34:4});
  if(near){for(const[y,s]of[[.225,1],[.50,-1],[-.27,1]]){/* knots and a cut-off twig */const x=hx(y)-hx(0);K.along([x+s*.012,y,.004],[s,.35,.2],()=>K.lathe([[.0125,0],[.0095,.012],[.0085,.020]],8,wd,{dome:.1}));}
   /* leather where the hands go, black iron on the foot */for(const[a,b]of[[-.265,-.165],[-.050,.050]])for(let i=0;i<9;i++){const y=a+(b-a)*i/8;K.at(hx(y)-hx(0),y,0,()=>K.ring(.0190,.0056,cl,{n:12,seg:4,ink:i%8?0:1}),0,0,.10);}}
  const hb=hx(-.44)-hx(0);K.at(hb,-.455,0,()=>K.lathe([[.0030,-.055],[.0125,-.018],[.0200,-.010],[.0200,.034],[.0165,.040]],near?12:5,ik));
  /* the skull that holds the blade in its teeth: it looks along the blade */
  const x0=hx(.735)-hx(0);
  if(near){K.at(x0,.775,0,()=>{K.ball(.050,bn,{seg:18,lat:12,sy:.98});K.at(.004,-.040,0,()=>K.box(.060,.040,.072,bn,{ch:.010}));for(const z of[1,-1]){for(const x of[1,-1])K.along([x*.0205,.004,z*.0405],[x*.42,.05,z],()=>{K.ball(.0165,ik,{seg:12,lat:6,sy:.5,ink:0});K.at(0,.0066,0,()=>K.ball(.0070,gl,{seg:8,lat:5,ink:0}));});for(const x of[1,-1])K.along([x*.0042,-.0155,z*.0465],[0,0,z],()=>K.ball(.0045,ik,{seg:6,lat:4,sy:.5,ink:0}));for(let i=-2;i<=2;i++)K.at(.004+i*.0105,-.044,z*.0362,()=>K.box(.0022,.022,.0030,ik,{ink:0,ch:0}));}/* cracks */K.tube([[-.012,.0475,.012],[.004,.0455,.022],[-.002,.039,.031],[.010,.034,.0365]],.0013,4,ik,{ink:0,n:8});});
   K.at(x0,.715,0,()=>K.lathe([[.0205,-.030],[.0270,-.024],[.0270,.018],[.0230,.026]],14,ik));for(const y of[.70,.722])K.at(x0,y,0,()=>K.ring(.0270,.0030,P('gold',G,.5,.2),{n:16,seg:5,ink:0}));}
  else K.at(x0,.765,0,()=>K.ball(.050,bn,{seg:6,lat:4}));
  /* the blade: one long hook, a thick back, an edge on the inside; notches in the back */
  const sp=u=>[x0+.030+.66*Math.sin(u*1.72)*.86,.800+.105*Math.sin(u*2.6)-.46*Math.pow(u,2.35)],n=near?34:7,nr=u=>{const a=sp(Math.max(0,u-.01)),b=sp(Math.min(1,u+.01)),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l,-(b[0]-a[0])/l];},wd_=u=>(.070+.034*Math.sin(Math.min(1,u*1.5)*3.0))*Math.pow(1-u,.55)+.0012;
  const ring=(u,f0,f1,z)=>{const s=sp(u),q=nr(u),w=wd_(u),t=z*(1-.6*u);return{s,q,w,t};};
  K.loft([...Array(n+1)].map((_,i)=>{const u=i/n*.998,{s,q,w,t}=ring(u,0,1,.0125),nt=near&&u>.1&&u<.72?.0045*Math.max(0,Math.sin(u*62)):0,pt=(f,z)=>[s[0]+q[0]*(w*f-nt*(f===0)),s[1]+q[1]*(w*f-nt*(f===0)),z];return[pt(0,t),pt(.16,t*1.25),pt(.62,t*.72),pt(1,.0004),pt(.62,-t*.72),pt(.16,-t*1.25),pt(0,-t)];}),st,{cr:22});
  if(near)for(const s of[1,-1]){/* the ground edge, a groove along the back, runes that glow */
   K.tube([...Array(26)].map((_,i)=>{const u=.02+i/25*.93,r=ring(u,0,1,.0125),f=.70;return[r.s[0]+r.q[0]*r.w*f,r.s[1]+r.q[1]*r.w*f,s*(r.t*.60+.0004)];}),.0014,3,ed,{ink:0,n:44});
   K.tube([...Array(18)].map((_,i)=>{const u=.03+i/17*.70,r=ring(u,0,1,.0125),f=.27;return[r.s[0]+r.q[0]*r.w*f,r.s[1]+r.q[1]*r.w*f,s*(r.t*1.13)];}),.0020,4,P('steel','#4c5863',.2),{ink:0,n:34});
   for(let i=0;i<6;i++){const u=.12+i*.085,r=ring(u,0,1,.0125),c=(a,b)=>{const f=.44+b;return[r.s[0]+r.q[0]*r.w*f-r.q[1]*a,r.s[1]+r.q[1]*r.w*f+r.q[0]*a,s*(r.t*1.0)];};const L=[[[-.009,-.09],[0,.10],[.009,-.09]],[[-.008,.08],[.008,-.08]],[[-.007,-.09],[-.007,.09],[.008,0]]][i%3];K.tube(L.map(([a,b])=>c(a,b)),.0017,4,gl,{ink:0,n:8});}}
  /* a second, short horn at the back of the skull */K.tube([[x0-.034,.795,0],[x0-.082,.830,0],[x0-.105,.890,0]],u=>.0150*(1-.92*u),near?8:4,ik,{n:near?10:2});},
 parts:{a:{at:[-.004,.700,.020],hang:{len:.22},draw:(K,n)=>rag(K,n,.052,.21,1)},b:{at:[-.004,.700,-.020],hang:{len:.17},draw:(K,n)=>rag(K,n,.044,.16,2)}},
 carry:{st:k([54,.33,.47],-20,132,{d:90,h:0,tw:-.05,v:{x:.25,y:-.27,z:-.50,f:8,e:74,d:180,s:.54}}),walk:k([56,.33,.46],-20,130,{d:90,h:0,v:{x:.25,y:-.28,z:-.50,f:10,e:72,d:180,s:.54}}),run:k([62,.32,.45],-14,136,{d:90,h:0,ln:.12,v:{x:.26,y:-.29,z:-.48,f:20,e:62,d:180,s:.54}}),bob:1.1},
 combo:[
  /* the harvest: a low half circle that rakes them all in front of him */
  BL.S(k([92,.33,.44],158,2,{tw:-1.15,ln:.05,cr:.8,ft:'wide',hy:24}),k([4,.46,.44],4,-3,{d:180,tw:.1,ln:.36,cr:.45,ft:'dR'}),k([-78,.34,.42],-134,-4,{d:180,tw:1.15,ln:.22,cr:.6,ft:'dR',hy:-14}),[.18,.30,.42,.50,1.02],{pull:7,stun:.55,arc:16,tail:.12},{via:[.78,k([14,.46,.56],2,72,{d:90,tw:-.05,ln:.12,cr:.2,ft:'fR'}),'io'],cancel:.58,step:.35}),
  BL.S(k([-86,.32,.46],-154,6,{tw:1.15,ln:-.02,cr:.8,ft:'fR',hy:-22}),k([0,.46,.50],0,10,{d:14,tw:-.1,ln:.30,cr:.2,ft:'fL'}),k([72,.34,.66],124,38,{d:18,tw:-1.1,ln:0,cr:.2,ft:'fL',hy:12}),[.18,.29,.41,.49,1.0],{kb:5,up:2.4,stun:.3,arc:14,tail:.12},{cancel:.57,step:.4}),
  BL.S(k([22,.25,.90],12,164,{tw:-.3,ln:-.38,cr:.2,hop:.05,ft:'rdy'}),k([0,.46,.44],0,2,{d:270,tw:.1,ln:.60,cr:.9,ft:'dR'}),k([-2,.38,.36],-4,-6,{d:270,tw:.1,ln:.50,cr:1.1,ft:'dR'}),[.21,.32,.42,.54,1.08],{pull:4,dmg:1.35,stun:.7,arc:18},{cancel:.64,step:.5,at:[[.32,()=>{WPN.ground(1.5,.8);}]]})],
 heavy:{charge:.5,max:1.1,hold:k([96,.30,.40],168,-6,{d:180,tw:-1.15,ln:.22,cr:1.25,ft:'wide',hy:28}),
  whileCharge(A,dt){A.gl=(A.gl||0)-dt;if(A.gl<=0){A.gl=.06;const p=WPN.tipAt(V(),.7+Math.random()*.3);if(p)WPN.bits('puff',p,1,{c:Math.random()<.5?'#8fe8cc':'#c9f7e6',up:.9,spd:.4,size:fp.tp?.10:.06,life:.45});}},
  /* once all the way round; the ghosts come out of the blade */
  tp:[[0,'carry'],[.08,k([94,.32,.42],160,-2,{d:180,tw:-1.1,ln:.2,cr:1.1,ft:'wide'}),'out'],[.44,k([0,.47,.46],0,2,{d:180,trn:360,ln:.3,cr:.4,ft:'dR'}),'in'],[.60,k([-76,.36,.46],-132,-2,{d:180,trn:360,tw:1.15,ln:.24,cr:.7,ft:'dR'}),'out'],[.78,k([-76,.35,.46],-134,-2,{d:180,trn:360,tw:1.15,ln:.22,cr:.7,ft:'dR'}),'lin'],[1.0,k([14,.46,.56],2,72,{d:90,trn:360,ln:.12,cr:.2,ft:'fR'}),'io'],[1.25,'carry','io']],
  hit:[{t0:.09,t1:.52,dmg:1.9,kb:5,up:2.5,stun:.7,tail:.15}],at:[[.40,A=>{const c=WPN.chest(),L=[];WPN.near(c,8,E=>L.push(E));L.sort((a,b)=>a.pos().distanceToSquared(c)-b.pos().distanceToSquared(c));const n=3+Math.round(3*A.ch),d=WPN.dir(A);for(let i=0;i<n&&L.length;i++)ghost((WPN.tipAt(V(),.8)||c).clone(),L[i%L.length],{dmg:A.W.dmg*(.3+.25*A.ch)*(i<L.length?1:.35)/* the second one on the same enemy bites less */,d});WPN.snd('lum-wind',{g:.35,rate:1.4,dur:1.2});}]],cancel:.88,d:1.25},
 air:{air:1,tp:[[0,'carry'],[.12,k([70,.34,.80],110,60,{tw:-.8,ln:-.2,ft:'tuck'}),'out'],[.34,k([0,.47,.44],0,-16,{d:225,trn:360,ln:.55,ft:'kick'}),'in'],[.56,k([-60,.36,.40],-110,-20,{d:222,trn:360,tw:.9,ln:.45,ft:'tuck'}),'out'],[.80,k([14,.46,.56],2,72,{d:90,trn:360,ln:.12,cr:.2,ft:'fR'}),'io'],[.98,'carry','io']],hit:[{t0:.13,t1:.42,dmg:1.35,pull:4,stun:.5,arc:16,high:.9,tail:.13}],cancel:.52,d:.98},
 /* he slides through and drags them along behind the hook */
 dash:BL.S(k([-84,.32,.40],-150,-8,{tw:1.1,ln:.35,cr:1.0,ft:'fR'}),k([4,.47,.42],6,-4,{d:0,tw:0,ln:.42,cr:.8,ft:'dL'}),k([80,.36,.44],136,2,{d:0,tw:-1.1,ln:.25,cr:.8,ft:'dL'}),[.12,.22,.34,.44,.94],{pull:6,dmg:1.3,stun:.6,arc:16,tail:.12},{cancel:.52,move:[.04,.30,2.4]})});
/* a torn strip of cloth, hanging down -y */
function rag(K,near,w,l,sd){const m=P('cloth','#2c2436',0,.4),n=near?9:2;K.loft([...Array(n+1)].map((_,i)=>{const u=i/n,x=.010*Math.sin(u*5+sd),h=w*.5*(1-.35*u)*(near&&i===n?.25:1)*(1+(near?.14*Math.sin(i*2.7+sd):0)),z=.006*Math.sin(u*7+sd);return[[x-h,-l*u,z+.0022],[x+h,-l*u,z+.0022],[x+h,-l*u,z-.0022],[x-h,-l*u,z-.0022]];}),m,{cr:40});if(near){K.at(0,.004,0,()=>K.ball(.013,m,{seg:8,lat:6}));K.tube([[-w*.2,-l*.30,.0050],[-w*.05,-l*.52,.0060],[-w*.16,-l*.72,.0050]],.0014,3,P('cloth','#4a3e58'),{ink:0,n:6});}}

/* ================= the poleaxe ================= the longest reach: chop, hook, thrust */
WPN.add('poleaxe',{n:'Poleaxe',hands:'two',need:{iron:26,wood:14,gold:4,starmetal:1},from:'sparta',worth:950,dmg:4.4,rate:2.2,reach:2.95,weight:.66,flex:.24,tip:1.19,root:.70,tx:.05,grip:{r:0,l:-.255},fs:.84,trail:{c:'#ffd9a0',w:.7},smear:1.1,hv:6,star:1,cutC:'#fff2d8',words:['Chonk!','Gotcha!','Hup!','Crack!'],
 draw(K,near){const wd=P('wood','#8a5a34',.2,.3),st=P('steel','#b9c4cd',.4,.25),dk=P('steel','#454d58',.25,.35),g=P('gold',G,.5,.2),le=P('leather','#7c2430',.2,.3),bl=P('enamel','#2f58a8',.3,.1);
  K.haft([[-.46,.0175,.0160],[-.20,.0180,.0165],[.40,.0175,.0160],[.86,.0170,.0155]],wd,{seg:near?10:4,n:near?20:2,cap:1});
  /* iron strips down the shaft, nailed */
  if(near)for(const s of[1,-1]){K.at(0,.660,s*.0170,()=>K.box(.0125,.36,.0042,dk,{ch:.001}));for(let i=0;i<5;i++)K.along([0,.520+i*.066,s*.0190],[0,0,s],()=>K.ball(.0046,st,{seg:8,lat:4,half:1,ink:0}));}
  if(near){for(const[a,b]of[[-.305,-.205],[-.050,.050]])for(let i=0;i<9;i++)K.at(0,a+(b-a)*i/8,0,()=>K.ring(.0185,.0060,le,{n:12,seg:4,ink:i%8?0:1}));/* a round guard for the hand */K.at(0,.115,0,()=>{K.lathe([[.018,-.010],[.044,-.004],[.047,0],[.044,.004],[.018,.010]],22,dk);K.ring(.0465,.0036,g,{n:26,seg:5,ink:0});});}
  K.at(0,-.480,0,()=>K.lathe([[.0020,-.080],[.0100,-.030],[.0215,-.018],[.0215,.024],[.0180,.030]],near?12:4,dk));
  /* the head: a socket, the axe in front, a beak behind, a spike on top */
  K.at(0,.905,0,()=>K.box(.050,.125,.046,dk,{ch:.008}));if(near)for(const s of[1,-1]){K.along([0,.905,s*.023],[0,0,s],()=>{K.lathe([[.0165,0],[.0165,.004],[.0110,.0075]],16,g,{ink:0});K.at(0,.0070,0,()=>K.ball(.0095,bl,{seg:12,lat:5,half:1,sy:.7,ink:0}));});for(const y of[.852,.958])K.at(0,y,0,()=>K.box(.056,.012,.052,g,{ch:.002,ink:s>0?1:0}));}
  /* half moon: outline of points; the edge a bright strip */
  const ax=near?18:4,out=[[.018,.950],[.060,.944],[.098,.984]],arc=[...Array(ax+1)].map((_,i)=>{const a=1.02-2.04*i/ax;return[.036+.128*Math.cos(a)*1.0+.012,.905+.128*Math.sin(a)*1.02];}),pt=[...out.slice(0,2),...arc,[.060,.866],[.018,.860]];
  K.cut(pt,.0155,st,{bev:.0045,holes:near?[[...Array(12)].map((_,i)=>{const a=i/12*6.2832;return[.079+.0105*Math.cos(a),.905+.0165*Math.sin(a)];})]:[]});
  if(near)for(const s of[1,-1]){K.tube(arc.slice(1,-1).map(([x,y])=>[.048+(x-.048)*.885,.905+(y-.905)*.90,s*.0080]),.0018,4,P('steel','#f3f7fa',.4,0),{ink:0,n:24});/* a scroll cut into it */for(const q of[1,-1])K.tube([[.040,.905+q*.030,s*.0082],[.066,.905+q*.034,s*.0082],[.088,.905+q*.046,s*.0082],[.096,.905+q*.030,s*.0082],[.088,.905+q*.026,s*.0082]],.0015,4,g,{ink:0,n:16});}
  /* the beak: it hooks behind their knees */
  K.tube([[-.020,.915,0],[-.066,.922,0],[-.112,.902,0],[-.132,.850,0]],near?u=>[.0170*(1-.88*u),.0215*(1-.86*u)]:u=>.018*(1-.88*u),near?7:4,st,{n:near?16:3,ref:[0,0,1],sq:near?2.6:2});
  K.at(0,.985,0,()=>K.lathe([[.0235,-.022],[.0275,-.012],[.0190,.004],[.0225,.014],[.0150,.024]],near?14:5,g));
  K.loft([[1.004,.0135,.0135],[1.050,.0215,.0110],[1.100,.0165,.0095],[1.200,.0012,.0010]].map(([y,x,z])=>[[x,y,0],[0,y,z],[-x,y,0],[0,y,-z]]),st,{cr:18});},
 parts:{tas:{at:[0,.835,0],hang:{len:.14},draw:(K,near)=>{if(near)K.ring(.0205,.0050,P('rope','#d8b25a',.1,.3),{n:14,seg:5});for(const[x,z]of near?[[.020,.010],[-.019,.012],[.002,-.022]]:[[.02,0]])K.at(x,-.004,z,()=>BL.tassel(K,P('cloth','#b3262e',0,.3),P('gold',G,.5),.100,near));}}},
 carry:{st:k([40,.30,.44],8,80,{d:0,h:0,tw:-.06,v:{x:.21,y:-.27,z:-.52,f:14,e:66,d:190,s:.40}}),walk:k([44,.30,.44],12,76,{d:0,h:0,v:{x:.21,y:-.28,z:-.52,f:16,e:64,d:190,s:.40}}),run:k([78,.28,.44],16,12,{d:270,h:0,ln:.14,v:{x:.22,y:-.28,z:-.50,f:20,e:52,d:190,s:.40}})},
 combo:[
  BL.S(k([54,.28,.86],76,140,{tw:-.8,ln:-.26,cr:.2,hop:.03,ft:'rdy',hy:10}),k([0,.46,.48],-2,2,{d:240,tw:.3,ln:.46,cr:.6,ft:'dR'}),k([-38,.38,.34],-64,-22,{d:236,tw:.85,ln:.40,cr:.8,ft:'dR'}),[.13,.21,.29,.36,.80],{kb:3,arc:13,tail:.1},{cancel:.41,step:.4}),
  /* behind their legs and back: they fall towards him */
  {tp:[[0,'carry'],[.09,k([-30,.44,.40],-46,-8,{d:180,tw:.7,ln:.30,cr:.6,ft:'dR'}),'out'],[.18,k([4,.50,.36],0,-12,{d:180,tw:.1,ln:.42,cr:.8,ft:'dR'}),'io'],[.29,k([48,.22,.42],38,-4,{d:180,tw:-.95,ln:-.20,cr:.7,ft:'bL',hy:14}),'in'],[.38,k([50,.21,.42],42,-2,{d:180,tw:-.95,ln:-.20,cr:.7,ft:'bL',hy:14}),'out'],[.80,'carry','io']],hit:[{t0:.10,t1:.28,dmg:.9,pull:8,stun:.95,arc:14}],cancel:.40,step:.2,at:[[.26,A=>{if(A.hs.size)WPN.snd('whoosh-medium-hard',{g:.3,rate:.8});}]]},
  BL.S(k([52,.18,.46],4,2,{d:270,tw:-.95,ln:-.10,cr:.5,ft:'rdy',L:null}),k([4,.56,.50],-1,1,{d:270,tw:.55,ln:.44,cr:.6,ft:'dR',sy:1.10}),k([4,.55,.50],-1,1,{d:270,tw:.55,ln:.42,cr:.6,ft:'dR'}),[.11,.17,.24,.34,.76],{kb:6,dmg:1.25,stun:.35,arc:9,L:0},{cancel:.42,step:.7,trail:0,at:[[.13,A=>BL.poke(A,0)]]})],
 heavy:{charge:.5,max:1.1,hold:k([34,.24,.90],30,164,{d:270,tw:-.55,ln:-.30,cr:.9,ft:'wide'}),
  /* once round over his head like a mill, hop, and down */
  tp:[[0,'carry'],[.10,k([60,.30,.92],120,16,{d:180,tw:-.5,cr:.1,ft:'n'}),'out'],[.34,k([-10,.30,.94],-20,10,{d:180,trn:360,tw:.2,cr:0,hop:.05,ft:'n'}),'in'],[.44,k([16,.25,.93],10,150,{d:270,trn:360,ln:-.35,hop:.10,ft:'tuck'}),'io'],[.54,k([0,.48,.42],0,-8,{d:270,trn:360,ln:.66,cr:1.1,ft:'dR'}),'in'],[.84,k([0,.47,.40],0,-11,{d:270,trn:360,ln:.62,cr:1.1,ft:'dR'}),'out'],[1.35,'carry','io']],
  hit:[{t0:.11,t1:.36,dmg:1.1,pull:3,stun:.6,each:1,high:.9,tail:.13},{t0:.455,t1:.555,dmg:2.3,kb:7,up:3,stun:1,arc:16,each:1,brk:2}],step:.9,plant:1,at:[[.54,A=>{BL.crack(WPN.ground(2.0,1.4),1.1+.6*A.ch);WPN.shake(1.4,0);WPN.snd('cinematic-slam-massive',{g:.22,rate:1.4});}]],cancel:.96,d:1.35},
 /* straight down on the spike */
 air:{air:1,tp:[[0,'carry'],[.12,k([20,.24,.84],0,40,{d:270,ln:-.2,ft:'tuck'}),'out'],[.20,k([6,.42,.44],0,-52,{d:270,ln:.45,ft:'kick',sy:1.08}),'in'],[.62,k([6,.42,.44],0,-54,{d:270,ln:.45,ft:'tuck'}),'out'],[1.0,'carry','io']],trail:0,hit:[{t0:.13,t1:.40,dmg:1.4,kb:3,stun:.7,arc:20,high:.8}],at:[[.14,()=>{fp.vy=Math.min(fp.vy||0,-5);}]],land:()=>{WPN.ground(1.0,1);WPN.shake(.7);},cancel:.48,d:1.0},
 /* the charge: level, both fists behind it, right through the line */
 dash:{tp:[[0,'carry'],[.08,k([46,.22,.46],2,0,{d:270,tw:-.7,ln:.30,cr:.5,ft:'dL'}),'out'],[.16,k([6,.54,.48],0,0,{d:270,tw:.45,ln:.52,cr:.6,ft:'dR',sy:1.10}),'in'],[.42,k([6,.54,.48],0,0,{d:270,tw:.45,ln:.52,cr:.6,ft:'dL'}),'lin'],[.90,'carry','io']],trail:0,move:[.06,.38,3.4],hit:[{t0:.09,t1:.38,dmg:1.45,kb:6,stun:.5,arc:12}],at:[[.12,A=>BL.poke(A,0)],[.24,A=>BL.poke(A,0)]],cancel:.52,d:.90}});
}
