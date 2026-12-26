/* The Maze's difficulty (13h0). First tools/worlds/go.js, then this file, then one at a time:
   LVSCREEN()   the class screen for the Maze (take a picture after it); LVSCREEN(1) clicks Normal, (2) Hard
   LVGO(i)      lands on the Maze at level i; LVNUM() some seconds later: enemies, health, damage of a bite and of a boss's blow
   LVMS()       milliseconds of script a frame for mazeTick, and how many bodies are near (at the camera's place now) */
window.LVSCREEN=i=>{CLAS.edit('maze');if(i!=null)document.querySelector('#clsPan [data-d="'+i+'"]').click();return{on:profile.mzDif,b:[...document.querySelectorAll('#clsPan .d')].map(b=>b.innerText.replace(/\n/g,' ')+(b.classList.contains('on')?' <':''))};};
window.LVGO=i=>{const p=document.getElementById('clsPan');if(p)p.hidden=true;profile.mzDif=i;GOTO('nhome');setTimeout(()=>GOTO('maze'),1500);return i;};
window.LVNUM=()=>{const L=MZ.mons.filter(E=>!E.dead),h0=hurt,got=[];const E=L.find(E=>!E.role&&!E.den),p0=E.p.clone(),wl=E.wl;E.wl=null;hurt=d=>{got.push(+d.toFixed(1));return false;};const s0=mzSees;mzSees=()=>true;try{E.p.copy(fp.p);const y=fp.p.clone();mzBonk(E,'Bite');fp.p.copy(y);bhHurt.call(null,{k:'t'},0,0,BH_DMG,0,0);}catch(e){got.push(String(e));}hurt=h0;mzSees=s0;E.p.copy(p0);E.wl=wl;fp.vy=0;
 const g=new THREE.Group(),m=MBS.mimic({p:fp.p.clone().multiplyScalar(R),f:fp.f.clone(),g}),B=MBS.make('king',{c:fp.p.clone(),r:9,f:fp.f.clone(),g}),o={lv:mzLevel().n,mons:MZ.mons.length,head:E.part[7],leg:E.part[0],bite:got[0],wild:+mzWild().toFixed(2),mimic:m.hp,king:B.hp,mimicBite:MBS.dm(20),boss:mzBig(BH_DMG)};m.remove();B.remove();return o;};
window.LVMS=()=>{let s=0;const n=30;for(let i=0;i<n;i++){const t=performance.now();mazeTick(1/60);s+=performance.now()-t;}return{ms:+(s/n).toFixed(2),near:MZ.mons.filter(E=>E.mdl&&E.mdl.root.parent===MZ.g).length,all:MZ.mons.length};};
'ok'
