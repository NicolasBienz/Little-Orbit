/* ---------- the diner while he's somewhere else (13n5f4) ----------
   The user's rule: it earns as long as he's playing, he needn't be on that planet. While he's there it's all acted out (13n5f2); anywhere else, in flight too, only the numbers run (awTick): how many guests a minute (awRate: stars and prices, the seats, how many workers), and each one is served a ready plate from
   the diner's fridges, or one made from what is in them (that takes a cook), pays its price and leaves a tip. The same fridges, prices and numbers (profile.rst[world]) as when he's there; nothing left = nothing earned. Without him it takes a cashier, a waiter and a dishwasher.
   Not while the game is closed, and a pause of the page counts for at most a second. The rates were measured on the acted-out one: tools/restaurant/lot/away.js compares them. */
var rslAwayNeeds,awTick,awRate;
{
rslAwayNeeds=S=>{const L=[];for(const[r,n]of[['cashier','a cashier'],['waiter','a waiter'],['dish','a dishwasher']])if(!(S.staff&&S.staff[r]>0))L.push(n);return L;};
/* what he could sell there now */
function card(S){const M=S.staff.cook>0?RSL.larder(S):{},P=rslPlates(S,null),st=new Set(S.k.st),L=[];for(const id of rslMenuAll())if((P[id]||0)>0||S.staff.cook>0&&(st.has(KC_OF[id])||st.has(id))&&RSL.poss(id,M)>0)L.push(id);return{L:RSL.cardOn(S,L),P};}
/* guests a second */
awRate=(S,L)=>{const w=rslWish(S,L);if(!w)return 0;const crew=(S.staff.cook>1?1:0)+(S.staff.waiter>1?1:0);const tr=RSL_ROLES.reduce((a,r)=>a+(S.staff[r]>0?BRC.wk(r)-1:0),0)/RSL_ROLES.length,dr=RMC.dear(S,L);return Math.min(w*Math.sqrt(rslKnown(S))/(43+(5-rslStars(S))*5),dr*S.k.seats/140,dr*[2.6,2.8,3][crew]*(1+tr*.6)/60);};
function one(S,w){const{L,P}=card(S);if(!L.length)return false;const D=S.day,h0=RSL.hot(S),id=h0&&L.includes(h0)&&Math.random()<.2?h0:RMC.one(S,L);if((P[id]||0)>0?!RSL.takePlate(S,id,null):!RSL.take(S,id,KCB.SET))return false;if(!((P[id]||0)>0)&&!CREATIVE)RSL.putAway(S,id,KCB.SET-1);D.guests++;D.served++;S.tot.served++;RSL.sold(S,[id]);const p=rslPrice(id,S),h=Math.min(1,rslStars(S)/5.4+(Math.random()-.5)*.2);RSL.pay(null,p,'order',S);if(h>.58)RSL.pay(null,p*(.08+(h-.58)*.55)*RSL.dishTip(S,[id]),'tip',S);return true;}
const T={},SV={t:0,n:0};
awTick=dt=>{if(!RST_LOT||!profile.rst||intro)return;dt=Math.min(1,dt);for(const w of['home','nhome','store']){const S0=profile.rst[w];if(!S0||!S0.open||!S0.k||RSL.on&&RSL.w===w||w==='home'&&profile.homeBoom)continue;/* he's there and it's about to start */if(here()===w&&!flight)continue;const S=rslSave(w),a=T[w]||(T[w]={c:0,r:0,g:0});if(rslAwayNeeds(S).length)continue;
    if((a.c-=dt)<=0){a.c=2;const L=card(S).L;a.r=awRate(S,L);if(L.length)a.out=0;else if(!a.out){a.out=1;toast('Restaurant: nothing left to serve');}}
    a.g+=dt*a.r*(.6+.8*Math.random());while(a.g>=1){a.g--;if(one(S,w))SV.n=1;else{a.c=0;break;}}}
  if(SV.n&&(SV.t+=dt)>5){SV.t=SV.n=0;saveProfile();}};
{const b0=bolTick;let err=0;bolTick=function(dt){b0(dt);try{awTick(dt);}catch(e){if(!err){err=1;console.error('diner away',e);}}};}
}
