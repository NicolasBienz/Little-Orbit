/* ---------- a caught fish: a thing of its own, in his bag and in his hands (the user's wish of 26 Dec) ----------
   Each one is a bag item of its own, profile.res['wf_<kind>_<grams>_<when>'] = 1: kind = the first letter of WFSH_K's id (red, green, blue, purple; 13zx-fish), when = Date.now() in base 36 at the catch.
   So nothing stacks, and its name, weight, picture, price and age all come out of the key: every storage that keeps keys and counts (bag, hotbar, rocket storage, fridge, crate, boot) keeps it whole.
   fishRegAll makes the keys known (INV, ICON, ITEM_WORTH), called by seedRegAll (12v3). Old saves keep their stack of 'ffish' ("Fish"): it stays as it was and is used up first.
   Whoever asks for 'ffish' (dishes, the diner, Pip, the shops) goes through these: bagN(k) how many there are, caught ones counted · fishPay(n) takes n: the old stack, then the smallest · fishAs(k) 'ffish' for a caught one, else k ·
   fishSmall(slots) a storage's slots, the smallest fish first. All of them are plain functions: files before this one use them while the page loads.
   Catching: spearFish (08) → fishCatch(F): the key, or null when there's no slot free (the fish stays in the water).
   In his hands: FHD.step(H,dt) plays one fish (H: how lively it is, what it's up to: thrash, slip out and be caught again, flap; calmer with every second he holds it, still after 6 hours) and says where it is and where the hands go; tpHold (third person, any avatar whose st.held is such a key)
   and fpHold (first person) put it there. Right click: into the water, into the fridge or crate he looks at, else he lifts it up (FHD.show). */
function isFish(k){return typeof k==='string'&&k.startsWith('wf_');}
function fishAs(k){return isFish(k)?'ffish':k;}
function fishOf(k){const m=/^wf_([rgbp])_(\d+)_([0-9a-z]+)(_d)?$/.exec(k||'');return m?{k,i:'rgbp'.indexOf(m[1]),g:+m[2],at:parseInt(m[3],36)||0,d:!!m[4]}:null;}
function fishMine(){return Object.keys(profile.res).filter(k=>isFish(k)&&profile.res[k]>0).sort((a,b)=>fishOf(a).g-fishOf(b).g);}
function bagN(k){return(profile.res[k]||0)+(k==='ffish'?fishMine().length:0);}
function fishSmall(s){return s.slice().sort((a,b)=>(a&&isFish(a.k)?fishOf(a.k).g:0)-(b&&isFish(b.k)?fishOf(b.k).g:0));}
function fishPay(n){const r=profile.res,a=Math.min(n,r.ffish||0),L=fishMine().slice(0,n-a);r.ffish=(r.ffish||0)-a;for(const k of L)r[k]=0;if(L.length)toast('Used: '+(L.length>2?`${nameOf(L[0])} and ${L.length-1} more fish`:L.map(nameOf).join(', ')),true);}
function fishReg(k){const S=fishReg.s||(fishReg.s=new Set());if(S.has(k))return;const f=fishOf(k);if(!f)return;S.add(k);const id=['red','green','blue','purple'][f.i],n=id[0].toUpperCase()+id.slice(1)+' fish · '+(f.g/1000).toFixed(1)+' kg';
  INV.push([k,n]);RESN[k]=n.toLowerCase();ITEM_WORTH[k]=Math.round(6+f.g/400);ICON[k]=`<img class="icf" src="${ASSET.uri('ic_wf_'+id)}" alt="" draggable="false">`;}
function fishRegAll(){for(const I of[profile.res,profile.rinv])if(I)for(const k in I)if(isFish(k)){if(!(I[k]>0)&&I===profile.res)delete I[k];else fishReg(k);}for(const id in profile.fridges||{})for(const q of profile.fridges[id].s||[])if(q&&isFish(q.k))fishReg(q.k);}
/* a slot for one more: the bag, else the hotbar */
function fishRoom(){bagSync();return profile.bag.includes(null)||profile.hot.includes(null);}
function fishCatch(F,dead){if(!fishRoom()){toast('Your bag is full · the fish stays in the water');return null;}
  /* the bigger it looks the heavier; a rare one is much heavier */const i=F.m.userData.fk||0,q=Math.max(0,Math.min(1,(F.m.scale.x-.92)/.28)),g=F.g||Math.round([1100,1500,900,1300][i]*(.4+.8*q+1.5*Math.pow(Math.random(),5))/10)*10;
  let t=Date.now(),k;do k=`wf_${'rgbp'[i]}_${g}_${(t++).toString(36)}${dead?'_d':''}`;while(profile.res[k]);fishReg(k);profile.res[k]=1;const j=profile.bag.indexOf(null);if(j>=0)profile.bag[j]=k;else profile.hot[profile.hot.indexOf(null)]=k;return k;}
/* food like any other: it goes off, and the fridge and the crate take it */
{const f0=foodIs;foodIs=k=>isFish(k)||f0(k);const c0=FR_BOX.fcrate.ok;FR_BOX.fcrate.ok=k=>isFish(k)||c0(k);fishRegAll();
 const full=()=>{toast('Your bag is full');};
 const g0=frGo;frGo=function(side,i,k,one,to){if(side==='F'){const F=frOf(FR.fid),q=F&&F.s[i];if(q&&isFish(q.k)&&!fishRoom())return full();}return g0(side,i,k,one,to);};
 const s0=stClick;stClick=function(w,k,right){if(held&&isFish(held.k)&&held.src==='S'&&w==='B'&&!fishRoom())return full();return s0(w,k,right);};
 /* its weight in the corner of the slot */
 const kg=(el,k)=>{if(isFish(k)&&!el.querySelector('.fhW'))el.insertAdjacentHTML('beforeend',`<b class="fhW">${(fishOf(k).g/1000).toFixed(1)} kg</b>`);};
 const b0=renderBag;renderBag=function(){b0();const V=bagView();for(const el of $('invBag').querySelectorAll('.bs'))kg(el,V[+el.dataset.i]);};
 const h0=renderHot;renderHot=function(){h0();for(const el of $('hotbar').children)kg(el,profile.hot[+el.dataset.i]);};
 /* the thing itself (on a fridge's shelf, in a picture): wings shut, lying still */
 const l0=lhMake;lhMake=function(k){const f=fishOf(k);if(!f)return l0(k);if(!WFSH.k[f.i]){fishJob();return null;}const g=fishShow(f.i);g.userData.pose({ph:.6,amp:.02,fold:1,turn:.12,look:[0,0],bl:0});const G=new THREE.Group();G.add(g);G.scale.setScalar(.5*FHD.size(f.g));return G;};}
var FHD={size:g=>Math.max(.74,Math.min(1.42,Math.cbrt(g/1200)))};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t;
const snd=(n,o)=>{try{sample(n,o);}catch(e){}},wet=(g=.4,r=1)=>{/* wet on a glove */snd('impact-light-soft',{g:g*.9,rate:1.55*r});snd('gd-water',{g:g*.35,rate:1.7*r,dur:.16});snd('props-drip',{g:g*.3,rate:1.3*r,at:.13});};
/* ================= what it does =================
   H {k,f,t seconds held, ph, ev {k,t,T,s}, nx till the next}; H.o the result, lengths in the fish's own (it is about .7 long): x along it (head +), y up, z towards him; roll, pitch, yaw; h = the two hands' own moves from their place under it [tail, belly]; p the pose of 13zx-fish; e how lively */
const EV={thrash:1.05,slip:1.5,flap:1.35,slap:.6},SHOW=2.1,THR=.34;
FHD.life=f=>{const h=(Date.now()-f.at)/36e5;return h<0?1:1-ss(.15,6,h);};
FHD.make=k=>({k,f:fishOf(k),t:0,ph:rnd(0,6),nx:rnd(.5,1),ev:null,show:0,lk:[0,0],lt:0,A:{},o:{x:0,y:0,z:0,roll:0,pitch:0,yaw:0,h:[V(),V()],p:{},e:1}});
FHD.step=(H,dt,own)=>{const o=H.o,life=FHD.life(H.f),h=o.h;H.t+=dt;let e=life*(.16+.84*Math.exp(-H.t/24)),sh=0;
 if(H.show>0){H.show=Math.max(0,H.show-dt);const u=SHOW-H.show;sh=ss(0,.34,u)*(1-ss(SHOW-.42,SHOW,u));if(H.ev)H.ev=null;H.nx=Math.max(H.nx,.8);}
 if(!H.ev&&!H.show&&e>.05&&(H.nx-=dt)<0){const q=Math.random(),k=H.t<2.5?'thrash':q<.34*(.4+e)?'slip':q<.62?'thrash':q<.80?'flap':'slap';H.ev={k,t:0,T:EV[k]*(1+.25*(1-e)),s:Math.random()<.5?-1:1,d:{}};H.nx=mix(8.5,1.5,Math.sqrt(e))*rnd(.7,1.35);}
 o.e=e;o.sh=sh;o.x=o.y=o.z=0;o.roll=.07*e*Math.sin(H.t*3.1);o.pitch=.05*e*Math.sin(H.t*2.3+1);o.yaw=.06*e*Math.sin(H.t*2.7);h[0].set(0,0,0);h[1].set(0,0,0);
 let sp=1.6+9*e,amp=life<.02?0:.008+.045*e*(.65+.35*Math.sin(H.t*1.9)),tn=(.10+.22*e)*Math.sin(H.t*(.8+1.7*e)),fold=1-.10*e*(.5+.5*Math.sin(H.t*4.3)),flap=0,flop=.12*(1-e),bl=0,sq=1;
 const E=H.ev;if(E){E.t+=dt;const u=E.t/E.T,once=(n,at,f)=>{if(u>=at&&!E.d[n]){E.d[n]=1;if(own)f();}};if(u>=1)H.ev=null;else{const env=Math.sin(PI*Math.min(1,u*1.02)),k=.55+.45*e;
  if(E.k==='thrash'){/* its whole body from side to side; the hands are dragged along */const a=Math.sin(u*PI*7)*env*k;tn+=1.15*a*E.s;amp+=.05*env*k;sp+=16*env;o.yaw+=.20*a*E.s;o.roll+=.28*Math.sin(u*PI*7+.9)*env*k;o.y+=.022*Math.abs(a);h[0].set(.02*a,.03*Math.abs(a),.05*a*E.s);h[1].set(-.01*a,.02*Math.abs(a),-.035*a*E.s);fold-=.35*env*k;flap=.35*Math.sin(u*40)*env;once('a',.20,()=>wet(.34*k,.95));once('b',.48,()=>wet(.26*k,1.12));}
  else if(E.k==='slap'){/* one swipe of the tail */const w=ss(.05,.40,u)*(1-ss(.40,.52,u)),s=ss(.40,.52,u)*(1-ss(.60,1,u));tn+=E.s*(-1.2*w+1.35*s);o.yaw+=E.s*(.10*w-.16*s);h[0].set(0,-.03*s,.07*s*E.s);o.y+=.012*s;once('a',.47,()=>wet(.42*k,1.05));}
  else if(E.k==='flap'){/* the wings open and pull him up a little */const o1=ss(0,.18,u)*(1-ss(.78,1,u));fold=1-.86*o1*k;flap=.75*Math.sin(E.t*27)*o1;o.y+=(.085*o1+.012*Math.sin(E.t*27+PI))*k;o.pitch+=.24*o1*k;tn*=1-.6*o1;h[0].y=h[1].y=.0;for(let i=0;i<4;i++)once('f'+i,.12+.17*i,()=>snd('foley-fabric-slide',{g:.20*k,rate:1.9+.1*(i%2),dur:.14}));}
  else if(E.k==='slip'){/* squeezed out like soap, up, once round, and caught again after a grab too early */const w=ss(0,.15,u)*(1-ss(.15,.2,u)),q=cl((u-.17)/.50),air=q>0&&q<1?1:0,up=4*q*(1-q),c=u>.67?u-.67:0,b=c>0?Math.exp(-c*11)*Math.sin(c*32):0;
   sq=1-.13*w;o.y+=-.03*w+.40*up*k-.10*b;o.x+=.10*Math.sin(q*PI)*E.s*k;o.roll+=2*PI*ss(0,1,q)*E.s;o.pitch+=.45*Math.sin(q*PI*2)*k+.18*b;tn+=.9*Math.sin(E.t*21)*air;amp+=.05*air;sp+=20*air;fold-=.75*Math.sin(q*PI);flap=air*.8*Math.sin(E.t*30);
   /* the hands: apart, one snatches at nothing, the other, both close under it */const g1=Math.exp(-Math.pow((q-.36)/.12,2)),g2=Math.exp(-Math.pow((q-.62)/.12,2)),op=Math.sin(PI*cl(q));h[0].set(-.05*op,.20*g1*k-.02*op,.03*op);h[1].set(.05*op,.21*g2*k-.02*op,.03*op);
   /* (their moves are from its place: take back what it does itself) */if(air){h[0].x-=o.x;h[1].x-=o.x;h[0].y-=o.y;h[1].y-=o.y;}
   once('a',.13,()=>{wet(.30,1.25);snd('whoosh-fast-soft',{g:.10,rate:1.5});});once('b',.67,()=>wet(.46,.88));}}}
 if(sh){/* held up for all to see: wings wide, proud and nearly quiet */fold=mix(fold,.06,sh);flap=mix(flap,.32+.18*Math.sin(H.t*7),sh);tn*=1-.6*sh;flop*=1-sh;o.pitch=mix(o.pitch,.12,sh);if(life<.02){fold=mix(1,.35,sh);flap=0;}}
 /* swung back, then up and away (giveBack) */if(H.thr!=null){H.thr+=dt;const u=H.thr/THR,a=ss(0,.45,u)*(1-ss(.45,.8,u)),b=ss(.5,1,u);o.y+=-.10*a+.26*b;o.pitch+=-.25*a+.5*b;o.z+=.18*b;}
 /* quite still after some hours: it hangs over his gloves */if(life<.02){tn=.10;flop=.55;bl=.88;o.pitch=0;}
 /* it looks about, wide awake, later only now and then */if((H.lt-=dt)<0){H.lt=rnd(.5,1.4)+2*(1-e);H.lg=[rnd(-1,1)*(.35+.65*e),rnd(-.7,.7)*(.3+.7*e)];}const L=H.lg||[0,0],w=1-Math.exp(-dt*(4+8*e));H.lk[0]+=(L[0]-H.lk[0])*w;H.lk[1]+=(L[1]-H.lk[1])*w;
 H.ph+=sp*dt;const P=o.p;P.ph=H.ph;P.amp=amp;P.turn=tn;P.fold=cl(fold);P.flap=flap;P.flop=cl(flop);P.look=H.lk;P.bl=Math.max(bl,CRK.blink(H.A,dt));o.sq=sq;return o;};
/* its body, made when its kind is there */
const body=H=>{if(H.g)return H.g;if(!WFSH.k[H.f.i]){fishJob();return null;}const g=fishMake(H.f.i);g.traverse(o=>{o.frustumCulled=false;o.raycast=()=>{};});const G=new THREE.Group();G.add(g);G.userData.f=g;return H.g=G;};
/* the picture of o on it: s its size; the fish's x runs along `ry` */
const place=(G,o,s)=>{const f=G.userData.f;f.userData.pose(o.p);G.rotation.order='YXZ';f.rotation.set(0,0,0);G.scale.set(s*o.sq,s*(2-o.sq),s*o.sq);};
/* yours: the same fish in both views */
let ME=null;const mine=k=>ME&&ME.k===k?ME:(ME&&ME.g&&ME.g.removeFromParent(),ME=FHD.make(k)),tick=(H,dt,own)=>{const n=performance.now();if(H.at!==FHD.fr){H.at=FHD.fr;FHD.step(H,Math.min(.05,dt),own);}return H.o;};FHD.me=()=>ME;FHD.fr=0;
FHD.showOff=()=>{const k=heldItem(),H=isFish(k)?mine(k):null;if(!H||H.show>0)return false;H.show=SHOW;if(FHD.life(H.f)>.02){wet(.3,1.1);}snd('whoosh-medium-soft',{g:.10,rate:1.2});return true;};
/* ================= third person: across his chest, both gloves under it, head to his left ================= */
var FTP=FHD.tp={y:.415,z:.30,s:.56,hx:[-.17,.075],hy:.085,hz:.135,up:.36};
{const h0=littleHeld;littleHeld=function(T,dt,st){const own=T===TOON.av;let k=st.held!==undefined?st.held:own?lhLocal():null;
  if(!isFish(k)||!fishOf(k)||(st.use!==undefined?st.use:own?VIT.use:null)||st.swim||st.sit||st.lie||st.trip!=null||(st.zen||0)>.25||st.roll!=null||T.swim>.4||st.inv||own&&!$('inv').hidden||T.wl||!T.arm)k=null;
  if(!k){if(T.fish&&T.fish.g&&T.fish.g.parent===T.mov)T.fish.g.visible=false;return h0(T,dt,st);}
  if(own)T.fish=mine(k);else if(!T.fish||T.fish.k!==k){if(T.fish&&T.fish.g)T.fish.g.removeFromParent();T.fish=FHD.make(k);}
  const H=T.fish,o=own?tick(H,dt,true):FHD.step(H,Math.min(.05,dt),false),G=body(H),S=LITTLE.S,Q=FHD.tp,s=Q.s*FHD.size(H.f.g),x0=LITTLE_X0,run=T.run||0,y=Q.y+Q.up*o.sh-.012*run,z=Q.z-.10*o.sh;
  laCalm(T,1,0,0);for(const i of[0,1]){const q=o.h[i],d=i?1:-1,X=x0+(Q.hx[i]+(o.x+q.x)*s),Y=y+(o.y+q.y)*s-Q.hy*Math.sqrt(s/Q.s),Z=z+(o.z+q.z)*s-Q.hz;laHand(T.arm[i],1,V(X+d*.03,Y,Z),V(d,-.6,-.35),V(-d*.22,1,-.1),V(-d*.25,.10,1));}
  T.U.uPit.value+=.10*(1-o.sh)-.22*o.sh;h0(T,dt,{...st,held:null,use:null,swing:null,gun:null});if(!G)return;if(G.parent!==T.mov)T.mov.add(G);G.visible=true;
  G.position.set(x0+o.x*s,y+o.y*s,z+o.z*s).multiplyScalar(S);G.position.y-=.5*S;place(G,o,s*S);G.rotation.set(-o.pitch,PI/2+o.yaw,o.roll,'YXZ');};}
/* ================= first person: low in the view, one fist round its tail, the other under its belly ================= */
const FV=FHD.fp={g:null,e:0,y:-.142,z:-.50,s:.44};
const vmSet=()=>{if(FV.g)return true;if(!DRILL.fist||typeof drawnMat!=='function')return false;const g=FV.g=new THREE.Group();FV.H=[uvFist(),uvFist()];FV.H[1].scale.z=-1;g.add(...FV.H);FV.arm=[0,1].map(()=>{const a=new THREE.Mesh(new THREE.BufferGeometry(),ARM_M);a.add(new THREE.Mesh(a.geometry,INK_ARM));g.add(a);return a;});FV.P=new THREE.Group();FV.P.userData.vmThing=1;g.add(FV.P);g.traverse(o=>{o.frustumCulled=false;o.userData.fpHand=true;});g.visible=false;vmCam.add(g);return true;};
const fpHold=(dt,held)=>{const k=isFish(held)&&fishOf(held)?held:null,ok=!!fp&&!fp.tp&&!fp.inRocket&&!flight&&!scope&&!fp.dive&&!fp.hs&&!VIT.down&&!fp.swim;if(!FV.g&&!k||!vmSet())return;const g=FV.g;FV.e+=((ok&&k?1:0)-FV.e)*Math.min(1,dt*(k?9:14));if(k&&ok)FV.k=k;g.visible=ok&&FV.e>.02&&!!FV.k&&(!!k||!!(ME&&ME.k===FV.k));if(!g.visible)return;
 const H=mine(FV.k),o=tick(H,dt,true),G=body(H);ARM_M.uniforms.uCol.value.copy(fpArmRgb());if(G&&G.parent!==FV.P)FV.P.add(G);if(G)G.visible=true;
 const t=performance.now()/1000,go=keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')?1:0,s=FV.s*FHD.size(H.f.g),P=FV.P,b=s/FV.s;
 P.position.set(-.01,FV.y-.02*(b-1)+.004*Math.sin(t*2.2)+.009*go*Math.sin(t*9)-.34*(1-FV.e)+.13*o.sh,FV.z-.05*o.sh);P.rotation.set(.10,-PI/2+.30,.012*go*Math.sin(t*4.5),'YXZ');P.updateMatrix();
 if(G){place(G,o,s);G.position.set(o.z*s,o.y*s,o.x*s);G.rotation.set(-o.pitch,o.yaw,o.roll,'YXZ');}
 for(const i of[0,1]){const F=FV.H[i],q=o.h[i],d=i?-1:1;/* 0 right: closed round the root of its tail; 1 left: under the belly, knuckles up */F.position.set((o.z+q.z)*s,(o.y+q.y)*s+(i?-.112*s-.026:-.004),(o.x+q.x)*s+(i?.10:-.255)*s).applyMatrix4(P.matrix);
  F.quaternion.copy(i?_pvB(V(.42,.80,-.42),V(.30,.25,.92)):_pvB(V(-.45,.55,-.70),V(.92,.10,-.30)));F.updateMatrix();const v=UVM.arm;UVM.arm=FV.arm;try{uvArm(i,F,V(d*.40,-.54-.2*(1-FV.e),-.12));}finally{UVM.arm=v;}}};
/* ================= right click ================= */
/* where the crosshair meets the water, near enough: a unit direction, or null */
const water=()=>{if(!state||!state.water||!fp)return null;const f0=ray.far;let o,d;ray.far=40;try{aimCenter();o=ray.ray.origin.clone();d=ray.ray.direction.clone();}finally{ray.far=f0;}const r=R-.33,b=o.dot(d),q=b*b-o.lengthSq()+r*r;if(q<0)return null;const t=-b-Math.sqrt(q);if(t<0)return null;const p=o.addScaledVector(d,t).normalize();return p.angleTo(fp.p)*R<6.5&&waterDist(p)<-.12?p:null;},
 deep=p=>{if(fishDepthOk(p))return p;const[a,b]=basisAt(p);for(let m=.4;m<4;m+=.4)for(let i=0;i<12;i++){const w=i/12*2*PI,q=p.clone().multiplyScalar(R).addScaledVector(a,Math.cos(w)*m).addScaledVector(b,Math.sin(w)*m).normalize();if(fishDepthOk(q))return q;}return null;};
/* what he'd do with it here: {box: the item, X: its kind} or {water: where} or null */
const act=()=>{const k=heldItem();if(!isFish(k)||!frFree()||VIT.use||mousePanel()||fp.wr)return null;aimCenter();const x=labCropAt(),X=x&&FR_BOX[x.rec.type];if(X&&!X.own&&X.ok(k))return{k,box:x,X};if(fishOf(k).d)return null;/* a dead one isn't let go */const w=water();return w?{k,water:w}:null;};
const gone=k=>{if(!((profile.res[k]||0)>0))return false;profile.res[k]=0;return true;},redo=()=>{saveProfile();hotSig='';renderHot();try{renderInv();}catch(e){}};
const FLY=[];
/* back into the lake: it takes the place of one that was caught there, or is one more */
const giveBack=(k,to)=>{const H=mine(k),f=H.f;let P=V();if(fp.tp&&H.g&&H.g.parent){H.g.getWorldPosition(P);}else{const e=camera;e.getWorldPosition(P);P.add(V(0,-.12,-.6).applyQuaternion(e.quaternion));}
 if(!gone(k))return;const m=fishMake(f.i),q=cl((f.g/[1100,1500,900,1300][f.i]-.4)/.8);m.scale.setScalar(.92+.28*q);scene.add(m);FLY.push({m,f,a:P.clone(),b:to.clone().multiplyScalar(R-.45),t:0,T:.62+.05*P.distanceTo(to.clone().multiplyScalar(R))});wet(.35,1.2);snd('whoosh-medium-soft',{g:.14,rate:1.15});redo();toast(`${nameOf(k)} · back in the water`,true);},
 fly=dt=>{for(let i=FLY.length-1;i>=0;i--){const Y=FLY[i];Y.t+=dt;const u=Y.t/Y.T,up=Y.b.clone().normalize(),m=Y.m;if(u>=1||!state||!state.water){scene.remove(m);FLY.splice(i,1);if(!state||!state.water)continue;
   let home=null,bd=1e9;for(const L of state.water.lakes||[]){const c=V(L[0],L[1],L[2]).normalize(),a=c.angleTo(up)*R-L[3];if(a<bd){bd=a;home=[c,L[3]*.8];}}for(const rv of state.water.rivers||[])for(const p of rv){const c=V(p[0],p[1],p[2]).normalize(),a=c.angleTo(up)*R-p[3];if(a<bd){bd=a;home=[c,Math.max(.6,p[3]*.4)];}}
   const fw=Y.b.clone().sub(Y.a);fw.addScaledVector(up,-fw.dot(up));if(fw.lengthSq()<1e-6)fw.copy(basisAt(up)[0]);fw.normalize();let j=fishes.findIndex(F=>F.gone);if(j<0)j=fishes.length;else fishG.remove(fishes[j].m);m.userData.i=j;fishG.add(m);m.visible=true;
   fishes[j]={home:home||[up.clone(),1],p:up.clone(),f:fw,y:-.45,v:1.2,vT:1.4,turn:0,turnT:0,tT:0,st:'dive',stT:0,ph:Math.random()*9,amp:.09,flap:0,fold:.3,pitch:-.5,roll:0,yT:-.9,yv:-1.2,gone:0,m,g:Y.f.g};fishSplash(fishes[j],1.1);snd('props-splash',{g:.4,rate:1.15});continue;}
  const p=Y.a.clone().lerp(Y.b,u);p.addScaledVector(up,1.5*4*u*(1-u)*.5);const v=Y.b.clone().sub(Y.a).addScaledVector(up,3*(1-2*u)).normalize(),x=V().crossVectors(up,v).normalize();m.position.copy(p);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,V().crossVectors(v,x),v)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),2*PI*ss(0,.8,u)));
  if(!m.userData.pose&&WFSH.k[Y.f.i]&&m.userData.late){m.userData.late();m.userData.late=null;}if(m.userData.pose)m.userData.pose({ph:Y.t*26,amp:.08,turn:.5*Math.sin(Y.t*20),fold:.15,flap:.7*Math.sin(Y.t*28),look:[0,0],bl:0});}};
const put=A=>{const F=frMake(A.box.rec),n=(frAge(F,Date.now()),frIn(F,A.k,1));if(n===-1)return toast(A.X.full);if(!n)return;FR.v++;wet(.22,.9);snd('foley-plastic-slide',{rate:1.25,g:.35});redo();toast(`${nameOf(A.k)} · in the ${A.X.n.toLowerCase()}`,true);};
{const f0=fpInteract;fpInteract=function(how){if(how!=='click'&&!dlg&&fp&&!mousePanel()&&isFish(heldItem())){const A=act(),k=heldItem();if(A&&A.box){put(A);return;}
   if(A&&(TIP.on||!other())){const H=mine(k),to=deep(A.water);if(!to){toast('Too shallow for a fish');return;}if(H.thr==null){H.thr=0;H.to=to;H.ev=null;H.show=0;}return;}
   if(frFree()&&!VIT.use&&!fp.swim&&!other()){FHD.showOff();return;}}return f0(how);};}
/* does something else answer a right click here? */
const TIP={on:0,was:''},other=()=>{if(useHere())return!TIP.on;aimCenter();return!!(ripeAt(4.5)||bpAt(5)||fpDoorAt(5));};
{const u0=updateBpTip0;updateBpTip0=function(el){TIP.on=0;const A=isFish(fp&&heldItem())?act():null;if(!A){TIP.was='';return u0(el);}if(!A.box){u0(el);if(el.classList.contains('on')&&!fishAt(6)){TIP.was='';return;}}
  const h=`<b>${nameOf(A.k)}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${A.box?`Into the ${A.X.n.toLowerCase()}`:'Back into the water'}</span></div>`;if(TIP.was!==h||!el.querySelector('kbd')||!el.innerHTML.includes(A.k&&nameOf(A.k))){el.innerHTML=h;TIP.was=h;}el.classList.add('on');TIP.on=1;};}
{const u0=useVMTick;useVMTick=function(dt,held){FHD.fr++;u0(dt,isFish(held)?null:held);fpHold(dt,held);if(FLY.length)fly(Math.min(.05,dt));if(ME&&ME.thr!=null&&(ME.thr>=THR||!fp||heldItem()!==ME.k)){const H=ME;H.thr=null;if(fp&&heldItem()===H.k)giveBack(H.k,H.to);}};}
}
