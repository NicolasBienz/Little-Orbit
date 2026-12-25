/* ---------- automatic sliding doors (DOORS with auto:1; build menu: Doors → Automatic doors) ----------
   They run like any door (hinge, pose, openDoors: 11 and 12w4), but autoDoors (11) leaves them alone: AUD.tick opens one when he, his companion or anybody else on foot comes within AUD.IN of the way through, and shuts it
   AUD.WAIT after the last one has gone. Right click = it stays open, once more = by itself again (state.doors[key].stay, saved). Paid with parts (13zy-partspay). slow is how fast the motor runs, as a number (1 = a garage door). */
var AUD={IN:1.9,OUT:2.3,WAIT:1.1,m:new Map(),t:0,who:[]};
{const PI=Math.PI,CYL=DK.CYL;DOOR_SETS.push(['auto','Automatic doors']);
const LED=(id,c,i)=>{const m=new THREE.MeshStandardMaterial({color:0,emissive:c,emissiveIntensity:i});m.name='aud_'+id;return m;},GO=LED('go',0x39ff7a,1.7),NO=LED('no',0xff3a2a,1.5);
const add=(id,name,o,build)=>{const d={id,name,set:'auto',price:0,parts:{emotor:1,glass:10},auto:1,th:'earth',w:o.w||1.7,h:o.h||2.25,fins:o.f,fd:o.d,fr:o.fr||'same',hw:o.hw||'steel',gl:o.gl,slow:o.sp||1.9,snd:'auto',D:o.D||.036,build,make:r=>doorModel(d,r||{})};DOORS.push(d);DOOR_BY[id]=d;return d;};
/* two lamps on the header, both sides: red while it's shut, green while it runs or stands open */
const lamps=(K,x,y,z,r=.016)=>{for(const[m,on]of[[NO,0],[GO,1]]){const c=K.leaf(0,0,0,0,(g,e)=>{g.visible=(Math.abs(e)>.02)===!!on;});K.both(s=>{K.put(c,new THREE.SphereGeometry(r,14,8,0,PI*2,0,PI/2),m,x,y,s*z,{rx:s*PI/2});});}};
/* the eye that sees who comes */
const eye=(K,y,z,m)=>K.both(s=>{K.put(K.F,CYL(.040,.018,26,.046),m||K.M,0,y,s*(z+.009),{rx:PI/2});K.put(K.F,new THREE.SphereGeometry(.031,20,10,0,PI*2,0,PI/2),dMat('g_smoke'),0,y,s*(z+.016),{rx:s*PI/2});K.put(K.F,new THREE.SphereGeometry(.012,12,8),dMat('dark'),0,y,s*(z+.024));});
/* a rubber mat to step on, both sides */
const mat=(K,w,d=.62)=>K.both(s=>{const z=s*(K.dep/2+.035+d/2);K.box(K.F,w,.010,d,dMat('rub'),0,.006,z,{b:.003});for(let i=0;i<Math.round(d/.045);i++)K.box(K.F,w-.08,.005,.016,K.M,0,.0125,z-d/2+.03+i*.045,{b:.001,gr:'h'});});
const two=(K,fn,o={})=>{const w=K.lw/2-.0015;return[-1,1].map(s=>{const c=K.slide(s*(w/2+.0015),w,s*(w-.05),{ls:-s,...o});fn(c,s,w,c.userData.h);return c;});};

/* 1 · a shop front: glass in thin metal, a motor box overhead */
add('adglass','Sliding glass doors',{w:1.8,h:2.3,f:'M,W,L',d:'galu',hw:'steel'},K=>{K.frame('mod',{slot:2});const z=K.dep/2+.055,y=K.H+.115,W=K.W+.10;
 K.both(s=>{K.box(K.F,W,.17,.085,K.Fr,0,y,s*(K.dep/2+.038),{b:.012,gr:'h'});K.box(K.F,W-.05,.012,.004,K.M,0,y-.055,s*(K.dep/2+.0815),{b:.001});for(let i=0;i<9;i++)for(const q of[-1,1])K.box(K.F,.052,.006,.004,dMat('dark'),q*(W/2-.17),y+.050-i*.0115,s*(K.dep/2+.081),{b:.001});});
 eye(K,y+.012,K.dep/2+.078);lamps(K,.115,y+.012,K.dep/2+.080,.013);mat(K,K.W-.12);K.box(K.F,K.lw,.010,.05,K.M,0,.018,0,{gr:'h'});
 two(K,(c,s,w,h)=>{K.sr(c,{st:.046,top:.060,bot:.115,rows:[{f:1,t:'G',sq:1,bead:dMat('rub')}]});K.kick(c,.012,.092);K.bar(c,-s*(w/2-.023),.82,1.32,{r:.010,off:.010});
  /* the rings on the glass, so nobody walks into it */K.both(q=>{for(let i=0;i<5;i++)K.put(c,new THREE.RingGeometry(.017,.026,22),K.M,(i-2)*.105,1.38,q*.0035,{ry:q<0?PI:0,gr:'u'});for(let i=0;i<4;i++)K.put(c,new THREE.CircleGeometry(.010,16),K.M,(i-1.5)*.105,1.38,q*.0035,{ry:q<0?PI:0,gr:'u'});});});});

/* 2 · out of a spaceship: two halves that lock into each other */
add('adspace','Airlock',{w:1.7,h:2.25,f:'M,L,P',d:'walu',fr:'galu',hw:'copper',sp:2.3,D:.044},K=>{K.frame('mod',{slot:2});const dp=K.dep/2,hw=K.W/2;
 /* a heavy collar with cut corners */K.both(s=>{const o=[[-hw-.17,0],[-hw-.17,K.H-.10],[-hw+.02,K.H+.17],[hw-.02,K.H+.17],[hw+.17,K.H-.10],[hw+.17,0],[hw-.012,0],[hw-.012,K.H-.012],[-hw+.012,K.H-.012],[-hw+.012,0]];K.put(K.F,K.plate(o,.050,[],.008),K.Fr,0,0,s*(dp+.024));
  for(const q of[-1,1]){for(let i=0;i<6;i++)K.rivet(K.F,q*(hw+.135),.16+i*.36,s*(dp+.049),.013);K.box(K.F,.052,.70,.010,K.M,q*(hw+.070),1.05,s*(dp+.052),{b:.003});for(let i=0;i<5;i++)K.box(K.F,.034,.090,.008,dMat('ledc'),q*(hw+.070),.77+i*.14,s*(dp+.056),{b:.003});K.box(K.F,.085,.17,.05,K.M,q*(hw+.075),.16,s*(dp+.05),{b:.008});}
  K.box(K.F,.62,.095,.030,K.M,0,K.H+.080,s*(dp+.055),{b:.006,gr:'h'});for(const q of[-1,1])K.box(K.F,.13,.040,.006,dMat('haz'),q*.215,K.H+.080,s*(dp+.072),{b:.001});});
 eye(K,K.H+.080,dp+.068);lamps(K,.090,K.H+.080,dp+.069,.013);
 two(K,(c,s,w,h)=>{const e=-s*w/2,b=s*w/2,a=.13,y1=h*.36,y2=h*.47,y3=h*.60,y4=h*.71,/* the seam: a tooth of the left half goes into the right one */E=x=>e+x,P=[[b,0],[E(0),0],[E(0),y1],[E(a),y2],[E(a),y3],[E(0),y4],[E(0),h],[b,h]],cx=s*w*.10+(s<0?-.02:.06),cy=h*.655,r=.135;
  if(s>0)P.reverse();K.put(c,K.plate(P,K.D,[K.circP(r,40,cx,cy)],.004),K.L);K.glass(c,r*2,r*2,cx,cy);
  K.both(q=>{K.put(c,new THREE.TorusGeometry(r+.012,.017,12,44),K.M,cx,cy,q*(K.D/2+.004));for(let i=0;i<8;i++)K.rivet(c,cx+(r+.050)*Math.cos(i*PI/4+.39),cy+(r+.050)*Math.sin(i*PI/4+.39),q*K.D/2,.009);
   /* ribs and a panel below */for(let i=0;i<4;i++)K.box(c,w*.60,.026,.014,K.L,b-s*w*.40,.20+i*.085,q*(K.D/2+.006),{b:.006,gr:'h'});K.box(c,w*.60,.014,.008,dMat('ledc'),b-s*w*.40,h-.13,q*(K.D/2+.004),{b:.002});
   /* a striped edge along the seam */const S=[[E(0),0],[E(0),y1],[E(a),y2],[E(a),y3],[E(0),y4],[E(0),h]];for(let i=0;i<5;i++){const[A,B]=[S[i],S[i+1]],L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=Math.atan2(B[1]-A[1],B[0]-A[0]);K.box(c,L-.004,.034,.006,dMat('haz'),(A[0]+B[0])/2+s*.021*Math.sin(t),(A[1]+B[1])/2-s*.021*Math.cos(t),q*(K.D/2+.001),{rz:t,b:.001});}});},{dx:0});});

/* 3 · clockwork: a wheel overhead draws both halves apart by their racks */
add('adgear','Clockwork doors',{w:1.7,h:2.1,f:'W,P',d:'walnut',hw:'brass',gl:'reed',sp:1.7,D:.040},K=>{K.frame('mod');const z=K.dep/2+.052,R0=.105,w=K.lw/2+.018,dx=w-.03,yA=K.H+.095,yG=yA+R0+.012,yB=yG+R0+.012,M=K.M,iron=finMat('iron'),n=20;
 const rack=(c,x0,x1,y,up,zz)=>{const L=x1-x0;K.box(c,L,.030,.020,M,(x0+x1)/2,y-up*.018,zz,{b:.002,gr:'h'});const p=2*PI*R0/n;for(let i=0;i<Math.floor(L/p);i++)K.box(c,p*.46,.022,.018,M,x0+p*(i+.5),y+up*.006,zz,{b:.004});};
 for(const s of[-1,1]){const c=K.slide(s*(w/2+.001),w,s*dx,{z,y:.016,h:K.H+.02,ls:-s}),h=c.userData.h,cx=s*(w/2+.001);
  K.sr(c,{st:.085,top:.095,bot:.17,rail:.08,rows:[{f:1.5,t:'G',mun:[2,3],mw:.018,sq:1},{f:1,t:'R'}]});K.both(q=>{for(const y of[.05,h-.05])for(const x of[-1,1])K.rivet(c,x*(w/2-.040),y,q*K.D/2,.011);});K.bar(c,-s*(w/2-.042),.86,1.24,{r:.010,off:.034,front:1});K.flush(c,-s*(w/2-.042),1.03);
  /* straps up to the rack */if(s<0){for(const x of[-.26,.20])K.box(c,.040,yA-h+.10,.010,M,x,h+(yA-h)/2-.045,K.D/2+.004,{b:.002});rack(c,-w/2+.04-cx*0,-cx+dx+.12,yA-.016,1,.024);}
  else{K.box(c,.040,yB-h+.12,.010,M,w/2-.06,h+(yB-h)/2-.040,-K.D/2+.006,{b:.002});rack(c,-cx-dx-.12,w/2-.02,yB-.016,-1,.024);K.box(c,.030,.030,.050,M,w/2-.06,yB+.004,.0,{b:.003});}}
 /* the rail it all hangs on */K.box(K.F,2*w+2*dx,.026,.012,iron,0,K.H+.052,z-.036,{b:.002,gr:'h'});for(const x of[-1.5,-.75,0,.75,1.5])K.put(K.F,CYL(.010,.05,12),iron,x*w/1.0*.98,K.H+.052,z-.055,{rx:PI/2});
 /* the board behind the wheel, its bearing, the motor in its box */K.put(K.F,K.plate([[-.21,-.02],[.21,-.02],[.25,.10],[.16,.33],[-.16,.33],[-.25,.10]],.016,[],.003),K.Fr,0,K.H+.035,K.dep/2+.008,{gr:'h'});K.put(K.F,CYL(.016,.085,16),iron,0,yG,z-.005,{rx:PI/2});
 const G=(x,y,r,k,zz,m2,rot)=>{const c=K.leaf(x,y,zz,0,(g,e)=>{g.rotation.z=rot*Math.abs(e)*dx/r;}),P=[];for(let i=0;i<k;i++){const a=i/k*2*PI,d=2*PI/k;for(const[t,q]of[[-.30,-.012],[-.17,.012],[.17,.012],[.30,-.012]])P.push([(r+q)*Math.cos(a+t*d),(r+q)*Math.sin(a+t*d)]);}
  const H=r>.08?[0,1,2,3,4].map(i=>K.circP(r*.20,14,r*.56*Math.cos(i*PI*.4+.3),r*.56*Math.sin(i*PI*.4+.3))):[];K.put(c,K.plate(P,.018,H,.002),m2,0,0,0,{gr:'u'});K.put(c,CYL(r*.26,.032,20),iron,0,0,0,{rx:PI/2});K.put(c,new THREE.SphereGeometry(r*.13,12,8),m2,0,0,.017);};
 G(0,yG,R0,n,z+.024,M,-1);/* a small wheel from the motor drives it */const r2=.046;G(-(R0+r2+.002)*Math.cos(.0)*.0,yG,r2,9,z+.050,finMat('copper'),-R0/r2*(r2/R0));
 /* the other side of the wall: a clock-like cover, the way through is the same */K.put(K.F,CYL(.095,.022,36),M,0,K.H+.14,-(K.dep/2+.012),{rx:PI/2});K.put(K.F,CYL(.078,.026,36),K.Fr,0,K.H+.14,-(K.dep/2+.013),{rx:PI/2});eye(K,K.H+.14,K.dep/2+.020);lamps(K,.165,K.H+.075,K.dep/2+.017,.012);});

/* 4 · the picture palace: a sunrise over both halves, split down the middle */
add('addeco','Picture palace doors',{w:1.8,h:2.35,f:'P,W',d:'burg',fr:'black',hw:'brass',gl:'frost',sp:1.7},K=>{K.frame('mod',{slot:2});const M=K.M,dp=K.dep/2,hw=K.W/2;
 /* stepped sides and a stepped top */K.both(s=>{for(const[k,ox,oh]of[[0,.050,0],[1,.105,-.18],[2,.160,-.36]]){for(const q of[-1,1]){K.box(K.F,.050,K.H+.09+oh,.040-k*.009,K.Fr,q*(hw+ox-.015),(K.H+.09+oh)/2,s*(dp+.018-k*.004),{b:.004});K.box(K.F,.008,K.H+.06+oh,.006,M,q*(hw+ox-.015),(K.H+.06+oh)/2,s*(dp+.040-k*.0085),{b:.002});}}
  for(let k=0;k<3;k++){K.box(K.F,K.W+.06-k*.36,.070,.050-k*.010,K.Fr,0,K.H+.052+k*.070,s*(dp+.020),{b:.004,gr:'h'});K.box(K.F,K.W+.02-k*.36,.009,.006,M,0,K.H+.080+k*.070,s*(dp+.046-k*.005),{b:.002});}
  for(let i=-4;i<=4;i++)if(Math.abs(i)>1)K.put(K.F,new THREE.SphereGeometry(.017,14,8),dMat('led'),i*.17,K.H+.046,s*(dp+.048));});
 eye(K,K.H+.120,dp+.041);lamps(K,.105,K.H+.120,dp+.042,.012);mat(K,K.W-.16,.50);
 two(K,(c,s,w,h)=>{const e=-s*(w/2),y0=h*.50,ro=w*.80,ri=w*.30;/* the panes are cut out of the leaf: rays of glass */const ray=(a,b,r1,r2)=>[[r1,a],[r2,a],[r2,(a+b)/2],[r2,b],[r1,b],[r1,(a+b)/2]].map(([r,t])=>[e+s*r*Math.cos(t),y0+r*Math.sin(t)]),A=[];for(let i=0;i<5;i++){const a=.05+i*PI/10,b=a+PI/10-.10;A.push(ray(a+.02,b,ri+.05,ro));}
  const P=[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];K.put(c,K.plate(P,K.D,A,.002),K.L);K.glass(c,w*.86,w*.86,s*w*.02,y0+w*.42);
  K.both(q=>{const zf=q*(K.D/2+.002);for(let i=0;i<=5;i++){const a=.02+i*(PI/2-.04)/5,L=ro+.05-ri;K.box(c,L,.009,.007,M,e+s*(ri+L/2)*Math.cos(a),y0+(ri+L/2)*Math.sin(a),zf,{rz:s*a,b:.002});}
   /* half a sun, and rings round it */const arc=(r0,r1,d,m)=>{const O=[];for(let i=0;i<=14;i++){const a=i/14*PI/2;O.push([e+s*r1*Math.cos(a),y0+r1*Math.sin(a)]);}if(r0<.001)O.push([e,y0]);else for(let i=14;i>=0;i--){const a=i/14*PI/2;O.push([e+s*r0*Math.cos(a),y0+r0*Math.sin(a)]);}if(s<0)O.reverse();K.put(c,K.plate(O,d,[],.0015),m,0,0,zf);};arc(0,ri-.02,.012,M);arc(ri,ri+.012,.012,M);arc(ro+.030,ro+.044,.010,M);
   K.box(c,w-.01,.012,.010,M,0,y0-.012,zf,{b:.002});for(let i=0;i<4;i++)K.box(c,w*(.80-i*.17),.010,.008,M,e+s*w*(.80-i*.17)/2,y0-.085-i*.052,zf,{b:.002});for(const y of[h-.07,h-.095])K.box(c,w-.02,.008,.008,M,0,y,zf,{b:.002});});
  K.kick(c,.03,.20);K.bar(c,-s*(w/2-.045),y0-.42,y0-.10,{r:.011,off:.010});});});

/* ---- its sound: the motor, the wheels in the rail, the rubber meeting ---- */
{const n0=doorNoise;doorNoise=function(open,k){if(k!=='auto')return n0(open,k);const r=.97+Math.random()*.06;sample('gd-motor',{g:.10,rate:1.5*r,dur:.8});sample('foley-glass-slide',{rate:.80*r,g:.20});sample('foley-plastic-slide',{rate:.9*r,g:.12});sample(open?'impact-light-soft':'impact-medium-soft',{at:.78,rate:.85*r,g:.16});return true;};}

/* ---- who stands before it ---- */
const _q=new THREE.Vector3(),_e=new THREE.Vector3(),W=[];let wn=0;const some=(p,y)=>{const w=W[wn]||(W[wn]={p:new THREE.Vector3(),y:0});wn++;w.p.copy(p).normalize();w.y=y;};
const gather=()=>{wn=0;if(!fp)return;if(!fp.inRocket)some(fp.p,fp.y);if(compShown())for(const[k,C]of[['marmot',COMP.M],['alien',COMP.A]])if(C.p&&compWith(k))some(C.p,C.y);
 for(const n of NCP.L)if(n&&n.p&&n.p.isVector3&&n.p.lengthSq()>1){const l=n.p.length();if(_q.copy(n.p).divideScalar(l).dot(fp.p)>.8)some(_q,l-R);}};
const far=(D,w)=>{if(D.dir.dot(w.p)<.5||Math.abs(w.y-D.h)>1.4)return 99;_e.copy(w.p).sub(D.dir).multiplyScalar(R);return Math.hypot(Math.max(0,Math.abs(_e.dot(D.a))-Math.max(0,D.hw-.2)),_e.dot(D.n));};
AUD.tick=dt=>{AUD.t+=dt;if(AUD.t<.1)return;const T=AUD.t;AUD.t=0;if(flight)return;let any=0;for(const k in state.doors){const d=state.doors[k],def=DOOR_BY[d.type];if(!def||!def.auto||d.bp)continue;if(!any){any=1;gather();}const D=doorInfo(k);if(!D)continue;let S=AUD.m.get(k);if(!S)AUD.m.set(k,S={q:0});const on=openDoors.has(k);let m=99;for(let i=0;i<wn;i++)m=Math.min(m,far(D,W[i]));const car=CAR.on?3+Math.abs(CAR.v)*1.2:0;
  if(d.stay||m<(on?AUD.OUT:AUD.IN)+car)S.q=AUD.WAIT;else S.q-=T;const want=S.q>0;if(want===on)continue;const o=doorObj(k);if(!o)continue;const h=m;/* too far off to be heard */const mu=!fp||D.dir.angleTo(fp.p)*R>9||Math.abs(D.h-fp.y)>4;const s0=RSL.mute;if(mu)RSL.mute=1;try{toggleDoor(o);}finally{RSL.mute=s0;}}
 if(!any&&AUD.m.size)AUD.m.clear();};
/* the hand on it: stays open, or by itself again */
{const c0=clickDoor;clickDoor=function(o){const k=o.userData.key,d=state.doors[k],def=d&&DOOR_BY[d.type];if(!def||!def.auto)return c0(o);if(d.stay)delete d.stay;else d.stay=1;AUD.t=1;save();try{sample('mechanical-latch-light',{g:.3});}catch(e){}toast(d.stay?'Door stays open':'Door opens by itself',true);};}}
