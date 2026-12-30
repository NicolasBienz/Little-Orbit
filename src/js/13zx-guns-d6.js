/* ---------- the big guns, 6: what you hear ----------
   GBG.say(id, event, {k: how near 0..1, v: its own state (how hot the kettle is)}) plays the sound of an event in a track. EV: [sample, gain, rate, delay, seconds] (more than one: they play together); 'id.event' is a gun's own, else the event's.
   Lasting ones: GBG.hum(id, S, k) each frame while it's out: the barrels' motor (S.spin), the whistle of the kettle (S.whistle), a rocket on its way (RKT.view).  Recordings: tools/guns/big_sounds.py, tools/guns/sounds.md. */
{
const EV={
 'lmgpan.shot':[['gd-pan',.50,1]],'lmgbelt.shot':[['gd-belt',.58,1]],'lmgtop.shot':[['gd-top',.26,1]],'lmgsaw.shot':[['gd-saw',.24,1]],'lmgwater.shot':[['gd-water',.85,1]],'lmgsix.shot':[['gd-six',.34,1]],
 'rktube.shot':[['gd-rocket1',.62,1]],'rkpoint.shot':[['gd-rocket2',.55,1]],'rkfour.shot':[['gd-rocket2',.44,1.18]],'rksteer.shot':[['gd-rocket2',.45,.86]],'rkdrum.shot':[['gd-pop',.70,1]],'rkonce.shot':[['gd-rocket1',.60,1.16]],'rkshark.shot':[['gd-rocket1',.60,.88]],
 backblast:[['whoosh-medium-hard',.30,.8]],case:[['gd-case',.30,1,.32]],'lmgsix.case':[['gd-case',.16,1.1,.30]],
 clack:[['mechanical-switch-heavy',.30,1.2]],click:[['mechanical-latch-light',.30,1.3]],tick:[['ck-knob',.40,1.2]],unlock:[['mechanical-latch-light',.42,.9]],
 magout:[['mechanical-latch-heavy',.45,.95]],magin:[['mechanical-switch-heavy',.50,.75],['impact-medium-soft',.22,1.2]],magin1:[['mechanical-latch-heavy',.36,1.25],['impact-light-soft',.3,1]],
 'rkpoint.magin':[['ck-chop',.35,.8]],'rkonce.magin':[['foley-paper-slide',.45,.8]],'rkshark.magin':[['transform-fill',.28,1.3]],
 slap:[['impact-light-soft',.55,.9]],pat:[['impact-light-soft',.38,1.15]],knock:[['impact-medium-soft',.42,1.3]],throw:[['whoosh-fast-soft',.42,.9]],spin:[['mechanical-ratchet-heavy',.24,1.8,0,.35]],whirr:[['mechanical-ratchet-heavy',.22,2.1,0,.5]],rattle:[['gd-links',.20,1.15]],
 boltback:[['mechanical-slider-heavy',.40,1.9,0,.28]],boltfwd:[['mechanical-switch-heavy',.52,1]],
 lidopen:[['mechanical-latch-heavy',.40,.8]],lidshut:[['mechanical-switch-heavy',.55,.65],['impact-medium-soft',.25,.8]],link:[['mechanical-latch-light',.28,1.7]],beltin:[['gd-links',.36,1]],beltout:[['gd-links',.34,.85]],
 spindown:[['mechanical-ratchet-heavy',.18,1.2]],sawspin:[['mechanical-ratchet-heavy',.26,1.6]],crank:[['mechanical-ratchet-heavy',.36,.9,0,.5]],
 sizzle:[['gd-steam',.18,1.3]],steam:[['gd-steam',.30,1]],slosh:[['props-splash',.22,1.3,0,.5]],gurgle:[['lum-gurgle',.16,1.4,0,.6]],glass:[['ck-clink',.30,1.4]],
 scrape:[['foley-wood-slide',.35,.8]],shoulder:[['foley-fabric-slide',.40,.9],['impact-medium-soft',.20,1]],thud:[['impact-heavy-soft',.35,1.2]],squeak:[['transform-stretch',.20,1.7,0,.3]],clank:[['mechanical-lock-heavy',.32,1.2]],pluck:[['pop-large-bubble',.34,1.3]],
 toot:[['bol-horn',.22,1.4,0,.45]],valve:[['ck-knob',.42,.8]],servo:[['ck-whirr',.10,1.7,0,.35]],beep:[['ck-knob',.34,1.6]],blip:[['ck-knob',.30,1.9]],coo:[['bol-squawk2',.13,.55,0,.5]],
 cylturn:[['mechanical-ratchet-heavy',.32,1.3,0,.18]],cylopen:[['mechanical-latch-heavy',.42,.85]],cylshut:[['mechanical-switch-heavy',.50,.8]],cupsout:[['foley-paper-slide',.36,1.2],['gd-links',.10,.7]],pop:[['pop-large-out',.42,1]],
 chomp:[['gd-chomp',.40,1]],munch:[['ck-crack',.34,.8]],gulp:[['bol-sip',.30,.8,0,.5],['pop-large-bubble',.25,.7,.18]],yawn:[['transform-empty',.24,.6]],purr:[['bol-engine',.08,.7,0,.8]]};
GBG.say=(id,ev,o={})=>{const L=EV[id+'.'+ev]||EV[ev],k=o.k??1;if(!L||k<.02)return;for(const[n,g,r=1,at=0,dur=0]of L)try{sample(n,{g:g*k,rate:r*(.97+Math.random()*.06),at,dur});}catch(e){}};
GBG.EV=EV;
/* the explosions: every rocket its own */
RKT.snd=(k,h,s)=>{const two=k==='rkpoint'||k==='rkfour'||k==='rksteer',r=(.95+Math.random()*.1)/Math.sqrt(s);sample(two?'gd-boom2':'gd-boom1',{g:.85*h,rate:k==='rkdrum'?1.5:r});if(k==='rkpoint')sample('props-splash',{g:.3*h,rate:.7,dur:.6});if(k==='rkfour')sample('celebration-popper',{g:.4*h,rate:.8});if(k==='rkshark')sample('gd-chomp',{g:.4*h,rate:.8});if(k==='rkdrum')sample('ck-pops',{g:.35*h,rate:1.1,at:.05,dur:.8});};
/* ---- lasting ones: a loop each, made the first time it's wanted, silent when not ---- */
const LP={};const loop=(n,g,rate)=>{let q=LP[n];const A=g>.002||q?audio():null;if(!A||!q&&g<=.002)return;if(!q){const b=smpLoad(n);if(!b)return;const s=A.createBufferSource(),v=A.createGain();s.buffer=b;s.loop=true;v.gain.value=0;s.connect(v).connect(sfxGain||masterGain);s.start();q=LP[n]={s,v};}
 q.v.gain.setTargetAtTime(g,A.currentTime,.05);q.s.playbackRate.setTargetAtTime(rate,A.currentTime,.05);q.at=performance.now();if(g<=.002&&q.v.gain.value<.002){q.s.stop();q.s.disconnect();q.v.disconnect();delete LP[n];}};
GBG.hum=(id,S,k=1)=>{const sp=id==='lmgsix'&&S?S.spin||0:0;loop('gd-motor',sp>.03?.20*k*Math.min(1,sp*1.6):0,.45+.95*sp);const w=id==='lmgwater'&&S?S.whistle||0:0;loop('gd-whistle',.13*k*w,.94+.10*w);let f=0,v=1;for(const r of RKT.L)if(r.on){const h=typeof hearK==='function'?hearK(r.p,40):1;if(h>f){f=h;v=r.k==='rksteer'?.8:r.k==='rkdrum'?1.5:1.05;}}loop('gd-fly',.20*f,v);};
GBG.names=()=>[...new Set(Object.values(EV).flat().map(e=>e[0]).concat(['gd-boom1','gd-boom2','gd-motor','gd-whistle','gd-fly']))];
}
