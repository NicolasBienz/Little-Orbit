/* ---------- the same order, not the same way (13oq3) ----------
   A scene of an order (LXJB, 13oq) can be different this time: c.tw in the contract, named after a dot on the order. The first of a kind is plain, then plain and its twists take turns, never the same twice (S.ltw[id]). Paid the same.
     legs  they got up and walk away from you when you come near, hopping · air they float 1.8 to 3.4 m up · row one at a time, the next shows itself with a spark · big half as many, twice the size, twice the hits · blink they are only there 3 s in 5
   LXTW_OK[id] = which ones fit. luxTwist(id,n) → {tw,t,n} for make (13oq) · luxTwNew(o) when it's put there · luxTwTick(o,dt,t) each frame. Lila says what's odd (LXTW_SAY). Test: luxTwDev='legs' = every new order that can. */
const LXTW_N={legs:'on legs',air:'floating',row:'one at a time',big:'big ones',blink:'they blink'},LXTW_OK={lamps:['legs','air','row'],moths:['row','big'],ink:['legs','air','big'],shadow:['blink'],pots:['air','row','blink'],beds:['row','blink'],tea:['legs','air'],boxes:['legs','air','blink']};
const LXTW_SAY={legs:['They got up and left! Walk softly.','Shoes! Who gave them shoes?'],air:['Look up! No, more up.','Somebody forgot to tell them they\'re heavy.'],row:['One at a time, please. They\'re queueing.','The first one goes first. They voted.'],big:['Oh! They had seconds.','Fewer, but look at the size of them!'],blink:['Now you see them. Now… wait for it.','They\'re playing peekaboo. They\'re winning.']};
var luxTwDev=null;
function luxTwist(id,n,rnd){const L=LXTW_OK[id];if(!L)return{n};const S=PW.S(LXWD),W=S.ltw||(S.ltw={}),l=W[id];if(luxTwDev&&L.includes(luxTwDev)){W[id]=luxTwDev;return tw(luxTwDev,n);}if(l==null){W[id]='';return{n};}const A=['',...L].filter(q=>q!==l),q=A[Math.floor(rnd()*A.length)];W[id]=q;return q?tw(q,n):{n};
 function tw(q,n){return{tw:q,t:' · '+LXTW_N[q],n:q==='big'?Math.max(1,Math.ceil(n/2)):n};}}
function luxTwNew(o){const q=o.c.tw;if(!q)return;if(q==='air')o.hi=Math.max(o.hi,1.8+1.6*((o.i*.618+.2)%1));if(q==='big'){o.hp*=2;o.k2=1.6;}}
function luxTwTick(o,dt,t){const q=o.c.tw;if(!q||o.ok)return;
 if(q==='legs'){if(!o.legs){/* little shoes */const g=o.legs=new THREE.Group();for(const s of[-1,1]){const b=new THREE.Group();luxPart(b,cylG(.028,.028,.26,8),'#1c1020',0,.02,0);luxPart(b,lxS(),'#e8433a',0,-.12,.06,.085,.065,.14);b.position.x=s*.13;g.add(b);}inkOut(g);lxAdd(g);o.g.add(g);}
  jobFlee(o,dt,2.1,5.5);const w=o.mv?1:0;o.wk=(o.wk||0)+(w-(o.wk||0))*Math.min(1,dt*6);o.hop=.20+.16*Math.abs(Math.sin(t*9+o.i))*o.wk;o.legs.children.forEach((b,i)=>{b.rotation.x=.7*Math.sin(t*9+o.i+i*Math.PI)*o.wk;});}
 else if(q==='air')o.bob=.16*Math.sin(t*1.7+o.i*2);
 else if(q==='row'){const J=LXJ.get(o.c.id),n=J&&J.P.find(p=>!p.ok);const off=!!n&&n!==o;if(o.off&&!off){o.s=.01;magBurst(o.p,{n:18,c:[0xffe08a,0xffffff],s:.14,v:2.4,up:1,life:.9});try{sample('pno-c5',{g:.3});}catch(e){}}o.off=off;}
 else if(q==='blink'){const k=(t+o.i*1.7)%5,off=k>3;if(off!==!!o.off)magBurst(o.p,{n:8,c:0xd0b0ff,s:.12,v:1.4,life:.5});o.off=off;}}
{const t0=luxTick;luxTick=function(dt){t0(dt);if(!MAG.on||!fp||CIN.on||dlg||BOS.on)return;for(const J of LXJ.values()){const q=J.c&&J.c.tw;if(!q||J.tws||!J.P.length||!J.s0)continue;J.tws=(J.twt=(J.twt||0)+dt)>4.2;if(J.tws){const L=LXTW_SAY[q];cinSub('Lila',L[J.c.id%L.length],3);magVoice('lila',1.2);}}};}
PW.def(LXWD,{board:{again:5}});
