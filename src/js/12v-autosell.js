/* Each crop and apple tree is either on autosell (rec.inv not set: when it's grown you get its money and nothing else) or on inventory (rec.inv 1: its food,
   ingredients or seeds go in your bag, no money); U while looking at it switches (cropMode, 12v3's tip shows it). The user's rule. */
/* ---------- money makes itself: anything on your farm that earns credits (crops, the apple tree, chickens) pays out the
   moment it's ready, without being clicked: the credits, its food and any seeds it drops (apple seeds) go straight to
   you, and it starts growing again. While you were away it kept going: every time it would have been ready counts. With the game open on another planet all of it; with the game closed animals and crops go on for AWAY_H.live hours, machines and shops for AWAY_H.work (the user's rule for the diner: it earns while you're online). A card says what came in.
   state.hvT = when somebody was last here, state.hvO = profile.onS then; profile.onS = seconds the game has been open.
   Animals have paid for themselves after 30 to 60 minutes, never sooner.
   A gold "+₵" floats up off it. Visiting someone else's planet, nothing there pays you.
   Also here: inventory stacks go up to 1 trillion, shown short (999, then 1k … 999k, 1M, 1B, 1T) on a background that
   says how big the stack is (grey under 1k, blue under 1M, purple under 1B, gold from 1B up) ---------- */
const STACK_MAX=1e12;
/* 999 · 1k … 999k · 1M … 999M · 1B … 999B · 1T (rounded down, so it never shows "1000k") */
function stackTxt(n){n=Math.floor(n||0);if(n<1e3)return String(n);for(const[v,s]of[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'k']])if(n>=v)return Math.floor(n/v)+s;return String(n);}
function stackCls(n){return n>=1e9?' tierB':n>=1e6?' tierM':n>=1e3?' tierK':'';}
/* what earns money when it's ready: has a growing time and a value, and isn't a raw resource (wood, stone, birdseed) */
/* the user's rule (26 Dec): what belongs to a shop, hotel, zoo, restaurant or fair never pays by standing there; only customers bring money (labels on lots: 13n5f0, 13n5f9) */
const TRADE=new Set(['mgstall','mgdiner','mghotel','mgzoo','xvend','xshop','bgresto','bggrill','bghotel','bgshop','bgfruit','bgllama','bgcapy','bgbirds','bgcarou','bgwheel','bgballoon']);
const earns=d=>!!(d&&d.grow&&d.value&&!d.res&&!TRADE.has(d.id)&&(d.cat==='farm'||d.machine));   /* farm things, and the skill tree's machines (12zs) */
/* a farm you didn't build gives you nothing, by itself or by hand (the user's rule): Pip's, and the one that starting planets of older saves came with (starter's own things have keys f0, f1...; what you place has a long key) */
function farmTheirs(key){return!!state.friend||here()==='pip'||here()==='store'&&!!(state.lots[state.items[key]?.lot]||{}).npc/* another player's, 13cp1 */||(!state.visit&&/^f\d{1,2}$/.test(key));}
/* your own little hotel and store earn 15% more for every level of your career there on Bolon (13n5g) */
const CAR_OF={bghotel:'hotel',bgshop:'store'},carK=id=>CAR_OF[id]&&typeof BRC!=='undefined'&&BRC?1+.15*Math.min(5,BRC.lv(CAR_OF[id])):1;
/* XP from what earns by itself (farm, animals, machines, businesses): each thing about XPS.a a minute, whatever it is (a harvest gives its growing time), never more than XPS.cap a minute for all together, so a big farm or factory isn't faster than playing.
   Away for a while: at most XPS.hold at once */
var XPS={a:2,cap:45,hold:150,v:150,t:0,f:0};
function xpSelf(n){const now=Date.now();XPS.v=Math.min(XPS.hold,XPS.v+XPS.cap*Math.max(0,now-(XPS.t||now))/60000);XPS.t=now;XPS.f+=Math.min(n,XPS.v);XPS.v-=Math.min(n,XPS.v);const k=Math.floor(XPS.f);if(k>0){XPS.f-=k;xpGain(k);}}
const xpGrown=(d,n)=>d.grow*n/60*XPS.a;
const AWAY_H={live:8,work:1};let hvSt=null,onLast=0;
const hrs=ms=>{const m=Math.round(ms/6e4);return m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';};
/* the card about it: how long, the money of the living things and of the machines, then what came most of */
function awayCard(A,r0){const R_=profile.res,G=Object.keys(R_).map(k=>[k,Math.floor((R_[k]||0)-(r0[k]||0))]).filter(g=>g[1]>0&&typeof R_[g[0]]==='number').sort((a,b)=>b[1]-a[1]),rows=[];
  if(A.live>0)rows.push(['Animals and crops · '+hrs(A.ms-A.lostL),'₵'+fmt(A.live)]);if(A.work>0)rows.push(['Machines · '+hrs(A.ms-A.lostW),'₵'+fmt(A.work)]);for(const[k,n]of G.slice(0,4))rows.push([stName(k),'+'+stackTxt(n)]);
  if(rows.length)PW.card({t:'While you were away',n:hrs(A.ms),ic:'time',rows,secs:6});}
function autoHarvest(){if(!state||!state.items||!profile)return;const home=!state.visit||state.visit==='nhome',now=Date.now(),R_=profile.res;let got=0,any=false,xpN=0,pops=0;
  profile.onS=(profile.onS||0)+(onLast?Math.min(90,Math.max(0,(now-onLast)/1000)):0);onLast=now;if(!home){hvSt=null;return;}
  /* back after a while. A world from before this rule has no hvT: what had piled up there is paid in full, once */
  const ms=hvSt!==state&&state.hvT?Math.max(0,now-state.hvT):0,shut=ms-Math.min(ms,Math.max(0,profile.onS-(state.hvO||0))*1000),A={ms,lostL:Math.max(0,shut-AWAY_H.live*36e5),lostW:Math.max(0,shut-AWAY_H.work*36e5),live:0,work:0},r0=ms>6e5&&!CREATIVE?{...R_}:null;hvSt=state;state.hvT=now;state.hvO=Math.round(profile.onS);
  for(const[k,rec]of Object.entries(state.items)){const d=ITEM_BY[rec.type];if(!earns(d)||rec.bp||farmTheirs(k))continue;const lost=d.machine?A.lostW:A.lostL;if(lost&&rec.t0)rec.t0=Math.min(now,rec.t0+lost);
    const per=d.grow*1000;let n;
    if(!rec.t0)n=1;else{n=Math.floor((now-rec.t0)/per);if(n<1)continue;}
    n=Math.min(n,1e7);
    const crop=!!SEED_T[rec.type],bag=crop&&rec.inv,money=bag?0:Math.round(cropPays(rec,d)*carK(d.id)*n);state.credits+=money;got+=money;A[d.machine?'work':'live']+=money;let txt='';
    if(bag)txt=cropBag(rec,n);else if(!crop){foodYield(rec.type,n);if(!d.machine)R_.food=Math.min(STACK_MAX,(R_.food||0)+(FOOD[rec.type]||1)*n);}if(d.yield&&!(typeof facFed==='function'&&facFed(k)))for(const[r,v]of Object.entries(d.yield))R_[r]=Math.min(STACK_MAX,(R_[r]||0)+v*n);xpN+=xpGrown(d,n);
    if(typeof cropHarvest==='function')try{cropHarvest(k,false);}catch(e){console.warn('crop',e);}
    rec.t0=rec.t0?rec.t0+n*per:now;any=true;
    const o=objs.items.get(k);if(o&&(!ms||pops++<12))moneyPop(o,txt||money);}
  if(any&&r0)try{awayCard(A,r0);}catch(e){console.warn('away',e);}
  if(any){cue('farmCoin');if(xpN)try{xpSelf(xpN);}catch(e){}saveProfile();commit();renderInv();}}
/* n harvests of a crop into the bag; the words for it. Sunflowers give their seeds, and oil for the kitchen */
function cropBag(rec,n){const R_=profile.res,t=rec.type,add=(k,v)=>{R_[k]=Math.min(STACK_MAX,(R_[k]||0)+v);};
  if(t==='sunflower'){seedAdd(seedKey(t,dnaOf(rec)),n);return`+${stackTxt(n)} ${n===1?'seed':'seeds'}${foodYield(t,n)}`;}
  const f=(FOOD[t]||1)*n;add('food',f);const y=foodYield(t,n);let s=0;if(t==='apple'){if(n<=30){for(let i=0;i<n;i++)if(Math.random()<.35)s++;}else s=Math.round(n*.35);if(s)add('appleseed',s);}
  return y?y.slice(3):`+${stackTxt(f)} food`;}
function cropMode(x){const r=x.rec;if(r.inv)delete r.inv;else r.inv=1;dnaNoUndo();dnaTip='';bpTipT=0;commit();save();try{sample('pop-large-in',{rate:r.inv?.9:1.15,g:.4});}catch(e){}}
/* the crop you're looking at, close by, on a planet of yours */
function cropAimed(){if(!fp||fp.inRocket||fp.dive||fp.sit||dlg||flight||intro||!dnaMine()||mousePanel())return null;aimCenter();const x=labCropAt();return x&&SEED_T[x.rec.type]&&!farmTheirs(x.key)?x:null;}
addEventListener('keydown',e=>{if(e.code!=='KeyU'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;const x=cropAimed();if(x){e.preventDefault();cropMode(x);}});
setInterval(()=>{try{autoHarvest();}catch(e){console.warn('autoHarvest',e);}},1000);
/* "+₵30" in gold, floating up off the thing that earned it */
const MPOP=[];
function moneyPop(o,v){const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.font='bold 56px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  const t=typeof v==='string'?v:'+₵'+(v>=1e3?stackTxt(v):v);if(t.length>8)x.font=`bold ${Math.floor(56*8/t.length)}px system-ui,sans-serif`;x.lineWidth=10;x.strokeStyle='rgba(40,25,0,.85)';x.strokeText(t,128,50);x.fillStyle='#ffd43b';x.fillText(t,128,50);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
  o.updateMatrixWorld(true);const p=o.getWorldPosition(new V3()),up=p.clone().normalize();s.position.copy(p).addScaledVector(up,1.6);s.scale.set(1.2,.45,1);scene.add(s);MPOP.push({s,up,t:0});
  if(MPOP.length===1)requestAnimationFrame(moneyPopTick);}
let mpLast=0;
function moneyPopTick(ts){const dt=Math.min(.05,mpLast?(ts-mpLast)/1000:.016);mpLast=ts;
  for(let i=MPOP.length-1;i>=0;i--){const P=MPOP[i];P.t+=dt;P.s.position.addScaledVector(P.up,dt*.9);P.s.material.opacity=Math.max(0,1-Math.max(0,P.t-.9)/.8);
    if(P.t>1.7){P.s.removeFromParent();P.s.material.map.dispose();P.s.material.dispose();MPOP.splice(i,1);}}
  if(MPOP.length)requestAnimationFrame(moneyPopTick);else mpLast=0;}
