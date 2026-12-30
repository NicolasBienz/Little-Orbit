/* Armour belongs to the class (13zy-class-5armor). After tools/worlds/go.js and AHOME(), in a page of its own (tools/weapons/armor.sh does it all):
   ASET(suit)       a class with a mace, two potions and this suit; the mace and an Atlas of suits in the weapon room (ASET.room=0: no weapon room, all in the bag)
   AHOME()          a grown-up game on New Home, before all else
   AUP(dest)        up there for real: into the rocket, launchTo, the class screen, its Go button, the flight, the landing
   ABACK()          home by the rocket       AFAINT() knocked out, until he is on his feet again
   ACNT()           how many of every suit there are in bag + weapon room + class, what he wears, health
   ANUM()           with every suit: most health, what blows of 6, 20 and 34 cost, running, jumping, a mace's blow */
(()=>{const quiet=f=>{const r=renderer.render,c=composer.render;renderer.render=()=>{};composer.render=()=>{};try{return f();}finally{renderer.render=r;composer.render=c;}};
window.ACNT=()=>{const o={};for(const k in ARMORS){const c=profile.clOn||{};o[k]=(profile.res[k]||0)+(profile.wr&&profile.wr.s&&profile.wr.s[k]||0)+(c.hid&&c.hid[k]||0);}return JSON.stringify({at:here(),worn:profile.armor||null,hp:Math.round(profile.hp),max:hpMax(),n:Object.values(o).join(),buff:buffList().some(b=>b.id==='armor')});};
/* a grown-up game: a new home, a rocket, every planet open. Once a page */
window.AHOME=()=>quiet(()=>{profile.introDone=1;profile.homeBoom=1;profile.level=20;profile.story=STORY_WORLDS.map(w=>w.id);if(!WORLDS.nhome)createNewHome({name:'Test',size:40,water:20});return GOTO('nhome');});
/* the world he has just landed on isn't unpacked yet: the door is held */const held=()=>{for(let i=0;i<900&&landHeld();i++)STEP(1,.05);};
window.ASET=(k,o={})=>{profile.introDone=1;for(const w of WPN.ids)profile.res[w]=0;for(const a in ARMORS)profile.res[a]=1;profile.res.mace=1;profile.res.potion=3;const room=ASET.room!==0;profile.wr=room?{w:here(),s:{}}:null;if(room){WRM.tick=()=>{};wrmPut('mace');wrmPut('potion');for(const a of['arrobot','arknight'])wrmPut(a);}
 profile.cl={s:0,L:[{n:'Class 1',w:['mace',null,null],i:[['potion',2]],ar:k||null},{n:'Class 2',w:[null,null,null],i:[],ar:'arstone'}]};profile.hp=hpMax();saveProfile();return ACNT();};
const fly=(d,click)=>quiet(()=>{held();if(!rkInside)enterRocketNow();STEP(40,.05);RI.seat='pilot';STEP(3,.05);const a=launchTo(d);if(click){const b=document.querySelector('#clsPan [data-a=go]');if(!b)return'no class screen';b.click();}for(let i=0;i<400&&!flight;i++)STEP(1,.05);const f=!!flight;for(let i=0;i<2400&&flight;i++)STEP(1,.0333);STEP(20,.05);return a+' '+f+' '+ACNT();});
window.AUP=d=>fly(d,1);window.ABACK=(d='nhome')=>fly(d,0);
window.AFAINT=()=>quiet(()=>{held();if(rkInside)exitRocket();STEP(30,.05);VIT.inv=0;for(let i=0;i<8&&!VIT.down;i++){VIT.inv=0;hurt(900);STEP(1,.05);}const d=!!VIT.down;for(let i=0;i<200&&VIT.down;i++)STEP(1,.05);STEP(4,.05);return'down '+d+' '+ACNT();});
window.ANUM=()=>{held();const o={};for(const k of[null,...Object.keys(ARMORS)]){if(k&&!suitN(k))profile.res[k]=1;held();if(rkInside)exitRocket();profile.buffs={};profile.clOn.ar=k;CLAS.suitSync();const m=hpMax();profile.hp=m;const L=[];for(const d of[6,20,34]){VIT.inv=0;VIT.down=null;const h=hpNow();hurt(d);L.push(h-profile.hp);}const r0=NEED.run;NEED.run=1;const run=buffMul('speed');NEED.run=r0;const a={dmg:10,id:'mace'};try{WPN.hurt({},a);}catch(e){}o[k]=[m,L.join(),run,buffMul('jump'),a.dmg];}profile.hp=hpMax();VIT.down=null;return JSON.stringify(o);};
return'ASET AUP ABACK AFAINT ACNT ANUM';})()
