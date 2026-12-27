/* ---------- no two bounties, no two waves alike (13f9i) ----------
   A bounty (13f9b) carries c.kd = what is different about him this time (BTX) and c.pl = where he walks; both are kept in the contract (never call a field of a contract x: the kit adds c.x to its progress, 12zw PW.prog). {id, t added to its name, men his guards instead of two veterans, lim what must not happen}:
     plain · crowd five light ones with him · bigs a fat one and a swordsman · flee at half his health he runs to another place, his guards scatter ·
     with a condition (they pay BTX_PAY of the price for him and the rest only if it's kept): time beaten BTX_SECS after the fight began · hits hit three times at most · plume the last shot on the plume · finger the finger gun only
   Places: field 60..120 m out as before · shore by the water · ruin just outside a place of the front · near 38..60 m from the plaza.
   The arena (13f9): every wave after the first has its own soldiers (AWV, never the same twice in a row), as much health together as the plain wave it stands for (arWave asks), and comes from its own side (all round, one gate, two gates, behind you).
   The last bounty's kind is remembered (S.bx), so the next one differs. Test: wzBtxDev('flee') = the next offers have this one; WF.arena.nx = 'swd' the next wave. */
const BTX=[{id:'',t:''},{id:'crowd',t:'five men',men:['hop','hop','lite','hop','lite']},{id:'bigs',t:'big men',men:['fat','swd']},{id:'flee',t:'runs away'},{id:'time',t:'in 75 seconds',lim:1},{id:'hits',t:'3 hits at most',lim:1},{id:'plume',t:'last shot on the plume',lim:1},{id:'finger',t:'finger gun only',lim:1}],BTX_PAY=.82,BTX_SECS=75;
const BTPL=['field','field','shore','ruin','near'];
var WZBX={dev:null,on:null};
{
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=L=>L[Math.floor(Math.random()*L.length)];
window.wzBtxDev=id=>{WZBX.dev=id;};
/* the board asks: what is different this time, never the same as last time */
window.wzBtx=r=>{const S=PW.S('sparta');let L=BTX.filter(q=>q.id!==S.bx);if(WZBX.dev!=null)L=BTX.filter(q=>q.id===WZBX.dev);const q=L[Math.floor(r()*L.length)]||BTX[0];S.bx=q.id;return{kd:q.id,xt:q.t,lim:!!q.lim,pl:BTPL[Math.floor(r()*BTPL.length)]};};
const men=c=>(BTX.find(q=>q.id===(c.kd||''))||BTX[0]).men||['vet','vet'];window.wzBtMen=men;
/* where he walks */
window.wzBtAt=(c,d)=>{const P=WF.P,ok=q=>P.every(P=>wzDist(P.d,q)>P.r+(c.pl==='ruin'?8:20))&&!(fpBlocked(q,Math.max(0,groundH(q)))>0);for(let k=0;k<400;k++){let q=null;const pl=k<260?c.pl:'field';if(pl==='ruin'){const L=P.filter(p=>p.d&&p.i<7&&(wzMine(p.i)));if(!L.length){c.pl='field';continue;}const p=pick(L);q=wzAt(p.d,basisAt(p.d)[0].applyAxisAngle(p.d,rnd(Math.PI*2)),0,p.r+rnd(26,10));}else q=wzAt(d,basisAt(d)[0].applyAxisAngle(d,rnd(Math.PI*2)),0,pl==='near'?rnd(60,38):pl==='shore'?rnd(140,45):rnd(120,60));const w=waterDist(q);if(pl==='shore'?w>3.5&&w<9:w>14)if(ok(q)&&wzDist(q,d)>36)return q;}return null;};
/* begins with him: T {t since the fight began, h hits taken, bad the condition is lost, ran} */
window.wzBtNew=B=>{WZBX.on=B;B.v={t:0,h:0,bad:0,ran:0};};
WZ.on('hurt',()=>{const B=WZBX.on;if(B&&B.c.kd==='hits'&&B.Q.mode==='fight'){B.v.h++;if(B.v.h===4&&!B.v.bad){B.v.bad=1;wzWord(B.E.api.pos(),'Hit!','');}}});
/* a line for the bar on top, each frame of the fight */
window.wzBtSay=(B,dt)=>{const v=B.v;if(!v)return{};v.t+=dt;const x=B.c.kd;
  if(x==='flee'&&!v.ran&&B.E.hp<B.E.maxHp*.5&&!B.E.dead){v.ran=1;const E=B.E;wzPuffAt(E);wzSay(E,'Not today!',1);let u=null;for(let k=0;k<200&&!u;k++){const q=wzAt(E.p,basisAt(E.p)[0].applyAxisAngle(E.p,rnd(Math.PI*2)),0,rnd(48,34));if(waterDist(q)>6&&WF.P.every(P=>wzDist(P.d,q)>P.r+6)&&!(fpBlocked(q,Math.max(0,groundH(q)))>0))u=q;}
   if(u){for(const M of B.Q.m)if(M!==E&&!M.dead){wzPuffAt(M);wzRemove(M);}B.Q.m=[E];E.p.copy(u);E.alt=0;B.Q.p.copy(u);if(B.Q.home)B.Q.home.copy(u);if(B.Q.c)B.Q.c.copy(u);wzPuffAt(E);toast(B.b.n+' ran away',true);}}
  if(x==='time'){if(v.t>BTX_SECS)v.bad=1;return v.bad?{s:'Too late'}:{secs:BTX_SECS-v.t};}
  if(x==='hits')return{s:v.bad?'Hit too often':`Hits ${v.h} / 3`};if(x==='finger')return{s:v.bad?'Another weapon':'Finger gun only'};if(x==='plume')return{s:'Last shot: plume'};return{};};
/* he's down: was the condition kept? Then the rest of the price */
window.wzBtDone=(B,o)=>{const c=B.c;WZBX.on=null;if(!c.lim)return;const x=c.kd,v=B.v,ok=!v.bad&&(x!=='plume'||o&&o.spot==='plume');if(ok){const p={cr:Math.round(c.pay.cr*(1/BTX_PAY-1)/10)*10,pts:Math.round(c.pay.pts*(1/BTX_PAY-1))};PW.give(p,'sparta');setTimeout(()=>{if(SP.live)PW.card({t:'Condition kept',n:c.xt,gets:['₵'+fmt(p.cr),'+'+p.pts],ic:wzIc('medal'),secs:4});},900);}else toast('Without the extra: '+c.xt);};
/* what soaked him: with the finger only? (13f2 tells every hit) */
window.wzBtHit=(E,o)=>{const B=WZBX.on;if(!B||B.E!==E||B.c.kd!=='finger'||!o||o.k==='friend')return;if(o.by==null||o.by===0||o.by==='me')if(o.k==='gun'||(WZG.sel||'finger')!=='finger'&&WZG.drawn)B.v.bad=1;};
/* ---- the arena's waves ---- */
const AWV=[{id:'',n:''},{id:'hop',n:'Spears',L:['hop','hop','vet']},{id:'swd',n:'Swords',L:['swd']},{id:'lob',n:'Stones and arrows',L:['lite','bow']},{id:'fat',n:'Big bellies',L:['fat','fat','hop']},{id:'wall',n:'Shield wall',L:['vet','vet','bear'],m:.75/* their shields are worth the rest */},{id:'cap',n:'Officers',L:['cap','drm','hop'],w:4},{id:'one',n:'The big one',L:['cap'],one:1,w:3}],GATE=['ring','one','two','back'];
/* A the arena, n squads, lv: puts the wave there and gives its name; null = the plain one */
window.arWave=(A,n,lv)=>{if(A.w<2)return null;let L=AWV.filter(q=>q.id!==A.la&&(q.w||0)<=A.w);if(A.nx!=null){L=AWV.filter(q=>q.id===A.nx);A.nx=null;}const q=pick(L)||AWV[0],P=A.P,g=pick(GATE.filter(k=>k!==A.lg));A.la=q.id;A.lg=g;const a0=Math.random()*6.283;let me=a0;if(g==='back'&&fp){const f=wzAt(fp.p,fp.f,0,-3),v=f.clone().sub(P.d);me=Math.atan2(-v.dot(new THREE.Vector3().crossVectors(P.d,P.h)),v.dot(P.h));}
  for(let i=0;i<n;i++){const a=g==='ring'?i/n*6.283+A.w:g==='two'?a0+(i%2)*Math.PI+(i>>1)*.55:(g==='back'?me:a0)+(i-(n-1)/2)*.62,x=Math.sin(a)*13,z=Math.cos(a)*13;if(!q.id){wzAlert2(wzWave(P,x,z,lv,A.w-1));continue;}
   const M=wzMix(lv,A.w-1),hp=M.reduce((s,r)=>s+(WZN[r]||[6])[0],0)*(q.m||1),R0=[];if(q.one)R0.push('cap',...(i?['hop']:[]));else for(let h=0,k=0;R0.length<7;k++){const r=q.L[k%q.L.length];if(k&&h+WZN[r][0]/2>hp)break;/* as near to it as whole men allow */R0.push(r);h+=WZN[r][0];}
   const Q=wzSquad({at:wzIn(P,x,z),roles:R0,lv,mode:'patrol',r:12,h:P.d.clone().sub(wzIn(P,x,z)),reg:P.i,see:1.6});Q.wave=1;if(q.one&&!i){const E=Q.m[0],k=Math.max(1.5,(hp*n-4)/15);E.hp=E.maxHp=E.maxHp*k;E.m.scale.multiplyScalar(1.3);E.api.r=(E.api.r||.6)*1.3;}wzAlert2(Q);}
  A.nm=q.n;return q;};
const wzAlert2=Q=>wzAlert(Q,Q.m[0],true);
PW.def('sparta',{board:{again:3,tpl:[{id:'aw',w:1,r:4,on:()=>!PW.active('sparta').some(c=>c.key==='arw'),make:(r,k)=>{const n=4+Math.floor(r()*3),f=PW.fair('sparta',5);return{t:`Win ${n} waves in the arena`,ic:wzIc('champ'),key:'arw',n,pay:{cr:Math.round(f.cr*.45/10)*10,pts:Math.round(f.pts*.45)}};}}]}});
}
