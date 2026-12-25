/* ---------- Explorer: the career on Atlantis (13m9i) ----------
   PW.def('atlantis'): ranks, the Commodore's contracts, his shop, the tabs (13m9c draws them), goals and marks. atxTalk() = what he says when you use him: S.met (he has said hello), S.jr (you have the journal: from then on chart, notes and depth count),
   S.tip (the machine he last talked about: it gets a mark). Counters: cell, note, page, pic, pic2, pic3, p_<kind>, dv<depth>, machine, pearl, chest. */
const ATX_JR={seaweed:4,seashell:3};
const atxHaveCam=()=>CREATIVE||(profile.res.dvcamera||0)>0,atxGear=(k,r,x=1.5)=>({k,p:Math.round(OGD[k].w*x/10)*10,r,has:()=>OGD[k].c?false:(profile.res[k]||0)>0||ogWorn(k),...(OGD[k].sl?{/* what you buy you put on, unless you wear armour or something that would have to come off elsewhere */get(){atxP('give',{res:{[k]:1}},'atlantis');const W=ogSet();if(!profile.armor&&!(OG_OFF[OGD[k].sl]||[]).some(s=>W[s]))ogWear(k,true);}}:{})});
/* what work is worth is set by how long it takes, measured with real swimming (Dec 25): seaweed 1 a second, coral 0.8, a shell 6 s, 2 new squares of the chart a second, 42 m down and up again 38 s; and a minute to the hut and back */
const atxPick=(rnd,L)=>L[Math.floor(rnd()*L.length)],atxFairP=min=>PW.fair('atlantis',min);
const ATX_SHY=['turtle','manta','octo','seahorse','moray','lion','puffer','parrot','idol','grouper','barra','jelly'],ATX_BIG=['whale','mola','dolphin','angler','lantern','manta'];
PW.def('atlantis',{job:'Explorer',acc:'#2fc4c0',star:4000,
 ranks:[{n:'Paddler'},{n:'Snorkeller',gets:['Sea camera','Picture contracts']},{n:'Frogman',gets:['Mask','Head lamp','Lift bags'],pay:{cr:200}},{n:'Pearl Diver',gets:['Oxygen tank','Pearl contracts'],pay:{cr:400}},{n:'Pathfinder',gets:['Treasure finder','Lift vest'],pay:{cr:900}},{n:'Wreck Hunter',gets:['Diving suit','The Commodore\'s submarine'],pay:{cr:2200}},{n:'Navigator',gets:['Twin tanks'],pay:{cr:6000}},{n:'Deep Diver',gets:['Sea scooter'],pay:{cr:10000}},{n:'Abyss Walker',gets:['Rebreather'],pay:{cr:16000}},{n:'Legend of the Deep',pay:{cr:30000}}],
 board:{who:'Commodore Blubb',slots:4,take:3,tpl:[
  {id:'weed',to:6,w:1.2,make:(q,r)=>{const n=8+4*r+Math.floor(q()*4);return{t:'Seaweed for his pillow',ic:'seaweed',need:{seaweed:n},pay:atxFairP(1.5)};}},
  {id:'shell',to:7,make:(q,r)=>({t:'Shells for the bathtub',ic:'seashell',need:{seashell:4+r},pay:atxFairP(2)})},
  {id:'coral',r:2,to:8,w:.8,make:(q,r)=>({t:'Coral samples',ic:'seacoral',need:{seacoral:6+4*r},pay:atxFairP(1.5)})},
  {id:'sponge',r:2,w:.8,make:(q,r)=>({t:'Sponges, he says for science',ic:'seasponge',need:{seasponge:4+3*r},pay:atxFairP(2)})},
  {id:'map',w:1.5,on:()=>ATX_CELLS-atxChartN()>150,make:(q,r)=>({t:`Chart ${Math.min(120,30+15*r)} squares`,ic:axSvg('ship','#2fc4c0'),key:'cell',n:Math.min(120,30+15*r),pay:atxFairP(2)})},
  {id:'note',w:1.4,on:()=>ATX_NOTES-atxNoteN()>12,make:(q,r)=>{const n=2+Math.floor(r/3);return{t:`${n} new notes`,ic:'book',key:'note',n,pay:atxFairP(1.5+n*.5)};}},
  {id:'pic',r:2,w:1.3,on:atxHaveCam,make:(q,r)=>{const n=3+Math.floor(r/3);return{t:`${n} pictures, 2 stars each`,ic:'dvcamera',key:'pic2',n,pay:atxFairP(3.5)};}},
  {id:'port',r:2,w:1.3,on:atxHaveCam,make:(q,r)=>{const k=atxPick(q,r>5?[...ATX_SHY,...ATX_BIG]:ATX_SHY);return{t:`Portrait: ${OG_PH[k][0]}, 2 stars`,ic:axSvg(ATX_NB[k][0],ATX_NB[k][1],.2),key:'p_'+k,n:1,pay:atxFairP(ATX_BIG.includes(k)?6:4.5)};}},
  {id:'best',r:5,on:atxHaveCam,make:(q,r)=>({t:'2 pictures with 3 stars',ic:'dvcamera',key:'pic3',n:2,pay:atxFairP(5)})},
  {id:'deep',r:2,w:1.1,make:(q,r)=>{const d=ATX_DEEP[Math.min(ATX_DEEP.length-1,Math.max(0,Math.floor((r-1)*.7+q()*1.6)))];return{t:`Dive to ${d} m`,ic:axSvg('anchor','#8fb6ff'),key:'dv'+d,n:1,pay:atxFairP(.8+d*.02)};}},
  {id:'fast',r:3,make:(q,r)=>{const d=ATX_DEEP[Math.min(3,Math.floor(q()*2+r/4))],n=2;return{t:`Twice down to ${d} m`,ic:'time',key:'dv'+d,n,secs:240,pay:atxFairP(2.5)};}},
  {id:'pearl',r:4,make:(q,r)=>({t:r>7?'3 pearls':'A pearl',ic:'pearl',key:'pearl',n:r>7?3:1,pay:atxFairP(r>7?7:4)})},
  {id:'mach',r:1,w:1.6,on:()=>atxN()<17,make:(q,r)=>({t:'Start a machine of the city',ic:axSvg('trident','#ffd23f'),key:'machine',n:1,pay:atxFairP(3)/* the machine itself pays too */})}]},
 shop:{sell:[{k:'seaweed',p:2},{k:'seashell',p:8},{k:'seacoral',p:4,r:2},{k:'seasponge',p:7,r:2}],
  buy:[{k:'f_popcorn',n:1,p:60},{k:'f_ceviche',n:1,p:210,r:2},atxGear('dvsnorkel',1),atxGear('dvflippers',1),atxGear('dvcamera',2,.75),atxGear('dvnetbag',2),atxGear('dvmask',3),atxGear('dvlamp',3),{...atxGear('dvbottle',3),n:2},atxGear('dvtank1',4),atxGear('dvweights',4),atxGear('dvvest',5),atxGear('dvfinder',5),atxGear('dvsuit',6),atxGear('dvtank2',7),atxGear('dvscooter',8),atxGear('dvrebreather',9)]},
 tabs:[{id:'chart',n:'Chart',html:()=>atxChartHTML()},{id:'book',n:'Journal',html:()=>atxBookHTML()}],
 stats:[{t:'Charted, %',v:atxChartPc},{t:'Notes',v:atxNoteN},{t:'Machines',v:()=>atxN()},{t:'Deepest dive, m',v:S=>S.dmax||0}]});
/* ---- what to do first, and next ---- */
const atxRelN=()=>ATX_REL.filter(r=>PW.has('atlantis',r[0])).length;
const atxW=k=>[Math.min(ATX_JR[k],profile.res[k]||0),ATX_JR[k]];
/* the riddle he last gave, so nobody has to remember it */
const atxTipS=q=>{const S=atxS(),m=S.tip&&ATX.M[S.tip];return m&&!m.isLit&&m.hint?m.hint[S.hn?1:0]:q;};
PW.goal('atlantis',[
 {id:'hello',t:'Talk to the Commodore',s:'In the hut by the jetty',done:()=>atxS().met,pts:10},
 {id:'stuff',t:'4 seaweed and 3 shells',s:'On the beach and in the shallows. Then back to the hut',n:()=>[atxW('seaweed')[0]+atxW('seashell')[0],7],done:()=>atxS().jr,pts:20},
 {id:'see',t:'Write 2 notes',s:'Look at a fish and stay with it',n:()=>[Math.min(2,atxNoteN()),2],done:()=>atxNoteN()>=2,pts:20},
 {id:'hull',t:'What rusts by the jetty?',s:'East of it, ten metres down',done:()=>!!(atxS().subl||atxS().sub),pts:20},
 {id:'mach',t:'Start a machine of Atlantis',s:()=>atxTipS('Ask the Commodore for a riddle'),done:()=>atxN()>0,pts:30},
 {id:'pico',t:'Who squeaks near the harbour?',s:'By the top of the great stairs',done:()=>atxS().pico,pts:20},
 {id:'bott',t:'Find a bottle on the beach',s:'Walk along the water',done:()=>atxS().tmap||PW.n('atlantis','dig')>0,pts:15},
 {id:'dig',t:'Dig at the red cross',s:'M opens your chart',done:()=>PW.n('atlantis','dig')>0,pts:30},
 {id:'cur',t:'Ride a current',s:'Fast water below the great stairs',done:()=>!!atxS().cur,pts:15},
 {id:'cam',t:'Get a sea camera',s:'Rank 2, in his shop',done:()=>atxHaveCam(),pts:20},
 {id:'c10',t:'Chart a tenth of the sea',s:'Swim where the paper is bare (M)',n:()=>[Math.min(10,atxChartPc()),10],done:()=>atxChartPc()>=10,pts:40},
 {id:'gran',t:'Who snores in the east?',s:'By the reef. Listen',done:()=>(atxS().tu||0)>1,pts:40},
 {id:'m5',t:'Five machines',s:()=>atxTipS('Each one lights its quarter'),n:()=>[Math.min(5,atxN()),5],done:()=>atxN()>=5,cr:800,pts:60},
 {id:'rel6',t:'Six relics on the shelf',n:()=>[Math.min(6,atxRelN()),6],done:()=>atxRelN()>=6,cr:1200,pts:60},
 {id:'sub',t:'The Commodore\'s submarine',s:()=>atxS().sub?'':'Ask him about it',on:()=>PW.rank('atlantis')>=6||subGot(),n:()=>subLeft(),done:()=>subGot(),pts:300},
 {id:'c50',t:'Chart half the sea',n:()=>[Math.min(50,atxChartPc()),50],done:()=>atxChartPc()>=50,pts:120},
 {id:'m17',t:'Make the whole city sing',s:()=>atxTipS(''),n:()=>[atxN(),17],done:()=>atxN()>=17,cr:20000,pts:400},
 {id:'gate',t:'Ring the bell at the Great Gate',done:()=>atxS().gate,pts:200},
 {id:'whale',t:'Hold on to the star whale',done:()=>atxS().rides,pts:200},
 {id:'c100',t:'Chart the whole sea',n:()=>[atxChartPc(),100],done:()=>atxChartPc()>=100,pts:500}]);
PW.mark('atlantis',()=>{if(!ATL.on||!ATX.made||!fp)return[];const S=atxS(),L=[],P=ATXC.P,back=!S.jr&&S.met&&have(ATX_JR);if(P&&(!S.met||back))L.push({at:atxBP(2.35),ic:back?'book':'star',edge:1,t:'Commodore Blubb'});const m=S.tip&&ATX.M[S.tip];if(m&&!m.isLit)L.push({at:m.id==='stair'?_axC.copy(m.L[0].p).normalize().multiplyScalar(m.L[0].p.length()+1).clone():m.wp(0,3.2,0),ic:axSvg('trident','#ffd23f'),edge:1,t:m.n});return L;});
/* short of air and deep down: where the nearest column of bubbles stands */
const ATX_BUB='<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#bfeaff" stroke="#14112b" stroke-width="2.500"><circle cx="13" cy="19" r="9"/><circle cx="24" cy="8" r="5"/></g><path d="M8 18a5 5 0 0 1 4-4" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></svg>',atxAirL=[],atxAirQ={at:new THREE.Vector3(),ic:ATX_BUB,edge:1,t:'Air'};
PW.mark('atlantis',()=>{if(!ATL.on||!fp||!ATL.under||ATL.dep<9||!OX.un||OX.free||oxLeft()>22)return null;let w=null,b=60;for(const q of SEAC.wells){const d=q.p.distanceTo(camera.position);if(d<b){b=d;w=q;}}if(!w)return null;atxAirQ.at.copy(w.d).multiplyScalar(w.h+Math.min(4,w.top-1));atxAirL[0]=atxAirQ;return atxAirL;});
/* ---- the Commodore talks ---- */
const ATX_CHAT=['I have explored this whole sea. From here. With a telescope.','The duck? Fashion. Purely fashion.','Me, swim? Of course I can swim. I\'m simply very busy.','I named a trench after my mother. She was deep.','That whale waved at me once. I waved back. We don\'t talk about it.','I had a parrot. It asked for a transfer.','Under pressure? I had two helpings at breakfast. THAT is pressure.','Someone polishes the telescope every night. It\'s me.'];
function atxRiddle(){const S=atxS(),me=atxMe(_axB).clone(),L=ATX.L.filter(m=>!m.isLit&&m.hint);if(!L.length)return atxSay(['All of them hum. I have been crying since lunch. Happily!'],null);let m=S.tip&&ATX.M[S.tip];if(!m||m.isLit){const n=atxN();/* the first ones are the easy ones near the stairs */m=n<5?L[0]:L.sort((a,b)=>a.c.distanceTo(me)-b.c.distanceTo(me))[0];S.hn=0;}else S.hn=1;S.tip=m.id;atxSave();
  atxSay(S.hn?[m.hint[1]]:[m.n+'! '+m.hint[0]],[['Got it',null],['Another one',()=>{const K=ATX.L.filter(q=>!q.isLit&&q.hint),i=K.indexOf(m);S.tip=K[(i+1)%K.length].id;const q=ATX.M[S.tip];atxSave();atxSay([q.n+'! '+q.hint[0]],[['Got it',null]]);}]]);}
function atxTalk(){const S=atxS(),K=ATXB;K.goal=null;K.t=8;
  if(!S.met){S.met=1;atxSave();atxSay(['Ahoy! Commodore Blubb, terror of the seven seas. This is the eighth.','A whole city sleeps down there, and nobody has ever drawn a map of it. Or a fish of it!','Bring me 4 seaweed and 3 shells and I\'ll bind you a proper explorer\'s journal.'],[['Aye aye!',null],['Why not you?',()=>atxSay(['My knee. And the water is so... wet.'],null)]]);return;}
  if(!S.jr){if(!have(ATX_JR)){const n=k=>Math.max(0,ATX_JR[k]-(profile.res[k]||0));atxSay([`Still missing: ${[n('seaweed')&&n('seaweed')+' seaweed',n('seashell')&&n('seashell')+(n('seashell')>1?' shells':' shell')].filter(Boolean).join(' and ')}. Shells on the beach, weed in the shallows.`],null);return;}
    needPay(ATX_JR);S.jr=1;atxSave();try{renderInv();hotSig='';renderHot();}catch(e){}PW.count('atlantis','journal');atxSnd('props-page-turn',{g:.6});atxSnd('shimmer-short-soft',{g:.4});setTimeout(()=>PW.card({t:'Explorer\'s kit',n:'Journal and chart',ic:'book',acc:'#2fc4c0'}),300);
    atxSay(['Seaweed binding, shell buttons. It smells terrible. It\'s perfect!','Look at a creature and stay with it, and the pencil does the rest. Where you swim, the chart draws itself.'],[['Any riddles?',atxRiddle],['Any work?',()=>PW.open('atlantis','contracts')],['Off I go',null]]);return;}
  if(!S.swim&&atxChartPc()>=100){atxSay(['A hundred percent. Every rock. Every squid. There is nothing left to be afraid of, is there?','Hold my telescope. The Commodore... is going IN!'],[['Go, Blubb, go!',()=>{S.swim=1;atxSave();const p=atxBP(.8);atlSplash(p,2.4);atxSnd('props-splash',{g:.9,rate:.8});atxSnd('bol-cheer',{g:.4});PW.pts('atlantis',500);PW.card({t:'He can swim',n:'Commodore Blubb',ic:axSvg('anchor','#ffd23f'),big:1});}]]);return;}
  const n=atxN(),L=[],i=S.ch=((S.ch??-1)+1)%ATX_CHAT.length;if(n&&S.sn!==n){S.sn=n;L.push(n===17?'The whole city sings! Go and ring the bell at the Great Gate, right at the far end. I told everyone it was my idea. Sorry. Not sorry.':n===1?'I heard that! The city SNORED and then it woke up!':`${n} machines humming. My telescope is all fogged up. From joy.`);}else L.push(ATX_CHAT[i]);atxSave();atxSay(L,[['Work',()=>PW.open('atlantis','contracts')],['A riddle',atxRiddle],['Shop',()=>PW.open('atlantis','shop')],['Bye',null]]);}
ATX.F.push(()=>{const p=new THREE.Vector3();ATX.sp.push({get p(){return atxBP(1.15,p);},r:3.7,w:7,t:'Commodore Blubb',s:'Talk',on:()=>{const v=_axB.copy(atxBP(1.2,_axA)).sub(camera.position).normalize();return camera.getWorldDirection(_axA).dot(v)>(fp.tp?.4:.72);},f:atxTalk});});
/* nothing else to use while he talks */
{const r0=atlReach;atlReach=function(){return dlg&&dlg.atx?null:r0();};}
/* pearls and chests count */
{const u0=atlUse;atlUse=function(){const q=atlReach(),r=u0();if(r&&q){if(q.k==='pearl')atxP('count','atlantis','pearl');else if(q.k==='chest'){atxP('count','atlantis','chest');atxP('pts','atlantis',40);}}return r;};}
