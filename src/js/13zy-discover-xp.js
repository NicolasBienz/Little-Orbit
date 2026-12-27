/* ---------- finding things is worth something (13zy-discover-xp) ---------- XP for a new page in the Diary (a creature or somebody, a thing, a rocket: DXP) and for the first landing on each planet.
   Never twice: a page stays in profile.diary for good, and profile.dxp = {c, t, r how many of each have been paid} only goes up; a landing is new only while profile.visited hasn't got the planet. An old save starts with what it has as paid.
   Planet pages of the Diary come with an unlock and pay nothing; the landing does. */
const DXP={c:15,t:8,r:15,land:60};
{const give=x=>{xpGain(x);xpPop(x);};const n=s=>Object.keys(diaryData()[s]).length;let t=0,who=null;
const look=()=>{const L=profile.dxp||(profile.dxp={});let x=0;for(const s of['c','t','r']){const m=n(s);if(L[s]==null)L[s]=m;else if(m>L[s]){x+=(m-L[s])*DXP[s];L[s]=m;}}return x;};
const d0=diaryTick;diaryTick=function(dt){d0(dt);if(CREATIVE||!profile||(t-=dt)>0)return;t=.5;/* the Diary has to have looked at this save once: what it already has isn't new */if(DY.first){who=null;return;}if(who!==profile){who=profile;look();return;}const x=look();if(x){give(x);saveProfile();}};
const a0=achVisit;achVisit=function(id){const first=!(profile.visited&&profile.visited[id]);a0(id);if(first&&!CREATIVE&&id!=='home'&&WORLDS[id])setTimeout(()=>give(DXP.land),1800);};}
