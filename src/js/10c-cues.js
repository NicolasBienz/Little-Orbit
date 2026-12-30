/* ---------- the game's small sounds, all in one table ----------
   cue('coin') plays one; cue(name,{at,g,rate}): later by `at` seconds, louder, higher. sfx(name) (10) is the same and gives the XP of what was done as well (chop, mine, built, craft).
   All are finished, professionally made recordings (SFX Kit by Wyzowl, Kenney; sounds/README.md), never a beep made here. A new one: python3 tools/sfx/add.py (its header), then a line below; python3 tools/sfx/add.py --check.
   A line = the layers of one sound, joined by ` + `. A layer = file[|file|file] (another one each time) and, in any order:  .5 loudness (else .6) · r1.2 speed and pitch · ~.06 differs that much each time (else .03) · @.08 starts later · o.1 from there in the file (o0|.26|.52: another place each time) · d.2 only that long
   How loud: python3 tools/sfx/cue.py (a table: when it starts, how long, peak, loudness): a click about -35, a thing in the hand -30, a tune -28, a blow -25; nothing over a peak of .8.
   Rules: 1. what happens often is short and dry (a click, wood, paper, a pop), without a tune. 2. A tune only for something won, and each kind has its own. 3. Different things sound different; the same thing always the same.
   Between the marks stands only  name:'line'  (add.py and build.py read it: the files named there come in a small pack of their own, before anything big). Each part of the game has its own block: here for everything in general, others in the file they belong to */
var CUE={},CUEL={},CUET={};
function cues(o){Object.assign(CUE,o);}
function cueParse(s){return s.split(' + ').map(l=>{const w=l.trim().split(/\s+/),L={f:w[0].split('|'),g:.6,r:1,v:.03,at:0,o:[0],d:0,n:-1,m:-1};for(const x of w.slice(1)){const c=x[0],n=parseFloat(x.slice(1));if(c==='r')L.r=n;else if(c==='~')L.v=n;else if(c==='@')L.at=n;else if(c==='o')L.o=x.slice(1).split('|').map(Number);else if(c==='d')L.d=n;else L.g=parseFloat(x);}return L;});}
/* another one than last time */
const cueNext=(n,last)=>{if(n<2)return 0;const i=Math.random()*n|0;return i===last?(i+1)%n:i;};
/* mp3 puts a little silence in front (up to .05 s): a click has to come at once */
function cueHead(name){const b=SMP.buf[name];if(!b)return 0;if(b.head==null){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.12|0);let pk=0,i=0;for(let k=0;k<d.length;k+=2)pk=Math.max(pk,Math.abs(d[k]));while(i<n&&Math.abs(d[i])<pk*.02)i++;b.head=i>=n?0:Math.max(0,i/b.sampleRate-.002);}return b.head;}
function cue(name,{at=0,g=1,rate=1}={}){try{const s=CUE[name];if(!s){console.warn('no such sound:',name);return;}const A=audio();if(!A||!SET.vol)return;
  /* the same one twice in the same moment (two things sold, ten picked up): once is enough */const T=A.currentTime+at;if(Math.abs(T-(CUET[name]??-9))<.045)return;CUET[name]=T;
  for(const L of CUEL[name]||(CUEL[name]=cueParse(s))){const f=L.f[L.n=cueNext(L.f.length,L.n)],o=L.o[L.m=cueNext(L.o.length,L.m)];
    sample(f,{at:at+L.at,rate:L.r*rate*(1+L.v*(Math.random()*2-1)),g:L.g*g,off:cueHead(f)+o,dur:L.d});}}catch(e){console.warn('sound',name,e);}}
/* ready before the first click: fetched soon after the title is up and unpacked without the sound card (that one waits for a click) */
function cuesReady(){const F=new Set();for(const s of Object.values(CUE))for(const L of cueParse(s))for(const f of L.f)F.add(f);let A=null;try{A=new OfflineAudioContext(1,1,44100);}catch(e){return;}
  for(const f of F)if(!SMP.buf[f]&&!SMP.wait[f]&&ASSET.has('snd/'+f)){SMP.wait[f]=ASSET.load('snd/'+f,1).then(b=>A.decodeAudioData(b.slice(0))).then(b=>{SMP.buf[f]=b;}).catch(e=>{console.warn('sound',f,e);setTimeout(()=>{delete SMP.wait[f];},15000);});}}
cues({/*cues*/
/* ---- menus ---- */
tap:'click-button-firm .7',                                   /* a button */
tab:'foley-card-touch .4',                                    /* another page, another part of a menu */
on:'click-toggle-on-medium .8',
off:'click-toggle-off-medium .8',
open:'foley-card-slide .85 r1.15',                            /* a panel comes */
close:'swipe-fast-firm .55 r.9',                              /* and goes */
page:'props-page-turn .5',                                    /* a book: diary, album */
book:'props-book-close .8',
take:'pop-small-in .6 + foley-fabric-touch .35',              /* a thing taken in the hand or out of a chest */
put:'foley-fabric-touch .6 r.9 + impact-light-firm .4 @.05',  /* and put away */
swap:'swipe-fast-firm .6 r1.1',
step:'data-tick 1 ~.08',                                      /* a slider, a number one up or down */
pin:'click-clip-medium .9',                                   /* a mark on the map, a note pinned up */
sign:'writing-pen-tick .9 r.8',                               /* signed, chosen for good, a name written */
copy:'mechanical-shutter-light .7',                           /* a blueprint copied */
nope:'notification-failure-knock .6',                         /* that can't be done */
key:'keyboard-letter-medium .7 ~.1',                          /* typing at a computer */
/* ---- money ---- */
coin:'money-coin-stack .6 o0|.26|.52|.78 d.2 ~.06',       
coins:'money-coins-pour .5',                                  /* a handful: sold, paid out */
buy:'money-register .5',                                      /* something bought */
notes:'money-notes .5',                                       /* a lot of money changes hands */
/* ---- gathering, building, making ---- */
pick:'pop-small-bubble .8 ~.08 + foley-fabric-touch .3 r1.2', /* picked up from the ground */
place:'impact-light-firm .8 + impact-light-soft .3',          /* a thing set down */
built:'impact-medium-firm .6 + impact-heavy-firm .35 r.9 @.09 + foley-wood-touch .5 r1.15 @.2',
craft:'foley-wood-touch .5 r1.2 + notification-success-fanfare .45 @.12',
chop:'kn-impact-wood-heavy-000|kn-impact-wood-heavy-001|kn-impact-wood-heavy-003|kn-impact-wood-heavy-004 .4 ~.05 + kn-chop .3 ~.08 + impact-medium-hard .3 r1.15',   /* the axe in the trunk */
mine:'kn-impact-mining-000|kn-impact-mining-001|kn-impact-mining-002|kn-impact-mining-003 .45 ~.05 + impact-light-hard .45 r1.35 ~.08 + impact-medium-hard .25 r1.6',                                                 /* the pickaxe on the stone */
leaf:'kn-footstep-grass-000|kn-footstep-grass-001|kn-footstep-grass-002|kn-footstep-grass-003 .42 r1.2 ~.1 + kn-footstep-grass-004 .3 r1.4 @.13',   /* leaves */
/* ---- the body ---- */
jump:'whoosh-fast-soft .55 r1.15 ~.06',
splash:'props-splash .85 r.85 ~.05',
splashOut:'props-splash .4 r1.4 d.4',
/* ---- the alien helper, glad (his other moods: 10d) ---- */
alien:'ali-glad1|ali-glad2|ali-glad3 .15 ~.05',
/* ---- won ---- */
goal:'writing-pencil-tick .45 + kn-jingles-pizzi-16 .34 @.1',  /* a step of a quest: ticked off the list, two plucked strings */
won:'sting-playful-long .75',                                  /* anything else that is won (a level, a skill, an achievement, the diary, a planet's card have their own: 10d) */
yes:'notification-success-pluck .55',
/*end*/});
