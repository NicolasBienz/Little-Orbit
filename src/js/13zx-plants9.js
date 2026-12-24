/* ---------- bought plants: what hooks them into the game (kit: 13zx-plants) ---------- */
{const f0=seasonTick;seasonTick=function(dt){f0(dt);PLN.tick(dt);};}
PLN.menu();
