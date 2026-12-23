/* ---------- money makes itself: anything on your farm that earns credits (crops, the apple tree, chickens) pays out the
   moment it's ready, without being clicked: the credits, its food and any seeds it drops (apple seeds) go straight to
   you, and it starts growing again. While you were away it kept going: every time it would have been ready counts.
   A gold "+₵" floats up off it. Visiting someone else's planet, nothing there pays you.
   Also here: inventory stacks go up to 1 trillion, shown short (999, then 1k … 999k, 1M, 1B, 1T) on a background that
   says how big the stack is (grey under 1k, blue under 1M, purple under 1B, gold from 1B up) ---------- */
const STACK_MAX=1e12;
/* 999 · 1k … 999k · 1M … 999M · 1B … 999B · 1T (rounded down, so it never shows "1000k") */
function stackTxt(n){n=Math.floor(n||0);if(n<1e3)return String(n);for(const[v,s]of[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'k']])if(n>=v)return Math.floor(n/v)+s;return String(n);}
function stackCls(n){return n>=1e9?' tierB':n>=1e6?' tierM':n>=1e3?' tierK':'';}
/* what earns money when it's ready: has a growing time and a value, and isn't a raw resource (wood, stone, birdseed) */
const earns=d=>!!(d&&d.grow&&d.value&&!d.res&&(d.cat==='farm'||d.machine));   /* farm things, and the skill tree's machines (12zs) */
function autoHarvest(){if(!state||!state.items||(state.visit&&state.visit!=='nhome'))return;const now=Date.now(),R_=profile.res;let got=0,any=false,xpN=0;
  for(const[k,rec]of Object.entries(state.items)){const d=ITEM_BY[rec.type];if(!earns(d)||rec.bp)continue;
    const per=d.grow*1000;let n;
    if(!rec.t0)n=1;else{n=Math.floor((now-rec.t0)/per);if(n<1)continue;}
    n=Math.min(n,1e7);
    const money=cropPays(rec,d)*n;state.credits+=money;got+=money;
    foodYield(rec.type,n);if(!d.machine)R_.food=Math.min(STACK_MAX,(R_.food||0)+(FOOD[rec.type]||1)*n);if(d.yield&&!(typeof facFed==='function'&&facFed(k)))for(const[r,v]of Object.entries(d.yield))R_[r]=Math.min(STACK_MAX,(R_[r]||0)+v*n);xpN+=Math.min(n,3);
    if(rec.type==='apple'){let s=0;if(n<=30){for(let i=0;i<n;i++)if(Math.random()<.35)s++;}else s=Math.round(n*.35);if(s)R_.appleseed=Math.min(STACK_MAX,(R_.appleseed||0)+s);}
    if(typeof cropHarvest==='function')try{cropHarvest(k,false);}catch(e){console.warn('crop',e);}
    rec.t0=rec.t0?rec.t0+n*per:now;any=true;
    const o=objs.items.get(k);if(o)moneyPop(o,money);}
  if(any){sfx('pick');if(xpN)try{xpGain(Math.min(20,xpN));}catch(e){}saveProfile();commit();renderInv();}}
setInterval(()=>{try{autoHarvest();}catch(e){console.warn('autoHarvest',e);}},1000);
/* "+₵30" in gold, floating up off the thing that earned it */
const MPOP=[];
function moneyPop(o,v){const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.font='bold 56px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  const t='+₵'+(v>=1e3?stackTxt(v):v);x.lineWidth=10;x.strokeStyle='rgba(40,25,0,.85)';x.strokeText(t,128,50);x.fillStyle='#ffd43b';x.fillText(t,128,50);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
  o.updateMatrixWorld(true);const p=o.getWorldPosition(new V3()),up=p.clone().normalize();s.position.copy(p).addScaledVector(up,1.6);s.scale.set(1.2,.45,1);scene.add(s);MPOP.push({s,up,t:0});
  if(MPOP.length===1)requestAnimationFrame(moneyPopTick);}
let mpLast=0;
function moneyPopTick(ts){const dt=Math.min(.05,mpLast?(ts-mpLast)/1000:.016);mpLast=ts;
  for(let i=MPOP.length-1;i>=0;i--){const P=MPOP[i];P.t+=dt;P.s.position.addScaledVector(P.up,dt*.9);P.s.material.opacity=Math.max(0,1-Math.max(0,P.t-.9)/.8);
    if(P.t>1.7){P.s.removeFromParent();P.s.material.map.dispose();P.s.material.dispose();MPOP.splice(i,1);}}
  if(MPOP.length)requestAnimationFrame(moneyPopTick);else mpLast=0;}
