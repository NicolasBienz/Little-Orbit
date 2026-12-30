/* ---------- the hand drill's upgrades, made of advanced parts (13zw-parts), like the hoverboard's (13zy-parts-board) ----------
   DRU.L[key]: Steel bit and Fast motor (bite faster: drBite(), asked by 13g2 and by 12f2's veins), Magnet (loose ore comes from drMag() metres, asked by 13g2). Crafted once (profile.res[key]=1), screwed onto the drill; profile.drOff={key:1} takes one off: the row on the drill's page (#drRow).
   What a drill can break stays the workshop's business (mnUp('drill')); an upgrade never makes harder ore possible. The iceberg (shared by everyone) asks for none of it. */
var DRU={BIT:1.15,MOTOR:1.18,MAG:7,L:{
  drbit:{n:'Steel bit',need:{mplate:1,screws:40},s:()=>['Digs '+Math.round((DRU.BIT-1)*100)+'% faster']},
  drmotor:{n:'Fast motor',need:{emotor:1},s:()=>['Digs '+Math.round((DRU.MOTOR-1)*100)+'% faster']},
  drmagnet:{n:'Magnet',need:{pcell:1,wire:60},s:()=>['Loose ore flies to you from '+DRU.MAG+' m']}}};
var drHas=k=>(profile.res[k]||0)>0&&(profile.res.drill||0)>0,drOn=k=>drHas(k)&&!(profile.drOff&&profile.drOff[k]);
function drBite(){return(drOn('drbit')?DRU.BIT:1)*(drOn('drmotor')?DRU.MOTOR:1);}
function drMag(){return drOn('drmagnet')&&heldItem()==='drill'?DRU.MAG:0;}
{
const P=tkP,PI=Math.PI,ST=P('steel','#c6cfd9',.85,.3),HS=P('steel','#8f9bb0',.7,.3),DK=P('steel','#3a404c',.35,.2),RD=P('enamel','#e23f2e',.10,.25),CR=P('enamel','#fff1d6',.06,.2),YE=P('enamel','#ffc933',.10,.2),BR=P('bronze','#d8a052',.8,.4),CU=P('bronze','#e08a4a',.8,.3),CY=P('glow','#5ff4ff',.6,0,.35);
const def=(k,f)=>tkDef('drpart',k,DRU.L[k].n,null,null,f,{inkW:2.2});
/* over the chisel: a fat cone of hard steel with a spiral cut round it, three golden teeth, a collar with bolts. y 0 = the tip */
def('drbit',K=>{K.lathe([[.0010,-.030],[.0180,-.004],[.0480,.060],[.0760,.130],[.0820,.152],[.0780,.166]],30,HS,{cap:0,dome:0,cr:50});K.tube(Array.from({length:61},(_,i)=>{const u=i/60,a=u*3.2*6.283,r=.012+.074*u;return[Math.cos(a)*r,-.018+.160*u,Math.sin(a)*r];}),t=>[.0065+.0075*(t||0),.0065+.0060*(t||0)],7,ST,{n:170});
  K.round(3,()=>K.at(.030,.018,0,()=>K.box(.026,.030,.013,YE,{ch:.003}),0,0,.5));K.lathe([[.0800,.160],[.0900,.168],[.0900,.196],[.0800,.204],[.0600,.204]],30,DK,{cap:0,dome:0});K.at(0,.182,0,()=>K.ring(.0905,.0040,YE,{n:30,seg:5,ink:0}));K.round(6,()=>K.at(.0895,.182,0,()=>K.along([0,0,0],[1,0,0],()=>K.rivet(.0085,ST))));});
/* across his front: a finned motor in a red shell, copper windings in its window, a fan at each end, a cable. Its middle at the origin, the body behind it (−z) */
def('drmotor',K=>{K.along([0,0,0],[1,0,0],()=>{K.lathe([[.0600,-.100],[.0760,-.094],[.0800,-.080],[.0800,-.046]],30,RD,{cap:0,dome:0,cr:44});K.lathe([[.0800,.046],[.0800,.080],[.0760,.094],[.0600,.100]],30,RD,{cap:0,dome:0,cr:44});K.lathe([[.0640,-.050],[.0640,.050]],26,CU,{cap:0,dome:0});for(let i=0;i<7;i++)K.at(0,-.036+.012*i,0,()=>K.ring(.0655,.0044,CU,{n:26,seg:5,ink:0}));
    K.round(8,()=>K.at(.0745,0,0,()=>K.box(.012,.100,.014,DK,{ch:.003})));for(const s of[1,-1]){K.at(0,s*.066,0,()=>K.ring(.0805,.0035,CR,{n:30,seg:5,ink:0}));K.at(0,s*.099,0,()=>K.along([0,0,0],[0,s,0],()=>{K.lathe([[.0600,-.002],[.0600,.002]],24,DK,{ink:0,dome:0});K.round(7,()=>K.at(.034,.004,0,()=>K.box(.036,.004,.012,ST,{ch:.001,ink:0}),0,.4));K.lathe([[.0170,0],[.0160,.014],[.0090,.020]],16,YE);}));}});
  /* the cradle, the cable */for(const s of[1,-1])K.at(s*.058,-.012,-.070,()=>K.box(.022,.060,.070,DK,{ch:.005}));K.at(0,.082,-.004,()=>{K.box(.050,.022,.044,DK,{ch:.005});K.at(0,.014,0,()=>K.ball(.0090,CY,{seg:10,lat:6,ink:0}));});K.tube([[.020,.090,-.006],[.060,.120,-.020],[.075,.120,-.060],[.070,.090,-.090]],.0085,8,P('rubber','#ff7a2f'),{n:16});});
/* a red horseshoe, its white ends down and forward, a coil round its bow */
def('drmagnet',K=>{const arc=(a0,a1,m,r,n=22,o={})=>K.tube(Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[Math.cos(a)*.062,Math.sin(a)*.062,0];}),()=>[r,r*1.15],10,m,{n:n*2,sq:3,ref:[0,0,1],...o});arc(0,PI,RD,.0250);for(const s of[1,-1]){K.at(s*.062,-.034,0,()=>K.box(.050,.070,.057,RD,{ch:.006}));K.at(s*.062,-.086,0,()=>K.box(.052,.040,.059,CR,{ch:.006}));K.at(s*.062,-.066,0,()=>K.box(.0530,.004,.060,DK,{ch:.001,ink:0}));}
  for(let i=0;i<7;i++){const a=PI/2+(i-3)*.155;K.at(Math.cos(a)*.062,Math.sin(a)*.062,0,()=>K.along([0,0,0],[-Math.sin(a),Math.cos(a),0],()=>K.ring(.0300,.0050,CU,{n:20,seg:6,ink:0})));}
  K.at(0,.086,-.012,()=>K.box(.040,.022,.060,DK,{ch:.005}));for(const s of[1,-1])K.at(s*.012,.098,.004,()=>K.rivet(.0062,ST));});
/* ---- on every drill that's drawn ---- */
const AT={drmotor:[0,.625,.205],drmagnet:[0,.385,.170]};
{const d0=drillModel;drillModel=function(){const g=d0(),U=g.userData.U={};useModel('drill',()=>{const C=g.userData.P&&g.userData.P.Chisel;for(const k in DRU.L){if(U[k])continue;const m=U[k]=tkModel('drpart',k,2.2);m.visible=drOn(k);if(k==='drbit'){if(!C){delete U[k];continue;}m.position.set(-C.p.x,-C.p.y,-C.p.z);C.w.add(m);}else{m.position.set(...AT[k]);g.add(m);}if(k==='drmagnet')m.rotation.x=-.45;m.traverse(o=>{o.frustumCulled=false;});}});return g;};
 const p0=drillPose;drillPose=function(g,lift,rev,on){p0(g,lift,rev,on);const U=g&&g.userData.U;if(!U)return;const t=performance.now()/1000;for(const k in U){const v=DRU.as==null?drOn(k):DRU.as.includes(k[3]);/* DRU.as: while another player is drawn (13zx-party-4-net), the parts of his drill: i bit, o motor, a magnet */if(U[k].visible!==v)U[k].visible=v;}if(U.drmotor){const q=1+.05*rev*Math.sin(t*63);U.drmotor.scale.set(1,q,q);}if(U.drmagnet){const h=MND.P.some(p=>p.hop!=null)?1:0;DRU.w=(DRU.w||0)+(h-(DRU.w||0))*.2;U.drmagnet.rotation.z=.30*DRU.w*Math.sin(t*46);U.drmagnet.scale.setScalar(1+.18*DRU.w);}if(U.drbit)U.drbit.rotation.y=(DRU.a=(DRU.a||0)+.16*rev*on);};
 const s0=drillHitSound;drillHitSound=function(k,rock){s0(k,rock);if(drOn('drbit'))sample('kn-impact-metal-light-000',{g:.15*k,rate:.8,dur:.12});if(drOn('drmotor'))sample('mechanical-ratchet-heavy',{g:.10*k,rate:2.7,off:.1,dur:.10});};}
/* a piece in the crafting panel */
{const l0=lhMake;lhMake=function(k){if(!DRU.L[k])return l0(k);const g=new THREE.Group(),m=tkModel('drpart',k,1.4),S={drbit:3,drmotor:2.6,drmagnet:3}[k];m.scale.setScalar(S);m.position.y=k==='drbit'?-.27:0;m.rotation.y=.5;const G=new THREE.Group();G.add(m);G.rotation.z=.7;g.add(G);return g;};}
/* ---- crafting ---- */
const W=a=>IVI(a);Object.assign(ICON,{
  drbit:W('<path d="M9 9h14l-7 20Z" fill="#a9b5c8"/><path d="M7.500 4h17v6h-17Z" fill="#454b5c"/><path d="m10 15 11-3.500M12 21l7-3" stroke="#fff" stroke-width="2.200"/><path d="m14 25 2 5 2-5Z" fill="#ffc933"/><path d="M12 7h.1M20 7h.1" stroke="#fff" stroke-width="2.600"/>'),
  drmotor:W('<path d="M4 11h7v13H4ZM21 11h7v13h-7Z" fill="#e23f2e"/><path d="M11 12h10v11H11Z" fill="#e08a4a"/><path d="M14.300 12v11M17.700 12v11"/><path d="M12 7h8v5h-8Z" fill="#454b5c"/><path d="M16 7c0-3 6-1 6-4" stroke="#ff7a2f" stroke-width="2.600"/>'),
  drmagnet:W('<path d="M4 24V14a12 11 0 0 1 24 0v10h-8V14a4 4 0 0 0-8 0v10Z" fill="#e23f2e"/><path d="M4 24v5h8v-5ZM20 24v5h8v-5Z" fill="#fff1d6"/><path d="M13 3.500 12.500 10M16 3v7M19 3.500l.500 6.500" stroke="#e08a4a" stroke-width="2.200"/>')});
{const i=RECIPES.findIndex(r=>r.id==='drill'),h=RECIPES[i];Object.keys(DRU.L).forEach((k,j)=>{const D=DRU.L[k];profile.res[k]=profile.res[k]||0;RESN[k]=D.n.toLowerCase();ITEM_WORTH[k]=0;const r={id:k,name:D.n,need:D.need,one:1,quick:1};if(h.sec)r.sec=h.sec;if(h.skill)r.skill=h.skill;RECIPES.splice(i+1+j,0,r);CRAFT_STAT[k]=D.s;});}
const drill=()=>(profile.res.drill||0)>0;
{const d0=craftDo;craftDo=function(c){const u=c&&DRU.L[c.id],n=u?profile.res[c.id]||0:0,r=d0(c);if(u&&(profile.res[c.id]||0)>n){try{sample('mechanical-ratchet-heavy',{g:.5,rate:1.4,dur:.4});}catch(e){}toast(drill()?`${c.name} mounted on your drill`:`${c.name} crafted · it goes on your drill`,true);}return r;};}
window.drSet=(k,on)=>{if(!drHas(k))return false;const o=profile.drOff||(profile.drOff={});if(on)delete o[k];else o[k]=1;saveProfile();return true;};
/* the row on the drill's page */
$('hbRow').insertAdjacentHTML('afterend','<div id="drRow" role="group" aria-label="Upgrades" hidden></div>');const row=$('drRow');
const draw=()=>{const on=IVP.k==='drill';row.hidden=!on;if(!on){row.innerHTML='';return;}row.innerHTML=Object.keys(DRU.L).map(k=>{const D=DRU.L[k],h=drHas(k);return`<button data-hb="${k}" class="${h?'':'no'}" ${h?`aria-pressed="${drOn(k)}"`:''} title="${esc(D.n)}" aria-label="${esc(D.n)}${h?'':' (not made yet)'}">${ICON[k]}<small>${esc(D.n)}</small></button>`;}).join('');};
row.addEventListener('click',e=>{const b=e.target.closest('[data-hb]');if(!b)return;const k=b.dataset.hb;if(!drHas(k)){cue('tap');craftShow(k);return;}cue(drOn(k)?'partOff':'partOn');drSet(k,!drOn(k));draw();craftFill(RECIPES.find(r=>r.id==='drill'));ivpModel('drill');});
{const f0=craftFill;craftFill=function(c){f0(c);const s=c?c.id+Object.keys(DRU.L).map(k=>+drHas(k)+(+drOn(k))).join(''):'';if(row.dataset.s!==s){row.dataset.s=s;draw();}};}
}
CRAFT_STAT.drill=()=>['a vein in '+(DRILL_T/drBite()).toFixed(1)+' s',...Object.keys(DRU.L).filter(drOn).map(k=>DRU.L[k].n)];
