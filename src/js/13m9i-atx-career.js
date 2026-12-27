/* ---------- Explorer: the career on Atlantis (13m9i) ----------
   PW.def('atlantis'): ranks, the Commodore's contracts, his shop, the tabs (13m9c draws them), goals and marks. atxTalk() = what he says when you use him: S.met (he has said hello), S.jr (you have the journal: from then on chart, notes and depth count),
   S.tip (the machine he last talked about: it gets a mark). Counters: cell, note, page, pic, pic2, pic3, p_<kind>, dv<depth>, machine, pearl, chest. */
const ATX_JR={seaweed:4,seashell:3};
const atxHaveCam=()=>CREATIVE||(profile.res.dvcamera||0)>0,atxGear=(k,r,x=1.5)=>({k,p:Math.round(OGD[k].w*x/10)*10,r,has:()=>OGD[k].c?false:(profile.res[k]||0)>0||ogWorn(k),...(OGD[k].sl?{/* what you buy you put on, unless you wear armour or something that would have to come off elsewhere */get(){atxP('give',{res:{[k]:1}},'atlantis');const W=ogSet();if(!profile.armor&&!(OG_OFF[OGD[k].sl]||[]).some(s=>W[s]))ogWear(k,true);}}:{})});
/* what work is worth is set by how long it takes, measured with real swimming (Dec 25): seaweed 1 a second, coral 0.8, a shell 6 s, 2 new squares of the chart a second, 42 m down and up again 38 s; and a minute to the hut and back */
const atxPick=(rnd,L)=>L[Math.floor(rnd()*L.length)],atxFairP=min=>{const q=PW.fair('atlantis',min);/* half the cash: a test player did them in a quarter of the minutes they're meant for (760 a minute at ranks 2 to 6) */return{...q,cr:Math.round(q.cr*.5/10)*10};};
/* errands for the Commodore's house: one at a time, and not again until two other contracts are done (S.er = how many were done by then). Each time he wants it for something else */
const ATX_CHORE=['weed','shell','coral','sponge'],atxChore=()=>{const S=atxS(),B=S.k&&S.k.b;return!B||![...B.off,...B.got].some(c=>ATX_CHORE.includes(c.tp))&&(S.er==null||B.done-S.er>=2);},atxChDone=(c,S)=>{S.er=S.k.b.done;},atxName=(q,...L)=>L[Math.floor(q()*L.length)];
const ATX_SHY=['turtle','manta','octo','seahorse','moray','lion','puffer','parrot','idol','grouper','barra','jelly'],ATX_BIG=['whale','mola','dolphin','angler','lantern','manta'];
/* how many there still are to do of what a contract counts, without what the contracts he has taken will use up: an offer that asks for more is never made, and goes off the board as soon as there are too few (can, 12zw).
   Notes: only of what is always there. The giants come when they like, so their notes are on top; a creature's third note needs the camera, a plant's the dark (every night, and all day below 38 m) */
const ATX_COME=['whale','squid','croc','mega','asquid','sword'];
function atxNoteLeft(){const N=atxS().note,cam=atxHaveCam();let n=0;for(const k in ATX_NB)if(!ATX_COME.includes(k)){const b=N[k]||0;n+=(b&1?0:1)+(b&2?0:1)+(cam&&!(b&4)?1:0);}for(const k in ATX_PL)n+=3-atxBitN(N['f_'+k]||0);return n;}
function atxPearlLeft(){let n=0;const t=Date.now()-ATL_AGAIN;if(!ATLF.ready)return 1e3;for(const c of atxClamAll())if(!(atlFinds()['p'+atlClamId(c)]>t))n++;return n;}
const atxLeft=tp=>{let n=tp==='note'?atxNoteLeft():tp==='map'?ATX_CELLS-atxChartN():tp==='mach'?17-atxN():tp==='pearl'?atxPearlLeft():tp==='lift'?ATX_T.cr.filter(c=>atxCrOn(c)).length:tp==='dig'?atxS().tmap||atxBottleReady()?1:0:1e9;for(const c of PW.active('atlantis'))if(c.tp===tp){const q=PW.prog('atlantis',c);n-=Math.max(0,q[1]-q[0]);}return n;},atxCan=c=>atxLeft(c.tp)>=(c.n||1);
PW.def('atlantis',{job:'Explorer',acc:'#2fc4c0',star:4000,
 ranks:[{n:'Paddler'},{n:'Snorkeller',gets:['Sea camera','Picture contracts']},{n:'Frogman',gets:['Mask','Head lamp','Lift bags','Shell telephone'],pay:{cr:200}},{n:'Pearl Diver',gets:['Oxygen tank','Pearl contracts'],pay:{cr:400}},{n:'Pathfinder',gets:['Treasure finder','Lift vest'],pay:{cr:600}},{n:'Wreck Hunter',gets:['Diving suit','The Commodore\'s submarine'],pay:{cr:1200}},{n:'Navigator',gets:['Twin tanks'],pay:{cr:2500}},{n:'Deep Diver',gets:['Sea scooter'],pay:{cr:4000}},{n:'Abyss Walker',gets:['Rebreather'],pay:{cr:6000}},{n:'Legend of the Deep',pay:{cr:12000}}],
 board:{who:'Commodore Blubb',slots:4,take:3,tel:.4,tpl:[
  {id:'weed',to:6,w:1.2,on:atxChore,end:atxChDone,make:(q,r)=>{const n=8+4*r+Math.floor(q()*4);return{t:atxName(q,'Seaweed for his pillow','Seaweed for a new wig','Seaweed soup for eleven'),ic:'seaweed',need:{seaweed:n},pay:atxFairP(3)};}},
  {id:'shell',to:7,on:atxChore,end:atxChDone,make:(q,r)=>({t:atxName(q,'Shells for the bathtub','Shells for his buttons','Shells for the doorbell'),ic:'seashell',need:{seashell:4+r},pay:atxFairP(2)})},
  {id:'coral',r:2,to:8,w:.8,on:atxChore,end:atxChDone,make:(q,r)=>({t:atxName(q,'Coral samples','Coral for the mantelpiece'),ic:'seacoral',need:{seacoral:6+4*r},pay:atxFairP(1.5)})},
  {id:'sponge',r:2,w:.8,on:atxChore,end:atxChDone,make:(q,r)=>({t:atxName(q,'Sponges, he says for science','Sponges for his back'),ic:'seasponge',need:{seasponge:4+3*r},pay:atxFairP(2)})},
  {id:'map',w:1.5,on:()=>!!atxS().jr&&atxLeft('map')>150,can:atxCan,make:(q,r)=>({t:`Chart ${Math.min(120,30+15*r)} squares`,ic:axSvg('ship','#2fc4c0'),key:'cell',n:Math.min(120,30+15*r),pay:atxFairP(2)})},
  {id:'note',w:1.4,on:()=>!!atxS().jr&&atxLeft('note')>3,can:atxCan,make:(q,r)=>{const n=Math.min(2+Math.floor(r/3),atxLeft('note')-2);return{t:`${n} new notes`,ic:'book',key:'note',n,pay:atxFairP(1.5+n*.5)};}},
  {id:'pic',r:2,w:1.3,on:atxHaveCam,make:(q,r)=>{const n=3+Math.floor(r/3);return{t:`${n} pictures, 2 stars each`,ic:'dvcamera',key:'pic2',n,pay:atxFairP(2.5)};}},
  {id:'port',r:2,w:1.3,on:atxHaveCam,can:c=>!ATX_COME.includes(c.key.slice(2))/* not one that only comes when it likes */,make:(q,r)=>{const k=atxPick(q,r>5?[...ATX_SHY,...ATX_BIG.filter(k=>!ATX_COME.includes(k))]:ATX_SHY);return{t:`Portrait: ${OG_PH[k][0]}, 2 stars`,ic:axSvg(ATX_NB[k][0],ATX_NB[k][1],.2),key:'p_'+k,n:1,pay:atxFairP(ATX_BIG.includes(k)?4:3)};}},
  {id:'best',r:5,on:atxHaveCam,make:(q,r)=>({t:'2 pictures with 3 stars',ic:'dvcamera',key:'pic3',n:2,pay:atxFairP(3.5)})},
  {id:'deep',r:2,w:1.1,make:(q,r)=>{const d=ATX_DEEP[Math.min(ATX_DEEP.length-1,Math.max(0,Math.floor((r-1)*.7+q()*1.6)))];return{t:`Dive to ${d} m`,ic:axSvg('anchor','#8fb6ff'),key:'dv'+d,n:1,pay:atxFairP(.8+d*.02)};}},
  {id:'fast',r:3,make:(q,r)=>{const d=ATX_DEEP[Math.min(3,Math.floor(q()*2+r/4))],n=2;return{t:`Twice down to ${d} m`,ic:'time',key:'dv'+d,n,secs:240,pay:atxFairP(2.5)};}},
  {id:'pearl',r:4,can:atxCan,make:(q,r)=>({t:r>7?'3 pearls':'A pearl',ic:'pearl',key:'pearl',n:r>7?3:1,pay:atxFairP(r>7?5:3)})},
  {id:'mach',r:1,w:1.6,on:()=>atxN()<17,can:atxCan,make:(q,r)=>({t:'Start a machine of the city',ic:axSvg('trident','#ffd23f'),key:'machine',n:1,pay:atxFairP(3)/* the machine itself pays too */})}]},
 shop:{sell:[{k:'seaweed',p:2},{k:'seashell',p:8},{k:'seacoral',p:4,r:2},{k:'seasponge',p:7,r:2}],
  buy:[{k:'f_popcorn',n:1,p:60},{k:'f_ceviche',n:1,p:210,r:2},atxGear('dvsnorkel',1),atxGear('dvflippers',1),atxGear('dvcamera',2,.75),atxGear('dvnetbag',2),atxGear('dvmask',3),atxGear('dvlamp',3),atxGear('dvshell',3),{...atxGear('dvbottle',3),n:2},atxGear('dvtank1',4),atxGear('dvweights',4),atxGear('dvvest',5),atxGear('dvfinder',5),atxGear('dvsuit',6),atxGear('dvtank2',7),atxGear('dvscooter',8),atxGear('dvrebreather',9)]},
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
 {id:'m17',t:'Make the whole city sing',s:()=>atxTipS(''),n:()=>[atxN(),17],done:()=>atxN()>=17,cr:6000,pts:400},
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
{const u0=atlUse;atlUse=function(){const q=atlReach(),r=u0();if(r&&q){if(q.k!=='atx'&&q.k!=='off')ATX.pk=performance.now();if(q.k==='pearl')atxP('count','atlantis','pearl');else if(q.k==='chest'){atxP('count','atlantis','chest');atxP('pts','atlantis',40);}}return r;};}
/* ---- where to look: a line under each contract in the list on the right ---- */
const ATX_WHERE={weed:()=>'Ribbon weed off the jetty. Kelp gives more',shell:()=>'On the beach and in the shallows',coral:()=>'The reef east of the jetty',sponge:()=>'On the city\'s walls and roofs',map:()=>'Swim where the paper is bare (M)',note:()=>atxFirst2()?'Something new, then again from close by':atxHaveCam()?'2-star pictures of fish · plants at night or below 38 m':'Plants at night or below 38 m',deep:c=>+c.key.slice(2)>42?'Beyond the city the floor drops away':'',lift:()=>'By the wrecks',pearl:()=>'In giant clams, all over the city. Swim up slowly',pic:()=>'Camera in hand, from close by',port:()=>'Camera in hand, from close by',best:()=>'Fill the frame, in the middle',
 dig:()=>atxS().tmap?'At the red cross (M)':'First find a bottle on the beach',mach:()=>atxTipS('Ask the Commodore for a riddle'),gran:()=>'She lives on the reef in the east'};
{const q0=questOpen;questOpen=function(){const L=q0();if(here()==='atlantis')for(const q of L)if(!q.s&&String(q.id).startsWith('pwc')){const c=PW.active('atlantis').find(c=>'pwc'+c.id===q.id),f=c&&ATX_WHERE[c.tp];if(f)q.s=f(c)||'';}return L;};}
/* with a contract for notes: the nearest thing that still has something to write about. Looked for every 2 s: fish near by first, then plants, then the nearest anywhere in the sea */
const ATX_NEYE=axSvg('eye','#ffd23f',.2),atxNewQ={at:new THREE.Vector3(),ic:ATX_NEYE,edge:1},atxNewL=[atxNewQ];let atxNewT=0,atxNewOn=false,atxNewK='';
const atxFirst2=()=>{const N=atxS().note;for(const k in ATX_NB)if(!ATX_COME.includes(k)&&((N[k]||0)&3)!==3)return true;for(const k in ATX_PL)if(((N['f_'+k]||0)&3)!==3)return true;return false;};
function atxNewFind(){const o=camera.position,N=atxS().note,cam=atxHaveCam(),nt=LIT.dayK<.3,done=(k,p)=>{const b=N[k]||0;return(b&3)===3&&(b&4||(k[1]==='_'?!nt&&ATL_R-.35-p.length()<38:!cam));};let bl=55,ok=false;const see=(k,p,up)=>{if(done(k,p))return;const l=p.distanceTo(o);if(l<bl){bl=l;ok=true;atxNewK=k;atxNewQ.at.copy(p).addScaledVector(_axC.copy(p).normalize(),up);}};
  for(const S of FSH.sc)if(S.on&&S.n&&ATX_NB[S.kind])see(S.kind,_axA.set(S.P[0],S.P[1],S.P[2]),.8);
  if(!ok&&ATLF.ready){bl=26;const F=ATLF,q=[o.x,o.y,o.z].map(v=>Math.floor(v/12));for(let x=-2;x<3;x++)for(let y=-2;y<3;y++)for(let z=-2;z<3;z++){const C=F.cells.get((q[0]+x)+'|'+(q[1]+y)+'|'+(q[2]+z));if(C)for(const c of C){const id=F.sp[c.s].id;if(ATX_PL[id])see('f_'+id,c.p,1.4);}}}
  if(!ok){bl=1e9;for(const S of FSH.sc)if(S.n&&ATX_NB[S.kind])see(S.kind,_axA.copy(S.on?_axB.set(S.P[0],S.P[1],S.P[2]):S.c),.8);if(ATLF.ready){const F=ATLF,W=F.sp.map(q=>ATX_PL[q.id]&&(N['f_'+q.id]||0)!==7?'f_'+q.id:'');if(W.some(Boolean))for(const C of F.cells.values())for(const c of C)if(W[c.s]&&!c.cut)see(W[c.s],c.p,1.4);}}return ok;}
PW.mark('atlantis',()=>{if(!ATL.on||!ATX.made||!ATL.under||SEAC.on||!PW.active('atlantis').some(c=>c.tp==='note'))return null;if(ATL.t>atxNewT||ATL.t<atxNewT-3){atxNewT=ATL.t+2;atxNewOn=atxNewFind();if(atxNewOn){/* whose note it is; a camera when only its picture is missing */const k=atxNewK;atxNewQ.t=atxNB(k)[0];atxNewQ.ic=k[1]!=='_'&&((atxS().note[k]||0)&3)===3?'dvcamera':ATX_NEYE;}}return atxNewOn&&atxNewQ.at.distanceTo(camera.position)>3?atxNewL:null;});
/* with a contract for pearls: the nearest clam that still has one (the 39 clams are listed once a landing) */
const atxClamQ={at:new THREE.Vector3(),ic:'pearl',edge:1},atxClamL=[atxClamQ];let atxClams=null,atxClamF=null;function atxClamAll(){const F=ATLF;if(atxClamF!==F.cells){atxClamF=F.cells;atxClams=[];for(const C of F.cells.values())for(const c of C)if(F.sp[c.s].id==='clam')atxClams.push(c);}return atxClams;}let atxClamT=0,atxClamOn=false;
PW.mark('atlantis',()=>{if(!ATL.on||!ATX.made||!ATLF.ready||SEAC.on||!ATL.under||!PW.active('atlantis').some(c=>c.tp==='pearl'))return null;if(ATL.t>atxClamT||ATL.t<atxClamT-3){atxClamT=ATL.t+2;let b=1e9;for(const c of atxClamAll()){if(atlFinds()['p'+atlClamId(c)]>Date.now()-ATL_AGAIN)continue;const l=c.p.distanceTo(camera.position);if(l<b){b=l;atxClamQ.at.copy(c.p).addScaledVector(c.u,1.1);}}atxClamOn=b<1e8;}return atxClamOn?atxClamL:null;});
/* what he sent you for (the first errand, and the errands for his house): a mark at the nearest of each kind that's still short, looked for every 2 s */
{const G={seaweed:{},seashell:{},seacoral:{},seasponge:{}};for(const k in G)G[k]={at:new THREE.Vector3(),ic:k,edge:1,d:1e9};const L=[];let t0=0;
const short=k=>{const S=atxS();if(!S.jr)return S.met&&ATX_JR[k]?ATX_JR[k]-(profile.res[k]||0):0;let n=0;for(const c of PW.active('atlantis'))if(c.need&&c.need[k])n+=c.need[k]-(c.in?.[k]||0);return n&&n-(profile.res[k]||0);};
PW.mark('atlantis',()=>{if(!ATL.on||!ATX.made||!fp||!ATLF.ready||SEAC.on||fp.board||ATL.ride)return null;if(ATL.t>t0||ATL.t<t0-3){t0=ATL.t+2;L.length=0;const o=camera.position,now=Date.now();const W=Object.keys(G).filter(k=>short(k)>0);if(!W.length)return null;
  for(const k of W)G[k].d=1e9;if(W.includes('seashell'))for(const s of SEAC.sh3){if(SEAC.gone[s.id]>now)continue;const l=s.p.distanceTo(o);if(l<G.seashell.d){G.seashell.d=l;G.seashell.at.copy(s.p).addScaledVector(s.d,.6);}}
  const F=ATLF,K=F.sp.map(q=>{const g=SEA_GET[q.id];return g&&g[0]!=='seashell'&&W.includes(g[0])?G[g[0]]:null;});if(K.some(Boolean))for(const C of F.cells.values())for(const c of C){const g=K[c.s];if(!g||c.cut)continue;const l=c.p.distanceTo(o);if(l<g.d){g.d=l;g.at.copy(c.p).addScaledVector(c.u,1);}}
  for(const k of W)if(G[k].d<1e8)L.push(G[k]);}
  return L.filter(m=>m.at.distanceTo(camera.position)>3.5);});}
/* a portrait contract: the nearest animal of that kind (its shoal's middle while it's far off); a crate contract: the nearest crate that can be lifted. Looked for every second */
{const Q={at:new THREE.Vector3(),edge:1},C={at:new THREE.Vector3(),ic:'crate',edge:1},L=[];let t0=0;
PW.mark('atlantis',()=>{if(!ATL.on||!ATX.made||!fp||SEAC.on||fp.board||ATL.ride)return null;if(ATL.t>t0||ATL.t<t0-3){t0=ATL.t+1;L.length=0;const o=camera.position,A=PW.active('atlantis'),p=A.find(c=>c.tp==='port'),l=A.some(c=>c.tp==='lift');
  if(p){const k=p.key.slice(2);let b=1e9;for(const S of FSH.sc)if(S.n&&S.kind===k){_axA.copy(S.on?_axB.set(S.P[0],S.P[1],S.P[2]):S.c);const d=_axA.distanceTo(o);if(d<b){b=d;Q.at.copy(_axA);}}if(b<1e8){Q.ic=p.ic;Q.t=atxNB(k)[0];L.push(Q);}}
  if(l&&ATX_T.cr){let b=1e9;for(const c of ATX_T.cr)if(atxCrOn(c)&&!c.a){const d=c.p.distanceTo(o);if(d<b){b=d;C.at.copy(c.p).setLength(c.p.length()+1.2);}}if(b<1e8)L.push(C);}}
  return L.filter(m=>m.at.distanceTo(camera.position)>3);});}
