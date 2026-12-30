/* ---------- storages: where they stand in the build menus, and how they sound (13zx-store-1kit.js) ----------
   A room of their own, House → Storage: in the belt and the workbench from BROOMS (the workbench's Living room and its RAIL), in the house picture the attic (13zy-bmenu-1scenes). */
{const i=BROOMS.house.findIndex(r=>r[0]==='living');BROOMS.house.splice(i+1,0,['storage','Storage',['stchest','stdrawer','stcab','strack','stbarrel','stwall']]);}
cues({/*cues*/
stoLid:'lum-creak .30 r1.35 d.55 + foley-wood-touch .40',                                  /* a lid swings up */
stoLidX:'kn-impact-wood-heavy-001|kn-impact-wood-heavy-003 .42 r.9 @.16 + mechanical-latch-light .30 @.24',
stoDraw:'foley-wood-slide .46 r1.1 + foley-wood-slide .34 r1.25 @.16 + foley-wood-slide .26 r1.4 @.32',      /* one drawer after another */
stoDrawX:'foley-wood-slide .40 r1.35 + foley-wood-touch .46 r.9 @.22 + foley-wood-touch .34 r1.05 @.30',
stoDoor:'mechanical-latch-light .34 + kn-door-open-1 .42 r1.15 @.05',
stoDoorX:'kn-door-close-2 .44 r1.15 @.10',
stoTin:'mechanical-latch-heavy .32 r1.15 + sub-creak2 .16 r1.5 d.4 @.05',
stoTinX:'kn-impact-metal-light-001|kn-impact-metal-light-003 .34 r.9 @.14 + mechanical-latch-light .30 @.20',
stoSafe:'mechanical-ratchet-heavy .34 d.45 + mechanical-lock-heavy .40 @.34 + sub-creak1 .18 r1.2 d.5 @.42',
stoSafeX:'impact-heavy-soft .40 r1.1 @.26 + mechanical-lock-heavy .36 @.36',
stoShelf:'foley-wood-slide .36 r1.2',
stoShelfX:'foley-wood-touch .40 r.95 @.10',
stoPut:'foley-fabric-touch .34 + foley-wood-touch .26 @.03',                               /* a thing goes in */
stoTake:'foley-fabric-slide .32 r1.15',                                                    /* … and out */
/*cues*/});
{const D={stchest:'stoLid',stdrawer:'stoDraw',stcab:'stoDoor',stbarrel:'stoLid',strack:'stoShelf',stwall:'stoDoor'},M={'stchest|army':'stoTin','stchest|rocket':'stoTin','stdrawer|tool':'stoTin','stcab|locker':'stoTin','stcab|work':'stoTin','stcab|safe':'stoSafe','stcab|ship':'stoSafe','stbarrel|drum':'stoTin','stbarrel|churn':'stoTin','stbarrel|pop':'stoTin','stbarrel|wine':'stoDoor','strack|ware':'stoTin','strack|deposit':'stoSafe','stwall|tin':'stoTin','stwall|fuse':'stoTin','stwall|port':'stoSafe'};
STO.sound=(t,open,s,st)=>cue((M[t+'|'+st]||D[t]||'stoLid')+(open?'':'X'));}
