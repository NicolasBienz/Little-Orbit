/* ---------- what the zoo's animals do (13zx-creatures3b) ---------- meals, habits, sleep, on top of the poses of 13zx-creatures3. Where they do it (trough, tree, pond), who they look at, hitboxes and feeding by hand: 13zy-zoo-live.
   · ZLV.A[kind][act] = {w how often, T seconds, i/o seconds to get into it and out of it, b the act of 13zx-creatures3 it builds on, f(S,p,u,T) the rest: p 0..1 through it, u seconds into it, T the animal's own clock,
       n r h c  how much oftener at night, in rain, in heat, in the cold (1), dn 1 it's down: it gets up before it goes anywhere, hp how far the head goes down (13zx-creatures3's own graze), m 1 the mouth is brought to S.mh metres up (food, water), go 0 never by itself}
   · In f: r(bone,x,y,z) turns, t moves, (added, as far as the act is eased in), ft(leg,dz,dy,dx,pitch) moves a foot, fk(leg,how much,hip,knee,out) hangs a leg from its hip instead, sz(bone,s) sizes a prop, ky(p,t0,v0,t1,v1,...) keys. S.zs = the act {n name, t, T, e eased, d side ±1, v 0..1 this time's own}.
   · CRK.zoo is replaced for these kinds: it picks the next act (`mind`), keeps its clock, adds it, then a gallop when it runs. ZLV.do(S,act,secs) starts one, ZLV.down(S) is it lying or getting up, ZLV.W = night, rain, hot, cold (0..1).
   · PARTS = tongues, food in the mouth, stones: bones scaled to nothing until an act shows them.
   · ZLV.caps(kind,B) its hitbox, worked out from the bones as they are now.   Look at them: tools/items/zoostrip.js */
var ZLV={A:{},W:{night:0,rain:0,snow:0,hot:0,cold:0},P:{},SEG:{}};
{const{ss,mix,add,nrm}=CRK,sin=Math.sin,cos=Math.cos,PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min,rnd=(a,b)=>a+Math.random()*(b-a),A=ZLV.A,W=ZLV.W;
/* smooth keys: ky(p, t0,v0, t1,v1, ...) */
const ky=function(p){const a=arguments,n=a.length;if(p<=a[1])return a[2];for(let i=3;i<n;i+=2)if(p<a[i]){const u=(p-a[i-2])/(a[i]-a[i-2]);return a[i-1]+(a[i+1]-a[i-1])*u*u*(3-2*u);}return a[n-1];};
/* ---- the body being posed ---- */
let B=null,E=0,RC=0;/* RC: how far D.rc brings what a hand or foot holds to the mouth */const FT=new Float32Array(16),FK=new Float32Array(16);
const r=(n,x,y=0,z=0)=>{const i=B.ix[n];if(i==null)return;const R=B.R;R[i*3]+=x*E;R[i*3+1]+=y*E;R[i*3+2]+=z*E;},
 t=(n,x,y,z)=>{const i=B.ix[n];if(i==null)return;const R=B.T;R[i*3]+=x*E;R[i*3+1]+=y*E;R[i*3+2]+=z*E;},
 /* towards this and away from what the pose had */to=(n,x,y=0,z=0,k=1)=>{const i=B.ix[n];if(i==null)return;const R=B.R,e=E*k;R[i*3]+=(x-R[i*3])*e;R[i*3+1]+=(y-R[i*3+1])*e;R[i*3+2]+=(z-R[i*3+2])*e;},
 ft=(i,dz,dy=0,dx=0,p=0)=>{FT[i*4]+=dz*E;FT[i*4+1]+=dy*E;FT[i*4+2]+=dx*E;FT[i*4+3]+=p*E;},
 fk=(i,k,h,q,z=0)=>{FK[i*4]=k*E;FK[i*4+1]=h;FK[i*4+2]=q;FK[i*4+3]=z;},
 sz=(n,s)=>B.s(n,max(.001,s)),
 /* the whole body turned about the point c metres up between its feet */
 about=(c,x,z)=>{const i=B.ix.Body*3,py=B.p[i+1]-c,pz=B.p[i+2],ex=x*E,ez=z*E,y1=py*cos(ex)-pz*sin(ex),z1=py*sin(ex)+pz*cos(ex);B.R[i]+=ex;B.R[i+2]+=ez;B.T[i]+=-y1*sin(ez);B.T[i+1]+=y1*cos(ez)-py;B.T[i+2]+=z1-pz;};
{const l0=CRK.Body.prototype.leg;CRK.Body.prototype.leg=function(i,dz=0,dy=0,dx=0,p=0,k=1){const L=this.LG||(this.LG=new Float32Array(20)),o=i*5;if(i<4){L[o]=dz;L[o+1]=dy;L[o+2]=dx;L[o+3]=p;L[o+4]=k;this.LM|=1<<i;}return l0.call(this,i,dz,dy,dx,p,k);};}
/* chewing: a jaw that goes round */
const chew=(k,s,T)=>r('Jaw',.07*k*(1+sin(T*s)),0,.09*k*cos(T*s)),blk=(S,v)=>{S.blk=max(S.blk||0,v*E);},ear=(x,z=0)=>{r('EarL',x,0,-z);r('EarR',x,0,z);};
/* ================= llama ================= legs: 0 front left, 1 back left, 2 front right, 3 back right */
const quadLie=(pitch)=>(S,p,u)=>{const q=S.zs;/* going down and getting up: one end first */const a=min(1,q.t/q.i),b=min(1,(q.T-q.t)/q.o),k=sin(PI*min(a,b));B.R[B.ix.Body*3]+=pitch*k*(b<1?.8:1);};
const llLie=quadLie(.30);
A.llama={
 lie:{w:.9,T:18,i:2.4,o:2,dn:1,n:3,r:.3,f(S,p,u,T){llLie(S,p,u);if(S.zs.v>.4)chew(.8,6,T);}},
 sleep:{w:0,n:9,T:34,i:3.2,o:2.6,dn:1,b:'lie',f(S,p,u,T){llLie(S,p,u);const k=ss(.05,.16,p)*ss(.97,.88,p),br=.012*sin(T*1.1);to('NeckA',1.62+br,S.zs.d*.35,0,k);to('NeckB',.42,S.zs.d*.45,0,k);to('Head',-1.52,S.zs.d*.2,.1,k);to('Jaw',0,0,0,k);r('EarL',.5*k,0,-.35*k);r('EarR',.5*k,0,.35*k);blk(S,k);}},
 graze:{w:3.2,T:15,i:1.1,o:1,n:.3,hp:.85,m:1,mh:.02,f:tuft('hay')},
 browse:{go:0,T:12,i:1.1,o:1,m:1,mh:.6,hp:.2,f:tuft('hay')},
 drink:{go:0,T:9,i:1.1,o:1.2,m:1,mh:.4,hp:.35,f(S,p,u,T){const k=ss(.12,.16,u%4.4/4.4)*ss(.86,.80,u%4.4/4.4);r('Jaw',.05*k*(1+sin(T*13)));r('NeckA',-.02*k*sin(T*6.5));ear(.35);/* now and then up, dripping */r('NeckB',-.32*(1-k));r('Head',.2*(1-k));}},
 look:{w:1.4,T:4,r:.6},shake:{w:.7,T:1.6,r:4},hum:{w:.8,T:3},
 nibble:{w:1,T:6,i:1.1,o:1,f(S,p,u,T){const d=S.zs.d,k=.5+.5*sin(T*1.2);r('NeckA',.55+.12*k,d*1.15);r('NeckB',.55,d*1.0);r('Head',.30+.07*sin(T*12),d*.55,-d*.3);r('Jaw',.09*(1+sin(T*12)));r('Body',0,d*.06,d*.03);ear(.3);}},
 scratch:{w:.6,T:4,i:.8,o:.8,f(S,p,u,T){/* a hind foot to the ear */const d=S.zs.d,l=d>0?1:3,s=sin(T*17);r('Body',.03,-d*.05,-d*.05);t('Body',-d*.05,-.03,0);r('NeckA',1.45,d*.9);r('NeckB',.45,d*.95);r('Head',-.2,d*.35,-d*.35+.04*s);ft(l,.40+.035*s,.56+.03*s,d*.06,-.9);blk(S,.8);}},
 spit:{w:.12,T:2.4,i:.25,o:.7,f(S,p,u,T){const k=ky(p,0,0,.34,1,.42,-1.1,.55,-.8,1,0);r('NeckA',-.30*k);r('NeckB',-.38*k);r('Head',-.42*max(0,k)+.35*max(0,-k));r('Jaw',.34*ky(p,.3,0,.40,1,.6,.5,.9,0));ear(1.0*ky(p,0,0,.2,1,.8,1,1,0),.5);if(ev(S,p,.40))ZLV.spray(S,'Head',[0,1.62,.80],'drop',9,2.6);}},
 roll:{w:.35,T:9,i:1.8,o:2,dn:1,b:'lie',r:.1,n:.1,f(S,p,u,T){llLie(S,p,u);/* a dust bath: over on its back, legs in the air, wriggling */const d=S.zs.d,k=ky(p,.18,0,.32,.75,.38,1,.62,1,.76,0),w=sin(T*6.5);r('Body',.05*w*k,.05*w*k,d*2.55*k+.14*w*k);t('Body',-d*.18*k,-.12*k,0);for(let i=0;i<4;i++)fk(i,ss(.1,.5,k),(i%2?-.5:.5)+.45*sin(T*5+i*1.7),i%2?.9:-.9,0);r('NeckA',1.20*k,-d*.2*k);r('NeckB',.25*k);r('Head',-.5*k,0,.3*w*k);if(k>.8&&Math.random()<.2)ZLV.puff(S,.35);}},
 stretch:{w:.5,T:4.5,i:.6,o:.6,n:.6,f(S,p,u,T){const k=ky(p,0,0,.35,1,.6,1,1,0),y=ky(p,.3,0,.42,1,.62,1,.75,0);t('Body',0,-.05*k,.10*k);r('Body',-.07*k);r('NeckA',.42*k);r('NeckB',-.12*k);r('Head',-.55*k-.18*y);r('Jaw',.62*y);r('Tail',.9*k);ft(1,-.06*k);ft(3,-.16*k);ear(.45*y);blk(S,y);}},
 alert:{w:.35,T:5,i:.35,o:.8,n:1,f(S,p,u,T){r('NeckA',-.16);r('NeckB',-.10);r('Head',.10);r('EarL',-.28,.25*sin(T*2.2),.05);r('EarR',-.28,.25*sin(T*2.2),-.05);t('Body',0,.02,.02);r('Tail',.9);}},
 pronk:{w:.18,T:3.6,i:.2,o:.3,n:0,f(S,p,u,T){const c=u*2.6%1,h=sin(PI*ss(.12,.9,c)),q=ss(.12,0,c)+ss(.88,1,c);t('Body',0,.24*h-.07*q,0);r('Body',.10*cos(PI*c)*h);for(let i=0;i<4;i++)ft(i,(i%2?-.05:.05)*h,.26*h,0,i%2?.5*h:-.2*h);r('NeckA',.10*q-.10*h);r('Tail',1.2);ear(-.2);}},
 greet:{go:0,T:5,i:.8,o:.8,f(S,p,u,T){const k=1+.12*sin(T*2);r('NeckA',.48*k);r('NeckB',.22);r('Head',-.60+.05*sin(T*9));ear(-.2);r('Tail',.4);}},
 wrestle:{go:0,T:7,i:.6,o:.7,f(S,p,u,T){const d=S.zs.d,k=sin(u*2.1+S.i);r('NeckA',.35+.12*k,d*.35);r('NeckB',.25*k,d*.25,-d*(.35+.25*k));r('Head',-.2,0,-d*.2);r('Body',.02*k,0,d*.05*k);t('Body',d*.05*k,0,.05*k);ear(.8,.3);}},
 startle:{go:0,T:1.1,i:.08,o:.5,f(S,p){const h=sin(PI*ss(.05,.55,p));t('Body',0,.22*h-.05*ss(.6,.75,p)*ss(1,.8,p),0);r('Body',-.12*h);for(let i=0;i<4;i++)ft(i,0,.2*h,0,.3*h);r('NeckA',-.35*h);r('Jaw',.4*h);ear(.7);}}};
/* a tuft: down to it, pull it off, chew with the ends hanging out. hoisted: the tables above use it */
function tuft(bit){return(S,p,u,T)=>{const L=3.4+S.zs.v,c=u%L/L,pull=ky(c,0,0,.10,.15,.17,-1,.26,0);r('Head',-.20*pull,.18*sin(u*.9+S.i)*S.zs.d,.10*pull*S.zs.d);r('NeckB',.10*pull,.12*sin(u*.45)*S.zs.d);const o=ky(c,.02,0,.06,1,.12,0);r('Jaw',.28*o);const fd=S.zs.d*.10*((S.mh??0)<.5?1:0);ft(0,fd);ft(2,-fd);if(c>.2)chew(.9,8.5,T);sz('Food',E*ky(c,.10,0,.14,1,.35,.95,.95,0));if(ev(S,c,.17))ZLV.spray(S,'Food',null,bit,3,.6);};}
/* once, when p passes x */
function ev(S,p,x){const m=S.zs.m,l=m[x];m[x]=p;return l!=null&&l<x&&p>=x;}
/* ================= giraffe ================= */
const giLie=(S,k)=>{t('Body',0,-1.30*k,0);ft(0,-.10*k,0,-.02*k);ft(2,-.34*k,0,.02*k);ft(1,.42*k,0,.10*k);ft(3,.30*k,0,-.04*k);const q=S.zs,a=min(1,q.t/q.i),b=min(1,(q.T-q.t)/q.o);r('Body',.22*sin(PI*min(a,b)));};
A.giraffe={
 look:{w:1.2,T:5},
 browse:{go:0,T:17,i:1.6,o:1.4,m:1,mh:4,f(S,p,u,T){const L=4.6+S.zs.v,c=u%L/L,tg=ky(c,0,0,.12,1,.22,.8,.30,0),pull=ky(c,.18,0,.27,1,.40,0);r('Tongue',-.75*tg+.9*ss(.10,.2,c)*tg,.5*sin(u*3)*tg);r('Tongue2',-.3*tg+1.2*ss(.12,.2,c)*tg);B.s('Tongue',max(.001,tg*E));r('Jaw',.22*ky(c,0,0,.08,1,.30,.7,.36,0));r('Head',-.24+.28*pull,.12*sin(u*.8),.16*pull*S.zs.d);r('NeckB',-.06*pull);if(c>.34)chew(1,6,T);sz('Food',E*ky(c,.22,0,.27,1,.4,.9,.97,0));if(ev(S,c,.28))ZLV.spray(S,'Food',null,'leaf',4,.5);ear(-.15);}},
 drink:{go:0,T:13,i:1.7,o:1.5,m:1,mh:.38,f(S,p,u,T){const c=u%6/6,k=ky(c,0,1,.62,1,.72,0,.92,0,1,1);r('Jaw',.05*k*(1+sin(T*11)));r('NeckA',-.22*(1-k));r('Head',.35*(1-k));if(ev(S,c,.74))ZLV.spray(S,'Head',[0,3.66,1.5],'drop',5,.4);ear(.3);}},
 ruminate:{w:1.6,T:16,i:.8,o:.8,n:.8,f(S,p,u,T){/* a bolus comes up, is chewed, goes down */const c=u%7/7;chew(c>.12&&c<.86?1.1:0,6.4,T);r('Head',.12+.06*sin(T*3.2)-.12*ky(c,0,0,.05,1,.12,0));r('NeckA',.04*sin(T*.7));blk(S,.35);}},
 lick:{w:.8,T:3.6,i:.4,o:.5,f(S,p,u,T){const k=ky(p,.1,0,.25,1,.8,1,.95,0),q=sin(T*4.2);B.s('Tongue',max(.001,k*E));r('Tongue',-1.0*k-.35*q*k,.45*cos(T*4.2)*k);r('Tongue2',-1.25*k,.4*q*k);r('Jaw',.20*k);r('Head',-.18*k,0,.12*q*k);}},
 flank:{w:.8,T:7,i:1.6,o:1.5,f(S,p,u,T){const d=S.zs.d;r('NeckA',.85,d*1.5);r('NeckB',.55,d*1.15);r('Head',.35+.05*sin(T*9),d*.5,-d*.3);r('Jaw',.10*(1+sin(T*9)));ear(.2);}},
 stomp:{w:.6,T:2.6,i:.3,o:.4,f(S,p,u,T){const l=S.zs.d>0?0:2,c=p*2%1,h=ky(c,.05,0,.35,1,.5,1,.60,0);ft(l,.10*h,.34*h,0,.9*h);r('Body',-.015*h,0,S.zs.d*-.02*h);r('NeckA',.05*h);r('Head',.12*sin(T*3));}},
 rub:{go:0,T:8,i:1,o:1,f(S,p,u,T){const k=sin(T*2.4);r('NeckA',.15,S.zs.d*.5,S.zs.d*.10*k);r('NeckB',.1,0,S.zs.d*.22*k);r('Head',.1,0,-S.zs.d*.35*k);t('Body',S.zs.d*.05*k,0,0);blk(S,.6);}},
 doze:{w:.2,n:5,T:20,i:2.4,o:1.6,f(S,p,u,T){const k=.5+.5*sin(T*.5);r('NeckA',.55+.04*k);r('NeckB',.22);r('Head',-.15+.05*k);ear(.45,.3);blk(S,.86);}},
 lie:{w:.35,T:26,i:3.4,o:3,dn:1,n:2,r:.2,f(S,p,u,T){giLie(S,1);r('NeckA',.05*sin(T*.6));if(S.zs.v>.3)chew(1,6,T);}},
 sleep:{w:0,n:3.2,T:28,i:3.6,o:3,dn:1,f(S,p,u,T){giLie(S,1);/* the neck laid back over the flank, for a few minutes only */const k=ss(.10,.24,p)*ss(.95,.84,p),d=S.zs.d;to('NeckA',.62*k,d*1.95*k,0,1);to('NeckB',1.15*k,d*.85*k,0,1);to('Head',.35*k,d*.45*k,0,1);ear(.5*k,.4*k);blk(S,k);}},
 necking:{go:0,T:9,i:.6,o:.8,f(S,p,u,T){const d=S.zs.d,c=(u*.42+S.i*.5)%1,k=ky(c,0,0,.35,-.8,.55,1,.7,.6,1,0);r('NeckA',.12,d*.25*k,-d*.42*k);r('NeckB',.05,d*.2*k,-d*.42*k);r('Head',.1,0,-d*.35*k);t('Body',d*.06*k,0,0);r('Body',0,0,-d*.02*k);ft(0,0,0,.06);ft(2,0,0,-.06);}},
 greet:{go:0,T:5,i:1,o:1,f(S,p,u,T){r('NeckA',.42);r('NeckB',.1);r('Head',-.45+.04*sin(T*7));ear(-.2);}},
 startle:{go:0,T:1.3,i:.1,o:.6,f(S,p){const h=sin(PI*ss(.05,.6,p));t('Body',0,.16*h,-.05*h);r('Body',-.10*h);ft(0,.05*h,.35*h,0,.8*h);ft(2,.02*h,.28*h,0,.8*h);r('NeckA',-.22*h);ear(.6);}}};
/* ================= jaguar ================= */
const caLie=quadLie(-.16);
A.jaguar={
 sit:{w:1.1,T:9,i:.9,o:.8,n:.6},lie:{w:1.4,T:15,i:1.6,o:1.3,dn:1,n:.3,f:caLie},look:{w:1,T:4},
 stretch:{w:.8,T:4.4,i:.9,o:.8,n:.8},groom:{w:1.2,T:8,i:.8,o:.8,n:.5,f(S,p,u,T){B.s('Tongue',max(.001,E*(.5+.5*sin(T*7))));}},
 sleep:{w:1.3,n:.1,T:32,i:2.4,o:2,dn:1,b:'lie',f(S,p,u,T){/* on its side, paws that run in its dreams */const d=S.zs.d,k=ss(.05,.15,p)*ss(.97,.88,p),tw=ss(.6,1,sin(T*.45+S.i))*sin(T*15);r('Body',0,0,d*1.18*k);t('Body',-d*.10*k,-.045*k,0);r('Chest',0,0,d*.12*k);for(let i=0;i<4;i++)fk(i,k,(i%2?-.35:-.75)+.10*tw*(i&1?1:-1),(i%2?.9:.7)+.12*tw,d*(i<2===d>0?-.05:.10));to('NeckA',.10,-d*.1,d*.15,k);to('Head',.10+.01*sin(T*1.1),0,d*.10,k);to('Tail',.25,-d*.10,0,k);to('Tail2',.35+.1*sin(T*.8),0,0,k);to('Tail3',.45,0,0,k);blk(S,k);t('Body',0,.004*sin(T*1.3),0);}},
 eat:{go:0,T:19,i:1.4,o:1.2,dn:1,b:'lie',f(S,p,u,T){caLie(S,p,u);const L=3.3,c=u%L/L,b=ky(c,0,0,.12,1,.42,1,.55,0),tear=ky(c,.28,0,.40,1,.50,0),d=Math.floor(u/L)%2?1:-1;sz('Meat',E*ky(p,.02,1,.92,.30,1,.05));r('NeckA',.72*b-.62*tear,d*.10*b);r('Head',.32*b-.22*tear,d*.10*b,d*.55*b);r('Jaw',.42*ky(c,.04,0,.10,1,.20,.2,.27,1,.34,.2,.5,0)+(c>.55?.09*(1+sin(T*13)):0));ft(0,.04,.05,-.05,.2);ft(2,.04,.05,.05,.2);sz('Food',E*ky(c,.38,0,.44,1,.62,.7,.85,0));if(ev(S,c,.40))ZLV.spray(S,'Head',[0,.74,.74],'meat',2,.7);if(p>.93)B.s('Tongue',E);ear(.25,.2);}},
 drink:{go:0,T:9,i:1,o:.9,m:1,mh:.14,f(S,p,u,T){/* the front low, the tongue quick */const k=ss(.02,.12,p)*ss(1,.9,p),q=sin(T*19);r('Body',.17*k);t('Body',0,-.10*k,.02*k);ft(0,.10*k);ft(2,.10*k);r('NeckA',.62*k);r('Head',-.10*k);B.s('Tongue',max(.001,E*k*(.75+.35*q)));r('Tongue',.55+.55*q);r('Jaw',.12*k*(1.2+.6*q));if(Math.random()<.04)ZLV.spray(S,'Tongue',null,'drop',1,.4);}},
 roll:{w:.6,T:7,i:1.1,o:1.1,dn:1,b:'lie',n:.8,f(S,p,u,T){const d=S.zs.d,k=ky(p,.08,0,.22,.85,.3,1,.72,1,.90,0),w=sin(T*3.4);r('Body',0,.10*w*k,d*2.85*k+.20*w*k);t('Body',-d*.10*k,.02*k,0);for(let i=0;i<4;i++)fk(i,ss(.1,.45,k),(i%2?-1.0:-.9)+.45*sin(T*5.3+i*2),(i%2?1.5:1.7)+.35*sin(T*4.1+i),(i<2?1:-1)*.18);r('NeckA',-.15*k,.35*w*k);r('Head',.25*k,.4*w*k,.2*w*k);r('Jaw',.18*k*(1+w));r('Tail',.4*k,.5*sin(T*2.4)*k);}},
 claws:{go:0,T:7,i:1,o:1,f(S,p,u,T){/* up against the wood, one paw after the other */const k=ss(.02,.12,p)*ss(1,.9,p),a=T*6;r('Body',-.72*k);t('Body',0,.10*k,-.02*k);for(const i of[0,2]){const q=sin(a+i*PI/2);ft(i,(.20+.03*q)*k,(.66+.13*q)*k,(i?-.02:.02)*k,-1.25*k);}ft(1,.10*k);ft(3,.10*k);r('NeckA',-.12*k);r('Head',.35*k);r('Tail',.35*k,.2*sin(T*2));ear(.5,.2);blk(S,.45);}},
 pounce:{w:.5,T:3.4,i:.3,o:.5,n:2,f(S,p,u,T){/* low, a wiggle behind, up and down on both paws */const cr=ky(p,0,0,.18,1,.52,1,.58,0),w=sin(T*13)*ky(p,.22,0,.3,1,.5,1,.55,0),h=ky(p,.54,0,.68,1,.80,0),l=ky(p,.76,0,.81,1,.95,0);t('Body',.018*w,-.16*cr+.36*h-.08*l,.02*w-.03*cr+.16*h);r('Body',.02*cr-.42*ky(p,.54,0,.62,1,.70,0)+.55*ky(p,.66,0,.76,1,.90,0),.06*w);ft(0,.20*h+.10*l,.40*h,0,-.4*h);ft(2,.20*h+.10*l,.40*h,0,-.4*h);ft(1,0,.12*h,0,.8*h);ft(3,0,.12*h,0,.8*h);r('NeckA',.15*cr+.3*l);r('Head',-.12*cr+.3*l);r('Tail',.1*cr,.5*w);r('Tail3',0,.9*w);ear(-.12);}},
 roar:{w:.22,T:3.8,i:.5,o:.7,n:3,f(S,p,u,T){const k=ky(p,.05,0,.25,1,.8,1,.95,0),q=1+.10*sin(T*22),br=ky(p,0,0,.18,1,.30,0);r('Body',-.05*br);t('Body',0,.02*br,0);r('NeckA',.20*k-.15*br);r('Head',-.34*k);r('Jaw',.62*k*q);r('Chest',.05*k*sin(T*7));ear(.6*k,.4*k);blk(S,.5*k);}},
 rub:{go:0,T:5.5,i:.7,o:.7,f(S,p,u,T){const d=S.zs.d,k=sin(T*2.6);r('NeckA',.05,d*.25,d*.15);r('Head',-.10+.15*k,d*.25*k,d*(.45+.2*k));t('Body',d*.03*k,0,.03*k);r('Tail',1.1,.2*k);r('Tail2',.3);r('Tail3',-.5);blk(S,.75);}},
 greet:{go:0,T:4,i:.6,o:.6,f(S,p,u,T){r('NeckA',.10);r('Head',-.15+.06*sin(T*3),0,S.zs.d*.35*sin(T*2.2));r('Tail',.9,.2*sin(T*2));blk(S,.5);}},
 startle:{go:0,T:1.1,i:.07,o:.45,f(S,p){const h=sin(PI*ss(.03,.6,p));t('Body',0,.26*h,-.06*h);r('Body',-.15*h);for(let i=0;i<4;i++)ft(i,i%2?-.05*h:.08*h,.26*h,0,.4*h);r('Jaw',.45*h);ear(.8,.5);r('Tail',1.0*h);}}};
/* ================= capybara ================= */
const cyLie=quadLie(-.18);
A.capybara={
 sit:{w:1,T:10,i:.9,o:.7},lie:{w:1.2,T:16,i:1.5,o:1.2,dn:1,n:1.5,f(S,p,u,T){cyLie(S,p,u);}},shake:{w:.4,T:1.5},look:{w:1,T:4},
 sleep:{w:.15,n:12,h:3,T:32,i:1.8,o:1.4,dn:1,b:'lie',f(S,p,u,T){cyLie(S,p,u);const k=ss(.05,.14,p)*ss(.97,.9,p),d=S.zs.d;r('NeckA',.42*k,d*.15*k);r('Head',-.10*k+.012*sin(T*1.4),d*.15*k,d*.10*k);t('Body',0,.004*sin(T*1.4),0);ear(.3*k,.2*k);blk(S,k);}},
 graze:{w:3,T:13,i:.8,o:.7,hp:.9,m:1,mh:.02,n:.6,f(S,p,u,T){/* a blade goes in sideways, end first */const L=2.8+S.zs.v*.6,c=u%L/L,b=ky(c,0,0,.08,1,.18,1,.28,0);r('Head',.10*b-.22*ky(c,.12,0,.18,1,.3,0),.20*sin(u*.8)*S.zs.d);r('Jaw',.22*ky(c,0,0,.06,1,.13,0)+(c>.2?.05*(1+sin(T*21)):0),0,c>.2?.05*cos(T*10):0);sz('Food',E*ky(c,.10,0,.14,1,.35,1,.96,0));const i=B.ix.Food*3;B.T[i]=.05*ky(c,.14,0,.95,-1)*S.zs.d*E;if(ev(S,c,.17))ZLV.spray(S,'Food',null,'leaf',2,.5);}},
 eat:{go:0,T:11,i:.7,o:.7,hp:.55,m:1,mh:.13,f(S,p,u,T){A.capybara.graze.f(S,p,u,T);}},
 drink:{go:0,T:8,i:.8,o:.8,hp:.8,m:1,mh:.10,f(S,p,u,T){r('Jaw',.05*(1+sin(T*12)));r('Head',.03*sin(T*6));ear(.15);}},
 yawn:{w:.6,T:3.6,i:.5,o:.6,n:1.5,f(S,p,u,T){const y=ky(p,.1,0,.35,1,.65,1,.85,0);r('NeckA',-.35*y);r('Head',-.55*y,0,.05*sin(T*5)*y);r('Jaw',.85*y);t('Body',0,.01*y,0);ear(.5*y);blk(S,y);}},
 scratch:{w:1,T:4,i:.6,o:.5,f(S,p,u,T){const d=S.zs.d,l=d>0?1:3,s=sin(T*24);r('Body',-.10,-d*.12,-d*.10);t('Body',-d*.03,-.045,-.03);r('NeckA',.10,d*.55);r('Head',.05,d*.35,d*.35+.05*s);ft(l,.30+.03*s,.30+.03*s,d*.05,-.9);blk(S,.85);}},
 groomf:{go:0,T:8,i:.7,o:.7,f(S,p,u,T){/* nibbling at the other's neck; the other holds still, eyes shut */if(S.zs.v>.5||S.zs.me){r('NeckA',-.05+.05*sin(T*1.4),.25*S.zs.d);r('Head',.12+.05*sin(T*17),.15*sin(T*1.1));r('Jaw',.07*(1+sin(T*17)));}else{r('NeckA',-.28);r('Head',-.20,0,.12*S.zs.d);blk(S,.95);}ear(.15);}},
 roll:{w:.4,r:4,T:7,i:1.3,o:1.2,dn:1,b:'lie',f(S,p,u,T){const d=S.zs.d,k=ky(p,.12,0,.3,1,.65,1,.85,0),w=sin(T*6);r('Body',0,0,d*2.7*k+.15*w*k);t('Body',-d*.08*k,-.02*k,0);for(let i=0;i<4;i++)fk(i,ss(.1,.5,k),(i%2?-.5:-.4)+.5*sin(T*7+i*1.8),i%2?.9:.9,0);r('NeckA',.42*k,.2*w*k);r('Head',-.25*k,0,.25*w*k);if(k>.8&&Math.random()<.12)ZLV.puff(S,.2);}},
 sneeze:{w:.25,T:1.5,i:.2,o:.3,f(S,p,u,T){const k=ky(p,.05,0,.40,1,.48,-1,.7,0);r('NeckA',-.25*k);r('Head',-.35*k);r('Jaw',.25*max(0,-k));t('Body',0,.01*k,-.02*k);ear(.6*max(0,-k));blk(S,abs(k));if(ev(S,p,.45))ZLV.spray(S,'Head',[0,.57,.70],'drop',5,1.2);}},
 call:{w:.5,T:2.2,i:.3,o:.4,f(S,p,u,T){r('NeckA',-.12);r('Head',-.16);r('Jaw',.09*(1+sin(T*31)));ear(-.1);}},
 pronk:{w:.15,T:2.6,i:.15,o:.3,n:0,f(S,p,u,T){const c=u*2.9%1,h=sin(PI*ss(.1,.9,c)),q=ss(.1,0,c)+ss(.9,1,c),d=Math.floor(u*2.9)%2?1:-1;t('Body',0,.13*h-.03*q,0);r('Body',.12*cos(PI*c)*h,.25*d*h,.12*d*h);for(let i=0;i<4;i++)ft(i,0,.13*h,0,i%2?.5*h:-.2*h);r('Head',-.1,-.35*d*h,.25*d*h);}},
 greet:{go:0,T:4,i:.5,o:.5,f(S,p,u,T){r('NeckA',-.10);r('Head',-.22+.04*sin(T*14));ear(-.15);}},
 startle:{go:0,T:1,i:.07,o:.4,f(S,p){const h=sin(PI*ss(.03,.6,p));t('Body',0,.15*h,0);for(let i=0;i<4;i++)ft(i,0,.15*h,0,.3*h);r('Head',-.3*h);r('Jaw',.3*h);ear(.4);}}};
/* ================= tortoise ================= */
A.tortoise={
 tuck:{w:.25,T:8,i:.5,o:1.6,r:.5},tall:{w:.7,T:8,i:1.6,o:1.5},rest:{w:.8,T:14,i:1.6,o:1.4,dn:1,n:2},
 sleep:{w:0,n:12,T:36,i:2,o:2,dn:1,b:'rest',f(S,p,u,T){r('NeckA',.18,S.zs.d*.35);r('NeckB',.1,S.zs.d*.25);r('Head',.1);t('NeckA',0,-.01,-.06);blk(S,1);}},
 graze:{w:3.4,T:16,i:1.3,o:1.1,hp:1,m:1,mh:.05,n:.1,f(S,p,u,T){/* bite, a foot on it, tear with a jerk of the head */const L=4.2+S.zs.v,c=u%L/L,b=ky(c,0,0,.10,1,.16,0),j=ky(c,.18,0,.30,1,.36,1.15,.50,0);r('NeckA',-.30*j);r('Head',-.18*j-.1*b,S.zs.d*.22*sin(u*.5),S.zs.d*.12*j);r('Jaw',.42*b+(c>.45?.16*(.5+.5*sin(T*4.2)):0));sz('Food',E*ky(c,.14,0,.18,1,.45,.9,.98,0));if(ev(S,c,.33))ZLV.spray(S,'Food',null,'leaf',3,.5);}},
 eat:{go:0,T:17,i:1.3,o:1.1,hp:.8,m:1,mh:.10,f(S,p,u,T){A.tortoise.graze.f(S,p,u,T);}},
 drink:{go:0,T:12,i:1.4,o:1.3,hp:.9,m:1,mh:.14,f(S,p,u,T){const c=u%5/5,k=ky(c,0,1,.7,1,.8,0,.93,0,1,1);r('Head',-.5*(1-k));r('NeckA',-.25*(1-k));t('NeckB',0,.006*sin(T*4)*k,.006*sin(T*4)*k);r('Jaw',.07*k*(1+sin(T*4)));}},
 yawn:{w:.5,T:4.5,i:.8,o:.8,f(S,p,u,T){const y=ky(p,.1,0,.4,1,.65,1,.9,0);r('NeckA',-.25*y);r('Head',-.30*y);r('Jaw',.62*y);blk(S,y);}},
 bask:{w:.6,T:16,i:2,o:1.8,dn:1,b:'rest',n:0,r:0,h:2,f(S,p,u,T){/* flat out in the sun: legs and neck stretched away */r('NeckA',-.10);t('NeckA',0,.02,.05);t('Head',0,0,.03);ft(0,.10,0,.10);ft(2,.10,0,-.10);ft(1,-.12,0,.09);ft(3,-.12,0,-.09);blk(S,.9);}},
 dig:{w:.4,T:7,i:1,o:1,n:.2,f(S,p,u,T){const a=u*1.6;for(const i of[0,2]){const q=sin(a*PI+(i?PI:0)),f=max(0,q);ft(i,.09*cos(a*PI+(i?PI:0)),.06*f,0,-.3*f);}r('NeckA',.35);r('Head',.1,.2*sin(a*PI));t('Body',.012*sin(a*PI),0,0);r('Body',.04);if(Math.random()<.10)ZLV.puff(S,.12,.45);}},
 bob:{go:0,T:8,i:.9,o:.9,f(S,p,u,T){/* nods at the other, then a slow shove of the shell */const k=u%4/4,n=ky(k,0,0,.1,1,.2,0,.3,1,.4,0),s=ky(k,.45,0,.6,-1,.72,1.4,.95,0);r('NeckA',-.15+.55*n);r('Head',-.2-.35*n);t('Body',0,0,.05*s);r('Body',.03*s);}},
 greet:{go:0,T:6,i:1.2,o:1.2,f(S,p,u,T){t('NeckA',0,0,.05);r('NeckA',-.25);r('NeckB',.05);r('Head',.08*sin(T*1.6));}},
 startle:{go:0,T:7,i:.35,o:2.2,b:'tuck'}};
/* ================= birds ================= legs: 0 left, 1 right */
const neckBack=(d,k,a,b,c)=>{to('NeckA',a,d*1.25,0,k);to('Head',b,d*1.55,c,k);};
A.penguin={
 preen:{w:1.4,T:6},bray:{w:.7,T:3.4,n:.3},flap:{w:.9,T:2.4},shake:{w:.7,T:1.4,r:2},look:{w:1.1,T:4},
 eat:{go:0,T:4.4,i:.2,o:.3,f(S,p,u,T){/* crosswise in the bill, a toss, round and down head first, and a gulp that travels down */const tn=ky(p,.18,0,.40,1),up=ky(p,.14,0,.30,1,.72,1,.84,0),go=ky(p,.44,0,.66,1),j=p<.2?sin(T*22)*.12:0;r('NeckA',-.30*up+j*.4);r('Head',-.78*up+.10*ky(p,.0,1,.14,0)+j);r('Jaw',.10+.32*ky(p,.16,0,.28,1,.60,1,.70,0));const i=B.ix.Food*3;B.R[i]=0;B.R[i+1]=1.5708*(1-tn);B.T[i+2]=-.10*go*E+.0;B.T[i+1]=.045*ky(p,.2,0,.3,1,.4,0);sz('Food',p>.70?.001:E*(1-.35*go));const g=ky(p,.66,0,.76,1,.9,0);r('NeckA',.10*g*sin(T*16));B.s('NeckA',1+.10*g,1,1+.10*g);if(ev(S,p,.70))ZLV.spray(S,'Head',[0,.67,.15],'drop',4,1);r('Tail',0,.3*sin(T*12)*ss(.8,.9,p));r('WingL',0,0,.35*up);r('WingR',0,0,-.35*up);}},
 drink:{w:.0,go:0,T:6,i:.6,o:.6,f(S,p,u,T){const c=u%2/2,d=ky(c,0,0,.25,1,.45,1,.65,0);r('Body',.55*d);r('NeckA',.5*d-.2*(1-d));r('Head',.2*d-.45*(1-d));r('Jaw',.12*d);}},
 sleep:{w:.05,n:10,T:30,i:1.4,o:1,f(S,p,u,T){/* the bill tucked behind a flipper, a slow sway */const d=S.zs.d;to('NeckA',.10,d*.75,0,1);to('Head',.55,d*1.05,-d*.2,1);r(d>0?'WingL':'WingR',0,0,d*.22);t('Body',0,-.012+.003*sin(T*1.1),0);r('Body',.03*sin(T*.45),0,.025*sin(T*.6));blk(S,1);}},
 bow:{w:.35,T:6.5,i:.5,o:.6,n:.2,f(S,p,u,T){/* courting: a deep bow, then both look at the sky */const b=ky(p,.05,0,.22,1,.42,1,.52,0),s=ky(p,.52,0,.66,1,.9,1,1,0);r('Body',.30*b-.04*s);r('NeckA',.55*b-.38*s);r('Head',.35*b-.75*s,.10*sin(T*3)*b);r('WingL',0,0,.55*s+.08*sin(T*8)*s);r('WingR',0,0,-.55*s-.08*sin(T*8)*s);r('Jaw',.22*s*(.6+.4*sin(T*20)));}},
 stone:{w:.35,T:8,i:.4,o:.4,n:.1,f(S,p,u,T){/* a pebble picked up, shown round, laid down with a bow */const d1=ky(p,.02,0,.12,1,.22,0),d2=ky(p,.70,0,.82,1,.95,0),d=d1+d2;r('Body',.62*d);r('NeckA',.55*d);r('Head',.25*d+.0,.45*sin(T*1.4)*(1-d)*ss(.2,.3,p));r('Jaw',.14*(d>.8?1:.6));sz('Stone',p>.11&&p<.84?E:.001);r('WingL',0,0,.45*d);r('WingR',0,0,-.45*d);r('Tail',0,.3*sin(T*9)*(1-d));}},
 scratch:{w:.7,T:3,i:.4,o:.4,f(S,p,u,T){const d=S.zs.d,s=sin(T*22),i=d>0?0:1;r('Body',.05,0,-d*.16);t('Body',-d*.045,0,0);r('NeckA',.25,d*.45);r('Head',.25,d*.25,d*.45);ft(i,.12+.012*s,.30+.02*s,d*.02,-1.1);blk(S,.8);}},
 stretch:{w:.6,T:3.6,i:.5,o:.5,f(S,p,u,T){const d=S.zs.d,k=ky(p,0,0,.4,1,.7,1,1,0);r('Body',.14*k,0,-d*.06*k);r('NeckA',.10*k);r('WingL',.7*k,0,.55*k);r('WingR',.7*k,0,-.55*k);ft(d>0?0:1,-.09*k,.05*k,0,.8*k);r('Jaw',.25*ky(p,.3,0,.5,1,.7,0));}},
 sneeze:{w:.6,T:1.3,i:.15,o:.2,f(S,p,u,T){r('Head',.10,.55*sin(T*26),0);if(ev(S,p,.4))ZLV.spray(S,'Head',[0,.67,.18],'drop',4,1.2);}},
 greet:{go:0,T:4,i:.4,o:.4,f(S,p,u,T){r('NeckA',.12);r('Head',.05,.5*sin(T*2.6),.2*sin(T*2.6));r('WingL',0,0,.35);r('WingR',0,0,-.35);}},
 startle:{go:0,T:1,i:.06,o:.35,f(S,p,u,T){const h=sin(PI*ss(.03,.6,p));t('Body',0,.12*h,0);ft(0,0,.12*h,0,.4*h);ft(1,0,.12*h,0,.4*h);r('WingL',0,0,1.5*h);r('WingR',0,0,-1.5*h);r('Head',-.4*h);r('Jaw',.5*h);}}};
A.booby={
 preen:{w:1.5,T:6},look:{w:1.1,T:4},flap:{w:.6,T:2.4},shake:{w:.6,T:1.3,r:2},
 eat:{go:0,T:3.8,i:.2,o:.3,f(S,p,u,T){const tn=ky(p,.2,0,.42,1),up=ky(p,.16,0,.32,1,.72,1,.86,0),go=ky(p,.46,0,.68,1),j=p<.2?sin(T*22)*.10:0;r('NeckA',-.25*up);r('Head',-.95*up+j);r('Jaw',.08+.30*ky(p,.16,0,.28,1,.62,1,.72,0));const i=B.ix.Food*3;B.R[i+1]=1.5708*(1-tn);B.T[i+2]=-.17*go*E;B.T[i+1]=.05*ky(p,.2,0,.3,1,.42,0);sz('Food',p>.72?.001:E*(1-.35*go));const g=ky(p,.68,0,.78,1,.92,0);B.s('NeckA',1+.12*g,1,1+.12*g);r('Tail',0,.3*sin(T*13)*ss(.8,.9,p));}},
 sleep:{w:.05,n:10,T:30,i:1.4,o:1,f(S,p,u,T){const d=S.zs.d;to('NeckA',.05,d*1.3,0,1);to('Head',.35,d*1.55,-d*.1,1);t('Body',0,-.05+.003*sin(T*1.2),0);blk(S,1);}},
 stick:{w:.4,T:8,i:.4,o:.5,n:.1,f(S,p,u,T){const d=ky(p,.03,0,.13,1,.24,0)+ky(p,.72,0,.84,1,.96,0),h=ss(.2,.3,p)*ss(.76,.68,p);r('Body',.50*d);r('NeckA',.75*d-.15*h);r('Head',.45*d-.25*h,.5*sin(T*1.7)*h);r('Tail',-.5*d+.5*h);sz('Stick',p>.12&&p<.85?E:.001);r('Jaw',.07);const s=S.zs.d;ft(s>0?0:1,.03*h*max(0,sin(T*3)),.05*h*max(0,sin(T*3)),0,-.7*h*max(0,sin(T*3)));}},
 flutter:{w:.2,h:9,T:7,i:.4,o:.4,n:0,f(S,p,u,T){/* the throat goes fast: that's how it cools itself */r('Head',-.18);r('Jaw',.20+.09*sin(T*38));t('Body',0,-.01,0);}},
 scratch:{w:.7,T:3,i:.4,o:.4,f(S,p,u,T){const d=S.zs.d,s=sin(T*23),i=d>0?0:1;r('Body',.08,0,-d*.14);t('Body',-d*.04,0,0);r('NeckA',.25,d*.4);r('Head',.35,d*.2,d*.5);ft(i,.12+.01*s,.36+.02*s,-d*.01,-1.2);blk(S,.8);}},
 stretch:{w:.7,T:3.6,i:.5,o:.5,f(S,p,u,T){const d=S.zs.d,k=ky(p,0,0,.4,1,.7,1,1,0),q=d>0?'L':'R';r('Body',.10*k,0,-d*.10*k);t('Body',-d*.03*k,0,0);r('Wing'+q,.55*k,0,d*.35*k);ft(d>0?0:1,-.10*k,.05*k,d*.02*k,1.1*k);r('Tail',0,d*.4*k);}},
 yawn:{w:.5,T:2.4,i:.3,o:.4,f(S,p,u,T){const y=ky(p,.1,0,.4,1,.6,1,.9,0);r('NeckA',-.15*y);r('Head',-.35*y);r('Jaw',.40*y);blk(S,y*.8);}},
 greet:{go:0,T:4,i:.4,o:.4,f(S,p,u,T){const k=sin(T*3);r('NeckA',.10,0,.10*k);r('Head',.15,.3*k,.35*k);}},
 startle:{go:0,T:1,i:.06,o:.4,f(S,p){const h=sin(PI*ss(.03,.6,p));t('Body',0,.10*h,0);ft(0,0,.10*h,0,.4*h);ft(1,0,.10*h,0,.4*h);r('Head',-.4*h);r('Jaw',.4*h);}}};
A.flamingo={
 one:{w:1.6,T:18,i:1.2,o:1.1,n:.3},preen:{w:1.4,T:7},look:{w:.8,T:4},shake:{w:.4,T:1.5},
 graze:{w:3,T:17,i:.6,o:.6,hp:1.7,n:.8,f(S,p,u,T){/* the bill upside down in the water; the feet stir the mud */const k=ss(.2,.8,sin(u*.6)),a=T*7;ft(0,0,.035*max(0,sin(a))*k);ft(1,0,.035*max(0,-sin(a))*k);t('Body',.008*sin(a)*k,0,0);const c=u%6/6,l=ky(c,.80,0,.88,1,.95,1,1,0);r('NeckA',-.5*l);r('NeckB',-.35*l);r('Head',-.3*l);if(ev(S,c,.86))ZLV.spray(S,'Head',[0,1.56,.46],'drop',5,.3);}},
 drink:{w:.4,T:6,i:.6,o:.6,hp:1.7,n:.5,f(S,p,u,T){const c=u%3/3,l=ky(c,.35,0,.55,1,.85,1,1,0);r('NeckA',-1.5*l);r('NeckB',-.45*l);r('NeckC',-.1*l);r('Head',-1.0*l);r('Jaw',.08*l*(1+sin(T*9)));}},
 sleep:{w:.15,n:9,T:32,i:1.6,o:1.3,b:'one',f(S,p,u,T){/* on one leg, the head laid back into the feathers */const d=S.zs.d,k=ss(.03,.12,p)*ss(.98,.92,p);to('NeckA',-.55,d*.75,0,k);to('NeckB',1.15,d*.95,0,k);to('NeckC',1.10,d*.75,0,k);to('Head',.55,d*.35,0,k);t('Body',0,.004*sin(T*1.1),0);blk(S,k);}},
 flag:{w:.9,T:7,i:.6,o:.6,n:.1,f(S,p,u,T){/* necks as long as they go, heads flicked from side to side: they all do it together */const q=Math.sign(sin(T0()*3.4+S.i*.35))*ss(0,.5,abs(sin(T0()*3.4+S.i*.35)));r('NeckA',-.42);r('NeckB',-.12);r('NeckC',.30);r('Head',-.10,.95*q,0);r('Jaw',.10*max(0,sin(T*11)));t('Body',0,.015,0);r('Body',-.05);}},
 salute:{w:.6,T:4,i:.5,o:.6,n:.1,f(S,p,u,T){S.zw=ky(p,.05,0,.25,1.1,.7,1.1,.95,0)*E;r('NeckA',-.35);r('NeckC',.25);r('Head',-.15,.35*sin(T*2));}},
 bath:{w:.5,T:6,i:.7,o:.7,h:2,n:0,f(S,p,u,T){const k=ky(p,.1,0,.25,1,.8,1,.95,0),q=sin(T*9);t('Body',0,-.42*k+.03*q*k,0);r('Body',.12*q*k);r('NeckA',.9*k+.3*q*k);r('NeckB',.35*k);r('Head',.2*k);r('Tail',0,.5*sin(T*14)*k);S.zw=.35*k*E*(1+q);if(k>.9&&Math.random()<.25)ZLV.spray(S,'Body',[rnd(-.2,.2),.8,rnd(-.2,.2)],'drop',3,1.6);}},
 scratch:{w:.6,T:3.2,i:.6,o:.6,f(S,p,u,T){const d=S.zs.d,s=sin(T*20),i=d>0?0:1;r('NeckA',1.0,d*.35);r('NeckB',.45,d*.3);r('NeckC',.2);r('Head',-.2,d*.2,d*.4);t('Body',-d*.03,0,0);ft(i,.33+.02*s,.75+.03*s,-d*.01,-1.0);blk(S,.7);}},
 stretch:{w:.6,T:4,i:.6,o:.6,f(S,p,u,T){const d=S.zs.d,k=ky(p,0,0,.4,1,.7,1,1,0),q=d>0?'L':'R';r('Body',.12*k,0,-d*.05*k);t('Body',-d*.03*k,0,0);r('Wing'+q,.5*k,0,d*.4*k);ft(d>0?0:1,-.32*k,.20*k,0,1.1*k);r('NeckA',.25*k);r('Head',-.15*k);}},
 greet:{go:0,T:4,i:.6,o:.6,f(S,p,u,T){r('NeckA',.35,.15*sin(T));r('Head',.1,.3*sin(T*1.7),.25*sin(T*1.7));}},
 startle:{go:0,T:1.6,i:.08,o:.6,f(S,p){const h=ky(p,0,0,.2,1,.7,1,1,0);S.zw=1.2*h*E;r('NeckA',-.45*h);r('Head',-.2*h);r('Jaw',.3*h);t('Body',0,.03*h,0);}}};
const T0=()=>performance.now()/1000;
/* the fruit in its left foot, brought up to the beak; the beak hollows it, bits fall, the rest is dropped; then the bill is wiped */
const perched={
 preen:{w:1.5,T:6,n:.2},bob:{w:.9,T:3.4,n:0},look:{w:1.1,T:4,n:.3},flap:{w:.6,T:1.9,n:0,r:2},tilt:{w:.8,T:3.2,n:.2},scratch:{w:.8,T:2.8,n:.1},
 doze:{w:.5,T:10,i:1,o:.7,h:3},
 sleep:{w:.02,n:14,T:34,i:1.2,o:1,f(S,p,u,T){const d=S.zs.d;to('NeckA',.12,d*1.3,0,1);to('Head',.35,d*1.6,0,1);t('Body',0,-.012+.002*sin(T*1.3),0);ft(d>0?1:0,.02,.05,0,.5);blk(S,1);}},
 eat:{w:.25,T:12,i:.6,o:.5,n:0,rc:['LegL1','Food',.034,-.012,.036,'Head',.004,.262,.128],f(S,p,u,T){const c=u%1.9/1.9,b=ky(c,0,0,.18,1,.62,1,.8,0),w=ss(.88,.92,p),k=1-w,n=sin(T*15);t('Body',-.014*k,0,0);r('Body',.02,0,.10*k);/* the foot and what it holds, up to the bill */ft(0,.07*k,.10*k,-.02*k,-.6*k);RC=k*E*(.86+.14*b);r('NeckA',.30*b*k,.12*k);r('Head',(.42*b+.03*n*b)*k,.10*k,.18*k);r('Jaw',(.10+.13*b*(1+n))*k+.05*(1-b)*(1+sin(T*19))*k);sz('Food',k*E*ky(p,.03,1,.85,.25,.88,0));if(b>.9&&Math.random()<.10)ZLV.spray(S,'Head',[0,.29,.15],'fruit',1,.5);/* wipe the bill on the perch, left and right */const q=sin(u*11);r('Body',.55*w);r('NeckA',.55*w);r('Head',.45*w,.25*q*w,.55*q*w);}},
 wipe:{w:.7,T:2.6,i:.3,o:.4,n:.1,f(S,p,u,T){const q=sin(u*10),k=ky(p,0,0,.2,1,.8,1,1,0);r('Body',.55*k);r('NeckA',.55*k);r('Head',.45*k,.25*q*k,.55*q*k);}},
 stretch:{w:.9,T:3.8,i:.5,o:.5,n:.4,f(S,p,u,T){const d=S.zs.d,k=ky(p,0,0,.4,1,.7,1,1,0),q=d>0?'L':'R';r('Body',.18*k,0,-d*.20*k);t('Body',-d*.012*k,0,0);r('Wing'+q,.75*k,0,d*.45*k);ft(d>0?0:1,-.075*k,.03*k,d*.01*k,1.2*k);r('Tail',0,d*.45*k);r('Head',-.1*k);}},
 hang:{w:.5,T:7,i:.3,o:.3,n:0,f(S,p,u,T){/* head first over the edge, a swing below the perch, and up again */const k=ky(p,.04,0,.20,1.06,.26,1,.74,1,.90,-.06,.97,0),q=sin(T*2.6)*ss(.24,.35,p)*ss(.76,.66,p);about(0,3.02*k+.22*q,.10*q);r('NeckA',-.35*k*(1+.4*q));r('Head',-.45*k,.5*q,.5*q);r('Jaw',.10*k*(1+sin(T*6)));r('Tail',.25*k-.3*q);S.zw=.55*ky(p,.04,0,.12,1,.22,0)*E+.7*ky(p,.72,0,.80,1,.95,0)*E;}},
 screech:{w:.35,T:2.6,i:.2,o:.4,n:0,f(S,p,u,T){const k=ky(p,.05,0,.18,1,.75,1,1,0);r('Body',.22*k);r('NeckA',-.15*k);r('Head',-.30*k+.05*sin(T*17));r('Jaw',(.45+.10*sin(T*21))*k);S.zw=.42*k*E;r('Tail',-.35*k);}},
 rainbath:{w:0,r:6,rn:1,T:7,i:.5,o:.5,n:.2,f(S,p,u,T){const q=sin(T*13);S.zw=.42*E*(1+.5*q);r('Body',.30+.08*q,0,.10*sin(T*4));r('NeckA',.2*sin(T*5));r('Head',.1,0,.35*sin(T*9));r('Tail',0,.4*sin(T*15));if(Math.random()<.2)ZLV.spray(S,'Body',[0,.2,0],'drop',2,1.4);}},
 greet:{go:0,T:4,i:.3,o:.4,f(S,p,u,T){const b=sin(T*5);r('NeckA',.10+.15*b);r('Head',.12*b,0,.45*sin(T*1.6));}},
 startle:{go:0,T:1.2,i:.06,o:.4,f(S,p){const h=ky(p,0,0,.2,1,.6,.8,1,0);S.zw=.9*h*E;t('Body',0,.03*h,0);r('NeckA',-.3*h);r('Jaw',.5*h);}}};
A.parrot=A.macaw=perched;
A.toucan={...perched,
 eat:{w:.3,T:4.6,i:.3,o:.4,n:0,f(S,p,u,T){/* a berry held at the very tip, thrown back over the tongue, caught */const a=ky(p,.05,0,.22,1,.34,1,.42,0),th=ky(p,.36,0,.46,1,.72,1,.88,0),fl=(p-.42)/.18;r('NeckA',.35*a-.30*th);r('Head',.30*a-1.05*th);r('Jaw',.10+.28*ky(p,.34,0,.42,1,.58,1,.66,0));const i=B.ix.Food*3,k=min(1,max(0,fl));B.T[i+2]=-.17*k;B.T[i+1]=.07*sin(PI*k);sz('Food',p<.08||p>.64?.001:E);r('NeckA',.06*ky(p,.66,0,.76,1,.9,0)*sin(T*18));r('Body',.06*a);}},
 clack:{w:.6,T:3.4,i:.3,o:.4,n:0,f(S,p,u,T){const q=max(0,sin(T*16));r('NeckA',-.10);r('Head',-.18+.05*q,0,.2*sin(T*2));r('Jaw',.20*q);r('Tail',-.35*max(0,sin(T*4)));}},
 sleep:{w:.02,n:14,T:34,i:1.5,o:1.1,f(S,p,u,T){/* the bill along its back, the tail folded up over it: a ball */const d=S.zs.d;to('NeckA',.05,d*1.45,0,1);to('Head',.05,d*1.62,0,1);r('Tail',-1.5);t('Body',0,-.012+.002*sin(T*1.3),0);blk(S,1);}}};
A.condor={
 preen:{w:1.4,T:7},look:{w:1.3,T:5},shake:{w:.6,T:1.7,r:2},
 eat:{go:0,T:16,i:.8,o:.8,f(S,p,u,T){/* a foot on it, tears strips off with its whole back */const L=2.9,c=u%L/L,d=ky(c,0,0,.16,1,.34,1,.52,0),j=ky(c,.28,0,.42,1,.55,0);sz('Meat',E*ky(p,.02,1,.92,.3,1,.05));r('Body',.62*d-.10*j);t('Body',0,-.02*d,.02*d);r('NeckA',.80*d-.35*j);r('NeckB',.45*d-.2*j);r('Head',.10*d-.25*j,.2*sin(u)*d);r('Jaw',.30*ky(c,.06,0,.13,1,.2,.1,.5,0)+(c>.55?.12*(1+sin(T*11)):0));sz('Food',E*ky(c,.34,0,.42,1,.62,.8,.8,0));ft(0,.13*d,.02,-.02);if(ev(S,c,.40))ZLV.spray(S,'Head',[0,.84,.28],'meat',2,.6);}},
 sleep:{w:.05,n:10,T:32,i:1.6,o:1.2,f(S,p,u,T){to('NeckA',.30,0,0,1);to('NeckB',.75,S.zs.d*.5,0,1);to('Head',.25,S.zs.d*.7,0,1);t('NeckB',0,-.05,-.02);t('Body',0,-.03+.004*sin(T),0);blk(S,1);}},
 stretch:{w:.7,T:4,i:.6,o:.6,f(S,p,u,T){const d=S.zs.d,k=ky(p,0,0,.4,1,.7,1,1,0),q=d>0?'L':'R';r('Body',.16*k,0,-d*.10*k);t('Body',-d*.03*k,0,0);r('Wing'+q,.6*k,0,d*.35*k);ft(d>0?0:1,-.16*k,.05*k,0,1.0*k);}},
 hiss:{w:.25,T:3,i:.3,o:.5,f(S,p,u,T){r('Body',.25);r('NeckA',.35);r('NeckB',.10);r('Head',-.25);r('Jaw',.38+.03*sin(T*30));S.zw=.35*E;}},
 show:{w:.4,T:9,i:1.2,o:1.2,n:0,f(S,p,u,T){/* wings wide, neck bent, treading from foot to foot */S.zw=1.05*E;r('NeckA',.25);r('NeckB',.45);r('Head',.35);const q=sin(u*2.2);t('Body',.03*q,0,0);r('Body',0,.12*sin(u*1.1),.05*q);ft(0,0,.05*max(0,-q));ft(1,0,.05*max(0,q));r('Jaw',.10*(1+sin(T*14)));}},
 scratch:{w:.6,T:3.4,i:.5,o:.5,f(S,p,u,T){const d=S.zs.d,s=sin(T*18),i=d>0?0:1;r('Body',.20,0,-d*.14);t('Body',-d*.05,0,0);r('NeckA',.55,d*.2);r('NeckB',.4,d*.2);r('Head',.1,0,d*.45);ft(i,.24+.015*s,.42+.03*s,-d*.02,-1.0);blk(S,.8);}},
 bath:{w:0,r:5,rn:1,T:8,i:.7,o:.7,f(S,p,u,T){const q=sin(T*8);S.zw=.7*E*(1+.25*q);r('Body',.15*q);r('NeckB',.3+.2*q);r('Head',0,0,.4*sin(T*6));if(Math.random()<.2)ZLV.spray(S,'Body',[0,.5,0],'drop',3,1.8);}},
 greet:{go:0,T:5,i:.6,o:.6,f(S,p,u,T){r('NeckA',.25);r('NeckB',.15);r('Head',-.15,.5*sin(T*1.3),.2*sin(T*1.3));}},
 startle:{go:0,T:1.6,i:.08,o:.6,f(S,p){const h=ky(p,0,0,.2,1,.6,.9,1,0);S.zw=.8*h*E;r('NeckA',-.2*h);r('Head',-.2*h);r('Jaw',.45*h);t('Body',0,.04*h,0);}}};
/* ================= monkey ================= */
const arm=(k,x,y,z,e,u=0,q=1)=>{to('Arm'+k+'1',x,y,z,q);to('Arm'+k+'2',e,0,0,q);to('Arm'+k+'3',u,0,0,q);};
A.monkey={
 scratch:{w:1.1,T:3.2},groom:{w:1.1,T:7},look:{w:1.1,T:4,n:.4},chatter:{w:.5,T:2.6,n:0},
 eat:{w:1.1,T:13,i:.6,o:.5,n:0,rc:['ArmL1','Fruit',.166,.206,.118,'Head',0,.616,.166],f(S,p,u,T){/* peels it strip by strip, bites, chews, throws the skin away */const pe=ky(p,.04,0,.08,1,.26,1,.30,0),c=(p-.3)*13%2.3/2.3,b=p>.3&&p<.86?ky(c,0,0,.15,1,.35,1,.5,0):0,th=ky(p,.87,0,.91,-.6,.95,1,1,0),pl=sin(u*4.2);/* the other hand */const o=1-pe;to('ArmR1',-1.25-.10*pl,0,.62,pe);to('ArmR2',-1.35-.30*max(0,pl),0,0,pe);to('ArmL1',-1.02-.10*b,0,-.62,1-abs(th));to('ArmL2',-1.35-.12*b,0,0,1-abs(th));to('ArmL3',.55,0,.5,1-abs(th));RC=b*.95*E;r('ArmL1',-.8*th);r('ArmL2',.6*th);r('Head',.10*b-.05*pe,0,.10*pe);r('Jaw',.38*ky(c,.08,0,.16,1,.30,0)*(b>0?1:0));B.s('Fruit',max(.001,E),max(.001,E),max(.001,E*ky(p,.3,1,.86,.35,.94,.3,.945,0)));if(ev(S,p,.945))ZLV.spray(S,'Fruit',null,'peel',3,1.9);if(b>.95&&Math.random()<.05)ZLV.spray(S,'Head',[0,.62,.14],'banana',1,.4);}},
 nut:{w:.8,T:11,i:.7,o:.6,n:0,rc:['ArmL1','ArmL3',.168,.180,.060,'Head',0,.616,.166],f(S,p,u,T){/* a stone in both hands, up over its head and down on the nut; then it picks out the kernel */const c=p*11%1.9/1.9,hit=p<.66,h=hit?ky(c,0,0,.42,1,.56,1.05,.66,0):0,a=-1.05-1.45*h,e=-.55-.5*h;t('Body',0,.05*h,.01);r('Body',.12-.16*h);r('Chest',.16-.2*h);r('Head',.42-.25*h);if(hit){arm('L',a,0,-.42,e);arm('R',a,0,.42,e);}else{const q=ky((p-.66)/.34,0,0,.25,1,.9,1,1,0);arm('L',-1.15-.30*q,0,-.40,-.55-1.0*q);RC=q*E*(.75+.25*sin(T*5));arm('R',-.75,0,.30,-.5);r('Jaw',.10*q*(1+sin(T*13)));r('Head',-.25*q);}sz('Rock',E*(p<.70?1:0));sz('Nut',E*(p<.72?1:0));if(hit&&ev(S,c,.64)){ZLV.spray(S,'Nut',null,'nut',4,1.3);ZLV.snd(S,'impact-light-hard|impact-wood-light',.25);}}},
 beg:{w:0,go:0,T:6,i:.4,o:.5,f(S,p,u,T){/* a hand held out, palm up, opening and closing; the head to one side */const d=S.zs.d,k=d>0?'L':'R',q=.5+.5*sin(T*5);t('Body',0,.03,.02);r('Body',-.10);arm(k,-1.45+.06*q,0,-d*.10,-.12-.12*q,-.9+.5*q);r('Head',-.12,0,d*.22);r('Jaw',.10*q);}},
 yawn:{w:.5,T:3.2,i:.4,o:.5,n:2,f(S,p,u,T){const y=ky(p,.1,0,.4,1,.65,1,.9,0);r('Chest',-.12*y);r('Head',-.45*y);r('Jaw',.80*y);blk(S,y);}},
 threat:{w:.2,T:2.6,i:.15,o:.3,n:0,f(S,p,u,T){const q=abs(sin(T*7));t('Body',0,.04*q,.02);r('Body',.16);r('Head',-.18+.12*q);r('Jaw',.62);arm('L',-.95,0,-.15,-.15);arm('R',-.95,0,.15,-.15);}},
 sleep:{w:0,n:14,T:34,i:1.6,o:1.1,f(S,p,u,T){/* rolled up, chin on its chest, the tail round it */t('Body',0,-.02+.003*sin(T*1.3),0);r('Body',.30);r('Chest',.35);r('Head',.65,.2*S.zs.d,.1);arm('L',-1.20,0,-.55,-1.1);arm('R',-1.20,0,.55,-1.1);for(let i=0;i<7;i++)r('T'+i,i<2?-.05:.0,(i<1?.7:.62)*S.zs.d,0);blk(S,1);}},
 stretch:{w:.6,T:3.4,i:.4,o:.5,f(S,p,u,T){const k=ky(p,0,0,.4,1,.7,1,1,0);t('Body',0,.05*k,0);r('Chest',-.25*k);r('Head',-.2*k);arm('L',-2.75,0,-.25,-.10,0,k);arm('R',-2.75,0,.25,-.10,0,k);r('Jaw',.3*k);blk(S,.8*k);}},
 tumble:{w:.4,T:2.4,i:.08,o:.12,n:0,f(S,p,u,T){/* a somersault on the spot */const k=ky(p,.12,0,.75,1),h=sin(PI*ss(.12,.75,p)),q=ky(p,0,0,.10,1,.2,0)+ky(p,.74,0,.8,1,.95,0);const i=B.ix.Body*3;B.R[i]+=2*PI*k*E;t('Body',0,.20*h-.05*q,.02*h);fk(0,h,-1.6,1.9);fk(1,h,-1.6,1.9);arm('L',-1.6,0,-.5,-1.2,0,h);arm('R',-1.6,0,.5,-1.2,0,h);r('Head',.5*h);}},
 groomf:{w:.5,T:8,i:.6,o:.6,f(S,p,u,T){const q=sin(T*7);r('Chest',.12,.35*S.zs.d);r('Head',.15,.25*S.zs.d);arm('L',-1.35+.08*q,0,-.1,-.45);arm('R',-1.35-.08*q,0,.1,-.45);r('Jaw',.05*(1+sin(T*9)));}},
 drink:{w:0,r:4,rn:1,T:6,i:.5,o:.5,rc:['ArmL1','ArmL3',.168,.180,.060,'Head',0,.616,.166],f(S,p,u,T){/* licks the rain from its hand */RC=E*(.8+.2*sin(T*5));arm('L',-1.55,0,-.40,-1.45);r('Head',.10+.10*sin(T*5));r('Jaw',.12*(1+sin(T*5)));}},
 greet:{go:0,T:4,i:.3,o:.4,f(S,p,u,T){const q=sin(T*7);arm('R',-2.5,0,.30+.30*q,-.25);r('Head',-.05,0,.12*q);r('Jaw',.12*(1+q));}},
 startle:{go:0,T:1.1,i:.06,o:.3,f(S,p){const h=sin(PI*ss(.03,.6,p));t('Body',0,.16*h,0);arm('L',-2.6,0,-.6,-.2,0,h);arm('R',-2.6,0,.6,-.2,0,h);r('Jaw',.6*h);ft(0,0,.12*h);ft(1,0,.12*h);}}};
/* ================= what's new on their bodies ================= */
const P=ZLV.P,fish=(C,n,up,p,k=1)=>{C.bone(n,up,p);const s=0x8fa8ba,b=0xe4ecf0,q=(x,y,z)=>[p[0]+x*k,p[1]+y*k,p[2]+z*k];C.set(6,0,.5,.5,0x6f8a9c);/* its head to the bird */C.tube(n,[q(0,0,-.075),q(0,0,-.03),q(0,0,.03),q(0,0,.07)],[[.007*k,.010*k],[.014*k,.024*k],[.011*k,.018*k],[.003*k,.005*k]],(u,a)=>sin(a)<-.2?b:s,{seg:8,sm:2});C.feather(n,q(0,0,.066),[0,.7,1],[1,0,0],.040*k,.022*k,[s,0x6f8a9c,0x6f8a9c],{m:2,t:.1,tip:.4});C.feather(n,q(0,0,.066),[0,-.7,1],[1,0,0],.040*k,.022*k,[s,0x6f8a9c,0x6f8a9c],{m:2,t:.1,tip:.4});C.set(0,0,1);for(const e of[1,-1])C.ball(n,q(e*.011,.005,-.052),.0042*k,0x14100c,{seg:5});},
 meat=(C,n,up,p,k=1)=>{C.bone(n,up,p);C.set(0,0,.4);C.ball(n,[p[0],p[1]+.045*k,p[2]],[.115*k,.055*k,.085*k],0xa8382c,{seg:12,e:[0,.3,.05]});C.ball(n,[p[0]+.02*k,p[1]+.070*k,p[2]+.01*k],[.090*k,.040*k,.066*k],0xc85848,{seg:10,e:[0,.3,.05]});C.set(0,0,.2);C.tube(n,[[p[0]-.08*k,p[1]+.05*k,p[2]+.02*k],[p[0]-.20*k,p[1]+.065*k,p[2]+.05*k]],.018*k,0xf6eeda,{seg:7});for(const e of[-1,1])C.ball(n,[p[0]-.21*k,p[1]+(.066+e*.016)*k,p[2]+.053*k],.022*k,0xf6eeda,{seg:7});},
 strip=(C,up,p,k=1)=>{C.bone('Food',up,p);C.set(0,0,.5);C.tube('Food',[[p[0]-.045*k,p[1]-.03*k,p[2]],[p[0]-.02*k,p[1],p[2]+.006*k],[p[0]+.02*k,p[1],p[2]+.006*k],[p[0]+.05*k,p[1]-.045*k,p[2]]],[[.008*k,.012*k],[.012*k,.012*k],[.012*k,.012*k],[.004*k,.008*k]],0xc04a3c,{seg:6,sm:2});},
 wisps=(C,up,p,L,cs,n=7)=>{C.bone('Food',up,p);C.set(0,0,0);for(let i=0;i<(C.lo?3:n);i++){const s=i%2?1:-1,a=(i*2.4%1-.5)*.8,l=L*(.6+.5*(i*.37%1)),q=[p[0]+s*.012,p[1]+(i%3-1)*.006,p[2]+(i%4-1.5)*.007];C.feather('Food',q,nrm([s,-.25-.5*(i*.61%1),.35+a]),[0,1,.2],l,L*.09,[cs[i%cs.length],cs[(i+1)%cs.length],cs[i%cs.length]],{m:3,bend:.35,cup:.1,t:.15,tip:.9});}},
 twig=(C,up,p,k)=>{C.bone('Food',up,p);C.set(0,0,0);C.tube('Food',[[p[0]-.10*k,p[1],p[2]],[p[0],p[1],p[2]+.01*k],[p[0]+.12*k,p[1]-.02*k,p[2]]],.006*k,0x6a4a2a,{seg:4});for(let i=0;i<(C.lo?4:9);i++){const x=(i/8-.45)*.22*k;C.feather('Food',[p[0]+x,p[1],p[2]+.005*k],nrm([(i%3-1)*.6,i%2?.8:-.9,.6]),[0,0,1],.085*k,.034*k,[0x4a8a34,[0x5a9a3a,0x6fb046][i%2],0x8ac85a],{m:3,bend:.2,cup:.2,t:.1,tip:.6});}},
 tongue=(C,up,p,L,w,c,two)=>{C.bone('Tongue',up,p);if(two)C.bone('Tongue2','Tongue',[p[0],p[1],p[2]+L*.5]);C.set(0,0,.6);const f=two?(x,y,z)=>{const u=ss(p[2]+L*.35,p[2]+L*.65,z);return[['Tongue',1-u],['Tongue2',u]];}:'Tongue';C.tube(f,[p,[p[0],p[1]+.002,p[2]+L*.35],[p[0],p[1],p[2]+L*.7],[p[0],p[1]-.004,p[2]+L]],[[w,w*.35],[w*1.05,w*.32],[w*.9,w*.28],[w*.35,w*.2]],c,{seg:8,sm:3,up:[0,1,0]});};
/* the inside of a mouth on a bone of its own, nothing while it's shut, as open as the jaw is and half as far down: the dark, cheeks from the lip to the jaw, a tongue and teeth. p its hinge, d how far its middle is in front and below, r its size, c [cheeks, dark, tongue], t [teeth above, below: [x,z,wide,long]] */
const maw=(C,p,d,r,c,t=[[],[]],up=0)=>{const q=[0,p[1]-d[1],p[2]+d[0]];C.bone('Mouth','Head',p);C.set(0,0,.55);C.ball('Mouth',q,r,c[1],{seg:12});for(const s of[1,-1]){C.set(1,1,0);C.ball('Mouth',[s*r[0]*.80,q[1]+r[1]*.42,p[2]+r[2]*.34],[r[0]*.36,r[1]*.86,r[2]*.66],c[0],{seg:9,e:[-.35,0,0]});}
 C.set(0,0,.6);C.ball('Jaw',[0,p[1]+up,p[2]+d[0]*1.02],[r[0]*.62,r[1]*.24,r[2]*.92],c[2],{seg:9});C.set(0,0,.6);for(const s of[1,-1]){for(const[x,z,w,l]of t[0])C.ball('Mouth',[s*x,p[1]-l*.8,p[2]+z],[w,l,w*.62],0xfffaf0,{seg:6});if(!C.lo)for(const[x,z,w,l]of t[1])C.ball('Jaw',[s*x,p[1]+up+l*.7,p[2]+z],[w,l,w*.62],0xfffaf0,{seg:5});}};
P.llama=C=>{maw(C,[0,1.604,.640],[.082,.014],[.032,.022,.050],[0xe8d0bc,0x5a2028,0xd8686a],[[],[]],-.004);wisps(C,'Head',[0,1.603,.790],.13,[0x8ab04a,0xd8c060,0x9ac058]);};
P.giraffe=C=>{tongue(C,'Jaw',[0,3.683,1.440],.30,.026,0x5a3a68,1);twig(C,'Head',[0,3.685,1.520],1.25);};
P.jaguar=C=>{maw(C,[0,.730,.605],[.076,.022],[.045,.034,.060],[0xfaf0dc,0x4a1418,0xe07a78],[[[.012,.118,.007,.007]],[[.026,.128,.008,.016],[.010,.134,.006,.007]]],-.010);tongue(C,'Jaw',[0,.724,.715],.085,.024,0xe07a78);meat(C,'Meat',null,[0,0,.640],1.15);strip(C,'Head',[0,.722,.770],1.3);};
P.capybara=C=>{maw(C,[0,.500,.505],[.080,.022],[.056,.038,.066],[0xa9713f,0x4a1418,0xd8686a],[[[.0095,.152,.009,.018]],[]]);wisps(C,'Head',[0,.516,.690],.12,[0x6fb046,0x8ac85a,0x5a9a3a],5);};
P.tortoise=C=>{maw(C,[0,.612,.835],[.054,.018],[.041,.026,.048],[0x9a8c68,0x8a3a40,0xe08a88]);wisps(C,'Head',[0,.628,.945],.10,[0x6fb046,0x8ac85a,0x4a8a34],5);};
P.penguin=C=>{fish(C,'Food','Head',[0,.669,.165],1.15);C.bone('Stone','Head',[0,.660,.182]);C.set(0,0,.2);C.ball('Stone',[0,.660,.188],[.018,.014,.016],0x8a8f96,{seg:8});};
P.booby=C=>{fish(C,'Food','Head',[0,.640,.300],1.2);C.bone('Stick','Head',[0,.638,.300]);C.set(0,0,0);C.tube('Stick',[[-.13,.630,.300],[-.03,.640,.302],[.06,.636,.298],[.14,.648,.304]],[.004,.005,.0045,.003],0x7a5636,{seg:5});C.tube('Stick',[[.05,.637,.299],[.09,.668,.300]],[.0035,.002],0x7a5636,{seg:4});};
P.parrot=P.macaw=C=>{/* in the left foot */C.bone('Food','LegL3',[.034,-.012,.020]);C.set(0,0,.35);C.ball('Food',[.034,-.020,.022],[.027,.025,.027],0xf08a2a,{seg:11});C.ball('Food',[.034,-.012,.036],[.018,.016,.016],0xffd07a,{seg:8});C.set(0,0,0);C.tube('Food',[[.034,-.044,.022],[.036,-.056,.024]],.003,0x5a4a20,{seg:4});};
P.toucan=C=>{C.bone('Food','Head',[0,.296,.262]);C.set(0,0,.7);C.ball('Food',[0,.300,.266],[.015,.015,.015],0x7a2a9a,{seg:9});};
P.condor=C=>{meat(C,'Meat',null,[.02,0,.30],.95);strip(C,'Head',[0,.852,.280],1.1);};
P.monkey=C=>{/* the inside of its mouth, as open as the jaw is */C.bone('Mouth','Head',[0,.624,.140]);C.set(0,0,.5);C.ball('Mouth',[0,.608,.142],[.027,.020,.022],0x4a1418,{seg:10});C.ball('Mouth',[0,.598,.150],[.017,.008,.014],0xd8686a,{seg:8});C.set(0,0,.6);for(let i=0;i<4;i++)C.ball('Mouth',[(i-1.5)*.0095,.6195,.1625-.0022*(i-1.5)**2],[.0050,i%3?.0055:.0085,.0035],0xfffaf0,{seg:6});C.bone('Rock','ArmR3',[-.170,.180,.070]);C.set(0,0,.1);C.ball('Rock',[-.140,.172,.080],[.046,.036,.040],0x7c7a78,{seg:9,e:[.3,.4,.1]});C.bone('Nut',null,[0,.0,.250]);C.set(0,0,.3);C.ball('Nut',[0,.018,.250],[.022,.019,.022],0x8a5a30,{seg:9});};
const PROPS=['Food','Tongue','Meat','Stone','Stick','Rock','Nut'];
/* a cockatoo is a parrot to all this */
const kind=ZLV.kind=k=>A[k]&&k!=='macaw'?k:k==='macaw'?'parrot':CRZ[k]&&CRZ[k].pose===CRZ.parrot.pose?'parrot':null;
CRK.zooKind=k=>CRK.kind('z_'+k,C=>{CRZ[k].f(C);const q=kind(k);if(q&&P[q])P[q](C);},{coarse:CRZ[k].coarse});
/* ================= the mind of one ================= */
const Z=S=>S.zs||(S.zs={n:null,t:0,T:0,e:0,i:.7,o:.7,d:1,v:0,nx:rnd(.5,5),a:0,l:0,q:null,last:'',me:0});
const begin=(S,k,n,secs)=>{const q=Z(S),D=A[k][n]||{};q.n=n;q.D=D;q.t=0;q.T=secs||D.T*rnd(.75,1.3)||4;q.i=(D.i||.7)*rnd(.9,1.15);q.o=(D.o||.7)*rnd(.9,1.15);q.T=max(q.T,q.i+q.o+.1);q.d=Math.random()<.5?-1:1;q.v=Math.random();q.me=0;q.m={};q.last=n;ZLV.on(S,k,n);return q;};
ZLV.do=(S,n,secs)=>{S.q1=n;S.q1T=secs||0;const q=Z(S);if(q.n&&q.n!==n)q.T=min(q.T,q.t+q.o);};
ZLV.now=(S,k,n,secs)=>{const q=begin(S,kind(k),n,secs);S.ac=n;S.at=q.a=0;S.al=q.l=q.T;S.q1=null;return q;};
ZLV.stop=S=>{const q=S.zs;S.q1=null;if(q&&q.n)q.T=min(q.T,q.t+q.o);};
ZLV.down=S=>{const q=S.zs;return!!(q&&q.n&&q.D&&q.D.dn&&q.e>.06);};
ZLV.is=S=>S.zs&&S.zs.n;
const pickAct=(S,k)=>{const L=A[k],q=Z(S);let s=0;const w=n=>{const D=L[n];if(!D.w&&!(D.n>1&&W.night)&&!(D.rn&&W.rain))return 0;let v=D.w||.1;if(D.rn&&W.rain<.2)return 0;v*=mix(1,D.n??1,W.night);if(!D.w&&D.n)v=.1*D.n*W.night;v*=mix(1,D.r??1,W.rain)*mix(1,D.h??1,W.hot);if(n===q.last)v*=.15;if(S.no&&S.no[n])v=0;return v;};for(const n in L)s+=w(n);s*=Math.random();for(const n in L)if((s-=w(n))<=0)return n;return'look';};
/* somebody else (bzpDo, the night at home, the washing) set S.ac by hand: taken over */
const heed=(S,k)=>{const q=Z(S);if(S.ac===q.n&&(!q.n||S.at===q.a&&S.al===q.l))return;if(!S.ac){q.n=null;return;}const rem=(S.al||0)-(S.at||0);if(q.n&&(S.ac===q.n||S.ac==='lie'&&q.D.b==='lie')){q.T=max(q.t+rem,q.T);if(S.ac!==q.n)S.ac=q.n;return;}const n=S.ac==='lie'&&W.night>.5&&A[k].sleep?'sleep':S.ac;if(A[k][n])begin(S,k,n,rem);else{begin(S,k,n,rem);q.D={T:rem};}};
/* ---- a gallop (or a hurried trot) on top of the walk ---- vr: from how fast, st its stride */
const RUN={llama:{v:1.5,st:.62,l:.18,b:.06},giraffe:{v:1.7,st:1.35,l:.34,b:.09},jaguar:{v:1.5,st:.72,l:.13,b:.07},capybara:{v:1.1,st:.36,l:.08,b:.035},tortoise:null};
const gallop=(S,k,dt)=>{const Q=RUN[k];if(!Q)return 0;const g=ss(Q.v,Q.v*1.5,S.v);if(g<=0&&!(S.ga>.01))return 0;S.ga=(S.ga||0)+(g-(S.ga||0))*min(1,dt*6);const G=S.ga;S.gp=((S.gp||0)+S.v*dt*.36/Q.st)%1;const ph=S.gp*2*PI,L=B.LG;t2('Body',Q.b*G*sin(ph+1.2));B.R[B.ix.Body*3]+=.11*G*sin(ph);if(Q.cat||k==='jaguar'){B.R[B.ix.Chest*3]+=.16*G*sin(ph+.6);}const nk=B.ix.NeckA*3;B.R[nk]+=(k==='jaguar'?.12:.22)*G-.12*G*sin(ph-.4);B.R[B.ix.Head*3]-=(k==='jaguar'?.05:.12)*G;for(let i=0;i<4;i++){const f=i%2===0,o=i*5,q=CRK.foot(S.gp+(f?.52:.02)+(i<2?0:.12),.36);L[o]+=(q[0]*Q.st-L[o])*G;L[o+1]+=(q[1]*Q.l-L[o+1])*G;L[o+3]+=(q[1]*(f?1.1:.8)-L[o+3])*G;}return G;};
const t2=(n,y)=>{B.T[B.ix[n]*3+1]+=y;};
/* the mouth is brought to where the food is: the neck gives or takes until it's S.mh up */
const MOUTH={llama:['Head',0,1.585,.79,.30],giraffe:['Head',0,3.66,1.50,.55],jaguar:['Jaw',0,.705,.79,.22],capybara:['Head',0,.495,.685,.22],tortoise:['Head',0,.605,.945,.25]};ZLV.MOUTH=MOUTH;
const at3=(n,x,y,z,o)=>{const m=B.ix[n]*12,M=B.M;o[0]=M[m]*x+M[m+1]*y+M[m+2]*z+M[m+3];o[1]=M[m+4]*x+M[m+5]*y+M[m+6]*z+M[m+7];o[2]=M[m+8]*x+M[m+9]*y+M[m+10]*z+M[m+11];return o;},_o=[0,0,0];
ZLV.at3=(b,n,x,y,z,o)=>{B=b;return at3(n,x,y,z,o);};
/* ================= one step of one animal ================= */
{const z0=CRK.zoo;CRK.zoo=function(k,S,b,dt){const kk=kind(k);if(!kk)return z0(k,S,b,dt);
  const I=S.in,q=Z(S),hp0=I.hp,w0=I.wing;S.T=(S.T??S.i*7.3+Math.random()*9)+dt;S.v=I.v+(S.tv||0);S.blk=0;S.k=S.k||1;S.ph=S.ph||0;S.zw=0;B=b;
  heed(S,kk);const free=S.v<.05&&!I.fly&&!I.swim&&!I.bath&&!(kk==='booby'&&I.jig);
  if(q.n){if(!free)q.T=min(q.T,q.t+min(q.o,q.D.dn?1.2:.45));q.t+=dt;if(q.t>=q.T){q.n=null;q.e=0;q.nx=rnd(.8,4.5)*(1+W.night);}}
  if(!q.n&&free){if(S.q1){begin(S,kk,S.q1,S.q1T);S.q1=null;}else if(!S.hold&&(q.nx-=dt)<0)begin(S,kk,pickAct(S,kk));}
  const D=q.n?q.D:null;let e=0;S.nx=99;if(D){const a=min(1,q.t/q.i),c=min(1,(q.T-q.t)/q.o);e=ss(0,1,a)*ss(0,1,c);S.ac=D.b||q.n;if(c<1){S.al=50;S.at=50-.7*c-dt;}else{S.al=99;S.at=.7*a-dt;}S.e=e+dt*3.5;if(D.hp!=null)I.hp=mix(I.hp,D.hp,e);}else{S.ac=null;S.e=0;}
  b.LM=0;b.R.fill(0);b.T.fill(0);if(b.ix.NeckA!=null)b.s('NeckA',1);CRZ[k].pose(S,b,dt);
  S.ac=q.n;S.at=q.a=q.n?q.t:0;S.al=q.l=q.n?q.T:0;S.e=q.e=e;I.hp=hp0;I.wing=w0;S.nx=99;
  for(const n of PROPS)if(b.ix[n]!=null)b.s(n,.001);
  FT.fill(0);FK.fill(0);RC=0;let ch=0;
  if(D&&D.f&&e>0){E=e;D.f(S,q.t/q.T,q.t,S.T);ch=1;}
  if(D&&D.m&&MOUTH[kk]&&e>.05){const M=MOUTH[kk],h=S.mh??D.mh,j=b.ix.NeckA*3,v=(S.nk||0)*e;b.R[j]+=v;b.R[b.ix.Head*3]-=v*(h>2?.5:.8);ch=1;/* where it is now; how far the neck has to turn for the rest (only while the mouth is well before its foot: past that it would curl under) */if(e>.6){b.upTo(b.ix[M[0]]);at3(M[0],M[1],M[2],M[3],_o);const lv=_o[2]-b.M[b.ix.NeckA*12+11]-(b.M[b.ix.NeckA*12+8]*b.p[j]+b.M[b.ix.NeckA*12+9]*b.p[j+1]+b.M[b.ix.NeckA*12+10]*b.p[j+2]),m=M[4];let d=(_o[1]-h)/max(lv,m);if(lv<m)d=_o[1]>h===(h<_o[1])&&h>b.p[j+1]?min(1,(m-lv)/m):-min(1,(m-lv)/m);S.nk=max(-1.5,min(kk==='llama'?2.05:1.5,(S.nk||0)+max(-1,min(1,d))*dt*2.6));}}
  /* half open wings an act asks for */if(S.zw>.02)wing(S.zw,S.T);
  if(gallop(S,kk,dt))ch=1;
  if(ch&&!b.LM&&b.K.legs.length){/* a bird on its perch: 13zx-creatures3 leaves its legs as they are */const L=b.LG||(b.LG=new Float32Array(20));L.fill(0);for(let i=0;i<4;i++)L[i*5+4]=1;b.LM=(1<<b.K.legs.length)-1;}
  if(ch&&b.LM)for(let i=0;i<4;i++)if(b.LM>>i&1){const L=b.LG,o=i*5,f=i*4;const l0=b.K.legs[i];b.leg(i,L[o]+FT[f],L[o+1]+FT[f+1],L[o+2]+FT[f+2],L[o+3]+FT[f+3],L[o+4]);if(FK[f]>0){const R=b.R,c=FK[f];R[l0.a*3]+=(FK[f+1]-R[l0.a*3])*c;R[l0.a*3+2]+=(FK[f+3]-R[l0.a*3+2])*c;R[l0.b*3]+=(FK[f+2]-R[l0.b*3])*c;R[l0.c*3]+=(0-R[l0.c*3])*c;R[l0.c*3+2]*=1-c;}}
  if(RC>.01&&D.rc){const q=D.rc;b.upTo(b.ix[q[1]]);at3(q[1],q[2],q[3],q[4],_o);const x=_o[0],y=_o[1],z=_o[2];b.upTo(b.ix[q[5]]);at3(q[5],q[6],q[7],q[8],_o);const i=b.ix[q[0]],m=b.u[i]*12,M=b.M,dx=(_o[0]-x)*RC,dy=(_o[1]-y)*RC,dz=(_o[2]-z)*RC;b.T[i*3]+=M[m]*dx+M[m+4]*dy+M[m+8]*dz;b.T[i*3+1]+=M[m+1]*dx+M[m+5]*dy+M[m+9]*dz;b.T[i*3+2]+=M[m+2]*dx+M[m+6]*dy+M[m+10]*dz;}
  if(b.ix.Mouth!=null){const j=max(0,b.R[b.ix.Jaw*3]);b.s('Mouth',max(.001,min(1,j*6)),max(.001,min(1.15,j*1.7)),max(.001,min(1,j*6)));if(kk!=='monkey')b.R[b.ix.Mouth*3]=j*.5;}
  CRK.lids(b,max(S.blk||0,CRK.blink(S,dt)));b.solve();};}
const wing=(op,T)=>{const f=ss(.45,.15,op),e=ss(.10,.75,op);if(B.ix.Fly1L==null)return;for(const s of[1,-1]){const k=s>0?'L':'R',q=max(.001,f),g=max(.001,e);B.s('Wing'+k,q);B.s('Fly1'+k,g);B.r('Fly1'+k,-.3,-s*(1-e)*.9,s*(.45+.35*sin(T*11)*min(1,op)));B.r('Fly2'+k,0,-s*(1-e)*1.2,s*.25*sin(T*11-1));}};
/* ================= bodies you bump into ================= [bone, where at rest, bone, where, metres round] */
const lg=(F,b,q,h=.0)=>['L','R'].flatMap((n,i)=>{const s=i?-1:1;return[['LegF'+n+'1',[s*F[0][0],F[0][1]-h,F[0][2]],'LegF'+n+'3',[s*F[2][0],F[2][1]+.02,F[2][2]],q],['LegB'+n+'1',[s*b[0][0],b[0][1]-h,b[0][2]],'LegB'+n+'3',[s*b[2][0],b[2][1]+.02,b[2][2]],q]];}),wg=(sh,L,q)=>[['Fly1L',[sh[0],sh[1],sh[2]],'Fly2L',[sh[0]+L*.86,sh[1],sh[2]-.06*L],q],['Fly1R',[-sh[0],sh[1],sh[2]],'Fly2R',[-sh[0]-L*.86,sh[1],sh[2]-.06*L],q]];
Object.assign(ZLV.SEG,{
 llama:[['Body',[0,.90,.20],'Body',[0,.90,-.30],.285],['NeckA',[0,1.08,.38],'NeckB',[0,1.56,.51],.125],['Head',[0,1.68,.54],'Head',[0,1.635,.74],.095],...lg([[.150,.80,.27],0,[.135,.06,.262]],[[.150,.78,-.30],0,[.140,.06,-.32]],.062)],
 giraffe:[['Body',[0,1.96,.30],'Body',[0,1.90,-.42],.40],['NeckA',[0,2.24,.56],'NeckB',[0,3.0,.86],.19],['NeckB',[0,3.0,.86],'Head',[0,3.78,1.12],.145],['Head',[0,3.80,1.15],'Head',[0,3.73,1.43],.105],...lg([[.215,1.72,.52],0,[.190,.10,.52]],[[.215,1.70,-.50],0,[.195,.10,-.54]],.095)],
 jaguar:[['Chest',[0,.62,.24],'Body',[0,.60,-.36],.185],['NeckA',[0,.68,.38],'Head',[0,.79,.58],.150],['Head',[0,.765,.66],'Head',[0,.755,.72],.080],...lg([[.115,.52,.30],0,[.120,.05,.30]],[[.115,.52,-.33],0,[.120,.05,-.365]],.060),['Tail',[0,.60,-.55],'Tail3',[0,.44,-1.15],.050]],
 capybara:[['Body',[0,.395,.12],'Body',[0,.395,-.24],.235],['NeckA',[0,.48,.24],'Head',[0,.565,.44],.150],['Head',[0,.55,.56],'Head',[0,.545,.62],.095],...lg([[.130,.33,.215],0,[.130,.04,.215]],[[.130,.33,-.25],0,[.135,.04,-.27]],.052)],
 tortoise:[['Body',[.17,.40,.22],'Body',[.17,.40,-.22],.375],['Body',[-.17,.40,.22],'Body',[-.17,.40,-.22],.375],['NeckA',[0,.38,.46],'Head',[0,.645,.86],.090],...lg([[.300,.28,.33],0,[.375,.06,.385]],[[.290,.28,-.34],0,[.355,.06,-.385]],.105)],
 penguin:[['Body',[0,.20,.01],'NeckA',[0,.50,.01],.168],['Head',[0,.68,.02],'Head',[0,.672,.14],.085],['WingL',[.165,.45,0],'WingL',[.185,.24,-.02],.035],['WingR',[-.165,.45,0],'WingR',[-.185,.24,-.02],.035]],
 booby:[['Body',[0,.38,.05],'Body',[0,.32,-.09],.135],['NeckA',[0,.46,.07],'Head',[0,.64,.11],.078],['Head',[0,.66,.14],'Head',[0,.645,.30],.032],['Body',[0,.22,0],'Body',[0,.05,0],.055],...wg([.095,.44,.03],.62,.05)],
 flamingo:[['Body',[0,.99,.08],'Body',[0,.95,-.18],.150],['NeckA',[0,1.03,.18],'NeckB',[0,1.25,.31],.052],['NeckB',[0,1.25,.31],'Head',[0,1.63,.29],.050],['Head',[0,1.655,.32],'Head',[0,1.61,.45],.038],['LegL1',[.055,.82,-.01],'LegL3',[.055,.03,.01],.030],['LegR1',[-.055,.82,-.01],'LegR3',[-.055,.03,.01],.030],...wg([.105,1.05,.05],.72,.05)],
 parrot:[['Body',[0,.19,.02],'Body',[0,.10,-.04],.078],['NeckA',[0,.25,.02],'Head',[0,.32,.05],.066],['Tail',[0,.06,-.08],'Tail',[0,-.22,-.19],.026],...wg([.05,.22,.005],.36,.03)],
 toucan:[['Body',[0,.19,.02],'Body',[0,.10,-.04],.078],['NeckA',[0,.25,.02],'Head',[0,.32,.05],.066],['Head',[0,.32,.12],'Head',[0,.30,.24],.030],...wg([.05,.22,.005],.36,.03)],
 condor:[['Body',[0,.52,.05],'Body',[0,.32,-.10],.195],['NeckA',[0,.66,.07],'Head',[0,.89,.16],.075],['Head',[0,.88,.21],'Head',[0,.86,.27],.030],['Body',[0,.20,0],'Body',[0,.05,0],.085],...wg([.13,.56,.02],1.28,.07)],
 monkey:[['Body',[0,.27,0],'Chest',[0,.46,.01],.118],['Head',[0,.675,.04],'Head',[0,.655,.09],.105],['ArmL1',[.12,.48,.01],'ArmL3',[.17,.22,.05],.036],['ArmR1',[-.12,.48,.01],'ArmR3',[-.17,.22,.05],.036],['LegL1',[.07,.25,0],'LegL3',[.105,.04,.03],.045],['LegR1',[-.07,.25,0],'LegR3',[-.105,.04,.03],.045]]});
const CP=new WeakMap();
ZLV.caps=(k,b)=>{const L=ZLV.SEG[kind(k)];let C=CP.get(b);if(!C)CP.set(b,C=L.map(s=>[0,0,0,0,0,0,s[4]]));const M=b.M,ix=b.ix;for(let j=0;j<L.length;j++){const s=L[j],c=C[j];for(let e=0;e<2;e++){const m=ix[s[e*2]]*12,p=s[e*2+1],x=p[0],y=p[1],z=p[2],o=e*3;c[o]=M[m]*x+M[m+1]*y+M[m+2]*z+M[m+3];c[o+1]=M[m+4]*x+M[m+5]*y+M[m+6]*z+M[m+7];c[o+2]=M[m+8]*x+M[m+9]*y+M[m+10]*z+M[m+11];}}return C;};
/* for kinds in later files (13zy-ani-ink): their acts are written with the same few words */ZLV.RUN=RUN;ZLV.kit={r,t,to,ft,fk,sz,ky,ev,ear,blk,quadLie,tongue,meat,strip,get B(){return B;},get E(){return E;}};
CRK.zooFirst=k=>CRK.first('z_'+k,C=>{CRZ[k].f(C);const q=kind(k);if(q&&P[q])P[q](C);},{coarse:CRZ[k].coarse});
/* 13zy-zoo-live fills these in */ZLV.spray=()=>{};ZLV.puff=()=>{};ZLV.snd=()=>{};ZLV.on=()=>{};
}
