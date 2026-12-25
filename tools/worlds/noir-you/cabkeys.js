/* drives one fare with key events through every listener of the game, one decision a frame (30 a second) */
window.CABKEYS=(kind,secs,v=4.5)=>{const s0=STEP,ev=(t,c)=>(document.activeElement||document.body).dispatchEvent(new KeyboardEvent(t,{code:c,key:c.replace('Key','').toLowerCase(),bubbles:true,cancelable:true})),held=new Set();let bad=0;
 window.STEP=(n,dt)=>{const w=[...keys];keys.clear();CAR.keys.clear();for(const c of held)if(!w.includes(c)){ev('keyup',c);held.delete(c);}
  /* what is held stays held, as the browser keeps it */for(const c of held){keys.add(c);}for(const c of w)if(!held.has(c)){ev('keydown',c);held.add(c);if(!keys.has(c)&&!CAR.keys.has(c))bad++;}
  s0(n,dt);};
 const c0=state.credits,p0=PW.S('noir').k.p;let r;try{r=TBOT(secs,{one:1,k:kind,v});}finally{window.STEP=s0;for(const c of held)ev('keyup',c);}
 return kind+' '+r+' | paid '+(state.credits-c0)+' pts '+(PW.S('noir').k.p-p0)+' | presses that did not arrive '+bad+' | '+$('toast').textContent;};1
