/* ---------- the sounds of hands, body and talk (06 to 14), lines of the table of 10c ----------
   ali-*, em-*, bd-*, wa-* and tr-* are made by tools/hands/sounds.py out of real recordings (cats, a trombone, a siren whistle, an ocarina, water, wood); the rest is finished as it is.
   The alien helper has one voice in several moods: aliSay('Glad' | 'Sad' | 'Ask' | 'Warn' | 'Hurt' | 'Busy'), on the bus of the characters. His tune (12r) is ali-note at other speeds.
   A speaker's lines are typed on a typewriter (dlgKey), each speaker's keys a little higher or lower (14) */
cues({/*cues*/
/* ---- tools ---- */
swing:'swish-medium|swish-soft .6 ~.08 + whoosh-fast-soft .3 r1.1',             /* axe, pickaxe, hammer, hoe, spear, fish through the air */
windUp:'foley-fabric-slide .3 r1.5 d.3',                                        /* the arm goes back */
thwack:'kn-impact-punch-heavy-000|kn-impact-punch-heavy-001 .45 ~.06 + impact-deep-hard .25 r1.6',   /* a tool on an enemy */
thump:'kn-impact-soft-heavy-000 .4 ~.08 + kn-footstep-snow-002 .2 r.8',         /* the hammer comes down on the ground */
dig:'kn-footstep-snow-000|kn-footstep-snow-001 .32 r.75 ~.08 + kn-footstep-grass-002 .22 r.8 @.05',  /* the hoe in the soil */
treeFall:'tr-fall .22',                                                          /* it gives way and goes over: 1.25 s, then */
treeThud:'impact-heavy-soft .65 r.75 + kn-impact-plank-medium-000 .3 r.7 @.03 + kn-footstep-grass-001 .45 r.6 @.05 + kn-footstep-grass-003 .3 r.75 @.22',
rockSplit:'kn-impact-mining-001 .36 r.7 + appear-burst .42 r.75 + car-stone .3 r.85 @.08 d.2 + car-stone .15 r.95 o.7 @.27 d.45',                /* a boulder falls to pieces */
/* making an axe or a pickaxe */
stoneSeat:'impact-light-hard .6 r1.1 + kn-impact-plank-medium-000 .25 r1.6',    /* the stone sits on the handle */
ropeWrap:'foley-fabric-touch .3 r1.35 ~.2',                                     /* the rope goes round, again and again */
ropeCinch:'transform-stretch .55 r.75 o.15 d.3 + kn-cloth-1 .3 @.16',           /* and is pulled tight */
toolDone:'impact-medium-firm .6 r.9',                                           /* it lies in the hand (the tune is craft) */
/* ---- the body ---- */
swimKick:'props-splash .5 r1.15 d.35 ~.08',
wallGrab:'kn-impact-soft-medium-000 .32 r1.3 + foley-fabric-touch .4',           /* hand and shoes on the wall */
bite:'kn-footstep-snow-000|kn-footstep-snow-001|kn-footstep-snow-002 .4 r1.7 ~.12',                /* something crisp */
chew:'pop-small-in .45 r.6 ~.15 + foley-fabric-touch .35 r.8',                    /* something soft */
wash:'bol-water .35 r1.1 d1',                                                   /* hands under the tap */
trip:'em-down .14',
fallDown:'impact-heavy-soft .65 + foley-fabric-touch .5 r.8 @.03',
hurt:'kn-impact-punch-medium-000|kn-impact-punch-medium-001|kn-impact-punch-medium-002 .48 ~.08 + impact-medium-soft .3 r1.1',
knockedOut:'em-wah .21 @.35',
drink:'pop-medium-in .6 r.75 @.05 + bd-gulps .18 @.37',                          /* the cork, three gulps */
bandage:'foley-fabric-slide .45 r1.15 ~.12',                                     /* once round */
cured:'notification-success-warm .7',
heart:'kn-impact-soft-medium-000 .38 r1.2 + impact-light-soft .4 r.62 + kn-impact-soft-heavy-000 .22 r1.2 @.15 + impact-light-soft .3 r.54 @.15',
loot:'props-box-open .4 r1.2 d.25 + sting-playful-short .7 @.05',               /* what a chest or a beaten boss gives */
/* ---- the alien helper ---- */
aliGlad:'ali-glad1|ali-glad2|ali-glad3 .15 ~.05',
aliSad:'ali-sad .12 ~.03',
aliAsk:'ali-ask .14 ~.04',
aliWarn:'ali-warn .23',
aliHurt:'ali-hurt .19 ~.04',
aliBusy:'ali-busy .19 ~.05',
petStay:'click-snap-medium .7',                                                 /* a snap of the fingers: stay */
petGo:'click-clap-medium .65 + click-clap-medium .7 r1.05 @.15',                /* two claps: off you go */
runnerChirp:'an-peep .19 r1.5 + an-peep .19 r1.6 @.085',                           /* the roadrunner in the engine */
runnerSquawk:'bol-squawk .17 r1.15 d.4',
wheelCreak:'car-hinge .1 r1.4 ~.2',
/* ---- talk ---- */
dlgOpen:'foley-card-slide .65 r1.2',
dlgKey:'keyboard-letter-soft .3 ~.05',                                          /* a letter: the rate says who speaks */
dlgNext:'foley-card-touch .3 r1.1',
npcSay:'lum-voice .12 r1.25 o.35|.75|1.15 d.17 + lum-voice .12 r1.3 o.55|.95|1.35 d.17 @.15 + lum-voice .10 r1.2 o1.55|1.75|1.95 d.17 @.31',   /* a few words, from somebody small */
slimTurn:'foley-paper-slide .6 r1.6 d.3 + appear-flip-quick .5 @.02',           /* flat as paper, he turns sideways */
/* ---- on the way ---- */
squirt:'spr-psst .25 r1.2 d.14 ~.06 + pop-medium-bubble .35 r1.2 ~.1',          /* water out of a fingertip */
splat:'wa-splat1|wa-splat2|wa-splat3 .3 r1.25 ~.08 d.2 + props-splash .35 r1.7 d.18',                        /* and what it hits */
boardOn:'transform-grow .6 r1.4',
boardOff:'transform-shrink .6 r1.4',
boardJump:'whoosh-fast-soft .6 r.8',
boardLand:'foley-fabric-touch .4 r.7',
scope:'mechanical-slider-light .4 r1.3',                                        /* the telescope pulled out */
airSafe:'spr-hiss .10 r.9 d.4 + mechanical-latch-heavy .6 @.3',                     /* the air is let in, the door is free */
worldOpen:'mechanical-lock-heavy .7 + sting-warm-short .55 @.28',               /* another planet to fly to */
flyOn:'whoosh-medium-hard .4 r.5 + bass-rumble-short .45 r.7',
armUp:'mechanical-latch-heavy .5 r1.25 + kn-knife-slice .3 @.04 + sting-bold-short .5 @.1',        /* a weapon has got better */
shing:'kn-knife-slice .4 r1.15',                                                /* a gleam along steel */
steelOut:'kn-draw-knife-2 .5 r1.1',
raceGate:'whoosh-fast-soft .4 r1.3 + kn-impact-plank-medium-000 .3 r1.5 @.06',
raceLap:'mechanical-latch-light .8 r1.3',                                       /* the stopwatch: no best time */
carClean:'foley-glass-slide .8 r1.5 d.22 + foley-glass-slide .95 r1.75 d.2 @.2',                   /* a cloth squeaks on clean paint */
/* ---- the emote ---- */
emoUp:'em-up .19 + whoosh-fast-soft .5 r1.5',
emoHorn:'em-ahooga .23',
emoBack:'reverse-whoosh-short-soft .4 r1.8 + pop-large-out .6 r1.3 @.26',           /* it all goes back in */
emoFlap:'foley-fabric-touch .5 r1.4 ~.15',
/*end*/});
function aliSay(m='Glad'){try{busIn('npc',()=>cue(`ali${m}`));}catch(e){}}
