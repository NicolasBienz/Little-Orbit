/* ---------- playing together: a guest's radio, record player and cassettes follow the host's (after 13zy-co-5use) ----------
   At home the radio goes to the next tune by itself when one is over, and a record player stops. At a friend's only the host's does that. A tune that was cut off here (the planet was still being built, a window that slept)
   used to count as over: the guest's radio stood at another station than the host's, or the music stopped for everybody. Now it stays as it is and asks once how the host's stands ('us?'); his answer plays it from where it is there. */
{const t0=jbTick;jbTick=function(){const P=JB.play;if(!P||!P.cas||CO.role!=='guest'||!state||state.visit!=='friend')return t0.apply(this,arguments);if(!P.cas.done)return t0.apply(this,arguments);
  if(!P.asked){P.asked=1;const over=P.A.currentTime-P.cas.t0>=P.cas.len*P.cas.spb-.7;if(!over){P.cs=-1;/* not the one he plays: begun anew */CO.send('us?',1);}}};}
