/* ---------- armour (stub, filled in below) ---------- */
var ARMORS={};
function armorHp(){const A=ARMORS[profile.armor];return A?A.hp:0;}
function armorBuff(){const A=ARMORS[profile.armor];return A?{id:'armor',left:Infinity}:null;}
function armorWear(k){}
