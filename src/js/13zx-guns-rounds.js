/* ================= rounds from the beaten, everywhere ================= the War Zone's soldiers leave some (ARM.drop, 13f9d: for a gun you own, mostly the one in your hand; n = part of a box). The Maze's monsters and Lumbra's foes do too, or a gun would run dry there.
   How much against how much is used: GSUM() of tools/guns/gunner.js says "found"; the table is in tools/guns/README.md */
{const up=(p,h)=>p.clone().setLength(p.length()+h);
 const h0=mzHitPart;mzHitPart=function(E,i,o){const was=E.dead,r=h0(E,i,o);if(!was&&E.dead&&o&&o.own!==false&&ARM.drop&&Math.random()<.5)ARM.drop(up(mzWorld(E),1.2),.3);return r;};
 const f0=Foe.prototype.hit;Foe.prototype.hit=function(o){const was=this.dead,r=f0.call(this,o);if(!was&&this.dead&&ARM.drop&&Math.random()<(this.K.heavy?1:.5))ARM.drop(up(this.mid(),.5),this.K.heavy?.7:.3);return r;};}
