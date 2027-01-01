/* ---------- the rubbish bin ---------- (its shapes: 13zx-home-5bin)
   Right click: the lid opens. With something in his hand a small window asks (#binBox, looks like the bedtime one, src/css/z-home.css): all of it, one, or no. Then it flies in and the lid falls shut. What was thrown away is gone.
   BIN.KEEP: things that can't be thrown away (the story, the keys of a car). BIN.on = Map key → {t, e how far open, want, s seconds since it fell shut}. */
var BIN={KEEP:new Set(['fabricator','computer','carkey','luxwand']),on:new Map(),ask:null,fly:[],e:rec=>{for(const X of BIN.on.values())if(X.rec===rec)return[X.e,X.s];return[0,9];}};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const open=(q,hold)=>{let X=BIN.on.get(q.k);if(!X){X={rec:q.r,o:q.o,e:0,s:9};BIN.on.set(q.k,X);}X.rec=q.r;X.hold=hold;X.t=0;if(!X.e)cue('binOpen');return X;};
const shut=X=>{X.hold=0;X.t=Math.max(X.t,BIN.LEN||.9);};
const mouth=q=>{const st=styOf(q.r);return q.o.localToWorld(V(0,(st.mouth||.5),0));};
/* ================= the window ================= */
const ask=(q,k,X)=>{let el=$('binBox');if(!el){el=document.createElement('div');el.id='binBox';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Throw away');document.body.appendChild(el);el.addEventListener('pointerdown',e=>e.stopPropagation());MOUSE_PANELS.push('binBox');}
  const n=profile.res[k]||0,nm=(INV.find(x=>x[0]===k)||[k,k])[1];el.innerHTML=`<div class="slH"><b>Throw away?</b></div><div class="bnI">${ICON[k]||''}<b></b></div><div class="slB"><button id="bnY" class="pri"></button>${n>1?'<button id="bnO">Only one</button>':''}<button id="bnN">No, keep it</button></div>`;el.querySelector('.bnI b').textContent=nm+(n>1?' × '+fmt(n):'');$('bnY').textContent=n>1?'Yes, all of it':'Yes';
  el.hidden=false;BIN.ask=q;keys.clear();cue('open',{g:.7});if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
  const close=()=>{el.hidden=true;BIN.ask=null;if(fp&&!LOTCAM.on)lockPointer();canvas.focus();};BIN.close=()=>{close();shut(X);};
  const go=m=>{close();const h=profile.res[k]||0;if(!h||!fp){shut(X);return;}m=Math.min(m,h);toss(q,k,X);profile.res[k]=h-m;hotSig='';renderHot();saveProfile();};
  $('bnY').onclick=()=>go(1e12);if($('bnO'))$('bnO').onclick=()=>go(1);$('bnN').onclick=()=>{cue('close',{g:.6});BIN.close();};setTimeout(()=>{const b=$('bnN');if(b)b.focus();},30);};
addEventListener('keydown',e=>{if(!BIN.ask)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();BIN.close();}else if(!['Tab','Enter','Space'].includes(e.code))e.stopImmediatePropagation();},true);
/* ================= it flies in ================= */
const toss=(q,k,X)=>{let g=null;try{g=lhMake(k);}catch(e){}if(!g){g=new THREE.Group();const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.06,1),new THREE.MeshStandardMaterial({color:0xefe6d2,roughness:.95}));g.add(m);}
  const b=new THREE.Box3().setFromObject(g),s=b.getSize(V()),c=b.getCenter(V()),w=new THREE.Group(),f=Math.min(1,.26/Math.max(.05,s.x,s.y,s.z));if(!b.isEmpty())g.position.sub(c);w.add(g);w.scale.setScalar(f);const to=mouth(q),U=fp.p.clone(),from=fp.tp?U.clone().multiplyScalar(R+(fp.y||0)+.75).addScaledVector(fp.f,.25):camera.position.clone().addScaledVector(camera.getWorldDirection(V()),.45).addScaledVector(U,-.22);w.position.copy(from);scene.add(w);useHand(q.o,to.clone().addScaledVector(U,.20),.6);cue('binToss');BIN.fly.push({w,from,to,U,t:0,X,ax:V().randomDirection()});};
BIN.tick=dt=>{dt=Math.min(dt,.05);if(BIN.ask&&(!fp||fp.hs||VIT.down))BIN.close();for(let i=BIN.fly.length-1;i>=0;i--){const F=BIN.fly[i];F.t+=dt/.55;const u=Math.min(1,F.t);F.w.position.copy(F.from).lerp(F.to,u).addScaledVector(F.U,.42*4*u*(1-u)*.5-(u>.9?(u-.9)*1.5:0));F.w.rotateOnAxis(F.ax,dt*7);if(u>=1){F.w.removeFromParent();BIN.fly.splice(i,1);cue('binIn');shut(F.X);}}
  for(const[k,X]of BIN.on){X.t+=dt;if(!state||!state.items[k]){BIN.on.delete(k);continue;}const up=X.hold||X.t<.9;if(up){X.e=Math.min(1,X.e+dt/.20);X.s=0;}else if(X.e>0){X.e=Math.max(0,X.e-dt/.14);X.s=0;if(!X.e)cue(/swing|basket/.test(styOf(X.rec).id)?'binSwing':'binShut');}else{X.s+=dt;if(X.s>2.5)BIN.on.delete(k);}}};
{const a0=avatarUpdate;avatarUpdate=function(dt){if(BIN.on.size||BIN.fly.length||BIN.ask)safe(BIN.tick,dt);a0(dt);};}
cues({/*cues*/
binOpen:'mechanical-latch-light .4 r1.1 + foley-plastic-slide .25 r1.3 @.03',      /* a bin's lid goes up */
binShut:'mechanical-latch-heavy .3 r1.3 + kn-impact-metal-light-001 .22 r.9 @.02', /* and falls shut */
binSwing:'foley-plastic-slide .35 r1.1',                                           /* a lid that swings */
binToss:'whoosh-medium-soft .25 r1.3',
binIn:'foley-paper-slide .45 r.8 + impact-light-soft .5 r.8 @.02',                 /* something lands in it */
/*end*/});
POKE.rubbishbin={get 0(){const k=heldItem();return k&&!BIN.KEEP.has(k)?'Throw away':'Open';},1:'',2:[],3:q=>{if(BIN.ask)return false;const far=COW&&COW.far&&COW.far(),k=far?null:heldItem();if(k&&BIN.KEEP.has(k)){toast('This one stays with you');open(q);return;}if(!far)useHand(q.o,mouth(q),.5);const X=open(q,!!k);if(k)ask(q,k,X);}};
}
