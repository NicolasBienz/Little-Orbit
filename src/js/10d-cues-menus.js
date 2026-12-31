/* ---------- the sounds of menus, panels, the building menu and of what you win (cue, 10c) ----------
   1  the table: what each plays
   2  panels: one list, id → the sound when it opens and when it closes. Its `hidden` is watched, so it doesn't matter who opens it, or how
   3  buttons: every button, tab, tick box, list and slider in the page makes the usual sound by itself (tap tab on off step), unless what it does was heard already. So a new menu needs nothing but its own special sounds
   4  building: going into building mode and out, a thing set down or taken away, undo; and "that can't be done" for every refusal that comes as a message (toast) */
cues({/*cues*/
/* ---- panels ---- */
invOpen:'kn-handle-small-leather .28 + foley-fabric-slide .49 @.05',            /* the inventory: a leather bag */
invClose:'kn-handle-small-leather-2 .24 r.9 + foley-fabric-touch .39 r.85 @.04',
invCraft:'props-box-open .59 r1.35',                                            /* crafting (E): the lid of the tool box */
invDrop:'foley-fabric-touch .35 + kn-drop-leather .24 @.36',                    /* first person: the hand lets go of the tool … */
invGrip:'kn-handle-small-leather .24',                                          /* … both take the bar … */
invPull:'foley-fabric-slide .56 r1.15 + kn-cloth-belt .24 r1.2',                /* … and pull the inventory up */
invTool:'foley-fabric-slide .5 r1.3 + foley-wood-touch .4 @.14',                /* the tool is back in the hand */
pnMap:'foley-paper-touch .55 r.9 + foley-paper-slide .55 @.08',                 /* the Tab menu, the big map: a map unfolded */
pnMapX:'foley-paper-slide .55 r1.25 + foley-paper-touch .4 r1.1 @.1',
pnBook:'kn-book-open .4 + props-page-turn .45 @.12',                            /* the diary; closed: book */
pnChest:'mechanical-latch-light .4 + foley-wood-slide .6 @.04',                 /* the rocket's storage */
pnChestX:'foley-wood-slide .5 r1.3 + impact-light-firm .5 @.2',
pnScreen:'click-rocker-medium .7 + digital-static .22 @.05 d.4',                /* an old picture tube comes on */
pnScreenX:'click-rocker-medium .7 r.85 + digital-static .18 @.03 d.14',
pnTree:'transform-grow .36 r1.35 + kn-footstep-grass-004 .32 r1.2',             /* the skill tree: it grows, its leaves rustle */
pnTreeX:'kn-footstep-grass-004 .3 + swipe-fast-firm .3 r.9 @.03',
pnGear:'mechanical-latch-heavy .55',                                            /* the hatch of a machine */
pnGearX:'mechanical-latch-light .7 r.9',
pnComp:'mechanical-switch-heavy .45 + digital-power-up .28 @.04 d.6',           /* a computer */
pnCompX:'mechanical-switch-heavy .45 r.85 + digital-power-down .22 @.03 d.35',
pnLab:'foley-glass-touch .7 + foley-glass-slide .5 @.07',                       /* the lab */
pnLabX:'foley-glass-touch .7 r.88',
hotPick:'foley-fabric-touch .5 r1.25 ~.06',                                     /* another tool in the hand (1 to 6, the wheel) */
/* ---- building ---- */
bmOn:'whoosh-medium-soft .56 + foley-wood-touch .4 @.3',                        /* up into building mode … */
bmOff:'whoosh-medium-soft .51 r1.2 + impact-light-soft .42 @.24',               /* … and back down on your feet */
bmRoll:'mechanical-slider-heavy .3 r1.05 + belt-run .05 d.5',                   /* new things roll in on the belt */
bmTurn:'foley-wood-slide .45 r1.6 d.3 + impact-light-soft .4 @.16',             /* a thing turned round */
bmGone:'pop-medium-out .5 + swipe-fast-firm .35 @.02',                          /* deleted, sold, put away */
/* ---- money that comes by itself, all the time: hardly there ---- */
beltCoin:'money-coin-stack .24 o0|.26|.52|.78 d.12 ~.08',                       /* the belts sell (every 2 s) */
farmCoin:'kn-footstep-grass-000|kn-footstep-grass-001|kn-footstep-grass-002 .16 r1.2 + money-coin-stack .22 o0|.26|.52|.78 d.12 @.07',
/* ---- won, the rarer the bigger (a step of a quest: goal, 10c: two plucked strings) ---- */
skillUp:'kn-footstep-grass-003 .27 r1.2 + notification-success-flourish .62 @.05',  /* a skill learnt: leaves, a run up the marimba */
levelUp:'kn-jingles-sax-10 .34 r1.335 + sting-warm-short .7 @.34',              /* a level: four notes on the saxophone into a chord */
achUp:'sting-playful-long .77 + celebration-applause-small .41 @.95',           /* an achievement: plucked strings bounce onto a chord, a few people clap */
diaryUp:'props-page-turn .42 + sting-bold-long .56 @.1 + celebration-applause-big .3 @.85',   /* a goal of the diary (so many things found; six in all): a page, a drum, a chord, the whole hall claps */
/* ---- the planets' cards (PW.card, 12zw) ---- */
cardIn:'foley-card-slide .6 + foley-card-touch .45 @.12',                       /* it only tells something */
cardGood:'foley-card-slide .5 + notification-success-warm .5 @.08',             /* there's something to get */
cardBig:'foley-card-slide .46 + sting-warm-long .64 @.05 + celebration-popper .46 @.88',
rankUp:'kn-jingles-steel-10 .46 r1.335 + celebration-popper .52 @.5 + bol-cheer .15 @.5 d2.2',  /* a rank, a star: a steel band, cheering */
setDone:'foley-card-slide .4 + sting-playful-short .64 @.05 + celebration-popper .32 @.25',     /* a collection is complete */
cardDeal:'foley-card-slide .6 + foley-card-slide .6 r1.1 @.09 + foley-card-slide .6 r1.2 @.18', /* cards to choose from */
/* ---- the rocket ---- */
rkRocker:'click-rocker-medium .7',                                              /* the buttons in the cockpit */
rkLever:'mechanical-switch-heavy .55 + mechanical-ratchet-light .5 @.08',       /* a destination is set */
rkSpark:'wp-zap .07 r1.5 ~.2 d.2',                                              /* the torn cable */
rkHorn:'car-horn .21 r.85 d.2 + car-horn .21 r.85 @.32 d.34',
rkDown:'impact-deep-firm .55 + car-slam .11 r.6 + impact-heavy-firm .27 r.8 @.05',  /* it lands */
rkHatch:'lum-creak .13 r.9 ~.06',                                               /* the round window swings open … */
rkShut:'car-slam .18 r1.1 + mechanical-latch-heavy .36 @.04',                   /* … and shut */
rkStick:'props-tape .5 r1.4 d.35 + impact-light-soft .4 @.26',                  /* a sticker on the hull, and off again */
rkPeel:'props-tape .5 r1.8 o.25 d.3',
rkTest:'bol-engine .25 r.9 d.3',                                                /* the slider for the rocket's loudness: a bit of an engine */
rkScanOn:'mechanical-switch-heavy .4 + digital-power-up .25 @.04',              /* the scanner … */
rkScan:'transform-grow .45 r.6 + mechanical-latch-light .4 r1.3 @1.15',         /* … draws a planet, from the bottom up */
/* ---- things with a switch, small machines ---- */
ftnValve:'mechanical-ratchet-light .5',                                         /* the wheel of a fountain */
partOn:'mechanical-latch-light .5 + mechanical-ratchet-light .4 @.06 d.2',      /* a part screwed onto a board, a drill */
partOff:'mechanical-latch-light .5 r.85 + pop-small-out .4 @.05',
arcGo:'kn-jingles-nes-10 .3',                                                   /* arcade machines */
arcBonus:'kn-jingles-nes-16 .25 r1.4',
scanPing:'mechanical-switch-heavy .42 r.9 + impact-deep-firm .21 + digital-scan-clear .35 @.04', /* the hand scanner */
labDone:'notification-success-bubble .7',                                       /* a new seed out of the bubbles */
paKnock:'notification-attention-soft .7',                                       /* somebody has come to your party */
/*end*/});

/* ================= what was heard just now ================= */
/* n counts every sound anybody starts (they all ask audio() for the sound card), now = a recording has started in this very moment, at = when the player pressed something last, ev = what comes of it is still being worked out (a big house takes a while), on = what the mouse went down on */
var UIS={n:0,now:0,at:-1e9,ev:0,on:null,step:0,said:{}};
{const a0=audio;audio=function(){UIS.n++;return a0();};
 const s0=sample;sample=function(f,o){if(!UIS.now&&!(o&&o.at>.15)){UIS.now=1;setTimeout(()=>{UIS.now=0;},0);}return s0(f,o);};}
/* nothing was heard in this moment, and there's something to hear it with (never the first to start the sound card) */
function cueStill(s=.05){if(UIS.now||!actx||actx.state!=='running')return false;const t=actx.currentTime;for(const k in CUET)if(Math.abs(CUET[k]-t)<s)return false;return true;}

/* ================= panels ================= */
/* id: [what is heard when it opens, when it closes] (a cue, or a function that says which one). A panel that is made later is found when it comes into the page. panCue(id,on,off): one more */
var PNL={},PNL_WAS=new Map();
{const A={attributes:true,attributeFilter:['hidden']},ob=new MutationObserver(L=>{const S=new Set();let on='',off='';
  for(const r of L)if(r.type==='childList'){for(const e of r.addedNodes)if(PNL[e.id]&&!PNL_WAS.has(e))own(e,true),S.add(e);}else S.add(r.target);
  for(const e of S){const h=e.hidden;if(PNL_WAS.get(e)===h)continue;PNL_WAS.set(e,h);const q=PNL[e.id][h?1:0],c=typeof q==='function'?q():q;if(h)off=off||c;else on=on||c;}
  /* one goes, another comes: only the one that comes. Something was done with it (bought, signed): that was heard already */if((on||off)&&cueStill())cue(on||off);}),
 own=(e,was)=>{PNL_WAS.set(e,was);ob.observe(e,A);};
var panCue=(id,on,off)=>{PNL[id]=[on,off];const e=$(id);if(e&&!PNL_WAS.has(e))own(e,e.hidden);};
ob.observe(document.body,{childList:true});
/* the inventory: in first person your hands pull it up and have their own sounds (12z4) */
panCue('inv',()=>document.body.classList.contains('craftonly')?'invCraft':invaFirst()?'':'invOpen','invClose');
for(const[ids,on,off]of[['menuWrap worlds friends custom buyLot tiCredits rocket pwPan paPan clsPan rkCust profView skyPan liftPan','open','close'],['pins bprints','pnMap','pnMapX'],['diary','pnBook','book'],['rinv','pnChest','pnChestX'],
 ['bigScr','pnScreen','pnScreenX'],['scanScr','rkScanOn','pnScreenX'],['skills','pnTree','pnTreeX'],['facPanel','pnGear','pnGearX'],['cmpPan','pnComp','pnCompX'],['labPan','pnLab','pnLabX'],
 /* of single places and things. Many have a sound of their own when they open (a latch, a page): that goes first */
 ['mshop bizPan rstPan sleepBox carUp jbTapes brcPan mzrPan inrBoard inrLens inrSet luxCl luxSt','open','close'],['inrPaper inrMail','page','close'],['brew luxBk','page','book'],['swissKit wrPan armV','pnGear','pnGearX'],['inrWard','pnChest','pnChestX'],['psPick','cardDeal','']])for(const id of ids.split(' '))panCue(id,on,off);
/* the big map (M) */
const m=$('minimap');let big=false;new MutationObserver(()=>{const b=m.classList.contains('big');if(b===big)return;big=b;if(cueStill())cue(b?'pnMap':'pnMapX');}).observe(m,{attributes:true,attributeFilter:['class']});}

/* ================= buttons ================= */
/* pick(e) → the usual sound of what was used, '' for none. It's played after everybody who listens has had his turn, if none of them made a sound */
{const hit=()=>{UIS.at=performance.now();if(!UIS.ev){UIS.ev=1;setTimeout(()=>{UIS.ev=0;},0);}},
 own=(type,pick)=>{let p=null;const end=e=>{if(e&&!e.isTrusted)return;/* a click that was passed on to another button */const q=p;p=null;if(q&&UIS.n===q.n)cue(q.c);};
  addEventListener(type,e=>{if(!e.isTrusted||!e.target||!e.target.closest)return;hit();const c=pick(e.target);if(!c)return;const q=p={n:UIS.n,c};removeEventListener(type,end);addEventListener(type,end);/* the last in the row */setTimeout(()=>{if(p===q)end();},0);/* somebody kept it to himself */},true);};
own('click',t=>{const b=t.closest('button,[role="tab"],[role="button"],summary');if(!b||b.disabled)return'';/* the title: at once, what comes then (a planet is loaded) takes a while */if(b.closest('#title')){cue('tap');return'';}const r=b.getAttribute('role');return r==='tab'?'tab':r==='switch'?b.getAttribute('aria-checked')==='true'?'off':'on':'tap';});
own('change',t=>t.type==='checkbox'?t.checked?'on':'off':t.type==='radio'||t.tagName==='SELECT'?'tap':'');
own('input',t=>{if(t.type!=='range'||UIS.at-UIS.step<80)return'';UIS.step=UIS.at;return'step';});
for(const k of['pointerdown','pointerup','keydown','wheel'])addEventListener(k,e=>{if(!e.isTrusted||e.repeat)return;hit();if(k==='pointerdown')UIS.on=e.target;},true);}

/* ================= building ================= */
{const did=()=>UIS.ev||performance.now()-UIS.at<600;
/* heard at the end of this moment, if nobody else made a sound till then; what a message says (sold, moved) goes before the guess from the number of things (sure=0) */
let due='';const soon=(n,sure=1)=>{if(!due)queueMicrotask(()=>{const c=due;due='';if(cueStill())cue(c);});if(sure||!due)due=n;};
/* in and out of building mode (B, the buttons) */
{const b0=buildHere;buildHere=function(){const was=!!fp,r=b0.apply(this,arguments);if(was&&!fp){count();soon('bmOn');}return r;};
 const w0=backHere;backHere=function(){const was=!fp,r=w0.apply(this,arguments);if(was&&fp)soon('bmOff');return r;};}
/* more things than before the last change: set down; fewer: gone; the same, but changed by a click in the world: put. Only what the player does himself, not what grows or is built meanwhile */
let st=null,n=0;const num=()=>{let k=0;for(const q of['items','walls','floors','doors','windows','lots','bridges','fills'])if(state[q])k+=Object.keys(state[q]).length;return k;},count=()=>{const s=st,o=n;st=state;n=state?num():0;return s===st?n-o:0;};
let back=0;{const c0=commit;commit=function(){const r=c0.apply(this,arguments);if(fp||!state){st=null;return r;}const d=count();if(!back&&did()&&(d||UIS.on===canvas))soon(d>0?'place':d<0?'bmGone':'put',0);return r;};}
{const go=f=>function(){const u=undoStack.length+redoStack.length*1e4;back++;try{return f.apply(this,arguments);}finally{back--;if(undoStack.length+redoStack.length*1e4!==u)cue('swap');}};undo=go(undo);redo=go(redo);}
/* another tool in the hand */
{const h0=hotSelect;hotSelect=function(){const k=profile.hot[profile.hotSel||0],r=h0.apply(this,arguments);if(profile.hot[profile.hotSel]!==k&&did())soon('hotPick',0);return r;};}
/* messages: a refusal knocks (once for the same one), sold = coins, bought = paid. Not a message that had to wait its turn */
const NO=/^(Not (enough|unlocked|while|just|tired|here)|You need |You can(’|')t |You can only |You already |You have (none|no|\d+) |You're (visiting|full|fine)|Your bag is full|Nothing (to|in) |That costs|That goes over|That spot|That's the top|That end isn't|That save|Too (many(?!.*market)|few|close|late|wet|shallow|little|short)|There('s| is| are) (already|no |a (wall|door|window|short))|This (planet|one is) already|This (is another|crop isn)|Those |Something (is in the way|is missing|already|stands)|Somebody else|Lots (on|here|need)|Buy |Repair |Only |Sold out|Rank \d|Needs |Locked|Unlock |Switch to|Take (your plot|a gun)|Wrong|Another wall|Walls (can|up here)|It can't|It doesn't|It has to|It holds|It's full|Its end|Already |Empty |Still growing|Frozen|Step closer|Could not|Go down to level|Lower the ground|Steps go|Build a second|Out of breath|One party|Stew is|No (lot|inventory|gems|geodes|grenades|building|case|storey|room|dry)|The (alien helper is|alien needs|alien wants|workbench is busy|table is full|water is too|parking lot can|ground here can|chest is empty|crate is empty|tent is for|sofa doesn|fridge has no|well gurgles)|Teleporting takes|Costs |Opens at|Clear that)|in the way|needs? \d+ more|you need |you have none|too (tall|shallow)|at most|is the most|can't be |opens (at|plot|this)|open at rank| first$|go(es)? (on|in|across) |hangs? (on|flat)|not unlocked|stickers at|can't go|doesn't follow| is resting/,
 YES=[[/^Sold .*\+₵/,'coin'],[/^(Bought |Paid ₵)/,'buy'],[/ moved$/,'put'],[/ copied( ·|$)/,'copy']];
/* the colour of a message: green = done or won, pink = no, or something bad, ink = just news (neither) */
const BAD=/⚠️|💥|💢|☠️|😵|💀|Ouch|Stung|Bitten|badly hurt|expired|Spoiled|Poison|\b(can|could|did|does|do|was|wo|is|are)n?(’|')t |failed|Stolen|\b(is|are|was) (gone|lost|empty|dark|over)|closed[ :]|cancelled|stopped|Too |empty|ran dry|run down|saw you|got away|has left|You left|walked off|went out|fell silent|burst|Blackout|[Nn]othing |^No |Damages|slam shut|Something (heavy|is coming)|Wrong|wrong|Missed|missing|loose|wore off|got the supplies|got through/;
toastInfo=s=>typeof s==='string'&&!NO.test(s)&&!BAD.test(s);
{const t0=toast;toast=function(s,good){const r=t0.apply(this,arguments);if(typeof s!=='string'||!did()||TQ.on)return r;if(good){const y=YES.find(q=>q[0].test(s));if(y)soon(y[1]);}else if(NO.test(s)){const t=performance.now();if(t-(UIS.said[s]||-1e9)>1200){UIS.said={[s]:t};soon('nope');}}return r;};}}
