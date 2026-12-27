/* ---------- Inkwell: mysteries that are always fair (13s6) ---------- pure logic, nothing drawn, runs in node too (tools/worlds/noir-you/solve.mjs checks thousands).
   INRC.make(seed, rank, cast) → a case C, plain data (it's saved as it is):
     {seed, rk, at place, v victim, ob what's gone, h hour, how, cul culprit, sus: [ids], T: traits left at the scene, S: {trait: [values that fit]}, X: {id: {sole, print, hand, carry}}, al: {id: {pl, w, ok 1 true / 0 a lie / null nobody can say, why}},
      sec: {id: {k, y}} an innocent's harmless secret and who can confirm it, mot: {id: {k, g who tells you}}, doc: {pl where the proof of the motive lies, k}, late: was the lost thing dropped at the time (or is it a false trail), own: whose it is}
   A clue is a word, and what you know is a set of them:
     s:<trait> found at the scene · s:how · x:<id>:<trait> you've seen how it is with him · a:<id> his story · c:<id> somebody backs it or breaks it · z:<id> his secret, admitted · y:<id> confirmed · m:<id> talk about his motive · d the proof of the motive · w was the lost thing there before
   The rules (INRC.check): only the culprit is left once you know everything · no single thing you learn is enough · every innocent can be cleared · one trail may be false, and then the victim can tell you so · an innocent's lie comes with somebody who confirms the truth.
   INRC.cleared(C, K, id) → why he can't have done it (a clue) or null. INRC.judge(C, K, {who, why, how, pins: [trace, story, motive]}) → {right, n proofs 0-3, why, how}. */
var INRC={};
{const TR={sole:['star','ridge','smooth','patch','heel'],print:['loop','whorl','arch','tent','twin','spiral'],hand:['left','right'],carry:['match','button','liquorice','ticket','peanut','ribbon'],pen:['lean','back','block','loops','small'],shape:['tall','broad','round','slim','short']};
INRC.TR=TR;INRC.HOW=['window','key','hid','trick'];INRC.MOT=['debt','envy','love','grudge','secret','pride'];
INRC.rnd=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
/* what can go missing where: place → [thing, thing, …]; whoever works there is the victim */
INRC.OB={bar:['the tip jar','Vera’s good microphone','the piano’s middle C','the house trumpet'],paper:['tomorrow’s front page','the big E of the headline type','the crossword answers'],theatre:['the Golden Moustache','the second act','the moon from the backdrop'],docks:['a crate marked COLOUR','the foghorn','the captain’s parrot'],
 pawn:['a clock that runs backwards','eleven left gloves','a violin with a story'],hotel:['the master key','the lobby fern','a guest’s empty suitcase'],diner:['the pie recipe','the last lemon meringue','the good ladle'],tailor:['the mayor’s other trousers','a bolt of midnight cloth','the golden thimble'],
 station:['the hands of the station clock','the 9:15','the lost property box'],manor:['the Plume emerald','the portrait of Great-Aunt Nib','the silver sugar tongs'],police:['the inspector’s badge','the evidence locker’s lock','the sarge’s sandwich'],church:['the bell’s clapper','the big bass pipe','the poor box']};
/* 13s9g: animals that have been led away, and letters nobody signed */
INRC.PET={docks:['the captain’s parrot'],station:['the station cat'],manor:['Madame Plume’s poodle'],hotel:['the goldfish from room nine'],diner:['Dot’s cat, Meringue'],church:['the belfry pigeon'],theatre:['the rabbit from the second act'],police:['the police dog, Blink']};
INRC.PEN=['the letters signed “A Friend”','the nasty little notes','the valentines nobody sent','the letters with no name'];
INRC.SEC=['dance','poem','cats','knit','bake','opera'];
const pick=(r,L)=>L[Math.floor(r()*L.length)],mix=(r,L)=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return L;};
/* cast: {id: {at place, print, hand, pen, sh, clean: never a suspect}} · o.kind: 'pen' | 'coat' | 'pet' (13s9g) | 'watch' (13s9j), nothing = a theft · o.tr 'cloth' | 'smell' a trace in place of the shoe's (13s9l) */
INRC.make=(seed,rank=1,cast,o={})=>{for(let q=0;q<4000;q++){const C=one(seed+q*7919,rank,cast,o);if(C&&!INRC.check(C)){C.seed=seed;return C;}}return null;};
function one(seed,rk,cast,o){const r=INRC.rnd(seed),ids=Object.keys(cast),keep={};for(const i of ids)keep[cast[i].at]=keep[cast[i].at]||i;
 const OB=o.kind==='pet'?INRC.PET:INRC.OB,at=o.at||pick(r,Object.keys(OB).filter(p=>keep[p]&&!(o.not||[]).includes(p)));const v=o.v||keep[at];if(!v)return null;
 const n=o.n||(rk<2?3:rk<5?4:5),pool=mix(r,ids.filter(i=>i!==v&&!cast[i].clean));if(o.cul){const j=pool.indexOf(o.cul);if(j>=0)pool.splice(j,1);pool.unshift(o.cul);}if(pool.length<n)return null;const cul=pool[0],sus=pool.slice(0,n),inn=sus.slice(1),by=mix(r,ids.filter(i=>!sus.includes(i)&&i!==v));
 /* traces: people keep their fingers and their better hand, shoes and pockets change from case to case */
 const T=rk<2?['sole','print']:rk<4?mix(r,['sole','print','hand']).slice(0,2).concat('carry'):['sole','print','hand','carry'],X={},S={},kt={pen:'pen',coat:'shape',watch:'shape'}[o.kind];if(kt)T[Math.max(0,T.indexOf('sole'))]=kt;/* 13s9l: a scrap of cloth or a smell instead of the shoe */const tr=!kt&&o.tr&&T.includes('sole')?o.tr:null;if(tr)T[T.indexOf('sole')]=tr;/* 13s9g: the letters' handwriting, the build of whoever fetched the money */
 for(const i of sus)X[i]={sole:pick(r,TR.sole),print:cast[i].print,hand:cast[i].hand,carry:pick(r,TR.carry),pen:cast[i].pen,shape:cast[i].sh};if(tr)for(const i of sus)X[i][tr]=pick(r,TR[tr]);
 S.sole=[X[cul].sole];S.hand=[X[cul].hand];S.pen=[X[cul].pen];S.shape=[X[cul].shape];if(tr)S[tr]=[X[cul][tr]];/* a smudged print fits two kinds */S.print=mix(r,[X[cul].print,pick(r,TR.print.filter(k=>k!==X[cul].print))]);
 const late=!T.includes('carry')||rk<2||r()<.5;let own=cul;if(!late){own=pick(r,inn);while(X[cul].carry===X[own].carry)X[cul].carry=pick(r,TR.carry);}S.carry=[X[own].carry];
 for(const i of inn)if(late?i===inn[0]:i!==own&&r()<.3)X[i].carry=S.carry[0];
 /* where they say they were */const al={},sec={},pls=mix(r,by.filter(i=>cast[i].at!==at)),used=new Set();const w=()=>{for(const i of pls)if(!used.has(i)){used.add(i);return i;}return null;};
 const say=(i,ok)=>{const k=w();if(!k)return false;al[i]={pl:cast[k].at,w:k,ok,why:ok?null:pick(r,['closed','notseen','other'])};return true;};if(!say(cul,0))return null;
 const L=mix(r,inn),sh=rk>=3?1:0;L.forEach((i,j)=>{if(j<sh){if(!say(i,0))return;const y=w();if(y)sec[i]={k:pick(r,INRC.SEC),y};}else if(j<sh+Math.max(1,Math.floor((n-1)/2)))say(i,1);else al[i]={pl:null,w:null,ok:null,why:pick(r,['bed','walk','radio'])};});
 for(const i of sus)if(!al[i])return null;for(const i of inn)if(al[i].ok===0&&!sec[i])return null;
 /* motives: his own, and a couple of others who'd have had a reason too */const mk=mix(r,INRC.MOT.filter(m=>o.kind!=='pen'||m!=='envy')),mot={},tell=mix(r,ids.filter(i=>i!==cul));let m=0;if(o.mot){mk.splice(mk.indexOf(o.mot),1);mk.unshift(o.mot);}for(const i of[cul,...mix(r,inn).slice(0,rk<2?1:2)])mot[i]={k:mk[m++],g:tell.find(g=>g!==i&&!Object.values(mot).some(q=>q.g===g))};
 const doc={pl:cast[cul].at===at?cast[mot[cul].g].at:cast[cul].at,k:mot[cul].k};
 return{seed,rk,at,v,ob:o.ob||pick(r,o.kind==='pen'?INRC.PEN:OB[at]),...(o.kind?{kind:o.kind}:{}),h:8+Math.floor(r()*4),how:pick(r,INRC.HOW),cul,sus:mix(r,sus),T,S,X,al,sec,mot,doc,late,own};}
/* everything there is to learn */
INRC.all=C=>{const K=new Set(['s:how','d']);for(const t of C.T){K.add('s:'+t);for(const i of C.sus)K.add('x:'+i+':'+t);}if(C.T.includes('carry'))K.add('w');for(const i of C.sus){K.add('a:'+i);if(C.al[i].w)K.add('c:'+i);if(C.sec[i]){K.add('z:'+i);K.add('y:'+i);}if(C.mot[i])K.add('m:'+i);}return K;};
INRC.fits=(C,i,t)=>C.S[t].includes(C.X[i][t]);
INRC.cleared=(C,K,i)=>{for(const t of C.T){if(!K.has('s:'+t)||!K.has('x:'+i+':'+t)||INRC.fits(C,i,t))continue;if(t==='carry'&&!(K.has('w')&&C.late))continue;return'x:'+i+':'+t;}
 if(K.has('c:'+i)&&C.al[i].ok===1)return'c:'+i;if(K.has('y:'+i))return'y:'+i;return null;};
INRC.left=(C,K)=>C.sus.filter(i=>!INRC.cleared(C,K,i));
/* '' = fair, else what's wrong */
INRC.check=C=>{const K=INRC.all(C),L=INRC.left(C,K);if(L.length!==1||L[0]!==C.cul)return'not one left';/* told apart by the traces alone or with stories: never by one thing */
 for(const t of C.T){const f=C.sus.filter(i=>INRC.fits(C,i,t));if((t!=='carry'||C.late)&&f.length<2)return'a single trace gives him away: '+t;}
 const T=new Set([...K].filter(k=>!/^[cyz]:/.test(k)));/* the traces alone never clear everybody but him at the first rank's three suspects only by luck: at least two different ones are needed */
 const need=t=>{const q=new Set(T);for(const k of T)if(k==='s:'+t)q.delete(k);return INRC.left(C,q).length;};if(INRC.left(C,T).length===1&&!C.T.some(t=>need(t)>1))return'too much';
 if(C.al[C.cul].ok!==0||!C.mot[C.cul]||!C.mot[C.cul].g)return'nothing on him';if(C.sus.filter(i=>C.mot[i]).length<2)return'one motive only';for(const i in C.mot)if(!C.mot[i].g)return'nobody tells';
 for(const i in C.sec)if(!C.sec[i].y||C.sus.includes(C.sec[i].y))return'secret';return'';};
/* does this clue really point at him */
INRC.points=(C,k,i)=>{if(!k)return false;if(k==='d')return i===C.cul;const m=/^([a-z]):(\w+)(?::(\w+))?$/.exec(k);if(!m)return false;if(m[1]==='x')return m[2]===i&&INRC.fits(C,i,m[3])&&(m[3]!=='carry'||C.late);if(m[1]==='c')return m[2]===i&&C.al[i].ok===0&&!C.sec[i];if(m[1]==='m')return m[2]===i;return false;};
INRC.judge=(C,K,A)=>{const P=(A.pins||[]).map((k,j)=>!!k&&K.has(k)&&(j===0?/^x:/:j===1?/^c:/:/^(d$|m:)/).test(k)&&INRC.points(C,k,A.who));return{right:A.who===C.cul,n:P.filter(Boolean).length,P,why:A.why===C.mot[C.cul].k,how:A.how===C.how};};
}
