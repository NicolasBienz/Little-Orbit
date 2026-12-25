/* things half way through, for DO= of old.sh: a diner that's open with workers (house.js and start.js of that version ran before), a run in the Depths, a mission on the War Zone. HALF() starts them, HALFSEE() = what the save knows of them */
(()=>{const out=[],T=(n,f)=>{try{out.push(n+' '+f());}catch(e){out.push(n+' ERROR '+e.stack.slice(0,300));}};
window.HALFSEE=()=>{const m=PW.S('maze'),w=PW.S('sparta'),r=(profile.rst||{}).nhome||{};return JSON.stringify({diner:{lot:r.lot,rm:(state.lots[r.lot]||{}).rm,open:r.open,unl:r.unl,staff:r.staff,tot:r.tot,hist:(r.hist||[]).length},run:m.run&&{d:m.run.d,seed:m.run.seed,rel:m.run.rel,bag:m.run.bag,b0:m.run.b0&&m.run.b0.bag},best:m.best,front:w.f,men:w.men,go:w.go,own:w.own,up:w.up});};
window.HALF=()=>{
 T('diner',()=>{if(typeof rslSave!=='function')return'none';const a=START(window.HALFSTAFF||{cook:1,waiter:1,cashier:1,dish:1},{food:400});RUN(200);commit();save();return a.slice(0,30)+ JSON.stringify(rslSave().staff)+' open '+rslSave().open;});
 T('maze',()=>{GOTO('maze');MZRN.start({d:4,x:{seed:12345}});for(let i=0;i<120&&!MZRD.on;i++)STEP(1);const r=MZRD.run;r.bag={credits:640,mzamber:7};r.rel={ring:1};r.b0=JSON.parse(JSON.stringify({bag:r.bag,rel:r.rel,key:0,kills:3,n:{}}));const s=PW.S('maze');s.run=s.run||r;PW.save();return'depth '+r.d+' below '+MZRD.on+' saved '+!!s.run;});
 T('war',()=>{if(MZRD.on)MZRN.park();GOTO('sparta');const w=PW.S('sparta');const f=wzF();f.t=2;f.k=0;f.l={};w.men=[{n:'Testos',x:4}];w.go=1;PW.save();return JSON.stringify(f);});
 T('home',()=>{GOTO('nhome');saveProfile();return here();});return out.join('\n');};
return HALF()+'\n'+HALFSEE();})()
