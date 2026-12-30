/* ---------- the grenade (13zy-class-3grenade) ---------- Item 'grenade', made in Gadgets, chosen for a class or held from the hotbar. A click (or the button held a little, he waits with his arm back) throws it where he looks: GRN.w = the throw {t, go}.
   It flies in a bow, bounces off the ground, walls and enemies and goes off GRN.FUSE seconds after the throw: GUN.boom (13zx-guns-1), which also hurts him when he stands near it.
   In his hand: first person borrows the fist of the potions (12s5, the place of 'starmetal' in UVM.it), third person the held thing (lhMake) and laHand. Other players see it in his hand, not in the air.
   GRN.K = the things thrown this way: {mesh(near,pin,own), land (goes off at the first touch), boom(point, up), fly(flying thing, up, dt), s size in his fist}. The smoke bomb (13zy-class-5smoke) is one of them. */
var GRN={FUSE:2,DMG:15,RAD:4.2,V:15,G:16,w:null,cd:0,L:[],e:0,K:{}};
{const V=()=>new THREE.Vector3(),_a=V(),_b=V(),_u=V(),_q=new THREE.Quaternion(),cl=(x,a,b)=>x<a?a:x>b?b:x,snd=(n,g,rate,at)=>{try{sample(n,{g,rate,at});}catch(e){}};
/* metres, y up, his fist round its middle */
const draw=(K,near)=>{const P=tkP,gr=P('enamel','#6f9a3a',.15,.2),dk=P('enamel','#2f4a22',.1,.2),st=P('steel','#cfd6de',.5,.2),br=P('steel','#e8b23c',.5,.15),rd=P('enamel','#e23a2e',.15,.15),s=near?20:9;
 K.lathe([[.012,-.056],[.026,-.052],[.0375,-.036],[.0425,-.012],[.0420,.012],[.0355,.034],[.0225,.047],[.0150,.050]],s,dk,{dome:.1});
 /* the pineapple: five rows of eight cushions */for(const[y,r,h,w]of[[-.0405,.0335,.0165,.0205],[-.0215,.0415,.0165,.0270],[-.001,.0440,.0175,.0295],[.0195,.0405,.0165,.0265],[.0365,.0310,.0145,.0190]]){const t=-Math.asin(cl(y/.060,-1,1))*.85;for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;K.at(Math.sin(a)*r,y,Math.cos(a)*r,()=>K.box(w,h,.010,y===-.001?rd:gr,near?{ch:.0024,ink:0}:{ink:0}),t,a);}}
 /* the head with its thread */K.lathe([[.0165,.048],[.0165,.056],[.0145,.058],[.0145,.066],[.0185,.068],[.0185,.079],[.0130,.084]],near?16:7,st,{dome:.15});
 /* the lever: over the top and down his side */K.loft([[0,.087,.012],[0,.091,-.004],[0,.088,-.022],[0,.070,-.040],[0,.035,-.0525],[0,-.004,-.0560],[0,-.022,-.0530]].map(([x,y,z],i)=>{const w=.0095-.0006*i,c=i<2?[0,1,0]:i<4?[0,.75,-.65]:[0,.05,-1];return[[-w,y,z],[w,y,z],[w,y+c[1]*.0032,z+c[2]*.0032],[-w,y+c[1]*.0032,z+c[2]*.0032]];}),st,{});
 if(near){K.at(0,.074,0,()=>K.tube([[-.027,0,0],[.027,0,0]],.0022,6,br,{n:2}));for(let i=0;i<3;i++)K.at(0,.0595+i*.0024,0,()=>K.ring(.0148,.0008,dk,{n:16,seg:4,ink:0}));}
 };
const ring=(K,near)=>K.at(.041,.066,0,()=>K.ring(.0155,.0027,tkP('steel','#e8b23c',.5,.15),{n:near?22:9,seg:near?7:4}),Math.PI/2,.25);
const mk=(near,pin,own)=>WPN.mesh(WPN.geo('grenade'+(near?1:0)+(pin?'p':''),K=>{draw(K,near);if(pin)ring(K,near);}),{own});GRN.mesh=mk;GRN.K.grenade={mesh:mk,boom:p=>GUN.boom(p,{r:GRN.RAD,dmg:GRN.DMG,own:true,self:18})};
/* the item */
ICON.grenade=`<img class="icf" src="${ASSET.uri('ic_grenade')}" alt="" draggable="false">`;INV.push(['grenade','Grenade']);HOT_ORDER.push('grenade');profile.res.grenade=profile.res.grenade||0;RESN.grenade='grenades';ITEM_WORTH.grenade=70;
RECIPES.push({id:'grenade',name:'Grenade',n:2,need:{iron:2,coal:2},quick:1,sec:'gadgets'});CRAFT_SEC.grenade='gadgets';CRAFT_STAT.grenade=()=>[GRN.DMG+' damage',GRN.RAD+' m around',GRN.FUSE+' s fuse','2 at a time'];
{const l0=lhMake;lhMake=function(k){const D=GRN.K[k];if(!D)return l0(k);const g=new THREE.Group(),m=D.mesh(true,true);m.scale.setScalar(1.7);g.add(m);return g;};}
/* ---- the throw ---- */
const can=()=>!!fp&&!fp.inRocket&&!flight&&!VIT.down&&!VIT.use&&!fp.sit&&!fp.dive&&!fp.hs&&!dlg&&!!GRN.K[heldItem()];
let btn=false;addEventListener('pointerdown',e=>{if(e.button===0)btn=true;},true);const up=()=>{btn=false;};addEventListener('pointerup',e=>{if(e.button===0)up();},true);addEventListener('blur',up);
{const f0=fpInteract;fpInteract=function(how){if(how==='click'&&can()&&!GRN.w&&GRN.cd<=0){GRN.w={t:0,go:0,k:heldItem()};if(GRN.w.k==='grenade'){snd('mechanical-latch-light',.45,1.5);snd('kn-impact-metal-light-003',.38,1.7,.05);}else snd('foley-fabric-slide',.4,1.6);return;}if(how==='click'&&GRN.w)return;return f0(how);};}
const solid=p=>{const l=p.length(),d=_u.copy(p).divideScalar(l),h=l-R;return h<groundH(d)+.07?1:fpBlocked(d,Math.max(0,h-.05))>0?2:0;};
const toss=k=>{const n=_a.copy(fp.p).normalize().clone(),d=V();camera.getWorldDirection(d);if(fp.tp&&fp.front)d.copy(fp.f).addScaledVector(n,-fp.f.dot(n)).normalize().multiplyScalar(Math.cos(fp.pitch||0)).addScaledVector(n,Math.sin(fp.pitch||0));
 const f=fp.f.clone().addScaledVector(n,-fp.f.dot(n)).normalize(),r=V().crossVectors(f,n),c=n.clone().multiplyScalar(R+(fp.y||0)+(fp.tp?1.15:1.35)),p=c.clone().addScaledVector(r,.22).addScaledVector(f,.45);if(solid(p))p.copy(c);const m=GRN.K[k].mesh(true,false);m.scale.setScalar(1.7);scene.add(m);
 GRN.L.push({k,p,v:d.multiplyScalar(GRN.V).addScaledVector(n,3.4).addScaledVector(fp.v&&fp.v.isVector3?fp.v:_b.set(0,0,0),.5),m,t:0,ax:V().copy(r).negate(),sp:11,st:state});if(!CREATIVE)profile.res[k]=Math.max(0,profile.res[k]-1);hotSig='';renderHot();saveProfile();snd('whoosh-medium-soft',.5,1.15);};
const gone=o=>{scene.remove(o.m);};
GRN.tick=dt=>{GRN.cd-=dt;const w=GRN.w;if(w){if((!can()||heldItem()!==w.k)&&!w.go){GRN.w=null;}else{w.t+=dt;/* back, and it goes when he lets go */if(!w.go){w.t=Math.min(w.t,.30);if(w.t>=.22&&!btn){w.go=.0001;}}else{w.go+=dt;if(!w.done&&w.go>.09){w.done=1;if(profile.res[w.k]>0||CREATIVE)toss(w.k);}if(w.go>.34){GRN.w=null;GRN.cd=.25;}}}}
 for(let i=GRN.L.length-1;i>=0;i--){const o=GRN.L[i];if(o.st!==state||!fp){gone(o);GRN.L.splice(i,1);continue;}o.t+=dt;const n=_a.copy(o.p).normalize().clone(),D=GRN.K[o.k];
  if(o.t>=GRN.FUSE||o.hit&&D.land){const p=o.p.clone().addScaledVector(n,.15);gone(o);GRN.L.splice(i,1);safe(()=>D.boom(p,n));continue;}
  if(!o.rest)o.v.addScaledVector(n,-GRN.G*dt);const len=o.v.length()*dt,N=Math.max(1,Math.ceil(len/.15)),st=o.v.clone().multiplyScalar(dt/N);
  for(let j=0;j<N;j++){const b=o.p.clone().add(st);let E=null;for(const q of ENEMIES)if(!q.wpnNo&&q.pos().distanceTo(b)<(q.r||.5)*.9+.06){E=q;break;}
   if(E&&o.hE!==E){o.hE=E;o.hit=1;const k=o.p.clone().sub(E.pos()).normalize();o.v.addScaledVector(k,-1.5*Math.min(0,o.v.dot(k))).multiplyScalar(.35);snd('impact-light-soft',.4,1.2);break;}
   const s=solid(b);if(!s){o.p.copy(b);continue;}o.hit=1;if(D.land)break;const hit=o.v.length();
   if(s===1||solid(o.p.clone().addScaledVector(n,-.12))===1&&o.v.dot(n)<0){/* the ground */const g=R+groundH(n)+.075;if(o.p.length()<g+.12||s===1)o.p.setLength(Math.max(g,Math.min(o.p.length(),g+.02)));const vn=o.v.dot(n);if(vn<0)o.v.addScaledVector(n,-1.42*vn);o.v.multiplyScalar(.68);o.sp*=.6;if(o.v.length()<.9){o.rest=1;o.v.set(0,0,0);}}
   else{const[e,k]=basisAt(n);let any=0;for(const ax of[e,k,n]){const c=o.v.dot(ax);if(Math.abs(c)>.2&&solid(o.p.clone().addScaledVector(ax,Math.sign(c)*.2))){o.v.addScaledVector(ax,-1.5*c);any=1;}}if(!any)o.v.multiplyScalar(-.5);o.v.multiplyScalar(.8);}
   if(hit>1.2){const g=cl(hit/14,.08,.5)*cl(1-camera.position.distanceTo(o.p)/40,0,1);snd('kn-impact-metal-light-001',g*.9,.8+Math.random()*.2);snd('impact-light-soft',g,1.5);}break;}
  if(!o.rest)o.m.rotateOnWorldAxis(o.ax,o.sp*dt);o.m.position.copy(o.p);/* it swells a little before it goes */if(D.fly){D.fly(o,n,dt);continue;}const u=cl((o.t-GRN.FUSE+.45)/.45,0,1);o.m.scale.setScalar(1.7*(1+.16*u*(.5+.5*Math.sin(o.t*60))));
  if((o.pf=(o.pf??.15)-dt)<0){o.pf=.045;try{WPN.bits('puff',o.p.clone().addScaledVector(n,.12),1,{spd:.3,size:.06,up:.6,life:.5});}catch(e){}}}};
{const f0=spearUpdate;spearUpdate=function(dt){safe(GRN.tick,dt);return f0(dt);};}
/* ---- first person ---- */
const S=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
{const u0=useVMTick;const its={};let it=null;useVMTick=function(dt,held){const on=!!GRN.K[held];if(!on&&!GRN.vm)return u0(dt,held);if(!uvSetup())return;const kk=on?held:GRN.vk;if(it&&its[kk]!==it)it.visible=false;it=its[kk];GRN.vk=kk;if(!it){it=GRN.K[kk].mesh(true,true,true);it.rotation.set(0,0,0);const g=new THREE.Group();g.add(it);it.position.y=.022;it.scale.setScalar(.98);g.userData.vmThing=1;g.traverse(o=>{o.frustumCulled=false;o.userData.fpHand=true;});UVM.R.add(g);it=its[kk]=g;}
 /* it takes the place of the star metal until the fist is down, or shows something else */const s0=UVM.it.starmetal;if(on)GRN.vm=1;UVM.it.starmetal=it;s0.visible=false;try{u0(dt,on?'starmetal':held);}finally{UVM.it.starmetal=s0;}if(UVM.k!=='starmetal'||!UVM.g.visible&&!on){GRN.vm=0;it.visible=false;return;}
 const w=GRN.w,R0=UVM.R;it.visible=!(w&&w.done)&&!(GRN.cd>.12);if(!w&&GRN.cd<=0)return;/* back over his shoulder, then forward and down */const bk=w?S(0,.20,w.t)*(w.go?1-S(0,.10,w.go):1):0,fw=w&&w.go?S(.02,.12,w.go)*(1-S(.16,.34,w.go)):0;
 R0.position.add(_b.set(.05*bk-.13*fw,.20*bk+.13*fw,.10*bk-.22*fw));R0.quaternion.premultiply(_q.setFromAxisAngle(_b.set(1,0,0),.75*bk-1.05*fw));if(!w)R0.position.y-=.22*cl(GRN.cd/.25,0,1);R0.updateMatrix();uvArm(0,R0,new V3(.36,-.46,-.12));};}
/* ---- third person ---- */
{const h0=littleHeld;littleHeld=function(T,dt,st){const w=T===TOON.av&&GRN.w,r=w&&T.arm;if(r){const bk=S(0,.20,w.t)*(w.go?1-S(0,.10,w.go):1),fw=w.go?S(.02,.12,w.go)*(1-S(.18,.34,w.go)):0,k=Math.max(bk,fw);laHand(T.arm[0],k,new V3(-.26,.78,-.10).multiplyScalar(bk).addScaledVector(new V3(-.10,.62,.32),fw).multiplyScalar(1/Math.max(.001,bk+fw)),new V3(-1,.1,-.4),new V3(.4,0,.9));}
 h0(T,dt,st);if(T===TOON.av&&T.held&&T.held.o&&GRN.K[heldItem()])T.held.o.visible=!(GRN.w&&GRN.w.done)&&!(GRN.cd>.12);};}
}
