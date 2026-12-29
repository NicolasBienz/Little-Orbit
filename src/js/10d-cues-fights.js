/* ---------- the sounds of the market city and the iceberg, Sparta, the Maze, weapons, Mecharis, Inkwell and Pip's farm (cue, 10c) ----------
   1  the table. Dark and brassy in the Maze (mz-*), brass and drums in Sparta (war-*), both arranged from recorded notes by tools/sfx/stings.py; wood and plucked strings for Pip; switches, gears and data for Mecharis; muted trumpet for Inkwell
   2  cuesIn(where, {usual:own}): in that place a usual cue sounds in the place's own way (a rank, a find), whoever plays it */
cues({/*cues*/
/* ---- the market city: paper, doors, money, people ---- */
cityLot:'writing-pen-tick 1 r.85 + foley-paper-touch .4 @.26 + impact-medium-firm .7 r.9 @.44 + foley-wood-touch .4 r.7 @.45 + money-register .5 @.66',   /* a plot is yours: signed, stamped, paid */
cityStamp:'foley-paper-touch .45 + impact-medium-firm .7 r.9 @.17 + foley-wood-touch .4 r.7 @.18',                                                        /* an order taken, an inspection closed */
cityWish:'pop-medium-in .6 + money-coin-stack .5 @.09 d.2',                                                                                              /* somebody gets what he wished for, and pays */
cityIn:'kn-door-open-1 .33 + impact-light-soft .7 r.8 @.34 + foley-fabric-touch .4 @.36',                                                                 /* somebody moves in: the door, the suitcase */
cityKnock:'notification-attention-soft .65',                                                                                                             /* somebody wants something of you */
cityWorks:'impact-medium-soft .5 + mechanical-ratchet-heavy .35',
cityFixed:'mechanical-ratchet-light .7 + mechanical-latch-heavy .6 @.36',
cityRibbon:'props-scissors 1',
cityClap:'celebration-applause-small .5',
cityFan:'celebration-popper .5 + bol-cheer .16 @.12 d2.6',                                                                                                 /* the street has something to cheer about */
cityFest:'celebration-fireworks .45',
/* ---- Sparta: real blows, brass and drums ---- */
hitBlock:'impact-light-firm .6 r.8',                                                         /* the mark at the crosshair: no use, a shield … */
hitCrit:'impact-light-hard .7 r.85 + kn-impact-plank-medium-000 .2 r1.5',                   /* … a spot that hurts … */
hitKo:'data-number-land .5 ~.01 + kn-impact-punch-medium-001 .2',                           /* … he's down (higher the more in a row) */
warFlood:'props-splash .7 + whoosh-medium-soft .35 r1.2',                                    /* many in a row: Shower, Flood, Tsunami */
warPlate:'kn-impact-plate-medium-003 .28 ~.08',                                              /* the champion's armour */
warFling:'whoosh-medium-hard .4 @.05',                                                       /* he sends you flying */
warGong:'war-gong .5',                                                                       /* the arena begins, a new campaign */
warWave:'war-wave .46',
warPlace:'war-place .5',                                                                    /* a place taken or held */
warRank:'war-rank .5',
warBig:'war-best .48',                                                                        /* a prize, a new best */
warChampion:'war-champion .58',
warPeace:'war-peace .55 + celebration-fireworks .28 @2.1',
warLoot:'money-coins-pour .5 + impact-light-soft .5',
warArm:'mechanical-ratchet-heavy .5 + kn-impact-metal-heavy-001 .28 @.42',                   /* a weapon of his own */
warCrate:'kn-impact-plank-medium-000 .4 + props-box-open .55 @.05 + money-coin-stack .4 @.42 d.3',
warRange:'mechanical-ratchet-heavy .6 + kn-impact-metal-heavy-001 .28 r.8 @.45',             /* the shooting range winds up */
warGold:'kn-impact-metal-medium-003 .4 r1.3 + money-coins-pour .4 @.05 d.5',                 /* the golden duck */
warBell:'kn-impact-bell-heavy-001 .28 r.75 d.28 + foley-fabric-touch .7 @.1',                /* the alarm bell, held still with a hand */
/*end*/});
/* ================= 2: another sound in another place ================= */
const CUE_IN=[];function cuesIn(on,o){CUE_IN.push([on,o]);}
{const c0=cue;cue=function(k,o){for(const[on,m]of CUE_IN)if(m[k]&&on()){k=m[k];break;}return c0(k,o);};}
cuesIn(()=>state&&state.sparta,{rankUp:'warRank',cardBig:'warBig',loot:'warLoot'});
