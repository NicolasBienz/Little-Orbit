/* ---------- builds that come with a visit ----------
   The user's rule: every wall, stair, building and decoration of another planet is yours once you've been to that planet; skills only unlock abilities and things that do something
   (machines, animals you show, pads, pipes). x.from = the world it comes from (`avail` in 04 asks `been`). VISIT_ITEMS lists the things; walls, floors, doors, windows and fences go by their
   theme (noir = Inkwell, cyber = the city). A new decoration for a planet: add its id here. Bolon's licences and Lumbra's towers still give the things that do something (x.lic).
   profile.kept {id:1}: what somebody had unlocked with a skill before this rule stays theirs. */
var VISIT_ITEMS={
  noir:['nstairs','ndesk','nchair','nfiling','ncoat','nlamp','nhydrant','nbench','nplant','ntree','cbomb'],
  mining:['mrocks','mlantern','mcart','mentrance','fbench'],
  magic:['gcrystal','gcandles','gcauldron','grunes','gorb','lufaro','lubells','luhongo','lupaper','lubooks','lufly','lubrass','luclock','lucrys','luflota','luarm','luhat','lutriple','lutea','lulamp'],
  store:['xled','xledarch','xscreen','xwscreen','xhwy','xhwyramp','xshop'],
  bolon:['bgtable','bgmenu','bgtrolley','bglounge','bgpalm','bgrack','bgdummy','bgticket','mgfount','mgpicnic'],
  trading:['trcrate','trboll','trcan','trlamp','trmoon','trstool'],
  mecharis:['mcnest','mdlamp','mdclock','mdgear','mdbench','mdplug','mdboil']};
var VISIT_THEME={noir:'noir',cyber:'store'};
function been(w){if(CREATIVE)return true;if(profile&&!profile.keptV)visitKeep();return!!(profile&&(profile.visited&&profile.visited[w]||w==='noir'&&profile.noir||profile.loc===w||(profile.trips||[]).includes(w)));}
const visitAll=()=>[...WALLS,...FLOORS,...DOORS,...WINDOWS,...FENCES,...ITEMS.filter(x=>x.cat!=='city')];
for(const w in VISIT_ITEMS)for(const id of VISIT_ITEMS[w]){const x=ITEM_BY[id];if(!x){console.error('visit builds: no '+id);continue;}x.from=w;delete x.skill;delete x.lic;delete x.lic2;}
for(const x of visitAll())if(!x.from&&VISIT_THEME[x.th])x.from=VISIT_THEME[x.th];
/* once a save: what its skills had already given it stays (nodes f3, m3, g2, g4 and c3 are gone; their points come back by themselves) */
function visitKeep(){if(!profile||profile.keptV)return;const O={c1:['nlamp','nhydrant','nbench','nplant','ntree'],c2:['ndesk','nchair','nfiling','ncoat'],c3:['nstairs','cbomb'],m1:['mrocks','mlantern'],m2:['mcart'],m3:['mentrance'],f3:['fbench'],
    g1:['gcrystal','gcandles'],g2:['gcauldron'],g3:['grunes'],g4:['gorb'],x1:['xled','xledarch'],x3:['xscreen','xwscreen'],x4:['xhwy','xhwyramp'],x5:['xshop'],k1:['mgfount','mgpicnic']},T={c:'cartoon',m:'mining',f:'factory',g:'magic',x:'city',k:'manage'};
  const K={};for(const n in O)if(profile.skills&&profile.skills[n]||psWhole(T[n[0]]))for(const id of O[n])K[id]=1;profile.kept=K;profile.keptV=1;saveProfile();}
visitKeep();
{const p0=psSet;psSet=function(ids){visitKeep();/* before a new game's first profession, or it would count as already unlocked */return p0(ids);};}
/* what a first landing brings, in a few words */
function visitNews(w){const n={};for(const[k,L]of[['walls',WALLS.filter(x=>!x.fence)],['fences',FENCES],['floors',FLOORS],['doors',DOORS],['windows',WINDOWS],['buildings and decorations',ITEMS.filter(x=>x.cat!=='city')]]){const c=L.filter(x=>x.from===w&&!x.hide);if(c.length)n[k]=c.length;}
  const p=Object.keys(n);return p.length?`New in your build menu from ${worldName(w)}: ${p.length>1?p.slice(0,-1).join(', ')+(/ and /.test(p[p.length-1])?', ':' and ')+p[p.length-1]:p[0]}`:'';}
{const a0=achVisit;achVisit=function(id){const first=!(profile.visited&&profile.visited[id]);a0(id);if(!first)return;const t=visitNews(id);if(t)setTimeout(()=>{toast(t,true,6500);try{beltRender();}catch(e){}},3500);};}
for(const[k,t]of Object.entries({magic:'Land on Lumbra for its houses and decorations, or press K for the Magic skills',cartoon:'Land in Inkwell for its furniture and stairs, or press K for the Roleplaying skills',mining:'Land on the Mining facilities for their props, or press K for the machines',
  factory:'Unlock factory machines in the skill tree: press K',city:'Land on the Intergalactic Corner Store for its lights, screens and highways, or press K for the vending machine',manage:'Land on Bolon for its buildings and decorations, or press K for the Management skills'}))BEMPTY[k]=t;

/* Farm comes early on the belt: it's the second thing a new player is asked to build, and it stood behind twenty others */
{const H=BROOMS.house,i=H.findIndex(r=>r[0]==='farm');if(i>3)H.splice(3,0,...H.splice(i,1));}
