/* ---------- Inkwell: you (13s5c) ---------- who you are there. INR = everything of the player's side of the planet. The town's own things (streets, bodies, days) are TOWN's: INK_AT, INK_WHO; as long as they aren't there, stand-ins below take their place.
   INR.S() the saved part (PW.S('noir')): {role, name {street police press under: -100..100}, p {id: {t trust, f fear, n talks, day…}}, files {id: 1 = you have the prints}, cs {C the case, K what you know, pins}, …}
   INR.role() 'detective' | 'reporter' | 'musician' | null · INR.P(id) · INR.trust(id, d) · INR.fame(who, d) · INR.learn(clue) · INR.at(place) world point, INR.who(id) {p, f} · INR.day() the town's day number, INR.tick[] every frame while you're there
   Files: 13s5 cast · 13s5b faces · 13s6 the case engine · 13s6b the magnifying glass · 13s6c the board, naming somebody · 13s7 talk · 13s7b the story · 13s8 reporter · 13s9 musician, roles, home */
/* INR.hook: f(id) → true = this conversation belongs to a story · INR.extra: f(id) → [[text, fn], …] more things to say (the roles add theirs) */
var INR={tick:[],hook:[],extra:[],enter:[],left_:[]};
{const PLN={office:'your office',bar:'the Inkblot',paper:'the Daily Smudge',theatre:'the Grand Etching',docks:'the docks',police:'the station house',pawn:'Uncle Tick’s',hotel:'the Hotel Parenthesis',diner:'Dot’s Diner',tailor:'Hemm & Sons',station:'the railway station',manor:'Plume Hill',church:'Saint Serif’s',alley1:'the alley',alley2:'the back alley',square:'the square',edge:'the empty page'};
INR.PLACES=Object.keys(PLN);INR.pl=id=>(typeof INK_AT!=='undefined'&&INK_AT[id]?.n)||PLN[id]||id;INR.nm=id=>id==='you'?INR.me():id==='artist'?'The Draughtsman':(INR_CAST[id]?.n||id);
INR.me=()=>INR.S().nm||'Stranger';INR.hr=h=>['midnight','one','two','three','four','five','six','seven','eight','nine','ten','eleven'][h%12];
INR.on=()=>here()==='noir'&&!!fp;
let own=null;INR.S=()=>{let S;if(typeof PW!=='undefined')S=PW.S('noir');else{own=own||STORE.get('neon-orbit-inr-dev',{})||{};S=own;}if(!S.p){S.p={};S.name={street:0,police:0,press:0,under:0};S.files={};S.done=0;S.rep=[];}return S;};
INR.save=()=>{if(typeof PW!=='undefined')PW.save();else STORE.set('neon-orbit-inr-dev',INR.S());};
INR.role=()=>INR.S().role||null;INR.rank=()=>typeof PW!=='undefined'?PW.rank('noir'):1+Math.min(9,Math.floor(INR.S().done/3));
INR.day=()=>Math.floor(orbNow()/(ORB_DAY.noir||540));INR.tip=()=>20+15*INR.rank();
INR.P=id=>{const S=INR.S();return S.p[id]||(S.p[id]={t:0,f:0});};
INR.trust=(id,d)=>{if(!d||!INR_CAST[id])return;const p=INR.P(id);d=Math.round(d);p.t=Math.max(-100,Math.min(100,p.t+d));INR.float(id,(d>0?'+':'−')+Math.abs(d)+' trust');INR.save();};
INR.float=(id,s)=>{const w=INR.who(id);if(w&&typeof PW!=='undefined'&&PW.float)PW.float(w.p.clone().addScaledVector(w.p.clone().normalize(),1.9),s);};
/* a name in this town: with the streets, the police, the papers, the underworld */
INR.FAME={street:'The streets',police:'The police',press:'The papers',under:'The underworld'};INR.fame=(k,d)=>{const N=INR.S().name;N[k]=Math.max(-100,Math.min(100,Math.round(N[k]+d)));INR.save();};
/* promises: kept in mind, paid back or held against you */
INR.promise=(id,what)=>{const p=INR.P(id);(p.pr=p.pr||{})[what]=INR.day();INR.trust(id,6);};INR.promised=(id,what)=>!!INR.P(id).pr?.[what];INR.breakPromise=(id,what)=>{const p=INR.P(id);if(!p.pr?.[what])return false;delete p.pr[what];p.br=(p.br||0)+1;INR.trust(id,-25);return true;};
/* something learned: into the notebook, with a scribble */
INR.learn=k=>{const c=INR.S().cs;if(!c||c.K.includes(k))return false;c.K.push(k);INR.save();try{sample('props-page-turn',{g:.35,rate:1.2});}catch(e){}const n=INR.clueN(c.C,k);if(n)toast(`In your notebook: ${n}`,true);INR.S().fresh=1;return true;};
INR.TN={sole:{star:'star-shaped heel',ridge:'ridged sole',smooth:'smooth sole',patch:'patched sole',heel:'high heel'},print:{loop:'loop',whorl:'whorl',arch:'arch',tent:'tented arch',twin:'twin loop',spiral:'spiral'},hand:{left:'left hand',right:'right hand'},carry:{match:'matchbook',button:'brass button',liquorice:'liquorice wrapper',ticket:'theatre ticket',peanut:'peanut shells',ribbon:'hat ribbon'}};
INR.HOWN={window:'In through the window',key:'With a key',hid:'Hid until closing',trick:'A false errand'};
INR.clueN=(C,k)=>{const m=k.split(':'),x=m[1]&&INR_CAST[m[1]]?INR.nm(m[1]):'',o=x?INR.vars(C,m[1]):{};switch(m[0]){case's':return m[1]==='how'?INR.HOWN[C.how].toLowerCase():`${C.S[m[1]].map(v=>INR.TN[m[1]][v]).join(' or ')} at the scene`;case'x':return`${x}: ${INR.TN[m[2]][C.X[m[1]][m[2]]]}`;case'a':return`${x}: ${C.al[m[1]].w?'“at '+o.pl+'”':'“alone”'}`;case'c':return`${x} ${C.al[m[1]].ok?'was':'wasn’t'} at ${o.pl}`;case'z':return`${x}’s secret`;case'y':return`${x}’s secret checks out`;case'm':return`${x}: ${INRT.motk[C.mot[m[1]].k].toLowerCase()}`;case'q':return`${x} has no story left`;case'd':return`a letter: ${INRT.motk[C.doc.k].toLowerCase()}`;case'w':return C.late?'dropped that night':'it lay there before';}return'';};
/* ================= where things are ================= */
const DIR={};INR.dir=id=>{const A=typeof INK_AT!=='undefined'&&INK_AT[id];if(A){const p=A.in?A.in():A.at();return p.clone().normalize();}if(DIR[id]&&DIR[id].R===R)return DIR[id];const i=INR.PLACES.indexOf(id),n=INR.PLACES.length,y=1-(i+.5)/n*2,r=Math.sqrt(1-y*y),a=i*2.39996,d=drySpot(state,new V3(Math.cos(a)*r,y,Math.sin(a)*r))||new V3(Math.cos(a)*r,y,Math.sin(a)*r);d.R=R;return DIR[id]=d;};
INR.on3=(d,y=0)=>d.clone().multiplyScalar(R+groundH(d)+y);INR.at=id=>{const A=typeof INK_AT!=='undefined'&&INK_AT[id];return A?(A.in?A.in():A.at()):INR.on3(INR.dir(id));};
/* a spot x, z metres beside a direction */
INR.off=(d,x,z)=>{const[a,b]=basisAt(d),l=Math.hypot(x,z)||1e-6;return d.clone().multiplyScalar(Math.cos(l/R)).addScaledVector(a.clone().multiplyScalar(x/l).addScaledVector(b,z/l),Math.sin(l/R)).normalize();};
/* ================= the stand-ins: paper people in their places ================= */
const ST={g:null,L:{}};
function figTex(id,mood){const c=INRF.figure(id,mood),s=document.createElement('canvas');s.width=256;s.height=512;s.getContext('2d').drawImage(c,0,0,256,512);const t=new THREE.CanvasTexture(s);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function stand(){if(ST.g)return;ST.g=new THREE.Group();scene.add(ST.g);const by={};for(const id in INR_CAST){if(id==='slim')continue;const at=INR_CAST[id].at,n=by[at]=(by[at]||0)+1,d=INR.off(INR.dir(at),(n-1.5)*1.1,.9+.3*(n%2)),h=id==='newsie'?1.45:1.95,g=new THREE.Group(),pl=new THREE.Mesh(new THREE.PlaneGeometry(h/2,h),new THREE.MeshBasicMaterial({map:figTex(id),alphaTest:.5,side:THREE.DoubleSide}));pl.position.y=h/2;g.add(pl);g.userData={d,id};ST.g.add(g);ST.L[id]=g;}}
function unstand(){if(!ST.g)return;scene.remove(ST.g);ST.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();const T=o.parent.userData.T;if(T)for(const k in T)T[k].dispose();else o.material.map.dispose();o.material.dispose();}});ST.g=null;ST.L={};}
function standTick(){const me=INR.eye();for(const g of Object.values(ST.L)){const u=g.userData.d;g.position.copy(u).multiplyScalar(R+groundH(u));const f=me.clone().sub(g.position);f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<1e-5)continue;f.normalize();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(u,f),u,f));}}
/* a face for a while, there in the street too: INR.face(id, mood, secs) · INR.faceOf(id) */
const MD={};INR.face=(id,m,secs=14)=>{MD[id]={m,t:secs};try{inkMood(INR.tid(id),{smile:'smile',laugh:'laugh',shock:'o',angry:'frown',sad:'frown',worry:'frown',proud:'smile'}[m]||m);}catch(e){}paper(id,m);};INR.faceOf=id=>MD[id]?.m||'calm';
function paper(id,m){const q=ST.L[id]?.children[0]?.material;if(!q)return;const T=ST.L[id].userData.T=ST.L[id].userData.T||{calm:q.map};q.map=T[m]=T[m]||figTex(id,m);}
INR.tick.push(dt=>{for(const id in MD)if((MD[id].t-=dt)<0){delete MD[id];paper(id,'calm');}});
/* the town's people under the town's ids */
const TID={grubb:'inspector',column:'editor',hemm:'tailor',tick:'pawn',plume:'madame',quill:'butler',bilge:'captain',key:'clerk',dot:'cook',punch:'conductor',toll:'padre',blot:'boss',reel:'actor'},FID={};for(const k in TID)FID[TID[k]]=k;INR.tid=id=>TID[id]||id;INR.fid=t=>FID[t]||t;
if(typeof INK_WHO!=='undefined')for(const id in INR_CAST){const w=INK_WHO[INR.tid(id)];if(w){w.n=INR_CAST[id].n;w.mine=id;}}
INR.eye=()=>fp?fp.p.clone().multiplyScalar(R+(fp.y||0)+1.2):camera.position.clone();
INR.who=id=>{if(typeof INK_WHO!=='undefined'&&INK_WHO[INR.tid(id)]){const w=INK_WHO[INR.tid(id)];if(w.on&&!w.on())return null;return{p:w.p().clone(),f:w.f?.()};}if(id==='slim'&&typeof flats!=='undefined'&&flats?.slim)return{p:flats.slim.position.clone()};const g=ST.L[id];return g?{p:g.position.clone()}:null;};
/* ================= things you can right click ================= INR.spot({id, p: () => world point, n: name, use(), on(), r}) → handle.off() */
INR.sp=[];INR.spot=o=>{INR.sp.push(o);o.off=()=>{const i=INR.sp.indexOf(o);if(i>=0)INR.sp.splice(i,1);};return o;};
/* the nearest thing or person you're looking at */
INR.aim=(max=3.2)=>{if(!INR.on()||fp.inRocket||fp.sit)return null;const e=fp.p.clone().multiplyScalar(R+(fp.y||0)+1.55),f=fp.f.clone().multiplyScalar(Math.cos(fp.pitch||0)).addScaledVector(fp.p,Math.sin(fp.pitch||0));let b=null,bs=0;const at=(p,r,o)=>{const v=p.clone().sub(e),d=v.length();if(d>r)return;const flat=Math.max(v.normalize().dot(f),v.dot(fp.f)*.8),s=(flat+.15)/(.6+d);if(flat>.55&&s>bs){bs=s;b=o;}};
 for(const o of INR.sp)if(!o.on||o.on()){const p=o.p();if(p)at(p,o.r||2.4,o);}for(const id in INR_CAST){const w=INR.who(id);if(w)at(w.p.clone().addScaledVector(w.p.clone().normalize(),1.1),max,{who:id,n:INR.nm(id),a:'Talk'});}return b;};
INR.use=o=>{if(o.who){if(o.who==='slim'&&!profile.noirIntro)return false;return INR.talk(o.who);}o.use();return true;};
{const a0=flatAt;flatAt=d=>{const o=INR.now;if(o&&!(o.who==='slim'&&!profile.noirIntro))return'inr';return a0(d);};const t0=flatTalk;flatTalk=function(){if(dlg)return t0();const o=INR.now=INR.aim();if(o&&INR.use(o)!==false)return;return t0();};}
/* what you'd use, at the bottom of the screen */
function tip(){let e=$('inrTip');if(!e){e=document.createElement('div');e.id='inrTip';e.hidden=true;document.body.appendChild(e);}const o=INR.now,t=o&&!dlg&&!mousePanel()&&!INR.cam?.on&&!(o.who==='slim'&&!profile.noirIntro)?`${o.n}|${o.a||'Look'}`:'';if(tip.t!==t){tip.t=t;e.hidden=!t;if(t)e.innerHTML=`<b>${o.n}</b><span><kbd class="rc" aria-label="Right click"></kbd> ${o.a||'Look'}</span>`;}}
/* ================= every frame, only on Inkwell ================= */
{let was=false,n=0;const s0=noirStep;noirStep=function(dt){s0(dt);if(!INR.on()){if(was)INR.leave();return;}if(!was){was=true;if(typeof INK_WHO==='undefined'){stand();if(flats?.newsie)flats.newsie.visible=false;}for(const f of INR.enter)f();}if(ST.g)standTick();if((n+=dt)>.1){n=0;INR.now=INR.aim();tip();}for(const f of INR.tick)f(dt);};
 const l0=noirLeave;noirLeave=function(){INR.leave();return l0();};INR.leave=()=>{if(!was)return;was=false;unstand();INR.now=null;tip();for(const f of INR.left_)f();};}
}
