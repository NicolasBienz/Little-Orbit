/* ---------- The Depths: relics (13h6) ----------
   After every floor one of three (MZRN.hatch, the panel at the hatch); they last for the run and stack: run.rel {id: how many}.
   REL: a row each {id, n name, q 0 common 1 rare 2 epic, max how many, d(n) its one line with n of them, i drawing on 28 x 28}. What they do is worked out in four places: calc (a shot or blow on a monster), MZRN.killed, the wrapper of hurt (what hits you), MZRN.relTick; numbers like
   speed, health, how fast you shoot come from MZRN.cool, hpMax, buffMul. MZRN.has(id) = how many. MZRorb = a water drop against the walls.
   A new one: a row, and its line in the right place. Test: MZRN.relTest(). */
const REL=MZRN.REL=[];
{
const V3=THREE.Vector3,_a=new V3(),_b=new V3(),pc=v=>Math.round(v*100)+'%',has=MZRN.has=id=>MZRD.run&&MZRD.on&&MZRD.run.rel[id]||0;
const drop='<path d="M14 5c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z" fill="#5ac8ff"/>',heart=(c='#ff5a6a')=>`<path d="M14 22C7 17 5.500 13.500 6.500 10.500 8 7 12 7 14 10.500 16 7 20 7 21.500 10.500 22.500 13.500 21 17 14 22Z" fill="${c}"/>`,shield=c=>`<path d="M14 5l8 2.500c0 7-2 12-8 15.500-6-3.500-8-8.500-8-15.500Z" fill="${c}"/>`,sm=(x,y,s,a)=>`<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`,coin='<circle cx="14" cy="14" r="7.500" fill="#ffd24a"/><path d="M16.500 11.500a3.500 3.500 0 1 0 0 5M14 8.500v11" fill="none"/>',boot='<path d="M9 6h6v8c3 .5 7 1.500 7 5v2.500H9Z" fill="#c98a4a"/><path d="M8 21.500h15"/>',eye='<path d="M4.500 14c4-7 15-7 19 0-4 7-15 7-19 0Z"/><circle cx="14" cy="14" r="3.500" fill="#14112b"/>',mon='<path d="M7 20c-2-9 3-13 7-13s9 4 7 13l-3-2-2 2-2-2-2 2-2-2Z" fill="#b06aff"/><circle cx="11.500" cy="12.500" r="1.700"/><circle cx="16.500" cy="12.500" r="1.700"/>',star=c=>`<path d="M14 4.500l2.700 6 6.300.700-4.700 4.300 1.300 6.500L14 18.700 8.400 22l1.300-6.500L5 11.200l6.300-.7Z" fill="${c}"/>`;
const r=(id,n,q,max,d,i,o)=>REL.push({id,n,q,max,d,i,...o});
/* --- how hard you hit --- */
r('pump','Big pump',0,6,n=>`+${25*n}% damage`,drop+'<path d="M11.500 17a3 3 0 0 0 2.500 2.500" fill="none" stroke="#fff"/>');
r('quick','Quick finger',0,5,n=>`+${15*n}% fire rate`,'<path d="M12 5h5l-3 7h5L10 23l2-8H8Z" fill="#ffd24a"/>');
r('flood','Fifth is a flood',1,3,n=>`Every 5th shot: ×2 within ${2.5+n*.8} m`,'<path d="M4.500 12c3-4 6 0 9.500 0s6-4 9.500 0v9h-19Z" fill="#5ac8ff"/><path d="M4.500 16.500c3-3 6 0 9.500 0s6-3 9.500 0" fill="none"/>');
r('hop','Skipping stone',1,3,n=>`Hits jump to ${n} more monster${n>1?'s':''} · 60%`,'<path d="M4.500 20c1-9 6-9 7 0 1-7 5-7 6 0 .600-4 3-5 4.500-3" fill="none" stroke-width="2.600" stroke="#fff"/><circle cx="22" cy="10" r="3" fill="#5ac8ff"/>');
r('ric','Rubber drops',0,3,n=>`Shots bounce off walls ${n}×`,'<path d="M22 4.500v19" stroke-width="3"/><path d="M5 7l15 6L7 21" fill="none" stroke="#5ac8ff" stroke-width="2.800"/><circle cx="6.500" cy="21" r="2.700" fill="#5ac8ff"/>');
r('split','Seed pod',1,2,n=>`Kills burst into ${3*n} drops`,sm(-1,-1,.7,drop)+sm(9,-1,.7,drop)+sm(4,9,.7,drop));
r('cold','Ice cube',0,3,n=>`Every ${6-n}th hit slows ×2 for 3 s`,'<path d="M6 10l8-4.500 8 4.500v8l-8 4.500-8-4.500Z" fill="#a8e8ff"/><path d="M6 10l8 4.500 8-4.500M14 14.500v8" fill="none"/>');
r('crit','Lucky clover',0,4,n=>`${12*n}% chance of ×3 damage`,'<path d="M14 14v9" stroke-width="2.600"/><circle cx="10" cy="10" r="4.200" fill="#5ad88a"/><circle cx="18" cy="10" r="4.200" fill="#5ad88a"/><circle cx="10.500" cy="16" r="4" fill="#5ad88a"/><circle cx="17.500" cy="16" r="4" fill="#5ad88a"/>');
r('near','Boxing glove',0,3,n=>`+${60*n}% damage within 5 m`,'<path d="M8 8c4-4 13-3 13 4 0 5-3 6-3 6H9s-4-5-1-10Z" fill="#ff5a4a"/><path d="M9 18.500h9V23H9Z"/><path d="M8 13c3 0 5-1 5-3" fill="none"/>');
r('farr','Spyglass',0,3,n=>`+${60*n}% damage beyond 10 m`,'<path d="M5 17l9-7 3.500 4.500-9 7Z" fill="#c98a4a"/><path d="M13.500 8.500l6-4.500 5 6.500-6 4.500Z" fill="#ffd24a"/>');
r('full','Fresh start',0,3,n=>`+${35*n}% damage at full health`,heart('#5ad88a')+'<path d="M14 11.500v6M11 14.500h6" stroke="#fff"/>');
r('rage','Red mist',0,3,n=>`+${60*n}% damage below 40% health`,heart()+'<path d="M14 10.500l-2.500 4h4l-2 4.500" fill="none" stroke="#fff"/>');
r('rest','Deep breath',0,2,n=>`First shot after 2 s: ×${1+2*n}`,'<circle cx="14" cy="14" r="8.500" fill="#e4f6ff"/><path d="M14 8.500V14l4 2.500" fill="none" stroke-width="2.400"/>');
r('combo','Streak',1,2,n=>`+${4*n}% damage a kill, until you're hit`,star('#ffd24a')+'<path d="M14 10.500v6M11 13.500h6"/>');
r('twin','Second finger',1,3,n=>`${20*n}% chance of a double shot`,sm(-1,1,.8,drop)+sm(7,1,.8,drop));
r('heavy','Bowling ball',2,1,()=>'×2 damage · fires 40% slower','<circle cx="14" cy="14" r="8.800" fill="#3a3164"/><circle cx="12" cy="10" r="1.300"/><circle cx="16.500" cy="10.500" r="1.300"/><circle cx="13.500" cy="14" r="1.300"/>');
r('glass','Glass heart',2,1,()=>'×1.8 damage · half your health',heart('#c8f4ff')+'<path d="M14 11l-2 4 3 1.500-1.500 4" fill="none"/>');
r('hot','Boiler',1,2,n=>`+${40*n}% fire rate for 4 s after a kill`,'<path d="M14 4.500c6 6 7.500 9 7.500 12a7.500 7 0 0 1-15 0c0-3 2-4 3-7 1.500 1 2 2 2 3.500 2-2 3-5 2.500-8.500Z" fill="#ff8a3c"/><path d="M14 14c2.500 2.500 3 4 3 5.500a3 3 0 0 1-6 0c0-1.500 1.500-3 3-5.500Z" fill="#ffe08a"/>');
r('boom','Party popper',1,3,n=>`Kills pop: ${3*n} damage within 2.5 m`,'<path d="M14 4l2.500 5 5-2-1.500 5.500 5 2-5 2.500 1 5.500-5-2-2.500 4.500-2-4.500-5.500 1.500 1.500-5.500-4.500-2.500 5-2L6 6.500l5.500 2Z" fill="#ff8a3c"/>');
r('stomp','Iron soles',1,2,n=>`Landing a jump: ${3*n} damage within 2.5 m`,boot+'<path d="M5 25h4M12 25h4M19 25h5" stroke="#ffd24a"/>');
/* --- what you can take --- */
r('heart','Stout heart',0,6,n=>`+${20*n} health`,heart()+'<path d="M14 11v7M10.500 14.500h7" stroke="#fff"/>');
r('hide','Thick skin',0,4,n=>`−${Math.round(100-100*Math.pow(.88,n))}% damage taken`,shield('#c98a4a'));
r('block','Pot lid',1,3,n=>`Blocks a hit every ${Math.round(24/(1+.5*(n-1)))} s`,shield('#9ab8d8')+'<circle cx="14" cy="13" r="2.500" fill="#ffd24a"/>');
r('thorn','Cactus',0,3,n=>`Whoever hits you takes ${4*n}`,'<path d="M11.500 23V8a2.500 2.500 0 0 1 5 0v15Z" fill="#5ad88a"/><path d="M11.500 17H8a2 2 0 0 1-2-2v-3M16.500 15H20a2 2 0 0 0 2-2v-2" fill="none" stroke-width="3"/>');
r('ghost','Bedsheet',1,3,n=>`${Math.round(100-100*Math.pow(.85,n))}% of hits miss you`,'<path d="M6.500 22V12a7.500 7.500 0 0 1 15 0v10l-2.500-2-2.500 2-2.500-2-2.500 2-2.500-2Z"/><circle cx="11.500" cy="12.500" r="1.500" fill="#14112b"/><circle cx="16.500" cy="12.500" r="1.500" fill="#14112b"/>');
r('vamp','Straw',1,3,n=>`Kills heal ${4*n}`,'<path d="M8 11h12l-1.500 12h-9Z" fill="#ff5a6a"/><path d="M13 11l2-6.500 5-1" fill="none" stroke-width="2.600"/>');
r('life','Spare life',2,1,()=>'Get up once with half your health',mon.replace('#b06aff','#ffd24a')+'<path d="M8 4.500h12" stroke="#ffd24a"/>');
r('snack','Packed lunch',0,3,n=>`+${20*n} health at every hatch`,'<path d="M5 14a9 7 0 0 1 18 0Z" fill="#f0a850"/><path d="M5 18h18v2a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z" fill="#f0a850"/><path d="M4.500 16c2 2 4-1 6 0s4 1.500 6 0 4-1 7 0" stroke="#5ad88a" stroke-width="2.800" fill="none"/>');
/* --- getting about --- */
r('boots','Seven-league boots',0,4,n=>`+${10*n}% speed`,boot+'<path d="M3.500 11h4M3.500 15h4" stroke="#fff"/>');
r('spring','Spring shoes',0,2,n=>`+${30*n}% jump`,'<path d="M8 23l12-3-12-3 12-3-12-3" fill="none" stroke-width="2.600" stroke="#fff"/><path d="M7 9.500h14L18 5h-8Z" fill="#5ad88a"/>');
r('soft','Felt slippers',0,3,n=>`Heard ${Math.round(100-100*Math.pow(.7,n))}% less far`,'<path d="M5 20c0-8 3-10 7-10 1 5 10 3 11 10Z" fill="#b06aff"/><circle cx="14" cy="12" r="2.500"/>');
r('lamp','Bright lantern',0,2,n=>`Small ones flee within ${3+n*1.5} m`,'<path d="M10 9h8l1.500 12h-11Z" fill="#ffe08a"/><path d="M9 9l5-5 5 5Z" fill="#c98a4a"/><path d="M7.500 21h13v2.500h-13Z" fill="#c98a4a"/>');
r('eye','Third eye',0,1,()=>'Warns you who\'s coming, and from where',eye);
/* --- finding things --- */
r('purse','Deep pockets',0,4,n=>`+${30*n}% credits`,coin);
r('amber','Amber tooth',0,3,n=>`+${40*n}% amber`,'<path d="M8 6c4 2 8 2 12 0 2 6-1 9-2 17-3-1-2-6-4-6s-1 5-4 6C9 15 6 12 8 6Z" fill="#ffa030"/>');
r('sledge','Sledgehammer',0,1,()=>'Cracked walls: 1 hit · on the map','<path d="M12.500 10h3v14h-3Z" fill="#c98a4a"/><path d="M6 5h16v7H6Z" fill="#9aa4b8"/>');
r('map','Ant map',0,1,()=>'Chests and hatch on the map','<path d="M5 7l6-2 6 2 6-2v16l-6 2-6-2-6 2Z" fill="#f4e4b8"/><path d="M8 12l3 3 4-4 4 5" fill="none" stroke="#e04a3a"/>');
r('ring','Key ring',1,1,()=>'A key on every floor','<circle cx="10" cy="11" r="5.500" fill="none" stroke-width="2.600" stroke="#ffd24a"/><path d="M13.500 15.500l8 8M18 20l2.500-2.500" stroke-width="2.800" stroke="#ffd24a"/>');
r('trap','Trapper',0,3,n=>`Traps: ×${1+2*n} on monsters · −${pc(1-Math.pow(.6,n))} on you`,'<path d="M4.500 21h19" stroke-width="3"/><path d="M6 20l3-11 3 11M12 20l3-14 3 14M18 20l2.500-9L23 20" fill="#c4c8d0"/>');
r('pick4','Fourth card',2,1,()=>'One more relic to choose from','<path d="M5 8l8-2 3.500 14-8 2Z" fill="#b06aff"/><path d="M13 6h9v14.500h-9Z" fill="#ffd24a"/><path d="M17.500 10.500v5.500M15 13.200h5"/>');
r('toll','Toll booth',0,3,n=>`₵${n} for every hit`,sm(-1,2,.75,coin)+sm(8,3,.75,coin));
const BY=MZRN.RELBY=Object.fromEntries(REL.map(o=>[o.id,o])),QC=['#4a7ab0','#8a4ad0','#d0862c'],QN=['Common','Rare','Epic'];
MZRN.relName=id=>BY[id]?`${BY[id].n} · ${BY[id].d(has(id)||1)}`:id;MZRN.relIcon=id=>BY[id]?MZRN.svg(BY[id].i,QC[BY[id].q]):'';
/* ---- choosing ---- */
MZRN.draw=(n,run=MZRD.run)=>{const o=[],d=run?run.d:1;for(let t=0;t<200&&o.length<n;t++){const L=REL.filter(x=>!o.includes(x.id)&&((run&&run.rel[x.id])||0)<x.max);if(!L.length)break;const w=x=>[1,.42+.02*Math.min(15,d),.10+.015*Math.min(15,d)][x.q];let s=L.reduce((a,x)=>a+w(x),0)*Math.random();const x=L.find(x=>(s-=w(x))<=0)||L[0];o.push(x.id);}return o;};
MZRN.addRel=(id,quiet)=>{const r=MZRD.run;if(!r||!BY[id])return;const m=hpMax();r.rel[id]=(r.rel[id]||0)+1;const g=hpMax()-m;profile.hp=Math.max(1,Math.min(hpMax(),hpNow()+Math.max(0,g)));if(!quiet){toast(`${BY[id].n} · ${BY[id].d(r.rel[id])}`,true,2600);cue('mazeRelic');}MZRN.count('relics');if(MZRN.seenRel)MZRN.seenRel(id);if(id==='ring'&&!r.offer){r.key=(r.key||0)+1;}VIT.sig='';MZRN.hud(1);};
MZRN.card=(id,n=1,o={})=>{const x=BY[id];return`<button data-f="${o.f||'rel:'+id}" ${o.dis?'disabled':''} class="${o.cls||''}" aria-label="${esc(x.n)}">${MZRN.relIcon(id)}<b>${x.n}</b><span>${x.d(n)}</span><em style="color:${['#9ac8ff','#d8a8ff','#ffc070'][x.q]}">${o.tag||QN[x.q]}</em></button>`;};
MZRN.bagHTML=b=>{const L=Object.entries(b).filter(([,n])=>n>0);return`<div class="bagl">${L.map(([k,n])=>`<i>${k==='credits'?'<b style="color:#ffd24a">₵</b>':ICON[k]||''}${fmt(n)}${k==='credits'?'':' '+esc(nameOf(k).toLowerCase())}</i>`).join('')||'<i>Empty</i>'}</div>`;};
/* the hatch: one of three, then home or deeper */
MZRN.hatch=()=>{const r=MZRD.run;if(!r||r.d!==MZRD.F.d)return;if(!r.offer||r.offer.d!==r.d){cue('mazeFloor');r.offer={d:r.d,L:MZRN.draw(3+(has('pick4')?1:0)+(MZRN.upv?MZRN.upv('cards'):0)),got:null,re:0};if(has('snack'))heal(20*has('snack'));if(MZRN.onHatch)MZRN.onHatch(r);}
  const O=r.offer,cost=Math.round((30+18*r.d)*Math.pow(2,O.re)),show=()=>{const T=MZR_TH[MZRN.look(r.d+1,r.ord)],g=(r.d+1)%3===0,tk=MZRN.twist(r),W=MZRN.TW[tk];MZRN.panel(`<h2>Depth ${r.d} done</h2>${O.got?`<h3>Your bag</h3>`:`<h3>Take one</h3><div class="rl">${O.L.map(id=>MZRN.card(id,(r.rel[id]||0)+1)).join('')}</div><div class="rw" style="margin-bottom:14px"><button data-f="re">Three others · ₵${fmt(Math.round((30+18*r.d)*Math.pow(2,O.re)))}</button></div><h3>Your bag</h3>`}${MZRN.bagHTML(r.bag)}<div class="rw"><button class="ok" data-f="home">Home with it</button><button class="go" data-f="deep">Deeper · ${T.n}${g?' · guardian':''}</button>${W?`<button class="go tw" data-f="tw:${tk}">Deeper · ${W.n}<small>${W.t}</small></button>`:''}</div>`,(f,a)=>{
     if(f==='rel'){if(O.got)return;O.got=a;MZRN.addRel(a);show();}
     else if(f==='re'){if(O.got||!MZRN.pay(Math.round((30+18*r.d)*Math.pow(2,O.re))))return;O.re++;O.L=MZRN.draw(O.L.length);show();}
     else if(f==='home'){MZRN.shut();MZRN.home();}
     else if(f==='deep'){MZRN.shut();MZRN.next();}else if(f==='tw'){MZRN.shut();MZRN.next(a);}},{w:O.L.length>3?820:680});};show();};
/* ================= what they do ================= */
let shots=0,hits=0,lastShot=-9,chain=0;const HEAD=MZP.findIndex(p=>p.id==='head');
MZRN.cool=()=>1/(1+.15*has('quick')+(has('hot')&&MZRD.t<(MZRD.hotT||0)?.4*has('hot'):0)+(MZRN.upv?MZRN.upv('rate')*.05:0))*(has('heavy')?1.65:1);
{const f0=wgFire;wgFire=function(){const n=WGUN.orbs.length;f0();if(!MZRD.on)return;const o=WGUN.orbs[WGUN.orbs.length-1];if(!o||WGUN.orbs.length===n)return;shots++;o.mz=1;o.ric=has('ric');if(has('rest')&&MZRD.t-lastShot>2){o.mz*=1+2*has('rest');MZRN.bit('spark',o.g.position,.07);}lastShot=MZRD.t;if(has('flood')&&shots%5===0){o.flood=2.5+.8*has('flood');o.mz*=2;o.sz=(o.sz||.085)*1.9;}
   if(has('twin')&&Math.random()<.2*has('twin')){const q=MZRN.orb(o.g.position,o.vel.clone().applyAxisAngle(o.g.position.clone().normalize(),.07),o.mz);q.foe=o.foe;}if(MZRN.noise)MZRN.noise(o.g.position,5);};
 /* a drop of our own */MZRN.orb=(p,v,mz=1,o={})=>{const g=waterBlob(.085,false);g.position.copy(p);scene.add(g);const q={g,vel:v.clone(),t:0,foe:null,prev:p.clone(),sz:.07,mz,...o};WGUN.orbs.push(q);return q;};}
/* a drop meets a wall */
var MZRorb=function(O,p){const d=_a.copy(p).normalize(),y=p.length()-R;if(y>MZRN.CEIL)return{p:p.clone(),n:d.clone().negate()};const solid=mazePen(d,.02,Math.max(0,y));if(solid<=0)return null;
  /* which side it came through */const c=mzCellOf(_b.copy(O.prev).normalize()),G=mzGrid();let n=null,bd=9;for(let s=0;s<4;s++){if(MZ.open.has(mzEdge(c,G.nb[c*4+s])))continue;const W=MZRN.side(c,s),k=(W.A.clone().multiplyScalar(R).sub(p)).dot(W.z);if(Math.abs(k)<bd){bd=Math.abs(k);n=W.z.clone().negate();}}if(!n)n=O.vel.clone().normalize().negate();
  if(O.ric>0&&O.vel.dot(n)<0){O.ric--;O.vel.addScaledVector(n,-2*O.vel.dot(n));p.copy(O.prev);O.foe=null;O.t=Math.min(O.t,1.2);MZRN.at_('pop-large-bubble',p,{g:.25,rate:1.5});
   /* it looks for somebody new */let b=null,bs=.75;for(const E of ENEMIES){if(!E.grp)continue;const v=E.pos().sub(p),l=v.length();if(l>16)continue;const a=v.angleTo(O.vel);if(a<bs){bs=a;b=v.divideScalar(l);}}if(b)O.vel.setLength(O.vel.length()).lerp(b.multiplyScalar(O.vel.length()),.8);return null;}return{p:p.clone(),n};};
/* the damage of one hit */
function calc(E,o){let m=1;const me=fp?_a.copy(fp.p).multiplyScalar(R):null,d=me?mzWorld(E).distanceTo(me):0,h=hpNow()/hpMax(),r=MZRD.run;m+=.25*has('pump')+(MZRN.upv?.08*MZRN.upv('power'):0);if(d<5)m+=.6*has('near');if(d>10)m+=.6*has('farr');if(h>.995)m+=.35*has('full');if(h<.4)m+=.6*has('rage');m+=Math.min(1.2,.04*has('combo')*(r.streak||0));if(has('heavy'))m*=2;if(has('glass'))m*=1.8;let c=false;if(has('crit')&&Math.random()<.12*has('crit')){m*=3;c=true;}return[(o.dmg||1)*m,c];}
{const h0=mzHitPart;mzHitPart=function(E,i,o){if(!MZRD.on||!MZRD.run)return h0(E,i,o);if(E.dead||!(E.part[i]>0))return;let x={...o};if(!o.raw){const[dm,cr]=calc(E,o);x.dmg=dm;hits++;const at=o.p||mzWorld(E);if(cr){for(let k=0;k<6;k++)MZRN.bit('spark',at,.08,null,2.5);x.cr=1;}
    if(has('cold')&&hits%(6-has('cold'))===0){E.cold=3;for(let k=0;k<5;k++)MZRN.bit('blue',at,.08);}if(has('toll'))MZRN.give({credits:has('toll')});if(o.orb&&o.orb.flood){MZRN.blast(at.clone(),o.orb.flood,x.dmg*.8,{not:E});MZRN.splash&&MZRN.splash(at,o.orb.flood);}
    if(has('hop')&&!o.chain){let from=E,p=at.clone(),seen=[E],dm2=x.dmg*.6;for(let k=0;k<has('hop');k++){let b=null,bd=7;for(const Q of MZ.mons){if(Q.dead||seen.includes(Q)||!Q.aim)continue;const q=mzWorld(Q).distanceTo(p);if(q<bd&&mzLine(from.p,Q.p)){bd=q;b=Q;}}if(!b)break;seen.push(b);const q=mzWorld(b).setLength(R+.7);MZRN.streak(p,q);MZRN.harm(b,dm2,q.clone().sub(p).normalize(),{chain:1});from=b;p=q;}}}
   if(MZRN.onHit&&MZRN.onHit(E,i,x)===false)return;h0(E,i,x);};
 /* hurt by something that isn't aimed: a trap, a pop, a jump of the skipping stone */
 MZRN.harm=(E,dmg,dir,o={})=>{if(E.dead||COMZ.g&&o.trap)return;if(o.trap&&has('trap'))dmg*=1+2*has('trap');mzHitPart(E,E.part[HEAD]>0?HEAD:E.part.findIndex(v=>v>0),{dmg,dir,raw:1,p:mzWorld(E).setLength(R+.8),trap:o.trap});};
 const d0=mzDie;mzDie=function(E){if(!MZRD.on||!MZRD.run)return d0(E);if(E.dead)return;needKill(false,.15)/* ten and more a floor: dirty and tripping after three minutes otherwise */;E.dead=true;E.fall=0;E.tail=null;mzAim(E,false);if(E.mdl)mzPlay(E,'Idle',{ts:.2});MZRN.killed(E);};}
MZRN.killed=E=>{const r=MZRD.run,F=MZRD.F,p=mzWorld(E).setLength(R+.7);/* friends: paid is who hit it or stands near; what his relics do on a kill only he who did it */const no=COMZ.on&&COMZ.far(E),fx=!(COMZ.on&&COMZ.rem());if(no){MZRN.monOff(E);if(E.role==='boss')MZRN.bar(null);MZRN.at_('pop-large-out',p,{g:.6,rate:.8});return;}r.kills=(r.kills||0)+1;r.streak=(r.streak||0)+1;MZRN.count('kills');xpKill(Math.round((E.xp||14)*1.3*(1+.05*F.d)));MZRN.at_('pop-large-out',p,{g:.6,rate:.8});for(let k=0;k<8;k++)MZRN.bit('purple',p,.12,null,2.5);if(!E.poor)MZRN.give({credits:Math.max(1,Math.round((E.pay||5)*(1+.24*F.d)*(.8+.4*Math.random())*MZRN.lootK()))},p);
  if(!fx){if(MZRN.onKill)MZRN.onKill(E,p);return;}if(has('vamp'))heal(4*has('vamp'));if(has('hot'))MZRD.hotT=MZRD.t+4;if(chain<4){chain++;if(has('boom')){MZRN.splash(p,2.5,0xff8a3c);MZRN.at_('celebration-popper',p,{g:.5});MZRN.blast(p,2.5,3*has('boom')*(1+.06*F.d),{not:E});}chain--;}if(has('split'))for(let k=0;k<3*has('split');k++){const u=p.clone().normalize(),v=new V3().randomDirection();v.addScaledVector(u,-v.dot(u)).normalize().multiplyScalar(11).addScaledVector(u,1.5);MZRN.orb(p.clone().addScaledVector(v,.04),v,.7,{ric:1});}if(MZRN.onKill)MZRN.onKill(E,p);};
/* loot: credits here, amber in 13h5's loot */
MZRN.lootK=()=>1+.3*has('purse')+(MZRN.upv?.06*MZRN.upv('greed'):0);
{const g0=MZRN.give;MZRN.give=(o,p)=>{if(MZRD.run&&o.mzamber&&has('amber')){const x=o.mzamber*(1+.4*has('amber'));o={...o,mzamber:Math.floor(x)+(Math.random()<x%1?1:0)};}g0(o,p);};}
/* numbers of yours */
{const h0=hpMax;hpMax=function(){let m=h0();if(!MZRD.on||!MZRD.run)return m;m+=20*has('heart')+(MZRN.upv?10*MZRN.upv('hearts'):0);if(has('glass'))m*=.5;return Math.round(m);};
 const b0=buffMul;buffMul=function(k){const m=b0(k);if(!MZRD.on||!MZRD.run)return m;if(k==='speed')return m*(1+.10*has('boots'));if(k==='jump')return m*(1+.30*has('spring'));if(k==='notice')return m*Math.pow(.7,has('soft'));return m;};
 const n0=needNotice;needNotice=function(){const n=n0();return MZRD.on?n*Math.pow(.7,has('soft')):n;};
 /* what hits you */let by=null;MZRN.by=E=>{by=E;};let blk=-99;const u0=hurt;hurt=function(dmg,o={}){if(!MZRD.on||!MZRD.run||!fp||VIT.down||VIT.inv>0)return u0(dmg,o);const E=by;by=null;const r=MZRD.run;if(MZRN.shown())return false;
   if(has('ghost')&&Math.random()>Math.pow(.85,has('ghost'))){VIT.inv=.4;hpPop('miss',true);return false;}
   if(has('block')&&MZRD.t-blk>24/(1+.5*(has('block')-1))){blk=MZRD.t;VIT.inv=.6;hpPop('blocked',true);try{sample('impact-light-soft',{g:.8,rate:1.7});}catch(e){}return false;}
   dmg*=(E?MZRN.dmg(1)*(E.dmg||1):1)*(r.curse===MZRD.F.d?r.hard||1:1)*Math.pow(.88,has('hide'));if(has('trap')&&!E)dmg*=Math.pow(.6,has('trap'));if(has('life')&&dmg*buffMul('take')>=hpNow()){delete r.rel.life;profile.hp=Math.round(hpMax()*.5);VIT.inv=2;usePuff('#ffd24a');toast('Spare life',true);cue('mazeLife');MZRN.hud(1);return false;}
   /* a guardian and everybody round him never hit all at once: a longer breather after each hit */{const H=MZRN.hall&&MZRN.hall();if(H&&H.st===1&&MZRD.F.guard)o={...o,inv:Math.max(o.inv||0,1.25)};}
   const res=u0(dmg,o);r.hits=(r.hits||0)+1;r.hitAll=(r.hitAll||0)+1;r.streak=0;if(E&&!E.dead&&has('thorn')){const u=mzWorld(E).sub(_a.copy(fp.p).multiplyScalar(R)).normalize();MZRN.harm(E,4*has('thorn')*(1+.06*MZRD.F.d),u.clone());}return res;};}
/* the streak a skipping stone leaves, and the ring of a pop or a flood: a few shapes used again and again */
const LN=[],RG=[];MZRN.streak=(a,b)=>{let o=LN.find(q=>q.t<=0);if(!o){if(LN.length>9)return;const m=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,6),new THREE.MeshBasicMaterial({color:0x8ae4ff,transparent:true,depthWrite:false}));m.raycast=()=>{};m.userData.noShadow=1;m.userData.ink=1;scene.add(m);LN.push(o={m,t:0});}o.t=.25;o.m.visible=true;o.m.position.copy(a).lerp(b,.5);o.m.scale.set(1,a.distanceTo(b),1);o.m.quaternion.setFromUnitVectors(_a.set(0,1,0),_b.copy(b).sub(a).normalize());};
MZRN.splash=(p,r,c=0x7ad8ff)=>{let o=RG.find(q=>q.t<=0);if(!o){if(RG.length>7)return;const m=new THREE.Mesh(new THREE.TorusGeometry(1,.09,6,36),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.raycast=()=>{};m.userData.noShadow=1;m.userData.ink=1;scene.add(m);RG.push(o={m,t:0});}o.t=.4;o.r=r;o.m.visible=true;o.m.material.color.set(c);o.m.position.copy(p).setLength(R+.35);o.m.quaternion.setFromUnitVectors(_a.set(0,0,1),_b.copy(p).normalize());};
let fallV=0,wasUp=false;MZRN.relTick=dt=>{for(const o of LN)if(o.t>0){o.t-=dt;o.m.material.opacity=Math.max(0,o.t*4);if(o.t<=0)o.m.visible=false;}for(const o of RG)if(o.t>0){o.t-=dt;const k=1-o.t/.4;o.m.scale.setScalar(o.r*Math.sqrt(k)+.01);o.m.material.opacity=1-k;if(o.t<=0)o.m.visible=false;}
  if(has('stomp')){const up=fp.y>.35;if(up)wasUp=true;else if(wasUp){wasUp=false;const p=_a.copy(fp.p).multiplyScalar(R+.3).clone();MZRN.splash(p,2.5,0xffd24a);MZRN.at_('impact-heavy-soft',p,{g:.8});MZRN.blast(p,2.5,3*has('stomp')*(1+.06*MZRD.F.d));}}
  if(has('eye'))warn(dt);else if(WEL)WEL.hidden=true;};
/* the third eye: an arrow at the edge of the screen for whoever hunts you and isn't in view */
let WEL=null;function warn(){if(!WEL){WEL=document.createElement('div');WEL.id='mzrWarn';WEL.innerHTML='<i></i><i></i><i></i>';document.body.appendChild(WEL);}let n=0;const L=WEL.children;for(const E of MZ.mons){if(n>2)break;if(E.dead||E.mode==='wander'||E.mode==='idle'||E.sleep||E.near>18)continue;_a.copy(E.p).multiplyScalar(R+.8);_b.copy(_a).applyMatrix4(camera.matrixWorldInverse);const an=Math.atan2(_b.x,-_b.z);if(Math.abs(an)<.6)continue;const e=L[n++];e.style.opacity=Math.min(1,(20-E.near)/12);e.style.transform=`translate(-50%,-50%) rotate(${an}rad) translateY(-${Math.min(innerWidth,innerHeight)*.36}px)`;}for(let i=n;i<3;i++)L[i].style.opacity=0;WEL.hidden=!n;}
MZRN.relOff=()=>{if(WEL)WEL.hidden=true;for(const o of[...LN,...RG]){o.t=0;o.m.visible=false;}};
MZRN.relTest=()=>{const o=[];for(const x of REL){for(let n=1;n<=x.max;n++){const s=x.d(n);if(!s||/NaN|undefined/.test(s)||s.length>46)o.push([x.id,n,s]);}if(!/^</.test(x.i))o.push([x.id,'icon']);}return REL.length+' relics '+JSON.stringify(o);};
}
