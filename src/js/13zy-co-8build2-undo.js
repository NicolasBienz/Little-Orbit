/* ---------- playing with friends: undo and redo (13zy-co-8build2-undo) ----------
   Alone, a step back puts the whole planet back as it was (04: undoStack, texts). With friends there that would also take away what they have built since. So while a planet is open (CO.role) a step is only what he himself changed: S: '~step:number' → {c [[table, key, text before, text after]...], cr coins, st storage, lk looks, n the wish it was (guest)}.
   The stacks keep their shape (texts, so whoever counts them, or writes in them, goes on working): after his commit the text begin() has put there becomes such a step. Undo puts back only what still reads as he left it; the rest somebody else has changed since. Coins and storage in proportion.
   The host's texts from before are turned into steps when his planet opens: each compared with the next. What a guest changed while the host was in the middle of something (COB.D, fcr, fst) isn't the host's step. */
{
const I=COW.in,TAB=I.TAB,J=JSON.stringify,S=new Map(),MARK='~step:',isS=t=>typeof t==='string'&&t.startsWith(MARK);let ns=0;
const make=s=>{const k=MARK+(++ns);S.set(k,s);if(S.size>400)for(const q of S.keys()){if(S.size<=300)break;if(!undoStack.includes(q)&&!redoStack.includes(q))S.delete(q);}return k;};
/* what the others had done when a text was made */
const at=new Map(),note=t=>{if(CO.role&&typeof t==='string'){at.set(t,{n:COB.fn,cr:COB.fcr||0,st:{...COB.fst}});if(at.size>90)at.delete(at.keys().next().value);}return t;};
{const n0=snapState;snapState=()=>note(n0());const m0=startMove;startMove=function(){const r=m0.apply(this,arguments);if(CO.role&&moving&&moving.snap)note(moving.snap);return r;};}
/* the difference between two planets. b null: the one that is there */
const txt=(t,r)=>r==null?undefined:I.textOf(t,r),diff=(a,b,A)=>{const c=[],o=b||state,mineK=q=>!A||!((COB.D.get(q)||0)>A.n);
  for(const t of TAB){const X=a[t]||{},Y=o[t]||{};for(const k in X)if(!(k in Y)||X[k]!==Y[k]){if(!b&&t==='items'&&COW.hand(k))continue;const p=txt(t,X[k]),q=txt(t,Y[k]);if(p!==q&&!COB.same(p,q)&&mineK(t+'\n'+k)&&p!==undefined)c.push([t,k,p,q]);else if(p===undefined&&q!==undefined&&mineK(t+'\n'+k)&&!k.startsWith('wz'))c.push([t,k,p,q]);}for(const k in Y)if(!(k in X)){const q=txt(t,Y[k]);if(q!==undefined&&mineK(t+'\n'+k))c.push([t,k,undefined,q]);}}
  for(const k of['water','paths']){const p=a[k]===undefined?undefined:J(a[k]),q=o[k]===undefined?undefined:J(o[k]);if(p!==q&&mineK('*\n'+k))c.push(['*',k,p,q]);}
  const X=a.wild&&a.wild.x||{},Y=o.wild&&o.wild.x||{};for(const k of new Set([...Object.keys(X),...Object.keys(Y)]))if(X[k]!==Y[k]&&mineK('wild\n'+k))c.push(['wild',k,X[k],Y[k]]);
  const st={},f=!b&&COB.fst||{},g=A&&A.st||{};for(const t of new Set([...Object.keys(a.storage||{}),...Object.keys(o.storage||{})])){const n=(o.storage[t]||0)-((a.storage||{})[t]||0)-(b?0:(f[t]||0)-(g[t]||0));if(n)st[t]=n;}
  const lk={},p=a.stLk||{},q=o.stLk||{};for(const t in st)if(J(p[t])!==J(q[t]))lk[t]=[p[t],q[t]];
  const u=b?b.credits:state.credits;return{c,st,lk,cr:crFree()||a.credits==null||u==null?0:Math.round(u-a.credits-(b||!A?0:(COB.fcr||0)-A.cr))};};
const empty=s=>!s.c.length&&!Object.keys(s.st).length&&!s.cr;
/* texts on a stack → steps. to = what comes after the topmost: a planet, or null = the one that is there */
const turn=(L,to,rev)=>{let next=to;for(let i=L.length-1;i>=0;i--){if(isS(L[i]))break;let a;try{a=JSON.parse(L[i]);}catch(e){L.splice(0,i+1);break;}const s=rev?diff(next||now_(),a):diff(a,next,next?null:at.get(L[i]));next=a;if(empty(s))L.splice(i,1);else L[i]=make(s);}};
const now_=()=>JSON.parse(snapState());
/* after his own commit. mine = the guest's: sends it, and says what it was */
let run=null;COB.after=mine=>{const L=undoStack,top=L[L.length-1],raw=top!==undefined&&!isS(top);
  if(mine){const cr1=null,w=mine();if(raw){while(L.length&&!isS(L[L.length-1]))L.pop();if(w){const s={c:w.c.map(q=>[q[0],q[1],q[3],q[2]]),st:{...w.st},lk:{},cr:-w.cr,n:w.n,ns:[w.n]};const k=make(s);L.push(k);run=drag?{k,drag}:null;}}
    /* one pull of the mouse over many things: one step */else if(w&&run&&run.drag===drag&&drag&&S.has(run.k)&&L.includes(run.k)){const s=S.get(run.k);join(s,w);}else if(!drag)run=null;$('bUndo').disabled=!L.length;$('bRedo').disabled=!redoStack.length;return;}
  if(raw){const a=JSON.parse(top);turn(L,null);const k=L[L.length-1];run=drag&&isS(k)?{k,drag,a,A:at.get(top)}:null;}
  else if(run&&run.a&&drag&&run.drag===drag&&L[L.length-1]===run.k)S.set(run.k,diff(run.a,null,run.A));else if(!drag)run=null;
  $('bUndo').disabled=!L.length;$('bRedo').disabled=!redoStack.length;};
const join=(s,w)=>{const M=new Map(s.c.map(q=>[q[0]+'\n'+q[1],q]));for(const[t,k,x,b]of w.c){const q=M.get(t+'\n'+k);if(q)q[3]=x;else s.c.push([t,k,b,x]);}for(const t in w.st)s.st[t]=(s.st[t]||0)+w.st[t];s.cr-=w.cr;s.ns.push(w.n);};
/* the host said no to a wish: there's nothing to undo */
COB.lostStep=n=>{for(const L of[undoStack,redoStack])for(let i=L.length-1;i>=0;i--){const s=S.get(L[i]);if(!s||!s.ns||!s.ns.includes(n))continue;if(s.ns.length<2)L.splice(i,1);else s.ns=s.ns.filter(q=>q!==n);}if(!fp){$('bUndo').disabled=!undoStack.length;$('bRedo').disabled=!redoStack.length;}};
/* dir 1: back to how it was, 0: again as he made it */
const step=(s,dir)=>{const has=COW.in.has,W=new Map();let L=[];for(const q of s.c){const[t,k]=q,want=dir?q[2]:q[3],is=dir?q[3]:q[2],v=COB.hm.get(t+'\n'+k);if(v&&v!==CO.id)continue;if(t==='wild'?(COB.textAt(t,k)||'')===(is||''):COB.same(COB.textAt(t,k),is))L.push([t,k,want,is]);}
  /* a lot only goes if nothing of the others stands on it, a thing only comes back if its lot is there */
  for(const q of L)W.set(q[0]+'\n'+q[1],q);const bad=new Set();for(const q of L)if(q[0]==='lots'&&q[2]===undefined)for(const t of['walls','floors','items'])for(const k in state[t])if(state[t][k].lot===q[1]&&!(W.has(t+'\n'+k)&&W.get(t+'\n'+k)[2]===undefined))bad.add(q[1]);
  L=L.filter(q=>{if(q[0]==='lots')return!bad.has(q[1]);if(!['walls','floors','items'].includes(q[0])||q[2]===undefined)return true;const l=JSON.parse(q[2]).lot;return!l||has(state.lots,l)&&!(W.get('lots\n'+l)&&W.get('lots\n'+l)[2]===undefined&&!bad.has(l))||W.get('lots\n'+l)&&W.get('lots\n'+l)[2]!==undefined;});
  if(!L.length&&s.c.length){toast('Somebody has changed that since');return null;}const all=L.length===s.c.length,p=s.c.length?L.length/s.c.length:1,sg=dir?-1:1,cr=crFree()?0:Math.round(sg*s.cr*p);if(cr<0&&state.credits+cr<0){toast(`Not enough credits · ₵${fmt(-cr)}`);return false;}
  const st={};for(const t in s.st){let n=sg*s.st[t];if(!all)n=Math.trunc(n*p);if(stored(t)+n<0)n=-stored(t);if(n)st[t]=n;}
  if(CO.role!=='guest'){const pk=(f)=>{const o={walls:{},lots:{}};for(const q of L)if((q[0]==='walls'||q[0]==='lots')&&q[f]!==undefined)o[q[0]][q[1]]=JSON.parse(q[f]);return o;};if(!matSwap(pk(3),pk(2)))return false;}
  for(const[t,k,want]of L){if(t==='wild'){if(want===undefined)delete state.wild.x[k];else state.wild.x[k]=want;WCL.again(parseInt(k,36));}else I.put(t,k,want===undefined?null:JSON.parse(want));}
  for(const t in st){const n=stored(t)+st[t];if(n>0)state.storage[t]=n;else delete state.storage[t];}for(const t in s.lk){const v=s.lk[t][dir?0:1];const X={...(state.stLk||{})};if(v&&stored(t))X[t]=v;else delete X[t];if(Object.keys(X).length)state.stLk=X;else delete state.stLk;}
  if(cr)state.credits+=cr;I.draw(1e9);COB.tidy();return{c:L.map(q=>dir?[q[0],q[1],q[2],q[3]]:[q[0],q[1],q[3],q[2]]),st:Object.fromEntries(Object.entries(st).map(([t,n])=>[t,sg*n])),lk:s.lk,cr:sg*cr,n:s.n,ns:s.ns};};
const go=(dir,A,B,f0,a)=>{if(moving&&!COB.moveOff){return f0.apply(null,a);}const k=A[A.length-1];if(k!==undefined&&!isS(k)&&CO.role)turn(A,null,!dir);const t=A[A.length-1];if(t===undefined||!isS(t))return f0.apply(null,a);
  A.pop();const s=S.get(t);if(!s){$('bUndo').disabled=!undoStack.length;return toast('Nothing to undo');}const G=COB.on;
  /* a pull over many things went as several wishes: they go back one by one, the last first */const r=step(s,dir);if(r===false){A.push(t);return;}if(!r){commit();return;}cue('swap');const nk=make(r);B.push(nk);pending=null;
  if(G){if(s.ns&&s.ns.length>1){/* no single wish to name: the host works out the coins again */COB.un(0);}else COB.un(s.n||0);const n0=COB.stat().sent;try{commit();}finally{COB.un(0);}const n1=COB.stat().sent;r.n=n1>n0?n1:0;r.ns=r.n?[r.n]:[];}else{COB.self=1;try{commit();}finally{COB.self=0;}for(const[t,k]of r.c)COW.in.see(t,k);COB.note('h',r.c.map(q=>[q[0],q[1],q[2]&&q[0]!=='wild'?JSON.parse(q[2]):null,null]));}renderTray();};
{const u0=undo,r0=redo;undo=function(){return go(1,undoStack,redoStack,u0,arguments);};redo=function(){return go(0,redoStack,undoStack,r0,arguments);};}
/* the planet opens: what he did before becomes steps too, a few milliseconds a frame */
CO.when('start',r=>{run=null;if(r!=='host')return;if(!undoStack.length&&!redoStack.length)return;const t0=performance.now(),late=()=>performance.now()-t0>700;const tail=now_();let i=undoStack.length-1,next=tail;for(const L of[undoStack])for(;i>=0;i--){if(isS(L[i]))break;let a;try{a=JSON.parse(L[i]);}catch(e){L.splice(0,i+1);break;}if(late()){/* further back: no more */L.splice(0,i+1);break;}const s=diff(a,next);next=a;if(empty(s))L.splice(i,1);else L[i]=make(s);}
  next=tail;for(let j=redoStack.length-1;j>=0;j--){if(isS(redoStack[j]))break;let a;try{a=JSON.parse(redoStack[j]);}catch(e){redoStack.splice(0,j+1);break;}if(late()){redoStack.splice(0,j+1);break;}const s=diff(next,a);next=a;if(empty(s))redoStack.splice(j,1);else redoStack[j]=make(s);}});
COB.steps=()=>[undoStack.map(k=>isS(k)?S.get(k):k.length),redoStack.map(k=>isS(k)?S.get(k):k.length)];
}
