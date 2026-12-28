/* ---------- idle life 1: the brain (13zy-idle-0brain) ---------- for everybody who isn't a monster. The bodies: -1people (Bolon's kind: guests, staff, Bolon, the city, Inkwell), -2others (robots, moles, players, Pip, the Maze's folk, companions).
   idlStep(S, tab, p, f, eye, dt, m, hr, hl, d) once a frame for whoever is near. S = idlNew(seed), kept with the person · tab = what this body can do: {name: {T secs (or [a,b]), w weight, m 'swk' (s stands, k walks, c sits), h 'r' 'l' 'b' or '' the hands it needs, if:S=>…}}
     p feet, f which way he looks (world), eye = height of the eyes, m = 's' | 'k' | 'c' | 'x' (busy: only a glance, a nod, a start), hr hl = is that hand free, d = how far from the camera.
     It answers in S: S.g (what he does now, '' nothing) · S.u, S.T (seconds in it, of how many) · S.e 0..1 how much of it to show · S.y, S.p, S.w (look: yaw to his left +, pitch down +, weight 0..1) · S.sm > 0 he smiles at you.
     Never in step: everybody has his own pace (S.q), his own three habits (S.h) and his own dice. Beyond IDL.FAR nobody does anything.
   What everybody notices: you (comes near: looks at you, looks away again, once in a while a nod or a wave), IDL.bang(p, kind, reach) = a shot, an explosion, thunder, a horn (kinds: shot boom thunder horn), music near him (IDL.mus), rain and cold (IDL.wet, IDL.cold), night (IDL.night).
   Two who stand side by side get talking (IDL.pairs, for those who came to idlAsk that frame): S.pr = {a, b, who talks}. */
var IDL={t:0,me:new THREE.Vector3(),on:0,ev:[],id:0,mus:null,wet:0,cold:0,night:0,FAR:22,c:[],nc:0,pt:0,rec:null,rk:null,off:0};
const _iv=new THREE.Vector3(),_iu=new THREE.Vector3(),_ix=new THREE.Vector3(),iR=(a,b)=>a+Math.random()*(b-a);
function idlNew(sd=Math.random()*1e4){const r=k=>{const s=Math.sin(sd*12.9898+k*78.233)*43758.5453;return s-Math.floor(s);};return{sd,q:.65+r(1)*.95,h:null,r,g:'',u:0,T:1,e:0,n:iR(.5,6),y:0,p:0,w:0,at:0,rs:r(2)*2,hi:-99,sm:0,ev:IDL.id,sd1:0,sk:null,lk:0,lp:new THREE.Vector3(),nx:'',c:1,calm:0,pr:null,pc:iR(2,9),last:''};}
/* something loud at p: everybody within reach jumps */
IDL.bang=(p,k,r=26)=>{const L=IDL.ev,o=L.length<6?{p:new THREE.Vector3()}:L.shift();o.p.copy(p);o.k=k;o.r=r;o.t=IDL.t;o.id=++IDL.id;L.push(o);};
/* is there a roof over p? (the player's lots, from the map the snow and rain use: 00b) */
IDL.roof=p=>{const L=SNW.l;for(let i=0;i<6;i++){const o=i*16,w=L[o+3];if(w<1)break;const x=p.x-L[o]*w,y=p.y-L[o+1]*w,z=p.z-L[o+2]*w,a=(x*L[o+4]+y*L[o+5]+z*L[o+6])*1.5+L[o+7]*.5,b=(x*L[o+8]+y*L[o+9]+z*L[o+10])*1.5+L[o+11]*.5,Y=x*L[o]+y*L[o+1]+z*L[o+2];if(a<0||b<0||a>=L[o+7]||b>=L[o+11]||Y<-6)continue;const h=SNW.px[Math.floor(L[o+13]+Math.floor(b))*SNW.S+Math.floor(L[o+12]+Math.floor(a))];return h>.5&&h/CV_K-CV_O-Y>.75;}return false;};
function idlPick(S,tab,m,hr,hl){/* his three habits come first */if(!S.h||S.tab!==tab){S.tab=tab;const K=Object.keys(tab).filter(k=>tab[k].w>0);S.h=[3,4,5].map(k=>K[Math.floor(S.r(k)*K.length)]);}
  let s=0,b='';for(const k in tab){const G=tab[k];if(!(G.w>0)||k===S.last||!G.m.includes(m)||G.h==='r'&&!hr||G.h==='l'&&!hl||G.h==='b'&&!(hr&&hl)||G.if&&!G.if(S))continue;const w=G.w*(S.h.includes(k)?4:1)*(G.k?G.k(S):1);s+=w;if(Math.random()*s<w)b=k;}return b;}
function idlGo(S,tab,k,m,hr,hl){const G=tab[k];if(!G||!G.m.includes(m)||G.h==='r'&&!hr||G.h==='l'&&!hl||G.h==='b'&&!(hr&&hl))return false;S.g=S.last=k;S.u=0;S.e=0;S.c=1;S.T=G.T.length?iR(G.T[0],G.T[1]):G.T*iR(.88,1.15);return true;}
function idlStep(S,tab,p,f,eye,dt,m,hr,hl,d){const t=IDL.t;let ty=0,tp=0,tw=0;_iu.copy(p).normalize();
  const see=q=>{_iv.copy(q).sub(p);const y=_iv.dot(_iu);_iv.addScaledVector(_iu,-y);const l=_iv.length();_ix.crossVectors(_iu,f);ty=Math.atan2(_iv.dot(_ix),_iv.dot(f));tp=-Math.atan2(y-eye,Math.max(.3,l));return l;};
  /* a bang: a moment later, not all at once, he jumps, then looks where it came from */
  if(S.ev!==IDL.id){for(const E of IDL.ev)if(E.id>S.ev&&t-E.t<1&&p.distanceTo(E.p)<E.r){const again=t-S.calm<4;if(!again||Math.random()<.12){S.sk=E.k;S.lp.copy(E.p);S.sd1=.06+p.distanceTo(E.p)*.008+Math.random()*.28;}if(!again)S.calm=t;}S.ev=IDL.id;}
  if(S.sd1>0&&(S.sd1-=dt)<=0){S.lk=iR(1.6,3.6);S.at=0;const k=S.sk,go=idlGo(S,tab,'flinch',m,hr,hl)||idlGo(S,tab,'start',m,hr,hl);S.nx=!go||Math.random()<.25?'':k==='horn'?(Math.random()<.5?'fist':'phew'):k==='thunder'?(Math.random()<.6?'cover':'phew'):Math.random()<.55?'cover':Math.random()<.5?'behind':'phew';}
  /* what he does now */
  if(S.g){const G=tab[S.g];if(!G||!G.m.includes(m)||G.h==='r'&&!hr||G.h==='l'&&!hl||G.h==='b'&&!(hr&&hl))S.c-=dt*5;S.u+=dt;const i=G&&G.i||.30,o=G&&G.o||.38,a=Math.min(1,S.u/i),b=Math.min(1,Math.max(0,(S.T-S.u)/o));S.e=Math.max(0,S.c)*a*a*(3-2*a)*b*b*(3-2*b);if(S.u>=S.T||S.c<=0||!G){S.g='';S.e=0;S.c=1;S.n=iR(1.5,7)*S.q*(m==='k'?1.6:1);if(S.nx){const k=S.nx;S.nx='';idlGo(S,tab,k,m,hr,hl);}}}
  else if((m!=='x'||S.pr)&&d<IDL.FAR&&(S.n-=dt)<0){S.n=iR(1,3);const k=S.pr?'':idlPick(S,tab,m,hr,hl);if(k)idlGo(S,tab,k,m,hr,hl);}
  /* where he looks: the bang, whom he talks to, you */
  if(S.lk>0){S.lk-=dt;see(S.lp);tw=Math.abs(ty)<2.2?1:0;}
  else if(S.pr){const o=S.pr.a.S===S?S.pr.b:S.pr.a;_iv.copy(o.p);see(_iv.addScaledVector(_iu,o.eye));tw=Math.abs(ty)<1.7?1:0;}
  else if(IDL.on&&p.distanceToSquared(IDL.me)<(m==='x'?7:15)){const l=see(IDL.me);if(Math.abs(ty)<1.35){if(S.at>0){S.at-=dt;tw=m==='x'?.75:1;if(S.at<=0)S.rs=iR(2.5,8)*S.q*(m==='x'?1.6:1);}else if((S.rs-=dt)<=0){S.at=m==='x'?iR(.6,1.3):iR(1.4,3.6)+(l<1.8?1.5:0);
      if(t-S.hi>70){S.hi=t;if(Math.random()<.72&&!S.lk){S.sm=2.6;S.at=Math.max(S.at,2.2);if(S.g&&m!=='x')S.u=Math.max(S.u,S.T-.38);const r=Math.random();if(!S.g){(r<.34&&idlGo(S,tab,'wave',m,hr,hl))||(r<.6&&idlGo(S,tab,'hat',m,hr,hl))||idlGo(S,tab,'nod',m,hr,hl);}else if(m!=='x')S.nx=r<.34?'wave':r<.6?'hat':'nod';}}}}else S.at=0;}
  if(S.sm>0)S.sm-=dt;const k=Math.min(1,dt*(S.lk>0?11:5.5));if(tw>0){if(S.w<.05){S.y=Math.max(-.4,Math.min(.4,ty));S.p=0;}ty=Math.max(-1.25,Math.min(1.25,ty));S.y+=(ty-S.y)*k;S.p+=(Math.max(-.7,Math.min(.7,tp))-S.p)*k;}S.w+=(tw-S.w)*Math.min(1,dt*(tw>S.w?5:2.6));if(S.w<.004)S.w=0;return S;}
/* ---- two side by side ---- idlAsk(S, p, f, eye): he stands or sits there with nothing to do */
function idlAsk(S,p,f,eye){S.askT=IDL.t;if(S.pr)return;const o=IDL.c[IDL.nc]||(IDL.c[IDL.nc]={});o.S=S;o.p=p;o.f=f;o.eye=eye;IDL.nc++;}
const idlTo=(a,b)=>{_iu.copy(a.p).normalize();_iv.copy(b.p).sub(a.p);_iv.addScaledVector(_iu,-_iv.dot(_iu));_ix.crossVectors(_iu,a.f);return Math.abs(Math.atan2(_iv.dot(_ix),_iv.dot(a.f)));};
IDL.L=[];
IDL.pairs=dt=>{const t=IDL.t,C=IDL.c;for(let i=IDL.L.length-1;i>=0;i--){const P=IDL.L[i],a=P.a.S,b=P.b.S;if((P.T-=dt)<0||t-a.askT>.3||t-b.askT>.3||a.lk>0||b.lk>0||P.a.p.distanceToSquared(P.b.p)>4.4){a.pr=b.pr=null;a.pc=iR(9,30);b.pc=iR(9,30);a.n=iR(.5,3);b.n=iR(1,4);if(a.g==='gab')a.T=Math.min(a.T,a.u+.38);if(b.g==='gab')b.T=Math.min(b.T,b.u+.38);IDL.L.splice(i,1);continue;}
    if((P.w-=dt)<0){P.w=iR(1.6,4.6);P.who=P.who===a?b:a;P.j=Math.random()<.3;}}
  if((IDL.pt-=dt)<0){IDL.pt=.6;for(let i=0;i<IDL.nc;i++){C[i].S.pc-=.6;}if(IDL.L.length<7&&IDL.nc>1){const i0=Math.floor(Math.random()*IDL.nc);out:for(let q=0;q<Math.min(4,IDL.nc);q++){const a=C[(i0+q)%IDL.nc];if(a.S.pc>0||a.S.pr)continue;for(let j=0;j<IDL.nc;j++){const b=C[j];if(b===a||b.S.pc>0||b.S.pr)continue;const e=a.p.distanceToSquared(b.p);if(e>2.6||e<.12||idlTo(a,b)>1.6||idlTo(b,a)>1.6)continue;const P={a:{S:a.S,p:a.p,f:a.f,eye:a.eye},b:{S:b.S,p:b.p,f:b.f,eye:b.eye},T:iR(7,20),w:iR(1.5,3.5),who:Math.random()<.5?a.S:b.S,j:false};a.S.pr=b.S.pr=P;IDL.L.push(P);break out;}}}}
  IDL.nc=0;};
/* ---- what is going on ---- */
function idlTick(dt){if(IDL.off)return;IDL.t+=dt;IDL.on=fp&&!fp.inRocket&&!flight?1:0;if(IDL.on)IDL.me.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.35);IDL.pairs(dt);
  if((IDL.wt=(IDL.wt||0)-dt)<0){IDL.wt=.5;IDL.wet=typeof IKW==='object'&&here()==='noir'?IKW.rain||0:WX.rain||0;IDL.cold=WX.snow||0;const h=localHour(IDL.on?IDL.hd||(IDL.hd=new THREE.Vector3(0,1,0)):IDL.hd||(IDL.hd=new THREE.Vector3(0,1,0)));if(IDL.on)IDL.hd.copy(fp.p);IDL.night=h>21||h<5.5?1:0;IDL.noon=h>10.5&&h<16?1:0;
    /* where music comes from: a jukebox, radio or record player that plays, or you at an instrument */
    const P=JB.play;if(MPL.on&&MPL.on.show){IDL.mus=IDL.mp||(IDL.mp=new THREE.Vector3());IDL.mus.copy(IDL.me);IDL.rec=null;}else if(P&&P.rec){if(IDL.rec!==P.rec){IDL.rec=P.rec;IDL.rk=null;for(const k in state.items)if(state.items[k]===P.rec){IDL.rk=k;break;}}const o=IDL.rk&&objs.items.get(IDL.rk);IDL.mus=o?o.getWorldPosition(IDL.mp||(IDL.mp=new THREE.Vector3())):null;}else{IDL.mus=null;IDL.rec=null;}}}
IDL.hear=p=>IDL.mus&&p.distanceToSquared(IDL.mus)<120;
/* what makes them jump */
{const s0=GUN.shoot;GUN.shoot=function(o){try{if(o&&o.from&&!(o.g&&o.g.D&&o.g.D.hush))IDL.bang(o.from,'shot',24);}catch(e){}return s0.apply(this,arguments);};
 const h0=carHorn;carHorn=function(on){h0.apply(this,arguments);if(on&&CAR.on)IDL.bang(CAR.on.o.position,'horn',16);};
 const RX=/^(gc-boom|gd-boom|bol-boom|cinematic-slam|wx-thunder)/,q=new THREE.Vector3(),m0=sample;sample=function(n,o){if(n.length>6&&IDL.on&&RX.test(n)&&!(o&&o.g<.12)&&IDL.t-(IDL.bt||-9)>.6){IDL.bt=IDL.t;const th=n[0]==='w';q.copy(IDL.me);if(th)q.multiplyScalar(1.5);else if(fp)q.addScaledVector(fp.f,3);IDL.bang(q,th?'thunder':'boom',th?400:30);}return m0(n,o);};}
