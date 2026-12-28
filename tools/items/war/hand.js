/* The Red Monster fought with real mouse and keys (hand.py sends them). HAND(o) = a person: BBOT's head (boss.js) on hands that can only move a mouse and press keys. Nothing is placed, aimed or hit by the script:
   the view turns by mouse movement at most .turn radians a second, the sword swings by a left click, purple ones near by are hit the same way. HT() = one frame: runs the game, answers with what the hands do next. */
(()=>{window.HAND=(o={})=>{const W=window.HW={dx:0,dy:0,ev:[],t:0,o,log:[],deaths:0,k:new Set()},turn=o.turn||7,px=1/(.0025*SET.sens/100),dt=1/30;
  const key=(c,on)=>{if(on!==W.k.has(c)){on?W.k.add(c):W.k.delete(c);W.ev.push([on?'hold':'let',c]);}},tap=c=>{W.ev.push(['hold',c]);W.tap=c;};
  const yaw=d=>{const v=d.clone().addScaledVector(fp.p,-d.dot(fp.p));if(v.lengthSq()<1e-9)return 0;v.normalize();return Math.atan2(new V3().crossVectors(fp.f,v).dot(fp.p),fp.f.dot(v));},cl=(v,m)=>Math.max(-m,Math.min(m,v));
  const AIM=(d,_,k=6)=>{const a=yaw(d);W.dx=-cl(a*Math.min(k,10)*dt,turn*dt)*px;if(!W.eye)W.dy=cl((fp.pitch-(o.pitch??.05))*5*dt,2*dt)*px;return a;};
  /* looks at a point; true once the crosshair is on it */
  const LOOKAT=p=>{const e=camera.getWorldPosition(new V3()),v=p.clone().sub(e).normalize(),a=yaw(v),q=Math.asin(cl(v.dot(fp.p),1))-fp.pitch;W.dx=-cl(a*9*dt,turn*dt)*px;W.dy=-cl(q*9*dt,turn*dt)*px;W.eye=1;return Math.abs(a)<.09&&Math.abs(q)<.09;};
  const click=()=>{W.ev.push(['down']);W.up=1;};
  W.key=key;let s=BBOT.toString();const sub=(a,b)=>{if(!s.includes(a))throw new Error('hand.js: '+a.slice(0,60));s=s.split(a).join(b);};
  s=s.replace(/^\(([^]*?)\)=>\{/,'function*($1){');sub("K=(c,on)=>{if(on&&!keys.has(c))DOWN(c);if(!on&&keys.has(c))window.UP(c);}","K=key");sub("DOWN('Space');window.UP('Space')","tap('Space')");
  sub("if(b.d-b.r<3.3&&t-last>.7){last=t;LOOKAT(b.w);STEP(1,dt);BOSS.tries=(BOSS.tries||0)+1;fpInteract('click');}","if(b.d-b.r<3.6&&LOOKAT(b.w)&&t-last>.7){last=t;click();}");
  sub("if(BEAT.test!=null&&BEAT.on)BEAT.test+=dt;","");s=s.replace(/STEP\(1,dt\);/g,'yield t;');s=s.replace("renderer.render=()=>{};const H=","const H=");
  /* purple ones within reach are hit with the sword, not wished away */
  s=s.replace(/if\(!o\.still&&\(kt-=dt\)<=0\)\{/,"if(false){");s=s.replace("const me=bhMe();if(!me)break;","const me=bhMe();if(!me){yield t;continue;}{const m=!fp.jy&&!BOSS.standOn&&MZ.mons.find(E=>E.hall&&!E.dead&&!E.ent&&E.near<3.2);if(m){K('KeyW',false);if(LOOKAT(mzWorld(m).clone().addScaledVector(fp.p,.5))&&t-last>.5){last=t;click();}yield t;continue;}}");
  W.g=eval('('+s+')')(o.secs||240,{dodge:1,react:.25,see:.85,...o});return'ok';};
window.HT=()=>{const W=HW,S=()=>({shut:BOSS.eyes.filter(e=>e.shut).length,hp:Math.round(profile.hp),y:+fp.y.toFixed(1),noSJ:+(BOSS.noSJ||0).toFixed(1),mode:BOSS.mode,mons:MZ.mons.filter(e=>e.hall&&!e.dead).length,on:BOSS.standOn?BOSS.standOn.i:-1});
  W.dx=W.dy=W.eye=0;W.ev=[];if(W.tap){W.ev.push(['let',W.tap]);W.tap=0;}if(W.up){W.ev.push(['up']);W.up=0;}
  if(BEAT.test!=null&&BEAT.on)BEAT.test+=1/30;/* the warning each blow gave: how long the hand had been coming (warn), how much of that it was in the picture (seen) */
  const am=W.am||(W.am=new Map());for(const h of BOSS.hands){const a=h.a;if(!a||!a.set||a.k==='grab')continue;let q=am.get(a);if(!q)am.set(a,q={t:W.t,s:0,a});const v=h.g?0:BW(h.P.x,h.P.z,h.P.y).project(camera);if(v&&v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1)q.s+=1/30;}
  const hp0=profile.hp,sh0=W.sh??S().shut;/* since the last frame: a click strikes before this one begins */RSTEP(1,1/30);W.t+=1/30;const n=S(),why=BOSS.whyT!=null&&BOSS.t-BOSS.whyT<.2?BOSS.why:'';
  if(profile.hp<hp0-.5)W.log.push([+W.t.toFixed(1),'hit -'+(hp0-profile.hp).toFixed(0),why,(()=>{let b=null;for(const q of am.values())if(q.a.k===BOSS.why&&why!==''&&Math.abs(q.a.Tb-BEAT.t)<1.6&&(!b||Math.abs(q.a.Tb-BEAT.t)<Math.abs(b.a.Tb-BEAT.t)))b=q;return b?'warn '+(W.t-b.t).toFixed(1)+' seen '+b.s.toFixed(1):'other: '+(VIT.why||'')+' near '+MZ.mons.filter(E=>E.hall&&!E.dead&&E.near<4).length;})(),'jy'+(fp.jy?1:0),JSON.stringify(n)].join(' '));W.sh=n.shut;if(n.shut!==sh0)W.log.push(W.t.toFixed(1)+' EYE '+n.shut+' '+JSON.stringify(n));
  /* drinks a healing potion from slot 2 with his own hands when he's low, then takes the weapon (slot 1) again; a click meanwhile would drink another */
  const tail=[];if(W.o.drink){const D=W.dr||(W.dr={s:0,t:0,n:0});D.t+=1/30;if(D.s===0&&profile.hp<hpMax()*W.o.drink&&(profile.res.potion||0)>0&&!BOSS.grab&&!VIT.use){D.t=0;if(clasOn()){/* with a class: the item wheel, held and let go on the first item (SET.ckeys.cwheel is KeyZ in the test) */SET.ckeys={...SET.ckeys,cwheel:'KeyZ'};D.s=.5;tail.push(['hold','KeyZ']);}else{D.s=1;tail.push(['key','Digit2']);}}
    else if(D.s===.5&&D.t>.35){D.s=1;D.t=0;tail.push(['let','KeyZ']);}
    else if(D.s===1&&D.t>.12){tail.push(['down']);W.up=1;D.s=2;D.t=0;}else if(D.s===2&&D.t>.3&&!VIT.use){tail.push(['key','Digit1']);D.s=3;D.t=0;D.n++;W.log.push(W.t.toFixed(1)+' drank '+Math.round(profile.hp));}else if(D.s===3&&D.t>.2)D.s=0;}
  /* o.parry (0..1): how often he raises his guard in time with the right button when a blow he didn't get away from is about to land; the button goes down once and up again .3 s later */
  if(W.gd>0&&(W.gd-=1/30)<=0){W.gd=0;tail.push(['up','right']);W.gw=.45;}else if(W.gw>0)W.gw-=1/30;
  else if(W.o.parry&&!W.gd&&!(W.dr&&W.dr.s)&&WPN.W[heldItem()]&&BOSS.inv<=0&&!BOSS.grab){const m=bhMe();for(const h of BOSS.hands){const a=h.a;if(!a||!a.set||a.done||a.k==='grab'||!m)continue;const N=a.Tb-BEAT.t;if(N<.05||N>.15||a.pq!=null)continue;const hf=bhHalf(h.z),d=Math.hypot(m.x-a.x,m.z-a.z);
      if(d<(a.k==='clap'?hf:a.k==='beat'?hf*.92:(a.k<2&&!a.up?a.len:a.rad))+.3&&Math.abs(m.y-(a.ty||0))<2.2){a.pq=Math.random();if(a.pq<W.o.parry){W.gd=.3;W.pn=(W.pn||0)+1;W.key('KeyW',false);W.key('ShiftLeft',false);tail.push(['down','right']);break;}}}
    /* his purple ones too: a leap or a sting that's nearly there, from the front */if(!W.gd)for(const E of MZ.mons){if(!E.hall||E.dead||E.near>3.4||E.mode!=='jump'&&E.mode!=='sting')continue;const k=E.j||E.tail||E;if(k.pq!=null)continue;k.pq=Math.random();if(k.pq<W.o.parry){W.gd=.35;W.pn=(W.pn||0)+1;W.key('KeyW',false);tail.push(['down','right']);break;}}}
  if(window.HPQ!==BOPN.p){if(BOPN.p)W.log.push(W.t.toFixed(1)+' PARRIED');window.HPQ=BOPN.p;}
  let r;try{r=W.g.next();}catch(e){return JSON.stringify({end:'ERR '+e.message,log:W.log});}
  if(r.done||BOSS.dead||VIT.down||n.mode==='sleep'&&W.t>8)return JSON.stringify({end:r.done?'time':BOSS.dead?'WON':VIT.down?'fainted':'asleep',t:+W.t.toFixed(1),n,log:W.log,bot:r.value});
  if(W.dr&&W.dr.s)W.ev=W.ev.filter(e=>e[0]!=='down');if(W.gd>0){W.key('KeyW',false);W.key('ShiftLeft',false);W.ev=W.ev.filter(e=>e[0]!=='hold'&&e[0]!=='down');for(const c of['KeyW','ShiftLeft'])W.k.delete(c);}W.ev.push(...tail);return JSON.stringify({dx:Math.round(W.dx),dy:Math.round(W.dy),ev:W.ev});};return'ok';})()
