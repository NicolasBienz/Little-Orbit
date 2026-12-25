/* ---------- things that are paid with parts ----------
   An ITEMS, DOORS or WINDOWS entry with parts:{mchip:1,pscreen:1} costs those out of the bag (beside its price in ₵, if it has one): the build menu shows them with their pictures, placing (06), hanging a door (12w4),
   the copy icon (12w8d) and pasting a blueprint (10) take them, what is put away goes into Storage and out again for nothing, and selling it takes it apart: the parts come back whole. Undo and redo hand the difference over
   (matSwap, 05b): matIn counts what stands about and what lies in Storage. Creative pays nothing. The panel of a machine lists the thing under "For" by itself (prtUses, 13zw).
     prtMiss(def,n) '' or what to say · prtPay(def,n) · prtBack(def,n) · prtCount(state) {part:n} · prtTxt(def) '1 chip and 1 screen' · prtCost(def) the same with pictures */
var prtMiss,prtPay,prtBack,prtCount,prtTxt,prtCost,prtSell;
{const and=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1],one=(k,n)=>`${fmt(n)} ${n===1?RES1[k]||RESN[k]||k:RESN[k]||k}`,def_=t=>ITEM_BY[t]||DOOR_BY[t]||WIN_BY[t];
 let KS=null;const keys=()=>KS||(KS=[...new Set([...ITEMS,...DOORS,...WINDOWS].flatMap(x=>Object.keys(x.parts||{})))]);
 prtTxt=(d,n=1)=>and(Object.entries(d.parts||{}).map(([k,v])=>one(k,v*n)));
 prtMiss=(d,n=1)=>{if(CREATIVE||!d||!d.parts||n<1)return'';const L=Object.entries(d.parts).filter(([k,v])=>matHave(k)<v*n);return L.length?`${d.name} needs ${prtTxt(d,n)} · you have ${and(L.map(([k])=>one(k,matHave(k))))}`:'';};
 prtPay=(d,n=1)=>{if(!CREATIVE&&d&&d.parts)for(const k in d.parts)matAdd(k,-d.parts[k]*n);};prtBack=(d,n=1)=>prtPay(d,-n);
 /* what is in a state: everything that stands there and everything in its Storage */
 prtCount=st=>{const N={};for(const k of keys())N[k]=0;const add=(t,n)=>{const p=def_(t)?.parts;if(p)for(const k in p)N[k]+=p[k]*n;};if(!keys().length)return N;for(const M of[st.items,st.doors,st.windows])for(const k in M||{})if(M[k])add(M[k].type,1);for(const t in st.storage||{})add(t,st.storage[t]||0);return N;};
 {const m0=matIn;matIn=st=>({...m0(st),...prtCount(st)});}
 /* on its card: a picture and a number for each part, red when it's missing */
 prtCost=d=>Object.entries(d.parts).map(([k,v])=>`<span class="ptP${matHave(k)<v?' no':''}" title="${esc(one(k,v))}">${ICON[k]||''}${v}</span>`).join('');
 {const e0=entryOf;entryOf=function(e){const r=e0(e),x=e.x;if(x.parts&&!CREATIVE){r.price=(x.price?'₵'+fmt(x.price)+' · ':'')+prtTxt(x);r.ph=(x.price?'₵'+fmt(x.price)+' ':'')+prtCost(x);}if(x.parts)r.apart=1;return r;};}
 /* one out of Storage, or one that stands there: taken apart */
 const TOOL='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g stroke="#1b1520" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path fill="#c9d3de" d="M14.500 3.200a5.200 5.200 0 0 0-5.600 7L3.500 15.600a2 2 0 0 0 0 2.900l2 2a2 2 0 0 0 2.900 0l5.400-5.400a5.200 5.200 0 0 0 7-5.600l-3 3-3.800-.900-.900-3.800Z"/></g></svg>';
 prtSell=d=>d&&d.parts&&!CREATIVE?`<button data-p="sell" class="sell" title="Take apart · ${esc(prtTxt(d))} back" aria-label="Take apart">${TOOL}</button>`:'';}
