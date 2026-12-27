/* ---------- the other players' restaurants, hotels, zoos and the park, with you as their guest (13cp4) ----------
   · NPL.eat(p, g): a plate off his menu. You sit down at the nearest free table, it stands in front of you, and you eat it as any other (12v4: needs, health, bonus). Got up before the last bite: the plate goes back and so does the money, so nobody carries dishes away (13cp3 says why).
   · NPL.night(p) ₵ a night; the beds with rec.npb are for rent. The window is the game's own (hsAsk, 12q61: until a full hour), with the price in it; it is paid when you lie down.
   · NPL.ticket(p) ₵, good for the whole day (NPL.has): with it you may feed the animals (one of the food they eat, NPL.price of it); each animal once a day gives a little comfort.
   · NPL.ride(p, type) ₵ a ride; the ride itself is 13zy-use-rides'.
   All paid through NPL.pay. What the right click does with what: NPL.act in 13zzz-players-use.js. */
{
const day=()=>Math.floor(Date.now()/864e5);
NPL.pay=(p,c,say)=>{if(!crFree()&&(state.credits||0)<c){toast(`Not enough credits · that costs ₵${fmt(c)}`);return false;}if(!crFree())state.credits-=c;save();try{const e=$('credits');if(e&&!crFree())e.textContent='₵ '+fmt(state.credits);sample('props-shop-bell',{g:.26});sample('ck-clink',{g:.2,rate:1.5,at:.1});}catch(e){}if(say)toast(`${say} · ₵${fmt(c)}`,true);return true;};
/* ================= a meal ================= */
let ORD=null;
/* the nearest free chair of his place, as sofaSeatAt gives it */
const seatOf=(key,rec)=>{const o=objs.items.get(key),E=stySeat(rec);if(!o)return null;if(!E)return{key,k:0,x:0,y:CHAIR_SIT_Y,zo:-.11,o};const s=rec.sz||1,[x,z,t=0]=E.at[0];return{key,k:0,x:x*s+Math.sin(t)*.02,y:Math.max(0,E.h*s-(E.soft?.47:.40)),zo:z*s+Math.cos(t)*.02-.13,a:t,o,st:{...E,sh:E.sh??E.h*s}};};
const chair=p=>{const O=NPL.live.get(p.id);if(!O||!fp)return null;const me=fp.p.clone().multiplyScalar(R+(fp.y||0)+.5);let b=null,bd=7;for(const k in O.P.R.items){const r=O.P.R.items[k],o=r.type==='chair'&&objs.items.get(k);if(!o||NPL.sits&&NPL.sits(k))continue;const d=o.getWorldPosition(new V3()).distanceTo(me);if(d<bd){bd=d;b=[k,r];}}return b&&seatOf(...b);};
NPL.eat=(p,g)=>{if(!fp||ORD||VIT.use||fp.hs)return;if(NPL.left(p,g)<1)return toast('Sold out');const P=PLATES[g.k],c=NPL.cost(p,g);if(needs().food>=99&&buffOn(P.buff))return toast('You\'re full',true);if(!crFree()&&(state.credits||0)<c)return toast(`Not enough credits · that costs ₵${fmt(c)}`);
 mshopClose();if(!fp.sit){const s=chair(p);if(s)sofaSit(s);}profile.res[g.k]=(profile.res[g.k]||0)+1;useItem(g.k);const X=VIT.use;if(!X||X.k!==g.k){profile.res[g.k]--;return;}if(!NPL.pay(p,c,P.n)){VIT.use=null;profile.res[g.k]--;return;}NPL.took(p,g,1);ORD={X,p,g,c};if(NPL.said)NPL.said(p,'meal');};
NPL.eating=()=>!!ORD;
NPL.ticks.push(()=>{if(!ORD)return;const{X,p,g,c}=ORD;if(X.done){ORD=null;return;}if(VIT.use===X)return;ORD=null;profile.res[g.k]=Math.max(0,(profile.res[g.k]||0)-1);NPL.took(p,g,-1);if(!crFree())state.credits+=c;save();saveProfile();try{hotSig='';renderHot();renderInv();}catch(e){}toast(`${PLATES[g.k].n} went back · +₵${fmt(c)}`);});
/* ================= a night ================= */
NPL.night=p=>Math.ceil(p.m*(60+8*p.lv));
NPL.bed=(p,o,key)=>{const c=NPL.night(p);hsAsk(o,key);const el=$('sleepBox'),g=$('slG');if(!el||el.hidden||!g||!g.onclick)return;const f=g.onclick,t=el.querySelector('.slH b');if(t)t.textContent=p.sh;const n=document.createElement('span');n.className='slN';n.innerHTML=`A night <b>₵${fmt(c)}</b>`;el.querySelector('.slH').append(n);
 g.onclick=e=>{if(!NPL.pay(p,c,p.sh))return;f.call(g,e);if(NPL.said)NPL.said(p,'night');};};
/* ================= the zoo ================= */
NPL.ticket=p=>Math.ceil(p.m*4*p.lv);
const V=p=>{const r=NPL.rec(p);if(r.vd!==day()){r.vd=day();r.tk=0;r.fd={};}return r;};
NPL.has=p=>!!V(p).tk;NPL.enter=p=>{if(V(p).tk)return;if(!NPL.pay(p,NPL.ticket(p),'Ticket'))return;V(p).tk=1;needAdd('cozy',15);needPop(['cozy']);saveProfile();if(NPL.said)NPL.said(p,'ticket');};
/* what each of them eats */
const EATS={chicken:'fcorn',cow:'fwheat',bull:'fwheat',turkey:'fcorn',bgllama:'fcarrot',bgcapy:'flettuce',bgbirds:'fapple',mgzoo:'ffish',lufly:'fhoney',gorb:'fprawn',plterr:'flettuce'};
NPL.beast=t=>EATS[t]||null;NPL.feedP=(p,t)=>NPL.price(p,EATS[t]);
NPL.feed=(p,q)=>{const t=q.r.type,k=EATS[t];if(!V(p).tk)return NPL.enter(p);if(!NPL.pay(p,NPL.feedP(p,t),nameOf(k)))return;const F=V(p).fd;if(!F[q.k]){F[q.k]=1;needAdd('cozy',4);needPop(['cozy']);}saveProfile();usePuff('#ffd98a');const P=POKE[t];if(P&&P[2])for(const[n,x]of P[2])try{sample(n,{...x});}catch(e){}pokeGo({...q,P:['',['bgllama','bgcapy','bgbirds','mgzoo','lufly','gorb','plterr'].includes(t)?'jelly':'hop',[]]});if(NPL.said)NPL.said(p,'feed');};
/* ================= the park ================= */
const RIDE={bgwheel:60,bgcarou:35};NPL.rides=RIDE;NPL.ride=(p,t)=>Math.ceil(p.m*(RIDE[t]||30));
NPL.board=(p,q)=>{const c=NPL.ride(p,q.r.type);if(!crFree()&&(state.credits||0)<c)return toast(`Not enough credits · that costs ₵${fmt(c)}`);POKE[q.r.type][3](q);if(!RID)return;NPL.pay(p,c,ITEM_BY[q.r.type].name);needAdd('cozy',6);needPop(['cozy']);if(NPL.said)NPL.said(p,'ride');};
}
