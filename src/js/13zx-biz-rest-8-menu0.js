/* ---------- the restaurant's own menu card (13zx-biz-rest-8-menu*) ----------
   -menu0 what is on it and what it does (this file) · -menu1 how it is drawn: the six looks, one painter for the page and the world · -menu2 the page #rmcPan where he writes it · -menu3 the card in the world: the board over the till, cards on the tables and in the guests' hands, the chalkboard's list (13n5fe3)
   The user's rule (31 Dec 2026): he makes the menu, and it holds only so many dishes. Guests order only what is on it.
   Saved, one card for each restaurant: profile.rst[world].mc = {d [dishes, in his order], a 1 = he has never touched it, l its look}. S.price stays as it was. S.off (switched off before there was a card) counts only while a is 1: nobody has to do anything after the update.
   a 1: the card looks after itself (auto): what sold best and is dearest, every third one a cheap one, and a dish that hasn't been there to cook for 8 s makes room for one that is. From his first change on it stays as he writes it.
   Places: RMC.cap(S) = 5, up to 12: UP below. More on it than fit (a skill given back): the first ones count, the others wait.
   Sections by themselves: PLATES[id].sec ('s' 'm' 'd' 'k') if a dish says so, else its kind (RSP.own: dessert, drink), else STARTER, else a main.
   What a good card is worth: RMC.mix(S) → {full, secs, price, liked} 0..1 each, four stamps at the foot of the card. Stars: RSL.cardStars(V) (RSC.menu, 13n5f5). Guests: RMC.pull, inside rslWish, so near and far alike: a good mix brings more of them, a card of only dear dishes fewer (their purses).
   Hooks: RSL.can (all he could serve now) → RSL.cardOn(S, those) in 13n5f2 and 13n5f4; RSL.cardIds() = what hints and the supplier go by. Test: tools/restaurant/lot/menu.js, menu_hand.py */
var RMC={SEC:[['s','Starters'],['m','Mains'],['d','Desserts'],['k','Drinks']],MOST:12};
{
const STARTER=new Set(['f_salad','f_ceviche','f_psoup','f_popcorn','f_empanadas','f_patacones','f_humita','f_avotoast','f_chowder']),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),now=()=>performance.now()/1000;
const KD={};RMC.sec=id=>{if(KD[id])return KD[id];const P=PLATES[id];let s=P&&P.sec;if(!s||!RMC.SEC.some(q=>q[0]===s)){let k='dish';try{k=(RSP.own(id)||{}).kind;}catch(e){}s=k==='dessert'?'d':k==='drink'?'k':STARTER.has(id)||/soup|salad|bruschetta|nacho|spring roll|dumpling|guacamole|garlic bread|onion ring/i.test(P&&P.n||'')?'s':'m';}return KD[id]=s;};
RMC.lv=id=>+(/\d/.exec(PLATES[id].skill||'')||[1])[0]||1;
/* ================= how many places ================= */
const gl=k=>S=>!!(S.goal&&S.goal[k]),UP=RMC.UP=[['Food level 2',()=>skillHas('fd2'),1],['Food level 3',()=>skillHas('fd3'),1],['Skill Restaurant',()=>skillHas('k3'),2],['3.5 stars',gl('s35'),1],['4 stars',gl('s4'),1],['4.5 stars',gl('s45'),1]];
RMC.cap=S=>CREATIVE?RMC.MOST:Math.min(RMC.MOST,UP.reduce((n,u)=>n+(u[1](S)?u[2]:0),5));
/* ================= what is on it ================= */
const store=()=>{RSL.sv=RSL.sv||.5;},known=()=>rslMenuAll();
const sold=(S,id)=>S.sold&&S.sold[id]||0;
/* sold best and dearest first */
const rank=(S,L)=>{let a=1,b=1;for(const id of L){a=Math.max(a,sold(S,id));b=Math.max(b,rslWorth(id));}const v=id=>sold(S,id)/a+rslWorth(id)/b+(id===S.hotP?1:0);return L.slice().sort((x,y)=>v(y)-v(x));};
/* two of those, then a cheap one: what he sold before went for all purses too */
const both=(S,L)=>{const R_=rank(S,L),b=cut(),out=[];while(R_.length){const i=out.length%3===2?R_.findIndex(id=>RMC.band(id,b)===0):0;out.push(R_.splice(Math.max(0,i),1)[0]);}return out;};
const GONE=new WeakMap();
/* the untouched card: can = what could be served now */
function auto(S,C,can){const n=RMC.cap(S),K=new Set(known().filter(id=>!S.off[id])),on=new Set(can),d=C.d.filter((id,i,A)=>K.has(id)&&A.indexOf(id)===i),free=()=>both(S,can.filter(id=>K.has(id)&&!d.includes(id)));
  if(d.length>n){const keep=new Set(both(S,d).sort((x,y)=>on.has(y)-on.has(x)).slice(0,n));for(let i=d.length-1;i>=0;i--)if(!keep.has(d[i]))d.splice(i,1);}
  let F=null;while(d.length<n&&(F=F||free()).length)d.push(F.shift());
  if(can.length){const G=GONE.get(S)||GONE.set(S,{}).get(S),t=now(),bare=!d.some(id=>on.has(id));for(const id of d)if(on.has(id))delete G[id];else if(G[id]==null)G[id]=t;const L=d.filter(id=>G[id]!=null&&(bare||t-G[id]>8)&&id!==S.hotP);if(L.length&&(F=F||free()).length)for(const id of rank(S,L).reverse()){if(!F.length)break;d[d.indexOf(id)]=F.shift();delete G[id];}}
  if(d.length<n)for(const id of both(S,[...K].filter(id=>!d.includes(id))).slice(0,n-d.length))d.push(id);
  if(d.join()!==C.d.join()){C.d=d;store();}}
/* its record; the first time it's made out of what was sold before */
RMC.of=(S,can)=>{let C=S.mc;if(!C||!Array.isArray(C.d)){C=S.mc={d:[],a:1,l:'plain'};if(!can)can=S===here_()&&RSL.V&&RSL.ready?RSL.can(RSL.V):[];}if(C.a&&can)auto(S,C,can);return C;};
const here_=()=>profile.rst&&profile.rst[here()];
RMC.list=(S=rslSave())=>{const C=RMC.of(S),K=new Set(known());return C.d.filter(id=>PLATES[id]&&K.has(id)).slice(0,RMC.cap(S));};
const CAN=new WeakMap();RSL.cardOn=(S,can)=>{RMC.of(S,can);if(can.length){const F=food(can);CAN.set(S,F.reduce((a,id)=>a+rslWorth(id),0)/F.length);}const on=new Set(RMC.list(S));return can.filter(id=>on.has(id));};
/* what hints and the supplier think of: his card once he has written one */
RSL.cardIds=()=>{const S=here_();if(!S)return known();const C=RMC.of(S),L=C.a?[]:RMC.list(S);return L.length?L:known();};
/* ---- his own changes ---- */
const mine=S=>{const C=RMC.of(S);if(C.a){C.d=RMC.list(S);C.a=0;}store();RSL.ct=0;return C;};
/* true, or false: it's full. at = before which dish */
RMC.put=(id,at=null,S=rslSave())=>{const C=mine(S),L=RMC.list(S),i=C.d.indexOf(id);if(i<0&&L.length>=RMC.cap(S))return false;if(i>=0)C.d.splice(i,1);const j=at&&at!==id?C.d.indexOf(at):-1;if(j>=0)C.d.splice(j,0,id);else C.d.splice(i<0?L.length:C.d.length,0,id);delete S.off[id];return true;};
RMC.take=(id,S=rslSave())=>{const C=mine(S);C.d=C.d.filter(q=>q!==id);if(S.hotP===id)delete S.hotP;};
RMC.clear=(S=rslSave())=>{mine(S).d=[];delete S.hotP;};
RMC.look=(l,S=rslSave())=>{RMC.of(S).l=l;store();};
RMC.hot=(id,S=rslSave())=>{if(!RMC.list(S).includes(id)&&!RMC.put(id,null,S)){toast('The menu is full');return false;}S.hotP=S.day.hot=id;store();return true;};
/* ================= a good card ================= */
/* dishes somebody comes for: the regulars (13n5f5) and the people of the planets he has been to (13n5f9), and what was wished for in vain */
let LK=null,LT=-99;RMC.liked=(S=rslSave())=>{if(LK&&LK.S===S&&now()-LT<3)return LK.L;const L=new Set(),st=rslStars(S);for(const q of RSL_REG)if(q.at<=st)L.add(q.d);try{for(const w of RSL.fromWorlds())for(const id of PLG[w].d||[])L.add(id);}catch(e){}for(const D of[S.day,S.yest])for(const k in D&&D.wi||{})if(PLATES[k])L.add(k);LK={S,L};LT=now();return L;};
const cut=()=>{const W=known().map(rslWorth),a=Math.min(...W),b=Math.max(...W);return[a+(b-a)/3,a+(b-a)*2/3];};
RMC.band=(id,C=cut())=>{const w=rslWorth(id);return w<C[0]?0:w<C[1]?1:2;};
const kinds=(L,f)=>new Set(L.map(f)).size;
RMC.mix=(S=rslSave(),L=RMC.list(S))=>{const K=known(),n=RMC.cap(S);if(!L.length||!K.length)return{full:0,secs:0,price:0,liked:0};const C=cut(),lk=RMC.liked(S),b=id=>RMC.band(id,C),of=Math.min(3,K.filter(id=>lk.has(id)).length);
  return{full:cl(L.length/Math.min(n,K.length)),secs:cl(kinds(L,RMC.sec)/Math.min(3,kinds(K,RMC.sec))),price:cl(kinds(L,b)/kinds(K,b)),liked:of?cl(L.filter(id=>lk.has(id)).length/of):1};};
const good=m=>(m.secs+m.price+m.liked)/3;
RSL.cardStars=V=>{if(V.bare)return 0;const S=rslSave(),m=RMC.mix(S,V.menu.filter(id=>PLATES[id]));return m.full*(.62+.38*good(m));};
/* the purse: a guest spends about what he always has, so on a dear card he takes the cheaper dishes: chosen with worth^-k, k such that the average is that of all he could serve now (at most of all he can cook; away the same). Only dear ones on it: no k is enough, and fewer guests come */
let PK='',PV=null;const purse=(S,M)=>{M=food(M);const K=food(known()),A=CAN.get(S),s=M.join()+K.length+'|'+(A||0);if(s===PK)return PV;const av=(L,k)=>{let a=0,b=0;for(const id of L){const w=rslWorth(id),q=Math.pow(w,-k);a+=w*q;b+=q;}return a/b;},a=Math.min(av(K,0),A||1e9)*RMC.SPEND;let l=0,h=3;if(av(M,0)<=a)h=0;else if(av(M,h)>a)l=h;else for(let i=0;i<14;i++){const m=(l+h)/2;av(M,m)>a?l=m:h=m;}PK=s;return PV={k:h,over:av(M,h)/a};};
/* a drink goes with a meal and costs little: it doesn't count in his purse, and nobody comes for a drink alone while there's food */
const food=L=>{const Q=L.filter(id=>RMC.sec(id)!=='k');return Q.length?Q:L;};RMC.one=(S,L,all=L)=>{if(L.some(id=>RMC.sec(id)!=='k'))L=food(L);if(L.length<2)return L[0];const k=purse(S,all).k;if(!k)return pick(L);const W=L.map(id=>Math.pow(rslWorth(id),-k));let r=Math.random()*W.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((r-=W[i])<0)return L[i];return L[L.length-1];};
{const w0=rsWant;rsWant=function(V,N){if(V===RSL.V&&!V.pick)V.pick=L=>{const o=L[0]&&L[0].id,I=o?L.map(m=>m.id):L,id=RMC.one(rslSave(),I,V.menu);return o?L.find(m=>m.id===id):id;};return w0(V,N);};}
/* how many come: M = what can be had */
RMC.pull=(S,M)=>{if(!M.length)return 1;const m=RMC.mix(S,M),o=purse(S,M).over;return cl(Math.pow(1/Math.max(1,o),RMC.PURSE),.35,1)*(.88+.04*m.full+.13*good(m));};RMC.PURSE=2.2;RMC.SPEND=1.06;/* the same for a full house (13n5f4): what a table or the crew can take in an hour */RMC.dear=(S,M)=>M.length?Math.pow(1/Math.max(1,purse(S,M).over),.8):1;
{const w0=rslWish;rslWish=(S,M)=>w0(S,M)*RMC.pull(S,M);}
/* "Fill for me": what can be cooked, first one of every section and of every price, two that are liked, then the dearest and best sold */
RMC.fill=(S=rslSave())=>{const C=mine(S),n=RMC.cap(S),can=new Set(RSL.V&&RSL.ready?RSL.can(RSL.V):known()),K=known(),lk=RMC.liked(S),b=cut(),R_=rank(S,K),d=[],L=R_.filter(id=>can.has(id)).concat(R_.filter(id=>!can.has(id)&&!RSL.stMiss(id)),R_.filter(id=>!can.has(id)&&RSL.stMiss(id)));
  while(d.length<n&&L.length){const A=new Set(d.map(RMC.sec)),B=new Set(d.map(id=>RMC.band(id,b))),l=d.filter(id=>lk.has(id)).length;let q=0,v=-1e9;L.forEach((id,i)=>{const k=(can.has(id)?6:0)+(A.size<3&&!A.has(RMC.sec(id))?2.2:0)+(B.has(RMC.band(id,b))?0:1.6)+(l<3&&lk.has(id)?1:0)-i*2/L.length;if(k>v){v=k;q=i;}});d.push(L.splice(q,1)[0]);}
  C.d=RMC.SEC.flatMap(s=>rank(S,d.filter(id=>RMC.sec(id)===s[0])));if(S.hotP&&!C.d.includes(S.hotP))delete S.hotP;return C.d.length;};
/* ================= the dish of the day stands on the card ================= */
RSL.hot=(S=rslSave())=>{const L=RMC.list(S),D=S.day;if(S.hotP&&L.includes(S.hotP))return D.hot=S.hotP;if(D.hot&&L.includes(D.hot))return D.hot;const Q=L.filter(id=>!S.yest||id!==S.yest.hot);if(L.length<3||!Q.length){delete D.hot;return null;}return D.hot=pick(Q);};
/* new places since he last looked: [text, how many] */
RMC.next=S=>CREATIVE?[]:UP.filter(u=>!u[1](S)).map(u=>[u[0],u[2]]);
/* stations and stock of one dish, as in the books */
RMC.stat=(id,S,Q)=>{const V=RSL.V,r=Q.RD[id]||0,n=r||Q.st.has(KC_OF[id])||Q.st.has(id)?rslCan(id):-1;return{n,r,t:n<0?{oven:'Needs an oven',micro:'Needs a microwave',counter:'Needs a worktop'}[KC_OF[id]]:n<1?S.staff.cook>0&&!CREATIVE&&(profile.res[id]>0||Object.keys(PLATES[id].need).every(k=>bagN(k)>=PLATES[id].need[k]))?'In your bag, not the fridge':RSL.noFood?RSL.noFood(id):'No ingredients':r?r+' ready':n>98?'Can be made':n+(n===1?' portion':' portions')};};
RMC.stock=()=>({RD:rslPlates(),st:new Set(RSL.V.cook.flatMap(c=>c.only?[...c.only]:[c.st]))});
}
