/* ---------- what fountains do ----------
   Right click: its next show, and after the last one off (a fountain with no show: on and off); on the rim: sit down. Left click with empty hands: a coin into the water (₵1; now and then a pebble comes back, never money).
   Dry plaza jets squirt where you step. Standing near one that runs calms a little (12q6 cosy). In frost on your own planets it stands still as ice, unless it has a roof. Sound: two recordings (sounds/wx-pour, bol-water) for the two nearest, quiet and gone within FN_REACH m.
   Saved: rec.fof = switched off, rec.lk.sh = its show. FNP.list = the fountains of this world that are drawn, looked up twice a second. ---------- */
var FN_REACH=17;CLIP_F.push('fof');
{const C=THREE,U=FNT.U,v=new V3(),v2=new V3(),L=FNP.list=[],SND=new Map();let next=0,cold=0,stepI=0,coin=null;
const NAMES=Object.keys(FNT.SHOW),T=()=>U.uT.value;
const showsOf=x=>{const r=styRows(x.def,styOf(x.rec)).find(r=>r[0]==='sh');return r?r[2]:null;};
/* what you look at: a fountain, and whether it's its rim */
/* water counts too, not only stone: the ray is followed through each fountain's body of water */
function inWater(max){let best=null,bd=max;for(const S of L){const w=S.O.wid/2,z=S.rec.sz||1;if(S.w.distanceTo(ray.ray.origin)>max+w*z+1)continue;const m=S.M[0];v.copy(ray.ray.origin);m.worldToLocal(v);v2.copy(ray.ray.origin).add(ray.ray.direction);m.worldToLocal(v2).sub(v);const h=S.flat?.25:S.O.top*.96,r=S.flat?w*.8:w*.62;for(let t=.2;t<bd;t+=.12){const y=v.y+v2.y*t;if(y<0&&v2.y<0)break;if(y<h&&y>0&&Math.hypot(v.x+v2.x*t,v.z+v2.z*t)<r){bd=t;best=S;break;}}}return best&&{S:best,d:bd};}
function reach(){if(!frFree()||fp.board)return null;aimCenter();let o=pickObj([groups.items],4.5),rec=o&&state.items[o.userData.key];if(!rec||!ITEM_BY[rec.type]?.fnt){const q=inWater(4.2);if(!q)return null;if(rec||pickObj([groups.walls],4.5)){const h=ray.intersectObjects([groups.items,groups.walls],true)[0];if(h&&h.distance<q.d)return null;}o=objs.items.get(q.S.key);rec=state.items[q.S.key];}
 if(!rec||rec.bp||!o)return null;const def=ITEM_BY[rec.type],S=o.userData.fnt;if(!S||!S.M[0])return null;
 let rim=0;if(S.rim){const h=ray.intersectObject(o,true)[0];if(h){v.copy(h.point);S.M[0].worldToLocal(v);v.y+=S.bend*(rec.sz||1)*(v.x*v.x+v.z*v.z);rim=Math.hypot(v.x,v.z)>S.rim[0]-.24&&v.y<S.rim[1]+.10&&h.point.distanceTo(v2.copy(fp.p).multiplyScalar(R+fp.y))<3.1?1:0;}}return{o,rec,def,S,rim,key:o.userData.key};}
FNP.reach=reach;
/* where the aim meets water: [x, z, basin] in the fountain's own metres */
function wet(x){const m=x.S.M[0],B=x.S.O.Bs;v.copy(ray.ray.origin);m.worldToLocal(v);v2.copy(ray.ray.origin).add(ray.ray.direction);m.worldToLocal(v2).sub(v);let best=null,d=1e9;for(let i=0;i<B.length;i++){const b=B[i];if(Math.abs(v2.y)<1e-4)continue;const t=(b.y-v.y)/v2.y;if(t<=0||t>=d)continue;const X=v.x+v2.x*t,Z=v.z+v2.z*t,a=Math.abs(X-(b.x||0)),c=Math.abs(Z-(b.z||0));if(b.w?a<b.w/2&&c<b.d/2:Math.hypot(a,c)<(b.rm||b.r)*.97){best=[X,Z,i,b.y];d=t;}}
 if(!best&&B.length){/* aimed at the figure: into the big basin, on your side */let i=0;B.forEach((b,k)=>{if((b.rm||b.r||0)>(B[i].rm||B[i].r||0))i=k;});const b=B[i],a=Math.atan2(v.x,v.z),r=(b.w?Math.min(b.w,b.d)/2:b.rm||b.r)*.72;best=[(b.x||0)+Math.sin(a)*r,(b.z||0)+Math.cos(a)*r,i,b.y];}return best;}
function turn(S,on){S.on=on;S.t0=T();S.t1=performance.now()/1000;}
function use(x){const sh=showsOf(x),rec=x.rec;if(x.S.ice){toast('Frozen until spring');return;}begin();changed();
 if(rec.fof){delete rec.fof;turn(x.S,true);if(sh)rec.lk={...(rec.lk||{}),s:styOf(rec).id,sh:sh[0]},x.S.show=NAMES.indexOf(sh[0]);sfx('pick');}
 else if(sh){const i=sh.indexOf(styLook(x.def,rec).sh)+1;if(i>=sh.length){rec.fof=1;turn(x.S,false);sfx('pick');}else{rec.lk={...(rec.lk||{}),s:styOf(rec).id,sh:sh[i]};x.S.show=NAMES.indexOf(sh[i]);sfx('pick');}}
 else{rec.fof=1;turn(x.S,false);sfx('pick');}commit();}
FNP.use=use;
/* a coin in the air: one small mesh */
let CM=null;function toss(x){const w=wet(x);if(!w||x.S.ice)return false;if(coin)return true;if(!CREATIVE&&!(state.credits>=1)){toast('You need ₵1');return true;}if(!CREATIVE)state.credits-=1;commit();
 if(!CM){CM=new C.Mesh(new C.CylinderGeometry(.021,.021,.005,16),new C.MeshStandardMaterial({color:0xffc83a,metalness:.7,roughness:.3,emissive:0x5a3a00}));CM.castShadow=false;}
 const m=x.S.M[0],to=m.localToWorld(new V3(w[0],w[3],w[1])),up=to.clone().normalize(),r=v.setFromMatrixColumn(camera.matrixWorld,0),from=camera.getWorldPosition(new V3()).addScaledVector(r,.16).addScaledVector(up,-.22);coin={x,w,from,to,up,t:0,d:.38+.10*from.distanceTo(to)};scene.add(CM);sample('ck-clink',{g:.10,rate:1.5});return true;}
FNP.toss=toss;
function coinTick(dt){const c=coin;c.t+=dt/c.d;const k=Math.min(1,c.t);CM.position.lerpVectors(c.from,c.to,k).addScaledVector(c.up,2.2*k*(1-k));CM.rotation.set(c.t*17,c.t*9,0);if(k<1)return;scene.remove(CM);coin=null;const S=c.x.S;S.coin.set(c.w[0],c.w[1],T(),c.w[2]);const h=hearK(c.to,12);sample('props-splash',{g:.9*h,rate:1.25});
 if(Math.random()<.09){profile.res.pebbles=(profile.res.pebbles||0)+1;saveProfile();setTimeout(()=>{sample('pop-large-bubble',{g:.2*h,rate:1.3});toast('A pebble came back');},700);}}
/* sound: a player a fountain, at most two; n which recording, g how loud, f how dull */
function sound(key,n,g,pan,rate){const A=actx;if(!A)return;let q=SND.get(key);const t=A.currentTime;if(q&&q.n!==n||g<.003){if(q){q.v.gain.setTargetAtTime(0,t,.25);try{q.s.stop(t+1.6);}catch(e){}SND.delete(key);}return;}
 if(!q){const b=smpLoad(n);if(!b)return;const s=A.createBufferSource(),w=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null;s.buffer=b;s.loop=true;s.loopStart=.04;s.loopEnd=b.duration-.04;w.gain.value=0;s.connect(w);if(p){w.connect(p);p.connect(sfxGain);}else w.connect(sfxGain);s.start(0,Math.random()*b.duration*.8);q={s,v:w,p,n};SND.set(key,q);}
 q.v.gain.setTargetAtTime(g,t,.2);q.s.playbackRate.setTargetAtTime(rate,t,.2);if(q.p)q.p.pan.setTargetAtTime(pan,t,.15);}
/* once a second: which ones there are, roofs, frost */
function look(){L.length=0;const Y=ssnHere()?season():null;cold=Y&&Y.ice>.45?1:0;const has=!!Object.values(state.items).some(r=>ITEM_BY[r.type]?.fnt);if(!has)return;
 for(const[k,o]of objs.items){const S=o.userData.fnt,rec=state.items[k];if(!S||!rec||!S.M[0])continue;S.key=k;S.rec=rec;S.w=o.getWorldPosition(S.w||new V3());if(S.covT===undefined||T()-S.covT>4||T()<S.covT){S.covT=T();S.cov=cvOver(v.copy(S.w).addScaledVector(v2.copy(S.w).normalize(),.3))>0?1:0;}S.ice=cold&&!S.cov?1:0;L.push(S);}}
FNT.play=(dt,t)=>{next-=dt;if(next<=0){next=.5;look();}if(coin)coinTick(dt);
 const me=fp&&!fp.inRocket&&!flight?v.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.2).clone():null,N=[];let calm=0;
 if(me)for(const S of L){const d=S.w.distanceTo(me);if(d<FN_REACH&&S.on&&!S.ice){N.push([d,S]);const r=S.O.wid*(S.rec.sz||1)/2;if(d<r+2.4)calm=1;}
   /* stepped on */if(S.flat&&S.on&&!S.ice&&d<S.O.wid*(S.rec.sz||1)+1&&!fp.jy){S.wait=(S.wait||0)-dt;if(S.wait<=0){S.M[0].worldToLocal(v2.copy(fp.p).multiplyScalar(R+(fp.y||0)));if(Math.hypot(v2.x,v2.z)<S.O.wid*.62){S.wait=.24;S.stp[stepI++%4].set(v2.x,v2.z,T(),0);if(Math.random()<.35)sample('props-splash',{g:.35,rate:1.2+.5*Math.random()});needAdd('wash',.25);}else S.wait=.1;}}}
 if(calm)needAdd('cozy',.055*dt);
 N.sort((a,b)=>a[0]-b[0]);N.length=Math.min(2,N.length);const live=new Set();if(me&&SET.vol){v2.setFromMatrixColumn(camera.matrixWorld,0);for(const[d,S]of N){const h=hearK(S.w,FN_REACH),z=(S.rec.sz||1),big=Math.min(1,(S.O.wid*z)/5),pan=Math.max(-.7,Math.min(.7,v.copy(S.w).sub(me).normalize().dot(v2)*Math.min(1,d/3)*.7));if(h<.01)continue;live.add(S.key);sound(S.key,big>.42?'wx-pour':'bol-water',(big>.42?.05+.06*big:.10+.16*big)*h,pan,big>.42?1.3-.35*big:1.35-.5*big);}}
 for(const k of SND.keys())if(!live.has(k))sound(k,'',0,0,1);};
{const f0=fpInteract;fpInteract=function(how){if(how==='key'||how==='click'&&!heldItem()){const x=reach();if(x){if(how==='key'){if(!x.rim){use(x);return;}}else if(toss(x))return;}}return f0(how);};}
{const b0=updateBpTip0;let n=0,h='';updateBpTip0=function(el){if(n++%5===0){const x=reach();if(!x)h='';else{const sh=showsOf(x),i=sh?sh.indexOf(styLook(x.def,x.rec).sh):0,rc='<span><kbd class="rc" aria-label="Right click"></kbd>',a=x.S.ice?'':x.rim?rc+'Sit down</span>':rc+(x.rec.fof?'Switch on':sh&&i+1<sh.length?'Next: '+FNT.SHOW[sh[i+1]]:'Switch off')+'</span>';
   h=`<b>${esc(x.def.name)}</b>${x.S.ice?'<small>Frozen</small>':sh&&!x.rec.fof?`<small>${FNT.SHOW[sh[i]]}</small>`:''}<div class="keys">${a}${!x.S.ice&&!heldItem()&&x.S.O.Bs.length?'<span><kbd>Click</kbd>Coin ₵1</span>':''}</div>`;}}if(h){if(el._fn!==h||!el.querySelector('b')){el.innerHTML=h;el._fn=h;}el.classList.add('on');return;}el._fn='';return b0(el);};}
}
