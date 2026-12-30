/* ---------- the new enclosures in his zoo (13zx-biz-zoo-5biz) ----------
   Joins ZOX.P to the zoo's engine (13n5fb4): what a habitat is worth, what they eat (BZV.EATS: one row for each new kind, the number stays in the notes of a zoo that earns while he's away), their young, what is thrown to them (BZH.MK) and
   BZV.zooAct  a visitor in front of a new enclosure: the nearest animal comes and does what its kind is known for (Pen.play), he points, claps, takes a picture; it counts for his mood.
   BZV.zooMix  how much there is to see with new enclosures in it: every one counts, a full zoo ends at 7.45 (before them a full one had about 7), so more kinds are not more and more money.
   One more enclosure: an entry in ZOX.P (2wpens*), nothing here. */
{
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),LF=c=>bm(BM.leaf,c);
/* ---- what they are fed ---- the size of a carried heap, about .3 across */
Object.assign(BZH.MK,{
 bale:K=>{const s=c=>bm(BM.straw,c);K.box(.40,.20,.26,s(0xdcae4c),{y:0,b:.022,bot:1});for(const x of[-.11,.11])K.tube([[x,.0,.137],[x,.205,.137],[x,.205,-.137],[x,.0,-.137]],.006,4,s(0x8a5a2a));for(let i=0;i<30;i++){const a=i*2.4,r=.20+.10*((i*7)%5)/5;K.tube([[cos(a)*r*1.2,.012+.05*(i%3===0),sin(a)*r],[cos(a)*r*1.2+.07*cos(i),.030+.16*(i%4===0),sin(a)*r+.06*sin(i)]],.005,4,s([0xe6be5c,0xc99a3a,0xb8ae48][i%3]));}},
 branch:K=>{for(let j=0;j<4;j++){K.push();K.ry(j*1.7+.3);K.rz(.10+.07*j);const P=[[-.30,.03+j*.03,0],[-.10,.06+j*.03,.02],[.12,.05+j*.03,-.02],[.32,.08+j*.03,.01]];K.tube(P,.010,6,bm(BM.bark,0x7a5232));for(let i=0;i<13;i++){const u=i/12,x=-.18+u*.50,s=i%2?1:-1;K.ball(x,.066+j*.03+.012*(i%3),s*(.05+.02*(i%2)),.045,.010,.024,LF([0x5f9a3a,0x79b548,0x4a8232][(i+j)%3]),{seg:7});}K.pop();}},
 meat:K=>{const f=cS(0xc23a34),d=cS(0x9c2622),w=cS(0xf6ead2);for(let i=0;i<3;i++){K.push();K.ry(i*2.1+.4);K.mv(.10,.045+i*.022,0);K.rz(.12-.1*i);K.ball(0,0,0,.115,.044,.080,f,{seg:16});K.ball(0,.018,0,.095,.030,.062,d,{seg:14});K.tube([[.09,0,0],[.20,.01,0]],.014,7,w);for(const s of[-1,1])K.ball(.205,.012,s*.013,.020,.018,.017,w,{seg:8});K.tube([...Array(9)].map((_,k)=>{const a=k/8*2.6+1.9;return[cos(a)*.112,.006,sin(a)*.078];}),.011,5,w);K.pop();}},
 bamboo:K=>{const g=[0x8aae3e,0x9cbf4a,0x769a34];for(let j=0;j<7;j++){K.push();K.ry(j*.9+.2);K.mv(0,.022+(j>3?.035:0),(j%4-1.5)*.045);K.tube([[-.30,0,0],[.27,.012,0]],.015,8,bm(BM.leaf,g[j%3]));for(let k=0;k<4;k++)K.tube([[-.22+k*.14-.006,0,0],[-.22+k*.14+.006,0,0]],.0195,8,bm(BM.leaf,0xc4d070));for(let i=0;i<6;i++){K.push();K.mv(.10+i*.032,.02,0);K.ry((i%2?1:-1)*.8);K.ball(.06,.005,0,.062,.004,.013,LF(i%2?0x5f9a3a:0x79b548),{seg:7});K.pop();}K.pop();}},
 bananas:K=>{for(let j=0;j<3;j++){K.push();K.ry(j*2.1);K.mv(.06,.030+.030*(j===2),0);for(let i=0;i<5;i++){const a=-.55+i*.28;K.tube([...Array(7)].map((_,k)=>{const u=k/6;return[.03+u*.17,.045*sin(u*3.1)+.004*i,sin(a)*(.02+u*.17)];}),[.012,.013],7,cS(i%2?0xf6cf3a:0xf0c02c));K.ball(.205,.004*i,sin(a)*.19,.007,.007,.007,cS(0x4a3018),{seg:6});}K.ball(.022,.012,0,.020,.018,.022,cS(0x6a5a24),{seg:8});K.pop();}},
 prawns:K=>{for(let i=0;i<13;i++){const a=i*2.4,r=.15*Math.sqrt(i/13),c=cS(i%3?0xf08a72:0xf6a890);K.push();K.mv(cos(a)*r,.018+(i<4?.034:0),sin(a)*r);K.ry(a*2.3);K.tube([...Array(7)].map((_,k)=>{const b=k/6*3.6-.4;return[cos(b)*.032,.006+.004*sin(b*2),sin(b)*.032];}),.0125,7,c);K.ball(.034,.008,-.014,.010,.006,.016,c,{seg:7});K.pop();}}
});
/* ---- habitats ---- */
let n=0;for(const id in ZOX.P){const D=ZOX.P[id];if(D.food==='bale'&&!BZH.MK.bale)D.food='hay';BZV.EATS[3+n]=D.eats;BZV.ENCL[id]={n:D.n,v:D.v,eats:D.eats,e:D.e,fd:D.food,mk:D.muck,ei:3+n};BZV.YOUNG[id]=D.yng;n++;}
/* the licence's enclosures open with the skill too (whoever has the licence keeps them without it) */
for(const id of['bgllama','bgcapy','bgbirds']){const x=ITEM_BY[id],k=SKILL_BY.k5;if(!x)continue;delete x.lic;x.skill='k5';x.lic2='zoo';if(!k.items.includes(id))k.items.push(id);}
/* a booth comes with the first landing on Bolon (13zz-visit-builds), and with the skill as its text says: no zoo without one */ITEM_BY.bgticket.sk2='k5';
SKILL_BY.k5.desc='Elephants, giraffes, lions, sea lions, red pandas, monkeys, flamingos, goats and sheep, llamas, capybaras, parrots, penguins, a ticket booth'+ZTX.L.map(o=>', '+(/^[aeiou]/i.test(o.name)?'an ':'a ')+o.name.toLowerCase()).join('');
/* ---- how much there is to see ---- */
BZV.zooMix=(a,L,g,st,good)=>{if(!L.some(m=>ZOX.P[m.kind]))return a;const K={};let old=0,all=0;for(const m of L.slice().sort((x,y)=>y.v-x.v)){const i=K[m.kind]=(K[m.kind]||0)+1,w=m.v*(st(m)[3]?1.25:1)*(i>1?.33/(i-1):1)*(g?good(m):1);all+=w;if(!ZOX.P[m.kind])old+=w;}return Math.max(Math.min(8,old),all/Math.pow(1+Math.pow(all/7.45,4),.25));};
/* ---- a visitor and the animals ---- */
BZV.zooAct=function*(V,N,m,s,cam){const Z=m.o&&m.o.userData.zoo;if(!Z||Z.vgN/* somebody feeds them out of his hand: 4use */||m.meal&&BZV.t<m.meal.e||Math.random()>.6)return 0;const p=Z.g.worldToLocal(N.p.clone());let P=Z.play(p),w=0;if(!P){P=Z.show;if(!P||P.on&&P.t>P.T*.6)return 0;}
 yield{until:dt=>(w+=dt)>10||P.on||P.end||V.bye,pose:N.i%2?'wave':'point',f:s.f};if(!P.on||P.end)return 0;w=0;
 if(cam){N.item=8;yield{until:dt=>(w+=dt)>rnd(1.4,2.2)||P.end,pose:'photo',f:s.f};BZH.flash(N);yield{wait:.5,pose:'photo',f:s.f};N.item=0;}
 yield{until:dt=>(w+=dt)>P.T||P.end||V.bye,pose:['clap','laugh','cheer0','point'][N.i%4],f:s.f};BZH.bub(N,'heart',1.4);if(N.i%3===0)BZH.snd('bol-laugh'+(1+(N.i%3)),N.p,{g:.16});return .15;};
}
