/* ---------- walls of wood and for the farm ----------
   Nine designs for the wall kit (12wa: its header says what K can do). Pictures: tools/walls/make_walls_wood.py. A design is drawn straight, in metres: s along, y up, n out of the face.
   Every wall has a foot, a top, something that sticks out, and a small story that turns up on some pieces only (`WWD.tale`). */
if(typeof WL!=='undefined'){
const G3=THREE,GE={},ge=(k,f)=>GE[k]||(GE[k]=f());
const S={
 dome:()=>ge('dome',()=>new G3.SphereGeometry(1,6,2,0,6.2832,0,1.45).rotateX(Math.PI/2)),/* a nail or bolt head, flat side on the wall */
 disc:(n=8)=>ge('disc'+n,()=>new G3.CylinderGeometry(1,1,1,n).rotateX(Math.PI/2)),
 ball:()=>ge('ball',()=>new G3.SphereGeometry(1,8,6)),
 cone:(n=6)=>ge('cone'+n,()=>new G3.ConeGeometry(1,1,n)),
 ring:(t=.22,a=6.2832)=>ge('ring'+t+a,()=>new G3.TorusGeometry(1,t,6,14,a)),
 bx:()=>ge('bx',()=>new G3.BoxGeometry(1,1,1))};
/* which story a piece tells: n of them, and how often one at all */
const tale=(K,n,p=.6)=>{const r=K.rnd();return r<p?Math.floor(r/p*n):-1;};
/* a free stretch of wall for a thing w wide between y0 and y1: its middle, or null */
const spot=(K,w,y0,y1)=>{for(let i=0;i<6;i++){const s=w/2+.06+K.rnd()*(K.L-w-.12);if(K.L<w+.12||y1>K.H-.1)return null;if(!(K.holes||[]).some(h=>s+w/2+.12>h[0]&&s-w/2-.12<h[1]&&y1>h[2]&&y0<h[3]))return s;}return null;};
const nail=(K,s,y,n,r=.009,c=NAIL(K))=>K.put(S.dome(),c,s,y,n,{sx:r,sy:r,sz:r*.55});
const NAIL=K=>K.c('#4a4240',{rough:.55,metal:.5}),IRON=K=>K.c('#35312f',{rough:.6,metal:.55});
/* a snail on its way up */
const snail=(K,s,y,n,sc=1,d=1)=>{const b=K.c('#c9a878'),h=K.c('#a4573c');K.put(S.ball(),b,s,y,n+.008*sc,{sx:.040*sc,sy:.011*sc,sz:.012*sc});K.put(S.ball(),b,s+d*.036*sc,y+.012*sc,n+.010*sc,{sx:.010*sc,sy:.013*sc,sz:.010*sc});K.put(S.ball(),h,s-d*.004*sc,y+.024*sc,n+.012*sc,{sx:.025*sc,sy:.025*sc,sz:.014*sc});K.put(S.ring(.26),K.c('#7a3a28'),s-d*.004*sc,y+.024*sc,n+.024*sc,{sx:.013*sc,sy:.013*sc,sz:.013*sc});for(const q of[0,1])K.put(S.bx(),b,s+d*(.040+q*.008)*sc,y+.030*sc,n+.010*sc,{sx:.003*sc,sy:.020*sc,sz:.003*sc,r:-d*(.2+q*.3)});};

/* ================= Whitewashed shiplap ================= brown boards under a thin old wash; one swells out here and there, one was put in new and never painted */
{const PR=[.004,.016,.008,.022,0,.013,.018,.003,.020,.009,.015,0,.021,.007,.012],W0='#e8dfcd',W1='#dcd0ba',B0='#a8794a',B1='#8a5f38';
WL.add('wship',{name:'Whitewashed shiplap',set:'wood',col:'#d9cbb2',pic:{id:'wl_wship',w:2,h:2},build(K){const w0=K.c(W0,{grain:'wood'}),w1=K.c(W1,{grain:'wood'}),b0=K.c(B0,{grain:'wood'}),b1=K.c(B1,{grain:'wood'});
 /* no two rows lie equally deep: each is the picture on its own depth, with an edge under it and over it that catches the light. A row of the picture is .2 high */
 for(let j=0;j*.2<K.H;j++){const n=PR[j%PR.length],y=j*.2,y1=Math.min(K.H,y+.2);K.pic(y,y1,{n});if(n>.003){K.rail([[0,y+.005],[n,y+.005]],b1,{y:0,door:'cut'});if(y1<K.H)K.rail([[n,y1-.005],[0,y1-.005]],w1,{y:0,door:'cut'});for(const s of[.24,1.24])if(K.rnd()<.7)nail(K,(s-K.s0%2+2)%2,y+(K.rnd()<.5?.05:.15),n,.010);}}
 /* one board was put in new and never painted */
 if(K.rnd()<.30){const l=.55+K.rnd()*.5,j=3+Math.floor(K.rnd()*8),s=spot(K,l,j*.2,j*.2+.2);if(s!=null){K.box(s-l/2,s+l/2,j*.2+.007,j*.2+.193,0,.030,b0,{b:.008});for(const e of[-1,1])for(const y of[.05,.15])nail(K,s+e*(l/2-.05),j*.2+y,.030);}}
 /* foot: a broad board, scuffed, with a quarter round on the floor; top: a flat head board under a small crown */
 K.rail([[0,0],[.034,0],[.034,.004],[.032,.17],[.022,.188],[.022,.20],[0,.205]],w0,{y:0,door:'cut'});K.rail([[0,0],[.052,0],[.050,.012],[.042,.022],[.034,.026]],b1,{y:0,door:'cut'});
 K.rail([[0,-.20],[.022,-.20],[.026,-.192],[.026,-.075],[.040,-.060],[.044,-.040],[.062,-.022],[.066,-.012],[.066,0],[0,0]],w0,{y:K.H,door:'cut'});
 K.cap(b0,{over:.03});if(K.a==='out'||K.a==='end')K.post(.045,.09,.205,K.H-.2,.030,w1);if(K.b==='out'||K.b==='end')K.post(K.L-.045,.09,.205,K.H-.2,.030,w1);
 K.jamb(w0,{w:.10,n:.036});
 const t=tale(K,4,.55);if(t===0){/* a patch nailed over a hole, askew */const s=spot(K,.46,1.2,1.6);if(s!=null){const g=new G3.BoxGeometry(.40,.17,.022);K.put(g,b0,s,1.42,.018,{r:.07});for(const[x,y]of[[-.16,.05],[.16,.05],[-.16,-.05],[.16,-.05]])nail(K,s+x-y*.07,1.42+y+x*.07,.030,.010);}}
 else if(t===1){/* a row of pegs with a tin mug */const s=spot(K,.8,1.45,1.75);if(s!=null){K.box(s-.36,s+.36,1.60,1.69,0,.030,b1,{b:.008});for(const x of[-.26,0,.26]){K.put(new G3.CylinderGeometry(.011,.014,.08,7).rotateX(1.25),b0,s+x,1.645,.062);K.put(S.ball(),b0,s+x,1.658,.102,{sx:.019,sy:.019,sz:.012});}const m=K.c('#5f8f9a',{rough:.45});K.put(new G3.CylinderGeometry(.046,.042,.085,12,1,true),m,s+.26,1.545,.090);K.put(new G3.CylinderGeometry(.042,.042,.006,12),m,s+.26,1.506,.090);K.put(S.ring(.16),K.c('#e8e2d2'),s+.26,1.588,.090,{sx:.046,sy:.046,sz:.046,r:[Math.PI/2,0,0]});K.put(S.ring(.2),m,s+.26,1.620,.090,{sx:.022,sy:.030,sz:.026,r:[0,Math.PI/2,0]});}}
 else if(t===2&&!K.in)snail(K,.3+K.rnd()*(K.L-.6),.70,PR[3],1.15,K.rnd()<.5?1:-1);
 else if(t===3){/* one nail came half out and was bent over */const s=.3+K.rnd()*(K.L-.6),y=1.05;K.tube([[s,y,0],[s,y,.030],[s+.008,y-.010,.040],[s+.012,y-.045,.036]],.0045,NAIL(K),{n:6,seg:5});K.put(S.disc(7),NAIL(K),s+.012,y-.048,.036,{sx:.011,sy:.011,sz:.005,r:[1.5,0,0]});}
}});}

/* is this stretch free of doors and windows and under the top? */
const free=(K,a,b,y0,y1,m=.12)=>a>=0&&b<=K.L&&y1<=K.H&&!(K.holes||[]).some(h=>b+m>h[0]&&a-m<h[1]&&y1+m>h[2]&&y0-m<h[3]);
/* a beam from one point to another, lying on the face */
const beam=(K,c,a,b,w,d,n=0,wob=0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k='bm'+[l,w,d,wob].map(x=>x.toFixed(3)),g=ge(k,()=>{const q=d/2,e=.010,sh=new G3.Shape();const N=wob?6:1,P=[];for(let i=0;i<=N;i++)P.push([-l/2+l*i/N,-w/2+wob*Math.sin(Math.PI*i/N)]);for(let i=N;i>=0;i--)P.push([-l/2+l*i/N,w/2+wob*Math.sin(Math.PI*i/N)]);P.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));return new G3.ExtrudeGeometry(sh,{depth:d-e,bevelEnabled:true,bevelThickness:e,bevelSize:e*.8,bevelOffset:-e*.8,bevelSegments:1,curveSegments:1}).translate(0,0,0);});K.put(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,n,{r:Math.atan2(b[1]-a[1],b[0]-a[0])});};
/* places that belong to the run, not to the piece: every `d` metres, `o` along: where they fall on this piece */
const along=(K,d,o=0)=>{const R=[];for(let i=Math.floor((K.s0-o)/d)-1;;i++){const s=i*d+o-K.s0;if(s>K.L+.001)break;if(s>=-.001)R.push([s,((i%97)+97)%97]);}return R;};
/* a flat slab with a soft edge, lying on the face: only its front and rim */
const slab=(w,h,d,b=.008)=>{const x=w/2,y=h/2,q=[],Q=(a,B,c,e)=>q.push(...a,...B,...c,...a,...c,...e),f=[[-x+b,-y+b,d],[x-b,-y+b,d],[x-b,y-b,d],[-x+b,y-b,d]],m=[[-x,-y,d-b],[x,-y,d-b],[x,y,d-b],[-x,y,d-b]],k=m.map(p=>[p[0],p[1],0]);Q(...f);for(let i=0;i<4;i++){const j=(i+1)%4;Q(m[i],m[j],f[j],f[i]);Q(k[i],k[j],m[j],m[i]);}const g=new G3.BufferGeometry();g.setAttribute('position',new G3.BufferAttribute(new Float32Array(q),3));g.computeVertexNormals();return g;};
/* a flat shape cut to a rectangle [x0,x1,y0,y1] */
const clip=(P,R)=>{for(const[a,v,d]of[[0,R[0],1],[0,R[1],-1],[1,R[2],1],[1,R[3],-1]]){const O=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],f=(p[a]-v)*d,g=(q[a]-v)*d;if(f>=0)O.push(p);if(f<0!==g<0){const t=f/(f-g);O.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}P=O;if(P.length<3)return P;}return P;};
/* a piece of any flat convex shape (points turning left) lying on the face, d thick, its rim softened by b */
const chunk=(K,c,P,n,d,b=.006)=>{if(P.length<3)return;let ar=0,x=0,y=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];ar+=p[0]*q[1]-q[0]*p[1];x+=p[0]/P.length;y+=p[1]/P.length;});if(Math.abs(ar)<.0012)return;const r=Math.max(...P.map(p=>Math.hypot(p[0]-x,p[1]-y))),k=Math.max(.5,1-b*1.6/r),q=[],F=P.map(p=>[(p[0]-x)*k,(p[1]-y)*k,d]),M=P.map(p=>[p[0]-x,p[1]-y,d-b]),L=M.map(p=>[p[0],p[1],0]);for(let i=1;i<P.length-1;i++)q.push(...F[0],...F[i],...F[i+1]);for(let i=0;i<P.length;i++){const j=(i+1)%P.length;q.push(...M[i],...M[j],...F[j],...M[i],...F[j],...F[i],...L[i],...L[j],...M[j],...L[i],...M[j],...M[i]);}const g=new G3.BufferGeometry();g.setAttribute('position',new G3.BufferAttribute(new Float32Array(q),3));g.computeVertexNormals();K.put(g,c,x,y,n);};
/* an ivy leaf: five points, folded along its middle */
const leaf=()=>ge('leaf',()=>{const P=[[0,0],[-.42,-.12],[-.36,.22],[-.62,.42],[-.24,.56],[0,1],[.24,.56],[.62,.42],[.36,.22],[.42,-.12]],q=[],z=p=>[p[0],p[1],-Math.abs(p[0])*.35];for(let i=1;i<P.length-1;i++)q.push(...z([0,.3]),...z(P[i+1]),...z(P[i]));q.push(...z([0,.3]),...z(P[1]),...z(P[0]),...z([0,.3]),...z(P[0]),...z(P[9]));const g=new G3.BufferGeometry();g.setAttribute('position',new G3.BufferAttribute(new Float32Array(q),3));g.computeVertexNormals();return g;});
/* a horseshoe, open at the top */
const shoe=(K,s,y,n,k=1)=>{const c=IRON(K);K.put(ge('shoe',()=>{const P=[];for(let i=0;i<=12;i++){const a=-.7-i/12*(Math.PI*2-1.4)+Math.PI/2+Math.PI;P.push(new V3(Math.cos(a+Math.PI)*.062*(1+.12*Math.cos(a*2)),Math.sin(a+Math.PI)*.074,0));}return new G3.TubeGeometry(new G3.CatmullRomCurve3(P),14,.013,5,false).scale(1,1,.55);}),c,s,y,n+.008,{sx:k,sy:k,sz:k,r:.12});for(const q of[-1,1])nail(K,s+q*.060*k,y+.01*k,n+.012,.006);};
/* tufts of hay out of a crack */
const hay=(K,s,y,n,m=7)=>{const a=K.c('#d9b655'),b=K.c('#b98f36');for(let i=0;i<m;i++){const t=(K.rnd()-.5)*1.8,l=.06+K.rnd()*.09;K.put(ge('straw',()=>new G3.ConeGeometry(.0040,1,3).translate(0,.5,0)),i%3?a:b,s+(K.rnd()-.5)*.03,y+(K.rnd()-.5)*.05,n,{sy:l,r:[.7+K.rnd()*.5,0,t]});}};
/* a swallow's nest of mud under a beam, with two hungry beaks */
const nest=(K,s,y,n)=>{const m=K.c('#8a6a4a'),d=K.c('#5f4630');K.put(ge('nest',()=>new G3.SphereGeometry(1,10,5,0,6.2832,Math.PI*.42,Math.PI*.58)),m,s,y,n+.02,{sx:.095,sy:.10,sz:.080});for(let i=0;i<7;i++){const a=K.rnd()*Math.PI,b=-.2-K.rnd()*.9;K.put(S.ball(),i%2?m:d,s+Math.cos(a)*Math.cos(b)*.09,y+Math.sin(b)*.09,n+.02+Math.sin(a)*Math.cos(b)*.074,{sx:.017,sy:.012,sz:.012});}
 const k=K.c('#2f3550'),o=K.c('#f0a22e');for(const q of[-1,1]){K.put(S.ball(),k,s+q*.034,y+.022,n+.040,{sx:.026,sy:.026,sz:.024});K.put(S.cone(4),o,s+q*.036,y+.034,n+.066,{sx:.014,sy:.030,sz:.012,r:[1.1,0,0]});K.put(S.ball(),K.c('#ffffff'),s+q*.034-.010,y+.032,n+.058,{sx:.006,sy:.007,sz:.005});K.put(S.ball(),K.c('#ffffff'),s+q*.034+.010,y+.032,n+.058,{sx:.006,sy:.007,sz:.005});}};

/* ================= Barn boards ================= standing boards in ox-blood red, battens over their joints, white bracing outside, plain rails and hooks inside */
{const JW=[1,.86,1.12,.95,1.05,.8,1.15,.97,1.1],JT=JW.reduce((a,b)=>a+b),J=[];{let x=0;for(const w of JW){J.push(x);x+=w/JT*2;}}
WL.add('wbarn',{name:'Barn boards',set:'wood',col:'#93402f',pic:{id:'wl_wbarn',w:2,h:2},build(K){const rd=K.c('#a13f30',{grain:'wood'}),dk=K.c('#7e2e24',{grain:'wood'}),wt=K.c('#ebe2cf',{grain:'wood'}),gr=K.c('#8f8172',{grain:'wood'}),st=K.c('#8c857b',{grain:'stone'}),s2=K.c('#a39a8c',{grain:'stone'});
 K.pic(.0,K.H);
 /* battens: the picture's joints; one is broken off short, one hangs askew */
 J.forEach((x,i)=>{for(const[s]of along(K,2,x))if(s>.04&&s<K.L-.04){const br=K.rnd()<.10,y0=.26,y1=K.H-.17;if(br){const h=1.0+K.rnd()*.9;K.post(s,.050,h,y1,.024,rd,{b:.007});K.put(S.bx(),gr,s,h+.004,.012,{sx:.040,sy:.022,sz:.018,r:.4});}else K.post(s,.050,y0,y1,.024,i%4===2?dk:rd,{b:.007});for(const y of[.55,1.55,2.45])if(y<K.H-.25&&K.rnd()<.6)nail(K,s,y,.024,.010);}});
 /* foot: field stones the boards stand on; top: a grey beam with a rope's groove */
 let x=-.02;while(x<K.L){const w=.17+K.rnd()*.17,h=.15+K.rnd()*.045;K.box(Math.max(0,x),Math.min(K.L,x+w-.014),0,h,0,.050+K.rnd()*.020,K.rnd()<.5?st:s2,{b:.022});x+=w;}K.box(0,K.L,.185,.262,0,.042,gr,{b:.010});
 K.box(0,K.L,K.H-.17,K.H,0,.055,gr,{b:.014});for(const[s]of along(K,.5,.25))if(s<K.L)K.put(S.disc(6),IRON(K),s,K.H-.085,.058,{sx:.017,sy:.017,sz:.012});K.cap(gr,{over:.05});
 for(const[e,s]of[[K.a,.05],[K.b,K.L-.05]])if(e==='out'||e==='end')K.post(s,.10,.262,K.H-.17,.036,wt);
 K.jamb(wt,{w:.10,n:.042});
 if(!K.in){/* white bracing: a cross in every other piece that has room for it */const on=Math.floor(K.s0/2+.01)%2===0;if(on&&K.L>1.8&&K.H>2.7&&free(K,.14,K.L-.14,.4,1.75,0)){const a=.17,b=K.L-.17,y0=.36,y1=1.70;for(const y of[y0-.045,y1+.045])K.box(a-.05,b+.05,y-.045,y+.045,.022,.048,wt);for(const s of[a,b])K.box(s-.045,s+.045,y0,y1,.022,.047,wt);beam(K,wt,[a+.03,y0],[b-.03,y1],.085,.022,.024);beam(K,wt,[a+.03,y1],[b-.03,y0],.085,.026,.026);for(const p of[[a,y0-.04],[b,y0-.04],[a,y1+.04],[b,y1+.04],[(a+b)/2,(y0+y1)/2]])K.put(S.disc(6),IRON(K),p[0],p[1],.056,{sx:.016,sy:.016,sz:.012});}
  const t=tale(K,4,.75),s=spot(K,.3,1.85,2.3);if(s!=null){if(t===0)shoe(K,s,2.08,.024,1.25);else if(t===1&&K.H>2.7)nest(K,s,K.H-.24,.02);else if(t===2)hay(K,s,.29,.03,9);else if(t===3){/* a knot hole, and somebody at home */K.put(S.disc(10),K.c('#1a0f0c'),s,2.02,.004,{sx:.036,sy:.030,sz:.006});for(const q of[-1,1]){K.put(S.ball(),K.c('#fdf6e0'),s+q*.013,2.022,.006,{sx:.010,sy:.013,sz:.005});K.put(S.ball(),K.c('#111111'),s+q*.013+.002,2.020,.010,{sx:.004,sy:.006,sz:.003});}}}
 }else{/* inside: two rails with bent hooks, and what hangs on them */for(const y of[.92,1.92])if(y<K.H-.3)K.box(0,K.L,y,y+.10,.022,.062,gr,{b:.010});const c=IRON(K);for(const[s,i]of along(K,2/3,.2))if(1.92<K.H-.3&&free(K,s-.05,s+.05,1.7,2.05)&&s<K.L-.05){K.tube([[s,1.99,.062],[s,1.99,.095],[s,1.955,.108],[s,1.925,.100],[s,1.92,.082]],.0055,c,{n:5,seg:4});
   if(i%4===2&&free(K,s-.12,s+.12,1.45,2.0)){/* a coil of rope */const r=K.c('#c9a46a',{grain:'cloth'});for(let q=0;q<3;q++)K.put(ge('coil',()=>new G3.TorusGeometry(1,.13,4,12)),r,s+(q-1.5)*.007,1.80-q*.006,.078+q*.012,{sx:.105,sy:.135,sz:.10,r:(q-1.5)*.08});K.put(S.bx(),r,s,1.80,.10,{sx:.030,sy:.05,sz:.07,r:.1});}
   else if(i%4===0&&free(K,s-.1,s+.1,1.5,2.0))shoe(K,s,1.84,.080,1.1);}
  if(tale(K,2,.5)===0)hay(K,.2+K.rnd()*(K.L-.4),.28,.04,9);}
}});}

/* ================= Half-timbered ================= dark oak beams pegged together, lime daub that fell off the wattle here and there, brick laid slantwise in one field, a heart cut into a brace */
{const T0='#4a2f1c',T1='#5a3a24';
WL.add('wtimb',{name:'Half-timbered',set:'wood',col:'#cbbda2',pic:{id:'wl_wtimb',w:2,h:2},build(K){const a=K.c(T0,{grain:'wood'}),b=K.c(T1,{grain:'wood'}),pg=K.c('#8a6238'),H=K.H,t0=H-.20,mid=H>2.4?1.06:0,D=.046,run=Math.floor(K.s0/2+.01),kind=((run*7+(K.side>0?0:2))%5+5)%5,W=.15;
 K.pic(0,H,{x:run%3*.7,y:run%2*.9});
 const peg=(s,y)=>K.put(S.disc(6),pg,s,y,D+.002,{sx:.013,sy:.013,sz:.012});
 K.box(0,K.L,0,.20,0,D+.012,a,{b:.016});K.box(0,K.L,t0,H,0,D+.010,a,{b:.016});if(mid)K.box(0,K.L,mid,mid+.13,0,D-.004,b,{b:.014});
 const X=along(K,1).map(q=>q[0]);for(const s of X){const c=K.rnd()<.5?a:b,w=W+(K.rnd()-.5)*.02,l=s<.01,r=s>K.L-.01;K.box(l?0:s-w/2,r?K.L:s+w/2,.20,t0,0,D+.004,c,{b:.014});const q=l?s+.035:r?s-.035:s;for(const y of[.10,t0+.10,...(mid?[mid+.065]:[])])for(const e of l||r?[0]:[-.036,.036])peg(q+e,y);}
 /* what fills the fields */
 const F=[];for(let s=0;s<K.L-.5;s+=1)F.push(s);F.forEach((s,i)=>{const x0=s+W/2+.005,x1=s+1-W/2-.005,q=(kind+i*2)%5;if(!mid)return;
  if(free(K,x0,x1,mid+.13,t0,.02)){const y0=mid+.12,y1=t0+.01;if(q===0||q===3){/* braces leaning in, a little bent as they grew */const up=q===0;beam(K,b,up?[x0-.03,y0]:[x0-.03,y1],up?[x1+.03,y1]:[x1+.03,y0],.13,D-.012,0,.035);if(q===3){const m=[(x0+x1)/2,(y0+y1)/2+.035];K.put(ge('heart',()=>{const h=new G3.Shape();h.moveTo(0,-.05);h.bezierCurveTo(-.09,.01,-.045,.075,0,.030);h.bezierCurveTo(.045,.075,.09,.01,0,-.05);return new G3.ShapeGeometry(h,5);}),K.c('#1d110a'),m[0],m[1],D-.0095,{r:-.95,sx:.8,sy:.8});}}
   else if(q===1){/* Saint Andrew's cross */beam(K,b,[x0-.02,y0],[x1+.02,y1],.11,D-.014,0,.02);beam(K,a,[x0-.02,y1],[x1+.02,y0],.11,D-.008,.001,.02);peg((x0+x1)/2-.018,(y0+y1)/2+.01);}
   else if(q===2){/* two short knees at the top */for(const e of[-1,1]){const xx=e<0?x0:x1;beam(K,b,[xx,y1-.42],[xx-e*.36,y1],.11,D-.010,0,-.03*e);}}}
  if(free(K,x0,x1,.20,mid,.02)){if((q===2||q===4)&&!K.in){/* bricks on the slant */const cs=['#b0553c','#9c4632','#c06a4a','#a65a44'].map(h=>K.c(h,{grain:'stone'})),bw=.215,bh=.078,g=.015,co=Math.SQRT1_2,cx=(x0+x1)/2,cy=(.2+mid)/2,e=i%2?-1:1,R=[x0-.01,x1+.01,.19,mid+.01];K.put(ge('mrt'+(x1-x0).toFixed(3)+mid,()=>new G3.PlaneGeometry(x1-x0+.02,mid-.18)),K.c('#c8bca4',{grain:'plaster'}),cx,cy,.003);
    for(let m=-9;m<=9;m++)for(let n=-4;n<=4;n++){const u=n*(bw+g)+(m&1)*.115,v=m*(bh+g),Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>{const U=u+p*bw/2,V=v+q*bh/2;return[cx+(U*co-V*co)*e,cy+U*co+V*co];});if(e<0)Q.reverse();chunk(K,cs[Math.floor(K.rnd()*4)],clip(Q,R),.004,.016+K.rnd()*.009,.007);}}
   else if(q!==3){const e=q%2?1:-1;beam(K,a,[e<0?x0-.02:x1+.02,.20],[e<0?x1+.02:x0-.02,mid],.12,D-.012,0,.03);}}});
 K.cap(a,{over:.05});K.jamb(b,{w:.09,n:D+.010});
 const t=tale(K,3,.6);if(t===0&&H>2.7&&!K.in){const s=spot(K,.3,H-.5,H-.21);if(s!=null)nest(K,s,H-.27,.03);}
 else if(t===1&&mid&&!K.in){/* ivy that came up through the foot */const s=.2+K.rnd()*(K.L-.4),g=[K.c('#5f8a3c'),K.c('#4a7331'),K.c('#7aa34c')],P=[[s,.0,D+.02]];let x=s,y=0;for(let i=0;i<6;i++){x+=(K.rnd()-.5)*.17;y+=.17+K.rnd()*.05;P.push([x,y,(i%2?.055:.062)]);}if(free(K,s-.35,s+.35,0,y,0)){K.tube(P,.006,K.c('#6a4a2c'),{n:12,seg:4});for(let i=1;i<P.length*3-2;i++){const p=P[Math.floor(i/3)],q=P[Math.floor(i/3)+1]||p,u=(i%3)/3,e=i%2?1:-1;K.put(leaf(),g[i%3],p[0]+(q[0]-p[0])*u+e*.040,p[1]+(q[1]-p[1])*u,.074+K.rnd()*.01,{sx:.050+K.rnd()*.022,sy:.052+K.rnd()*.02,sz:.05,r:[-.3+K.rnd()*.3,e*.35,-e*(1.1+K.rnd()*.6)]});}}}
 else if(t===2&&K.in){/* a pan hung on a peg */const s=spot(K,.36,1.4,2.1);if(s!=null){const c=K.c('#b9683a',{metal:.7,rough:.35});K.put(S.dome(),pg,s,1.98,.02,{sx:.014,sy:.014,sz:.05});K.box(s-.010,s+.010,1.70,1.99,.050,.058,c,{b:.003});K.put(ge('pan',()=>new G3.CylinderGeometry(1,.86,.05,18,1,true).rotateX(-Math.PI/2)),c,s,1.60,.055,{sx:.115,sy:.115,sz:1});K.put(S.disc(18),c,s,1.60,.036,{sx:.108,sy:.108,sz:.006});}}
}});}

/* ================= Reclaimed planks ================= every row from another house: its own height, its own depth, scraps of old paint, a tin patch, a shelf made of what was left */
{const RW=[.9,1.25,.7,1.05,1.4,.8,1.15,.95,1.3,.75,1.1,.85],RT=RW.reduce((a,b)=>a+b),ED=[];{let y=2;for(const w of RW){ED.push([y-w/RT*2,y]);y-=w/RT*2;}ED.reverse();}const N=[.006,.028,.012,.020,0,.034,.014,.024,.004,.030,.016,.010];
WL.add('wrecl',{name:'Reclaimed planks',set:'wood',col:'#8d7359',pic:{id:'wl_wrecl',w:2,h:2},build(K){const dk=K.c('#4a3626',{grain:'wood'}),md=K.c('#8f6a45',{grain:'wood'}),gr=K.c('#8a8176',{grain:'wood'}),pal=['#4f8a86','#e0d5bb','#b04a3a','#d8a638','#6a4530','#9a9084','#c9a06a'].map(h=>K.c(h,{grain:'wood'}));
 let nm=0;for(let k=0;k*2<K.H;k++)ED.forEach(([a,b],i)=>{const y0=a+k*2,y1=Math.min(K.H,b+k*2),n=N[i];if(y0>=K.H-.02)return;K.pic(y0,y1,{n});if(n>.003){K.rail([[0,y0+.004],[n,y0+.004]],dk,{y:0,door:'cut'});if(y1<K.H)K.rail([[n,y1-.004],[0,y1-.004]],md,{y:0,door:'cut'});}
  /* and some short ones nailed on top, not quite straight */if(y0>.15&&y1<K.H-.15&&nm<3&&K.rnd()<.24){const l=.28+K.rnd()*.5,s=spot(K,l,y0,y1);if(s!=null){nm++;const h=(y1-y0)*(.72+K.rnd()*.4),r=(K.rnd()-.5)*.05,y=(y0+y1)/2;K.put(slab(l,h,.020,.006),pal[Math.floor(K.rnd()*7)],s,y,n,{r});for(const e of[-1,1])nail(K,s+e*(l/2-.035),y+e*(l/2-.035)*r,n+.020,.010);}}});
 K.box(0,K.L,0,.13,0,.050,dk,{b:.012});K.box(0,K.L,K.H-.11,K.H,0,.048,gr,{b:.012});K.cap(dk,{over:.045});
 for(const[e,s]of[[K.a,.045],[K.b,K.L-.045]])if(e==='out'||e==='end'){let y=.13,i=0;while(y<K.H-.11){const h=.45+K.rnd()*.6;K.post(s,.09,y,Math.min(K.H-.11,y+h)-.006,.048,pal[(i++*3+4)%7],{b:.008});y+=h;}}
 K.jamb(md,{w:.095,n:.050});
 const t=tale(K,4,.85);
 if(t===0){/* a tin patch with rivets */const w=.34,s=spot(K,w,.55,.95);if(s!=null){const c=K.c('#9fb0b4',{metal:.6,rough:.45}),r=-.06;K.put(slab(w,.27,.008,.003),c,s,.75,.034,{r});for(let i=0;i<4;i++)for(const e of[-1,1]){const x=(-.5+i/3)*(w-.04),y=e*.115;K.put(S.dome(),c,s+x*Math.cos(r)-y*Math.sin(r),.75+y*Math.cos(r)+x*Math.sin(r),.042,{sx:.010,sy:.010,sz:.007});}for(const x of[-.08,-.03,.03,.09])K.put(S.bx(),K.c('#7f9095',{metal:.6,rough:.5}),s+x,.75,.0425,{sx:.004,sy:.20,sz:.002,r});}}
 else if(t===1){/* a shelf on two brackets: a jar of nails, a plant in a tin */const s=spot(K,.72,1.4,1.95);if(s!=null){K.box(s-.34,s+.34,1.50,1.535,.03,.20,md,{b:.006});for(const e of[-.24,.24]){K.box(s+e-.010,s+e+.010,1.36,1.50,.030,.044,IRON(K),{b:.003});K.tube([[s+e,1.38,.044],[s+e,1.42,.10],[s+e,1.497,.17]],.007,IRON(K),{n:4,seg:4});}
  const tin=K.c('#c9553a',{metal:.3,rough:.5}),cr=K.c('#efe3c4');K.put(ge('tin',()=>new G3.CylinderGeometry(1,1,1,12)),tin,s-.18,1.590,.118,{sx:.045,sy:.11,sz:.045});K.put(ge('tin',()=>0),cr,s-.18,1.590,.118,{sx:.0458,sy:.05,sz:.0458});for(let i=0;i<9;i++){const a=i/9*6.28;K.put(leaf(),K.c(i%2?'#6f9a45':'#557f38'),s-.18+Math.cos(a)*.015,1.645,.118+Math.sin(a)*.015,{sx:.05,sy:.12+K.rnd()*.05,sz:.05,r:[Math.sin(a)*.8,0,-Math.cos(a)*.8]});}
  K.put(ge('tin',()=>0),K.c('#bcd6d2',{rough:.15}),s+.14,1.580,.115,{sx:.038,sy:.09,sz:.038});K.put(ge('tin',()=>0),K.c('#6a625c',{metal:.6}),s+.14,1.560,.115,{sx:.0385,sy:.045,sz:.0385});K.put(ge('tin',()=>0),K.c('#d8b23c',{metal:.5}),s+.14,1.632,.115,{sx:.040,sy:.016,sz:.040});}}
 else if(t===2)shoe(K,.3+K.rnd()*(K.L-.6),1.86,.036,1.3);
 else if(t===3){/* an old house number */const s=spot(K,.24,1.62,1.86);if(s!=null){K.put(ge('oval',()=>new G3.CylinderGeometry(1,1.06,1,18).rotateX(Math.PI/2)),K.c('#2f5a86',{rough:.3}),s,1.74,.036,{sx:.115,sy:.080,sz:.014});K.put(ge('ov2',()=>new G3.TorusGeometry(1,.05,4,20)),K.c('#f3ead2',{rough:.3}),s,1.74,.044,{sx:.100,sy:.066,sz:.04});const w=K.c('#f3ead2',{rough:.3}),d='1937'[Math.floor(K.rnd()*4)];const SG={1:[[0,.03,0,-.03]],7:[[-.017,.028,.017,.028],[.017,.028,-.006,-.032]],3:[[-.016,.03,.014,.03],[.016,.028,0,.004],[0,.004,.017,-.012],[.017,-.012,.002,-.031],[.002,-.031,-.017,-.024]],9:[[.016,.028,-.014,.028],[-.016,.028,-.016,.002],[-.016,.002,.016,.002],[.016,.03,.016,-.032]]}[d];for(const[a,b,x,y]of SG)beam(K,w,[s+a,1.74+b],[s+x,1.74+y],.010,.006,.044);}}
}});}
}
