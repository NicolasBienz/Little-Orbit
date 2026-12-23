/* ---------- Atlantis: every creature gets its skin (13m6c) ----------
   The files of 13m5a are asked for as soon as the sea starts being made (in flight; they usually came in quietly long before) and made ready between the plants and the fish, a few milliseconds at a time. */
var SEA_ALL=[...Object.keys(FSH_SP),...Object.keys(GNT_SP)];
function seaFetch(){for(const k of SEA_ALL)seaGet(k);}
{const w0=atlWork;atlWork=function(ms){ATL.done?seaWake():seaFetch();return w0(ms);};
 const b0=fshBuild;fshBuild=function*(){seaFetch();for(let i=0;i<SEA_ALL.length;i++)yield*seaReady(SEAK[SEA_ALL[i]],SEA_ALL.slice(i+1,i+3).map(k=>SEAK[k]));yield*b0();};
 const e0=atlEnter;atlEnter=function(on){e0(on);if(!on)seaSleep();};}
/* four copies of a giant instead of two: the closest one up to about its own length away */
{const d0=gntDraw;gntDraw=function(G,dt,t,dc){d0(G,dt,t,dc);const K=G.sk;if(!K)return;if(K.z){G.b.visible=false;if(G.ab)G.ab.visible=false;return;}const D=dc/G.L*(SET.gfx==='low'?1.8:SET.gfx==='medium'?1.25:1),l=D<.75?0:D<2.6?1:D<7?2:3;G.hi.visible=true;G.lo.visible=false;if(G.lv!==l){G.lv=l;G.hi.geometry=K.lod[l];if(G.ahi&&K.arms)G.ahi.geometry=K.arms[l];}G.hi.castShadow=l<3;if(G.ahi&&K.arms){G.ahi.visible=true;G.alo.visible=false;G.ahi.castShadow=l<3;}};}
