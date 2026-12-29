/* ---------- the sounds of menus, panels, the building menu and of what you win (cue, 10c) ----------
   1  the table: what each plays
   2  panels: panWatch(element, cue when it opens, cue when it closes) watches its `hidden`, so it doesn't matter who opens it, or how. A panel made later (skill tree, machine, lab …) says so where it's made
   3  buttons: every button, tab, tick box, list and slider in the page makes the usual sound by itself (tap tab on off step), unless what it does was heard already. So a new menu needs nothing but its own special sounds
   4  building: going into building mode and out, a thing set down or taken away, undo; and "that can't be done" for every refusal that comes as a message (toast) */
cues({/*cues*/
/* ---- panels ---- */
invOpen:'kn-handle-small-leather .4 + foley-fabric-slide .7 @.05',              /* the inventory: a leather bag */
invClose:'kn-handle-small-leather-2 .35 r.9 + foley-fabric-touch .55 r.85 @.04',
invCraft:'props-box-open .7 r1.35',                                             /* crafting (E): the lid of the tool box */
invDrop:'foley-fabric-touch .5 + kn-drop-leather .35 @.36',                     /* first person: the hand lets go of the tool … */
invGrip:'kn-handle-small-leather .3',                                           /* … both take the bar … */
invPull:'foley-fabric-slide .7 r1.15 + kn-cloth-belt .3 r1.2',                  /* … and pull the inventory up */
invTool:'foley-fabric-slide .5 r1.3 + foley-wood-touch .4 @.14',                /* the tool is back in the hand */
pnMap:'foley-paper-touch .55 r.9 + foley-paper-slide .55 @.08',                 /* the Tab menu: a map unfolded */
pnMapX:'foley-paper-slide .55 r1.25 + foley-paper-touch .4 r1.1 @.1',
pnBook:'kn-book-open .4 + props-page-turn .45 @.12',                            /* the diary; closed: book */
pnChest:'mechanical-latch-light .4 + foley-wood-slide .6 @.04',                 /* the rocket's storage */
pnChestX:'foley-wood-slide .5 r1.3 + impact-light-firm .5 @.2',
pnScreen:'click-rocker-medium .7 + digital-static .22 @.05 d.4',                /* an old picture tube comes on */
pnScreenX:'click-rocker-medium .7 r.85 + digital-static .18 @.03 d.14',
pnTree:'transform-grow .45 r1.35 + kn-footstep-grass-004 .4 r1.2',              /* the skill tree: it grows, its leaves rustle */
pnTreeX:'kn-footstep-grass-004 .4 + swipe-fast-firm .4 r.9 @.03',
pnGear:'mechanical-latch-heavy .55',                                            /* the hatch of a machine */
pnGearX:'mechanical-latch-light .7 r.9',
pnComp:'mechanical-switch-heavy .45 + digital-power-up .28 @.04 d.6',           /* a computer */
pnCompX:'mechanical-switch-heavy .45 r.85 + digital-power-down .22 @.03 d.35',
pnLab:'foley-glass-touch .7 + foley-glass-slide .5 @.07',                       /* the lab */
pnLabX:'foley-glass-touch .7 r.88',
/* ---- building ---- */
bmOn:'whoosh-medium-soft .7 + foley-wood-touch .5 @.3',                         /* up into building mode … */
bmOff:'whoosh-medium-soft .6 r1.2 + impact-light-soft .5 @.24',                 /* … and back down on your feet */
bmRoll:'mechanical-slider-heavy .35 r1.05 + belt-run .06 d.5',                  /* new things roll in on the belt */
bmTurn:'foley-wood-slide .45 r1.6 d.3 + impact-light-soft .4 @.16',             /* a thing turned round */
bmGone:'pop-medium-out .5 + swipe-fast-firm .35 @.02',                          /* deleted, sold, put away */
/* ---- money that comes by itself, all the time: hardly there ---- */
beltCoin:'money-coin-stack .24 o0|.26|.52|.78 d.12 ~.08',                       /* the belts sell (every 2 s) */
farmCoin:'kn-footstep-grass-000|kn-footstep-grass-001|kn-footstep-grass-002 .16 r1.2 + money-coin-stack .22 o0|.26|.52|.78 d.12 @.07',
/* ---- won, the rarer the bigger (a step of a quest: goal, 10c: two plucked strings) ---- */
skillUp:'kn-footstep-grass-003 .35 r1.2 + notification-success-flourish .8 @.05',   /* a skill learnt: leaves, a run up the marimba */
levelUp:'kn-jingles-sax-10 .42 r1.335 + sting-warm-short .85 @.34',             /* a level: four notes on the saxophone into a chord */
achUp:'sting-playful-long .85 + celebration-applause-small .45 @.95',           /* an achievement: plucked strings bounce onto a chord, a few people clap */
diaryUp:'props-page-turn .45 + sting-bold-long .6 @.1 + celebration-applause-big .32 @.85',   /* a goal of the diary (so many things found; six in all): a page, a drum, a chord, the whole hall claps */
/* ---- the planets' cards (PW.card, 12zw) ---- */
cardIn:'foley-card-slide .6 + foley-card-touch .45 @.12',                       /* it only tells something */
cardGood:'foley-card-slide .5 + notification-success-warm .5 @.08',             /* there's something to get */
cardBig:'foley-card-slide .5 + sting-warm-long .7 @.05 + celebration-popper .5 @.88',
rankUp:'kn-jingles-steel-10 .4 r1.335 + celebration-popper .45 @.5 + bol-cheer .13 @.5 d2.2',   /* a rank, a star: a steel band, cheering */
setDone:'foley-card-slide .5 + sting-playful-short .8 @.05 + celebration-popper .4 @.25',       /* a collection is complete */
cardDeal:'foley-card-slide .6 + foley-card-slide .6 r1.1 @.09 + foley-card-slide .6 r1.2 @.18', /* cards to choose from */
/* ---- the rocket ---- */
rkRocker:'click-rocker-medium .7',                                              /* the buttons in the cockpit */
rkLever:'mechanical-switch-heavy .55 + mechanical-ratchet-light .5 @.08',       /* a destination is set */
rkSpark:'wp-zap .07 r1.5 ~.2 d.2',                                              /* the torn cable */
rkHorn:'car-horn .28 r.85 d.2 + car-horn .28 r.85 @.32 d.34',
rkDown:'impact-deep-firm .7 + car-slam .14 r.6 + impact-heavy-firm .35 r.8 @.05',   /* it lands */
rkHatch:'lum-creak .16 r.9 ~.06',                                               /* the round window swings open … */
rkShut:'car-slam .2 r1.1 + mechanical-latch-heavy .4 @.04',                     /* … and shut */
rkStick:'props-tape .5 r1.4 d.35 + impact-light-soft .4 @.26',                  /* a sticker on the hull, and off again */
rkPeel:'props-tape .5 r1.8 o.25 d.3',
rkScanOn:'mechanical-switch-heavy .4 + digital-power-up .25 @.04',              /* the scanner … */
rkScan:'transform-grow .45 r.6 + mechanical-latch-light .4 r1.3 @1.15',         /* … draws a planet, from the bottom up */
/* ---- things with a switch, small machines ---- */
ftnValve:'mechanical-ratchet-light .5',                                         /* the wheel of a fountain */
partOn:'mechanical-latch-light .5 + mechanical-ratchet-light .4 @.06 d.2',      /* a part screwed onto a board, a drill */
partOff:'mechanical-latch-light .5 r.85 + pop-small-out .4 @.05',
arcGo:'kn-jingles-nes-10 .3',                                                   /* arcade machines */
arcBonus:'kn-jingles-nes-16 .25 r1.4',
scanPing:'mechanical-switch-heavy .6 r.9 + impact-deep-firm .3 + digital-scan-clear .5 @.04',   /* the hand scanner */
labDone:'notification-success-bubble .7',                                       /* a new seed out of the bubbles */
paKnock:'notification-attention-soft .7',                                       /* somebody has come to your party */
/*end*/});

/* ================= what was heard just now ================= */
/* n counts every sound anybody starts (they all ask audio() for the sound card), at = the last thing the player pressed */
var UIS={n:0,at:-1e9,step:0,said:{}};
{const a0=audio;audio=function(){UIS.n++;return a0();};}
/* nothing from the table began in this moment, and there's something to hear it with (never the first to start the sound card) */
function cueStill(s=.05){if(!actx||actx.state!=='running')return false;const t=actx.currentTime;for(const k in CUET)if(Math.abs(CUET[k]-t)<s)return false;return true;}

/* ================= panels ================= */
var PNL=new Map(),PNL_OB=new MutationObserver(L=>{let on='',off='';for(const el of new Set(L.map(r=>r.target))){const P=PNL.get(el),h=el.hidden;if(!P||P[2]===h)continue;P[2]=h;const q=P[h?1:0],c=typeof q==='function'?q():q;if(h)off=off||c;else on=on||c;}
  /* one goes, another comes: only the one that comes. Something was done with it (bought, signed): that was heard already */if((on||off)&&cueStill())cue(on||off);});
function panWatch(el,on,off){if(!el||PNL.has(el))return el;PNL.set(el,[on,off,el.hidden]);PNL_OB.observe(el,{attributes:true,attributeFilter:['hidden']});return el;}
/* the inventory: in first person your hands pull it up and have their own sounds (12z4) */
{let how='';panWatch($('inv'),()=>{how=document.body.classList.contains('craftonly')?'craft':invaFirst()?'hands':'bag';return how==='craft'?'invCraft':how==='bag'?'invOpen':'';},()=>how==='hands'?'':'invClose');}
for(const[id,on,off]of[['menuWrap','open','close'],['pins','pnMap','pnMapX'],['diary','pnBook','book'],['rinv','pnChest','pnChestX'],['bigScr','pnScreen','pnScreenX'],['worlds','open','close'],['friends','open','close'],['custom','open','close'],['buyLot','open','close'],['tiCredits','open','close'],['rocket','open','close']])panWatch($(id),on,off);

/* ================= buttons ================= */
/* pick(e) → the usual sound of what was used, '' for none. It's played after everybody who listens has had his turn, if none of them made a sound */
{const own=(type,pick)=>{let p=null;const end=()=>{const q=p;p=null;if(q&&UIS.n===q.n)cue(q.c);};
  addEventListener(type,e=>{if(!e.isTrusted||!e.target||!e.target.closest)return;UIS.at=performance.now();const c=pick(e.target);if(!c)return;const q=p={n:UIS.n,c};removeEventListener(type,end);addEventListener(type,end);/* the last in the row */setTimeout(()=>{if(p===q)end();},0);/* somebody kept it to himself */},true);};
own('click',t=>{const b=t.closest('button,[role="tab"],[role="button"],summary');if(!b||b.disabled)return'';/* the title: at once, what comes then (a planet is loaded) takes a while */if(b.closest('#title')){cue('tap');return'';}return b.getAttribute('role')==='tab'?'tab':'tap';});
own('change',t=>t.type==='checkbox'?t.checked?'on':'off':t.type==='radio'||t.tagName==='SELECT'?'tap':'');
own('input',t=>{if(t.type!=='range'||UIS.at-UIS.step<80)return'';UIS.step=UIS.at;return'step';});
for(const k of['pointerdown','pointerup','keydown'])addEventListener(k,e=>{if(e.isTrusted&&!e.repeat)UIS.at=performance.now();},true);}

/* ================= building ================= */
{const did=()=>performance.now()-UIS.at<600,/* later, when it's clear that nothing else is heard */soon=n=>queueMicrotask(()=>{if(cueStill())cue(n);});
/* in and out of building mode (B, the buttons) */
{const b0=buildHere;buildHere=function(){const was=!!fp,r=b0.apply(this,arguments);if(was&&!fp){count();soon('bmOn');}return r;};
 const w0=backHere;backHere=function(){const was=!fp,r=w0.apply(this,arguments);if(was&&fp)soon('bmOff');return r;};}
/* more things than before the last change: set down; fewer: gone. Only what the player does himself, not what grows or is built meanwhile */
let st=null,n=0;const num=()=>{let k=0;for(const q of['items','walls','floors','doors','windows','lots','bridges','fills'])if(state[q])k+=Object.keys(state[q]).length;return k;},count=()=>{const s=st,o=n;st=state;n=state?num():0;return s===st?n-o:0;};
let back=0;{const c0=commit;commit=function(){const r=c0.apply(this,arguments);if(fp||!state){st=null;return r;}const d=count();if(d&&!back&&did())soon(d>0?'place':'bmGone');return r;};}
{const go=f=>function(){const u=undoStack.length+redoStack.length*1e4;back++;try{return f.apply(this,arguments);}finally{back--;if(undoStack.length+redoStack.length*1e4!==u)cue('swap');}};undo=go(undo);redo=go(redo);}
/* messages: a refusal knocks, once for the same one; a thing that was moved is put down */
const NO=/^(Not enough|Not unlocked|You need |You can only |You can't |You're visiting|No room|Nothing to (undo|redo|copy|customize)|Nothing in that|That costs|That goes over|That spot|That's the top|Your bag is full|Too (many|few|close|late)|There is already|There's no|There is a wall|This planet already|Something (is in|already)|Somebody else|Those doors|Walls up here|Lots need|Buy |Repair the rocket|One floor only|Only |Sold out|Rank |Needs |Locked|Unlock |Switch to|Click a lot)|needs? \d+ more|is too tall|at most|is the most|can't be /;
{const t0=toast;toast=function(s,good){const r=t0.apply(this,arguments);if(typeof s==='string'&&did()&&!TQ.on){if(good){if(/ moved$/.test(s))soon('put');}else if(NO.test(s)){const t=performance.now();if(t-(UIS.said[s]||-1e9)>1200){UIS.said={[s]:t};soon('nope');}}}return r;};}}
