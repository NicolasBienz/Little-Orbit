/* ---------- The Maze: how hard it is (13h0) ----------
   Picked on the class screen before the flight (13zy-class-1edit), kept in profile.mzDif (0 Easy, 1 Normal, 2 Hard); Easy is the Maze as it was made. The user's numbers, all against Easy:
     en how many enemies, hp their health, dmg what their blows do, big what the blows of mini bosses, guardians and the Red Monster do.
   Whoever makes an enemy or lets one strike asks: mzMany(n) how many, mzHp(n) health, mzFoe(n) damage of an ordinary one, mzBig(n) damage of a boss (after the cap of 20 a blow, which is Easy's).
   Traps, falls and goo on the floor of a room hurt the same everywhere. A leg still comes off at one melee hit. The Red Monster's eyes take mzHp(1) blows each. */
var MZLV=[{n:'Easy',en:1,hp:1,dmg:1,big:1},{n:'Normal',en:1.5,hp:2,dmg:2,big:3},{n:'Hard',en:3,hp:6,dmg:4,big:6}];
function mzLevel(){return MZLV[COMZ.lv??(profile&&profile.mzDif|0)]||MZLV[0];}
/* out there with friends (13zy-co-9out-4maze): on = somebody is, g = I'm a guest and the monsters are the host's, lv = the host's difficulty. Alone all of it is off */var COMZ={on:false,g:false,lv:null};
/* a fraction left over is a chance, so 3 at 1.5 are 4 or 5 */
function mzMany(n){const q=n*mzLevel().en,w=Math.floor(q+1e-6);return w+(Math.random()<q-w-1e-6?1:0);}
function mzHp(n){return n*mzLevel().hp;}
function mzFoe(n){return n*mzLevel().dmg;}
function mzBig(n){return n*mzLevel().big;}
