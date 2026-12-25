/* The quests under the map: on, not done, then the real last step, and it's ticked off. After pt.js and go.js, on New Home:  QSTS() */
window.QSTS=()=>{const r=renderer.render;renderer.render=()=>{};const o=[],Q=id=>QUESTS.find(q=>q.id===id),keep=JSON.stringify(profile);
const go=(id,pre,f)=>{try{pre();const a=!!Q(id).on(),b=!!Q(id).done();QST.last=[id];QST.tick={};QST.t=0;f();RUNQ(.2);QST.t=0;questTick(.1);const d=!!Q(id).done();o.push(id.padEnd(6)+(a?'shown':'NOT SHOWN')+(b?' ALREADY DONE':'')+(d?' · done':' · NOT DONE')+(QST.tick[id]?' · ticked':' · no tick'));}catch(e){o.push(id+' ERR '+(e.stack||e).toString().slice(0,200));}};
const craft=id=>{const c=RECIPES.find(q=>q.id===id);for(const k in c.need)k==='credits'?state.credits=9e5:profile.res[k]=(profile.res[k]||0)+c.need[k];openCraft();RUNQ(.4);craftShow(id);$('invItemCraft').click();RUNQ(.3);closeInv();RUNQ(.3);};
const P=profile;
go('axe',()=>{P.level=0;P.res.axe=0;},()=>craft('axe'));
go('wood',()=>{P.level=0;P.res.wood=9;},()=>{lootGive({wood:1});});
go('pick',()=>{P.level=1;P.newHome=P.newHome||1;P.res.pickaxe=0;P.res.stone=0;},()=>craft('pickaxe'));
go('eat',()=>{P.qAte=0;P.res.food=3;P.needs.food=30;},()=>{useItem('food');RUNQ(4);if(P.needs.food<60){useItem('food');RUNQ(4);}});
go('drill',()=>{P.res.drill=0;P.drillMade=0;P.story=P.story||{};},()=>craft('drill'));
go('crys',()=>{P.res.drill=1;P.qCrys=0;P.res.crystal=4;},()=>lootGive({crystal:1}));
go('champ',()=>{P.beat={};},()=>bossBeaten('sparta'));go('red',()=>{P.beat={};MZRN.S().best=3;},()=>bossBeaten('maze'));
go('lv10',()=>{P.level=MAXLEVEL-1;},()=>{for(const k of Object.keys(P.res))P.res[k]=Math.max(P.res[k]||0,9999);state.credits=9e6;upgradeRocket();for(let i=0;i<200&&P.level<MAXLEVEL;i++)RUNQ(.25);});
renderer.render=r;return o.join('\n');};'QSTS'
