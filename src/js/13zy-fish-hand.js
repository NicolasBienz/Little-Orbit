/* ---------- a caught fish: a thing of its own, in his bag and in his hands (the user's wish of 26 Dec) ----------
   Each one is a bag item of its own, profile.res['wf_<kind>_<grams>_<when>'] = 1: kind = the first letter of WFSH_K's id (red, green, blue, purple; 13zx-fish), when = Date.now() in base 36 at the catch.
   So nothing stacks, and its name, weight, picture, price and age all come out of the key: every storage that keeps keys and counts (bag, hotbar, rocket storage, fridge, crate, boot) keeps it whole.
   fishRegAll makes the keys known (INV, ICON, ITEM_WORTH), called by seedRegAll (12v3). Old saves keep their stack of 'ffish' ("Fish"): it stays as it was and is used up first.
   Whoever asks for 'ffish' (dishes, the diner, Pip, the shops) goes through these: bagN(k) how many there are, caught ones counted · fishPay(n) takes n: the old stack, then the smallest · fishAs(k) 'ffish' for a caught one, else k ·
   fishSmall(slots) a storage's slots, the smallest fish first. All of them are plain functions: files before this one use them while the page loads.
   Catching: spearFish (08) → fishCatch(F): the key, or null when there's no slot free (the fish stays in the water).
   In his hands: FHD.step(H,dt) plays one fish (H: how lively it is, what it's up to: thrash, slip out and be caught again, flap; calmer with every second he holds it, still after 6 hours) and says where it is and where the hands go; tpHold (third person, any avatar whose st.held is such a key)
   and fpHold (first person) put it there. Right click: into the water, into the fridge or crate he looks at, else he lifts it up (FHD.show). */
function isFish(k){return typeof k==='string'&&k.startsWith('wf_');}
function fishAs(k){return isFish(k)?'ffish':k;}
function fishOf(k){const m=/^wf_([rgbp])_(\d+)_([0-9a-z]+)$/.exec(k||'');return m?{k,i:'rgbp'.indexOf(m[1]),g:+m[2],at:parseInt(m[3],36)||0}:null;}
function fishMine(){return Object.keys(profile.res).filter(k=>isFish(k)&&profile.res[k]>0).sort((a,b)=>fishOf(a).g-fishOf(b).g);}
function bagN(k){return(profile.res[k]||0)+(k==='ffish'?fishMine().length:0);}
function fishSmall(s){return s.slice().sort((a,b)=>(a&&isFish(a.k)?fishOf(a.k).g:0)-(b&&isFish(b.k)?fishOf(b.k).g:0));}
function fishPay(n){const r=profile.res,a=Math.min(n,r.ffish||0),L=fishMine().slice(0,n-a);r.ffish=(r.ffish||0)-a;for(const k of L)r[k]=0;if(L.length)toast('Used: '+(L.length>2?`${nameOf(L[0])} and ${L.length-1} more fish`:L.map(nameOf).join(', ')),true);}
function fishReg(k){const S=fishReg.s||(fishReg.s=new Set());if(S.has(k))return;const f=fishOf(k);if(!f)return;S.add(k);const id=['red','green','blue','purple'][f.i],n=id[0].toUpperCase()+id.slice(1)+' fish · '+(f.g/1000).toFixed(1)+' kg';
  INV.push([k,n]);RESN[k]=n.toLowerCase();ITEM_WORTH[k]=Math.round(6+f.g/400);ICON[k]=`<img class="icf" src="${ASSET.uri('ic_wf_'+id)}" alt="" draggable="false">`;}
function fishRegAll(){for(const I of[profile.res,profile.rinv])if(I)for(const k in I)if(isFish(k)){if(!(I[k]>0)&&I===profile.res)delete I[k];else fishReg(k);}for(const id in profile.fridges||{})for(const q of profile.fridges[id].s||[])if(q&&isFish(q.k))fishReg(q.k);}
/* a slot for one more: the bag, else the hotbar */
function fishRoom(){bagSync();return profile.bag.includes(null)||profile.hot.includes(null);}
function fishCatch(F){if(!fishRoom()){toast('Your bag is full · the fish stays in the water');return null;}
  /* the bigger it looks the heavier; a rare one is much heavier */const i=F.m.userData.fk||0,q=Math.max(0,Math.min(1,(F.m.scale.x-.92)/.28)),g=F.g||Math.round([1100,1500,900,1300][i]*(.4+.8*q+1.5*Math.pow(Math.random(),5))/10)*10;
  let t=Date.now(),k;do k=`wf_${'rgbp'[i]}_${g}_${(t++).toString(36)}`;while(profile.res[k]);fishReg(k);profile.res[k]=1;const j=profile.bag.indexOf(null);if(j>=0)profile.bag[j]=k;else profile.hot[profile.hot.indexOf(null)]=k;return k;}
/* food like any other: it goes off, and the fridge and the crate take it */
{const f0=foodIs;foodIs=k=>isFish(k)||f0(k);const c0=FR_BOX.fcrate.ok;FR_BOX.fcrate.ok=k=>isFish(k)||c0(k);fishRegAll();
 const full=()=>{toast('Your bag is full');};
 const g0=frGo;frGo=function(side,i,k,one,to){if(side==='F'){const F=frOf(FR.fid),q=F&&F.s[i];if(q&&isFish(q.k)&&!fishRoom())return full();}return g0(side,i,k,one,to);};
 const s0=stClick;stClick=function(w,k,right){if(held&&isFish(held.k)&&held.src==='S'&&w==='B'&&!fishRoom())return full();return s0(w,k,right);};
 /* its weight in the corner of the slot */
 const kg=(el,k)=>{if(isFish(k)&&!el.querySelector('.fhW'))el.insertAdjacentHTML('beforeend',`<b class="fhW">${(fishOf(k).g/1000).toFixed(1)} kg</b>`);};
 const b0=renderBag;renderBag=function(){b0();const V=bagView();for(const el of $('invBag').querySelectorAll('.bs'))kg(el,V[+el.dataset.i]);};
 const h0=renderHot;renderHot=function(){h0();for(const el of $('hotbar').children)kg(el,profile.hot[+el.dataset.i]);};
 /* the thing itself (on a fridge's shelf, in a picture): wings shut, lying still */
 const l0=lhMake;lhMake=function(k){const f=fishOf(k);if(!f)return l0(k);if(!WFSH.k[f.i]){fishJob();return null;}const g=fishShow(f.i);g.userData.pose({ph:.6,amp:.02,fold:1,turn:.12,look:[0,0],bl:0});const G=new THREE.Group();G.add(g);G.scale.setScalar(.5*FHD.size(f.g));return G;};}
var FHD={size:g=>Math.max(.74,Math.min(1.42,Math.cbrt(g/1200)))};
