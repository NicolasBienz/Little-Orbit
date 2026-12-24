/* ---------- things from Lumbra for your own planets (13oi) ----------
   In the build menu's Magic tab. Each tower you light gives you its own (x.lic mg0 .. mg3), the end of the story the houses and the street lamp (mg4), a first brew with Zarza her cauldron (mg5), which brews at home. Drawn with the kits of 13n1/13o1; the houses are the village's own, made small. */
function magLic(i){const P=profile&&profile.mag;return!!P&&(i<4?!!(P.lit&&P.lit[i])||!!P.free:i===4?!!P.free:(P.br||0)>0);}
let MHOUSE=null;const magHouse=k=>{if(!MHOUSE){MHOUSE={};for(const _ of magVilla(MHOUSE));}return MHOUSE[k];};
const luQ=(K,C)=>{K.fx=()=>{};K.spot=()=>null;C.lamps=[];C.wk=0;};
const luHouse=(k,s)=>(K,C)=>{luQ(K,C);K.push();K.sc(s);const r=magHouse(k)(K,C);if(r&&r.next)for(const _ of r);K.pop();};
const LU_ITEMS=[
 {id:'lufaro',name:'Lantern tree',lic:'mg0',price:900},
 {id:'lubells',name:'Bed of bells',lic:'mg0',price:220},
 {id:'lushroom',name:'Toadstool that throws you',lic:'mg0',price:650},
 {id:'luhongo',name:'Mushroom to stand under',lic:'mg0',price:1100},
 {id:'lupaper',name:'Paper tree',lic:'mg1',price:700},
 {id:'lubooks',name:'Overdue pile',lic:'mg1',price:180},
 {id:'lufly',name:'Books that fly',lic:'mg1',price:1200},
 {id:'lubrass',name:'Brass tree',lic:'mg2',price:950},
 {id:'luclock',name:'Grandfather clock (always right)',lic:'mg2',price:1300},
 {id:'lucrys',name:'Singing crystals',lic:'mg3',price:800},
 {id:'luflota',name:'Floating rock',lic:'mg3',price:1500},
 {id:'luarm',name:'Armillary sphere',lic:'mg3',price:1400},
 {id:'luhat',name:'House in a hat',lic:'mg4',price:7500},
 {id:'lutriple',name:'House of three candles',lic:'mg4',price:8200},
 {id:'lutea',name:'House in a teapot',lic:'mg4',price:7800},
 {id:'lulamp',name:'Star street lamp',lic:'mg4',price:420},
 {id:'lucauld',name:'Zarza\'s spare cauldron',lic:'mg5',price:900}];
for(const x of LU_ITEMS){x.cat='home';x.th='earth';ITEMS.push(x);ITEM_BY[x.id]=x;Object.defineProperty(x,'icon',{configurable:true,enumerable:true,get(){return imgUri('ic_'+x.id);},set(){}});}
Object.assign(RAD,{lufaro:.35,lubells:.6,lushroom:.62,luhongo:.42,lupaper:.35,lubooks:.42,lufly:.35,lubrass:.4,luclock:.42,lucrys:.75,luflota:.8,luarm:.72,luhat:2.1,lutriple:2.4,lutea:2.3,lulamp:.25,lucauld:.75});
Object.assign(LIT_LAMP,{lufaro:[0xffd890,2.6,8,2.8],lubells:[0xa8c8ff,1.2,4,.6],luhongo:[0xb0e8ff,2,7,2.6],lucrys:[0xb898ff,1.8,6,.9],luflota:[0x90f0dc,1.4,6,1.6],luarm:[0xffd070,1.8,6,1.35],luhat:[0xffc070,2.6,8,1.6],lutriple:[0xffb060,2.8,8,1.8],lutea:[0xffc070,2.4,8,1.6],lulamp:[0xffe08a,3.4,10,2.5,0,.45],lucauld:[0x7af08a,2,5,1.1],lubooks:[0xffc070,1.2,4,1.0]});
BROOMS.magic.push(['lugard','Lumbra: garden',['lufaro','lubells','lushroom','luhongo']],['lubibl','Lumbra: library',['lupaper','lubooks','lufly']],['luhora','Lumbra: clock',['lubrass','luclock']],['luobs','Lumbra: observatory',['lucrys','luflota','luarm']],['luvill','Lumbra: village',['luhat','lutriple','lutea','lulamp','lucauld']]);
SPRINGS.lushroom=[.30,1.35,.80,12.5];STAND.lushroom=.84;/* solid from the side, from above it throws you */
BEMPTY.magic='Unlock magic builds in the skill tree (K), or light the towers of Lumbra';
/* brewing at home */
function cauldNear(){if(!fp||!state||fp.inRocket||MAG.on||dlg)return null;const me=fp.p.clone().multiplyScalar(R+(fp.y||0));for(const[k,r]of Object.entries(state.items))if(r.type==='lucauld'&&!r.bp){const o=objs.items.get(k);if(o&&o.getWorldPosition(new THREE.Vector3()).distanceTo(me)<1.9)return k;}return null;}
{const f0=fpInteract;fpInteract=function(how){if(how!=='click'&&!dlg&&!MAG.on&&cauldNear()){brewOpen();return;}return f0(how);};const u0=updateBpTip0;let k=null,n=0;updateBpTip0=function(el){if(!MAG.on&&(n++%6===0||k))k=cauldNear();if(k&&!MAG.on){el.innerHTML='<b>Zarza\'s spare cauldron</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Brew a potion</span></div>';el.classList.add('on');return;}return u0(el);};}
/* what a tower brings you */
function magNewItems(i){const L=LU_ITEMS.filter(x=>x.lic==='mg'+i).map(x=>x.name);if(L.length)toast(`New in your build menu under Magic: ${L.join(', ')}`,true,6500);}
