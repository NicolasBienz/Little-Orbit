/* The bot (bot.js first) learns the store: ststock sttill stadvise stwindow stboss, with stsale and stmonkey. Also for bot-keys.js. */
(()=>{const D=BHM.D,best=M=>M.slice().sort((a,b)=>(b.hurry||0)-(a.hurry||0))[0];
const stock=(S,M)=>{const x=S.x,L=BHM.st.mine(S),mk=M.find(m=>m.mk);if(mk)return mk;const bad=M.find(m=>m.bin);if(bad)return bad;const cr=M.filter(m=>m.d);const need=c=>3-BHM.q[c.d];if(L.length){const s=M.filter(m=>m.st).sort((a,b)=>BHM.q[a.st]-BHM.q[b.st])[0];if(s&&!(cr.length&&BHS.near(cr[0].p,6)))return s;}if(cr.length)return cr.sort((a,b)=>need(b.d)-need(a.d)||(b.hurry||0)-(a.hurry||0))[0];return null;};
BBOT.ststock=stock;
BBOT.sttillTick=(S,dt,skill)=>{const x=S.x,T=BHM.tl;if(!x.at){T.sit(S);return true;}const N=x.cur;x.bt=(x.bt||0)-dt;if(!N||N.done||N.wt<1||x.bt>0)return true;x.bt=.8;if(N.tst==='pack'){const L=N.gs.map((g,i)=>i).filter(i=>!N.bag.includes(i)).sort((a,b)=>N.gs[b].w-N.gs[a].w);T.put(S,Math.random()<skill?L[0]:L[L.length-1]);}else{const d=N.pay-T.sum(N)-N.chg;T.coin(S,[20,10,5,2,1].find(c=>c<=d)||20);}return true;};
const pk=(S,g)=>{if(!S.x.pk)return false;S.x.pt=(S.x.pt||0)+1;if(S.x.pt<16)return true;S.x.pt=0;const L=BHM.goods.filter(q=>q.d===S.x.pk),i=L.findIndex(q=>g(q));const c=i<0?'KeyS':'Digit'+(i+1);S.def.key(S,c);return true;};
const want=S=>S.x.A.filter(a=>a.st==='told'&&!S.x.H.includes(a.g)).sort((a,b)=>b.t/b.pat-a.t/a.pat);
BBOT.stadviseTick=(S,dt)=>pk(S,q=>want(S).some(a=>a.g===q));
const adv=(S,M)=>{const x=S.x,hand=M.filter(m=>m.ad&&m.ad.st==='told'&&x.H.includes(m.ad.g));if(hand.length)return hand[0];const n=M.filter(m=>m.ad&&m.ad.st==='new');if(n.length)return best(n);const w=want(S)[0];return w?M.find(m=>m.shelf===w.g.d)||M.find(m=>m.back):null;};BBOT.stadvise=adv;
const fit=S=>{const T=S.x.th[S.x.ti%6][0];return BHM.goods.filter(g=>g.t.includes(T)&&!S.x.H.includes(g)&&!S.x.D.some(d=>d.g===g));};BBOT.stwindowTick=(S,dt)=>pk(S,q=>fit(S).includes(q));
BBOT.stwindow=(S,M)=>{const pod=M.find(m=>m.pod),need=(S.lv>=4?5:4)-S.x.D.length,c=S.sk>=2?3:2;if(S.x.H.length&&(S.x.H.length>=Math.min(c,need)))return pod;const f=fit(S);return M.find(m=>m.shelf&&f.some(g=>g.d===m.shelf))||pod;};
BBOT.stbossTick=(S,dt)=>{const x=S.x;if(x.pl.on){x.pl.o=x.pl.n[1].slice();x.pl.s=x.pl.n[2];BHM.mg.open(S);return true;}x.ht=(x.ht||0)-dt;if(x.ht<=0){x.ht=1;x.HP.forEach((h,i)=>{if(!h.busy)BHM.mg.send(S,i);});}return pk(S,q=>want(S).some(a=>a.g===q));};
BBOT.stboss=(S,M)=>{if(BHM.st.mine(S).length)return stock(S,M);return adv(S,M)||stock(S,M.filter(m=>!m.ad&&!m.shelf));};
return'store bot';})()
