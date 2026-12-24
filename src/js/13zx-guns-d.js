/* ---------- the big guns: six light machine guns (13zx-guns-d), seven bazookas (-d2), how they move (-d3), rockets and what they do (-d4) ----------
   Drawn with the tools' kit (13zx-tools.js: K, one material, one ink shell). Axes: the middle of the right fist at the origin, +z the way it shoots, +y up, metres; his right hand is on -x, belts come in from the left (+x).
   GBG.def[id] = {n, parts:{name:{at:[pivot], d(K,G), ink:0 none}}, pts:{muzzle, eject, grip, fore, sight, stock, mag…: [x,y,z, dx,dy,dz]}, belt:{…}}. A part is drawn round its own pivot. G is the gun kit (GBG.kit(K)):
     G.z(x,y,z,f) draws f with its +y turned to +z · G.lat(x,y,z,[[r,z]…],seg,paint) turned round the bore · G.bore(…, hole r, depth) the same with a real hole in front · G.side([[z,y]…],width,paint,o,x) a plate seen from the side ·
     G.stock([[z,y,half wide,half high]…]) · G.grip(o) · G.guard · G.legs one leg of a bipod · G.shell(r,len) a whole round standing on its base · G.fin rings · G.scr a screw on a side (sd -1 right, 1 left)
   Belts are one instanced mesh of a round in its link: GBG.belt. Pictures: tools/guns/big.js. */
var GBG=window.GBG||(window.GBG={def:{},ord:[]});
{
/* the tools' kit comes later in the build than this file: a paint looks its pattern up when it's used */
const P=GBG.P=(m,c,w=0,t=0,e=0)=>({get m(){return TM[m];},c,w,t,e}),PI=Math.PI,S=Math.sin,C=Math.cos;
const M=GBG.M={blue:P('steel','#4a525e',.35,.1),dark:P('steel','#30353c',.25,.3),park:P('steel','#666b6c',.10,.5),bright:P('steel','#b9c0c8',1,.2),worn:P('steel','#868e96',.7,.6),black:P('paint','#16130f'),hole:P('paint','#060505'),brass:P('gold','#d79a34',.6,.1),brassD:P('gold','#a06c22',.4,.3),copper:P('gold','#c06a3a',.5,.2),lead:P('steel','#7a7f86',.4,.1),
  wood:P('wood','#a5632f',.45,.2),dwood:P('wood','#6f3f22',.5,.6),ywood:P('wood','#cf9c57',.4,.3),rub:P('rubber','#24221f'),lea:P('leather','#7a4526',.4,.2),leaD:P('leather','#4a2a18',.3,.5),cloth:P('cloth','#c9b98c',0,.2),olive:P('enamel','#66733c',.32,.2),oliveD:P('enamel','#4a552c',.3,.6),red:P('enamel','#c23a2c',.22,.3),cream:P('enamel','#efe2bd',.2,.4),yel:P('enamel','#e8b32c',.32,.5),grey:P('enamel','#7d858a',.3,.4),teal:P('enamel','#2f7c7a',.28,.3)};
const dot7=(K,G)=>G.dot(.0040,.0006,M.copper,6);
const kit=GBG.kit=K=>{const G={M};
 G.z=(x,y,z,f,spin=0)=>K.along([x,y,z],[0,0,1],f,spin);
 G.lat=(x,y,z,pf,seg,m,o={})=>G.z(x,y,z,()=>K.lathe(pf,seg,m,{dome:0,...o}));
 /* outside from the back to the mouth, round the lip, into the hole */
 G.bore=(x,y,z,pf,seg,m,hr,dep=.05,o={})=>{const e=pf[pf.length-1],l=Math.min(.004,(e[0]-hr)*.4);G.lat(x,y,z,[...pf.slice(0,-1),[e[0],e[1]-l],[e[0]-l,e[1]],[hr+l*.5,e[1]],[hr,e[1]-l*.6]],seg,m,{cap:0,...o});G.lat(x,y,z,[[hr,e[1]-l*.6],[hr*.98,e[1]-dep]],Math.min(seg,16),o.in||M.hole,{cap:0,ink:0,inw:1});G.lat(x,y,z,[[hr,e[1]-dep-.001],[hr,e[1]-dep]],12,M.hole,{ink:0});if(pf[0][0]>.002&&!o.open)G.lat(x,y,z,[[pf[0][0]*.98,pf[0][1]],[pf[0][0]*.98,pf[0][1]+.001]],seg,m,{ink:0});};
 G.side=(pts,w,m,o={},x=0)=>K.at(x,0,0,()=>K.cut(pts,w,m,{bev:Math.min(.004,w*.2),...o}),0,-PI/2,0);
 /* small blocks without an ink line are plain ones: twelve triangles */
 const bx=(w,h,d,m)=>{const a=w/2,b=h/2,c=d/2;K.raw([[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[3,0,4,7]],m,{ink:0,cr:20});};G.bx=bx;
 const dot=(r,h,m,n=8)=>{const P_=[],F=[];for(let i=0;i<n;i++){const a=-i/n*PI*2;P_.push([C(a)*r,0,S(a)*r]);}for(let i=0;i<n;i++){const a=-i/n*PI*2;P_.push([C(a)*r*.82,h,S(a)*r*.82]);}for(let i=0;i<n;i++){const j=(i+1)%n;F.push([i,j,n+j,n+i]);}F.push([...Array(n).keys()].map(i=>n+i));K.raw(P_,F,m,{ink:0,cr:25});};G.dot=dot;
 const scw=(r,m)=>{dot(r,r*.5,m);K.at(0,r*.5,0,()=>bx(r*1.35,r*.10,r*.24,M.black),0,.6);};
 G.scw=scw;
 G.box=(x,y,z,w,h,d,m,o={})=>K.at(x,y,z,()=>o.ink===0?bx(w,h,d,m):K.box(w,h,d,m,o),o.rx||0,o.ry||0,o.rz||0);
 /* a line of screws, rivets, holes on a side */
 G.scr=(sd,x,y,z,r=.0042,m=M.worn)=>K.along([sd*x,y,z],[sd,0,0],()=>scw(r,m),.4+z*40);
 G.riv=(sd,x,y,z,r=.0034,m=M.worn)=>K.along([sd*x,y,z],[sd,0,0],()=>dot(r,r*.6,m,6));
 G.hol=(sd,x,y,z,r,l=0,m=M.hole)=>K.along([sd*x,y,z],[sd,0,0],()=>dot(r,.0006,m,10));
 G.stock=(k,m,o={})=>{const n=o.n||20,sg=o.seg||18,sq=o.sq||2.7,R=[],z0=k[0][0],z1=k[k.length-1][0],smo=TGL.kit.smo,ln=j=>k.map(q=>[q[0],q[j]]);const L=[1,2,3].map(ln);for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,y=smo(L[0],z),w=smo(L[1],z),h=smo(L[2],z),r=[];for(let q=0;q<sg;q++){const a=q/sg*PI*2,c=C(a),s=S(a),l=Math.pow(Math.pow(Math.abs(c),sq)+Math.pow(Math.abs(s),sq),-1/sq);r.push([c*w*l,y+s*h*l,z]);}R.push(r);}K.loft(R,m,{cr:30,dome:.1,...o});};
 /* pistol grip: leans back towards its foot; panels with diamonds, a screw and a disc */
 G.grip=(o={})=>{const t=o.t||.045,b=o.b||-.088,w=o.w||.0175,d=o.d||.0255,le=o.le??.30,m=o.m||M.wood,n=12,sg=16,R=[];for(let i=0;i<=n;i++){const u=i/n,y=b+(t-b)*u,q=1+.10*S(u*PI*2+.6)+(u<.1?.10*(1-u/.1):0),r=[];for(let k=0;k<sg;k++){const a=k/sg*PI*2,c=C(a),s=S(a),l=Math.pow(Math.pow(Math.abs(c),2.5)+Math.pow(Math.abs(s),2.5),-1/2.5);r.push([c*w*l*(1+.05*S(u*PI)),y,(y-0)*le+s*d*l*q]);}R.push(r);}K.loft(R,m,{uv:p=>[p[1],p[0]+p[2]],dome:.10});
   if(o.dia!==0)for(const sd of[-1,1])for(let i=0;i<5;i++)for(let j=0;j<3;j++){const y=-.058+i*.017,z=y*le+(j-1)*.0135+(i%2?.0034:-.0034);const dz=Math.min(.95,Math.abs(z-y*le)/d),u=(y-b)/(t-b),x=w*(1+.05*S(u*PI))*Math.pow(1-Math.pow(dz,2.5),1/2.5);/* on the curve of the grip, half a millimetre proud */K.along([sd*(x-.0006),y,z],[sd,0,(z>y*le?1:-1)*dz*dz*.75],()=>bx(.0078,.0022,.0078,o.dm||m),PI/4);}
   for(const sd of[-1,1])G.scr(sd,w*1.02,.030,.030*le,.0050,o.sm||M.brass);if(o.cap)K.at(0,b,b*le,()=>K.box(w*2.2,.008,d*2.2,o.cap,{ch:.003}));};
 G.guard=(z0=.018,z1=.088,y=.044,d=.040,m=M.blue)=>K.tube([[0,y,z0],[0,y-d*.75,z0+.012],[0,y-d,(z0+z1)/2],[0,y-d*.75,z1-.008],[0,y,z1]],[.0062,.0030],8,m,{n:18});
 G.trig=(m=M.bright)=>K.tube([[0,0,0],[0,-.012,.004],[0,-.024,.001],[0,-.031,-.005]],[.0050,.0034],8,m,{n:8});
 /* one leg: sd side; spread open by the part that holds it */
 G.leg=(sd,l,m=M.dark,o={})=>{const a=[sd*.012,-.006,0],b=[sd*(.012+l*.36),-l*.93,0];K.tube([a,[(a[0]+b[0])/2,(a[1]+b[1])/2,0]],.0082,10,m,{cap:1});K.tube([[(a[0]*1.2+b[0]*.8)/2,(a[1]*1.2+b[1]*.8)/2,0],b],.0058,10,M.bright,{cap:1});K.at((a[0]+b[0])/2,(a[1]+b[1])/2,0,()=>K.ball(.0105,m,{seg:10,lat:6}));K.at(b[0]+sd*.004,b[1],.004,()=>K.box(.028,.009,.036,o.foot||M.rub,{ch:.003}),.1,0,sd*.12);};
 G.shell=(r,l,o={})=>{const s=o.seg||10,c=l*.62;K.lathe(o.lo?[[r,0],[r,l*.04],[r*.86,l*.055],[r,l*.09],[r*.95,c*.80],[r*.60,c]]:[[r*.98,0],[r*1.02,.0012],[r*1.02,l*.035],[r*.84,l*.045],[r*.84,l*.07],[r,l*.085],[r*.95,c*.80],[r*.62,c*.92],[r*.60,c]],s,o.m||M.brass,{ink:o.ink??0,dome:0});if(!o.lo)K.at(0,-.0002,0,()=>K.lathe([[r*.36,-.0006],[r*.34,.0002]],8,M.copper,{ink:0,dome:0}));K.lathe(o.lo?[[r*.57,c],[r*.50,c+l*.17],[.0004,l]]:[[r*.57,c],[r*.56,c+l*.12],[r*.42,c+l*.25],[r*.16,l*.985],[.0004,l]],s,o.b||M.copper,{ink:o.ink??0,cap:0});};
 /* a belt's round in its link: lies along +z, tip forward, hanging in x */
 G.link=(r,l,cl)=>{K.at(0,0,-l*.45,()=>G.shell(r,l,{seg:8,lo:1}),PI/2,0,0);if(cl)G.box(0,0,-l*.18,r*2.5,r*1.15,l*.34,M.cloth,{ink:0,ch:.001});else for(const z of[-.22,.02])K.at(0,0,l*z,()=>K.ring(r*1.10,r*.22,M.dark,{n:10,seg:5,ink:0}),PI/2,0,0);};
 G.fins=(x,y,z0,z1,n,r,ri,m,t=.45,sg=18)=>{const p=[],d=(z1-z0)/n;p.push([ri,z0]);for(let i=0;i<n;i++){const z=z0+i*d;p.push([ri,z+d*.02],[r,z+d*.10],[r,z+d*t],[ri,z+d*(t+.08)]);}p.push([ri,z1]);G.lat(x,y,0,p,sg,m,{cr:30});};
 G.mesh=(sd,x,y,z,w,h,n,m)=>{for(let i=0;i<n;i++)G.box(sd*x,y,z+(i-(n-1)/2)*w,.003,h,w*.35,m,{ink:0});};
 return G;};
GBG.add=(id,d)=>{d.id=id;if(!GBG.def[id])GBG.ord.push(id);GBG.def[id]=d;d.make=GBG.make(d);GK.extra[id]=d;GK.geo.delete(id);GK.geo.delete(id+'~');};
/* small round things need few sides, very small ones no ink line; the far version leaves out everything small */
const lean=K=>{if(K.lean)return;K.lean=1;const l0=K.lathe,t0=K.tube,b0=K.ball,r0=K.ring,c0=K.cut,x0=K.box,o0=K.loft,far=!K.near;
 K.lathe=(pf,sg,m,o={})=>{const R=Math.max(...pf.map(q=>q[0]))*(o.sx||1);if(far){const L=Math.abs(pf[pf.length-1][1]-pf[0][1]);if(R<.017&&L<.12||o.inw||L<.003&&R<.05)return K;if(pf.length>4&&!o.vc){const k=[pf[0],pf[Math.floor(pf.length*.33)],pf[Math.floor(pf.length*.67)],pf[pf.length-1]];pf=k;}return l0(pf,R<.025?5:8,m,{...o,cr:60});}return l0(pf,Math.min(sg,R<.007?8:R<.012?10:R<.02?14:R<.03?18:40),m,R<.0055&&o.ink===undefined?{...o,ink:0}:o);};
 K.tube=(q,r,g,m,o={})=>{const w=typeof r==='number'?r:Array.isArray(r)?Math.max(...r):.01;if(far){if(w<.0075||o.loop)return K;return t0(q,r,4,m,{...o,n:o.raw?Math.min(o.n||4,q.length-1):Math.min(4,q.length)});}return t0(q,r,Math.min(g,w<.0045?6:w<.007?8:12),m,o.keep?o:{...o,n:Math.max(2,Math.round((o.n||(q.length>2?q.length*3:2))*(q.length>2?.7:1)))});};
 if(far){K.ball=(r,m,o={})=>r<.012?K:b0(r,m,{...o,seg:6,lat:4});K.ring=()=>K;K.cut=(p,d,m,o={})=>{let a=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];a+=u[0]*v[1]-u[1]*v[0];}return Math.abs(a)<.0036||o.ink===0?K:c0(p,d,m,{...o,holes:[],bev:0});};K.box=(w,h,d,m,o={})=>w*h*d<2.4e-5||o.ink===0?K:x0(w,h,d,m,{...o,ch:0});K.loft=(R,m,o={})=>{if(o.ink===0)return K;const n=R[0].length,k=n>12?Math.ceil(n/8):1,q=R.length>5?[0,Math.floor(R.length*.35),Math.floor(R.length*.7),R.length-1].map(i=>R[i]):R;return o0(k>1&&!o.vc?q.map(r=>r.filter((_,i)=>i%k===0)):q,m,{...o,dome:0});};K.sheet=()=>K;K.raw=()=>K;}};
/* into the guns' kit (13zx-guns-0kit): every part of mine becomes one of its parts, drawn at its place */
GBG.lean=lean;GBG.make=D=>K=>{lean(K);const G=kit(K);for(const k in D.parts){const p=D.parts[k],f=()=>K.at(...p.at,()=>p.up?K.along([0,0,0],p.up,()=>p.d(K,G)):p.d(K,G));if(k==='body')f();else if(K.near||!p.near)K.part(k,{at:p.at,...p.o},f);}
 for(const k in D.pts){const q=D.pts[k];K.at(k,q[0],q[1],q[2],q.length>3?q.slice(3):undefined);}for(const k in D.hands||{}){const h=D.hands[k];if(h.on)K.part(h.on,null,()=>K.hand(k,...h.a));else K.hand(k,...h.a);}};
/* the belt: rounds in their links along a curve (metres, in the gun's frame), the first where they go in, each lying along the bore. One instanced mesh. set(n left, how far the next one has come 0..1, sway) */
GBG.belt=(D,max)=>{const B=D.belt,n=max||B.n;if(!B.geo){const K=tkKit(5);K.near=true;lean(K);kit(K).link(B.r,B.l,B.cloth);B.geo=K.done().g;}const m=new THREE.InstancedMesh(B.geo,tkMat(0),n),cv=new THREE.CatmullRomCurve3(B.path.map(p=>new V3(...p)).reverse()),len=cv.getLength(),_m=new THREE.Matrix4(),_p=new V3(),_t=new V3(),_q=new THREE.Quaternion(),_z=new V3(0,0,1),_o=new V3(1,1,1);m.frustumCulled=false;m.name='Belt';
 m.userData.set=(left,f=0,sway=0,on=1)=>{let k=0;for(let i=0;i<n&&i<left;i++){const s=(i+1-f)*B.gap-B.gap*.5;if(s<(1-on)*len)continue;if(s>len||on<=0)break;const u=s/len;cv.getPointAt(u,_p);cv.getTangentAt(u,_t);if(sway){const w=S(u*PI)*sway;_p.x+=w;_p.y+=Math.abs(w)*.3;}_q.setFromAxisAngle(_z,Math.atan2(_t.y,_t.x)+PI);m.setMatrixAt(k++,_m.compose(_p,_q,_o));}m.count=k;m.instanceMatrix.needsUpdate=true;};
 m.userData.len=len;m.userData.set(99);return m;};
GBG.beltPic=D=>GBG.belt(D);

/* bipod: two legs round one hinge, folded forward by the engine (part 'bipod', x turns) */
const BIPOD=(at,l,m,foot)=>({at,d:(K,G)=>{K.at(0,0,0,()=>K.lathe([[.013,-.016],[.014,-.014],[.014,.014],[.013,.016]],14,m||M.dark),0,0,PI/2);for(const s of[-1,1]){G.leg(s,l,m,{foot});G.scr(s,.0165,0,0,.006,M.bright);}}});

/* ================= 1. the dinner plate: a round pan on top that turns a notch with every shot ================= */
GBG.add('lmgpan',{n:'Dinner Plate',
 parts:{body:{at:[0,0,0],d(K,G){
   G.side([[-.075,.050],[-.075,.108],[-.045,.122],[.205,.122],[.225,.110],[.225,.056],[.10,.046],[-.03,.044]],.046,M.blue);/* receiver */
   for(const s of[-1,1]){G.side([[-.055,.062],[-.055,.104],[.19,.108],[.20,.066]],.004,M.dark,{ink:0,bev:.001},s*.0235);for(const[y,z]of[[.070,-.045],[.098,-.045],[.100,.18],[.072,.185],[.084,.06]])G.scr(s,.0256,y,z,.0046);}
   G.box(-.0245,.090,.115,.004,.017,.062,M.hole,{ink:0});G.side([[.075,.076],[.075,.080],[.155,.080],[.155,.076]],.006,M.bright,{ink:0},-.026);/* port */
   G.lat(0,.088,0,[[.018,.215],[.034,.218],[.043,.226],[.045,.236],[.045,.255]],26,M.dark);
   /* the wide jacket: ribs along it, open in front so the cooling fins show */
   {const n=30,R=[],pf=[[.041,.250],[.044,.254],[.044,.600],[.042,.612],[.0395,.625],[.047,.672]];for(const[r,z]of pf){const q=[];for(let k=0;k<n*2;k++){const a=k/(n*2)*PI*2,rr=r*(z>.255&&z<.605?(k%2?.955:1.02):1);q.push([C(a)*rr,.088+S(a)*rr,z]);}R.push(q);}K.loft(R,M.blue,{cap:0,cr:24});
    G.lat(0,.088,0,[[.047,.672],[.044,.674],[.036,.630],[.036,.53]],26,M.dark,{cap:0,ink:0,inw:1});for(let i=0;i<14;i++){const a=i/14*PI*2;K.at(C(a)*.026,.088+S(a)*.026,.596,()=>G.bx(.019,.0024,.12,M.worn),0,0,a);}}
   G.bore(0,.088,0,[[.0175,.50],[.0175,.70],[.0225,.704],[.0225,.722]],18,M.bright,.0105,.09);
   for(const z of[.300,.470]){G.lat(0,.088,0,[[.045,z-.011],[.0478,z-.009],[.0478,z+.009],[.045,z+.011]],28,M.dark);G.box(0,.0385,z,.018,.014,.020,M.dark);for(const s of[-1,1])G.scr(s,.0095,.0375,z,.0042);}
   /* sights */G.box(0,.140,.585,.010,.014,.020,M.dark);G.side([[.575,.140],[.579,.166],[.589,.166],[.597,.140]],.0045,M.dark);for(const s of[-1,1])K.tube([[s*.012,.134,.586],[s*.018,.152,.586],[s*.013,.172,.586]],.0028,6,M.dark,{n:8});
   G.box(0,.128,-.050,.022,.012,.030,M.dark);G.side([[-.056,.130],[-.054,.164],[-.046,.166],[-.044,.130]],.016,M.blue,{ink:1});G.hol(1,0,0,0,.0001);G.z(0,.156,-.0600,()=>K.ring(.0060,.0024,M.bright,{n:14,seg:6}));
   /* stock */G.stock([[-.385,.040,.0205,.062],[-.33,.048,.0225,.056],[-.22,.066,.0205,.041],[-.13,.078,.0195,.031],[-.068,.084,.0225,.030]],M.wood);G.stock([[-.397,.040,.021,.063],[-.384,.040,.0215,.064]],M.blue,{n:3,dome:.05});for(const y of[.082,.000])K.along([0,y,-.397],[0,0,-1],()=>G.scw(.0052,M.bright));
   K.along([-.0225,.050,-.30],[-1,0,0],()=>K.lathe([[.0165,-.002],[.0165,.0012],[.014,.0022]],20,M.brass,{ink:0}));K.along([0,.004,-.30],[0,-1,0],()=>K.at(0,.002,0,()=>K.ring(.011,.0026,M.dark,{n:16,seg:6}),0,0,PI/2));
   G.grip({m:M.wood});G.guard();}},
  trigger:{at:[0,.045,.054],d:(K,G)=>G.trig()},
  mag:{at:[0,.128,.118],d(K,G){/* its own axis is up */
   K.lathe([[.014,-.004],[.112,-.002],[.116,.002],[.116,.006],[.108,.008]],44,M.dark);
   for(let i=0;i<26;i++){const a=i/26*PI*2;K.along([C(a)*.1125,.0200,S(a)*.1125],[-C(a),0,-S(a)],()=>{G.shell(.0102,.058,{seg:7,lo:1});K.at(0,-.0004,0,()=>dot7(K,G),PI,0,0);});}/* tips to the middle, bases out */
   K.lathe([[.050,.010],[.080,.012],[.081,.030],[.050,.032]],30,M.hole,{ink:0});
   {const n=26,R=[];for(const[r,y,w]of[[.108,.0320,0],[.1165,.0335,0],[.1165,.0375,.2],[.102,.0415,1],[.050,.0470,1],[.034,.0485,0],[.030,.0560,0],[.004,.0580,0]]){const q=[];for(let k=0;k<n*2;k++){const a=-k/(n*2)*PI*2,h=(k%4<2?.0034:0)*w;q.push([C(a)*r,y+h,S(a)*r]);}R.push(q);}K.loft(R,M.blue,{cr:26,dome:0,cap:0});}
   K.at(0,.055,0,()=>K.lathe([[.0125,0],[.0125,.006],[.009,.010]],14,M.bright,{dome:.2}));/* a leather strap to lift it by */K.tube([[-.058,.050,0],[-.045,.068,0],[0,.082,0],[.045,.068,0],[.058,.050,0]],[.0095,.0026],8,M.lea,{n:18,ref:[0,0,1]});for(const s of[-1,1])K.at(s*.058,.0495,0,()=>G.scw(.0060,M.brass));
   K.at(.088,.0455,.0,()=>K.lathe([[.005,0],[.005,.0014]],10,M.red,{ink:0}));}},
  bolt:{at:[.026,.098,.115],d(K,G){G.box(0,0,0,.010,.010,.020,M.bright);K.tube([[.004,0,0],[.030,.002,-.002]],.0055,10,M.bright);K.at(.036,.003,-.003,()=>K.ball(.0105,M.dark,{seg:12,lat:8}));}},
  bipod:BIPOD([0,.030,.470],.20)},
 pts:{muzzle:[0,.088,.722,0,0,1],eject:[-.030,.090,.115,-1,.4,0],grip:[0,0,0],fore:[0,.040,.30],sight:[0,.156,-.06],stock:[0,.045,-.40],mag:[0,.18,.118],bolt:[.062,.101,.112]}});

/* ================= 2. the lunchbox: a belt out of a tin box with a handle ================= */
GBG.add('lmgbelt',{n:'Lunchbox',
 parts:{body:{at:[0,0,0],d(K,G){
   G.side([[-.095,.048],[-.095,.112],[-.075,.120],[.265,.120],[.280,.108],[.280,.058],[.255,.046]],.056,M.park);
   for(const s of[-1,1]){G.side([[-.02,.054],[-.02,.066],[.245,.066],[.245,.054]],.005,M.dark,{ink:0,bev:.001},s*.0290);for(const z of[-.08,-.055,.0,.05,.225,.262])G.riv(s,.0285,.100,z,.0036);for(const z of[-.07,.262])G.scr(s,.0285,.066,z,.005);}
   G.box(-.029,.084,.155,.003,.022,.060,M.hole,{ink:0});K.at(-.034,.071,.155,()=>G.bx(.012,.004,.064,M.dark),0,0,.5);
   /* tray with the belt's way across */G.box(.004,.122,.170,.088,.006,.092,M.bright,{ch:.002});for(const z of[.128,.212])G.box(.004,.127,z,.088,.006,.005,M.dark,{ink:0});
   /* gas tube, barrel, heat shield with slots */
   G.lat(0,.054,0,[[.012,.275],[.0145,.280],[.0145,.50],[.0165,.505],[.0165,.535],[.0095,.545]],16,M.dark);
   G.bore(0,.092,0,[[.026,.272],[.026,.292],[.0185,.300],[.0165,.62],[.0165,.665],[.022,.668],[.022,.690],[.0195,.694],[.0225,.760]],20,M.blue,.0100,.10);
   for(let i=0;i<5;i++){const a=i/5*PI*2+.3;K.at(C(a)*.0208,.092+S(a)*.0208,.726,()=>G.bx(.004,.006,.044,M.hole),0,0,a);}
   {const R=[],n=11;for(let i=0;i<=1;i++){const q=[];for(let k=0;k<=n;k++){const a=PI*(.02+.96*k/n);q.push([C(a)*.031,.094+S(a)*.031,.300+i*.205]);}for(let k=n;k>=0;k--){const a=PI*(.02+.96*k/n);q.push([C(a)*.0275,.094+S(a)*.0275,.300+i*.205]);}R.push(q);}K.loft(R,M.oliveD,{cr:30,dome:0});for(const a of[.28,.5,.72])for(let i=0;i<5;i++)K.along([C(a*PI)*.0312,.094+S(a*PI)*.0312,.325+i*.038],[C(a*PI),S(a*PI),0],()=>K.lathe([[.0058,-.001],[.0058,.0006]],10,M.hole,{ink:0,dome:0,sz:2.1}));}
   G.stock([[.292,.056,.0245,.024],[.36,.054,.0275,.0265],[.44,.055,.0265,.0255],[.485,.058,.0225,.022]],M.olive,{n:14,sq:3});for(let i=0;i<6;i++)for(const s of[-1,1])G.box(s*.0272,.053,.325+i*.024,.003,.034,.008,M.oliveD,{ink:0});
   G.box(0,.054,.542,.026,.040,.022,M.dark);G.side([[.632,.106],[.640,.150],[.650,.150],[.658,.106]],.005,M.dark);G.lat(0,.092,0,[[.019,.628],[.021,.630],[.021,.660],[.019,.662]],16,M.dark);for(const s of[-1,1])G.side([[.634,.112],[.636,.152],[.654,.152],[.656,.112]],.003,M.dark,{},s*.011);
   /* folding stock of tubes with a fat rubber pad */
   for(const y of[.098,.050])K.tube([[0,y,-.09],[0,y+(y<.07?-.012:0),-.20],[0,y+(y<.07?-.034:-.002),-.330]],.0085,12,M.dark,{n:10});G.stock([[-.390,.050,.0205,.064],[-.375,.050,.0235,.069],[-.338,.050,.0215,.060],[-.325,.050,.017,.050]],M.rub,{n:8,sq:3.2});for(let i=0;i<5;i++)G.box(0,.000+i*.025,-.391,.034,.007,.006,M.black,{ink:0});G.stock([[-.29,.111,.016,.0125],[-.20,.113,.018,.0145],[-.12,.112,.016,.0125]],M.lea,{n:8,sq:2.4});
   G.grip({m:M.rub,dm:M.rub,sm:M.bright,cap:M.dark});G.guard(.018,.092,.046,.042,M.dark);
   /* hook the box hangs on */G.box(.042,.052,.165,.030,.012,.050,M.dark);}},
  trigger:{at:[0,.047,.056],d:(K,G)=>G.trig()},
  lid:{at:[0,.126,-.050],d(K,G){/* hinge at the back: x turns it up */
   K.at(0,0,0,()=>K.lathe([[.008,-.031],[.008,.031]],12,M.bright),0,0,PI/2);
   G.side([[.004,-.004],[.002,.012],[.030,.024],[.270,.024],[.302,.014],[.304,-.002],[.27,.000],[.17,.004],[.13,.004]],.060,M.park);for(const z of[.05,.08,.24,.265])G.box(0,.0245,z,.046,.004,.012,M.dark,{ink:0});
   G.box(0,.0250,.155,.032,.010,.082,M.dark);for(let i=0;i<5;i++)G.box(0,.0305,.125+i*.015,.034,.005,.006,M.park,{ink:0});/* rail and sight */G.side([[.018,.022],[.022,.052],[.034,.052],[.040,.022]],.030,M.dark);K.along([0,.044,.0195],[0,0,-1],()=>K.lathe([[.0062,0],[.0062,.0012]],14,M.hole,{ink:0}));for(const s of[-1,1])K.at(s*.0185,.040,.028,()=>K.lathe([[.0075,-.004],[.0075,.004]],12,M.bright,{ink:0}),0,0,PI/2);
   G.box(0,-.0035,.17,.030,.004,.050,M.bright,{ink:0});for(const s of[-1,1])G.box(s*.031,.004,.292,.008,.012,.016,M.bright);}},
  mag:{at:[.076,-.018,.165],d(K,G){/* the lunchbox: tin with round corners, a lid with a lip, a latch, a carrying handle, a star */
   const Y=w=>G.stock([[-.058,0,.031*w,.060*w],[-.052,0,.0345*w,.0635*w],[.052,0,.0345*w,.0635*w],[.058,0,.031*w,.060*w]],M.olive,{n:6,sq:5,seg:28,dome:.03});Y(1);
   for(const z of[-.030,.030])G.stock([[z-.005,0,.0345,.0635],[z-.003,0,.0368,.0658],[z+.003,0,.0368,.0658],[z+.005,0,.0345,.0635]],M.oliveD,{n:5,sq:5,seg:28,cap:0});
   G.box(0,.050,0,.0740,.008,.120,M.oliveD,{ch:.003});G.box(.0365,.034,0,.006,.034,.020,M.bright);G.box(.041,.022,0,.004,.010,.024,M.bright);
   K.along([.0362,-.012,0],[1,0,0],()=>{K.lathe([[.0235,-.001],[.0235,.0006]],24,M.cream,{ink:0,dome:0});const q=[];for(let i=0;i<10;i++){const a=i/10*PI*2,r=i%2?.0085:.0205;q.push([S(a)*r,C(a)*r]);}K.at(0,.001,0,()=>K.cut(q,.0016,M.red,{ink:0,bev:0}),-PI/2,0,0);});
   K.tube([[.034,.062,-.030],[.040,.080,-.024],[.040,.084,0],[.040,.080,.024],[.034,.062,.030]],.0042,8,M.bright,{n:16});K.tube([[.040,.084,-.014],[.040,.084,.014]],.0075,10,M.wood,{cap:1});
   G.box(-.012,.066,0,.036,.010,.082,M.hole,{ink:0});}},
  bolt:{at:[-.030,.092,.215],d(K,G){G.box(0,0,0,.010,.012,.026,M.bright);K.tube([[-.004,0,0],[-.026,-.004,-.004]],.006,10,M.bright);K.at(-.031,-.005,-.005,()=>K.lathe([[.009,-.010],[.0105,0],[.009,.010]],12,M.rub));}},
  carry:{at:[0,.112,.335],d(K,G){K.tube([[0,0,-.030],[.010,.045,-.028],[.012,.060,0],[.012,.060,.050]],.0062,10,M.dark,{n:14});K.at(.012,.060,.030,()=>K.lathe([[.0105,-.034],[.0128,-.030],[.0135,0],[.0128,.030],[.0105,.034]],14,M.olive),PI/2,0,0);}},
  bipod:BIPOD([0,.034,.542],.20)},
 belt:{r:.0098,l:.066,gap:.0215,n:12,path:[[.062,.044,.170],[.074,.078,.170],[.066,.110,.170],[.045,.1335,.170],[.010,.1355,.170],[-.02,.1345,.170]]},
 pts:{muzzle:[0,.092,.760,0,0,1],eject:[-.034,.084,.155,-1,.1,0],grip:[0,0,0],fore:[0,.030,.385],sight:[0,.170,-.03],stock:[0,.050,-.395],mag:[.076,-.018,.165],bolt:[-.060,.088,.210],lid:[0,.150,.225]}});

/* ================= 3. the banana split: a curved magazine standing on top, sights beside it ================= */
GBG.add('lmgtop',{n:'Banana Split',
 parts:{body:{at:[0,0,0],d(K,G){
   G.side([[-.090,.046],[-.092,.096],[-.070,.110],[.060,.114],[.085,.122],[.190,.122],[.215,.110],[.235,.104],[.235,.050],[.10,.042],[-.02,.042]],.048,M.blue);
   for(const s of[-1,1]){G.side([[-.075,.058],[-.075,.092],[.045,.096],[.060,.058]],.004,M.dark,{ink:0,bev:.001},s*.0248);for(const[y,z]of[[.066,-.066],[.086,-.066],[.078,.040],[.100,.090],[.064,.215],[.095,.215]])G.scr(s,.0265,y,z,.0045);}
   G.box(0,.123,.135,.044,.010,.082,M.dark);G.box(0,.1285,.135,.030,.004,.064,M.hole,{ink:0});G.box(0,.036,.135,.026,.010,.070,M.hole,{ink:0});/* empties fall out below */
   /* rings on the barrel, a wooden handle, a cone at the mouth */
   G.lat(0,.088,0,[[.025,.228],[.030,.232],[.030,.262],[.026,.266]],22,M.dark);for(let i=0;i<9;i++){const a=i/9*PI*2;K.at(C(a)*.030,.088+S(a)*.030,.247,()=>G.bx(.004,.004,.024,M.blue),0,0,a);}
   G.fins(0,.088,.268,.455,13,.0265,.0185,M.blue);G.bore(0,.088,0,[[.0165,.455],[.0155,.600],[.0155,.655],[.0195,.660],[.0315,.735]],20,M.blue,.0245,.030,{in:M.dark});G.lat(0,.088,0,[[.0095,.700],[.0095,.704]],12,M.hole,{ink:0});
   G.lat(0,.046,0,[[.0135,.232],[.0145,.236],[.0145,.520],[.017,.524],[.017,.560],[.010,.568]],16,M.dark);G.box(0,.066,.542,.016,.034,.020,M.dark);for(let i=0;i<4;i++)K.along([0,.046,.542],[C(i*PI/2),S(i*PI/2),0],()=>K.at(0,.0165,0,()=>K.lathe([[.0035,0],[.0035,.0012]],8,M.hole,{ink:0})));
   K.at(-.026,.106,.300,()=>{K.tube([[0,-.012,0],[-.012,.016,0],[-.014,.036,.004]],.0058,8,M.dark,{n:8});K.at(-.014,.044,.018,()=>K.lathe([[.009,-.040],[.0135,-.034],[.0125,-.012],[.0140,.010],[.0125,.030],[.009,.036]],14,M.ywood),PI/2,0,0);});
   /* sights stand out to the left, past the magazine */K.tube([[.020,.108,-.052],[.040,.122,-.052],[.046,.150,-.052]],.0055,8,M.dark,{n:8});K.along([.046,.160,-.058],[0,0,1],()=>{K.lathe([[.0135,0],[.0145,.002],[.0145,.010],[.0135,.012]],18,M.dark,{dome:0});K.lathe([[.0036,-.0008],[.0036,.0128]],10,M.bright,{ink:0});});K.at(.062,.150,-.052,()=>K.lathe([[.009,-.005],[.0105,-.004],[.0105,.004],[.009,.005]],14,M.bright),0,0,PI/2);
   G.lat(0,.088,0,[[.018,.610],[.0205,.613],[.0205,.640],[.018,.643]],16,M.dark);K.tube([[.012,.100,.626],[.036,.122,.626],[.046,.146,.626]],.0048,8,M.dark,{n:8});G.side([[.618,.142],[.623,.166],[.629,.166],[.634,.142]],.0045,M.dark,{},.046);for(const s of[-1,1])K.tube([[.046+s*.005,.146,.626],[.046+s*.013,.156,.626],[.046+s*.010,.174,.626]],.0025,6,M.dark,{n:8});
   /* stock with a shoulder strap and a grip for the other hand */G.stock([[-.380,.038,.0205,.062],[-.33,.044,.0225,.057],[-.23,.052,.0205,.044],[-.15,.066,.0200,.034],[-.084,.074,.0225,.032]],M.ywood);G.stock([[-.398,.038,.0215,.064],[-.379,.038,.0225,.066]],M.rub,{n:4,dome:.06});K.tube([[0,.104,-.398],[0,.114,-.372],[0,.112,-.340]],[.018,.0032],8,M.dark,{n:8});
   K.along([0,-.004,-.275],[0,-1,-.1],()=>{K.lathe([[.0165,-.012],[.0150,0],[.0125,.022],[.0150,.046],[.0170,.056],[.0130,.062]],14,M.ywood);});
   G.grip({m:M.ywood,dm:M.ywood});G.guard(.018,.088,.044,.040,M.blue);}},
  trigger:{at:[0,.044,.054],d:(K,G)=>G.trig()},
  mag:{at:[0,.124,.135],d(K,G){/* thirty rounds in a bend: they show through a slot at the back and through the open top */
   const f=u=>{const a=u*.62,R=.36;return[-.0,R*S(a),R*(1-C(a)),a];},sec=(w,d,u)=>{const[x,y,z,a]=f(u),q=[];for(const[p,r]of[[-1,-.8],[-.7,-1],[.7,-1],[1,-.8],[1,.8],[.7,1],[-.7,1],[-1,.8]])q.push([p*w,y-S(a)*r*d,z+C(a)*r*d]);return q;};
   K.loft([0,.12,.25,.4,.55,.7,.85,1].map(u=>sec(.0150,.0335,u)),M.yel,{cr:30,dome:0,cap:0});K.loft([-.004,.01].map(u=>sec(.0125,.031,u)),M.hole,{ink:0});
   for(const u of[.08,.36,.64])K.loft([u-.018,u-.010,u+.010,u+.018].map((q,i)=>sec(i%3?.0172:.0150,i%3?.0358:.0335,q)),M.dark,{cr:30,cap:0});
   for(const s of[-1,1]){const R=[];for(let i=0;i<=8;i++){const[x,y,z,a]=f(.06+.86*i/8),q=[];for(const[p,r]of[[.0145,-.006],[.0172,-.004],[.0172,.004],[.0145,.006]])q.push([s*p,y-S(a)*(r-.004),z+C(a)*(r-.004)]);R.push(q);}K.loft(R,M.yel,{ink:0});}
   {const R=[];for(let i=0;i<=8;i++){const[x,y,z,a]=f(.14+.74*i/8),q=[];for(const[p,r]of[[-.0045,-.0342],[.0045,-.0342],[.0045,-.030],[-.0045,-.030]])q.push([p,y-S(a)*r,z+C(a)*r]);R.push(q);}K.loft(R,M.hole,{ink:0});for(let i=0;i<9;i++){const[x,y,z,a]=f(.17+.68*i/8);K.at(0,y+S(a)*.0342,z-C(a)*.0342,()=>K.ball(.0040,M.brass,{seg:8,lat:5,ink:0}));}}
   /* a plate closes the top; the mouth is underneath, where two rounds look out when it's off the gun */{const[x,y,z,a]=f(1.0);K.at(0,y,z,()=>{G.box(0,.003,0,.038,.009,.076,M.dark,{ch:.003});G.bx(.010,.006,.050,M.dark);},a);}for(const s of[-1,1])K.at(s*.0052,-.003,-.029,()=>G.shell(.0068,.058,{seg:8}),PI/2,0,0);
   G.box(0,.004,-.0355,.018,.012,.008,M.bright);/* a small sticker, as on the fruit */K.along([-.0173,.150,.030],[-1,0,0],()=>K.lathe([[.0105,-.0006],[.0105,.0006]],18,M.teal,{ink:0,dome:0,sz:.8}));K.along([-.0179,.150,.030],[-1,0,0],()=>K.lathe([[.0062,-.0006],[.0062,.0006]],14,M.cream,{ink:0,dome:0,sz:.8}));}},
  bolt:{at:[-.026,.092,.075],d(K,G){G.box(0,0,0,.010,.012,.024,M.bright);K.tube([[-.004,0,0],[-.022,.004,0],[-.030,.014,-.002]],.0055,10,M.bright,{n:8});K.at(-.032,.019,-.002,()=>K.ball(.0098,M.dark,{seg:12,lat:8}));}},
  bipod:BIPOD([0,.026,.542],.19,M.blue)},
 pts:{muzzle:[0,.088,.735,0,0,1],eject:[0,.030,.135,-.2,-1,0],grip:[0,0,0],fore:[-.040,.150,.318],sight:[.046,.160,-.06],stock:[0,.042,-.40],mag:[0,.23,.150],bolt:[-.058,.110,.073]}});

/* ================= 4. the buzz saw: so fast it sounds like tearing cloth; a toothed wheel on the lid pulls the belt ================= */
GBG.add('lmgsaw',{n:'Buzz Saw',
 parts:{body:{at:[0,0,0],d(K,G){
   G.side([[-.110,.056],[-.112,.106],[-.095,.116],[.235,.116],[.250,.106],[.250,.056],[.10,.046],[-.03,.046]],.052,M.dark);
   for(const s of[-1,1]){for(const[a,b]of[[-.085,.02],[.035,.110]])G.side([[a,.078],[a+.008,.086],[b-.008,.086],[b,.078],[b-.008,.070],[a+.008,.070]],.004,M.dark,{ink:0,bev:.0015},s*.0268);for(const z of[-.10,-.02,.115,.232])G.riv(s,.0265,.104,z,.0036);G.scr(s,.0265,.062,.225,.0055);}
   /* square jacket of sheet steel, long slots on all sides, the round barrel in it */
   {const J=(m,sl)=>{const h=[];for(let i=0;i<6;i++){const z=.285+i*.052,q=[];for(let k=0;k<12;k++){const a=k/12*PI*2;q.push([z+C(a)*.0085+(C(a)>0?.0125:-.0125),S(a)*.0085]);}h.push(q.reverse());}return h;},w=.0285;for(const[a,m]of[[0,M.park],[PI/2,M.park],[PI,M.park],[-PI/2,M.park]])K.at(0,.088,0,()=>K.at(w,0,0,()=>K.cut([[.250,-w],[.250,w],[.600,w],[.600,-w]],.004,m,{holes:J(),bev:.001}),0,-PI/2,0),0,0,a);}
   G.lat(0,.088,0,[[.0170,.245],[.0165,.62]],16,M.blue,{ink:0});G.box(0,.088,.256,.066,.066,.016,M.dark);G.box(0,.088,.604,.066,.066,.018,M.dark);for(const x of[-1,1])for(const y of[-1,1])K.along([x*.024,.088+y*.024,.613],[0,0,1],()=>G.scw(.0048,M.bright));
   G.bore(0,.088,0,[[.024,.612],[.024,.640],[.0205,.645],[.0205,.660],[.031,.700],[.031,.712]],20,M.blue,.0235,.040,{in:M.worn});G.lat(0,.088,0,[[.0095,.676],[.0095,.680]],12,M.hole,{ink:0});for(let i=0;i<3;i++)G.lat(0,.088,0,[[.0245,.617+i*.007],[.0258,.619+i*.007],[.0245,.621+i*.007]],20,M.dark,{ink:0,cap:0});
   G.side([[.572,.118],[.580,.152],[.590,.152],[.598,.118]],.005,M.dark);for(const s of[-1,1])K.tube([[s*.013,.118,.586],[s*.020,.138,.586],[s*.014,.160,.586]],.003,6,M.dark,{n:8});
   /* fishtail stock */G.side([[-.375,-.022],[-.385,.040],[-.375,.112],[-.350,.114],[-.290,.098],[-.190,.104],[-.112,.106],[-.112,.058],[-.190,.056],[-.285,.030],[-.345,-.022]],.036,P('wood','#7a4526',.55,.4),{bev:.010,bn:3,bs:.009,cr:40});G.side([[-.392,-.020],[-.402,.045],[-.392,.112],[-.378,.114],[-.387,.042],[-.377,-.022]],.040,M.dark);G.lat(0,.081,0,[[.031,-.128],[.033,-.125],[.033,-.106],[.031,-.103]],20,M.dark);
   for(let i=0;i<3;i++)G.box(0,.112-i*0,-.165-i*.018,.030,.004,.008,M.dark,{ink:0});
   G.grip({m:M.dwood,cap:M.dark,le:.34});G.guard(.018,.090,.046,.041,M.dark);G.box(.004,.120,.150,.082,.008,.082,M.bright,{ch:.002});}},
  trigger:{at:[0,.047,.055],d:(K,G)=>G.trig()},
  lid:{at:[0,.122,.248],d(K,G){/* hinged in front: opens forward */K.at(0,0,0,()=>K.lathe([[.0075,-.028],[.0075,.028]],12,M.bright),0,0,PI/2);
   G.side([[-.004,-.002],[-.004,.014],[-.030,.022],[-.070,.022],[-.134,.022],[-.215,.022],[-.250,.012],[-.258,-.004],[-.16,.002],[-.03,.002]].map(p=>p),.056,M.dark);for(const s of[-1,1])G.box(s*.021,.0225,-.14,.004,.005,.19,M.park,{ink:0});G.box(0,.0235,-.232,.030,.009,.022,M.bright);
   G.side([[-.212,.020],[-.206,.050],[-.198,.050],[-.186,.020]],.024,M.dark);K.along([0,.043,-.2115],[0,0,-1],()=>K.lathe([[.0050,-.002],[.0050,.0015]],12,M.hole,{ink:0}));for(const s of[-1,1])G.side([[-.140,.018],[-.134,.040],[-.066,.040],[-.060,.018]],.0045,M.dark,{},s*.0095);}},
  saw:{at:[0,.160,.148],d(K,G){/* the wheel: turns with the belt, spins on when he lets go */const n=16,q=[];for(let i=0;i<n;i++){const a=i/n*PI*2;for(const[r,b]of[[.031,0],[.0325,.10],[.0435,.17],[.0425,.24]])q.push([S(a+b*1.4)*r,C(a+b*1.4)*r]);}const h=[];for(let i=0;i<5;i++){const a=i/5*PI*2,o=[];for(let k=0;k<10;k++){const b=k/10*PI*2;o.push([S(a)*.018+C(b)*.0058,C(a)*.018+S(b)*.0058]);}h.push(o);}
   K.at(0,0,0,()=>K.cut(q,.0070,M.bright,{holes:h,bev:.0014}),0,PI/2,0);for(const s of[-1,1])K.along([s*.0035,0,0],[s,0,0],()=>{K.lathe([[.0095,0],[.0095,.004],[.007,.006]],14,M.red);K.at(0,.005,0,()=>G.scw(.004,M.brass));});}},
  mag:{at:[.078,.018,.150],d(K,G){/* a round drum on the left, lying on its side; the belt comes out on top */K.at(0,0,0,()=>{K.lathe([[.052,-.040],[.058,-.036],[.058,.036],[.052,.040]],30,M.dark,{dome:.06});for(const y of[-.022,0,.022])K.lathe([[.058,y-.005],[.0605,y-.003],[.0605,y+.003],[.058,y+.005]],30,M.park,{cap:0,ink:0});for(const s of[-1,1])K.at(0,s*.041,0,()=>{for(let i=0;i<8;i++)K.at(0,0,0,()=>G.bx(.006,.005,.030,M.park),0,i*PI/4,0);K.lathe([[.014,-.003],[.014,.004],[.010,.006]],14,M.bright);},s<0?PI:0,0,0);},PI/2,0,0);
   G.box(-.004,.062,0,.036,.020,.082,M.dark);G.box(-.004,.0725,0,.028,.003,.070,M.hole,{ink:0});K.tube([[.050,.026,-.026],[.074,.044,-.020],[.074,.044,.020],[.050,.026,.026]],[.0035,.008],8,M.lea,{n:14,ref:[0,1,0]});}},
  bolt:{at:[-.028,.090,.190],d(K,G){G.box(0,0,0,.010,.012,.030,M.bright);K.tube([[-.004,0,0],[-.026,0,0]],.006,10,M.bright);K.at(-.034,0,0,()=>K.lathe([[.0085,-.014],[.0110,-.008],[.0110,.008],[.0085,.014]],12,M.dwood));}},
  bipod:BIPOD([0,.048,.575],.21)},
 belt:{r:.0092,l:.064,gap:.020,n:9,path:[[.074,.080,.150],[.070,.104,.150],[.052,.128,.150],[.028,.1335,.150],[0,.1335,.150],[-.024,.1325,.150]]},
 pts:{muzzle:[0,.088,.712,0,0,1],eject:[0,.030,.17,-.4,-1,0],grip:[0,0,0],fore:[0,.045,.36],sight:[0,.166,.03],stock:[0,.046,-.40],mag:[.078,.018,.150],bolt:[-.062,.090,.190],lid:[0,.150,.02]}});

/* ================= 5. the kettle: old, water cooled; after a while the water boils and it whistles ================= */
GBG.add('lmgwater',{n:'Kettle',
 parts:{body:{at:[0,0,0],d(K,G){
   /* box of riveted plates */G.side([[-.075,.020],[-.075,.150],[.180,.150],[.180,.020]],.070,M.olive);for(const s of[-1,1]){G.side([[-.062,.032],[-.062,.138],[.168,.138],[.168,.032]],.006,M.oliveD,{ink:0,bev:.0015},s*.0355);for(let i=0;i<7;i++)for(const y of[.040,.130])G.riv(s,.0385,y,-.050+i*.034,.0040,M.brass);}
   K.along([.0385,.086,.055],[1,0,0],()=>{K.lathe([[.030,-.001],[.030,.0016]],28,M.brass,{ink:0});for(let i=0;i<12;i++)K.at(S(i*PI/6)*.0225,.0018,C(i*PI/6)*.0225,()=>G.bx(.0024,.0012,.008,M.brassD),0,i*PI/6,0);K.lathe([[.012,.0014],[.012,.0026]],18,M.brassD,{ink:0});});
   /* the fat jacket: brass drum with waves pressed in, caps with bolts, a filler plug, tap below */
   {const pf=[[.040,.176],[.062,.182],[.066,.188],[.066,.205],[.0615,.210]];for(let i=0;i<9;i++){const z=.226+i*.037;pf.push([.0600,z-.010],[.0645,z],[.0600,z+.010]);}pf.push([.0615,.560],[.066,.566],[.066,.586],[.061,.592],[.036,.596]);G.lat(0,.095,0,pf,32,M.brass,{cr:44});}
   for(const z of[.1965,.576])for(let i=0;i<10;i++){const a=i/10*PI*2+.3;K.along([C(a)*.066,.095+S(a)*.066,z],[C(a),S(a),0],()=>K.lathe([[.0052,-.001],[.0052,.003],[.004,.0042]],6,M.dark,{ink:0}));}
   G.bore(0,.095,0,[[.024,.588],[.024,.608],[.0165,.612],[.0165,.660],[.027,.664],[.030,.700]],20,M.dark,.0215,.026,{in:M.worn});G.lat(0,.095,0,[[.0095,.678],[.0095,.682]],12,M.hole,{ink:0});
   K.at(0,.158,.270,()=>{K.lathe([[.016,-.004],[.016,.008],[.013,.011],[.013,.018]],14,M.brassD);K.lathe([[.0185,.016],[.0185,.026],[.012,.030]],8,M.brass);});
   /* spout with a whistle, like the thing on the stove */K.tube([[0,.152,.500],[0,.178,.500],[0,.190,.512],[0,.204,.535]],u=>.0115-.0035*u,12,M.brass,{n:12});K.along([0,.205,.537],[0,.5,.85],()=>{K.lathe([[.0090,-.002],[.0115,.002],[.0115,.018],[.0085,.021]],14,M.copper);K.lathe([[.0035,.0205],[.0035,.022]],8,M.hole,{ink:0});});
   K.along([0,.030,.535],[0,-1,0],()=>{K.lathe([[.011,-.006],[.011,.010],[.008,.014],[.008,.024]],12,M.brassD);K.at(0,.010,0,()=>K.tube([[-.016,0,0],[.016,0,0]],.0035,8,M.red));});K.tube([[0,.006,.535],[0,-.018,.528],[.030,-.040,.470],[.062,-.030,.390],[.074,-.012,.320]],.0088,10,M.rub,{n:28});for(let i=0;i<9;i++)0;
   /* a rope-wrapped handle over the jacket for the left hand */K.tube([[0,.156,.330],[0,.196,.334],[0,.206,.350],[0,.206,.420],[0,.196,.436],[0,.156,.440]],.0082,10,M.dark,{n:20});K.at(0,.206,.385,()=>{const q=[],n=108;for(let i=0;i<=n;i++){const a=i/12*PI*2;q.push([C(a)*.0118,-.034+.068*i/n,S(a)*.0118]);}K.tube(q,.0042,6,P('rope','#c9a868'),{raw:1,n,ink:0,keep:1});},PI/2,0,0);for(const z of[.330,.440])G.lat(0,.095,0,[[.0650,z-.008],[.0675,z-.006],[.0675,z+.006],[.0650,z+.008]],32,M.dark,{cap:0});
   /* sights */G.side([[.555,.156],[.563,.182],[.573,.182],[.581,.156]],.005,M.dark);G.side([[-.060,.148],[-.058,.200],[-.050,.200],[-.046,.148]],.022,M.brass);G.box(0,.176,-.0540,.008,.034,.012,M.hole,{ink:0});
   /* spade grips: one stands at the origin for the right hand, its twin beside it */
   for(const y of[.076,-.074])G.box(0,y,-.020,.030,.016,.115,M.dark,{ch:.004});K.lathe([[.0165,-.066],[.0205,-.050],[.0225,-.010],[.0220,.020],[.0190,.050],[.0165,.068]],16,M.wood);for(const y of[.064,-.062])K.lathe([[.0195,y-.004],[.0210,y],[.0195,y+.004]],16,M.brass,{cap:0,ink:0});G.box(0,-.028,-.074,.016,.100,.012,M.dark);
   G.side([[-.075,.026],[-.110,.030],[-.112,.140],[-.075,.146]],.062,M.oliveD);/* leather sling's rings */for(const z of[-.10,.576])K.at(-.040-(z>0?.026:0),.095,z,()=>K.ring(.012,.0030,M.bright,{n:14,seg:6}),0,0,PI/2);
   G.box(.004,.152,.075,.110,.007,.082,M.brassD,{ch:.002});G.hol(-1,.0365,.060,.12,.013);}},
  trigger:{at:[0,.040,.030],d(K,G){G.box(0,0,0,.022,.030,.010,M.red,{ch:.003});G.box(0,-.006,.006,.012,.012,.012,M.dark);}},
  lid:{at:[0,.158,-.030],d(K,G){K.at(0,0,0,()=>K.lathe([[.0075,-.036],[.0075,.036]],12,M.brassD),0,0,PI/2);G.side([[.002,-.004],[.002,.014],[.028,.026],[.150,.026],[.184,.010],[.186,-.006],[.14,.002],[.03,.002]],.074,M.olive);for(let i=0;i<4;i++)G.box(0,.0265,.045+i*.030,.056,.004,.010,M.oliveD,{ink:0});K.at(0,.026,.150,()=>{K.lathe([[.006,0],[.006,.008],[.011,.014],[.011,.020],[.007,.024]],12,M.brass);});}},
  crank:{at:[-.040,.070,.010],d(K,G){/* swings back and forth with every shot */K.along([0,0,0],[-1,0,0],()=>K.lathe([[.016,-.002],[.016,.008],[.012,.011]],16,M.bright));K.tube([[-.008,0,0],[-.012,.030,.010],[-.012,.062,.018]],[.008,.0045],8,M.bright,{n:8});K.along([-.016,.064,.018],[-1,0,0],()=>K.lathe([[.0085,-.004],[.0105,.004],[.0105,.018],[.007,.024]],12,M.wood));}},
  gauge:{at:[-.052,.150,.215],d(K,G){K.along([0,0,0],[-.72,.55,-.42],()=>{K.lathe([[.020,-.014],[.024,-.004],[.024,.004],[.021,.007]],22,M.brassD);K.lathe([[.0195,.0065],[.0195,.0074]],20,M.cream,{ink:0});for(let i=0;i<7;i++){const a=-1.9+i*.633;K.at(S(a)*.0155,.0076,C(a)*.0155,()=>G.bx(.0016,.0008,.0050,i>4?M.red:M.black),0,a,0);}});}},
  needle:{at:[-.0586,.1549,.2112],d(K,G){/* turns round its own y */K.at(0,0,.0055,()=>G.bx(.0022,.0008,.0170,M.red));K.lathe([[.0030,0],[.0024,.0016]],8,M.black,{ink:0});},ink:0,up:[-.72,.55,-.42]},
  mag:{at:[.086,.044,.080],d(K,G){/* wooden belt box with iron corners */G.box(0,0,0,.062,.110,.120,M.ywood,{ch:.004});for(const x of[-1,1])for(const z of[-1,1])G.box(x*.029,0,z*.058,.010,.114,.010,M.dark,{ink:0});for(const y of[-.030,.026])G.box(0,y,0,.066,.009,.124,M.dark,{ink:0});K.tube([[.032,.030,-.024],[.050,.014,-.022],[.050,.014,.022],[.032,.030,.024]],.0050,8,P('rope','#c9a868'),{n:16});G.box(-.002,.0555,0,.044,.003,.086,M.hole,{ink:0});for(let i=0;i<3;i++)G.riv(1,.033,-.030,-.036+i*.036,.004,M.brass);}},
  can:{at:[.080,-.040,.300],d(K,G){/* the tin the steam runs into */K.lathe([[.032,-.050],[.034,-.047],[.034,.036],[.026,.044],[.012,.048],[.012,.058]],20,M.red);K.lathe([[.0355,.014],[.0355,.022]],20,M.cream,{cap:0,ink:0});K.lathe([[.0145,.052],[.0145,.062],[.010,.064]],12,M.brass);K.tube([[-.030,.036,0],[-.020,.074,0],[.020,.074,0],[.030,.036,0]],.0030,6,M.bright,{n:14});}}},
 belt:{r:.0100,l:.070,gap:.0235,n:9,cloth:1,path:[[.086,.106,.078],[.088,.136,.078],[.072,.160,.078],[.045,.1665,.078],[.010,.1675,.078],[-.024,.1665,.078]]},
 pts:{muzzle:[0,.095,.700,0,0,1],eject:[-.040,.060,.12,-1,-.3,0],grip:[0,0,0],fore:[0,.206,.385],sight:[0,.186,-.055],stock:[0,.05,-.11],mag:[.086,.044,.080],bolt:[-.062,.134,.028],lid:[0,.196,.120],steam:[0,.216,.555,0,.5,.85],tap:[0,.0,.535]}});

/* ================= 6. the merry-go-round: six barrels, a motor, a pack of rounds on his back ================= */
GBG.add('lmgsix',{n:'Merry-go-round',
 parts:{body:{at:[0,0,0],d(K,G){const Y=.060;
   /* motor housing with cooling ribs and windows onto the copper windings */
   G.lat(0,Y,0,[[.036,-.020],[.058,-.012],[.066,.000],[.066,.020],[.062,.024],[.062,.100],[.066,.104],[.066,.124],[.074,.132],[.074,.196],[.070,.204],[.046,.208]],36,M.grey,{cr:34});
   for(let i=0;i<18;i++){const a=i/18*PI*2;K.at(C(a)*.0635,Y+S(a)*.0635,.062,()=>G.bx(.007,.006,.074,i%3?M.grey:M.copper),0,0,a);}for(let i=0;i<8;i++){const a=i/8*PI*2+.2;K.along([C(a)*.0735,Y+S(a)*.0735,.164],[C(a),S(a),0],()=>G.scw(.0056,M.bright));}
   /* painted like a fairground: red and cream points round the front */for(let i=0;i<12;i++){const a=i/12*PI*2,m=i%2?M.cream:M.red;const R=[];for(const[z,w]of[[.150,.262],[.196,.262],[.216,.20],[.232,.10],[.238,.02]]){const q=[];for(const[b,r]of[[-w,.0755],[w,.0755],[w,.0785],[-w,.0785]])q.push([C(a+b)*r,Y+S(a+b)*r,z]);R.push(q);}K.loft(R,m,{ink:0,dome:0});K.along([C(a)*.0785,Y+S(a)*.0785,.226],[C(a),S(a),0],()=>K.ball(.0042,M.brass,{seg:8,lat:5,ink:0}));}G.lat(0,Y,0,[[.0770,.142],[.0810,.145],[.0810,.151],[.0770,.154]],36,M.brass,{cap:0});
   /* back: D handle with the trigger, the right hand hangs from it */
   G.side([[-.020,.020],[-.058,.014],[-.076,.036],[-.076,.050],[-.030,.050]],.026,M.dark);G.box(0,Y,-.028,.060,.060,.022,M.dark);K.lathe([[.0165,-.070],[.0200,-.050],[.0222,-.010],[.0215,.018],[.0180,.040]],16,M.rub);for(let i=0;i<4;i++)K.at(0,-.046+i*.020,0,()=>K.ring(.0208,.0024,M.black,{n:16,seg:5,ink:0}));K.tube([[0,-.070,0],[0,-.084,.022],[0,-.070,.058],[0,-.030,.070],[0,.004,.066]],[.0095,.0055],10,M.dark,{n:20});
   /* handle on top for the left hand */for(const z of[.040,.180])K.tube([[0,.120,z],[0,.150,z+(z<.1?.004:-.004)],[0,.166,z+(z<.1?.018:-.018)]],.0092,12,M.dark,{n:8});K.at(0,.170,.110,()=>K.lathe([[.0125,-.062],[.0155,-.050],[.0170,0],[.0155,.050],[.0125,.062]],16,M.wood),PI/2,0,0);for(const z of[.052,.168])K.at(0,.170,z,()=>K.ring(.0150,.0028,M.brass,{n:16,seg:6,ink:0}),PI/2,0,0);
   /* belt's way in from the left, a cover with a knob, cables */
   K.at(.072,Y+.006,.070,()=>{K.box(.046,.050,.088,M.dark,{ch:.006});K.at(.024,0,0,()=>G.bx(.006,.036,.076,M.hole));for(const z of[-.034,.034])K.at(0,.026,z,()=>G.scw(.005,M.bright));});K.tube([[-.030,.120,-.010],[-.052,.134,.020],[-.066,.110,.060],[-.070,.080,.100]],.0052,8,M.red,{n:18});K.tube([[-.022,.124,-.010],[-.044,.142,.024],[-.062,.122,.070],[-.066,.094,.108]],.0052,8,M.teal,{n:18});K.at(-.070,.066,.030,()=>{K.lathe([[.014,-.004],[.014,.010],[.010,.013]],14,M.dark);K.at(0,.013,0,()=>K.lathe([[.0065,0],[.0065,.004]],10,P('glow','#7dff6a',0,.2,0),{ink:0}));},0,0,PI/2);
   G.box(-.074,.020,.166,.014,.026,.050,M.dark);G.box(-.0815,.020,.166,.003,.018,.038,M.hole,{ink:0});}},
  trigger:{at:[0,.018,.030],d(K,G){G.box(0,0,0,.016,.026,.009,M.red,{ch:.003});}},
  barrels:{at:[0,.060,.205],d(K,G){/* turn round z */
   G.lat(0,0,0,[[.050,-.004],[.058,.002],[.058,.022],[.050,.028]],30,M.dark);G.lat(0,0,0,[[.012,.02],[.012,.50]],10,M.bright,{ink:0});
   for(let i=0;i<6;i++){const a=i/6*PI*2;G.bore(C(a)*.0385,S(a)*.0385,0,[[.0150,.016],[.0150,.050],[.0125,.055],[.0120,.500],[.0148,.504],[.0148,.530]],14,M.blue,.0085,.07);}
   for(const[z,r]of[[.170,.0545],[.335,.0545],[.478,.0560]]){G.lat(0,0,0,[[r-.003,z-.010],[r,z-.007],[r,z+.007],[r-.003,z+.010]],30,z>.4?M.brass:M.worn);for(let i=0;i<6;i++){const a=(i+.5)/6*PI*2;K.along([C(a)*(r-.0005),S(a)*(r-.0005),z],[C(a),S(a),0],()=>G.scw(.0042,M.dark));K.along([C(a)*.021,S(a)*.021,z+.0098],[0,0,1],()=>K.lathe([[.0068,0],[.0068,.0012]],10,M.hole,{ink:0}));}}}},
 },
 /* what he carries on his back: a model of its own */
 pack:{at:[0,0,0],d(K,G){/* its own frame: the middle of the pack, +z towards his back, +y up */
   K.at(0,0,0,()=>{K.lathe([[.128,-.082],[.140,-.074],[.140,.074],[.128,.082]],36,M.grey,{dome:.05});for(const y of[-.050,.050])K.lathe([[.140,y-.010],[.1445,y-.007],[.1445,y+.007],[.140,y+.010]],36,M.brass,{cap:0});/* a striped tent roof painted on the lid */K.at(0,-.0875,0,()=>{for(let i=0;i<12;i++){const a=i/12*PI*2,q=[[0,0]];for(let k=0;k<=3;k++){const b=a+k/3*PI/6;q.push([C(b)*.118,S(b)*.118]);}K.at(0,0,0,()=>K.cut(q,.005,i%2?M.cream:M.red,{ink:0,bev:0}),PI/2,0,0);}K.lathe([[.020,.002],[.020,-.010],[.012,-.016]],16,M.brass);});},PI/2,0,0);
   for(const s of[-1,1])K.tube([[s*.070,.120,.072],[s*.086,.150,.110],[s*.090,.100,.170],[s*.086,-.040,.150],[s*.070,-.110,.080]],[.017,.0045],8,M.lea,{n:26,ref:[1,0,0]});G.box(0,.142,0,.070,.030,.060,M.dark);G.box(.05,.13,.0,.03,.02,.05,M.dark);K.tube([[-.10,.110,-.02],[-.118,.176,-.02],[-.118,.235,-.02]],.0040,8,M.bright,{n:8});K.at(-.118,.240,-.02,()=>K.ball(.0095,M.red,{seg:10,lat:7}));}},
 belt:{r:.0098,l:.066,gap:.0215,n:30,chute:1,path:[[.092,.066,.070],[.130,.066,.070],[.180,.030,.030],[.200,-.030,-.040]]},
 pts:{muzzle:[0,.060,.735,0,0,1],eject:[-.082,.020,.166,-1,-.5,0],grip:[0,-.010,0],fore:[0,.170,.110],sight:[0,.20,.1],stock:[0,.05,-.07],mag:[.095,.066,.070],bolt:[-.080,.066,.030],pack:[0,.15,0]}});
}
