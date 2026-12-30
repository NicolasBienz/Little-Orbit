/* ---------- the chickens (13zx-creatures2) ---------- five breeds, made with the kit in 13zx-creatures.js, toon and ink like the cow and the turkey (12v6). `rec.lk.s` says which: `HENS` (white leghorn = every chicken from before).
   Each breed is one shape shared by all of its kind (`henKind`), made when first wanted. What they do: `HEN_DO` (walk about, look, peck, scratch with their feet, bathe in the dust, flap, preen, sit down, lay the egg when it's due, crow); nothing of it is saved. */
var henKind,henSoon;
var HENS={white:{name:'White leghorn'},red:{name:'Red hen'},speckled:{name:'Speckled hen'},crested:{name:'Crested hen'},rooster:{name:'Rooster'}};
{
const{add,sub,nrm,cross,dot,mix,mix3,ss,col}=CRK;
/* the colours: b body feathers, h neck, w wing (small, long), t tail, s saddle; each [quill end, vane, edge] or (random 0..1) → that */
const PAL={
  white:{skin:0xfbf6ea,b:()=>[0xd9c8a4,0xfbf2e0,0xffffff],h:()=>[0xe4d2ac,0xfcf2dc,0xffffff],w:()=>[0xccba96,0xf6ead2,0xffffff],t:()=>[0xc4b28e,0xefe2c8,0xffffff],leg:0xf2ae2c,comb:0xe02a22,beak:0xf0a828},
  red:{skin:0xb4562a,b:r=>r<.3?[0x7a3216,0xb85a2a,0xd8803e]:[0x8a3a1a,0xc4622e,0xe08a46],h:()=>[0x9a4218,0xdc7a2e,0xf6ac54],w:()=>[0x6a2a12,0xa84c22,0xd07a3a],t:r=>[0x1c1418,0x3a2420,0x8a4a26],leg:0xe8a63a,comb:0xd82a22,beak:0xc88a3a},
  speckled:{skin:0x4a4650,b:r=>r<.62?[0x24222a,0x3a3842,0xf4efe4]:[0x6a6670,0xe8e2d6,0xffffff],h:r=>r<.5?[0x24222a,0x4a4852,0xf8f3e8]:[0xb8b0a4,0xf4eee2,0xffffff],w:r=>r<.6?[0x1e1c24,0x35333c,0xeee8dc]:[0x55525c,0xd8d2c6,0xffffff],t:()=>[0x141218,0x2a2830,0xe8e2d6],leg:0xe8c08a,comb:0xd82a30,beak:0xd8b890},
  crested:{skin:0x22202c,b:()=>[0x121018,0x2a2836,0x4a4a66],h:()=>[0x121018,0x2c2a3a,0x50506e],w:()=>[0x100e16,0x242232,0x46466a],t:()=>[0x0e0c14,0x20202e,0x3c4a66],leg:0x6a7078,comb:0xc82838,beak:0x4a4650,crest:()=>[0xd8d0c4,0xfaf6ec,0xffffff]},
  rooster:{skin:0x8a3a1c,b:()=>[0x14181a,0x203430,0x2f5a4a],h:r=>[0xb8641a,0xf0a22e,0xffd66a],w:r=>r<.5?[0x5a1c10,0xa03a1c,0xc8602c]:[0x6a2412,0xb0481f,0xdc7a34],t:r=>r<.5?[0x0c1614,0x144a3c,0x2a8a68]:[0x0c1220,0x18405a,0x2f7a92],s:()=>[0xa04a18,0xe0862a,0xffc454],leg:0xf0b43a,comb:0xe4241e,beak:0xe0a83a}};
function henDraw(kind){return C=>{const p=PAL[kind],R=C.r,ro=kind==='rooster',F=C.lo?.6:1;const up=ro?.045:0;
  /* the bones */
  C.bone('Body',null,[0,.29,-.01]).bone('NeckA','Body',[0,.37+up*.4,.085]).bone('NeckB','NeckA',[0,.455+up,.125]).bone('Head','NeckB',[0,.525+up*1.3,.150]);
  const H=[0,.560+up*1.3,.165];C.bone('Jaw','Head',[0,H[1]-.012,H[2]+.045]).bone('Comb','Head',[0,H[1]+.050,H[2]+.005]).bone('Wattle','Head',[0,H[1]-.035,H[2]+.05]).bone('Tail','Body',[0,.385,-.150]);
  for(const[s,k]of[[1,'L'],[-1,'R']])C.bone('Wing'+k,'Body',[s*.098,.375,.070]).bone('Tip'+k,'Wing'+k,[s*.135,.335,-.045]).bone('Leg'+k+'1','Body',[s*.058,.250,.005]).bone('Leg'+k+'2','Leg'+k+'1',[s*.064,.150,-.030]).bone('Leg'+k+'3','Leg'+k+'2',[s*.066,.022,.004]);
  /* the skin under the feathers */
  const f=C.skin([{a:[0,.300,.050],b:[0,.310,-.075],r:.112,q:.102,n:'Body',k:.05},{c:[0,.300,.075],r:[.106,.118,.095],n:'Body',k:.05},{a:[0,.335,-.080],b:[0,.405,-.175],r:.082,q:.036,n:'Body',k:.06},{c:[0,.225,-.050],r:[.086,.066,.092],n:'Body',k:.06},
     {a:[0,.350,.085],b:[0,.445+up,.122],r:.078,q:.047,n:'NeckA',k:.05},{a:[0,.455+up,.125],b:[0,.525+up*1.3,.150],r:.044,q:.042,n:'NeckB',k:.03},{c:H,r:[.062,.060,.067],n:'Head',k:.03},
     ...[1,-1].map(s=>({a:[s*.056,.245,.004],b:[s*.063,.165,-.026],r:.052,q:.022,n:'Leg'+(s>0?'L':'R')+'1',k:.035}))],{h:C.lo?.019:.0150,soft:.036,ao:.3,color:(x,y,z)=>{if(kind==='rooster'&&y>.40)return 0xc87a24;return p.skin;}});
  const lay=(w,q,dir,L,W,c,o={})=>{const S=C.on(q,f),n=S.n,d=nrm(add(dir,n,-dot(dir,n)));const lift=o.lift??.16;C.feather(w,add(S.p,n,o.up??.002),add(d,n,lift),add(n,d,-lift),L,W,c,{m:3,bend:.24,cup:.22,t:.12,two:0,...o});};
  /* neck feathers: long and pointed, in rows like a cape */
  const neck=(rows,L,W)=>{for(let j=0;j<rows;j++){const u=j/(rows-1),y=mix(.360,.505+up*1.1,u),z=mix(.095,.142,u),n=Math.round(mix(15,10,u)*F);for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*6.2832+R()*.08,dx=Math.sin(a),dz=Math.cos(a);lay(u<.5?'NeckA':'NeckB',[dx*.14,y+R()*.008,z+dz*.14],[0,-1,-.30+dz*.10],L*(.85+.3*R())*mix(1,.72,u),W*mix(1,.8,u),p.h(R()),{tip:.85,lift:.20-.05*u,bend:.30});}}};
  /* the breast and belly: rows from the throat down under and back to the rump, each lying over the next */
  const rows=C.lo?7:13;for(let j=rows-1;j>=0;j--){const u=j/(rows-1),e=mix(ro?.15:-.62,3.25,u),cz=mix(.03,-.055,ss(0,1,u)),n=Math.round((7+3*Math.sin(u*3.1416))*F),wd=mix(1.0,1.45,Math.sin(u*3.1416));for(let i=0;i<n;i++){const a=mix(-wd,wd,(i+(j%2)*.5+.25)/n),ce=Math.cos(a);
    const q=[Math.sin(a)*.20,.300-Math.sin(e)*ce*.20,cz+Math.cos(e)*ce*.20],t=[Math.sin(a)*.12,-Math.cos(e),-Math.sin(e)];lay('Body',q,t,.060*(.88+.24*R())*(C.lo?1.6:1),.052*(C.lo?1.5:1),p.b(R()),{tip:.12,lift:.13});}}
  /* fluff over the thighs */
  for(const s of[1,-1])for(let j=0;j<(C.lo?1:3);j++)for(let i=0;i<(C.lo?4:7);i++){const a=i/(C.lo?4:7)*6.2832+j*.45,y=.232-j*.020;lay('Leg'+(s>0?'L':'R')+'1',[s*(.058+Math.sin(a)*s*.045),y,-.004-j*.006+Math.cos(a)*.045],[0,-1,-.15],.046,.036,p.b(R()),{lift:.12,m:3,tip:.3});}
  /* the back */
  for(let j=0;j<(C.lo?3:7);j++){const u=j/(C.lo?2:6),z=mix(-.165,.085,u),n=C.lo?4:7;for(let i=0;i<n;i++){const a=mix(-1.05,1.05,(i+(j%2)*.4+.3)/n);lay('Body',[Math.sin(a)*.14,.40+Math.cos(a)*.06-u*.02,z],[Math.sin(a)*.25,-.05,-1],.062*(C.lo?1.4:1),.048*(C.lo?1.4:1),(p.s||p.b)(R()),{lift:.10,m:3,tip:ro?.8:.2});}}
  if(ro)for(const s of[1,-1])for(let i=0;i<(C.lo?5:11);i++){const u=i/(C.lo?4:10);lay('Body',[s*(.050+.05*u),.41-u*.05,mix(-.130,-.045,(i%3)/2)],[s*.55,-1,-.75],.115+.03*R(),.024,p.s(R()),{lift:.12,tip:1,bend:.4});}
  neck(C.lo?4:ro?8:7,ro?.115:.080,ro?.030:.034);
  /* wings: three rows of small feathers, then the long ones on the outer half */
  for(const s of[1,-1]){const k=s>0?'L':'R',W=(x,y,z)=>{const u=ss(.02,-.10,z);return[['Wing'+k,1-u],['Tip'+k,u]];},at=(u,v)=>[s*(.115+.022*Math.sin(u*3.1)-.012*v),mix(.392,.290,v)-.018*u,mix(.088,-.075,u)],out=(u,v)=>nrm([s*1,.30-.55*v,.35-.75*u]);
    /* a pad under them so nothing shows through */C.ball('Wing'+k,[s*.112,.338,.012],[.020,.060,.090],col(p.w(.2)[1]),{seg:9});
    const row=(v,n,L,Wd,c,w,o={})=>{n=Math.max(3,Math.round(n*F));for(let i=0;i<n;i++){const u=n>1?i/(n-1):0,q=at(u,v);C.feather(w,add(q,out(u,v),.004+.010*(1-v)),nrm([s*.02,-.62+.25*u,-.95]),out(u,v),L*(1+.25*u),Wd*(C.lo?1.35:1),c(R()),{m:3,bend:.12,cup:.20,t:.11,tip:.15,two:0,...o});}};
    /* long ones first (they lie underneath) */const m=C.lo?4:7;for(let i=0;i<m;i++){const u=i/(m-1),q=[s*(.128-.004*i*(7/m)),mix(.352,.300,u),mix(-.030,-.055,u)];C.feather('Tip'+k,q,nrm([-s*.10,-.16-.34*u,-1]),nrm([s*1,.12-.35*u,0]),mix(.155,.110,u),.034*(C.lo?1.4:1),p.w(R()),{m:5,bend:.10,cup:.14,t:.09,tip:.2,quill:p.w(.2)[0]});}
    row(.86,6,.085,.040,p.w,W);row(.52,7,.068,.040,r=>p.w(r),W);row(.18,6,.056,.040,r=>(ro?p.w:p.b)(r),W);row(-.10,5,.050,.040,r=>(p.s||p.b)(r),'Wing'+k);}
  /* the tail */
  if(ro){for(const s of[1,-1])for(let i=0;i<(C.lo?4:8);i++){const u=i/(C.lo?3:7),a=.10+u*.55;C.feather('Tail',[s*(.008+.020*u),.405-.020*u,-.160],nrm([s*(.10+.45*u*u),1.35-u*1.0,-.80]),nrm([s*.35,.45+.3*u,-1]),mix(.335,.200,u),.050,p.t(R()),{m:7,bend:mix(.85,.55,u),cup:.2,t:.08,tip:.7,quill:0x0a1210});}
    for(let i=0;i<5;i++)C.feather('Tail',[(i-2)*.012,.400,-.168],nrm([(i-2)*.12,.9,-.75]),[0,.5,-1],.20,.050,p.t(R()),{m:4,bend:.3,t:.08});}
  else for(const s of[1,-1])for(let i=0;i<(C.lo?3:6);i++){const u=i/(C.lo?2:5);C.feather('Tail',[s*(.006+.022*u),.402-.026*u,-.158+.010*u],nrm([s*(.03+.20*u),1.55-.95*u,-1]),nrm([s*1,.55*(1-u),.10]),mix(.185,.125,u),.058,p.t(R()),{m:5,bend:.12*(1+u),cup:.16,t:.09,tip:.15,quill:p.t(.2)[0]});}
  for(let i=0;i<(C.lo?5:10);i++){const a=(i/(C.lo?4:9)-.5)*2.6;C.feather('Tail',[Math.sin(a)*.034,.392+Math.cos(a)*.020,-.140],nrm([Math.sin(a)*.5,.55+Math.cos(a)*.15,-1]),nrm([Math.sin(a),Math.cos(a),.35]),.070,.040,(p.s||p.b)(R()),{m:3,bend:.2,tip:.2});}
  /* the face: red skin round the eyes, ear lobes, comb and wattles, beak */
  const red=p.comb,dk=mix3(col(red),[0,0,0],.28);
  for(const s of[1,-1]){C.ball('Head',[s*.040,H[1]+.004,H[2]+.026],[.016,.040,.038],red,{seg:10,e:[0,s*.75,0]});C.ball('Head',[s*.054,H[1]-.030,H[2]-.004],[.010,.019,.014],kind==='white'||kind==='crested'?0xfdf6ee:dk,{seg:8});}
  C.eyes([.0535,H[1]+.012,H[2]+.036],[.80,.10,.66],.0245,{white:0xfff8ea,ir:.66,lid:mix3(col(red),[1,1,1],.18)});
  const plate=(w,c,pts,t,k0,k1)=>{const a=C.v(add(c,[1,0,0],t),[1,0,0],k0,[[w,1]]),b=C.v(add(c,[1,0,0],-t),[-1,0,0],k0,[[w,1]]),n=pts.length,A=[],B=[];for(const q of pts){const d=nrm([0,q[0]-c[1],q[1]-c[2]]),e=t*.42;A.push(C.v([c[0]+e,q[0],q[1]],nrm([.7,d[1],d[2]]),k1,[[w,1]]));B.push(C.v([c[0]-e,q[0],q[1]],nrm([-.7,d[1],d[2]]),k1,[[w,1]]));}
    for(let i=0;i<n;i++){const j=(i+1)%n;C.X.push(a,A[j],A[i],b,B[i],B[j],A[i],A[j],B[j],A[i],B[j],B[i]);}};
  if(kind==='crested'){/* a powder puff, and two little horns of a comb */for(const s of[1,-1])C.ball('Comb',[s*.012,H[1]+.044,H[2]+.052],[.009,.022,.010],red,{seg:7,e:[.3,0,-s*.5]});C.ball('Comb',[0,H[1]+.062,H[2]-.012],[.050,.040,.050],0xf4efe4,{seg:10});
    const n=C.lo?16:44;for(let i=0;i<n;i++){const v=(i+.5)/n,a=i*2.39996,e=Math.acos(1-1.25*v),d=[Math.sin(e)*Math.sin(a),Math.cos(e),Math.sin(e)*Math.cos(a)];const q=add([0,H[1]+.060,H[2]-.014],d,.034);C.feather('Comb',q,nrm([Math.sin(a)*(.55+Math.sin(e)),.75*Math.cos(e)-.05,Math.cos(a)*(.55+Math.sin(e))-.1]),nrm(add([0,1,0],d,.4)),.066*(.85+.3*R()),.032*(C.lo?1.5:1),p.crest(R()),{m:4,bend:.45+.4*Math.sin(e),cup:.25,t:.12,tip:.4,two:0});}}
  else{const h=ro?1.35:kind==='white'?1.10:.78,c=[0,H[1]+.050,H[2]+.004],P=[],n=5;P.push([c[1]-.008,c[2]+.062],[c[1]+.014,c[2]+.068]);for(let i=0;i<n;i++){const u=i/(n-1),z=c[2]+.052-u*.098,hh=(.030+.034*Math.sin(.5+u*2.3))*h;P.push([c[1]+hh,z-.004-u*.010],[c[1]+hh*.40,z-.013-u*.004]);}P.push([c[1]+.010,c[2]-.078],[c[1]-.020,c[2]-.066],[c[1]-.012,c[2]-.02],[c[1]-.012,c[2]+.03]);plate('Comb',c,P,.013,col(red),dk);}
  const wh=ro?1.55:kind==='white'?1.15:.85;for(const s of[1,-1])C.ball('Wattle',[s*.015,H[1]-.036-.018*wh,H[2]+.050],[.0095,.026*wh,.017],red,{seg:9,e:[.12,0,s*.12],grad:(x,y)=>mix3(col(red),dk,ss(.2,-1,y))});
  /* the beak: an upper half with a hook, a lower one that opens */
  C.tube('Head',[[0,H[1]-.004,H[2]+.050],[0,H[1]-.003,H[2]+.074],[0,H[1]-.012,H[2]+.093],[0,H[1]-.026,H[2]+.099]],[[.021,.016],[.015,.012],[.008,.007],[.0015,.0015]],u=>mix3(col(p.beak),mix3(col(p.beak),[1,1,1],.35),u),{seg:8,up:[0,1,0]});C.tube('Jaw',[[0,H[1]-.016,H[2]+.046],[0,H[1]-.020,H[2]+.070],[0,H[1]-.025,H[2]+.083]],[[.016,.007],[.010,.005],[.002,.002]],mix3(col(p.beak),[0,0,0],.18),{seg:7,up:[0,1,0]});
  if(!C.lo)for(const s of[1,-1])C.ball('Head',[s*.0085,H[1]+.004,H[2]+.072],[.0022,.0016,.0036],0x3a2010,{seg:5});
  /* legs: scales in rings, four toes with claws */
  const lg=col(p.leg),ld=mix3(lg,[0,0,0],.30),ll=mix3(lg,[1,1,1],.18);for(const[s,k]of[[1,'L'],[-1,'R']]){const x=s*.066,K='Leg'+k,n=C.lo?3:11,P=[],Q=[];for(let i=0;i<=n;i++){const u=i/n;P.push([mix(s*.064,x,u),mix(.165,.020,u),mix(-.030,.002,Math.pow(u,.8))]);Q.push((.0118+.0035*Math.pow(1-u,4)+.002*u)*(i%2&&!C.lo?1.12:1));}
    C.tube((X,Y)=>{const a=ss(.182,.150,Y),b=ss(.034,.014,Y);return[[K+'1',1-a],[K+'2',a*(1-b)],[K+'3',a*b]];},P,Q,(u,t)=>Math.round(u*n)%2&&!C.lo?ll:mix3(lg,ld,.5+.5*Math.sin(t)*-1),{seg:7,cap:1});
    for(const[a,L]of[[.0,.074],[.62,.060],[-.62,.060],[3.05,.036]]){const dx=Math.sin(a),dz=Math.cos(a),T=[],q=[],m=C.lo?3:6;for(let i=0;i<=m;i++){const u=i/m;T.push([x+dx*L*u,.013+.010*Math.sin(Math.min(1,u*1.6)*3.14)*(1-u),.004+dz*L*u]);q.push(.0088*(1-u*.35)*(i%2&&!C.lo?1.18:1));}C.tube(K+'3',T,q,(u,t)=>Math.round(u*m)%2&&!C.lo?ll:lg,{seg:6});
      C.tube(K+'3',[[x+dx*L*.96,.012,.004+dz*L*.96],[x+dx*(L+.014),.011,.004+dz*(L+.014)],[x+dx*(L+.022),.003,.004+dz*(L+.022)]],[.006,.0042,.0008],0x5a4634,{seg:5});}
    if(ro)C.tube(K+'2',[[x,.062,-.010],[x-s*.006,.060,-.026],[x-s*.010,.070,-.040]],[.0065,.004,.0008],0xe8dcc0,{seg:5});}
  for(const s of['L','R'])C.leg(s,'Leg'+s+'1','Leg'+s+'2','Leg'+s+'3',-1);};}

const TOP={white:.70,red:.66,speckled:.66,crested:.74,rooster:.96};
/* where the head comes with (dx,dy,dz) of the way and turned (rx,ry,rz): the neck is shared out over its two bones */
function neck(B,dx,dy,dz,rx,ry=0,rz=0){B.t('NeckA',dx*.30,dy*.25,dz*.28);B.r('NeckA',rx*.22,ry*.25,rz*.2);B.t('NeckB',dx*.35,dy*.38,dz*.36);B.r('NeckB',rx*.33,ry*.32,rz*.35);B.t('Head',dx*.35,dy*.37,dz*.36);B.r('Head',rx*.45,ry*.43,rz*.45);}
/* one chicken for this frame: A what it's doing, B its bones, p 0..1 the egg on its way */
const D=.60;
const NK0=[0,0,0,0,0];
function henPose(A,B,p,dt){const T=A.T+=dt,to=(k,v,s)=>CRK.to(A,k,v,dt,s),ro=A.kind==='rooster',m=A.mode,j=A.joy>0?A.joy:0;
  const due=!ro&&p>.90&&p<1;/* the last seconds: she settles down over the nest and gets on with it */
  if(due&&m!=='lay'){A.mode='lay';A.tm=60;A.mt=0;A.to=[A.nx,A.nz];}if(!due&&A.mode==='lay'){A.tm=0;}
  anIdle(A,dt,ro?[['step',4,2.6,2],['peck',2,2,1.6],['look',2.5,1.4,1.6],['crow',A.near?1.1:.6,3,.1],['flap',.9,1.7,.2],['scratch',1.4,3.2,.6],['preen',1,3,2]]:[['step',4,2.4,2],['peck',3.4,2.2,2.2],['look',1.8,1.2,1.5],['scratch',2.2,3.2,.8],['preen',1.3,3,2.2],['flap',.6,1.5,.2],['dust',.8,6,4],['sit',.8,6,6]]);
  if(j&&(A.mode==='dust'||A.mode==='sit'||A.mode==='preen'))A.tm=0;if(A.mode!==A.was){A.was=A.mode;if(A.mode==='crow'||A.mode==='scratch'||A.mode==='dust')A.did=0;}
  const x0=A.x,z0=A.z;anWalk(A,dt,A.mode==='lay'?.24:.17,.150,true);const M=A.mode,k=A.mt/Math.max(.1,A.tm+A.mt),w=A.w;
  const sit=to('sit',M==='sit'||M==='lay'&&w<.3?1:M==='dust'?.92:0,3.4),pk=Math.max(A.dipk||0,to('pk',M==='peck'&&A.mt>.25&&w<.4?(Math.sin(A.mt*2.2)>-.35?.72+.28*Math.sin(T*15):.25):0,13)),sc=M==='scratch'?A.mt%1.6:9,scr=sc<.85?1:0,sx=to('sx',scr,10),fl=to('fl',M==='flap'||j?1:0,8),cr=to('cr',M==='crow'&&A.mt>.35&&A.mt<2.6?1:0,7),pr=to('pr',M==='preen'?1:0,3.4),du=to('du',M==='dust'&&sit>.6?1:0,3),ly=to('ly',M==='lay'&&sit>.7?1:0,4);
  const lookY=to('lkY',M==='look'||M==='sit'?A.ly*1.1:M==='step'?0:0,9),br=Math.sin(T*2.6),st=Math.sin(A.ph*Math.PI*4)*w,hop=j?Math.abs(Math.sin(j*Math.PI*2.3))*Math.min(1,j*1.4):0,up=fl*(1-sit);
  /* the ground scratched away: a kick back with the left, one with the right, then a look at what came up */
  const kick=q=>{const u=q/.42;return u<0||u>1?[0,0]:u<.35?[ss(0,.35,u)*.045,Math.sin(u/.35*1.57)*.055]:[mix(.045,-.085,ss(.35,.7,u)),.055*(1-ss(.35,.62,u))+.012*Math.sin(ss(.6,1,u)*3.14)];},a=scr?kick(sc):[0,0],b=scr?kick(sc-.42):[0,0];if(scr&&sc>.12&&A.dust&&!A.lo){const n=sc<.42?1:2;if(A.did!==n&&(sc%.42)>.17){A.did=n;A.dust(n===1?.07:-.07,-.10,2);}}
  const roll=Math.sin(A.ph*Math.PI*2)*.10*w+sx*(sc<.42?-.10:.10)*(scr?1:0)+du*.34*Math.sin(T*2.3),wig=ly*Math.sin(T*9)*.05;
  B.t('Body',roll*-.10+wig*.2,.004*br+.008*st+up*.012+cr*.020-sit*.150-pk*.035-sx*.012+hop*.09-ly*.012*Math.max(0,Math.sin(T*4.5)),-pk*.01);
  B.r('Body',pk*.62+sx*.16-cr*.34-up*.30+sit*.02+ly*.06*Math.sin(T*4.5),wig+pr*.12,roll);B.s('Body',1+.012*br+sit*.05,1+.012*br-sit*.05,1+.010*br);
  /* the head stays where it is while the body walks on, then jumps ahead; down to the ground to peck; round to the wing to preen; up to crow */
  const hb=((A.ph*2)%1+1)%1,th=((hb<.40?ss(0,.40,hb):1-(hb-.40)/.60)-.5)*w,ps=A.ly>0?1:-1,jt=pr*Math.sin(T*19)*.5;
  /* A.nk, A.wg, A.shut: what 13zx-farmlife adds to neck, wings, lids */const X=A.nk||NK0;neck(B,X[0]+pr*ps*.075-roll*.05,X[1]-pk*.265-sx*.03+cr*.035-pr*.105-sit*.030+sit*(M==='sit'?-.02:0)+.003*br,X[2]+pk*.115+th*.050-pr*.120-cr*.012+sx*.02,X[3]+pk*.42+cr*-.62+up*.22-sx*.02+pr*.75+.06*Math.sin(T*1.1),X[4]+lookY+pr*ps*(1.95+.10*jt)+sx*(sc>.84?0:.25*Math.sin(T*3)),-roll*.7+pr*ps*.18+(M==='look'?.18*Math.sin(A.mt*2.1):0));
  /* a hen's quick turns of the head */A.fq=(A.fq??1)-dt;if(A.fq<0){A.fq=.5+Math.random()*1.6;A.ly=(Math.random()-.5)*(M==='look'?2.2:1.4);}
  const tk=A.talk>0?Math.max(0,Math.sin(T*22)):0;B.r('Jaw',cr*(.62+.12*Math.sin(T*30))+tk*.35+(pk>.6?.2*Math.max(0,Math.sin(T*15+1)):0));
  const wb=.5*(pk>.05?pk*Math.sin(T*15+1):0)+st*.35+hop*.8+cr*.22*Math.sin(T*26);B.r('Wattle',-(pk*.95)+cr*.75+wb*.25,0,.14*Math.sin(T*3.1)+wb*.35+tk*.2);B.r('Comb',.05*wb,0,.06*Math.sin(T*2.7)+wb*.10);if(!A.lids)A.lids=1;
  /* wings: folded, half open to dust and to cool, beating */
  const bt=Math.sin(T*(j?40:27));for(const[n,s]of[['L',1],['R',-1]]){const q=up*(1.25+.85*bt)+du*(.32+.26*Math.max(0,Math.sin(T*11+(s>0?0:1.9))))+cr*(.10+.05*bt)+pr*(s===ps?.34:0)+(A.wg?A.wg[s>0?0:1]:0)+wig*2*s+sit*.10*(1-du);B.r('Wing'+n,up*-.25+du*.2,-up*s*.25,s*q);B.r('Tip'+n,0,-s*up*(.35-.35*bt),s*(up*(.55-.60*bt)+du*.12));}
  B.r('Tail',(M==='lay'?-.25*ly:0)-cr*.30-up*.35+pk*-.20+.05*Math.sin(T*1.7)-sit*.12+(j?.3*Math.sin(T*24):0),.10*Math.sin(A.ph*Math.PI*2)*w+du*.3*Math.sin(T*9)+(M==='look'&&A.mt<.5?.25*Math.sin(T*30):0));
  /* feet: they stay where they stand; tucked under when she sits; toes curl up in the air */
  [0,.5].forEach((h,i)=>{const[f,u]=CRK.foot(A.ph+h,D),q=i?b:a,s=i?-1:1;const air=hop*.09;B.leg(i,f*(A.L||.150)*D*w+q[0]-sit*.006,u*.055*w+q[1]+air,s*-.004*w,u*w*.9+(q[1]>.012?.7:0)+air*4,1);});
  CRK.lids(B,Math.max(A.shut||0,CRK.blink(A,dt),du*.75*(Math.sin(T*.9)>-.2?1:.3),M==='sit'?ss(2.5,4,A.mt)*(Math.sin(T*.5)>-.6?1:.1):0,ly*.55,cr*.8));
  B.solve();}
CRK.henPose=henPose;CRK.henTop=TOP;
henKind=k=>CRK.kind('hen_'+k,henDraw(k),{seed:11+k.length*7,coarse:1});henSoon=k=>CRK.soon('hen_'+k,henDraw(k),{seed:11+k.length*7,coarse:1});
}

/* ---- the thing itself: the old record `chicken` (t0: when the last egg was taken), a hen on her patch with a nest ---- */
{
const AT=[.31,.29];/* the nest */
CRK.nest=null;
/* a ring of straw, and the egg: shared by all */
const nest=()=>{if(CRK.nest)return CRK.nest;const C=CRK.make({seed:5}),D=CRK.make({seed:6}),R=C.r;C.bone('a',null,[0,0,0]);D.bone('a',null,[0,0,0]);const K=[0xd8a848,0xe8c468,0xc48e34,0xf2d684];for(let i=0;i<58;i++){const a=R()*6.283,r=.085+.045*R(),y=.008+.050*R()*(r>.10?1:.35),L=.07+.06*R(),t=a+1.571+(R()-.5)*.9,d=[Math.sin(t),(R()-.5)*.35,Math.cos(t)],c=[Math.sin(a)*r,y,Math.cos(a)*r],e=x=>CRK.add(c,d,x*L);C.tube('a',[e(-.5),CRK.add(e(0),[Math.sin(a),0,Math.cos(a)],.012),e(.5)],.0042,K[i%4],{seg:4,cap:0});}
  C.ball('a',[0,.004,0],[.105,.012,.105],0xb98a3a,{seg:12});D.ball('a',[0,0,0],1,0xffffff,{seg:16,grad:(x,y,z)=>CRK.mix3(CRK.col(0xe8cfae),CRK.col(0xfff3e2),.5+.5*y)});const g=D.done(),p=g.attributes.position,egg=u=>{for(let i=0;i<p.count;i++){const y=p.getY(i),k=1-.16*y;p.setXYZ(i,p.getX(i)*.036*k,.048+y*.048,p.getZ(i)*.036*k);}};egg();g.computeVertexNormals();
  const n=C.done();return CRK.nest={n,nk:CRK.ink(n),e:g,ek:CRK.ink(g)};};
const mats=()=>CRK.hm||(CRK.hm={toon:anMats().toon,ink:CRK.inkMat(.0034),dust:new THREE.MeshToonMaterial({color:0xd8c09a,gradientMap:anMats().toon.gradientMap})});
const stat=(g,ink)=>{g.computeBoundingBox();g.computeBoundingSphere();ink.computeBoundingBox();ink.computeBoundingSphere();const G=new THREE.Group(),m=new THREE.Mesh(g,mats().toon);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};G.add(m);if(ink){const k=new THREE.Mesh(ink,CRK.hk||(CRK.hk=CRK.inkMat(.003)));k.userData.ink=1;k.raycast=()=>{};G.add(k);}return G;};
const box=new THREE.Box3(new V3(-.15,0,-.22),new V3(.15,.66,.24)),_r=new THREE.Ray(),_i=new THREE.Matrix4(),_p=new V3();
const henOf=rec=>HENS[rec&&rec.lk&&rec.lk.s]?rec.lk.s:'white';
function make(rec){const g=new THREE.Group(),kind=henOf(rec),M=mats(),K=henKind(kind),H=CRK.one(K,M.toon,M.ink),r=new THREE.Group(),h=n=>rec?cropHash((rec.t0||0)%1e5+n*7.7,n):.5;g.add(r);r.add(H.g);
  H.m.raycast=(rc,out)=>{_r.copy(rc.ray).applyMatrix4(_i.copy(H.m.matrixWorld).invert());if(!_r.intersectBox(box,_p))return;const point=_p.clone().applyMatrix4(H.m.matrixWorld),distance=rc.ray.origin.distanceTo(point);if(distance>=rc.near&&distance<=rc.far)out.push({distance,point,object:H.m,face:{a:0,b:1,c:2,normal:new V3(0,1,0),materialIndex:0}});};
  const N=nest(),n=stat(N.n,N.nk),e=stat(N.e,N.ek);n.position.set(AT[0],0,AT[1]);e.position.set(AT[0],.014,AT[1]);g.add(n,e);
  const A={g,r,H,kind,rec,T:h(1)*50,x:-.05,z:-.05,h:rec?h(2)*6.28:0,ph:0,w:0,mode:'look',tm:h(3)*3,mt:0,ly:0,joy:0,talk:0,vo:3+h(6)*25,far:0,roam:.42,nx:AT[0]-.02,nz:AT[1]-.02,to:null,puffs:null,egg:null};
  /* a little dust: four puffs shared by what she kicks up */
  A.dust=(x,z,c)=>{if(A.far>14)return;if(!A.puffs)A.puffs=[...Array(4)].map(()=>{const m=new THREE.Mesh(AN.pg||(AN.pg=new THREE.IcosahedronGeometry(1,2)),M.dust);m.raycast=()=>{};m.userData.noShadow=1;m.visible=false;g.add(m);return{m,t:9,x:0,z:0,vx:0,vz:0};});const S=Math.sin(A.h),Q=Math.cos(A.h);for(let i=0;i<c;i++){const p=A.puffs.reduce((a,b)=>a.t>b.t?a:b);p.t=-.04*i;p.x=A.x+x*Q+z*S+(Math.random()-.5)*.05;p.z=A.z-x*S+z*Q+(Math.random()-.5)*.05;p.vx=-S*.35+(Math.random()-.5)*.25;p.vz=-Q*.35+(Math.random()-.5)*.25;}};
  let last=0,n0=0,star=null;const cluck=()=>{A.vo-=dt0;if(A.vo<0){A.vo=9+Math.random()*26;if(anVoice(A,'an-peep',.52+.1*Math.random(),.30,11))A.talk=.55;}if(A.talk>0)A.talk-=dt0;};let dt0=0;
  const pose=dt=>{dt0=dt;const p=growP(rec,45),was=A.p;if(was!=null&&was>.9&&p<.2){A.joy=1.6;A.vo=.1;AN.next=Math.min(AN.next,performance.now()/1000+.1);}if(was!=null&&was<1&&p>=1){A.egg=0;if(kind!=='rooster'){A.mode='step';A.tm=2.2;A.mt=0;A.to=[-.16,-.10];}A.vo=.2;}A.p=p;if(A.joy>0)A.joy-=dt;
    A.near=A.far<9;CRK.henPose(A,H.B,p,dt);H.put();cluck();if(A.sit>.6&&A.mode==='dust'){A.dq=(A.dq||0)-dt;if(A.dq<0){A.dq=.35;A.dust((Math.random()-.5)*.24,-.06,1);}}
    if(kind==='rooster'&&A.mode==='crow'&&A.mt>.35&&!A.did){A.did=1;anVoice(A,'lum-rooster',1.05,.4,22);}
    if(A.lf&&A.lf.on)FLF.seat(A);else{r.position.set(A.x,0,A.z);r.rotation.set(0,A.h,0);}const rd=!!(rec&&rec.t0?p>=1:!rec);e.visible=rd||!!rec&&p>=1;if(e.visible){A.egg=A.egg==null?1:Math.min(1,A.egg+dt*2);const s=anSp(A.egg);e.scale.set(2-s||1,Math.max(.001,s),2-s||1);e.rotation.z=.10*Math.sin(A.T*7)*(Math.sin(A.T*.9)>.55?1:0);}
    if(rec&&rec.t0&&p>=1&&!star){const C=cropInit();star=new THREE.Mesh(C.star,C.starM);star.raycast=()=>{};star.userData.noShadow=1;star.userData.ink=1;g.add(star);}if(star){star.visible=!!rec.t0&&p>=1;if(star.visible){const y=A.T*3,s=.62+.03*Math.sin(A.T*6);star.position.set(AT[0],.36+.04*Math.sin(y),AT[1]);star.rotation.y=A.T*1.7;star.scale.set(s,1.24-s,s);}}
    if(A.puffs)for(const q of A.puffs){q.t+=dt;const u=q.t/.55,v=u>=0&&u<1;q.m.visible=v;if(v){q.m.position.set(q.x+q.vx*q.t,.02+.09*u,q.z+q.vz*q.t);q.m.scale.setScalar(.034*Math.sin(Math.min(1,u*1.2+.15)*3.14)+.001);}}};
  pose(0);g.userData.an=A;
  g.userData.anim=()=>{const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;n0++;const d=A.far=camera.position.distanceTo(A.lf&&A.lf.on&&A.wp||g.getWorldPosition(_p)),lo=A.lo=d>8,ink=d<30;H.detail(lo,ink);n.children[1].visible=e.children[1].visible=ink;if(d>45&&n0%45!==1)return;if(d>9&&n0&1||n0&3&&FLF.away(A,d)){last=now-dt;return;}pose(dt);};
  return g;}
Object.assign(ITEM_BY.chicken,{make,soon:rec=>henSoon(henOf(rec))});
/* a thing can say that it has more to make first (`soon`): whoever sets things out a little a frame comes back to it later (landOne, miniContent...) */
{const s0=styReady;styReady=function(rec,pri){const a=s0(rec,pri),d=pri&&rec&&ITEM_BY[rec.type]/* (0: it's in your hand, or you've just picked that look: at once) */;return d&&d.soon&&!STY.shot?d.soon(rec)&&a:a;};}
CRK.henMake=make;
setTimeout(()=>{try{iconFor(ITEM_BY.chicken);renderTray();}catch(e){}},0);
/* breeds are styles (12w8b): one item, five looks, chosen like any other style; the bird itself is drawn here, not by the styles' kit */
styled('chicken',{styles:Object.entries(HENS).map(([id,h])=>({id,name:h.name})),build(){}});ITEM_BY.chicken.make=make;
}
