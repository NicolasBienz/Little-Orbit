/* ---------- the skill Restaurant: its things under the owner's own hand (13zx-biz-rest-7-poke) ----------
   Rows for POKE (13zy-use-poke): a right click lets the thing run for a moment as it does for cooks and guests (RXB.st(rec).run), with its own sound. Nothing is earned, made or used up: while RXB.st(rec).pk lies ahead the drawings (-1, -2) show no pizza, cup or glass.
   His work (marks: rslReach) and a thing's light go before it; is somebody at it already, it only makes a small noise. Bench and booth: he sits down. */
{
const now=RXB.now,st=q=>RXB.st(q.r),P_=q=>q.o.userData.parts||{},S=(n,g,rate=1,at=0)=>{try{sample(n,{g,rate,at});}catch(e){}};
const run=(q,T,c,s=st(q),t=now())=>{if(s.run>t&&!(s.pk>t)){S('foley-wood-slide',.12);return false;}s.T=T;s.t0=t;s.run=t+T;s.pk=t+T+.3;if(c)cue(c);return false;};
const pass=q=>{const p=P_(q),s=st(q);if(p.bl){s.ring=now();cue('rqBell');return false;}if(p.wh){s.turn=(s.turn||0)+Math.PI;for(let i=0;i<4;i++)S('mechanical-ratchet-heavy',.12,1.5,i*.11);return false;}};
const host=q=>{const p=P_(q);run(q,1.6);if(p.bl){st(q).ring=now();cue('rqBell');}else if(p.pg)S('props-page-turn',.4);else S('foley-wood-slide',.16,1.4);return false;};
const cart=q=>{const p=P_(q),s=st(q);if(RSL.V&&RSL.V.rqt)return false;/* the waiter has it */const set=(f,T)=>{s[f]=1;setTimeout(()=>{if(!(RSL.V&&RSL.V.rqt))s[f]=0;},T);return false;};
 if(p.do){S('foley-glass-slide',.3,.8);S('kn-impact-metal-light-001',.18,1.5,1.75);return set('open',1700);}if(p.bl){S('props-shop-bell',.3);return set('mv',1000);}};
queueMicrotask(()=>Object.assign(POKE,{
 rqoven:[q=>P_(q).dr?'Look inside':'Stoke the fire','',[],q=>run(q,1.8,'rqOven')],
 rqgrill:['Heat up','',[],q=>{const s=st(q);if(!(s.run>now()))S('bol-fry',.2);return run(q,2.8);}],
 rqpass:[q=>P_(q).bl?'Ring':P_(q).wh?'Spin':'Knock','knock',[['car-wood',{g:.25,rate:1.2}]],pass],
 rqwash:['Switch on','',[],q=>run(q,4,st(q).run>now()?'':'rqWash')],
 rqcoffee:['Let off steam','',[],q=>run(q,2.6,st(q).run>now()?'':'htSteam')],
 rqcakes:['Tap the glass','knock',[['foley-glass-touch',{g:.5}]]],
 rqbuffet:['Stir','knock',[['kn-impact-plate-light-002',{g:.16,rate:1.4}],['foley-wood-slide',{g:.12,rate:1.3,at:.12}]]],
 rqsoda:[q=>P_(q).do?'Open':'Pull the lever','',[],q=>run(q,1.9,st(q).run>now()?'':'rqSoda')],
 rqhost:[q=>P_(q).bl?'Ring':P_(q).hd?'Say hello':'Turn the page','',[],host],
 rqkids:['Play','',[],q=>{S('foley-wood-slide',.16,1.3);S('move-spring',.12,1.4,.15);return run(q,3);}],
 rqcoat:['Shake','bell',[['foley-fabric-slide',{g:.35}]],q=>{if(RXB.hats(q.k)){/* hats hang there by themselves */S('foley-fabric-touch',.5);return false;}}],
 rqcart:[q=>P_(q).do?'Open':P_(q).bl?'Ring':'Push','knock',[['mechanical-slider-heavy',{g:.16,rate:1.2}]],cart],
 rqtip:['Shake','bell',[['money-coins-pour',{g:.3}]]],
 bgsarten:['Knock','bell',[['kn-impact-metal-light-001',{g:.3,rate:.7}]]]}));
}
