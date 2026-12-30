/* ---------- the small sounds of the planets with work: Mining facilities, Atlantis, Bolon (his own businesses too) ----------
   Lines like those of 10c (its header says how they're written), played with cue(name). Before, one and the same shop bell, chime or ta-da stood for some 150 different things here; now a bell rings only where a bell hangs: shop door, hotel desk, kitchen hatch, lift, arena, ship, tram, ride.
   What a thing sounds like: money = coin, coins, buy (10c); a thing = itself; a step done right in a shift = ONE sound (BRC.good, 13n5g): the tip's coin, or where no tip comes a short knock, snap, clap or pop, by place, one tone higher with every one in a row; what sounds itself (plate, bell, key, till) is enough: `own` there; won = a tune of its own: plucked strings in the mine, a saxophone in Bolon, big ones only for a rank or a whole shift. Where a card comes (PW.card, RSL.say) the card has its tune already: no second one.
   MNQ.cue(name,o) = in the mine: in the tunnels everything comes back once more, softer (dry:1 = without). EAR.cue(name,p,far,o) = at a place in the world, fainter with the way to it, nothing past `far` metres; o.bus 'npc' = what others do. */
var EAR={cue(n,p,far=26,{g=1,bus,...o}={}){if(typeof BOL!=='undefined'&&BOL.warm)return;const k=g*hearK(p,far);if(k<.02)return;const f=()=>cue(n,{...o,g:k});if(bus)busIn(bus,f);else f();}};
var MNQ={cue(n,{dry,...o}={}){cue(n,o);if(dry||!MW.inT)return;const T=CUET[n],e={...o,at:(o.at||0)+.17+.05*Math.random(),g:(o.g??1)*.22,rate:(o.rate||1)*.97};cue(n,e);if(MN.lv>1)cue(n,{...e,at:e.at+.24,g:e.g*.45});CUET[n]=T;/* the echo doesn't count as the last time it was played */}};
cues({/*cues*/
/* ---- Mining facilities: stone, iron, crystal ---- */
mnClang:'kn-impact-metal-heavy-001 .5 + kn-impact-metal-light-003 .25 r.8',                         /* the pickaxe on what is too hard for it */
mnOre:'kn-impact-metal-medium-003 .34 r.8 ~.01 + kn-impact-metal-light-000 .22 r.8 ~.01',           /* the pick meets ore: higher with every clean strike in a row */
mnGem:'kn-impact-glass-light-000 .4 r.8 ~.01 + kn-impact-glass-medium-000 .19 r.8 ~.01',          /* and crystal; a clean cut on the grinding wheel */
mnGemOut:'kn-impact-glass-medium-003 .35 + kn-impact-glass-light-001 .28 r1.2 @.09 + kn-impact-glass-light-003 .28 r1.5 @.17', /* crystal breaks loose */
mnBit:'impact-light-hard .5 r1.2 ~.2',                                                             /* a piece falls and bounces */
mnBitGem:'kn-impact-glass-light-001|kn-impact-glass-light-003 .3 r1.3 ~.15',
mnDrill:'kn-impact-metal-light-001|kn-impact-metal-light-003 .3 ~.08',                             /* the drill eats its way */
mnGrab:'swish-soft .5 + impact-light-hard .5 @.05',                                                /* a lump snatched beside the rails */
mnDug:'kn-impact-mining-001 .33 r.9 + foley-fabric-slide .35 r1.2 @.1',                              /* an old thing dug out and wiped clean */
mnGeode:'impact-light-firm .6 r.9 + kn-impact-glass-light-001 .4 r1.2 @.1 + kn-impact-glass-light-003 .35 r1.6 @.17',
mnSack:'impact-light-soft .6 r.75 + foley-fabric-slide .5 @.05',
mnKey:'kn-impact-metal-light-000 .4 r1.4 + kn-impact-metal-light-003 .35 r1.7 @.16 + kn-impact-metal-light-001 .3 r1.9 @.27', /* a key falls out of the rock */
mnLid:'mechanical-latch-heavy .5 + impact-heavy-firm .5 r.9 @.09',                                 /* the lid of a strongbox */
mnLift:'kn-impact-bell-heavy-000 .45 r1.7 ~0',                                                     /* the signal bell of the shaft: one stroke, it's called */
mnLiftHere:'kn-impact-bell-heavy-000 .38 r1.7 ~0 @.15 + kn-impact-bell-heavy-000 .38 r1.7 ~0 @.42', /* two: it's here */
mnTram:'kn-impact-bell-heavy-000 .3 r2.3 ~0 + kn-impact-bell-heavy-000 .3 r2.3 ~0 @.15',           /* the tram: out of the way */
mnPour:'kn-impact-metal-medium-000 .34 ~.01 + kn-impact-metal-light-000 .25 ~.01',                   /* a bar poured full to the edge */
mnCrack:'kn-impact-glass-heavy-001 .5 r1.3 + ck-crack .26',                                         /* the stone breaks on the wheel */
mnAnvil:'kn-impact-metal-medium-003 .3 ~.04 + kn-impact-metal-heavy-001 .16 r1.4',                 /* the smith's hammer */
mnScrub:'foley-fabric-slide .7 r1.8 ~.1 o.05 d.3',                                                /* the brush in the bath */
mnClaim:'mechanical-ratchet-heavy .5 r.85 + impact-heavy-firm .4 @.42',                            /* the rig goes up on his claim */
mnVein:'foley-glass-slide .8 r.6 + foley-glass-touch .5 r.7 @.35',                                 /* somewhere the rock begins to glow */
mnVeinCall:'foley-glass-slide .7 r.8 ~0 + foley-glass-touch .3 r1.1 ~0 @.3',                       /* and sings, louder the nearer he comes */
mnVeinHit:'kn-impact-glass-medium-003|kn-impact-glass-medium-004|kn-impact-glass-medium-000 .43 ~.12',
mnVeinDone:'notification-success-sparkle .8',
mnSmall:'kn-jingles-pizzi-0 .42',                                                                   /* a small find */
mnWay:'kn-jingles-pizzi-16 .42',                                                                    /* the way is open */
mnFreed:'kn-jingles-pizzi-4 .43',                                                                   /* a miner dug free */
mnOut:'kn-jingles-pizzi-13 .46',                                                                    /* out of the cave-in */
mnRush:'kn-jingles-pizzi-2 .45',                                                                    /* ore rush */
mnBells:'kn-jingles-pizzi-10 .44',                                                                 /* every cowbell of the ride */
mnFixed:'sting-bold-short .6',                                                                     /* the big drill, one repair further */
mnBoris:'impact-deep-firm .45 + kn-jingles-steel-15 .48 @.25',                                       /* the big mole has had enough */
/* ---- Atlantis ---- */
atSting:'swish-hard .5 r1.6 + wp-zap .32 r1.7 d.2',                                                /* a jellyfish */
atChest:'mechanical-latch-heavy .7 r.8 + foley-wood-slide .8 r.7 @.12 + money-coins-pour .5 r.9 @.4', /* a chest full of money, in the mine too */
atHeart:'boom-hit-soft .9 r1.1 ~0 + boom-hit-soft .7 ~0 @.3 + boom-hit-soft .9 r1.1 ~0 @1.05 + boom-hit-soft .7 ~0 @1.35', /* two beats of the Heart */
atPhoto:'mechanical-shutter-heavy .72 + mechanical-ratchet-light .34 r1.2 @.22',                     /* the camera, and the film wound on */
atCall:'atl-whale-click .43 r1.25 ~.02 d.75',                                                      /* the big remote calls down into the sea */
atStep:'mechanical-latch-light .6 r.8 + kn-impact-metal-light-000 .2 r.7',                         /* a stone of a riddle in its place */
atBell:'kn-impact-bell-heavy-001 .5 ~0',                                                           /* the arena's bell */
atShipBell:'kn-impact-bell-heavy-000 .5 r1.2 ~0 + kn-impact-bell-heavy-000 .4 r1.2 ~0 @.4',
/* ---- Bolon ---- */
boTalk:'lum-voice .07 ~.03 o.25|.45|.65|.85|1.05|1.25|1.45|1.65|1.85|2.05 d.16',                    /* one syllable of a real voice: bolBabble (13n9) */
boPsst:'spr-psst .35 ~.02 + spr-psst .35 r1.06 ~.02 @.4',
boKnock:'notification-attention-soft .65 r.85 ~0 + notification-attention-soft .6 r.85 ~0 @.42',    /* the inspector knocks */
boPlate:'kn-impact-plate-light-000|kn-impact-plate-light-002|kn-impact-plate-light-003 .3 ~.05',   /* a plate set down */
boPlates:'kn-impact-plate-light-000 .25 r.95 + kn-impact-plate-light-002 .25 r1.1 @.09 + kn-impact-plate-medium-003 .16 @.19', /* the dirty ones cleared away */
boSink:'props-splash .6 r1.1 + kn-impact-plate-medium-003 .2 @.12',
boWipe:'foley-fabric-slide .55 r1.7 + props-drip .5 d.3 @.24',                                     /* wiped till it shines */
boBag:'impact-light-soft .7 r.7 + foley-fabric-slide .4 @.05',                                     /* a suitcase put down */
boBagged:'foley-paper-touch .9 + foley-paper-slide .5 @.07',                                       /* the shopping in its paper bag */
boKey:'kn-impact-metal-light-001 .3 r1.2 + kn-impact-metal-light-003 .25 r1.45 @.08',               /* a room key over the desk, a ring in the sink */
boDoor:'kn-door-open-1 .4',                                                                        /* somebody comes in */
boOpen:'mechanical-lock-light .65 + kn-door-open-1 .4 @.22',                                        /* the shop opens */
boClose:'kn-door-close-2 .5 + mechanical-lock-light .68 @.4',                                       /* and shuts */
boBus:'bol-horn .15 d.84 + kn-door-open-1 .3 @.9',                                                 /* the chiva has landed */
boPhone:'phone-ring-classic .6 ~0 d1.35',                                                          /* one ring of a telephone */
boShift:'mechanical-ratchet-light .6 + mechanical-switch-heavy .6 r.9 @.34',                       /* the time card stamped: a shift begins */
boFood:'kn-impact-wood-light-000|kn-impact-wood-light-002 .32 ~.02',                                /* done right, by place */
boHotel:'click-snap-medium .75 ~.02',
boStore:'click-latch-medium .9 ~.02 + impact-light-hard .3 r1.3',
boZoo:'click-clap-medium .85 ~.02',
boPark:'pop-medium-in .54 ~.02',
boStar:'tone-step-1 .9 ~0',                                                                        /* the stars at the end, one by one */
boFive:'kn-jingles-sax-2 .5 + celebration-applause-small .4 @.15',                                 /* five of them */
boWell:'kn-jingles-sax-15 .45',
boMeh:'kn-jingles-sax-9 .4',
boNone:'kn-jingles-sax-7 .4',                                                                     /* not a single one */
boPart:'kn-jingles-sax-8 .38',                                                                      /* a room ready, a pen clean */
boRecipe:'kn-jingles-sax-4 .43',                                                                    /* a recipe learned by heart */
boTrain:'kn-jingles-sax-6 .42',                                                                     /* a worker trained */
boHire:'money-register .45 + kn-jingles-sax-16 .42 @.5',                                             /* somebody hired */
boRide:'kn-impact-bell-heavy-000 .33 r1.45 ~0 + kn-impact-bell-heavy-000 .33 r1.45 ~0 @.24',         /* the bell of a fairground ride: it's over */
/*end*/});
