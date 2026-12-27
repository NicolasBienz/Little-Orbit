/* ---------- the build menu costs coins only (the user's rule, Dec 27; cars and what is bolted onto them are the exception) ----------
   A lot costs LOT_TILE (03) a square, a Log cabin wall LOG_CR a piece, all other walls and fences are free; whatever is taken away gives back what it cost.
   What was built before was paid with stone (lot.ps) or wood (wall.pw = 1; coins = 2): that comes back as stone and wood, and undo and redo hand it over (matSwap). */
var LOG_CR=10,LOG_WOOD=10,LOT_STONE=10;
const matHave=k=>CREATIVE?1e9:profile.res[k]||0,crHave=()=>crFree()?1e9:state.credits||0;
function matAdd(k,n){if(!n||CREATIVE)return;profile.res[k]=Math.max(0,matHave(k)+n);saveProfile();try{renderInv();renderHot();}catch(e){}}
/* true if there's enough for it, or says what it costs */
function crCan(n,what){if(crHave()>=n)return true;toast(`Not enough credits · ${what} cost${/s$/.test(what)&&what!=='this'?'':'s'} ₵${fmt(n)}`);return false;}
const crTake=n=>{if(n&&!crFree())state.credits-=n;},logN=w=>w.style!=='log'?0:w.d===4?wallLen(w):1;
const wallCost=L=>L.reduce((n,w)=>n+Math.ceil(LOG_CR*logN(w)),0),wallsTxt=n=>`${n} Log cabin wall${n===1?'':'s'}`;
/* pays for these new walls and marks them */
function wallsPay(L){const c=wallCost(L);if(c&&!crCan(c,wallsTxt(L.filter(w=>w.style==='log').length)))return false;crTake(c);for(const w of L)wallMark(w);return true;}
function wallMark(w){if(w.style==='log')w.pw=2;else delete w.pw;return w;}
const wallWood=w=>w.pw===1?Math.ceil(LOG_WOOD*logN(w)):0;
function wallBack(w){if(w.bp)bpRefund(w.bp);else if(w.pw===2)crTake(-wallCost([w]));else matAdd('wood',wallWood(w));}
/* a lot of n squares goes: the stone of the old ones, ₵ for the rest */
function lotBack(L,n){const s=Math.min(L.ps||0,n*LOT_STONE),c=(n-s/LOT_STONE)*LOT_TILE;if(s)matAdd('stone',s);if(c>0)state.credits+=c;if(s)L.ps-=s;if(!L.ps)delete L.ps;}
/* a lot changes from L to rec: pays for its new squares, or gives back */
function lotChange(L,rec){const n=rec.w*rec.h-L.w*L.h;if(n>0&&!crCan(n*LOT_TILE,'that'))return false;if(L.ps)rec.ps=L.ps;if(n>0)crTake(n*LOT_TILE);else if(n<0)lotBack(rec,-n);return true;}
let matIn=st=>({wood:Object.values(st.walls||{}).reduce((a,w)=>a+wallWood(w),0),stone:Object.values(st.lots||{}).reduce((a,L)=>a+(L.ps||0),0)});
function matSwap(a,b){const A=matIn(a),B=matIn(b);for(const k in A)if(matHave(k)+A[k]-B[k]<0){toast(`You need ${B[k]-A[k]} ${k} for that · you have ${matHave(k)}`);return false;}for(const k in A)matAdd(k,A[k]-B[k]);return true;}
/* the old "Log wall" is gone (the user's wish): what was built with it is a Log cabin wall now */
function noLogWall(st){if(!st)return st;noLogFloor(st);wlRenew(st);for(const w of Object.values(st.walls||{}))if(w.style==='logw')w.style='log';for(const f of Object.values(st.fills||{}))if(f.wall==='logw')f.wall='log';return st;}
