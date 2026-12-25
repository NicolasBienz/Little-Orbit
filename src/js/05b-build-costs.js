/* ---------- building with what you gather (the user's rules): a Log cabin wall costs 10 wood a piece, a lot 10 stone a square ----------
   What was paid stands on the thing itself (wall.pw, lot.ps = stone), and comes back when it's taken away; things from before cost nothing back in
   materials (an old lot still gives its ₵). Undo and redo hand the difference back or take it again (matSwap). */
var LOG_WOOD=10,LOT_STONE=10;
const lotStone=(w,h)=>w*h*LOT_STONE,matHave=k=>CREATIVE?1e9:profile.res[k]||0;
function matAdd(k,n){if(!n||CREATIVE)return;profile.res[k]=Math.max(0,matHave(k)+n);saveProfile();try{renderInv();renderHot();}catch(e){}}
/* pays, or says what's missing */
function matPay(k,n,what){if(matHave(k)<n){toast(`${what} need${/s$/.test(what)?'':'s'} ${n} ${k} · you have ${matHave(k)}`);return false;}matAdd(k,-n);return true;}
const wallWood=L=>L.reduce((n,w)=>n+(w.style!=='log'?0:w.d===4?Math.ceil(LOG_WOOD*wallLen(w)):LOG_WOOD),0),wallsTxt=n=>`${n} Log cabin wall${n===1?'':'s'}`;
/* pays for these new walls and marks them */
function wallsPay(L){const c=wallWood(L);if(c&&!matPay('wood',c,wallsTxt(L.filter(w=>w.style==='log').length)))return false;for(const w of L)if(w.style==='log')w.pw=1;else delete w.pw;return true;}
function wallBack(w){if(w.bp)bpRefund(w.bp);else if(w.style==='log'){if(w.pw)matAdd('wood',wallWood([w]));}else state.credits+=priceOf('walls',w);}
/* a lot of n squares goes: its stone, and the ₵ for squares bought the old way */
function lotBack(L,n){const s=Math.min(L.ps||0,n*LOT_STONE);if(s)matAdd('stone',s);const old=n-s/LOT_STONE;if(old>0)state.credits+=old*LOT_TILE;L.ps=(L.ps||0)-s;return CREATIVE?'':s?`+${s} stone`:old>0?`+₵${fmt(old*LOT_TILE)}`:'';}
/* a lot changes from L to rec: true if that's paid (or given back) */
function lotChange(L,rec){const n=rec.w*rec.h-L.w*L.h;if(n>0){if(!matPay('stone',n*LOT_STONE,'That'))return false;rec.ps=(L.ps||0)+n*LOT_STONE;return true;}rec.ps=L.ps||0;if(n<0)lotBack(rec,-n);return true;}
const matIn=st=>({wood:Object.values(st.walls||{}).filter(w=>w.pw).length*LOG_WOOD,stone:Object.values(st.lots||{}).reduce((a,L)=>a+(L.ps||0),0)});
function matSwap(a,b){const A=matIn(a),B=matIn(b);for(const k in A)if(matHave(k)+A[k]-B[k]<0){toast(`You need ${B[k]-A[k]} ${k} for that · you have ${matHave(k)}`);return false;}for(const k in A)matAdd(k,A[k]-B[k]);return true;}
/* the old "Log wall" is gone (the user's wish): what was built with it is a Log cabin wall now */
function noLogWall(st){if(!st)return st;noLogFloor(st);wlRenew(st);for(const w of Object.values(st.walls||{}))if(w.style==='logw')w.style='log';for(const f of Object.values(st.fills||{}))if(f.wall==='logw')f.wall='log';return st;}
