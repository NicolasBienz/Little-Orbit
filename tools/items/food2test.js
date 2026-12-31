/* F2TEST(): eats each of the 24 dishes (13zx-food2-*) the way a click does, checks what it filled and which buff came, then measures every new buff against none. [] in `bad` is right.
   sh tools/items/r.sh file tools/items/food2test.js, then eval 'F2TEST()' */
window.F2TEST=()=>{const bad=[],m={},P=FOOD2.P,keep=JSON.stringify([profile.buffs||{},profile.res,profile.needs||null,profile.hp,profile.xp||0]),c0=CREATIVE,pv=profile.piv;
 const only=id=>{for(const k in buffTimed())delete buffTimed()[k];if(id)buffTimed()[id]=300;};
 for(const id in P){only();profile.res[id]=1;const n=needs();n.food=n.rest=n.cozy=10;const f0=n.food;if(!useItem(id)||!VIT.use){bad.push(id+" not eaten");continue;}for(let i=0;i<400&&VIT.use;i++)useTick(.05);
  if(VIT.use)bad.push(id+' never ends');if((profile.res[id]||0)!==0)bad.push(id+' still there');if(!(needs().food>f0))bad.push(id+' fills nothing');
  const b=Object.keys(buffTimed()).join();if(b!==(P[id].buff||''))bad.push(id+' buff '+b);if((P[id].skill==='fd3')!==!!P[id].buff)bad.push(id+' level/buff');if(!craftStat({id}).length)bad.push(id+' no numbers');}
 const both=(id,f)=>{only();const a=f();only(id);const b=f();only();return[+a.toFixed(3),+b.toFixed(3)];};
 for(const id of new Set(Object.values(P).map(p=>p.buff).filter(Boolean))){const B=BUFFS[id];
  if(B.sta)m.sta=both(id,()=>{NEED.st=staMax();staUse(30);return staMax()-NEED.st;});
  if(B.air)m.air=both(id,()=>{oxTick(.001);return OX_LUNG;});
  if(B.regen)m.regen=both(id,()=>{profile.hp=20;VIT.calm=9;for(let i=0;i<40;i++)hpTick(.05);return profile.hp-20;});
  if(B.need)m.need=both(id,()=>{needs().food=80;for(let i=0;i<400;i++)needTick(.25);return 80-needs().food;});
  if(B.xp)m.xp=both(id,()=>{const x=profile.xp||0;for(let i=0;i<200;i++)xpGain(10);return(profile.xp-x)/200;});}
 only();oxTick(.001);
 for(const k in m)if(Math.abs(m[k][0]-m[k][1])<1e-3)bad.push('buff '+k+' does nothing');
 const[bf,rs,nd,hp,xp]=JSON.parse(keep);profile.buffs=bf;profile.res=rs;if(nd)profile.needs=nd;profile.hp=hp;profile.xp=xp;return JSON.stringify({dishes:Object.keys(P).length,bad,m});};'F2TEST'
