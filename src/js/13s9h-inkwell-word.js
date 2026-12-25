/* ---------- Inkwell: the word on the street (13s9h) ----------
   What there is to do in town, told by the people in it. Slim: “What goes on in this town?” = four things you haven't heard of yet, you choose. Everybody else, once a day: “What’s the word?” = one more.
   W = [{id, n title, at place, who they'd rather hear it from (or nobody in particular), r from this rank, on() worth telling now, s what they say}]. What you've been told has a mark until you've been there (within 6 m); being there pays half a minute's points, once.
   Saved: S.wd = {id: 1 told, 2 been there}, S.wdn = the one that's marked. New in town = a row here. */
{const S=()=>INR.S(),wd=()=>S().wd||(S().wd={});
const W=INR.word=[
 {id:'hat',n:'Mr Hemm’s other hats',at:'tailor',who:['slim','vera'],on:()=>(S().hats||[]).length<2,s:'You’re only ever one person here until you see Mr Hemm. He sells hats. The rest comes with the hat.'},
 {id:'home',n:'Your own front door',at:'office',on:()=>!!S().role,s:'There’s an office with your name on the glass. A bed, a desk, letters behind the door. Somebody’s been paying the rent. Don’t ask.'},
 {id:'song',n:'Vera sings at the Wet Quill',at:'bar',who:['moe','fingers','slim'],s:'Go and sit in the Wet Quill after dark. Vera sings. People who hate each other share a table for it.'},
 {id:'pie',n:'Dot’s counter',at:'diner',who:['sarge','punch'],s:'Dot’s Diner. Hot meals, coffee, pie. And everybody in this town has one thing they can’t say no to. Dot sells two of them.'},
 {id:'tram',n:'The train round the town',at:'platform',who:['punch','key'],s:'The train goes all the way round, over the roofs. Costs nothing. Best seat in Inkwell when it rains.'},
 {id:'clock',n:'Uncle Tick’s long clock',at:'pawn',who:['tick','quill','newsie'],s:'Uncle Tick’s long clock has never told the time. I saw a fellow go up to it once, put his hand on it, and then there was no fellow.'},
 {id:'show',n:'The Reel Theatre',at:'theatre',who:['reel','plume','key'],s:'There’s a show at the theatre most nights. Sit in row C. In row B Rex can see you yawn.'},
 {id:'quay',n:'The end of the pier',at:'quay',who:['bilge','toll'],s:'Walk out on the pier. There’s a light at the end, and it’s the only thing in this town that looks further than the next corner.'},
 {id:'bells',n:'Up the bell tower',at:'church',who:['toll','snap'],s:'You can climb Saint Serif’s. From up there it all looks like somebody drew it.'},
 {id:'film',n:'Five tins of film',at:'theatre',r:2,who:['reel','newsie'],on:()=>wd().clock===2,s:'Five tins of film went missing years ago. The bar, the platform, the bell tower, the theatre, the pier: that’s where they last had them. There’s a very small cinema that would like them back.'},
 {id:'roofs',n:'The Magpie',at:'police',r:2,who:['grubb','sarge','newsie'],s:'Somebody runs over the roofs at night with other people’s spoons. The inspector’s men won’t go up. The inspector would love somebody who would.'},
 {id:'hill',n:'Plume Hill',at:'manor',r:2,who:['quill','hemm'],s:'Madame Plume lets people look at her pictures. If they look long enough she forgives them their shoes.'},
 {id:'blot',n:'Mr Blot’s business',at:'alley2',r:3,who:['tick','moe'],s:'Mr Blot has a table in Smudge Alley. He makes records. He makes other things too. The records are good.'},
 {id:'page',n:'The blank page',at:'page',r:3,who:['column','toll','snap'],s:'Go far enough and the streets stop. Not a wall. Just white. Nobody’s drawn it yet. People go and look at it when they can’t sleep.'}];
const left=()=>W.filter(w=>!wd()[w.id]&&(w.r||1)<=INR.rank()&&(!w.on||w.on())),by=id=>W.find(w=>w.id===id);
const tell=(id,w)=>{const s=S();wd()[w.id]=1;s.wdn=w.id;INR.P(id).wd=INR.day();INR.trust(id,1);INR.save();INR.say(id,w.s,[['I’ll have a look',()=>toast(w.n+' · '+INR.pl(w.at),true)]]);};
INR.extra.push(id=>{if(!INR.role())return null;const L=left();if(!L.length)return null;if(id==='slim')return[['“What goes on in this town?”',()=>INR.say('slim','!sly More than you’d think. Less than they say.',[...L.slice(0,4).map(w=>[w.n,()=>tell('slim',w)]),['Never mind',()=>INR.menu('slim','…')]])]];
 const p=INR.P(id);if(p.wd===INR.day()||(p.n||0)<1||p.t<-20)return null;const at=INR_CAST[id].at,A=L.filter(w=>w.at!==at||w.who?.includes(id)),w=A.find(w=>w.who?.includes(id))||A.find(w=>!w.who)||A[(INR.day()+id.length)%Math.max(1,A.length)];return w?[['“What’s the word?”',()=>tell(id,w)]]:null;});
let t=0;INR.tick.push(dt=>{const s=S();if((t+=dt)<.5||!s.wdn||!fp)return;t=0;const w=by(s.wdn);if(!w){delete s.wdn;return;}/* wherever you wander: everything you've been told about counts */const me=INR.eye();for(const q of W)if(wd()[q.id]===1&&INR.at(q.at).distanceTo(me)<6.5){wd()[q.id]=2;if(s.wdn===q.id)delete s.wdn;const x=PW.fair('noir',.5);PW.pts('noir',x.pts);toast(q.n,true);try{sample('props-page-turn',{g:.35,rate:1.2});}catch(e){}INR.save();}});
/* the mark goes away while there's a job that leads somewhere: that comes first */
PW.mark('noir',()=>{const s=S(),w=s.wdn&&INR.on()&&!dlg&&!INR.T&&!INR.busy()&&by(s.wdn);if(!w)return[];const g=INR.roles[INR.role()]?.goal?.();if(g&&g[2]&&INR.role()==='detective'&&s.cs)return[];const p=INR.at(w.at);return[{at:p.clone().addScaledVector(p.clone().normalize(),2.4),ic:INR.ic('ask',22),edge:1,c:'#b9b5ac',far:400}];});
}
