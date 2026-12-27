/* pictures and checks of what his businesses do together (13n5fd*). After lot.js, biz.js (and house.js as window.HOUSE for 'rst').
   LSET('rst'|'store'|...) a stocked open one, served 10 · LRUN(s) all engines · LRUSH(i) the group i asks now · LDOIT() accepts and prepares everything by its own marks · LFAST(seconds) */
(()=>{const W=window;
W.LSET=(k,o={n:4,nice:1})=>{profile.skills={...profile.skills,fd1:1};delete profile.bzg;BZV.care={};BL(1);if(RSL.on)rslStop();bzStop();if(k==='rst'){BCLEAR(10,10);__t.evalT(W.HOUSE);const L=state.lots.tst;L.rs=1;rebuild();commit();for(const q in FOOD_ING)profile.res[q]=40;fp.p.copy(L_(5,6.4,0).normalize());fp.y=0;LRUN(4);rslOpenSet(true);rslSave().tot.served=12;}else{BHOUSE(k,o);if(k==='store')BSTOCK(4,30);LRUN(3);bzSave(k).tot.served=12;}state.credits=9000;return k==='rst'?RSL.V.miss.join():BSTAT(k);};
W.LRUN=(s,dt=.05)=>{for(let i=0;i<s/dt;i++){VC.tick(dt);if(fp)fp.y=fp.y||0;try{swingStep(dt);}catch(e){}bolTick(dt);}return JSON.stringify(profile.bzg||{});};
W.LRUSH=(k,i=0)=>{BZV.rushStart(k,i);LRUN(.6);return JSON.stringify(profile.bzg.r);};
W.LTODO=()=>[...(RSL.todo||[]),...(BZV.todo||[])].filter(o=>o.do);
W.LDOIT=()=>{const r=profile.bzg.r;r.st='prep';r.t=99;LRUN(.5);let n=0;for(let i=0;i<12;i++){const o=LTODO().find(o=>o.k==='put'||o.k==='box');if(!o)break;o.do();n++;LRUN(.4);}return n+' '+JSON.stringify(r);};
return'ladder ready';})()
