/* ---------- the shark spray, and the crafting section Gadgets ----------
   A real little can (GK.extra.dvspray, drawn with the firearms' kit 13zx-guns-0kit: its parts nozzle, fill (the window in its side), ball) with a label. Crafted anywhere (section 'gadgets'), from shells of Atlantis' beach and leaves and small rocks.
   Hold the left button under water: he shakes it first (SPR.SH seconds), then it sprays for as long as you hold (one can = SPR.CAN seconds, profile.sprLeft = what's left in the open one).
   SPR.on = null or {t since the click, sh shaken 0..1, go spraying, ...}. sprUse() tells both views what his hand does ({k,kick,shk,prs,pitch}); other players' avatars get the same as st.tool.
   The cloud: SPRC, inked orange puffs and bubbles in one draw each, that hang in the water. Sharks (13m6b): sprWhiff(G) = the first whiff, sprShark wraps what they do. The buff 'repel' grows while you spray (13m8 BUFFS): no shark looks at you while it lasts. */
var SPR={CAN:8,SH:.62,BUF:10,MAX:90,on:null,k:0};
/* ---- the section ---- */
CRAFT_SECS.splice(CRAFT_SECS.findIndex(s=>s[0]==='armour'),0,['gadgets','Gadgets','#ffd23f','<path d="M9 11h9.500v11.500a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2Z"/><path d="M10.500 11V8h6.500v3M12.500 8V4.500h3.500V8"/><path d="M19.500 5.500h.01M22.500 3.500h.01M22.500 7.500h.01" fill="none" stroke-width="3.200"/>']);
{const d=$('craftTabs');if(d&&!d.querySelector('[data-s="gadgets"]')){const[id,n,col,art]=CRAFT_SECS.find(s=>s[0]==='gadgets'),b=document.createElement('button');b.dataset.s=id;b.title=n;b.setAttribute('aria-label',n);b.style.setProperty('--c',col);b.innerHTML=secSvg(art);d.insertBefore(b,d.querySelector('[data-s="armour"]'));}}
CRAFT_SEC.hoverboard='gadgets';
{const r=RECIPES.find(q=>q.id==='dvspray'),D=OGD.dvspray;if(r){D.need=r.need={seashell:2,leaves:4,pebbles:1};D.c=null;r.n=1;r.name=D.n;delete r.at;r.sec='gadgets';}CRAFT_STAT.dvspray=()=>[SPR.CAN+'s of spray',`sharks stay away for up to ${SPR.MAX}s`];}
/* ---- the can ---- metres: his fist round it at the origin, +y up, +z the way it sprays */
{const R=.036,PI=Math.PI,P=(...a)=>tkP(...a);
const wrap=(K,pts,a0,y0,lift,mat,holes)=>{/* a flat shape laid round the can: x to the right as you look at it, its middle at the angle a0 (0 = ahead, 90 his left) */
  const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));for(const h of holes||[])s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));let T=[];{const g=new THREE.ShapeGeometry(s),A=g.attributes.position,I=g.index.array;for(let i=0;i<I.length;i+=3)T.push([0,1,2].map(k=>[A.getX(I[i+k]),A.getY(I[i+k])]));g.dispose();}
  const lim=.011;for(let n=0;n<7;n++){const N=[];let any=0;for(const t of T){let b=0,m=0;for(let i=0;i<3;i++){const l=Math.abs(t[i][0]-t[(i+1)%3][0]);if(l>m){m=l;b=i;}}if(m<lim){N.push(t);continue;}any=1;const p=t[b],q=t[(b+1)%3],r=t[(b+2)%3],h=[(p[0]+q[0])/2,(p[1]+q[1])/2];N.push([p,h,r],[h,q,r]);}T=N;if(!any)break;}
  lift*=.62;const V=[],F=[];for(const t of T){const i=V.length;for(const[x,y]of t){const a=a0*PI/180+x/R,r=R+lift;V.push([Math.sin(a)*r,y0+y,Math.cos(a)*r]);}F.push([i,i+1,i+2]);}K.raw(V,F,mat,{ink:0,cr:60});};
const poly=(n,f)=>[...Array(n)].map((_,i)=>f(i/n*2*PI,i)),circ=(r,n=26)=>poly(n,a=>[Math.cos(a)*r,Math.sin(a)*r]);
/* a shark with second thoughts, nose to the left */
const SHK=[[-.0265,.0005],[-.0215,.0055],[-.0135,.0088],[-.0060,.0100],[-.0010,.0106],[.0025,.0195],[.0062,.0205],[.0068,.0098],[.0140,.0066],[.0190,.0042],[.0245,.0135],[.0275,.0140],[.0262,.0040],[.0282,-.0070],[.0255,-.0072],[.0195,-.0012],[.0130,-.0045],[.0070,-.0072],[.0050,-.0165],[.0015,-.0168],[-.0015,-.0085],[-.0095,-.0080],[-.0165,-.0062],[-.0225,-.0035]],
 BEL=[[-.0225,-.0032],[-.0165,-.0058],[-.0095,-.0076],[-.0015,-.0081],[.0070,-.0068],[.0130,-.0042],[.0060,-.0022],[-.0060,-.0020],[-.0150,-.0012]],MOU=[[-.0215,-.0020],[-.0180,-.0006],[-.0140,-.0010],[-.0100,-.0026],[-.0125,-.0042],[-.0165,-.0040]];
const make=K=>{const n=K.near,seg=n?34:10,teal=P('enamel','#17a3a8',.05),dk=P('paint','#13222e'),red=P('paint','#e2322b'),ye=P('paint','#ffd43b'),me=P('steel','#dfe4ea',.7),or=P('rubber','#ff7a1c');
  const b0=-.092,b1=.050;
  /* the tin: a rolled rim at the bottom, the body, a cone and a rolled rim at the top */
  K.lathe([[.028,b0+.004],[.0335,b0],[R+.0016,b0+.0015],[R+.0020,b0+.0045],[R+.0004,b0+.0080]],seg,me,{cap:1,dome:0,cr:30});
  K.lathe([[R,b0+.0075],[R,b1-.0045]],seg,teal,{cap:0,dome:0});
  K.lathe([[R+.0004,b1-.0050],[R+.0022,b1-.0028],[R+.0018,b1+.0006],[R-.0022,b1+.0018],[.0300,b1+.0085],[.0215,b1+.0165],[.0205,b1+.0185]],seg,me,{cap:0,dome:0,cr:26});
  K.lathe([[.0200,b1+.0170],[.0222,b1+.0185],[.0222,b1+.0225],[.0196,b1+.0245],[.0120,b1+.0245],[.0085,b1+.0225]],n?26:8,me,{cap:0,dome:0,cr:30});
  if(n){/* two bands round it, and the label: a burst with the shark in a crossed ring */for(const[y,h,m]of[[b0+.0115,.0050,ye],[b1-.0125,.0050,ye],[b0+.0185,.0016,dk],[b1-.0160,.0016,dk]])K.lathe([[R+.0005,y],[R+.0005,y+h]],seg,m,{cap:0,dome:0,ink:0});
   for(const a0 of[196,16]){const y=-.0215,z=1.02;const S=(p,k)=>p.map(q=>[q[0]*k*z,q[1]*k*z]);
    wrap(K,poly(32,(a,i)=>{const r=(i%2?.0365:.0425)*1.03;return[Math.cos(a)*r,Math.sin(a)*r*.98];}),a0,y,.0006,dk);wrap(K,poly(32,(a,i)=>{const r=(i%2?.0340:.0398)*1.0;return[Math.cos(a)*r,Math.sin(a)*r*.98];}),a0,y,.0010,ye);
    wrap(K,circ(.0312),a0,y,.0013,P('paint','#fff6dd'));
    wrap(K,S(SHK,.92).map(p=>[p[0]*1.07,p[1]*1.10]),a0,y,.0016,dk);wrap(K,S(SHK,.86),a0,y,.0020,P('paint','#4f7fae'));wrap(K,S(BEL,.86),a0,y,.0023,P('paint','#dfeaf2'));wrap(K,S(MOU,.86),a0,y,.0026,dk);
    /* eye: white, a small worried pupil, a brow */const ex=-.0150,ey=.0036;wrap(K,circ(.0036,14).map(p=>[p[0]+ex,p[1]+ey]),a0,y,.0026,dk);wrap(K,circ(.0029,14).map(p=>[p[0]+ex,p[1]+ey]),a0,y,.0029,P('paint','#ffffff'));wrap(K,circ(.0012,8).map(p=>[p[0]+ex-.0008,p[1]+ey-.0006]),a0,y,.0032,dk);wrap(K,[[-.0195,.0078],[-.0120,.0108],[-.0116,.0098],[-.0190,.0066]],a0,y,.0029,dk);
    for(const gx of[-.0062,-.0040,-.0018])wrap(K,[[gx,.0030],[gx+.0008,.0030],[gx+.0002,-.0012],[gx-.0006,-.0012]],a0,y,.0026,dk);
    /* the ring and its bar over him, see-through nowhere: the bar runs behind his head */const c=Math.SQRT1_2,w=.0030,L=.0290,bar=(w,L)=>[[-L*c-w*c,L*c-w*c],[-L*c+w*c,L*c+w*c],[L*c+w*c,-L*c+w*c],[L*c-w*c,-L*c-w*c]];
    wrap(K,circ(.0332),a0,y,.0034,dk,[circ(.0258)]);wrap(K,bar(w+.0008,L),a0,y,.0034,dk);wrap(K,circ(.0324),a0,y,.0038,red,[circ(.0266)]);wrap(K,bar(w,L-.0010),a0,y,.0038,red);}
   /* the window: how much is in it */{const y=-.0215,a0=128,bx=(w,h,r=.0030)=>{const P=[];for(const[sx,sy,q]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<4;i++){const a=(q+i/3)*PI/2;P.push([sx*(w-r)+Math.cos(a)*r,sy*(h-r)+Math.sin(a)*r]);}return P;};
    wrap(K,bx(.0062,.0325),a0,y,.0008,me);wrap(K,bx(.0042,.0302),a0,y,.0012,P('paint','#1a2a36'));K.part('fill',{at:[0,y-.0290,0]},()=>wrap(K,bx(.0032,.0290,.0015),a0,y,.0016,P('paint','#ff8a1f')));for(let i=1;i<4;i++)wrap(K,[[-.0042,-.0004],[-.0012,-.0004],[-.0012,.0004],[-.0042,.0004]],a0,y-.0290+.0145*i,.0021,P('paint','#ffffff'));}
   for(let i=0;i<7;i++)wrap(K,[[-.0010-(i%3===0?.0006:0),-.0040],[.0010,-.0040],[.0010,.0040],[-.0010-(i%3===0?.0006:0),.0040]],262+i*3.6,b0+.0300,.0006,dk);}
  /* the nozzle: pressed down it sinks 4 mm */
  K.part('nozzle',{at:[0,b1+.024,0],mv:[0,-1,0]},()=>{const y=b1+.0215;K.lathe([[.0050,y-.004],[.0050,y+.004]],n?12:6,P('paint','#f4f1ea'),{cap:0,dome:0});
   K.lathe([[.0128,y+.0030],[.0140,y+.0045],[.0140,y+.0150],[.0128,y+.0180],[.0070,y+.0168],[.0001,y+.0158]],n?22:8,or,{cap:1,dome:0,cr:34});
   if(n){for(let i=0;i<12;i++){const a=i/12*2*PI;if(Math.cos(a)>.72)continue;K.at(Math.sin(a)*.0141,y+.0092,Math.cos(a)*.0141,()=>K.box(.0014,.0100,.0016,P('rubber','#d95f0e'),{ink:0}),0,a);}}
   /* its little snout */K.z(0,y+.0100,.0105,()=>K.lathe([[.0052,0],[.0052,.0062],[.0040,.0074],[.0020,.0074],[.0018,.0050],[.0001,.0050]],n?14:6,P('paint','#fff3dc'),{cap:0,dome:0,cr:30}));K.at('spray',0,y+.0100,.0190);});
  K.hand('grip',[0,.003,0],[0,1,0],[0,0,1],{r:R+.001});};
GK.extra.dvspray={make};}
/* the model for both views and the panel: one material, one ink shell */
function sprCan(near=true,ink=.0024){const g=gunModel('dvspray',near,true,ink);g.userData.k='dvspray';return g;}
{const c0=()=>{const m=sprCan(true,.0024),o=new THREE.Group(),g=new THREE.Group();g.add(m);o.add(g);gunPart(m,'fill',0);m.position.y=.010;g.scale.setScalar(3.6);g.rotation.set(.10,-2.45,0);return o;},l0=lhMake;lhMake=function(k){return k==='dvspray'?c0():l0(k);};
 const m0=ogHeldModel;ogHeldModel=function(k){if(k!=='dvspray')return m0(k);return sprCan(true,.0030);};
 const t0=ogToolTick;ogToolTick=function(g,k,dt,X,own){if(k==='dvspray'){sprParts(g,X&&X.prs||0,own?sprLeft():X&&X.left!=null?X.left:1);return;}return t0(g,k,dt,X,own);};
 const u0=ogUse;ogUse=function(k){return k==='dvspray'?fp?sprUse():null:u0(k);};}
/* what's in the open can, 0..1 */
function sprLeft(){const l=profile.sprLeft;return l==null?1:Math.max(0,Math.min(1,l/SPR.CAN));}
function sprParts(g,prs,left){gunPart(g,'nozzle',.0042*prs);const f=g.userData.P&&g.userData.P.fill;if(f){f.b.position.copy(f.rest);f.b.scale.set(1,Math.max(.001,left),1);}}
/* what his hand does. k: held out in front · shk: where the shake is, -1..1 · prs: his finger on the nozzle · kick: it trembles */
function sprUse(){const S=SPR.on,p=fp.pitch||0;return{k:SPR.k,shk:S&&S.shk||0,prs:S&&S.prs||0,kick:S&&S.go?.10+.10*Math.sin(S.T*47)+.06*Math.sin(S.T*71):0,pitch:p,left:sprLeft(),see:SPR.see||0,t:S?S.t:0};}

/* ================= the left button ================= */
{let b=false;addEventListener('pointerdown',e=>{if(e.button===0)b=true;},true);const up=()=>{b=false;};addEventListener('pointerup',e=>{if(e.button===0)up();},true);addEventListener('blur',up);document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)up();});SPR.down=()=>b;}
ogSpray=function(){if(SPR.on||!fp||!((profile.res.dvspray||0)>0))return;SPR.on={t:0,T:0,shk:0,prs:0,go:0,r:-1,land:!OG.un,quick:performance.now()-(SPR.last||-1e9)<7000&&OG.un};if(SPR.on.quick)SPR.on.t=SPR.SH;if(!OG.un)toast('Works under water');};
/* the hiss: one loop that comes and goes with his finger */
function sprHiss(on){const A=actx;let q=SPR.hs;if(!A)return;if(!on){if(q){SPR.hs=null;q.v.gain.setTargetAtTime(0,A.currentTime,.05);try{q.s.stop(A.currentTime+.4);}catch(e){}}return;}if(q||!SET.vol)return;const b=smpLoad('spr-hiss');if(!b)return;const s=A.createBufferSource(),v=A.createGain();s.buffer=b;s.loop=true;s.loopStart=.05;s.loopEnd=b.duration-.06;v.gain.value=0;v.gain.setTargetAtTime(.55,A.currentTime,.03);s.connect(v).connect(sfxGain);s.start(0,Math.random()*2);SPR.hs={s,v};}
const _spA=new THREE.Vector3(),_spB=new THREE.Vector3(),_spC=new THREE.Vector3(),_spN=new THREE.Vector3(),_spD=new THREE.Vector3(),_spP=new THREE.Vector3();
/* where the spray leaves the can (the world), and which way */
function sprNozzle(out,dir){camera.getWorldDirection(dir);if(fp.tp&&fp.front){const n=_spN.copy(fp.p).normalize();dir.copy(fp.f).addScaledVector(n,-fp.f.dot(n)).normalize().multiplyScalar(Math.cos(fp.pitch||0)).addScaledVector(n,Math.sin(fp.pitch||0));}
  if(!fp.tp&&SPV.on){gunPoint(SPV.m,'spray',out);out.multiplyScalar(SPV.root.scale.x).applyQuaternion(SPV.root.quaternion).add(SPV.root.position);const d=Math.max(.2,-out.z);out.applyMatrix4(vmCam.projectionMatrix);out.z=.5;out.unproject(camera).sub(camera.position).normalize().multiplyScalar(d*1.1).add(camera.position);return out;}
  const H=TOON.av&&TOON.av.ogT,o=H&&H.k==='dvspray'&&H.o;if(fp.tp&&o&&gunPoint(o,'spray',out)){o.updateWorldMatrix(true,false);return out.applyMatrix4(o.matrixWorld);}
  return out.copy(fp.p).multiplyScalar(R+fp.y+1.1).addScaledVector(dir,.5);}
function sprEnd(){sprHiss(false);if(SPR.on&&SPR.on.go)SPR.last=performance.now();SPR.on=null;}
function sprTick(dt){sprCloudTick(dt);sprBar(dt);const S=SPR.on;SPR.k+=((S&&!S.off?1:0)-SPR.k)*Math.min(1,dt*(S&&!S.off?13:7));if(!S)return;
  const ok=fp&&!fp.inRocket&&!flight&&!VIT.down&&!VIT.use&&!fp.sit&&!fp.dive&&!fp.hs&&!dlg&&heldItem()==='dvspray'&&(profile.res.dvspray||0)>0;if(!ok){sprEnd();SPR.on=null;return;}
  S.t+=dt;S.T+=dt;if(S.t<SPR.SH){/* three shakes, the ball knocking at each end */const u=S.t/SPR.SH,w=Math.sin(u*Math.PI*6)*Math.sin(Math.min(1,u*5)*1.5708)*Math.min(1,(1-u)*5);S.shk=w;const n=Math.floor(u*6+.5);if(n!==S.r&&n>0&&n<6){S.r=n;try{sample('spr-rattle',{g:.42,rate:(n&1?1.06:.94)*(.97+.06*Math.random())});}catch(e){}}return;}
  S.shk*=Math.exp(-dt*22);if(S.land||!OG.un&&!S.go){S.off=1;if(S.t>SPR.SH+.25){SPR.on=null;}return;}
  /* the can is empty: the next one */if(S.gasp){S.gasp+=dt;S.prs=S.gasp<.45?1:0;if(S.gasp>.7){SPR.on=null;if((profile.res.dvspray||0)>0&&SPR.down())ogSpray();}return;}
  const want=OG.un&&(SPR.down()||!S.go||S.go<.30);if(!want){S.prs+=(0-S.prs)*Math.min(1,dt*25);S.off=1;sprHiss(false);SPR.last=performance.now();S.end=(S.end||0)+dt;if(SPR.down()&&OG.un&&S.end>.05){S.off=0;S.end=0;S.go=0;return;}if(S.end>.5)SPR.on=null;return;}
  if(!S.go){try{sample('spr-psst',{g:.5,rate:.97+.06*Math.random()});}catch(e){}S.em=0;S.sm=0;}S.go+=dt;S.prs+=(1-S.prs)*Math.min(1,dt*30);sprHiss(true);sprNozzle(_spA,_spB);/* it goes where the crosshair points, 4 m off */if(!fp.front)_spB.multiplyScalar(4.2+(fp.tp?camera.position.distanceTo(_spA):0)).add(camera.position).sub(_spA).normalize();
  /* ink and bubbles */S.em+=dt*(fp.tp?25:18);while(S.em>1){S.em--;sprPuff(_spA,_spB);}if((S.bb=(S.bb||0)-dt)<0){S.bb=.035;_spC.copy(_spB).multiplyScalar(4.6);oxBub(_spD.copy(_spA).addScaledVector(_spB,.10+.35*Math.random()),{n:3,sp:.09,s:.030,j:1.6,up:.5,v:_spC});}
  /* what the sharks smell: samples that fly along with it */if((S.sm-=dt)<0){S.sm=.09;SPRC.s.push({p:_spA.clone(),v:_spB.clone().multiplyScalar(7),t:0});if(SPRC.s.length>90)SPRC.s.shift();if((S.fs=(S.fs||0)+1)%4===1)fshScare(_spD.copy(_spA).addScaledVector(_spB,2.6),4.2,1);}
  sprReach(_spA,_spB);
  {const T=buffTimed();if(!(T.repel>0)){buffAdd('repel',SPR.BUF);}else T.repel=Math.max(T.repel,Math.min(SPR.MAX,T.repel+dt*SPR.BUF));}
  if(!CREATIVE){profile.sprLeft=(profile.sprLeft==null?SPR.CAN:profile.sprLeft)-dt;if(profile.sprLeft<=0){profile.sprLeft=null;profile.res.dvspray=Math.max(0,(profile.res.dvspray||0)-1);S.gasp=.001;sprHiss(false);try{sample('spr-gasp',{g:.6});}catch(e){}SPR.last=-1e9;saveProfile();hotSig='';renderHot();if(!(profile.res.dvspray>0)){sprEnd();}}else if((S.sv=(S.sv||0)+dt)>2){S.sv=0;saveProfile();}}}
/* the bar in its slot */
function sprBar(dt){if((SPR.bt=(SPR.bt||0)-dt)>0)return;SPR.bt=.12;const l=sprLeft();if(SPR.bl===l&&!SPR.br)return;SPR.bl=l;SPR.br=0;const w=Math.round(l*100)+'%';for(const e of document.querySelectorAll('#hotbar .sprB>i'))if(e.style.width!==w)e.style.width=w;}
{const h0=renderHot;renderHot=function(){h0();for(const el of $('hotbar').children){const on=profile.hot[+el.dataset.i]==='dvspray';let b=el.querySelector('.sprB');if(on&&!b){b=document.createElement('u');b.className='sprB';b.innerHTML='<i></i>';el.appendChild(b);SPR.br=1;}else if(!on&&b)b.remove();}};}

/* ================= the cloud ================= puffs of ink: a few balls each, light on top, one draw for all and one for their outlines */
var SPRC={m:null,N:112,i:0,p:[],s:[]};
function sprCloudMake(){const B=new THREE.IcosahedronGeometry(1,2),q=[[0,0,0,1],[.70,-.16,.14,.64],[-.62,-.06,-.24,.72],[.06,.46,.52,.62]],P=[],I=[],C=[],A=B.attributes.position;for(const b of q)for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),l=y>.45?1.12:y>-.25?1:.80;P.push((b[0]+x*b[3])*.76,(b[1]+y*b[3])*.76,(b[2]+z*b[3])*.76);I.push((b[0]+x*(b[3]+.085))*.76,(b[1]+y*(b[3]+.085))*.76,(b[2]+z*(b[3]+.085))*.76);C.push(l,l*(y<-.25?.90:1),l*(y<-.25?.82:1));}
  const g=new THREE.BufferGeometry(),k=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));k.setAttribute('position',new THREE.Float32BufferAttribute(I,3));B.dispose();
  const m=SPRC.m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({vertexColors:true}),SPRC.N),o=SPRC.k=new THREE.InstancedMesh(k,new THREE.MeshBasicMaterial({color:0x4a2208,side:THREE.BackSide}),SPRC.N);m.setColorAt(0,new THREE.Color(1,1,1));o.instanceMatrix=m.instanceMatrix;o.userData.ink=1;for(const x of[m,o]){x.frustumCulled=false;x.raycast=()=>{};x.userData.noShadow=1;x.count=0;x.visible=false;scene.add(x);}for(let i=0;i<SPRC.N;i++)SPRC.p.push({a:1,p:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion(),s:0,w:1});}
const SPR_COL=[0xff8a24,0xff7a18,0xffa23c,0xff9430,0xffb95a].map(c=>new THREE.Color(c));
function sprPuff(p,d,sz=1,slow=0){if(!SPRC.m)sprCloudMake();const i=SPRC.i=(SPRC.i+1)%SPRC.N,o=SPRC.p[i];o.a=0;o.w=slow?1.5+Math.random():3.2+2.2*Math.random();o.s=(.105+.135*Math.random())*sz;o.p.copy(p);o.v.copy(d).multiplyScalar(slow?1.5+1.4*Math.random():5.2+4*Math.random());_spD.set(Math.random()-.5,Math.random()-.5,Math.random()-.5);if(slow)o.v.addScaledVector(_spD,1.4);else{/* a cone that's hollow in the middle: you see through it what's coming */_spD.addScaledVector(d,-_spD.dot(d)).normalize();o.v.addScaledVector(_spD,1.5+2.4*Math.random());}o.q.setFromUnitVectors(LA.Y,_spD.copy(p).normalize()).multiply(_spQ.setFromAxisAngle(LA.Y,Math.random()*6.28));SPRC.m.setColorAt(i,SPR_COL[Math.floor(Math.random()*SPR_COL.length)]);SPRC.m.instanceColor.needsUpdate=true;SPRC.live=1;}
const _spQ=new THREE.Quaternion(),_spM=new THREE.Matrix4(),_spS=new THREE.Vector3();
function sprCloudTick(dt){for(let i=SPRC.s.length-1;i>=0;i--){const q=SPRC.s[i];q.t+=dt;if(q.t>3.6){SPRC.s.splice(i,1);continue;}q.p.addScaledVector(q.v,dt);q.v.multiplyScalar(Math.exp(-2.1*dt));}
  if(SPRC.s.length&&GNT.ready&&ATL.on)sprSmell();const m=SPRC.m;if(!m||!SPRC.live)return;let n=0;for(let i=0;i<SPRC.N;i++){const o=SPRC.p[i];let s=0;if(o.a<1){o.a+=dt/o.w;if(o.a<1){n++;o.p.addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-2.1*dt));o.v.addScaledVector(_spD.copy(o.p).normalize(),.05*dt);const t=o.a*o.w,k=1-Math.exp(-t*2.4);s=o.s*(.16+.95*k)*(1+.05*Math.sin(t*2.3+i))*(o.a<.72?1:Math.sqrt(Math.max(0,1-(o.a-.72)/.28)));}}_spM.compose(o.p,o.q,_spS.setScalar(Math.max(1e-5,s)));m.setMatrixAt(i,_spM);}
  m.instanceMatrix.needsUpdate=true;m.count=SPRC.k.count=n?SPRC.N:0;m.visible=SPRC.k.visible=n>0;if(!n)SPRC.live=0;}

/* ================= what the sharks think of it ================= the first whiff: it stops dead, jaws shut; shakes its head; breathes in, sneezes ink and bubbles; and is off, away from you */
const sprIs=G=>G.kind==='croc'||G.kind==='mega';
function sprWhiff(G){if(G.mode==='dead'||G.mode==='gone'||G.whf>GNT.t)return;const t=GNT.t;if(GNT.held===G)gntLetGo(G);else if(G.hold)G.hold=0;if(GNT.turn===G)GNT.turnT=0;
  if(!sprIs(G)){/* squid and swordfish only turn away from it */G.whf=t+7;gntMode(G,G.kind==='sword'?'flee':'away',6);G.calm=Math.max(G.calm||0,t+9);return;}
  G.whf=t+26;G.rt=0;G.low=0;G.runs=0;G.angry=0;gntMode(G,'whiff');G.wq=0;G.wt=0;G.wk=.78+.4*(G.kind==='mega'?1:0);gntSay(G,'hurt');}
function sprSmell(){for(const G of GNT.list){if(G.kind==='whale'||G.kind==='squid'||G.off||G.mode==='dead'||G.mode==='gone'||G.whf>GNT.t)continue;gntMouth(G,_spP);const r=.9+G.L*.10;for(const q of SPRC.s){const l=r+q.t*.55;if(q.p.distanceToSquared(_spP)<l*l||q.p.distanceToSquared(G.p)<l*l){sprWhiff(G);break;}}}}
/* straight into its face, before the cloud has got there */
function sprReach(p,d){if(!GNT.ready||!ATL.on)return;if(GNT.held)sprWhiff(GNT.held);for(const G of GNT.list){if(!sprIs(G)||G.off||G.mode==='dead'||G.whf>GNT.t)continue;gntMouth(G,_spP).sub(p);const l=_spP.length();if(l<4.2+G.L*.18&&_spP.dot(d)/Math.max(.01,l)>.80)sprWhiff(G);}}
function sprShark(G,dt,t,me,f0){if(G.mode!=='whiff'){if(G.whf>t&&G.mode==='flee'&&fp)me=_spC.copy(fp.p).multiplyScalar(R+(fp.y||0)+.9);else if(buffOn('repel')){/* one that's already coming gets its first whiff just before it reaches you; the others don't care for you */if(G.mode==='charge'&&me){if(gntMouth(G,_spP).distanceTo(me)<4.6+G.L*.12){sprWhiff(G);return;}}else me=null;}f0(G,dt,t,me);/* round on the spot first, or it would come past you */if(G.whf>t&&G.mode==='flee'&&me){_spD.copy(G.p).sub(me).normalize();const c=G.f.dot(_spD);G.w.normalize().multiplyScalar(.35).addScaledVector(_spD,1.4);G.trk=c<.4?4.2:1.4;G.vt=c<.1?1.2:G.I.vx*.9;G.acc=c<.4?5:3;}else if(G.trk>2)G.trk=1;if(G.whf>t&&G.mode==='flee'&&(G.wb=(G.wb||0)-dt)<0){G.wb=.10;gntMouth(G,_spP);oxBub(_spP,{n:3,sp:.2+.02*G.L,s:.05,j:.5});}return;}
  const u=(G.wt+=dt)/G.wk,big=G.kind==='mega'?1.6:1,n=_spN.copy(G.p).normalize();G.w.copy(G.f);G.gt=u<.9?.05:.5;G.acc=6;G.trk=1;
  if(u<.34){/* stops dead */G.vt=u<.12?-G.I.v*.8:0;G.jt=0;if(!G.wq){G.wq=1;G.v*=.22;}}
  else if(u<1.15){/* ugh: shakes its head, quicker and quicker */const s=Math.sin((u-.34)*(15+6*u));G.vt=-.4;G.jt=.10+.06*Math.sin(u*40);G.f.applyAxisAngle(G.u,s*dt*2.6/Math.sqrt(big)).normalize();G.rt=0;G.roll=.34*s;if((G.wb=(G.wb||0)-dt)<0){G.wb=.07;oxBub(gntMouth(G,_spP),{n:2,sp:.25*big,s:.045*big,j:.8});}}
  else if(u<1.70){/* ah... aah... */G.roll=0;G.vt=-.2;G.jt=.25+.55*Math.min(1,(u-1.15)/.45)+.10*Math.sin(u*22);G.f.addScaledVector(n,dt*.55).normalize();if(G.wq<2){G.wq=2;const k=hearK(G.p,26);if(k>.02)busIn('foe',()=>{try{sample('drg-snore-in',{g:.5*k,rate:1.5/Math.sqrt(big),dur:.6*G.wk*1.4});}catch(e){}});}}
  else if(u<2.15){/* ...choo */if(G.wq<3){G.wq=3;G.jt=0;G.jaw=.9;G.v=-G.I.vx*.75;gntMouth(G,_spP);const k=hearK(G.p,34);if(k>.02)busIn('foe',()=>{try{sample('drg-sneeze',{g:.95*k,rate:(G.kind==='mega'?.62:.86)*(.96+.08*Math.random())});sample('pop-large-bubble',{at:.05,g:.4*k,rate:.7});}catch(e){}});atlBubble(_spP,22,.8*big);oxBub(_spP,{n:22,sp:.35*big,s:.07*big,j:2.4,v:_spC.copy(G.f).multiplyScalar(4)});for(let i=0;i<7;i++)sprPuff(_spP,G.f,1.1*big,1);/* and blows the cloud apart */for(const o of SPRC.p)if(o.a<1){_spD.copy(o.p).sub(_spP);const l=_spD.length();if(l<3.4*big)o.v.addScaledVector(_spD.divideScalar(Math.max(.2,l)),6.5*(1-l/(3.4*big)));}}G.vt=-1;G.jt=.12;}
  else{G.roll=0;const s=buffTimed().repel||10;gntMode(G,'flee',9+Math.random()*4);G.v=Math.max(G.v,1);G.whf=t+Math.max(14,s);G.calm=t+Math.max(24,s);gntSay(G,'growl');}}
for(const k of['croc','mega']){const f0=GNT_DO[k];GNT_DO[k]=function(G,dt,t,me){return sprShark(G,dt,t,me,f0);};}

/* ================= first person ================= the can in his fist, his finger on the nozzle */
var SPV={g:null,on:0,e:0};
/* thumb across the back, two fingers round it, the first one over the top */
function sprHand(prs,h=SPV.hv||(SPV.hv=new Float32Array(HN.length))){h.set(handGrip(.037));const I=SPR.ix||SPR_IX;h[0]=I[0]+I[4]*prs;h[1]=I[1]+I[5]*prs;h[2]=I[2];h[3]=I[3];return h;}
const SPR_IX=[25,57,33,66,5,8],SPR_HF=[.75,.36,.55];
function sprVMTick(dt,held){const V=SPV,want=held==='dvspray'&&!!fp&&!fp.tp&&!fp.inRocket&&!flight&&!scope&&!fp.dive&&!fp.hs&&!VIT.down&&!VIT.use&&!fp.sit&&!ATL.ride&&!(typeof invaOwnK==='function'&&invaOwnK()>0);if(!V.g&&!want)return;
  if(!V.g){if(typeof ARM_M==='undefined'||!handWarm(4)||!gunGeoSlice('dvspray',true,4))return;const g=V.g=new THREE.Group();V.root=new THREE.Group();g.add(V.root);V.m=gunModel('dvspray',true,true,.0021);V.root.add(V.m);V.H=gunHand(false,true);V.root.add(V.H.g);V.arm=new THREE.Mesh(invhHose(),ARM_M);const k=new THREE.Mesh(V.arm.geometry,INK_ARM);V.arm.add(k);V.arm.frustumCulled=k.frustumCulled=false;g.add(V.arm);vmCam.add(g);V.T=0;V.sx=V.sy=0;}
  const was=V.e;V.e+=((want?1:0)-V.e)*Math.min(1,dt*(want?9:13));if(want&&was<.02){V.d=0;V.idle=6;}V.g.visible=V.e>.015;V.on=V.g.visible&&want;if(!V.g.visible)return;V.T+=dt;V.d=(V.d||0)+dt;const X=fp?sprUse():{k:0,shk:0,prs:0,kick:0},t=V.T,kx=Math.min(1,vmCam.aspect/1.5),swim=fp&&fp.swim;
  /* now and then he looks at the label */if(X.k>.05||!want)V.idle=Math.max(V.idle||0,5);else if((V.idle-=dt)<-1.9)V.idle=9+Math.random()*9;const lk=V.d<1.15?ogSm(.12,.35,V.d)*(1-ogSm(.80,1.15,V.d)):V.idle<0?ogSm(0,.35,-V.idle)*(1-ogSm(1.5,1.9,-V.idle)):0;
  /* it comes a little after the view */if(fp){const F=V.f||(V.f=fp.f.clone()),up=_spN.copy(fp.p).normalize(),ya=Math.atan2(_spA.crossVectors(F,fp.f).dot(up),F.dot(fp.f)),pi=(fp.pitch||0)-(V.pp??fp.pitch??0);V.f.copy(fp.f);V.pp=fp.pitch;const e=Math.min(1,dt*9);V.sx+=(Math.max(-.12,Math.min(.12,ya/Math.max(dt,.004)*.045))-V.sx)*e;V.sy+=(Math.max(-.1,Math.min(.1,pi/Math.max(dt,.004)*.04))-V.sy)*e;}
  const mv=fp&&(OG.fw||0)!==0?1:0,wk=.008*mv*Math.sin(t*(swim?3.2:9)),bob=.005*Math.sin(t*2.0),k=X.k,L=(a,b,c)=>a+(b-a)*k+(c)*lk,R0=V.root;
  R0.position.set(L(.175,.100,-.075)*kx+.5*wk-V.sx*.10,L(-.150,-.115,.045)+bob+wk-.42*(1-V.e)*(1-V.e*.5)+.050*X.shk+V.sy*.06,-L(.45,.50,-.06)+.035*X.kick);
  const E=_spE.set(L(.06,-.02,.10)+V.sy*.5-.42*X.shk+.05*X.kick,Math.PI+L(-.50,-.06,-.42)+V.sx*.7,L(.10,.03,-.10)-.05*X.shk+.02*Math.sin(t*61)*(X.prs>.5?1:0),'YXZ');R0.quaternion.setFromEuler(E);
  const s=.92;R0.scale.setScalar(s);/* tin, but a cartoon's: long and thin on the way up, short and fat on the way down */const st=1+.10*(X.shk||0)*Math.sign(Math.cos((X.t||0)/SPR.SH*Math.PI*6))-.03*X.prs;V.m.scale.set(1/Math.sqrt(st),st,1/Math.sqrt(st));R0.updateMatrix();
  sprParts(V.m,X.prs,sprLeft());V.H.set(sprHand(X.prs));handAt(V.H,_spA.set(0,SPR.hy??.029,0),_spB.set(0,1,0),_spC.set(...(SPR.hf||SPR_HF)),V.H.v);V.H.g.updateMatrix();ARM_M.uniforms.uCol.value.copy(fpArmRgb());
  const w=_spA.set(0,HAND_CUFF+.004,-.002).applyMatrix4(V.H.g.matrix).applyMatrix4(R0.matrix),dn=_spB.set(0,-1,0).applyQuaternion(V.H.g.quaternion).applyQuaternion(R0.quaternion),sh=_spC.set(.32,-.52,.02),l=Math.max(.05,w.distanceTo(sh)*.42);invhHoseSet(V.arm.geometry,w,_spP.copy(w).addScaledVector(dn,l),_spD.copy(sh).setY(sh.y+l*.45),sh,.0265,.036);}
const _spE=new THREE.Euler(),ogSm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
delete OG_FP.dvspray;
{const u0=useVMTick;useVMTick=function(dt,held){u0(dt,held);sprVMTick(dt,held);};const h0=hpTick;hpTick=function(dt){h0(dt);if(profile&&state)sprTick(dt);};}
/* third person: the new can is smaller than the old one, and his fist goes round its middle */
Object.assign(OG_TP.dvspray,{s:1.22,flat:[-.25,.70,.20,-1.3,0,0],use:[-.165,.560,.260,0,0,0],useF:[-.27,.87,.20,-1.5708,0,0],g:[[0,.004,0]],pole:[.9,-.6,-.35]});
const _spW=new THREE.Vector3(),_spF=new THREE.Vector3(),_spL=new THREE.Vector3(),_spX=new THREE.Vector3(),_spY=new THREE.Vector3(),_spZ=new THREE.Vector3(),_sq1=new THREE.Quaternion(),_sq2=new THREE.Quaternion();
/* the glove whose fingers bend, in place of his own right one (uGun 1), and his arm to its wrist */
{const h0=ogHold;ogHold=function(T,dt,st,k,own){h0(T,dt,st,k,own);const H=T.ogT,o=H&&H.k==='dvspray'&&H.o,S=LITTLE.S;if(!o||!o.visible||H.e<.35){if(T.spH&&T.spH.on){T.spH.on=0;T.spH.g.visible=false;if(T.U.uGun.value===1&&!(T.gun&&T.gun.visible))T.U.uGun.value=0;}return;}
  let h=T.spH;if(!h){h=T.spH=gunHand(false);h.v2=new Float32Array(HN.length);o.add(h.g);const b=o.children[0]&&o.children[0].children[0]||o;h.g.traverse(m=>{m.layers.mask=b.layers.mask;});}h.on=1;h.g.visible=true;T.U.uGun.value=1;const X=st.tool!==undefined?st.tool:own?ogUse('dvspray'):null,z=1.62/(OG_TP.dvspray.s*S);h.set(sprHand(X&&X.prs||0,h.v2));handAt(h,_spA.set(0,SPR.hy??.029,0),_spB.set(0,1,0),_spC.set(...(SPR.hf||SPR_HF)),h.v);/* it's a little bigger than in the first person: about the same point */h.g.position.sub(_spA.set(0,SPR.hy??.029,0)).multiplyScalar(z).add(_spA);h.g.scale.setScalar(z);h.g.updateMatrix();
  const sc=_spX.setFromMatrixScale(o.matrix).x;_sq1.setFromRotationMatrix(_spM.extractRotation(o.matrix));const W=_spW.set(0,HAND_CUFF+.004,-.002).applyMatrix4(h.g.matrix).applyMatrix4(o.matrix).multiplyScalar(1/S);W.y+=.5;const f=_spF.set(0,1,0).applyQuaternion(h.g.quaternion).applyQuaternion(_sq1),pl=_spL.set(0,0,1).applyQuaternion(h.g.quaternion).applyQuaternion(_sq1);
  const q=new THREE.Quaternion().setFromRotationMatrix(_spM.makeBasis(pl,f,_spX.crossVectors(pl,f)));q.multiply(_sq2.setFromRotationMatrix(_spM.makeBasis(_spX.set(1,0,0),_spY.set(0,-1,0),_spZ.crossVectors(_spX,_spY))).invert());ogHand(T,0,Math.min(1,H.e*1.4),W,_spY.set(...OG_TP.dvspray.pole),null,q);};}
