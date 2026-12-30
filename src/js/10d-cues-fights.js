/* ---------- the sounds of the market city and the iceberg, Sparta, the Maze, weapons, Mecharis, Inkwell and Pip's farm (cue, 10c) ----------
   1  the table. Dark and brassy in the Maze (mz-*), brass and drums in Sparta (war-*), both arranged from recorded notes by tools/sfx/stings.py; wood and plucked strings for Pip; switches, gears and data for Mecharis; muted trumpet for Inkwell
   2  cuesIn(where, {usual:own}): in that place a usual cue sounds in the place's own way (a rank, a find), whoever plays it. CUE_TUNE: one tune at a time. A new cue that is a tune: add its name there */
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
warGood:'foley-card-slide .4 + war-good .42 @.05',                                           /* well done, soldier */
warBig:'war-best .48',                                                                        /* a prize, a new best */
warChampion:'war-champion .58',
warPeace:'war-peace .55 + celebration-fireworks .28 @2.1',
warLoot:'money-coins-pour .5 + impact-light-soft .5',
warArm:'mechanical-ratchet-heavy .5 + kn-impact-metal-heavy-001 .28 @.42',                   /* a weapon of his own */
warCrate:'kn-impact-plank-medium-000 .4 + props-box-open .55 @.05 + money-coin-stack .4 @.42 d.3',
warRange:'mechanical-ratchet-heavy .6 + kn-impact-metal-heavy-001 .28 r.8 @.45',             /* the shooting range winds up */
warGold:'kn-impact-metal-medium-003 .4 r1.3 + money-coins-pour .4 @.05 d.5',                 /* the golden duck */
warBell:'kn-impact-bell-heavy-001 .28 r.75 d.28 + foley-fabric-touch .7 @.1',                /* the alarm bell, held still with a hand */
/* ---- the Maze: dark and brassy, stone, iron and gold ---- */
mazeHeart:'mechanical-lock-heavy .6 r.8 + mz-heart .5 @.28',                                 /* the Heart of the Maze: the chest in its middle */
mazeRelic:'mz-relic .45',
mazeFloor:'mz-floor .48',                                                                    /* a floor of the Depths is done */
mazeHall:'mz-hall .5',                                                                       /* a hall is empty, its gates open */
mazeGood:'mz-good .5',                                                                       /* the monolith: a good omen … */
mazeBad:'mz-bad .45',                                                                        /* … and a bad one */
mazeLife:'mz-life .48',                                                                       /* the spare life is used up, he stands again */
mazeBeat:'mz-beat .42',                                                                      /* a heart picked up */
mazeRank:'mz-rank .48',
mazeBig:'foley-card-slide .4 + mz-big .48 @.04',
mazeCard:'foley-card-slide .45 + sting-bold-short .35 r.9 @.04',
mazeLoot:'impact-light-soft .5 + money-coins-pour .45 r.9 @.05',  /* what was in the chest */
mazeGive:'money-coins-pour .4 ~.08 d.8 + foley-fabric-touch .4',                             /* into the bag */
mazeKey:'kn-impact-metal-light-000 .22 r1.1 + kn-impact-metal-light-001 .22 r1.25 @.08 + kn-impact-metal-light-003 .14 @.17',   /* keys on their ring */
mazeCoin:'money-coin-drop .5 d.45 + mechanical-switch-heavy .5 @.42',                        /* the door that is fed a coin */
mazeAlien:'transform-morph .6 r.8 + foley-plastic-slide .4 @.22 + mechanical-latch-heavy .4 @.5',   /* the alien chest opens */
mazeRiddle:'kn-jingles-pizzi-15 .4 r.75',                                                    /* a riddle solved: strings plucked low */
mazeShrine:'war-gong .3 r.8 + lum-ignite .1 @.05',                                           /* a gift laid down at a shrine */
mazeMural:'impact-heavy-soft .35 r.85 + kn-jingles-pizzi-12 .4 r.75 @.12',                    /* a piece of the mural */
mazeHome:'foley-card-slide .4 + impact-medium-soft .6 r.8 @.08 + money-coins-pour .5 @.14',  /* home, the bag on the table */
mazeFaint:'foley-card-slide .4 + notification-failure-low .6 r.8 @.1',
mazeEncore:'celebration-applause-small .5',                                                  /* the piano floor played to the end */
mazeBat:'kn-impact-plank-medium-000 .35 + foley-wood-touch .5 @.12',                         /* the cartoon bat taken off its box */
mazeDrop:'whoosh-medium-soft .4 r.9',                                                        /* a monster lets go of the wall */
/* ---- Mecharis: switches, tins and flaps, a little data; what is won sounds on the organ of the merry-go-round ---- */
mecTill:'mechanical-slider-light .6 + digital-blip-subtle .35 @.34',                         /* the shop's hatch slides open */
mecServe:'foley-glass-slide .4 + impact-light-firm .5 @.42',                                 /* a plate comes across the counter */
mecChest:'mechanical-latch-heavy .5 + kn-impact-tin-medium-000 .16 @.16 + money-coins-pour .3 r.75 @.26 d.6',   /* a tin box full of nuts and bolts */
mecNext:'appear-flip-quick .8 r.85 + mechanical-switch-heavy .4 @.15',                       /* the order's next good: the flap turns */
mecGolden:'pop-large-in .5 + money-coin-spin .5 r1.2 @.05 d.9',                              /* a golden one wobbles out on the belt … */
mecCaught:'mechanical-latch-light .6 + mec-gold .48 @.05',                                   /* … and is caught */
mecGood:'foley-card-slide .4 + mec-good .4 @.05',
mecBig:'foley-card-slide .4 + mec-big .46 @.05',
mecRank:'mec-rank .46',
/* ---- Inkwell: a muted trumpet, a plucked bass, an old piano ---- */
inkTin:'kn-impact-tin-medium-000 .16 r1.1 + ink-find .48 @.14',                              /* a tin of film */
inkPay:'money-notes .35 d.4 + ink-pay .46 @.1',                                              /* paid */
inkTada:'ink-tada .48 + appear-poof .3',                                                     /* a trick on the stage came off */
inkCuffs:'mechanical-ratchet-light .6 r1.3 + mechanical-lock-heavy .6 @.22',                 /* the thief on the roofs is caught */
inkMeter:'mechanical-ratchet-heavy .35 r1.4 + mechanical-latch-light .5 @.36',               /* the taxi's meter starts */
inkCard:'foley-card-slide .4 + ink-pay .42 @.05',
inkBig:'ink-big .48',
inkRank:'ink-rank .48',
/* ---- Pip's farm: wood, plucked strings, paper ---- */
pipStart:'writing-eraser .2 r1.3 + notification-attention-soft .45 @.3',                     /* to work: hands rubbed, knock knock */
pipOne:'pip-one .46',                                                                        /* done: one star, two, three */
pipTwo:'pip-two .46',
pipBest:'pip-best .48',
pipGift:'foley-paper-touch .6 + foley-paper-touch .4 r1.2 @.22',                             /* he unwraps a present … */
pipGlad:'foley-paper-touch .6 + kn-jingles-pizzi-8 .3 @.25',                                 /* … he likes */
pipStars:'kn-jingles-pizzi-1 .3',                                                            /* shooting stars */
pipBirthday:'pip-birthday .48',
pipFair:'celebration-popper .35 + bol-cheer .13 @.1 d2.2',                                   /* the fair opens */
pipGood:'foley-card-slide .4 + pip-good .42 @.05',
pipBig:'foley-card-slide .4 + pip-big .46 @.05',
pipRank:'pip-rank .46',
/*end*/});
/* ================= 2: another sound in another place ================= */
const CUE_IN=[];function cuesIn(on,o){CUE_IN.push([on,o]);}
/* the tunes: of several in one moment (a job done and with it a new rank) only the longest is heard, and a new level (levelUp) comes when that one is over */
const CUE_TUNE=new Set(('mazeHeart mazeRelic mazeFloor mazeHall mazeGood mazeBad mazeLife mazeRank mazeBig mazeCard warPlace warRank warWave warChampion warPeace warBig warGood '+
 'mecCaught mecGood mecBig mecRank inkTin inkPay inkTada inkCard inkBig inkRank pipOne pipTwo pipBest pipGood pipBig pipRank pipBirthday rankUp cardBig setDone cardGood').split(' '));
{const c0=cue,len=k=>Math.max(...cueParse(CUE[k]).map(L=>{const b=SMP.buf[L.f[0]];return L.at+(b?.8*(L.d?Math.min(L.d,b.duration):b.duration)/L.r:0);}));let P=null,end=0;
 const go=()=>{const q=P,t=actx?actx.currentTime:0;P=null;if(q.k){c0(q.k,q.o);end=t+q.l;}if(q.up)c0('levelUp',{...q.up,at:Math.max(0,Math.min(3.2,end-t))});};
 cue=function(k,o){for(const[on,m]of CUE_IN)if(m[k]&&on()){k=m[k];break;}if(o&&o.at||k!=='levelUp'&&!CUE_TUNE.has(k))return c0(k,o);
  if(!P){P={k:'',o:null,l:-1,up:null};setTimeout(go,0);audio();if(actx)CUET._=actx.currentTime;/* counts as heard at once: a button needs no tap, a panel no sound of its own (10d-cues-menus) */}
  if(k==='levelUp')P.up=o||{};else{const l=len(k);if(l>P.l){P.k=k;P.o=o;P.l=l;}}};}
cuesIn(()=>state&&state.sparta,{rankUp:'warRank',cardBig:'warBig',setDone:'warBig',cardGood:'warGood',loot:'warLoot'});
cuesIn(()=>state&&state.maze||typeof MZRD==='object'&&MZRD.on,{rankUp:'mazeRank',cardBig:'mazeBig',setDone:'mazeBig',cardGood:'mazeCard',loot:'mazeLoot'});
cuesIn(()=>MEC.on,{rankUp:'mecRank',cardBig:'mecBig',setDone:'mecBig',cardGood:'mecGood'});
cuesIn(()=>here()==='noir',{rankUp:'inkRank',cardBig:'inkBig',setDone:'inkBig',cardGood:'inkCard'});
cuesIn(()=>PIP.on,{rankUp:'pipRank',cardBig:'pipBig',setDone:'pipBig',cardGood:'pipGood'});
