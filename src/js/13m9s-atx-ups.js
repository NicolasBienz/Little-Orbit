/* ---------- the workshop on Atlantis (13m9s) ---------- what there is to save up for between rank 3 and 10 ----------
   Five things of the Commodore's (PW.def ups, tab Workshop), each makes something you already have better. ATX_UPS[id] = by how much at each level; atxUpK(id) asks for it: air (tanks and helmets, 12q9b/13m8), fins (swimming, with gear on, everywhere), lens (13m9c atxJudge), prop and cells (the submarine, 13m9n).
   In all 184,000: a little less than what somebody who works here has earned by rank 10 (tools/economy/PLAN.md). What a pearl brings: atxPearlPay, about half a minute's work at your rank. */
const ATX_UPS={air:[1,1.2,1.4,1.7],fins:[1,1.06,1.12,1.2],lens:[1,1.2,1.4,1.7],prop:[1,1.12,1.25,1.4],cells:[1,1.4,1.9,2.6]};
function atxUpK(id){return ATX_UPS[id][PW.up('atlantis',id)]||1;}
const atxPearlPay=()=>{const g=ecoGoal(PW.rank('atlantis'));return Math.round((60+g*(.35+.3*Math.random()))*buffMul('loot'));};
{const pc=k=>Math.round((k-1)*100),lv=(id,w,P)=>ATX_UPS[id].map((k,i)=>i?{t:`+${pc(k)} % ${w}`,cr:P[i-1][0],r:P[i-1][1]}:{t:'+0 %'});
PW.def('atlantis',{ups:[{id:'fins',n:'Fins',ic:'dvflippers',lv:lv('fins','speed',[[900,3],[6000,6],[24000,9]])},{id:'lens',n:'Camera lens',ic:'dvcamera',lv:lv('lens','reach',[[700,3],[4500,6],[16000,8]])},{id:'air',n:'Tank pressure',ic:'dvtank1',lv:lv('air','air',[[1400,4],[8000,7],[28000,9]])},
 {id:'cells',n:'Submarine batteries',ic:axSvg('anchor','#ffd23f'),lv:lv('cells','range',[[5000,7],[14000,8],[26000,9]])},{id:'prop',n:'Submarine motor',ic:axSvg('ship','#ffd23f'),lv:lv('prop','speed',[[5500,7],[15000,8],[29000,9]])}]});}
{const o0=oxTankCap;oxTankCap=function(){const c=o0();return c?Math.round(c*atxUpK('air')):c;};
 const s0=swimV;swimV=function(){const v=s0();return profile.armor?v:v*atxUpK('fins');};}
