/* sh tools/items/r.sh file tools/worlds/noir-you/playcase.js   then  r.sh eval 'PLAYC(seed, rank)'  or 'PLAYCS(20, 5)'
   Plays a whole case through the real conversations (clicking answers), the glass and the board, on Inkwell: is every clue within reach, does the solving pay? */
window.SAYS=()=>dlg?{who:dlg.id,line:dlg.lines[dlg.i],ans:(dlg.ans||[]).map(a=>a[0].replace(/<[^>]+>/g,''))}:null;
window.ANS=re=>{let g=0;while(dlg&&(twBusy()||dlg.i<dlg.lines.length-1)&&g++<40)advanceDlg();if(!dlg||!dlg.ans)return false;const i=dlg.ans.findIndex(a=>re.test(a[0].replace(/<[^>]+>/g,'')));if(i<0)return false;bolAnswer(i);return true;};
window.BYE=()=>{let g=0;while(dlg&&g++<30){if(!ANS(/So long|Never mind|That’s all|I’ll find it|^Fine|Leave it|Not today|^Right$/))if(!ANS(/./))closeDlg();}};
window.INRGL=()=>{const M=INR.lens.M();if(!M)return;for(const t of M.th||[]){const c=document.querySelector('#inrLens canvas'),b=c.getBoundingClientRect();const o={clientX:b.left+t.x/960*b.width,clientY:b.top+t.y/560*b.height,bubbles:true};c.dispatchEvent(new PointerEvent('pointerdown',o));}INR.lens.close();};
window.PLAYC=(seed,rk)=>{const S=INR.S(),log=[];S.role='detective';const C=seed===null?S.cs.C:INRC.make(seed,rk,INR_CAST);if(seed!==null)INR.take(C);const K=()=>S.cs.K,T0=Object.fromEntries(Object.entries(S.p).map(([k,v])=>[k,{...v}]));let n=0,moves=0;
 INR.talk(C.v);ANS(/want it/);BYE();if(!K().includes('v'))log.push('victim');for(const t of[...C.T,'how']){INR.lens.scene(t);INRGL();}
 const goal=INRC.all(C);const tell=(id,f)=>{INR.talk(id);moves++;const r=f();BYE();return r;};
 /* somebody who won't talk: say it the way that works on them */const coax=id=>{if(dlg&&/Be charming/.test(SAYS()?.ans.join()||'')){const k=INRT.KEY[INR_CAST[id].tone];ANS({straight:/Straight/,charm:/charming/,press:/Lean/,bluff:/Bluff/}[k]);ANS(/Go on/);}};
 for(let q=0;q<3;q++){if(C.T.includes('carry'))tell(C.v,()=>ANS(/Ask about the /));for(const i of C.sus){tell(i,()=>ANS(/Where were you/));tell(i,()=>{if(ANS(/Look them over/))INRGL();});tell(i,()=>{if(ANS(/Hold this|prints from/)){coax(i);INR.lens.close();}});}
  for(const i of C.sus){const a=C.al[i];if(a.w)tell(a.w,()=>{if(ANS(new RegExp('Was '+INR.nm(i)+' here')))coax(a.w);});}for(const i of C.sus)tell(i,()=>{if(ANS(/You weren/))ANS(/safe with me/);});for(const i in C.sec)tell(C.sec[i].y,()=>ANS(/busy last night/));
  for(const i in C.mot)tell(C.mot[i].g,()=>{if(ANS(/Ask about somebody/)&&ANS(new RegExp('^'+INR.nm(i))))coax(C.mot[i].g);});}
 const bin=INR.evid().find(s=>s.clue==='d');if(!bin||!bin.on())log.push('no bin');else INR.learn('d');for(const k of goal)if(!K().includes(k))log.push(k);
 const who=INRC.left(C,new Set(K()));if(who.length!==1||who[0]!==C.cul)log.push('left '+who);const cr=state.credits,A={who:C.cul,why:C.mot[C.cul].k,how:C.how,pins:[C.T.map(t=>'x:'+C.cul+':'+t).find(k=>INRC.points(C,k,C.cul)),'c:'+C.cul,'d']};INR.accuse(A);while(dlg&&n++<20)ANS(/./);for(const f of INR.tick)f(.05);/* the pay comes once the talk is over */if(!CREATIVE&&!(state.credits>cr))log.push('no pay');
 if(seed===null)return{seed,rk,bad:log.filter(q=>q!=='victim'),moves,pay:state.credits-cr};const L=S.log[S.log.length-1];if(!L.full)log.push('not full '+JSON.stringify(L));return{seed,rk,bad:log,moves,pay:state.credits-cr};};
window.PLAYCS=(n,rk)=>{const out=[];let bad=0,mv=0,pay=0;for(let i=1;i<=n;i++){const r=PLAYC(i*17+rk,rk);if(r.bad.length){bad++;if(out.length<4)out.push(r);}mv+=r.moves;pay+=r.pay;}return JSON.stringify({rk,n,bad,moves:Math.round(mv/n),pay:Math.round(pay/n),out});};
'PLAYC PLAYCS'
