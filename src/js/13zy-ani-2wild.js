/* ---------- wild life on your own planets ---------- (kit: 13zy-ani-0kit, shapes: 13zy-ani-1shapes)
   Squirrels in the woods, a hedgehog (with its young on summer evenings), frogs and a heron at the lakes, robins and blue tits, butterflies by day. They're just there: nothing is earned, nothing is saved, never more than a few.
   ANK.world keeps about K.want(c) of each near you (c: hour, weather, season, what grows here). One comes the way it would: a squirrel down out of a tree's crown, a frog up out of the water, birds and butterflies through the air, the hedgehog on foot from beyond the horizon;
   and it goes the same way when its time is over (rain, night, winter) or you've gone far off. They keep off the lots (K.lot metres).
   Trees: ANK.trunk(v) = the trunk's surface of tree model v by height and angle (measured with rays once, a ring at a time); A.tree={o,M,v,h,a}: an animal on one, its up = away from the trunk. */
{
const sin=Math.sin,cos=Math.cos,PI=Math.PI,{ss,mix,to,foot,blink}=CRK,{rnd,cl}=ANK,V=()=>new V3(),_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),up=PLAY.up,sm=PLAY.sm;
const EARTH=0x6a4a2c,LEG4=[[0,1],[1,0],[2,0],[3,1]];
const lids=(B,A,P,dt)=>CRK.lids(B,Math.max(blink(A,dt)*(A.a.id==='sleep'?0:1),P.lid));
/* what's to eat */
const PRM=c=>new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}),mk=(geo,c)=>new THREE.Mesh(geo,PRM(c)),ball=(r,c,x=0,y=0,z=0,s)=>{const m=mk(new THREE.SphereGeometry(r,12,9),c);m.position.set(x,y,z);if(s)m.scale.set(...s);return m;},grp=(...m)=>{const g=new THREE.Group();g.add(...m);return g;};
Object.assign(ANK.PR,{
 nut:()=>grp(ball(.0125,0xb8803c,0,0,0,[1,1.25,1]),ball(.0132,0x6a4420,0,.009,0,[1,.55,1]),(()=>{const m=mk(new THREE.CylinderGeometry(.0018,.0024,.010,6),0x4a3018);m.position.y=.020;return m;})()),
 bite:()=>grp(ball(.012,0xf0d49a,0,0,0,[1.2,.8,1])),
 beetle:()=>{const g=grp(ball(.010,0x1e2a4a,0,.006,0,[.9,.7,1.3]),ball(.006,0x141418,0,.006,.014));for(const s of[1,-1])for(let i=0;i<3;i++){const l=mk(new THREE.CylinderGeometry(.0009,.0009,.014,4),0x141418);l.position.set(s*.011,.004,.007-i*.007);l.rotation.z=s*1.0;g.add(l);}return g;},
 worm:()=>{const g=new THREE.Group(),m=mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,0,0],[.006,-.012,.004],[-.004,-.026,-.002],[.005,-.040,.003]].map(p=>new V3(...p))),12,.0032,6),0xe09088);g.add(m);return g;},
 fly:()=>{const g=grp(ball(.0045,0x1c1a24,0,0,0,[1,.9,1.5]));for(const s of[1,-1]){const w=ball(.0055,0xdceaf4,s*.005,.004,-.001,[1,.15,.6]);w.material.transparent=true;w.material.opacity=.7;g.add(w);}return g;},
 fish:()=>{const g=grp(ball(.018,0x9ab6cc,0,0,0,[2.6,1,.55]),ball(.017,0xe8eef0,.002,-.005,0,[2.3,.7,.5]),ball(.0035,0x101014,.034,.004,.008),ball(.0035,0x101014,.034,.004,-.008));const t=mk(new THREE.ConeGeometry(.016,.026,3),0x7c9ab4);t.scale.z=.3;t.rotation.z=-PI/2;t.position.x=-.054;g.add(t);return g;},
 berry:()=>ball(.0085,0xc82840),
 twig:()=>{const m=mk(new THREE.CylinderGeometry(.0016,.0024,.075,5),0x7a5a34);m.rotation.z=PI/2;return grp(m);}});
/* ================= trees ================= */
const TK={};const RAYT=new THREE.Raycaster();
ANK.trunk=v=>TK[v]||(TK[v]={v,rows:[],m:null});
const NA=16,DH=.12,row=(K,i)=>{if(K.rows[i])return K.rows[i];const c=i?row(K,i-1).c:[0,0];if(!K.m){const g=MODEL.ctree.getObjectByName('w'+K.v+'_1').geometry;K.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));K.m.updateMatrixWorld();}
 const y=.08+i*DH,r=new Float32Array(NA);let x=0,z=0,n=0;const cc=[c[0],c[1]];for(let pass=0;pass<2;pass++){x=z=n=0;for(let k=0;k<NA;k++){const a=k/NA*2*PI,dx=sin(a),dz=cos(a);RAYT.set(_a.set(cc[0],y,cc[1]),_b.set(dx,0,dz));RAYT.near=0;RAYT.far=.75;const h=RAYT.intersectObject(K.m,false);const q=h.length?h[0].distance:.2;r[k]=Math.min(.42,q);x+=dx*r[k];z+=dz*r[k];n++;}if(!pass){const mx=x/n*1.5,mz=z/n*1.5,l=Math.hypot(mx,mz),s=l>.07?.07/l:1;cc[0]+=mx*s;cc[1]+=mz*s;}}
 /* where a branch goes off, the trunk doesn't jump out */const b=i?row(K,i-1).r:null;const o=r.slice();if(b)for(let k=0;k<NA;k++)o[k]=Math.min(r[k],b[k]+.05);return K.rows[i]={c:cc,r:o};};
const barkAt=(K,h,a,o)=>{const u=Math.max(0,(h-.08)/DH),i=Math.floor(u),t=u-i,A=row(K,i),B=row(K,i+1),q=((a/(2*PI))%1+1)%1*NA,k=Math.floor(q)%NA,l=(k+1)%NA,s=q-Math.floor(q),r=mix(mix(A.r[k],A.r[l],s),mix(B.r[k],B.r[l],s),t);return o.set(mix(A.c[0],B.c[0],t)+sin(a)*r,h,mix(A.c[1],B.c[1],t)+cos(a)*r);};
const treeOf=(key,rec)=>{const o=objs.items.get(key);if(!o||!MODEL.ctree||!CT_T||rec.cut&&ctSize(rec)<.9)return null;const sp=o.userData.ct||ctSpec(rec,CTW.look);o.updateWorldMatrix(true,false);const M=o.matrixWorld.clone().multiply(new THREE.Matrix4().makeScale(sp.sc,sp.sc,sp.sc));return{key,rec,o,M,v:sp.v,sc:sp.sc,top:CROWN[sp.v]};};
const CROWN=[2.35,2.15,1.80,2.25,2.35];/* so high it's among the leaves */
/* put it on the bark: p, u, f from A.tree */
const onBark=(A,dh=0,da=0)=>{const Q=A.tree,K=ANK.trunk(Q.v);barkAt(K,Q.h,Q.a,_a);barkAt(K,Q.h+.05,Q.a,_b);barkAt(K,Q.h,Q.a+.12,_c);_b.sub(_a);_c.sub(_a);_d.crossVectors(_c,_b).normalize();/* out */if(_d.x*sin(Q.a)+_d.z*cos(Q.a)<0)_d.negate();_a.applyMatrix4(Q.M);_d.transformDirection(Q.M);A.p.copy(_a);A.u.lerp(_d,.35).normalize();A.d.copy(A.p).normalize();A.y=A.p.length()-R;
 if(dh||da){_e.copy(_b).normalize().multiplyScalar(dh).addScaledVector(_c.normalize(),da).normalize().transformDirection(Q.M);_e.addScaledVector(A.u,-_e.dot(A.u)).normalize();if(A.f.dot(_e)<-.9)A.f.addScaledVector(_c.transformDirection(Q.M),.3);A.f.lerp(_e,.3);}A.f.addScaledVector(A.u,-A.f.dot(A.u)).normalize();};
const trees=()=>itemsNear('anpine',r=>(r.type==='pine'||r.type==='gtree')&&!r.lot&&!r.bp,1500);
/* the nearest good trees round d: [distance, key, rec], a to b metres off */
const treesBy=(d,a,b,n=5)=>{const L=[],I=trees(),l=1-cos(b/R);for(let i=0;i<I.k.length;i++){const p=I.r[i].p,q=1-(p[0]*d.x+p[1]*d.y+p[2]*d.z);if(q>l)continue;const m=Math.acos(1-q)*R;if(m<a)continue;L.push([m,I.k[i],I.r[i]]);}L.sort((x,y)=>x[0]-y[0]);return L.slice(0,n);};ANK.treesBy=treesBy;
/* a bush with ripe berries near (12q7b): a free place at its edge and the bush; they only nibble at it, the player's berries stay */
const bushBy=(A,m=7)=>{const W=itemsNear('anbb',r=>r.type==='wplant'&&!r.lot&&!r.bp&&!!brWhen(r),4000);let b=null,bd=m/R;for(const q of W.r){const d=Math.hypot(q.p[0]-A.d.x,q.p[1]-A.d.y,q.p[2]-A.d.z);if(d<bd&&d>.2/R){const w=brWhen(q);if(w==='r'||w==='w'){bd=d;b=q;}}}if(!b)return null;const c=V().set(...b.p).normalize(),t=ANK.tang(V().copy(A.d),c).clone();for(const a of[0,.7,-.7,1.5,-1.5])for(const l of[.34,.46,.60]){const p=ANK.off(c,t.clone().applyAxisAngle(c,a),l);if(ANK.free(p,A))return{p,c:c.multiplyScalar(R+groundH(c)+.2)};}return null;};
const toBush=A=>{const b=bushBy(A);if(!b)return false;ANK.go(A,b.p,null,{r:.05});ANK.do(A,'berry',{at:b.c});if(Math.random()<.6)ANK.do(A,'berry',{at:b.c});return true;};
/* ================= the squirrel ================= */
const LIKE_SQ=['fcorn','fwheat','fstraw','fberry','fapple','fpumpkin','fcarrot','fcocoa','fbeans','appleseed','food'];
const sqGo=(A,T,h,fn)=>{/* to a tree, a leap onto it, up to h */const Q=treeOf(T[1],T[2]);if(!Q)return false;const c=V().set(...T[2].p).normalize(),t=ANK.tang(V().copy(A.d),c).clone(),b=ANK.off(c,t,.62);if(!ANK.free(b,A)){let ok=false;for(let i=1;i<8&&!ok;i++){t.applyAxisAngle(c,.8);ANK.off(c,t,.62,b);ok=ANK.free(b,A);}if(!ok)return false;}
 const run=A.md==='flee';ANK.go(A,b,run?A.K.rn:null,{r:.16,fast:run});ANK.fn(A,A=>{/* the side it's on */const lc=_a.copy(A.p).applyMatrix4(new THREE.Matrix4().copy(Q.M).invert());Q.a=Math.atan2(lc.x,lc.z);Q.h=.40;const w=barkAt(ANK.trunk(Q.v),Q.h,Q.a,V()).applyMatrix4(Q.M),u=V().copy(w).sub(V().copy(c).multiplyScalar(w.dot(c))).normalize();A.q.unshift({k:'fly',b:w,u,h:.10,T:.26,f:c.clone(),end:A=>{A.tree=Q;A.air=0;A.u.copy(u);ANK.snd('wlBark',A.p,.16,2.2,12);}},{k:'climb',h,sp:run?2.6:1.1,end:fn});});return true;};
const sqDown=(A,fn)=>{A.q.push({k:'climb',h:.42,sp:.9,da:rnd(1.5,-1.5)});ANK.fn(A,A=>{const Q=A.tree;if(!Q)return;const c=V().set(...Q.rec.p).normalize(),t=ANK.tang(V().copy(A.d),c).clone();let b=null;for(let i=0;i<8&&!b;i++){const q=ANK.off(c,t,.95);if(ANK.free(q,A))b=q;t.applyAxisAngle(c,.8);}if(!b){A.q.push({k:'climb',h:1.2,sp:1});return;}const y=groundH(b);A.tree=null;A.air=1;A.q.unshift({k:'fly',b:b.clone().multiplyScalar(R+y),h:.16,T:.34,f:t.clone(),end:fn});});};
const S_ACTS={
 alert:{po:'sit',dur:[1,2.2],f(P,t,k){P.h[0]=-.16*k;P.bp-=.10*k;P.ear=.25*k;P.tf=k*up(.2,.3,.4,.6,t%1.3);}},
 beg:{po:'sit',dur:[1.4,2.6],f(P,t,k){P.bp-=.14*k;P.lift=.012*k;P.h[0]=-.20*k+.05*k*sin(t*7);P.paw=.5*k+.2*k*sin(t*6);P.h[2]=.22*k*sin(t*2.1);P.ear=.3*k;}},
 sniff:{po:'stand',dur:[1.4,2.8],f(P,t,k,A){P.bp+=.20*k;P.h[0]+=(.50+.10*sin(t*9))*k;P.h[1]+=.45*k*sin(t*1.9);P.tf=.3*k*Math.max(0,sin(t*2.3));P.wig=k;}},
 dig:{po:'stand',dur:[1.6,2.4],tick(A,t,dt){A.dg=(A.dg||0)-dt;if(A.dg<=0&&t>.3){A.dg=.16;ANK.bits(ANK.at(A,'Head',[0,.05,.20],_e),A.u,[EARTH,0x4a321c,0x7a9a44],2,.55,.008,1.2);if(Math.random()<.35)ANK.snd('wlGrass',A.p,.10,1.9,8);}},f(P,t,k){P.bp+=.30*k;P.h[0]+=.35*k;const s=sin(t*24);P.l[0]+=(.020*s-.004)*k;P.l[4]+=(.020*-s-.004)*k;P.l[1]+=.014*Math.max(0,cos(t*24))*k;P.l[5]+=.014*Math.max(0,-cos(t*24))*k;P.tf=.3*k*Math.abs(sin(t*6));}},
 bury:{po:'stand',dur:[2.6,3.2],deep:1,tick(A,t,dt){if(t<1.1)S_ACTS.dig.tick(A,t,dt);if(t>1.15&&A.prId)ANK.prop(A,null);},f(P,t,k){if(t<1.1){S_ACTS.dig.f(P,t,k);return;}const d=up(1.1,1.3,1.5,1.75,t),p=sm(1.7,1.9,t)*Math.max(0,sin(t*17))*k,q=sm(1.7,1.9,t)*Math.max(0,-sin(t*17))*k;P.bp+=(.34+.12*d)*k;P.h[0]+=(.30+.5*d)*k;P.l[0]+=.020*k;P.l[4]+=.020*k;P.l[1]+=.022*p;P.l[5]+=.022*q;}},
 nibble:{po:'sit',dur:[4.5,8],deep:1,in:3,tick(A,t,dt,s){if(!A.prId)ANK.prop(A,'nut');A.nb=cl(1-t/s.dur*1.02);A.cr=(A.cr||0)-dt;if(A.cr<=0&&A.a.k>.8){A.cr=rnd(.6,.2);ANK.bits(ANK.at(A,'Jaw',[0,.168,.168],_e),A.u,[0x8a5a2a,0xe8c890,0x6a4420],1,.25,.0045,1.5);if(Math.random()<.4)ANK.snd('wlCrack',A.p,.05,2.6,7);}if(t>s.dur-.08)ANK.prop(A,null);},f(P,t,k){const c=(t%2.6)<1.9?1:0;P.paw=k;P.h[0]+=.20*k+.05*c*k*sin(t*21);P.jaw=(.10+.12*Math.abs(sin(t*21)))*k*c;P.ck=k;P.trn=k*(c?0:sin(t*9));P.h[1]*=1-.8*k;P.tf=.2*k*Math.max(0,sin(t*1.7));}},
 wash:{po:'sit',dur:[2.6,4],deep:1,f(P,t,k){const c=t*8.5,s=Math.sin(c),o=.5+.5*s;P.paw=k*1.0;P.pwy=k*(.052*o-.004);P.pwz=-k*.018*o;P.bp+=.22*k;P.h[0]+=(.80-.45*o)*k;P.h[2]+=.12*k*sin(t*4.2);P.lid=.85*k*(o>.35?1:.5);P.ear=-.5*k*o;P.h[1]*=1-k;}},
 tail:{po:'sit',dur:[2.6,3.8],deep:1,f(P,t,k){P.tw=1.35*k;P.paw=.8*k;P.pwy=-.014*k*(1+sin(t*7));P.pwz=.014*k;P.h[1]=-.55*k;P.h[0]=(.42+.14*sin(t*7))*k;P.jaw=.1*k*Math.abs(sin(t*15));P.lid=.35*k;}},
 scratch:{po:'sit',dur:[1.5,2.4],f(P,t,k){P.hl=k;P.hlp=t*30;P.h[2]+=.42*k;P.h[1]+=.35*k;P.lid=.8*k;P.br+=.16*k;}},
 stretch:{po:'stand',dur:[2.2,2.8],f(P,t,k){const a=up(0,.6,1.3,1.8,t)*k;P.bp+=.42*a;P.h[0]-=.55*a;P.l[0]+=.042*a;P.l[4]+=.042*a;P.jaw=.55*up(.5,.8,1.1,1.5,t)*k;P.lid=.9*a;P.tl=.5*a;P.by-=.012*a;const b=up(1.7,2.0,2.3,2.7,t)*k;P.l[2]-=.040*b;}},
 drink:{po:'stand',dur:[2.4,4],deep:1,tick(A,t,dt){A.dk=(A.dk||0)-dt;if(A.dk<=0&&A.a.k>.8){A.dk=.45;ANK.off(A.d,A.f,.20,_e);if(ANK.wd(_e)<.05)ANK.ring(_e,.10,.8);}A.thirst=0;},f(P,t,k){P.bp+=.42*k;P.by-=.014*k;P.h[0]+=(.52+.03*sin(t*15))*k;P.jaw=.12*k*Math.abs(sin(t*15));P.h[1]*=1-k;}},
 flick:{any:1,dur:[1.2,2],f(P,t,k){P.tf=k*Math.abs(sin(t*13));P.h[0]-=.12*k;P.ear=.35*k;P.jaw=.16*k*Math.max(0,sin(t*13));}},
 flop:{po:'lie',dur:[7,14],deep:1,f(P,t,k){P.l[2]-=.055*k;P.l[6]-=.055*k;P.l[0]+=.040*k;P.l[4]+=.040*k;P.h[0]+=.18*k;P.lid=k*(.55+.35*sin(t*.7));P.tl=.75*k;P.h[1]*=1-.7*k;}},
 look:{any:1,dur:[1.2,2.6],f(P,t,k){P.h[1]+=.55*k*sin(t*1.3);P.ear=.15*k;}},
 berry:{po:'sit',dur:[3.6,4.6],deep:1,in:3,tick(A,t,dt,s){if(t>.75&&!A.prId&&t<s.dur-.5)ANK.prop(A,'berry');A.nb=cl(1.25-t/s.dur*1.1);if(t>s.dur-.4&&A.prId){ANK.prop(A,null);A.hung=0;}},f(P,t,k){const r=up(.05,.45,.6,.95,t);P.lift=.010*r*k;P.bp+=(-.12+.18*r)*k;P.h[0]-=.30*r*k;P.paw=k*(1-r)+.55*r*k;P.pwz=.040*r*k;P.pwy=.030*r*k;const c=t>1?1:0;P.jaw=.2*Math.abs(sin(t*18))*c*k;P.ck=.8*c*k;P.h[0]+=.05*c*sin(t*18)*k;}},
 hand:{po:'sit',dur:[3.4,3.4],deep:1,in:3,tick(A,t){if(t>.55&&!A.prId&&t<3.1)ANK.prop(A,'bite');A.nb=cl(1.15-t/3.3);if(t>3.15&&A.prId)ANK.prop(A,null);},f(P,t,k){const r=up(.05,.35,.5,.7,t);P.bp+=(-.10+.30*r)*k;P.paw=k*(1-r)+k*r*.3;P.pwz=.050*r*k;P.pwy=.012*r*k;const c=t>.8?1:0;P.jaw=.18*Math.abs(sin(t*20))*c*k;P.h[0]+=(.10+.05*c*sin(t*20))*k;P.ck=c*k;}}};
const SQ=ANK.kind('squirrel',{name:'Squirrel',shape:ANK.SH.squirrel,so:{coarse:1.6},max:4,r:.11,eye:.20,sp:.75,rn:2.6,st:.10,turn:7,acc:9,hop:{len:.24,up:.045,du:.40,rl:.46,ru:.085},po:['stand','sit','lie'],pos:4.6,lot:2.2,fl:4.0,nr:9,my:1.2,hs:14,tints:[[1,1,1],[.88,.80,.80],[1.08,1.12,1.10]],
 eats:LIKE_SQ,mouth:['Jaw',[0,.158,.186]],near:.85,bites:4,acts:S_ACTS,bold:1,
 init(A){A.P={bp:0,by:0,br:0,h:[0,0,0],paw:0,pwy:0,pwz:0,trn:0,jaw:0,ck:0,lid:0,ear:0,tf:0,tl:0,tw:0,hl:0,hlp:0,lift:0,wig:0,l:[0,0,0,0,0,0,0,0]};A.nb=1;},
 pose(B,P,A,dt){const w=A.w,si=ss(0,1,w.sit),li=ss(0,1,w.lie),x=A.hop,run=ss(SQ.sp*1.2,SQ.rn*.8,A.v),mv=A.v>.02?1:0,air=x>0?sin(PI*x):0,br=sin(A.br*7)*.5;
  /* leaping: gathered on the ground, long in the air, front feet first down */const gat=mv&&!x?sin(PI*cl((A.ph%1)/.4)):0,rn=mv*(.35+.65*run),pitch=air?(-.42*cos(PI*x))*rn:0;
  B.t('Body',0,-.014*gat*rn-.012*si-.062*li+P.by+.0012*br,.0);B.r('Body',-1.02*si+pitch+P.bp*(1-.4*si),0,P.br);B.r('Chest',.20*si+.10*pitch,.15*A.hy*si,0);
  B.r('Head',.70*si-pitch*.75+P.h[0]+A.hp*.8,(A.hy*(.80)+P.h[1])*1,P.h[2]-.12*A.hy*si);B.r('Jaw',P.jaw,0,0);if(P.wig)B.t('Head',0,.0015*sin(A.br*42)*P.wig,0);for(const[s,k]of[[1,'L'],[-1,'R']])B.r('Ear'+k,-.5*run*mv-P.ear*.4+.10*cl(A.ear*s),A.ear*.35,-s*(.05+.12*P.ear));
  /* the tail hangs behind the leaps, lies over the back when it sits */const f=P.tf,wv=sin(A.br*2.1)*.06,lag=air?cos(PI*x)*.30*rn:0;B.r('Tail',1.0*si-(.95*run+.30*(1-run))*mv+lag+.25*f-.55*P.tl-1.0*li*.4,P.tw*.9,.35*P.tw+wv);B.r('Tail2',.05*si-(.75*run)*mv+lag*.8+.35*f-.45*P.tl+wv,P.tw*.5,wv);B.r('Tail3',.18*si-.45*run*mv+lag*.7-.55*f-.5*P.tl,P.tw*.4,wv*1.5);B.r('Tail4',.10*si-.35*run*mv-.8*f+.12*sin(A.br*1.3)-.4*P.tl,0,0);
  const L=P.l,ry=-.026*0;for(let i=0;i<4;i++){const fr=i%2===0,s=i<2?1:-1;let dz=L[i*2],dy=L[i*2+1],dx=0,pt=0;if(mv){if(fr){dz+=rn*(x?.050*cos(PI*x)*-1+.055*sin(PI*x):-.010);dy+=air*.020*rn;pt+=.6*air*rn;}else{dz+=rn*(x?-.075*sin(PI*Math.min(1,x*1.5))*(x<.66?1:0)+.045*ss(.55,1,x)*sin(PI*x):.012*gat);dy+=air*.022*rn;pt+=.9*(x>0&&x<.5?1-x*2:0)*rn;}}
   if(li){dy+=0;dx+=s*.018*li;}if(!fr&&P.hl&&i===1){dz+=(.080+.010*sin(P.hlp))*P.hl;dy+=(.118+.016*sin(P.hlp))*P.hl;dx+=.006*P.hl;pt=-1.2*P.hl;}
   if(fr&&si>0){/* paws: before the chest, or at the mouth */const h=P.paw;JW(B);ANK.in(B,'Chest',[s*.020,.112,.098],_a);ANK.in(B,'Jaw',[s*(.0125+.004*P.trn*s),.158+P.pwy,.172+P.pwz],_b);_a.lerp(_b,cl(h));const F=B.K.legs[i].f;dz=mix(dz,_a.z-F[2],si);dy=mix(dy,_a.y-F[1],si);dx=mix(dx,_a.x-F[0],si);pt=mix(pt,-.9-.9*cl(h),si);}
   B.leg(i,dz,dy,dx,pt);}
  B.s('Jaw',1+.35*P.ck);lids(B,A,P,dt);},
 held(A){if(A.pr&&A.prId!=='fly')ANK.hold(A,'Jaw',[0,.158,.186],(A.prId==='nut'?1.05:1)*(.35+.65*(A.nb??1)),.4*A.P.trn,0,1.2+A.P.trn);},
 steps:{climb(A,s,dt){const Q=A.tree;if(!Q){A.s=null;return;}if(!state.items[Q.key]||Q.rec.cut&&ctSize(Q.rec)<.9){/* felled under it */A.tree=null;A.y=groundH(A.d);A.s=null;return;}if(s.a==null){s.a=Q.a+(s.da??(s.spiral?s.spiral:rnd(1.2,-1.2)));s.h0=Q.h;s.a0=Q.a;s.L=Math.max(.2,Math.hypot(s.h-Q.h,(s.a-Q.a)*.24));s.x=0;}
   /* in rushes, with a stop to look in between */const flee=A.md==='flee'||s.sp>2;s.w=(s.w||0)-dt;if(!flee&&s.w<-.55-.4*sin(A.sd+s.t)){s.w=rnd(1.0,.25);A.v=0;}const go=flee||s.w<=0;s.v=(s.v||0)+((go?s.sp:0)-(s.v||0))*Math.min(1,dt*12);s.x=Math.min(1,s.x+s.v*dt/s.L);const h0=Q.h,a0=Q.a;Q.h=mix(s.h0,s.h,s.x);Q.a=mix(s.a0,s.a,s.x);A.ph+=s.v*dt/.20;const c=A.ph%1;A.hop=s.v>.1?cl((c-.35)/.65):0;A.hy1=.016*sin(PI*A.hop);A.v2=s.v;onBark(A,(s.h-s.h0)||.001,(s.a-s.a0)*.24);A.hid=Q.h>Q.top+.12;if(s.v>.6&&Math.random()<dt*5)ANK.snd('wlBark',A.p,.07,2.6,9);if(s.x>=1){A.s=null;A.hop=0;A.hy1=0;s.end&&s.end(A);}}},
 tick(A){if(A.tree){if(!state.items[A.tree.key]){A.tree=null;A.hid=0;A.d.copy(A.p).normalize();A.gy=null;}else if(!A.s||A.s.k!=='climb')onBark(A);}},
 flee(A){const T=treesBy(A.d,0,9,4);if(A.tree){const Q=A.tree;/* round to the far side and up */const l=_a.copy(LIV.you.p).applyMatrix4(new THREE.Matrix4().copy(Q.M).invert()),aw=Math.atan2(l.x,l.z)+PI,da=((aw-Q.a+PI)%(2*PI)+2*PI)%(2*PI)-PI;A.q.push({k:'climb',h:Math.min(Q.top-.1,Math.max(Q.h+.6,1.4)),da:da,sp:2.6});ANK.do(A,'flick');return;}
  /* the tree must not lie behind you */const Y=LIV.you;for(const t of T){const c=_a.set(...t[2].p);if(c.distanceTo(Y.d)*R<Math.min(1.5,A.dist*.8))continue;if(sqGo(A,t,1.5+rnd(.3),B=>{B.q.unshift({k:'do',id:'flick',dur:1.6,t:0});}))return;}
  away(A,Y,5);},
 after(A){ANK.do(A,'wash');},
 think(A){const n=ANK.night(A.d),wet=ANK.wet(),P=A.K;
  if(A.tree){const Q=A.tree;if(A.hid||Q.h>Q.top){if(A.leave){ANK.drop(A);return;}if(n||wet){A.wt=3;return;}if(Math.random()<.5){A.wt=rnd(6,1.5);return;}sqDown(A);return;}
   if(n||wet||A.leave){A.q.push({k:'climb',h:Q.top+.3,sp:1.4});return;}
   const w=ANK.pick(A,[[2,'look'],[2,'flick'],[3,'move'],[A.dist>A.fr+1?4:.6,'down'],[1.5,'nib'],[.5,'up']]);if(w==='look')ANK.do(A,'look');else if(w==='flick')ANK.do(A,'flick');else if(w==='move')A.q.push({k:'climb',h:cl(Q.h+rnd(.7,-.7),.4,Q.top-.15),da:rnd(2.4,-2.4),sp:rnd(1.8,.8)});else if(w==='down')sqDown(A);else if(w==='up')A.q.push({k:'climb',h:Q.top+.3,sp:1.4});else ANK.do(A,'look',{dur:1});return;}
  if(n||wet||A.leave){const T=treesBy(A.d,0,14,4);for(const t of T)if(sqGo(A,t,2.7))return;A.leave=1;away(A,LIV.you,8);return;}
  /* playing: round and round a trunk, one after the other */if(Math.random()<.16){const O=ANK.L.find(O=>O!==A&&O.K===A.K&&!O.tree&&O.md==='calm'&&!O.leave&&O.d.distanceTo(A.d)*R<7);const T=O&&treesBy(A.d,.5,8,2)[0];if(T){let s=rnd()<.5?1:-1;for(const[X,l]of[[A,0],[O,.45]]){ANK.stop(X);X.md='calm';const run=X.md;X.md='flee';const ok=sqGo(X,T,.8);X.md=run;if(ok){if(l)X.q.unshift({k:'do',id:'alert',dur:.5});X.q.push({k:'climb',h:1.5,da:s*7,sp:2.4},{k:'climb',h:.7,da:s*7,sp:2.4},{k:'climb',h:1.6,da:-s*5,sp:2.4});ANK.do(X,'flick');}}return;}}
  const sh=A.thirst>.7&&!ANK.ice()?ANK.shore(A.d,.05,10):null;if(sh&&ANK.free(sh,A)){ANK.go(A,sh);ANK.do(A,'drink',{at:ANK.off(sh,ANK.wetward(sh),1).multiplyScalar(R)});ANK.do(A,'alert');return;}
  const w=ANK.pick(A,[[4*A.hung+1,'food'],[2,'wander'],[1.2,'wash'],[1,'tail'],[.8,'scratch'],[.6,'stretch'],[1.6,'alert'],[sunDir.dot(A.d)>.55&&season()?.key==='summer'?1.2:0,'flop'],[1.4,'tree'],[1.5,'bush']]);
  if(w==='bush'){if(!toBush(A))ANK.do(A,'alert');}
  else if(w==='food'){const p=ANK.spot(A,A.d,.5,2.6);if(!p)return;ANK.go(A,p);ANK.do(A,'sniff');ANK.do(A,'dig');const eat=Math.random()<.72;ANK.do(A,eat?'nibble':'bury',{fn:A=>{ANK.prop(A,'nut');A.nb=1;A.hung=eat?0:A.hung;}});if(eat)ANK.do(A,Math.random()<.5?'wash':'alert');}
  else if(w==='wander'){let d=A.d;for(let i=0;i<2+rnd(2);i++){const p=ANK.spot(A,d,.6,2.4);if(!p)break;ANK.go(A,p);d=p;if(Math.random()<.6)ANK.do(A,Math.random()<.5?'alert':'sniff',{dur:rnd(1.4,.6)});}}
  else if(w==='tree'){const T=treesBy(A.d,0,8,3);if(T.length)sqGo(A,T[Math.floor(rnd(T.length))],rnd(1.7,.9));}
  else if(w)ANK.do(A,w);}});
const JW=(B)=>{ANK_up(B,'Chest');ANK_up(B,'Jaw');};
const ANK_up=(B,n)=>{const i=B.ix[n];if(i!=null)B.upTo(i);};
/* away from you, as far as it goes, in one or two goes */
const away=(A,Y,m=4,sp)=>{ANK.tang(_a.copy(A.d).sub(Y.d&&Y.on?Y.d:A.d).add(_b.copy(A.f).multiplyScalar(.02)),A.d);const w=_a.clone();for(const l of[m,m*.6,m*.3])for(const a of[0,.6,-.6,1.2,-1.2]){const o=ANK.off(A.d,w.clone().applyAxisAngle(A.d,a),l);if(ANK.free(o,A)){ANK.go(A,o,sp??A.K.rn,{fast:1,r:.25});return o;}}return null;};ANK.away=away;
/* ================= the hedgehog ================= */
const LIKE_HH=['fbeef','fpork','fapple','fberry','fegg','ffish','fbanana','fcheese','fpumpkin','fturkey','fpepp'];
const H_ACTS={
 alert:{po:'stand',dur:[1.2,2.4],f(P,t,k){P.h[0]-=.30*k;P.nz+=k;P.fr=.45*k;P.bp-=.06*k;}},
 beg:{po:'stand',dur:[1.4,2.4],f(P,t,k){P.h[0]-=(.38+.06*sin(t*5))*k;P.nz+=k*1.3;P.bp-=.14*k;P.l[1]+=.022*k*Math.max(0,sin(t*2));}},
 root:{po:'stand',dur:[2,3.6],tick(A,t,dt){A.dg=(A.dg||0)-dt;if(A.dg<=0&&A.a.k>.7){A.dg=rnd(.7,.3);ANK.bits(ANK.at(A,'Nose',[0,.05,.19],_e),A.u,[0x8a7a3a,0xa8682a,EARTH],2,.45,.007,1.3);ANK.snd('wlGrass',A.p,.07,1.6,8);}},f(P,t,k){P.bp+=.16*k;P.h[0]+=(.30+.16*sin(t*5.5))*k;P.h[1]+=.40*k*sin(t*2.1);P.nz+=k*1.4;}},
 eat:{po:'stand',dur:[3,4.4],deep:1,tick(A,t,dt,s){A.nb=t<.5?1:cl(1-(t-.5)/(s.dur-1));A.cr=(A.cr||0)-dt;if(A.cr<=0&&t>.6&&A.a.k>.8){A.cr=.42;ANK.snd('wlChew',A.p,.05,2.3,7);ANK.bits(ANK.at(A,'Jaw',[0,.045,.165],_e),A.u,[0x1e2a4a,0x3a2a20],1,.25,.004,1.4);}if(t>s.dur-.3)ANK.prop(A,null);},f(P,t,k){const g=up(.05,.35,.45,.8,t);P.h[0]+=(.34*g-.10*(1-g)+.05*sin(t*15))*k;P.jaw=(g*.5+(t>.6?.30*Math.abs(sin(t*7.5)):0))*k;P.bp+=.12*g*k;P.nz+=k*.5;P.lid=.35*k*(t>.8?1:0);}},
 berry:{po:'stand',dur:[3,4],deep:1,tick(A,t,dt,s){if(t>.7&&!A.prId&&t<s.dur-.5)ANK.prop(A,'berry');A.nb=cl(1.3-t/s.dur*1.2);if(t>s.dur-.4&&A.prId){ANK.prop(A,null);A.hung=0;}if(t>1&&Math.floor(t/.45)!==Math.floor((t-dt)/.45))ANK.snd('wlChew',A.p,.05,2.4,7);},f(P,t,k){const g=up(.1,.5,.65,1,t);P.bp-=.16*g*k;P.h[0]-=(.42*g-.10*(1-g))*k;P.jaw=(.55*g+(t>1?.3*Math.abs(sin(t*7)):0))*k;P.nz+=k;P.l[1]+=.014*g*k;}},
 drink:{po:'stand',dur:[2.6,4.2],deep:1,tick(A,t,dt){A.thirst=0;A.dk=(A.dk||0)-dt;if(A.dk<=0&&A.a.k>.8){A.dk=.5;ANK.off(A.d,A.f,.20,_e);if(ANK.wd(_e)<.05)ANK.ring(_e,.10,.8);}},f(P,t,k){P.bp+=.16*k;P.h[0]+=(.24+.05*sin(t*13))*k;P.jaw=.18*k*Math.abs(sin(t*13));P.h[1]*=1-k;}},
 scratch:{po:'stand',dur:[1.8,2.8],f(P,t,k){P.hl=k;P.hlp=t*25;P.br+=.24*k;P.h[2]+=.35*k;P.h[1]+=.30*k;P.lid=.8*k;P.fr=.3*k*Math.abs(sin(t*25));}},
 stretch:{po:'stand',dur:[2.4,3],f(P,t,k){const a=up(0,.7,1.4,2,t)*k;P.bp-=.10*a;P.h[0]-=.35*a;P.l[2]-=.045*a;P.l[6]-=.030*a;P.l[0]+=.030*a;P.jaw=.9*up(.5,.9,1.3,1.7,t)*k;P.lid=.95*a;P.len=.12*a;}},
 shake:{po:'stand',dur:[1.1,1.3],f(P,t,k){P.br+=.30*sin(t*38)*k*up(0,.15,.7,1.1,t);P.h[2]-=.4*sin(t*38-1)*k*up(0,.15,.7,1.1,t);P.fr=.8*k;}},
 anoint:{po:'stand',dur:[2.8,3.8],f(P,t,k){const l=.5+.5*sin(t*3.2);P.h[1]=1.05*k;P.h[0]=(-.10+.25*l)*k;P.jaw=.4*l*k;P.br-=.12*k;P.byw=.20*k;P.fr=.5*k;}},
 look:{any:1,dur:[1,2],f(P,t,k){P.h[1]+=.5*k*sin(t*1.7);P.nz+=k;}},
 call:{po:'stand',dur:[1,1.4],fn1:1,f(P,t,k){P.h[0]-=.2*k;P.jaw=.4*k*Math.max(0,sin(t*9));P.nz+=.6*k;}},
 ball:{po:'ball',dur:[3,6],deep:1,in:9,f(P,t,k){P.shiv=k*(t<1.4?1:.2);P.peek=k*up(2.2,2.6,3.0,3.6,t);}},
 sleep:{po:'ball',dur:[20,40],deep:1,f(P,t,k){P.lid=k;P.slp=k;}},
 hand:{po:'stand',dur:[3.4,3.4],deep:1,tick(A,t){if(t>.5&&!A.prId&&t<2.9)ANK.prop(A,'bite');A.nb=cl(1.2-t/3);if(t>3&&A.prId)ANK.prop(A,null);if(t>.8&&Math.floor(t/.42)!==Math.floor((t-.03)/.42))ANK.snd('wlChew',A.p,.05,2.3,7);},f(P,t,k){const g=up(.05,.4,.5,.8,t);P.bp-=.10*g*k;P.h[0]-=(.30*g+.05*sin(t*15))*k;P.jaw=(.5*g+(t>.8?.3*Math.abs(sin(t*7.5)):0))*k;P.nz+=k;}}};
const HH=ANK.kind('hedgehog',{name:'Hedgehog',shape:ANK.SH.hedgehog,so:{coarse:1.7},max:4,r:.13,eye:.10,sp:.34,rn:.85,st:.062,rst:.085,turn:3.4,acc:4,po:['stand','ball'],pos:3.2,lot:1.6,fl:2.6,nr:7,my:.9,hs:6,tints:[[1,1,1],[1.12,1.05,.95]],lod:6,
 eats:LIKE_HH,mouth:['Jaw',[0,.046,.178]],near:.80,bites:4,acts:H_ACTS,voice:['wlSniff',.08,2.4],
 init(A){A.P={bp:0,byw:0,br:0,h:[0,0,0],nz:0,jaw:0,lid:0,fr:0,hl:0,hlp:0,len:0,shiv:0,peek:0,slp:0,l:[0,0,0,0,0,0,0,0]};},
 pose(B,P,A,dt){const b=ss(0,1,A.w.ball),o=1-b,w=to(A,'ww',A.v>.02?1:0,dt,8),run=ss(HH.sp*1.3,HH.rn,A.v),wd=sin(A.ph*2*PI),br=sin(A.br*2.4)*(P.slp?1.6:.8),ju=A.jolt=Math.max(0,(A.jolt||0)-dt*2);
  B.t('Body',0,.006*w*Math.abs(cos(A.ph*2*PI))-.040*b+.0015*br+.03*sin(ju*PI)+.012*run*w,0);B.r('Body',P.bp+(-.05*run)*w+.25*b*(1-P.peek*.5),.07*wd*w+P.byw,(.09*wd*w+P.br)+.05*P.shiv*sin(A.br*46));B.s('Body',1+.10*b+.008*br,1+.22*b+.012*br,1-.10*b+P.len+.006*br);
  /* rolled up: head and feet tucked in, spikes on end */B.s('Coat',1+.07*b+.05*P.fr,1+.10*b+.08*P.fr,1+.02*b+.03*P.fr);B.r('Coat',.10*P.fr,0,0);const pk=P.peek*b;B.t('Coat',0,-.016*b,0);B.t('Fringe',0,-.008*b,0);B.s('Fringe',Math.max(.001,b*(1-.8*pk)));B.t('Head',0,-.022*b+.040*pk,-.078*b+.045*pk);B.r('Head',1.15*b*(1-pk)+(P.h[0]+A.hp*.8)*o+.06*wd*w,(A.hy*.9+P.h[1])*(o+.5*pk),P.h[2]*o);B.s('Head',mix(1,.55,b*(1-pk)));
  B.t('Nose',.0022*sin(A.br*31)*P.nz,.0026*sin(A.br*37)*(P.nz+.25),0);B.r('Jaw',P.jaw*.8,0,0);for(const[s,k]of[[1,'L'],[-1,'R']])B.r('Ear'+k,-.2*P.fr,A.ear*.3,-s*.2*P.fr);
  for(const[i,h]of LEG4){const q=foot(A.ph+h*.5,.62),L=P.l;let dz=q[0]*(A.stl||HH.st)*w*o+L[i*2],dy=q[1]*.020*w*o+L[i*2+1],dx=0,pt=q[1]*.5*w;const s=i<2?1:-1,fr=i%2===0;if(b){dz+=(fr?-.055:.050)*b;dy+=.050*b;dx-=s*.020*b;}if(i===1&&P.hl){dz+=(.075+.012*sin(P.hlp))*P.hl;dy+=(.052+.014*sin(P.hlp))*P.hl;dx+=.022*P.hl;pt-=.9*P.hl;}B.leg(i,dz,dy,dx,pt);if(b>.02)B.s(B.K.B[B.K.legs[i].a].n,1-.85*b);}
  lids(B,A,P,dt);},
 held(A){if(A.pr)ANK.hold(A,'Jaw',[0,.046,.178],A.sz*(.3+.7*(A.nb??1)));},
 flee(A,Y){/* rolls up when you're upon it, else it scuttles off */if(A.dist<1.5||Y.loud>.7&&A.dist<3){ANK.do(A,'ball',{fn:A=>ANK.snd('wlSniff',A.p,.07,2.2,8)});ANK.do(A,'look');}else{away(A,Y,3);ANK.do(A,'alert');}for(const O of ANK.L)if(O.mum===A){ANK.stop(O);ANK.do(O,'ball');}},
 tick(A,dt){if(A.a.id==='sleep'&&A.a.k>.8)PLAY.zz&&A.dist<9&&PLAY.zz('hh'+A.i,_e.copy(A.p).addScaledVector(A.u,.20),A.u,dt);},
 think(A){const n=ANK.night(A.d),dusk=sunDir.dot(A.d)<.22,wet=typeof WX!=='undefined'&&WX.rain>.05;
  if(A.mum){/* a young one: after its mother, in a row, nosing at everything */const M=A.mum;if(!M.on){A.mum=null;A.leave=1;return;}const D=M.d.distanceTo(A.d)*R;if(M.a.id==='sleep'){if(D>.42){ANK.go(A,ANK.off(M.d,ANK.side(M.d,A.sd),.36),.5,{r:.12});}else ANK.do(A,'sleep',{dur:6});return;}if(D>.55+.30*A.nk){const b=ANK.off(M.d,_a.copy(M.f).negate(),.30+.24*A.nk);ANK.go(A,b,Math.min(.62,.30+D*.3),{r:.12,until:A=>A.s.t>1.2});return;}ANK.do(A,ANK.pick(A,[[3,'root'],[1,'scratch'],[1,'look'],[.6,'call'],[.7,'shake']])||'look',{dur:rnd(1.8,.9)});return;}
  if(A.leave){if(A.dist>ANK.hz(.3)){ANK.drop(A);return;}if(!away(A,LIV.you,5,.5))A.leave=0;return;}
  if(!dusk&&!n){/* by day it sleeps in the grass, or under a bush */if(!A.bed){const W=itemsNear('anwp',r=>r.type==='wplant'&&!r.lot,2000);let b=null,bd=5;for(const r of W.r){const D=_a.set(...r.p).distanceTo(A.d)*R;if(D<bd){bd=D;b=r;}}A.bed=1;if(b){const p=ANK.spot(A,_a.set(...b.p).normalize().clone(),.12,.3);if(p)ANK.go(A,p);}}ANK.do(A,'sleep');return;}
  if(A.bed){A.bed=0;ANK.do(A,'stretch');ANK.do(A,'shake');return;}
  const sh=A.thirst>.6&&!ANK.ice()?ANK.shore(A.d,.05,12):null;if(sh&&ANK.free(sh,A)){ANK.go(A,sh);ANK.do(A,'drink',{at:ANK.off(sh,ANK.wetward(sh),1).multiplyScalar(R)});return;}
  const w=ANK.pick(A,[[3+3*A.hung,'food'],[2,'wander'],[1,'scratch'],[.7,'stretch'],[.6,'anoint'],[wet?2:.5,'shake'],[.9,'look'],[A.kids?1.2:0,'call'],[1.5,'bush']]);
  if(w==='bush'){if(!toBush(A))ANK.do(A,'look');}
  else if(w==='food'){const p=ANK.spot(A,A.d,.4,1.8);if(!p)return;ANK.go(A,p);ANK.do(A,'root');if(Math.random()<.65){const k=Math.random()<.5?'beetle':'worm';ANK.do(A,'eat',{fn:A=>{ANK.prop(A,k);A.hung=0;}});if(Math.random()<.3)ANK.do(A,'anoint');}}
  else if(w==='wander'){let d=A.d;for(let i=0;i<3;i++){const p=ANK.spot(A,d,.8,2.4);if(!p)break;ANK.go(A,p);d=p;if(Math.random()<.5)ANK.do(A,'look');}}
  else if(w==='call'){ANK.do(A,'call',{fn:A=>ANK.snd('wlPeep',A.p,.05,.7,8)});}
  else if(w)ANK.do(A,w);}});
/* ================= the frog ================= */
const WL=ANK.WY-.022,inW=A=>ANK.wd(A.d)<-.02;
const F_ACTS={
 alert:{dur:[1,2],f(P,t,k){P.bp-=.16*k;P.h[0]-=.05*k;}},
 croak:{po:'stand',dur:[1.6,2.6],fn(A){},tick(A,t,dt){const n=Math.floor((t-.25)/.62);if(n!==A.cn&&n>=0&&n<3&&t<A.a.dur-.4){A.cn=n;ANK.snd('wlCroak',A.p,.22,A.vc||(A.vc=rnd(1.25,.9)),20);}},f(P,t,k){const u=((t-.25)%.62)/.62,o=t>.25&&t<2.2?ss(0,.12,u)*(1-ss(.5,.95,u)):0;P.thr=(.55+.45*o)*k;P.bp-=.24*k;P.h[0]-=.06*o*k;P.jaw=.08*o*k;P.lid=.3*o*k;}},
 snap:{dur:[1.9,2.3],deep:1,tick(A,t){if(!A.prId&&t<.85)ANK.prop(A,'fly');if(t>1.0&&A.prId){ANK.prop(A,null);ANK.snd('wlGulp',A.p,.10,1.5,9);A.hung=0;}A.flyT=t;},f(P,t,k){const x=up(.86,.92,.94,1.02,t);P.tng=x;P.bp-=.10*k-.22*x;P.bz=.030*x;P.h[0]-=(.10*k)*(1-x);P.jaw=.75*up(.82,.88,1.0,1.1,t);const g=up(1.10,1.25,1.4,1.7,t);P.eye=g;P.lid=.95*g;P.thr=.25*g;}},
 wipe:{dur:[1.4,2.2],f(P,t,k){const o=Math.max(0,sin(t*6.5));P.wp=o*k;P.h[0]+=.15*o*k;P.lid=.9*o*k;}},
 gulpair:{any:1,dur:[2,5],f(P,t,k){P.pls=k;}},
 shuffle:{dur:[1,1.8],f(P,t,k){P.byw=.35*k*sin(t*4);P.l[0]=.012*sin(t*8)*k;P.l[4]=-.012*sin(t*8)*k;}},
 stretch:{dur:[2,2.8],f(P,t,k){const a=up(.1,.7,1.3,1.9,t)*k;P.l[2]-=.070*a;P.l[3]+=.012*a;P.bp+=.06*a;P.jaw=.5*up(.5,.8,1.1,1.4,t)*k;P.lid=.8*a;}},
 skin:{dur:[2.4,3.4],f(P,t,k){/* rubs its flank with a hind foot */P.sk=k;P.skp=t*9;P.lid=.6*k;}},
 float:{any:1,dur:[5,11],deep:1,f(P,t,k){P.flt=k;P.byw=.25*k*sin(t*.5);}},
 look:{any:1,dur:[1,2],f(P,t,k){P.byw=.3*k*sin(t*2);}},
 sleep:{po:'low',dur:[10,20],deep:1,f(P,t,k){P.lid=k;}},
 bask:{po:'low',dur:[6,12],f(P,t,k){P.lid=k*(.5+.2*sin(t));P.h[0]-=.12*k;}},
 beg:{dur:[1.2,2],f(P,t,k){P.bp-=.28*k;P.jaw=.10*k*Math.max(0,sin(t*5));}},
 hand:{dur:[2.6,2.6],deep:1,tick(A,t){},f(P,t,k){const x=up(.6,.67,.70,.80,t);P.tng=x*.8;P.bp-=.28*k-.15*x;P.jaw=.8*up(.55,.62,.8,.95,t);const g=up(1,1.2,1.4,1.7,t)+up(1.8,1.95,2.1,2.3,t);P.eye=g;P.lid=.95*g;P.thr=.3*g;}}};
const FG=ANK.kind('frog',{name:'Frog',shape:ANK.SH.frog,so:{coarse:1.5},max:4,r:.07,eye:.08,sp:.65,rn:1.7,st:.1,turn:5,acc:9,hop:{len:.42,up:.12,du:.62,rl:.85,ru:.26},wade:3,shore:3.5,lot:2,po:['stand','low'],pos:3,fl:2.7,nr:6,my:.25,hs:6,tints:[[1,1,1],[1.12,1.02,.62],[.72,.86,.80]],lod:4,brave:0,
 eats:['ffish','fprawn','fbeef'],mouth:['Head',[0,.054,.075]],near:.85,bites:1,acts:F_ACTS,voice:['wlCroak',.25,1.5],
 ground:A=>{const w=ANK.wd(A.d);A.wd=w;return w<-.02?WL:Math.max(groundH(A.d),WL);},
 init(A){A.P={bp:0,bz:0,byw:0,h:[0,0,0],thr:0,pls:0,tng:0,jaw:0,lid:0,eye:0,wp:0,sk:0,skp:0,flt:0,l:[0,0,0,0,0,0,0,0]};A.cn=-1;},
 pose(B,P,A,dt){const sw=to(A,'sw',inW(A)&&!A.air?1:0,dt,9),x=A.air?cl(A.fu||0):A.hop,mv=A.v>.02||A.air?1:0,c=A.ph%1,air=A.air?1:x>0?sin(PI*x):0,low=ss(0,1,A.w.low),pr=sin(A.br*9)*.5+.5,crouch=mv&&!x?ss(.35,1,c/.62):0;
  const st=mv*(x>0||A.air?(x<.55?ss(0,.12,x):1-ss(.55,.95,x)):0),kick=sw*(A.v>.05?(x>0?1-ss(0,.35,x)+ss(.7,1,x)*0:ss(.2,.9,c/.62)*0):0),ext=sw?(x>0?ss(0,.25,x)*(1-ss(.65,1,x)):0):st;
  B.t('Body',0,-.016*low-.010*crouch*(1-sw)-.012*sw+.004*sin(A.br*1.7)*sw,P.bz);B.r('Body',(air&&!sw?-.40*cos(PI*x)*(A.air?1.6:1)*mv:0)+P.bp*(1-sw)-.20*sw*(1-ext)-.02,P.byw,0);
  B.r('Head',P.h[0]+A.hp*.25-.12*sw,A.hy*.55,0);B.r('Jaw',P.jaw*.8,0,0);const th=.42+.10*pr*(1+P.pls)+.72*P.thr;B.s('Throat',Math.min(1.2,th),Math.min(1.15,th*.95),Math.min(1.2,th));B.t('Throat',0,-.010*P.thr,.010*P.thr);B.s('Tongue',Math.max(.001,ss(0,.1,P.tng)),Math.max(.001,ss(0,.1,P.tng)),.001+P.tng*4.2);
  for(const[s,k]of[[1,'L'],[-1,'R']]){const e=Math.max(blink(A,k==='L'?dt:0),P.lid);B.t('Eye'+k,0,-.013*P.eye-.006*e,0);B.r('Eye'+k,A.hp*.3,A.ey*.22,0);B.s('Lid'+k,e>.03?1:0,Math.max(.001,e),e>.03?1:0);}
  for(let i=0;i<4;i++){const fr=i%2===0,s=i<2?1:-1,L=P.l;let dz=L[i*2],dy=L[i*2+1],dx=0,pt=0;if(fr){dz+=ext*(sw?-.055:-.045)+(x>.7&&!sw?.045*ss(.7,.95,x):0);dy+=(sw?.020:0)+(st&&!sw?.030*air:0);pt+=ext*1.3;if(P.wp&&s>0){dz-=.004*P.wp;dy+=.085*P.wp;dx-=.012*P.wp;pt-=1.6*P.wp;}if(P.flt){dx+=s*.022*P.flt;dy+=.016*P.flt;}}
   else{dz-=ext*(sw?.105:.115);dy+=sw?.012*ext+.004:.020*ext;dx-=s*(sw?.045:.022)*ext;pt+=(sw?1.35:.95)*ext;if(P.sk&&s>0){dz+=(.022+.016*sin(P.skp))*P.sk;dy+=(.014+.008*cos(P.skp))*P.sk;dx-=.008*P.sk;}if(P.flt){dz-=.060*P.flt;dx+=s*.010*P.flt;dy-=.018*P.flt;}}
   B.leg(i,dz,dy,dx,pt);}},
 held(A,dt){if(A.pr&&A.prId==='fly'){const t=A.flyT||0,k=ss(0,.75,t),q=ss(.90,1.0,t),m=A.pr;ANK.at(A,'Head',[.10*sin(t*7)*(1-k),.085+.10*(1-k)+.018*sin(t*19),.20+.10*(1-k)*cos(t*5)],m.position);if(q>0)m.position.lerp(ANK.at(A,'Head',[0,.054,.075],_b),q);m.quaternion.setFromRotationMatrix(A.mx);m.visible=true;m.scale.setScalar(1.3);}},
 tick(A,dt){const k=A.s?A.s.k:A.q[0]&&A.q[0].k;if(k!=='dive'&&k!=='rise'&&(A.lift||A.hid)){/* somebody broke off its dive */A.hid=0;A.lift=Math.min(0,A.lift+dt*.4);}/* the plop, and rings while it swims */const w=inW(A);if(w!==A.was){if(w&&A.was===false&&!A.air)ANK.splash(A.p,.7);A.was=w;if(!w&&A.age>1)A.drip=2;}if(w&&A.v>.05&&A.hop>0&&A.hop<.1&&!A.rg){A.rg=1;ANK.ring(A.d,.18,1);}if(A.hop>.3)A.rg=0;if(A.fell){A.fell=0;if(!w&&A.dist<7&&A.v>.1)ANK.snd('wlLand',A.p,.05,1.5,7);}},
 flee(A,Y){/* one long leap into the water, gone under, up again further off */const sh=ANK.shore(A.d,-.75,8);if(sh&&!inW(A)){const D=sh.distanceTo(A.d)*R;ANK.fn(A,A=>{A.f.copy(ANK.tang(_a.copy(sh),A.d));});if(D>1.3)ANK.go(A,ANK.off(A.d,ANK.tang(_a.copy(sh),A.d),D-1.0),null,{fast:1,r:.2,sp:1.7});ANK.fn(A,A=>{A.q.unshift({k:'fly',b:sh.clone().multiplyScalar(R+WL),h:.34,T:.55,end:A=>{ANK.splash(A.p,1);dive(A);}});});}
  else if(inW(A))dive(A);else away(A,Y,2.5);},
 steps:{dive(A,s,dt){/* under water: seen only as rings, comes up somewhere else */if(!s.on){s.on=1;s.T=rnd(6,3);A.lift=0;const o=ANK.spot(A,A.d,.8,2.6,d=>{const w=ANK.wd(d);return w<-.35&&w>-2.2;},24);s.to=o;}A.lift=-.14*ss(0,.35,s.t);if(s.t>.5)A.hid=1;if(s.t>s.T){if(s.to){A.d.copy(s.to);A.gy=null;ANK.tang(A.f,A.d);A.y=WL;A.p.copy(A.d).multiplyScalar(R+A.y);}A.hid=0;A.s=null;A.lift=-.10;ANK.ring(A.d,.25,1.2);A.q.push({k:'rise'});}},rise(A,s){A.lift=-.10*(1-ss(0,.6,s.t));if(s.t>.6){A.lift=0;A.s=null;}}},
 think(A){const n=ANK.night(A.d),w=inW(A);if(A.leave){if(w){if(!A.gone1){A.gone1=1;dive(A);ANK.fn(A,A=>ANK.drop(A));}}else{const s=ANK.shore(A.d,-.5,9);if(s)ANK.go(A,s,null,{wet:1});else ANK.drop(A);}return;}
  if(w){const k=ANK.pick(A,[[3,'float'],[3,'swim'],[1,'dive'],[A.age>8?3:1,'out'],[n?1.5:.2,'croak']]);if(k==='float')ANK.do(A,'float');else if(k==='dive')dive(A);else if(k==='croak')croak(A);else if(k==='swim'){const p=ANK.spot(A,A.d,.8,2.5,d=>{const q=ANK.wd(d);return q<-.3&&q>-2.4;});if(p)ANK.go(A,p,.55,{wet:1});}else{const s=ANK.shore(A.d,rnd(.5,.12),6);if(s&&ANK.free(s,A)){ANK.go(A,s,.6,{wet:1});ANK.do(A,'look');}}return;}
  const day=ANK.day(A.d),hot=sunDir.dot(A.d)>.5,k=ANK.pick(A,[[2+3*A.hung,'snap'],[n||ANK.wet()?4:.8,'croak'],[1.6,'hop'],[1,'gulpair'],[.9,'wipe'],[.7,'skin'],[.6,'stretch'],[.8,'shuffle'],[hot?1.6:0,'bask'],[day?.6:0,'sleep'],[1.0,'water']]);
  if(k==='croak')croak(A);else if(k==='hop'){const p=ANK.spot(A,A.d,.4,1.4,d=>{const q=ANK.wd(d);return q>.08&&q<1.6;});if(p)ANK.go(A,p);}else if(k==='water'){const s=ANK.shore(A.d,-.45,4);if(s)ANK.go(A,s,null,{wet:1});}else if(k)ANK.do(A,k);}});
const dive=A=>A.q.push({k:'dive'}),croak=A=>{ANK.do(A,inW(A)?'float':'croak',{dur:inW(A)?2:rnd(2.6,1.7),fn:A=>{A.cn=-1;if(A.heard)return;for(const O of ANK.L)if(O!==A&&O.K===FG&&!O.s&&O.d.distanceTo(A.d)*R<9&&!inW(O)&&Math.random()<.7){O.heard=1;O.q.push({k:'do',id:'look',dur:rnd(1.4,.7)});ANK.do(O,'croak',{at:A.p.clone(),fn:O=>{O.cn=-1;},end:O=>{O.heard=0;}});}}});};
/* ================= birds: what they share ================= */
/* folded wings / open ones beating: op 0..1, flap phase */
const wingsT=(B,op,fl,am,bk=0,tip=0)=>{const s=sin(fl);CRK.wingsOpen(B,op,(.20+am*s)*1,bk+.25*cos(fl)*am,(.10+.55*am*sin(fl-1.2))+tip,0);};
const legsUp=(B,k,back)=>{for(const s of['L','R']){B.r('Leg'+s+'1',(back?1.35:.9)*k,0,0);B.r('Leg'+s+'2',(back?.10:-1.0)*k,0,0);B.r('Leg'+s+'3',(back?.95:.9)*k,0,0);}};
/* ================= robin and tit ================= */
const LIKE_BD=['fwheat','fcorn','frice','fflour','fstraw','fberry','tberry','fapple','appleseed','food','fbeans','f_popcorn'];
const B_ACTS={
 alert:{any:1,dur:[.7,1.6],f(P,t,k){P.bp-=.22*k;P.nk+=.3*k;P.dip=k*up(.25,.33,.36,.5,t%.9);}},
 beg:{dur:[1,2],f(P,t,k){P.bp-=.18*k;P.h[2]+=.35*k*Math.sign(sin(t*3));P.dip=k*up(.2,.28,.3,.45,t%.8);P.wq=.25*k*Math.abs(sin(t*18))*(t%1.4<.5?1:0);}},
 peck:{dur:[1.4,2.6],tick(A,t,dt){const c=t%.52;if(c<dt&&A.a.k>.6){ANK.bits(ANK.at(A,'Head',[0,.128,.09],_e),A.u,[EARTH,0xe8c890],1,.35,.0035,1);ANK.snd('wlBark',A.p,.03,3,5);}A.hung=Math.max(0,A.hung-dt*.15);},f(P,t,k){const c=(t%.52)/.52,d=c<.45?ss(0,.18,c)*(1-ss(.26,.45,c)):0;P.bp+=(1.0*d+.10)*k;P.h[0]+=.85*d*k;P.jaw=.35*k*(c>.4&&c<.8?Math.abs(sin(c*40)):0);P.h[2]+=.4*k*(c>.5?1:0)*Math.sign(sin(Math.floor(t/.52)*2.4));}},
 berry:{dur:[2.8,3.4],deep:1,tick(A,t){if(t>.62&&!A.prId&&t<1.7)ANK.prop(A,'berry');if(t>1.75&&A.prId){ANK.prop(A,null);A.hung=0;ANK.snd('wlGulp',A.p,.05,2.2,5);}A.nb=.8;},f(P,t,k){const j=up(.35,.55,.62,.8,t),g=up(1.35,1.6,1.9,2.1,t);P.by+=.012*j*k;P.bp-=(.35*j+.28*g)*k;P.nk+=.4*j*k;P.h[0]-=(.25*j+.45*g)*k;P.jaw=(.5*up(.4,.55,.6,.68,t)+.45*g*Math.max(0,sin(t*17)))*k;P.wq=.55*j*Math.abs(sin(t*40))*k;P.h[2]+=.3*k*up(.8,.9,1.2,1.3,t);}},
 tug:{dur:[2.6,3.2],deep:1,tick(A,t){if(t>.55&&!A.prId&&t<2.3)ANK.prop(A,'worm');if(t>2.35&&A.prId)ANK.prop(A,null);A.nb=t<1.45?ss(.5,1.4,t):1-ss(1.6,2.3,t)*.9;A.hung=0;},f(P,t,k){const d=up(.1,.35,1.1,1.45,t),j=up(.6,.7,1.2,1.4,t)*sin(t*17);P.bp+=(1.05*d+.10*j)*k;P.h[0]+=(.8*d)*k;const g=up(1.55,1.7,2.1,2.3,t);P.bp-=.30*g*k;P.h[0]-=(.45*g+.3*g*Math.max(0,sin(t*18)))*k;P.jaw=.45*g*Math.max(0,sin(t*18))*k;P.l[0]=.010*d*k;P.l[2]=-.006*d*k;P.wq=.2*Math.abs(j)*k;}},
 sing:{any:1,dur:[2.2,3.4],tick(A,t){if(!A.sg&&t>.2){A.sg=1;const r=A.K.id==='tit';ANK.snd('wlSong',A.p,.18,r?1.25:1.02,26);}if(t<.1)A.sg=0;},f(P,t,k){const q=Math.max(0,sin(t*23))*(sin(t*3.1)>-.5?1:0);P.bp-=.30*k;P.h[0]-=(.30+.06*q)*k;P.jaw=(.15+.75*q)*k;P.puf=.5*k;P.tl=-.25*k-.15*q*k;P.h[1]+=.35*k*sin(t*1.7);}},
 preen:{any:1,dur:[2.4,4.4],deep:1,f(P,t,k,A){const s=A.sd%2<1?1:-1,b=t%2.2<1.3?1:0;P.pr=k;P.prs=s;P.h[1]+=s*1.55*k*b;P.h[0]+=(.55+.14*sin(t*19))*k*b;P.nk-=.1*k;P.jaw=.2*k*Math.abs(sin(t*19))*b;P.puf=.45*k;P.wq=.14*k*b;P.lid=.35*k*b;P.h[0]+=.75*k*(1-b);P.h[1]*=1-.4*(1-b)*k;}},
 fluff:{any:1,dur:[1.1,1.5],f(P,t,k){const a=up(.05,.25,.7,1,t);P.puf=1.1*a*k;P.bz+=.25*sin(t*42)*a*k;P.h[2]+=.35*sin(t*42-1)*a*k;P.wq=.35*a*k;}},
 stretchw:{any:1,dur:[1.7,2.3],f(P,t,k,A){P.sw=k*up(.1,.6,1.1,1.6,t);P.bp+=.12*P.sw;P.bz+=.12*P.sw;}},
 scratch:{any:1,dur:[1,1.6],f(P,t,k){P.sc=k;P.scp=t*34;P.bp+=.12*k;P.h[2]+=.65*k;P.h[0]+=.75*k;P.lid=.7*k;P.bz-=.12*k;}},
 drink:{dur:[2.2,3.4],deep:1,tick(A,t){A.thirst=0;const c=t%1.1;if(c>.18&&c<.24&&!A.rg){A.rg=1;ANK.off(A.d,A.f,.09,_e);if(ANK.wd(_e)<.04)ANK.ring(_e,.07,.7);}if(c>.5)A.rg=0;},f(P,t,k){const c=t%1.1,d=up(.03,.2,.28,.42,c),u=up(.45,.62,.85,1.05,c);P.bp+=(1.05*d-.40*u)*k;P.h[0]+=(.65*d-.55*u)*k;P.jaw=.2*u*k*Math.abs(sin(t*16));}},
 bathe:{dur:[2.6,4],deep:1,tick(A,t,dt){A.bt2=(A.bt2||0)-dt;if(A.bt2<=0&&A.a.k>.7){A.bt2=.11;ANK.bits(_e.copy(A.p).addScaledVector(A.u,.05),A.u,[0xd8f0ff,0xffffff],2,.75,.006,.7,2);if(Math.random()<.18){ANK.ring(A.d,.16,.8);ANK.snd('wlDrip',A.p,.10,1.8,8);}}A.wetb=1;},f(P,t,k){const q=t%1.3<.95?1:0;P.by-=.018*k;P.bp+=(.25+.25*sin(t*9)*q)*k;P.h[0]+=.35*q*sin(t*9)*k;P.wq=(.4+.6*Math.abs(sin(t*30)))*q*k;P.puf=.8*k;P.bz+=.15*sin(t*31)*q*k;}},
 court:{any:1,dur:[1.8,2.6],f(P,t,k){P.bp-=.25*k;P.wq=(.45+.25*sin(t*26))*k;P.tl=-.45*k;P.h[1]+=.5*sin(t*4)*k;P.puf=.5*k;P.jaw=.3*k*Math.max(0,sin(t*12));}},
 look:{any:1,dur:[.8,2],f(P,t,k){P.h[2]+=.5*k*Math.sign(sin(t*2.6));P.h[1]+=.4*k*Math.sign(sin(t*1.7));}},
 sleep:{any:1,dur:[15,30],deep:1,f(P,t,k){P.puf=1.0*k;P.lid=k;P.h[1]+=1.9*k;P.h[0]+=.35*k;P.by-=.016*k;}},
 hand:{dur:[3.4,3.4],deep:1,tick(A,t){if(t<3&&!A.prId)ANK.prop(A,'bite');if(t>3.1&&A.prId)ANK.prop(A,null);A.nb=cl(1.1-t/3.1);},f(P,t,k){const c=t%.6,d=up(.03,.16,.2,.34,c),u=t>.4?up(.36,.44,.5,.58,c):0;P.bp+=(.95*d-.2*u)*k;P.h[0]+=(.75*d-.3*u)*k;P.jaw=(.35*d+.3*u*Math.abs(sin(t*30)))*k;P.h[2]+=.3*u*k;}}};
const small=(id,o)=>{const K=ANK.kind(id,{name:o.name,shape:ANK.SH[id],so:{coarse:1.5},max:4,r:.05,eye:.13,sp:.55,rn:.9,st:.05,turn:12,acc:14,hop:{len:.13,up:.035,du:.55},fsp:4.6,lot:1.2,po:['stand'],fl:3.4,nr:8,my:1.5,hs:20,idy:1.1,tints:[[1,1,1]],lod:5,eats:LIKE_BD,mouth:['Head',[0,.132,.088]],near:.95,bites:5,acts:B_ACTS,wade:.03,shore:null,
 init(A){A.P={bp:0,by:0,bz:0,nk:0,h:[0,0,0],jaw:0,lid:0,puf:0,wq:0,sw:0,tl:0,dip:0,pr:0,prs:1,sc:0,scp:0,l:[0,0,0,0]};A.fph=rnd(6);},
 pose(B,P,A,dt){const fy=to(A,'fy',A.air?1:0,dt,12),x=A.hop,air=x>0?sin(PI*x):0,mv=A.v>.02&&!A.air?1:0,u=A.fu||0,fla=A.air?ss(.72,.95,u):0,/* small birds beat in bursts and close their wings between */bur=A.air?(A.K.flp||sin(A.br*11)>-.45||u<.2||u>.7?1:0):0;to(A,'bur',bur,dt,22);A.fph+=dt*(A.air?A.K.flp||52:0);const br=sin(A.br*5);
  const bpt=P.bp*(1-fy);/* it tips about its hips */B.t('Body',0,P.by+.006*air+.02*fy-.004*P.sc-.026*(1-cos(bpt)),.026*sin(bpt));B.r('Body',P.bp+.12*cos(PI*x)*air*-1+fy*(.95-.95*fla)-.55*fla*fy,0,P.bz);const pf=1+.22*P.puf+.008*br;B.s('Body',pf,1+.12*P.puf+.006*br,1+.10*P.puf);
  B.r('NeckA',P.nk*-.4-.35*fy*(1-fla),A.hy*.35*(1-fy),0);B.s('NeckA',1/(1+.13*P.puf));B.r('Head',P.h[0]+A.hp*.7-.45*fy*(1-fla)+.35*fla*fy-P.bp*.25*(P.bp>0?0:1),(A.hy*.75+P.h[1])*(1-fy),P.h[2]);B.r('Jaw',P.jaw*.6,0,0);
  const op=Math.max(fy*(.25+.75*A.bur),P.wq>.25?P.wq:0,0);if(P.sw>0){CRK.wingsOpen(B,0);const e=P.sw;B.s('WingL',Math.max(.001,1-e*1.4));B.s('Fly1L',Math.max(.001,e));B.r('Fly1L',.35,-(1-e)*.9-.5,-.25);B.r('Fly2L',0,-(1-e)*1.2,-.1);}else wingsT(B,op,A.air?A.fph:A.br*30,A.air?.95:.4*P.wq,-.2*fy);if(P.wq>0&&P.wq<=.25)for(const[s,k]of[[1,'L'],[-1,'R']])B.r('Wing'+k,0,0,s*P.wq*1.6);
  B.r('Tail',-P.tl-.35*fla*fy+.5*P.dip+.04*sin(A.br*3)+(P.sw?.2*P.sw:0),0,0);B.s('Tail',1+.9*fla*fy+.25*(P.tl<0?-P.tl:0),1,1);
  if(fy>.35)legsUp(B,fy*(1-fla*.9),0);else for(let i=0;i<2;i++){const s=i?-1:1;let dz=P.l[i*2]+(air?-.020*cos(PI*x)*mv:0),dy=air*.010,dx=0,pt=.7*air;if(P.sc&&!i){dz+=.046*P.sc;dy+=(.024+.007*sin(P.scp))*P.sc;dx+=.012*P.sc;pt-=1.2*P.sc;}B.leg(i,dz,dy,dx,pt);}
  lids(B,A,P,dt);},
 held(A){if(A.pr){ANK.hold(A,'Head',[0,.132,.088],1.1*Math.max(.05,A.nb??1));if(A.a.id==='hand')A.pr.position.copy(A.p).addScaledVector(A.f,.10).addScaledVector(A.u,.008);}},
 off(A){ANK.snd('wlWing',A.p,A.K.flp?.16:.07,A.K.flp?1.4:2.1,10);},
 flee(A,Y){/* off into the next tree */if(A.air)return;const p=perchFor(A,3,16,2);if(p){A.perch=null;A.q.push({k:'fly',...p,h:rnd(.8,.3)});ANK.do(A,'alert');for(const O of ANK.L)if(O!==A&&O.K.bird1&&!O.air&&O.md!=='flee'&&O.d.distanceTo(A.d)*R<3&&O.dist<8){O.wt=rnd(.3);O.scare=1;}}else flyOff(A);},
 bird1:1,
 think(A){if(A.scare){A.scare=0;A.md='flee';K.flee(A,LIV.you);return;}const n=ANK.night(A.d),wet=ANK.wet();if(A.leave){flyOff(A);return;}
  if(A.wetb&&A.perch){A.wetb=0;ANK.do(A,'fluff');ANK.do(A,'preen');return;}
  if(A.perch){if(n){ANK.do(A,'sleep');return;}const near=A.dist<A.fr+1.2,w=ANK.pick(A,[[2.4,'sing'],[2,'preen'],[1,'fluff'],[1,'stretchw'],[.8,'scratch'],[2,'look'],[wet||near?.3:4+4*A.hung,'down'],[1.3,'perch'],[mate(A)?1:0,'court']]);if(w==='down'){const g=ANK.spot(A,A.d,.8,6,d=>d.distanceTo(LIV.you.d)*R>A.fr+1.5);if(g){A.perch=null;A.q.push({k:'fly',b:g.clone().multiplyScalar(R+groundH(g)),h:rnd(.5,.1)});ANK.do(A,'alert',{dur:.8});}}else if(w==='perch'){const p=perchFor(A,.5,9);if(p){A.perch=null;A.q.push({k:'fly',...p,h:rnd(.6,.2)});ANK.do(A,'look');}}else if(w==='court'){const M=mate(A);ANK.do(A,'court',{at:M.p.clone()});ANK.do(M,'look',{at:A.p.clone()});}else if(w==='sing'){ANK.do(A,'sing');const M=mate(A,14);if(M&&!M.s){ANK.do(M,'look',{dur:rnd(3.6,2.6)});ANK.do(M,'sing');}}else if(w)ANK.do(A,w);return;}
  if(n||wet&&Math.random()<.5){const p=perchFor(A,0,18);if(p){A.q.push({k:'fly',...p});return;}}
  const sh=A.thirst>.55&&!ANK.ice()?ANK.shore(A.d,.02,9):null;if(sh&&A.dist>A.fr){const f=ANK.wetward(sh).clone();if(ANK.free(sh,A)){const D=sh.distanceTo(A.d)*R;if(D>1.4)A.q.push({k:'fly',b:sh.clone().multiplyScalar(R+groundH(sh)),h:.4});else ANK.go(A,sh);ANK.do(A,'drink',{at:ANK.off(sh,f,1).multiplyScalar(R)});if(Math.random()<.5&&!A.K.dryer){const b=ANK.shore(sh,-.015,1);if(b)ANK.go(A,b,null,{r:.05});ANK.do(A,'bathe');ANK.do(A,'fluff');}return;}}
  const w=ANK.pick(A,[[3+3*A.hung,'peck'],[1.4+A.hung,'tug'],[3,'hop'],[.7,'preen'],[.5,'scratch'],[.9,'look'],[1.4,'up'],[.4,'sing'],[1.6,'bush']]);
  if(w==='bush'){if(!toBush(A))ANK.do(A,'peck');}else if(w==='hop'||w==='peck'||w==='tug'){const p=ANK.spot(A,A.d,.2,1.1);if(p)ANK.go(A,p,null,{r:.06});if(w!=='hop'){ANK.do(A,'look',{dur:rnd(.9,.4)});ANK.do(A,w);}else ANK.do(A,'alert',{dur:rnd(.9,.4)});}else if(w==='up'){const p=perchFor(A,0,9);if(p)A.q.push({k:'fly',...p,h:.3});}else if(w)ANK.do(A,w);}});
 return K;};
const mate=(A,m=2.4)=>ANK.L.find(O=>O!==A&&O.K===A.K&&!O.air&&!O.s&&O.md==='calm'&&O.p.distanceTo(A.p)<m);
/* a place up high: on a crown (bare in winter: on the boughs), a boulder */
const BOUGH={};const boughs=v=>{if(BOUGH[v])return BOUGH[v];const P=[],g=MODEL.ctree.getObjectByName('w'+v+'_1').geometry,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i+=3)if(n.getY(i)>.86&&p.getY(i)>1.5)P.push([p.getX(i),p.getY(i),p.getZ(i)]);return BOUGH[v]=P;};
const perchFor=(A,a,b,far=0)=>{const S=season(),bare=S&&S.leaf<.35;for(let t=0;t<5;t++){if(Math.random()<.22){const B=itemsNear('anrock',r=>r.type==='boulder'&&!r.lot&&!r.bp,2000);if(B.r.length){const r=B.r[Math.floor(rnd(B.r.length))],d=_a.set(...r.p).normalize().clone(),D=d.distanceTo(A.d)*R;if(D<b&&D>a&&d.distanceTo(LIV.you.d||d)*R>A.fr+far){const y=itemTop(r);if(y>.2)return{b:d.clone().multiplyScalar(R+y),u:d,perch:{k:'rock',r}};}}}
  const T=treesBy(A.d,a,b,6);if(!T.length)continue;const c=T[Math.floor(rnd(T.length))],Q=treeOf(c[1],c[2]);if(!Q||LIV.you.on&&_a.set(...c[2].p).distanceTo(LIV.you.d)*R<far)continue;let q;if(bare){const L=boughs(Q.v);if(!L.length)continue;q=L[Math.floor(rnd(L.length))];}else{const L=CT_T[Q.v].clumps,e=L[Math.floor(rnd(L.length))],an=rnd(6.28),s=rnd(.55);q=[e[0]+sin(an)*e[3]*s,e[1]+e[4]*Math.sqrt(1-s*s)*.97,e[2]+cos(an)*e[5]*s];}
  const p=V().set(...q).applyMatrix4(Q.M);if(ANK.L.some(O=>O!==A&&O.p.distanceTo(p)<.25))continue;return{b:p,u:p.clone().normalize(),perch:{k:'tree',key:Q.key}};}return null;};ANK.perchFor=perchFor;
/* gone over the horizon */
const flyOff=(A,m=20,h=7)=>{const Y=LIV.you;ANK.stop(A);A.perch=null;A.tree=null;ANK.tang(_a.copy(A.d).sub(Y.on?Y.d:A.d).add(_b.copy(ANK.side(A.d,rnd(6),_b)).multiplyScalar(.01)),A.d);const w=_a.clone().applyAxisAngle(A.d,rnd(.7,-.7)),b=ANK.off(A.d,w,Math.min(m,R*1.2)).multiplyScalar(R+h);A.q.push({k:'fly',b,h:2,end:A=>ANK.drop(A)});};ANK.flyOff=flyOff;
ANK.bird=small;small('robin',{name:'Robin'});small('tit',{name:'Blue tit'});
/* ================= the heron ================= */
const N_ACTS={
 alert:{dur:[1.4,3],f(P,t,k){P.up=k;}},
 still:{dur:[4,9],f(P,t,k){P.aim=.55*k;P.h[1]*=1-.6*k;P.one=0;}},
 fish:{dur:[4.6,5.4],deep:1,tick(A,t){if(t>1.62&&!A.hitw){A.hitw=1;const p=ANK.at(A,'Head',[0,1.13,.44],_e).normalize();if(ANK.wd(p)<.02)ANK.splash(p.multiplyScalar(R),.8);A.got=Math.random()<.72;if(A.got)ANK.prop(A,'fish');}if(t<.2)A.hitw=0;if(t>3.05&&A.prId){ANK.prop(A,null);A.hung=0;}},f(P,t,k,A){P.aim=k*sm(.05,1.2,t)*(1-sm(1.42,1.5,t));P.jab=up(1.42,1.60,1.68,2.2,t)*k;P.jaw=(up(1.45,1.55,1.62,1.68,t)*.6)*k;if(A.got||t<1.6){const s=up(2.2,2.4,2.9,3.1,t);P.h[0]-=.75*s*k;P.up=.7*up(2.1,2.5,4,4.6,t)*k;P.jaw=Math.max(P.jaw,.35*s*Math.abs(sin(t*13))*k);P.h[2]+=.25*sin(t*22)*up(1.95,2.05,2.3,2.4,t)*k;P.gl=t>2.95?cl((t-2.95)/1.3):0;}else P.h[2]+=.3*sin(t*20)*up(2.1,2.2,2.6,2.8,t)*k;}},
 drink:{dur:[2.6,3.4],deep:1,tick(A,t){A.thirst=0;if(t>.8&&t<.9){ANK.at(A,'Head',[0,1.13,.44],_e).normalize();if(ANK.wd(_e)<.05)ANK.ring(_e.clone(),.16,1);}},f(P,t,k){P.jab=.98*up(.1,.8,1.2,1.7,t)*k;const u=up(1.6,2,2.5,3,t);P.up=.8*u*k;P.h[0]-=.55*u*k;P.jaw=.15*u*k*Math.abs(sin(t*11));P.gl=t>2.1?cl((t-2.1)/.9):0;}},
 preen:{dur:[4,7],deep:1,f(P,t,k,A){P.pr=k;P.prt=t;P.puf=.5*k;P.lid=.3*k;P.jaw=.10*k*Math.abs(sin(t*12));}},
 shake:{dur:[1.6,2],f(P,t,k){const a=up(.1,.5,1.1,1.6,t)*k;P.puf=1.3*a;P.bz+=.10*sin(t*30)*a;P.h[2]+=.35*sin(t*30-1)*a;P.up=.3*a;}},
 stretchw:{dur:[2.6,3.4],f(P,t,k){P.sw=up(.1,1,1.9,2.6,t)*k;P.bz+=.08*P.sw;P.bp+=.10*P.sw;}},
 sun:{dur:[7,12],f(P,t,k){P.wq=.9*k;P.drp=k;P.bp-=.35*k;P.up=.3*k;P.lid=.35*k;}},
 scratch:{dur:[1.6,2.2],f(P,t,k){P.sc=k;P.scp=t*20;P.jab=.80*k;P.h[2]+=.5*k;P.lid=.6*k;}},
 look:{any:1,dur:[1.6,3],f(P,t,k){P.h[1]+=.7*k*sin(t*1.1);P.up=.5*k;}},
 yawn:{dur:[1.8,2.2],f(P,t,k){const a=up(.2,.7,1.1,1.6,t)*k;P.jaw=.8*a;P.h[0]-=.35*a;P.lid=.8*a;}},
 sleep:{dur:[18,35],deep:1,f(P,t,k){P.slp=k;P.lid=k;P.one=k;P.puf=.6*k;}},
 stand1:{dur:[6,14],f(P,t,k){P.one=k;P.hun=.9*ss(0,1,k);P.puf=.35*k;P.h[1]*=.7;}}};
const HN=ANK.kind('heron',{name:'Heron',shape:ANK.SH.heron,so:{coarse:1.6},max:1,r:.20,eye:1.05,sp:.26,rn:.8,st:.26,rst:.34,turn:1.5,acc:2.5,dec:5,fsp:4.2,wade:.16,up:1,shore:3,lot:3,po:['stand'],fl:4.6,nr:12,my:1.3,hs:5,idy:.9,lod:11,tints:[[1,1,1]],eats:['ffish','fprawn'],mouth:['Head',[0,1.122,.36]],near:1.35,bites:1,handT:3.2,acts:{...N_ACTS,beg:{dur:[1.4,2.6],f(P,t,k){P.up=.4*k;P.h[2]+=.25*k*Math.sign(sin(t*1.9));P.h[1]*=.5;}},hand:{dur:[3.2,3.2],deep:1,tick(A,t){if(t>.62&&!A.prId&&t<1.9)ANK.prop(A,'fish');if(t>1.95&&A.prId)ANK.prop(A,null);},f(P,t,k){P.aim=.7*k*up(0,.4,.5,.6,t);P.tk=up(.45,.6,.7,1.1,t)*k;P.jaw=.4*up(.45,.55,.6,.66,t)*k;const s=up(1.2,1.4,1.9,2.1,t);P.h[0]-=.75*s*k;P.up=.6*up(1.1,1.4,2.6,3.1,t)*k;P.gl=t>1.9?cl((t-1.9)/1.2):0;}}},voice:['wlSquawk',.22,.62],bold:.6,
 init(A){A.P={bp:0,bz:0,h:[0,0,0],up:0,aim:0,jab:0,tk:0,jaw:0,lid:0,puf:0,wq:0,drp:0,sw:0,pr:0,prt:0,sc:0,scp:0,one:0,low:0,slp:0,hun:0,gl:0};A.fph=0;},
 pose(B,P,A,dt){const fy=to(A,'fy',A.air?1:0,dt,5),w=to(A,'ww',A.v>.02&&!A.air?1:0,dt,5),u=A.fu||0,fl=A.air?ss(.80,.97,u):0,up0=A.air?1-ss(0,.12,u):0;A.fph+=dt*(A.air?(6.4+4*up0+3*fl):0);const s=sin(A.fph),br=sin(A.br*1.6),st=sin(A.ph*2*PI),
   ai=P.aim,jb=P.jab,upk=P.up,ow=ss(0,1,P.one);
  B.t('Body',ow*.030,-.050*jb-.012*P.low+.006*br*.4+.010*w*Math.abs(cos(A.ph*2*PI))+fy*(.03-.05*s),0);B.r('Body',P.bp+.10*ai+.34*jb+.10*P.tk+fy*(.42-.85*fl)-.06*upk,0,P.bz+.03*st*w+.05*ow);const pf=1+.10*P.puf+.006*br;B.s('Body',pf,1+.07*P.puf,1);
  /* the neck: an S that folds to aim and shoots out straight; every step it's pushed ahead, then waits for the body */const nd=w*.10*sin(A.ph*4*PI);let a=.05*upk*-1-.30*ai+1.55*jb+.55*P.tk+nd-.12*P.low,b=-.10*upk+.55*ai+.55*jb+.2*P.tk-nd*1.4+.35*P.low,c=.16*upk*-1-.25*ai-1.15*jb*.35-nd*.4+.25*P.low,h=.06*upk+.25*ai+.10*jb+nd*.8-.2*P.low;
  /* flying, asleep, hunched on one leg: folded into a flat S on the breast (out, straight back, up again), so the head sinks between the shoulders */const f1=fy*(1-fl),f2=f1+P.slp*.95+P.hun;a+=.74*f2;b-=1.76*f2;c+=1.24*f2;h+=-.42*f1+.36*P.slp-.16*P.hun;const yw=(A.hy+P.h[1])*(1-fy)*(1-jb);let ny=yw*.25,hy=yw*.55;if(P.pr){const q=P.pr,t=P.prt,z=Math.sign(sin(t*.55+1)),dp=.10*sin(t*2.6);a+=(-.30+dp)*q;b+=1.05*q;c+=(1.35+dp)*q;h+=(.70+.10*sin(t*11))*q;ny=ny*(1-q)+z*.85*q;hy=hy*(1-q)+z*.95*q;}hy+=.25*P.slp;
  B.r('NeckA',a,ny,0);B.r('NeckB',b,ny*.8,0);B.r('NeckC',c,ny*.6,0);B.r('Head',h+P.h[0]+A.hp*.55*(1-jb)*(1-fy),hy,P.h[2]);B.r('Jaw',P.jaw*.7,0,0);
  const g=P.gl;if(g>0&&g<1){B.s('Gulp',1.05*sin(PI*Math.min(1,g*1.1+.05)));B.t('Gulp',0,-.22*g,.06*sin(g*3));}else B.s('Gulp',.001);
  if(P.sw>0){CRK.wingsOpen(B,0);const e=P.sw;B.s('WingL',Math.max(.001,1-e*1.4));B.s('Fly1L',Math.max(.001,e));B.r('Fly1L',.7,-(1-e)*.9-.75,-.35);B.r('Fly2L',0,-(1-e)*1.2-.2,-.15);}else if(P.wq>0||fy>0)CRK.wingsOpen(B,Math.max(fy,P.wq),fy?(.12+(.62+.25*up0)*s)*fy:(-.55*P.drp+.1),fy?.22*cos(A.fph)-.35*fl:-.9*P.drp,fy?.5*sin(A.fph-1.15)*fy:-.25*P.drp,P.drp*.35);else CRK.wingsOpen(B,0);
  B.r('Tail',-.35*fl-.1*fy,.2*sin(A.br*8)*(P.puf>.8?1:0),0);
  if(fy>.4)legsUp(B,(fy-.4)/.6*(1-fl*.95),1);else for(let i=0;i<2;i++){const q=foot(A.ph+i*.5,.70);let dz=q[0]*(A.stl||HN.st)*w,dy=q[1]*.15*w,dx=0,pt=q[1]*.95*w;if(ow&&i){dy+=.30*ow;dz+=.05*ow;pt+=.9*ow;}if(ow&&!i)dx-=.010*ow;if(A.slo&&!fy){const g=(A.slf||0)*(dz+.01)+(A.slx||0)*(i?-.05:.05);dy+=cl(g,-.10,.14);}if(P.sc&&!i){dz+=.44*P.sc;dy+=(.24+.03*sin(P.scp))*P.sc;pt-=.6*P.sc;}B.leg(i,dz,dy,dx,pt);}
  lids(B,A,P,dt);},
 held(A){if(A.pr)ANK.hold(A,'Head',[0,1.122,.36-.06*cl(-A.P.h[0])],1.25,0,0,0);},
 off(A){ANK.snd('wlWing',A.p,.22,.7,18);if(A.md==='flee')ANK.snd('wlSquawk',A.p,.16,.58,26,.25);},
 tick(A){if(A.v>.05){const c=Math.floor(A.ph*2);if(c!==A.lst){A.lst=c;if(ANK.wd(A.d)<-.01){ANK.ring(A.d,.22,1.3);if(A.dist<9)ANK.snd('wlDrip',A.p,.07,.9,9);}}}},
 flee(A,Y){if(A.air)return;if(A.dist>3.2&&Y.loud<.35&&Math.random()<.5&&away(A,Y,2.4,.6))return;const c=lakeSpot(A,Y);if(c){A.q.push({k:'fly',b:c.clone().multiplyScalar(R+groundH(c)),h:2.6,T:Math.max(2.4,c.distanceTo(A.d)*R/4)});ANK.do(A,'alert');}else flyOff(A,26,9);},
 think(A){const n=ANK.night(A.d);if(A.leave){flyOff(A,26,9);return;}if(n){ANK.do(A,'sleep');return;}const D=ANK.wd(A.d);
  if(D>.02&&Math.random()<.75){const s=ANK.shore(A.d,-rnd(.13,.05),9);if(s&&ANK.free(s,A)){ANK.go(A,s,null,{wet:1});return;}}
  const wet=D<-.01,sunny=sunDir.dot(A.d)>.45&&!ANK.wet(),w=ANK.pick(A,[[wet?3+4*A.hung:0,'fish'],[wet?2:.6,'still'],[2.4,'stalk'],[1,'preen'],[.7,'shake'],[.6,'stretchw'],[sunny?.7:0,'sun'],[.6,'scratch'],[1,'look'],[.4,'yawn'],[1.1,'stand1'],[wet?A.thirst*1.5:0,'drink']]);
  if(w==='stalk'){let p=null;for(let i=0;i<6&&!p;i++){p=ANK.shore(ANK.off(A.d,ANK.side(A.d,rnd(6.28)),rnd(2.6,.9)),-rnd(.13,.03),4);if(p&&(!ANK.free(p,A)||p.distanceTo(A.d)*R<.4))p=null;}if(p){ANK.go(A,p,null,{wet:1});if(Math.random()<.6)ANK.do(A,'still',{dur:rnd(4,1.5)});}else{const s=ANK.shore(A.d,-.07,12);if(s&&ANK.free(s,A))ANK.go(A,s,null,{wet:1});}}
  else if(w==='fish'){ANK.do(A,'still',{dur:rnd(4,2)});const o=ANK.wetward(A.d);ANK.do(A,'fish',{at:ANK.off(A.d,o,1).multiplyScalar(R)});}
  else if(w)ANK.do(A,w);}});
/* a place in the shallows of a lake for the heron, clear of you */
const lakeSpot=(A,Y)=>{if(!state.water)return null;for(let i=0;i<12;i++){const L=state.water.lakes,l=L&&L[Math.floor(rnd(L.length))];if(!l)return null;const c=_a.set(l[0],l[1],l[2]).normalize().clone();if(Y.on&&c.distanceTo(Y.d)*R>24)continue;const e=ANK.off(c,ANK.side(c,rnd(6.28)),l[3]),s=ANK.shore(e,-rnd(.13,.05),6);if(s&&(!Y.on||s.distanceTo(Y.d)*R>7)&&ANK.free(s,A))return s;}return null;};
/* ================= the butterfly ================= */
const BF=ANK.kind('butterfly',{name:'Butterfly',shape:ANK.SH.butterfly,so:{coarse:1},max:6,r:.05,eye:.03,sp:.05,rn:.05,st:.02,turn:3,fsp:1.15,lot:.8,po:['stand'],fl:1.5,nr:0,lod:5,tints:[[1,.62,.12],[.36,.62,1],[1,.95,.42],[1,.42,.36],[.95,.95,1],[.72,.48,1]],acts:{
  sip:{any:1,dur:[4,9],f(P,t,k){P.tg=k*(.85+.15*sin(t*3));P.op=(.5+.5*sin(t*1.1));P.h=.25*k;}},
  sun:{any:1,dur:[4,9],f(P,t,k){P.op=1-.08*(1+sin(t*2.2));P.flat=k;}},
  shut:{any:1,dur:[5,12],f(P,t,k){P.op=.04;}},
  clean:{any:1,dur:[1.6,2.6],f(P,t,k){P.op=.25;P.h=.35*k*sin(t*9);}},
  walk:{any:1,dur:[1.5,2.5],f(P,t,k){P.op=.35+.3*sin(t*5);P.crawl=k;}}},
 init(A){A.P={op:.5,tg:0,h:0,flat:0,crawl:0};A.sz=rnd(1.25,.95);A.fph=rnd(6);},
 pose(B,P,A,dt){const air=A.air?1:0;A.fph+=dt*(air?24+6*sin(A.br*2.3):0);const s=sin(A.fph),o=air?null:to(A,'op',A.a.id?P.op:.5+.45*sin(A.br*1.4),dt,7),an=air?.35+1.0*s:mix(1.42,.06,o);B.t('Body',0,air?.010-.012*s:0,0);B.r('Body',air?-.35-.15*s:-.10,P.crawl*.4*sin(A.br*3),0);for(const[q,k]of[[1,'L'],[-1,'R']]){B.r('W'+k,0,q*-.10*(1-air),q*an);B.r('H'+k,0,0,q*(air?-.25*cos(A.fph):-.04));}B.r('Head',P.h,0,0);const g=Math.max(.001,P.tg);B.s('Tongue',g>.01?1:.001,g,g>.01?1:.001);},
 flee(A){hopFl(A,1);},tick(A){if(A.air&&A.s)A.s.wv=1;},
 think(A){const n=ANK.night(A.d),wet=ANK.wet();if(A.leave||wet||n){if(!A.under&&!A.leave){A.under=1;hopFl(A,0,1);ANK.do(A,'shut',{dur:20});return;}if(A.leave){flyOff(A,12,2.5);return;}ANK.do(A,'shut',{dur:20});return;}A.under=0;if(LIV.you.on&&A.dist<1.2+LIV.you.loud*1.4&&!(LIV.you.still>2.5)){hopFl(A,1);return;}
  const M=Math.random()<.2&&ANK.L.find(O=>O!==A&&O.K===BF&&!O.air&&O.p.distanceTo(A.p)<5&&!O.leave);if(M){/* two of them, up in a spiral */const c=A.p.clone().lerp(M.p,.5),u=c.clone().normalize();for(const[X,q]of[[A,0],[M,PI]]){ANK.stop(X);X.air=1;X.perch=null;X.q.push({k:'spiral',c,u,a:q,T:rnd(6,4)});}return;}
  const w=ANK.pick(A,[[3,'fly'],[A.flw?3.5:0,'sip'],[sunDir.dot(A.d)>.4?2:.5,'sun'],[.6,'clean'],[.6,'walk'],[.8,'shut']]);if(w==='fly')hopFl(A,0);else ANK.do(A,w);},
 steps:{spiral(A,s,dt){const k=cl(s.t/s.T),r=.10+.10*sin(k*PI),a=s.a+s.t*5.2,[x,z]=basisAt(s.u);_a.copy(s.c).addScaledVector(s.u,.25+1.7*k+.05*sin(s.t*9)).addScaledVector(x,cos(a)*r).addScaledVector(z,sin(a)*r);A.f.copy(_a).sub(A.p);A.p.lerp(_a,Math.min(1,dt*9));A.d.copy(A.p).normalize();A.u.copy(A.d);ANK.tang(A.f,A.u);A.y=A.p.length()-R;if(k>=1){A.s=null;hopFl(A,0);}}}});
/* from flower to flower, up and down on the way */
const hopFl=(A,fast,low)=>{const Y=LIV.you,W=itemsNear('anfl',r=>r.type==='wplant'&&r.v===3&&!r.lot,3000);let b=null,flw=0;const lim=fast?6:4.5;if(!low)for(let i=0;i<24;i++){const n=Math.floor(rnd(W.r.length)),r=W.r[n];if(!r)break;const d=_a.set(...r.p).normalize(),D=d.distanceTo(A.d)*R;if(D<.3||D>lim)continue;if(Y.on&&d.distanceTo(Y.d)*R<(Y.still>2.5?.7:2.2))continue;const o=FLH(W.k[n]);if(!o)continue;b=o;flw=1;break;}
 if(!b){const p=ANK.spot(A,A.d,.8,fast?4:3);if(!p)return;b=p.multiplyScalar(R+groundH(p)+.012);}A.perch=null;A.flw=flw;A.q.push({k:'fly',b,u:b.clone().normalize(),h:rnd(.7,.3),wave:.10,sway:.35,sp:fast?1.9:1.1,perch:{k:'flower'}});};
/* the highest blossom of a flower (v 3: 12p), looked up once per shape */
const FLT=new WeakMap(),FLH=key=>{const o=objs.items.get(key);if(!o||!o.visible)return null;let m=null;o.traverse(q=>{if(!m&&q.isMesh&&q.geometry&&q.geometry.attributes.position)m=q;});if(!m)return null;let t=FLT.get(m.geometry);if(!t){const p=m.geometry.attributes.position;t=V();let b=-1;for(let i=0;i<p.count;i++)if(p.getY(i)>b){b=p.getY(i);t.set(p.getX(i),b,p.getZ(i));}FLT.set(m.geometry,t);}o.updateWorldMatrix(true,false);const w=t.clone().applyMatrix4(m.matrixWorld);return w.setLength(w.length()-.012);};
/* ================= who is about ================= */
/* so far off that something h metres high is under the horizon */
ANK.hz=(h=.4)=>Math.min(40,R*(Math.acos(R/(R+2.1))+Math.acos(R/(R+h)))+1.2);
const WANT={squirrel:c=>c.wood<3||c.wet||c.night?0:c.snow>.4?1:R<14?1:2,hedgehog:c=>c.ph>.80||c.ph<.03?0:c.dusk||c.night?1:0,frog:c=>!c.lake||c.ice||c.ph>.74||c.ph<.04?0:R<14?2:3,heron:c=>!c.lake||c.ice||c.snow>.5||R<14?0:1,robin:c=>c.night?0:R<14?1:2,tit:c=>c.night?0:R<14?1:2,butterfly:c=>c.night||c.dusk||c.wet||c.ph>.62||c.ph<.05?0:R<14?3:5};
const COME={
 squirrel(){const T=treesBy(LIV.you.d,4,24,9);if(!T.length)return null;const t=T[Math.floor(rnd(T.length))],Q=treeOf(t[1],t[2]);if(!Q)return null;const A=ANK.make('squirrel',{d:_a.set(...t[2].p)});if(!A)return null;Q.h=Q.top+.3;Q.a=rnd(6.28);A.tree=Q;A.hid=1;onBark(A);return A;},
 hedgehog(){const d=ringSpot(ANK.hz(.25),0,HH);if(!d)return null;const A=ANK.make('hedgehog',{d});if(!A)return null;A.sz=1.05;const ph=season()?.ph;if(ph>.18&&ph<.62&&Math.random()<.6){A.kids=2;for(let i=0;i<2;i++){const o=ANK.off(d,ANK.side(d,i*2),.4),B=ANK.make('hedgehog',{d:o});if(B){B.mum=A;B.sz=.56;B.nk=i;}}}const g=ANK.off(LIV.you.d,ANK.tang(_a.copy(A.d),LIV.you.d),rnd(7,5));ANK.go(A,g);return A;},
 frog(){const Y=LIV.you;for(let i=0;i<8;i++){const L=state.water.lakes,l=L[Math.floor(rnd(L.length))],c=_a.set(l[0],l[1],l[2]).normalize().clone();if(c.distanceTo(Y.d)*R>l[3]+26)continue;const e=ANK.off(c,ANK.side(c,rnd(6.28)),l[3]),s=ANK.shore(e,-rnd(.9,.4),6);if(!s||s.distanceTo(Y.d)*R<4||s.distanceTo(Y.d)*R>30||ANK.lot(s,2))continue;const A=ANK.make('frog',{d:s});if(!A)return null;A.lift=-.14;A.hid=0;A.was=true;A.sz=rnd(1.2,.9);A.q.push({k:'rise'});return A;}return null;},
 heron(){const Y=LIV.you,A0={K:HN,i:9},s=lakeSpot(A0,Y);if(!s)return null;const A=ANK.make('heron',{d:s});if(!A)return null;fromSky(A,s.clone().multiplyScalar(R+groundH(s)),30,11,4.2);return A;},
 robin:()=>bird('robin'),tit:()=>bird('tit'),
 butterfly(){const d=ringSpot(Math.min(16,ANK.hz(1.2)),0,BF);if(!d)return null;const A=ANK.make('butterfly',{d});if(!A)return null;A.p.copy(A.d).multiplyScalar(R+1);const g=ANK.off(LIV.you.d,ANK.tang(_a.copy(A.d),LIV.you.d),rnd(6,2.5)),b=g.multiplyScalar(R+groundH(g)+.02);A.q.push({k:'fly',b,h:.8,wave:.12,sway:.5,sp:1.5,perch:{k:'flower'}});return A;}};
const ringSpot=(m,x,K)=>{const Y=LIV.you;for(let i=0;i<12;i++){const d=ANK.off(Y.d,ANK.side(Y.d,rnd(6.28)),m*rnd(1.15,1));if(ANK.dry(d,K)&&!ANK.lot(d,K.lot)&&!(fpBlocked(d,groundH(d)+.01)>0))return d;}return null;};
const fromSky=(A,b,m,h,sp)=>{const c=b.clone().normalize(),w=ANK.side(c,rnd(6.28)),s=ANK.off(c,w,Math.min(m,R*1.2)).multiplyScalar(R+h);A.p.copy(s);A.d.copy(s).normalize();A.u.copy(A.d);A.y=h;ANK.tang(A.f.copy(b).sub(s),A.u);A.q.push({k:'fly',b,h:1,T:b.distanceTo(s)/sp});};
const bird=k=>{const A=ANK.make(k,{d:LIV.you.d.clone()});if(!A)return null;A.fr=3;const p=perchFor(A,3,14,3),g=p?null:ANK.spot(A,LIV.you.d,5,11);if(!p&&!g){ANK.drop(A);return null;}const b=p?p.b:g.multiplyScalar(R+groundH(g));fromSky(A,b,18,6,4.8);if(p)Object.assign(A.q[A.q.length-1],p);return A;};
let ST=null,WT=0,ct={};const N={};ANK.dev={};
ANK.world=dt=>{const h=here(),ok=(h==='home'||h==='nhome')&&theme==='earth'&&LIV.you.on&&!CIN.on;if(!ok||state!==ST){if(ANK.L.length&&state!==ST)ANK.clear();/* on other planets their own files bring theirs (13zy-ani-ink) */ST=state;WT=1.2;if(!ok)return;}WT-=dt;if(WT>0)return;WT=.7;
 const Y=LIV.you,S=season(),sd=sunDir.dot(Y.d);ct.night=sd<-.10;ct.dusk=sd<.20;ct.wet=ANK.wet();ct.ph=S?S.ph:.3;ct.snow=S?S.snow:0;ct.ice=ANK.ice();ct.lake=!!(state.water&&state.water.lakes&&state.water.lakes.length);ct.wood=treesBy(Y.d,0,24,6).length;
 for(const k in WANT)N[k]=0;for(let i=ANK.L.length-1;i>=0;i--){const A=ANK.L[i],k=A.K.id;if(N[k]==null||A.gst)continue;if(A.age<=0){if(!A.leave&&!A.mum)N[k]++;continue;}if(A.dist>38&&!A.air||A.age>5&&A.dist>30&&A.hid){ANK.drop(A);continue;}if(!A.leave&&!A.mum)N[k]++;}
 for(const k in WANT){let w=ANK.dev[k]??(ANK.dev.none?0:WANT[k](ct));if(N[k]>w){const A=ANK.L.find(A=>A.K.id===k&&!A.leave&&!A.mum&&!A.gst&&A.md!=='hand');if(A&&!(k==='hedgehog'&&A.dist<6)){A.leave=1;if(A.a.id==='sleep'||A.a.id==='shut')A.a.t=99;}}
  else if(N[k]<w&&Math.random()<(ANK.fast||.22)&&(k!=='heron'||Math.random()<(ANK.fast||.15))){if(!MODEL.ctree||!CT_T)continue;COME[k]();break;/* one at a time */}}};
/* solid ones, on their bones; the frogs and small birds (`soft`): only for blows and food, they stop nobody and get out of your way themselves */
ANK.solid('squirrel',[['Body',[0,.11,-.07],'Chest',[0,.12,.06],.062],['Head',[0,.205,.10],'Head',[0,.205,.13],.045]]);
ANK.solid('hedgehog',[['Body',[0,.085,-.07],'Body',[0,.085,.04],.085],['Head',[0,.07,.10],'Head',[0,.062,.15],.038]]);
ANK.solid('heron',[['Body',[0,.62,-.12],'Body',[0,.64,.09],.125],['LegL2',[.052,.30,-.035],'LegL3',[.052,.03,.01],.045],['LegR2',[-.052,.30,-.035],'LegR3',[-.052,.03,.01],.045],['Body',[0,.55,0],'LegL2',[.052,.30,-.035],.055],['NeckB',[0,.83,.235],'NeckC',[0,.99,.15],.045],['Head',[0,1.14,.19],'Head',[0,1.12,.40],.035]],{big:1});
ANK.solid('frog',[['Body',[0,.047,-.03],'Head',[0,.06,.04],.045]],{soft:1});for(const k of['robin','tit'])ANK.solid(k,[['Body',[0,.075,0],'Head',[0,.137,.032],.040]],{soft:1});
}
