/* ---------- what Bolon teaches you for your own diner (13n5k) ----------
   Recipes: a dish plated well four times in a cook's shift (13n5i: PW.S('bolon').rcp[dish]) can be cooked and sold at home. HOM[dish] = the plate of his own it becomes. Six of them are plates only Bolon teaches (their rows in PLATES are here, their recipe has `learn` in place of a Food skill);
   bolón mixto and ceviche are plates the Food skills teach too: learned on Bolon they need no skill. BRC.known(dish) · BRC.home(plate) = known here.
   Those six have no model file: homFood makes what foodGet (12v4) would have fetched out of the restaurant's own shapes (13n5e: RSP.as, RSP.shape), so they lie in his hands, on the stove and on the tables as on Bolon. How they're cooked: 13n5k2. Their level (skill) is only what the price goes by, and the buffs keep to the rule in 12v4.
   Catering: contracts on the planet kit's board (12zw): so many plates of what he can cook, handed in on Bolon.
   Workers: a shift as leader with four stars or more gives a training; BRC.S().wk[role] 0..5, each one makes that worker at home 6% quicker (BRC.wk(role) = ×, used by 13n5f2, 13n5f4).
   The franchise sign 'bgsarten' (rank 7): anywhere on the diner's planet tips count double and a fifth more guests want in (S.k.fr, 13n5f2). */
var HOM={bolon_mixto:'f_bolon',ceviche:'f_ceviche',patacones:'f_patacones',humita:'f_humita',empanadas:'f_empanadas',tigrillo:'f_tigrillo',encebollado:'f_encebollado',seco:'f_seco'};
{
const NEW={
 f_patacones:{n:'Patacones with cheese',skill:'fd1',need:{fplantain:2,fcheese:1,foil:1},eat:{food:45},buff:'fcrisp',worth:60},
 f_humita:{n:'Humita',skill:'fd1',need:{fcorn:3,fcheese:1,fbutter:1,fmilk:1},eat:{food:45,cozy:15},buff:'fhusk',worth:65},
 f_empanadas:{n:'Empanadas',skill:'fd1',need:{fflour:2,fcheese:2,foil:1,fhoney:1},eat:{food:45,cozy:10},buff:'fairy',worth:75},
 f_tigrillo:{n:'Tigrillo',skill:'fd2',need:{fplantain:2,fegg:2,fcheese:1,fbutter:1,fspring:1},eat:{food:60,rest:15},buff:'ftiger',worth:110},
 f_encebollado:{n:'Encebollado',skill:'fd2',need:{ffish:2,fpotato:1,fonion:2,ftomato:1,flime:1,fcilan:1},eat:{food:60},heal:40,buff:'fsea',worth:120},
 f_seco:{n:'Seco de pavo',skill:'fd3',need:{fturkey:1,frice:2,fonion:1,ftomato:1,fpepper:1,fcilan:1},eat:{food:90,cozy:15},buff:'fseco',worth:190}};
Object.assign(PLATES,NEW);
Object.assign(BUFFS,{fcrisp:{n:'Fried twice',good:1,t:240,dmg:1.15,jump:1.15,d:'You hit a little harder and jump higher'},fhusk:{n:'Well wrapped',good:1,t:240,take:.8,d:'You take a fifth less damage'},fairy:{n:'Full of air',good:1,t:240,jump:1.35,speed:1.05,d:'You jump a lot higher'},
 ftiger:{n:'Little tiger',good:1,t:240,speed:1.15,dmg:1.25,d:'You move faster and hit harder'},fsea:{n:'Good as new',good:1,t:240,hp:25,take:.9,d:'25 more health, and you take less damage'},fseco:{n:'Second helping',good:1,t:300,hp:40,dmg:1.3,d:'40 more health, and you hit harder'}});
Object.assign(BUFF_ART,{fcrisp:'<circle cx="11" cy="11" r="6.500"/><circle cx="17.500" cy="17.500" r="6.500"/><path d="M15 16h.1M19.500 19.500h.1M9 9.500h.1" stroke-width="3" fill="none"/>',
 fhusk:'<path d="M14 4c6 3 7 13 0 20-7-7-6-17 0-20Z"/><path d="M8.500 14h11M14 4v20" fill="none"/>',fairy:'<path d="M4 19C4 9 24 9 24 19Z"/><path d="M7 19v2.500M11 19v3M17 19v3M21 19v2.500M14 8V4M9 9 7.500 6M19 9l1.500-3" fill="none"/>',
 ftiger:'<path d="M6 11 5 5l5 2.500h8L23 5l-1 6c2 8-3 12-8 12S4 19 6 11Z"/><path d="M10.500 13.500h.1M17.500 13.500h.1M12.500 18l1.500 1 1.500-1M14 7.500v3" stroke-width="2.400" fill="none"/>',
 fsea:'<path d="M4 13h20c0 6-4 10-10 10S4 19 4 13Z"/><path d="M8 13c2-6 8-7 12-3l3-2-1 5" /><path d="M9 18h6" fill="none"/>',fseco:'<path d="M4 18h20l-3 5H7Z"/><path d="M6 18c0-7 8-7 8 0M14 18c0-10 9-8 8 0" /><path d="M11 6.500c-1.200-1.500 1.200-2.500 0-4M17 6.500c-1.200-1.500 1.200-2.500 0-4" fill="none"/>'});
const LEARN={},pic=d=>`<img class="icf" src="${ASSET.uri('ds_'+d)}" alt="" draggable="false">`;
for(const d in HOM){const k=HOM[d];LEARN[k]=d;if(!NEW[k])continue;const P=NEW[k];RSP.as[k]=d;ICON[k]=pic(d);if(!ASSET.here('ds_'+d))ASSET.when('ds_'+d,()=>{ICON[k]=pic(d);});INV.push([k,P.n]);HOT_ORDER.push(k);profile.res[k]=profile.res[k]||0;RESN[k]=P.n.toLowerCase();ITEM_WORTH[k]=P.worth;KC_OF[k]='oven';USE[k]={dur:PLATE_DUR,at:PLATE_BITE[2],n:P.n};
 RECIPES.push({id:k,name:P.n,quick:1,sec:'food',learn:d,need:P.need,note:'A plate of '+P.n});}
FR_KS=null;
BRC.known=d=>CREATIVE||!!(BRC.S().rcp||{})[d];BRC.home=k=>!!LEARN[k]&&BRC.known(LEARN[k]);
{const l0=craftLocked;craftLocked=function(c){return LEARN[c.id]?!BRC.home(c.id)&&(!!c.learn||l0(c)):l0(c);};const t0=craftSkillTxt;craftSkillTxt=function(c){return c.learn?'Learned in the kitchen on Bolon':t0(c);};}
/* ================= their models: the restaurant's shapes, as a dish and what's on it ================= */
const SC=1.2/.13,MADE={};
function homFood(k){if(MADE[k])return MADE[k];const q=RSP.shape(k,0).g,P=q.attributes.position,C=q.attributes.aCo,E=q.attributes.aE,I=q.index.array,B={Dish:[],Food:[]};
 for(let i=0;i<I.length;i+=3){const a=I[i],ty=E.getX(a);if(ty>=10||ty===3)continue;const food=ty>0;/* the cutlery and the napkin beside it stay behind */if(ty===2&&(E.getZ(a)<=.036||E.getY(a)>=.92))continue;B[food?'Food':'Dish'].push(I[i],I[i+1],I[i+2]);}
 const S={};for(const n in B){const mp=new Map(),V=[],N=[],K=[],X=[];for(const i of B[n]){let j=mp.get(i);if(j==null){j=mp.size;mp.set(i,j);V.push(P.getX(i)*SC,P.getY(i)*SC,P.getZ(i)*SC);for(const f of['getX','getY','getZ'])K.push(Math.pow(C[f](i),2.2));}X.push(j);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(X);g.computeVertexNormals();g.computeBoundingBox();const i=new THREE.BufferGeometry();i.setAttribute('position',g.attributes.position);i.setIndex(X);smoothSeamNormals(i);S[n]={g,i};}
 return MADE[k]=S;}
{const f0=foodGet;foodGet=function(f,then){return RSP.as['f_'+f]?homFood('f_'+f):f0(f,then);};}
/* ================= the workers at home ================= */
const RO={cook:'Cook',waiter:'Waiter',cashier:'Cashier',dish:'Dishwasher'},W=()=>{const s=BRC.S();return s.wk||(s.wk={});};
BRC.wl=r=>Math.min(5,W()[r]||0);BRC.wk=r=>1+.06*BRC.wl(r);
BRC.paid=(S,st,news)=>{const s=BRC.S();if(S.id==='lead'&&st>=4&&Object.keys(RO).reduce((a,r)=>a+BRC.wl(r),0)+(s.trn||0)<20){s.trn=(s.trn||0)+1;news.push(['A training for your workers at home','+1']);}};
{const f=(V,who,j)=>{if(j&&who&&!who.me&&V===RSL.V&&RO[who.role]&&j.fs!==j.secs){j.secs/=BRC.wk(who.role);j.fs=j.secs;}return j;};const t0=rstTake;rstTake=function(V,who,j){return f(V,who,t0(V,who,j));};const d0=rstDone;rstDone=function(V,who,j){return f(V,who,d0(V,who,j));};}
{const m0=BRC.more;BRC.more=(at,here)=>{let h=m0?m0(at,here):'';const s=BRC.S(),B=BRC.panel&&BRC.panel.board;
  if(B){const b=PW.S('bolon').k.b,n=b.got.length;h=(BRC.rank()>=3||CREATIVE?`<div class="sw"><i>${PW.IC.crate}</i><div><b>Catering orders</b><small>${n?`${n} taken`:'Cooked at home, brought here'}</small></div><button data-p="ords">Open</button></div>`:'')+h;}
  if(at==='food'&&(s.trn||Object.keys(W()).length))h+=`<h3>Your workers at home${s.trn?` · ${s.trn} training${s.trn>1?'s':''}`:''}</h3>`+Object.keys(RO).map(r=>{const l=BRC.wl(r);return`<div class="sw"><i>${PW.IC.medal}</i><div><b>${RO[r]}</b><small>Trained ${l} of 5${l?` · ${l*6}% quicker`:''}</small></div>${s.trn&&l<5?`<button data-p="trn:${r}">Train</button>`:''}</div>`;}).join('');
  if(at==='food'){const L=Object.keys(HOM);h+=`<h3>Recipes for your restaurant · ${L.filter(BRC.known).length} of ${L.length}</h3><div class="hr">${L.map(d=>{const n=Math.min(4,(s.rc||{})[d]||0),k=BRC.known(d);return`<div class="${k?'on':''}">${pic(d)}<b>${esc(PLATES[HOM[d]].n)}</b><small>${k?'Learned':`Cook ${4-n} more`}</small></div>`;}).join('')}</div>`;}return h;};
 const a0=BRC.act;BRC.act=(f,a,x)=>{if(f==='ords'){BRC.close();PW.open('bolon','contracts');return;}if(f==='trn'){const s=BRC.S();if(s.trn>0&&BRC.wl(a)<5){s.trn--;W()[a]=BRC.wl(a)+1;PW.save();try{sample('ck-tada',{g:.35});}catch(e){}BRC.paint();}return;}return a0&&a0(f,a,x);};}
/* ================= catering ================= */
const WHO=['the hotel','the store','the zoo keepers','the park','a wedding','the football team','the chiva driver','a birthday','the fire brigade','a village fair'];
PW.def('bolon',{board:{who:'Orders',slots:4,take:3,tpl:[
 {id:'cater',r:3,w:3,on:()=>rslMenuAll().length>0,make:(rnd,rank)=>{const L=rslMenuAll().slice(),nk=Math.min(L.length,rank>=8&&rnd()<.4?3:rank>=5&&rnd()<.6?2:1),need={};let v=0,m=0;for(let i=0;i<nk;i++){const id=L.splice(Math.floor(rnd()*L.length),1)[0],n=(nk>1?3:4)+Math.floor(rnd()*(2+rank*.45));need[id]=n;v+=n*rslWorth(id);m+=n;}
   const who=WHO[Math.floor(rnd()*WHO.length)],one=Object.keys(need);return{t:nk>1?`${m} plates for ${who}`:`${m} × ${PLATES[one[0]].n} for ${who}`,ic:one[0],need,pay:{cr:Math.round(v*(1.5+.15*nk)/10)*10,pts:15+m*4}};}},
 {id:'shf',r:3,w:1,make:(rnd,rank)=>{const n=2+Math.floor(rnd()*2),F=PW.fair('bolon',n*2);return{t:`Work ${n} shifts`,ic:PW.IC.time,key:'shifts',n,pay:{cr:F.cr,pts:Math.round(F.pts/2)}};}},
 {id:'fiv',r:4,w:1,make:()=>{const F=PW.fair('bolon',5);return{t:'A five-star shift',ic:PW.IC.star,key:'five',n:1,pay:{cr:F.cr,pts:F.pts}};}}]}});
/* ================= the franchise sign ================= */
{const x={id:'bgsarten',name:'La Gran Sartén sign',lic:'fran',price:8000,cat:'home',th:'earth',make(){const g=new THREE.Group();mgAdd(g,'bgsarten',K=>{const IR=cM(0x2f3338),RD=cP(0xb0302a),CR=cP(0xf7efdc),GL=cG(0xffdf9a);K.box(1.5,.16,.8,bm(BM.ashlar,0xcbb894),{b:.03});K.lathe([[.13,.16],[.085,.24],[.07,.4],[.065,2.0]],14,RD,{cap:0});
   K.at(0,1.35,.02,0,()=>{K.bar(1.75,.52,.09,RD,{b:.03});K.sg('sarten',1.62,{z:.055,h:.42,wear:0});});
   /* the pan, standing up, with the biggest bolón in it */K.push();K.mv(0,2.75,0);const P=[];for(let i=0;i<=40;i++){const a=i/40*6.2832;P.push([Math.sin(a)*.86,Math.cos(a)*.86,.10]);}K.tube(P,.075,8,IR,{});K.at(0,0,0,0,()=>K.tube([[0,0,-.06],[0,0,.03]],.84,40,IR,{}));K.tube([[.62,.62,.06],[1.0,1.0,.08],[1.42,1.36,.08]],.075,8,IR,{});K.tube([[1.22,1.18,.08],[1.52,1.46,.08]],.10,8,cW(0x8a5230),{});
   K.ball(0,-.06,.20,.50,.48,.34,bm(BM.food,0xe0a040),{seg:20});for(let i=0;i<12;i++){const a=i*2.4,r=.44*Math.sqrt((i+.5)/12);K.ball(r*Math.cos(a),-.06+r*Math.sin(a),.20+.33*Math.sqrt(Math.max(.05,1-r*r/.25)),.05,.045,.03,cQ(i%3?0xc85a40:0xfff0b8),{seg:8});}
   for(let i=0;i<14;i++){const a=i/14*6.2832;K.ball(Math.sin(a)*.72,Math.cos(a)*.72,.09,.045,.045,.04,GL,{seg:8});}K.pop();});mgPick(g,[1.8,1.7,.8],[2.2,2.0,.5,.2,2.8,.05]);return g;}};
 ITEMS.push(x);ITEM_BY[x.id]=x;RAD[x.id]=1.0;LIT_LAMP[x.id]=[0xffd49a,2.5,6,2.4];iconFor(x);}
/* every recipe learned counts once for the career */
PW.def('bolon',{album:Object.keys(CKR).map(d=>({id:'r_'+d,n:(RSP.menu.find(m=>m.id===d)||{}).name||d,ic:pic(d),g:'Recipes'})),sets:{Recipes:{cr:8000,pts:250}}});
{let t=0;const b0=bolTick;bolTick=function(dt){b0(dt);if(!BOL.on||(t+=dt)<1)return;t=0;for(const d in BRC.S().rcp||{})if(!PW.has('bolon','r_'+d))PW.found('bolon','r_'+d);};}
}
