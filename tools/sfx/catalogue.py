# (folder, file, when it plays, duration s, [[time, js], ...])
P=lambda *a:a

def OSTRICH_RUN(t0):
  """the engine ostrich starting to run (07 engineUpdate + 12z2): honk, claw scramble, footfalls on its leg cycle, the wheel, the engine catching"""
  sst=lambda a,b,t:(lambda k:k*k*(3-2*k))(min(1,max(0,(t-a)/(b-a))))
  st=[[t0,"osrStart();osrHonk(0);osrScramble(.08)"],[t0+.65,"rengIgnite();rengSet(.62,.9)"],[t0+2.15,"rengStop(1)"],[t0+2.1,"osrStop(.5)"]]
  ph=0;n0=0;last=-1;t=t0;dt=1/120
  while t<t0+2.1:
    run=sst(t0,t0+2,t);ph+=60*run*dt;n=int(ph//3.14159265)
    if n!=n0:
      n0=n
      if run>.12 and t-last>.068:last=t;st.append([round(t,4),"osrStep(%.3f,%d)"%(.45+.55*run,1 if n%2 else -1)])
    if abs((t-t0)%0.1)<dt:st.append([round(t,4),"osrSet(%.3f)"%run])
    t+=dt
  # one suspend per render quantum (128 frames): commands falling in the same one are joined
  q={}
  for t,c in sorted(st):k=round(t*44100/128);q.setdefault(k,[t,[]]);q[k][1].append(c)
  return [[v[0],';'.join(v[1])] for v in q.values()]
CAT=[
# --- moving around ---
('1-moving-around','jump','You jump (Space).',0.4,[[0,"sfx('jump')"]]),
('1-moving-around','dodge-roll','You do a dodge roll.',0.5,[[0,"noise(.25,500,.8,.18,'lowpass');tone(140,90,.18,'sine',.12)"]]),
('1-moving-around','emote-Y','You press Y for the cartoon emote.',1.5,[[0,"tone(260,180,.22,'sawtooth',.18);tone(200,330,.32,'sawtooth',.2,.26);tone(260,180,.22,'sawtooth',.18,.75);tone(200,330,.32,'sawtooth',.2,1.01)"]]),
('1-moving-around','door-open','A door swings open.',0.5,[[0,"doorSound(true)"]]),
('1-moving-around','door-close','A door shuts.',0.7,[[0,"doorSound(false)"]]),
('1-moving-around','hoverboard-on','You hop on the hoverboard.',0.5,[[0,"ctone([[0,180],[.35,620]],{type:'triangle',g:.08,vib:[14,30]})"]]),
('1-moving-around','hoverboard-off','You hop off the hoverboard.',0.5,[[0,"ctone([[0,560],[.3,170]],{type:'triangle',g:.07,vib:[14,30]})"]]),
('1-moving-around','spring-pad-boing','You step on a spring pad and get launched.',1.0,[[0,"sample('move-spring',{g:1})"]]),
('1-moving-around','teleport','You use a teleporter pad.',1.5,[[0,"sample('appear-materialise',{g:.9})"]]),
('1-moving-around','telescope','You look through a telescope (T).',0.3,[[0,"tone(900,1300,.08,'sine',.05)"]]),
('1-moving-around','water-shot','You fire the water shot (right click).',0.3,[[0,"tone(1100,420,.13,'sine',.14);tone(520,1250,.07,'sine',.08,.05)"]]),
('1-moving-around','water-splash','A water blob hits something and splashes.',0.3,[[0,"tone(380,140,.16,'triangle',.11);tone(900,300,.08,'sine',.06,.04)"]]),
# --- chopping, mining, farming ---
('2-gathering','axe-swing','You swing the axe.',0.45,[[0,"tone(300,520,.28,'sine',.03,.05)"]]),
('2-gathering','axe-hits-tree','The axe bites into a tree (each chop).',0.4,[[0,"sfx('chop');noise(.06,2600,1,.25,'highpass')"]]),
('2-gathering','tree-creaks-and-falls','The last chop: the tree creaks and starts to fall.',1.3,[[0,"tone(180,120,.6,'sawtooth',.03);noise(1.1,500,.5,.12,'lowpass')"]]),
('2-gathering','tree-hits-the-ground','The felled tree lands.',0.7,[[0,"noise(.5,300,1,.5,'lowpass');tone(90,40,.4,'sine',.4)"]]),
('2-gathering','pickaxe-swing','You swing the pickaxe.',0.45,[[0,"tone(260,480,.28,'sine',.03,.05)"]]),
('2-gathering','pickaxe-hits-rock','The pickaxe strikes a rock (each hit).',0.4,[[0,"sfx('mine');noise(.05,4200,1,.3,'highpass');tone(1900,1300,.07,'square',.05);tone(140,80,.18,'sine',.25)"]]),
('2-gathering','drill-taken-in-hand','You take the drill in your hands: its engine coughs into life.',0.9,[[0,"drillPutt(.22,4)"]]),
('2-gathering','drill-mining','Riding the drill on a mineral vein: he hops on, the chisel hammers away, he hops off.',2.6,[[0,"drillPutt(.5,3,.09)"]]+[[.24+(n+.02)/9.2,"DRILL.n=%d;drillHitSound(1,true)"%n] for n in range(1,14)]+[[1.76,"sample('move-spring',{rate:1.5,g:.16,dur:.5});drillPutt(.35,4,.13)"]]),
('2-gathering','rock-shatters','The last hit: the rock splits apart.',0.8,[[0,"tone(160,60,.45,'sawtooth',.05);noise(.6,700,.8,.4,'lowpass');noise(.15,3200,1,.25,'highpass')"]]),
('2-gathering','leaves-rustle','You brush through leaves / pick up leaves.',0.6,[[0,"sfx('leaf')"]]),
('2-gathering','harvest-crop','You harvest a ripe bed: a rustle, the plants pop out of the soil and hop into your pocket.',1.5,[[0,"cropSound('carrot')"]]),
 ('2-gathering','harvest-apples','You pick an apple tree: rustling leaves, apples falling.',1.8,[[0,"cropSound('apple')"]]),
 ('2-gathering','pick-up','You pick something up or harvest (also used for many small "got it" moments).',0.3,[[0,"sfx('pick')"]]),
# --- crafting & building ---
('3-crafting-and-building','crafted','Something is crafted.',0.6,[[0,"sfx('craft')"]]),
('3-crafting-and-building','built','You place or build something.',0.7,[[0,"sfx('built')"]]),
('3-crafting-and-building','tool-craft-1-stone-clacks-in','Crafting the axe or pickaxe: the stone slots into the haft.',0.25,[[0,"tone(900,500,.06,'square',.06);noise(.05,2500,1,.2,'highpass')"]]),
('3-crafting-and-building','tool-craft-2-rope-wrapping','Crafting a tool: the rope wraps round (little ticks while it winds).',1.6,[[i*.15,"noise(.07,1800+Math.random()*900,.8,.06,'bandpass')"] for i in range(10)]),
('3-crafting-and-building','tool-craft-3-cinch-tight','Crafting a tool: the binding is pulled tight.',0.5,[[0,"tone(150,70,.3,'sawtooth',.06);noise(.25,900,1,.15,'bandpass')"]]),
('3-crafting-and-building','tool-craft-4-done','Crafting a tool: the finished tool lands with a thunk.',0.8,[[0,"tone(110,55,.25,'sine',.35);noise(.12,600,1,.25,'lowpass');sfx('craft')"]]),
# --- progress & menus ---
('4-progress-and-menus','level-up','You reach a new level.',2.0,[[0,"sample('celebration-popper',{g:.7})"]]),
('4-progress-and-menus','skill-tree-opens','You open the skill tree (K).',1.0,[[0,"sample('appear-flip-quick',{g:.6})"]]),
('4-progress-and-menus','skill-unlocked','You unlock a skill (also: a sticker going on your rocket, a bit quieter).',1.5,[[0,"sample('shimmer-short-soft',{g:.9})"]]),
('4-progress-and-menus','achievement','An achievement pops up.',0.8,[[0,"[523,659,784,1046,1318].forEach((f,i)=>tone(f,f,.16,'triangle',.06,i*.08))"]]),
('4-progress-and-menus','unlocked-or-bought','You buy a lot on the market planet, or unlock a story world on the rocket screen.',0.6,[[0,"[523,659,784,1046].forEach((f,i)=>tone(f,f,.14,'square',.05,i*.09))"]]),
# --- talking ---
('5-talking','dialogue-opens','A conversation starts.',0.2,[[0,"tone(330,300,.1,'triangle',.06)"]]),
('5-talking','dialogue-next-line','You go to the next line of a conversation.',0.2,[[0,"tone(330,300,.08,'triangle',.05)"]]),
('5-talking','dialogue-typing-blips','The letters typing out in a conversation (one blip every other letter; each speaker has their own pitch, this is 440 Hz).',1.2,[[i*.07,"tone(440*(.96+Math.random()*.08),440,.035,'square',.025)"] for i in range(16)]),
('5-talking','pip-says-hi','Talking to Pip on his planet.',0.4,[[0,"tone(520,700,.12,'triangle',.08);tone(600,500,.12,'triangle',.08,.14)"]]),
('5-talking','inkwell-slim-turns-paper-thin','Inkwell: Slim spins round and turns out to be paper thin.',0.4,[[0,"noise(.18,4200,1.5,.25,'bandpass');tone(900,1600,.12,'sine',.06,.05)"]]),
('5-talking','alien-pops-up','The alien helper pops up to warn you or ask for something.',0.3,[[0,"sfx('alien')"]]),
('5-talking','alien-speech-bubbles','Each new speech bubble from the alien (it rises with every bubble: here 4 in a row).',2.8,[[k*.7,f"tone({700+k*180},{1100+k*180},.09,'square',.05);tone({900+k*180},{1300+k*180},.08,'square',.04,.1)"] for k in range(4)]),
('5-talking','alien-is-happy','You answer the alien kindly (promise / sure): he is touched.',0.5,[[0,"[660,880,990].forEach((f,i)=>tone(f,f,.12,'sine',.05,i*.1))"]]),
('5-talking','alien-is-sad','You tell the alien "good luck": he is sad.',0.6,[[0,"tone(520,300,.4,'triangle',.06)"]]),
('5-talking','alien-whistled-tune','The alien helper whistles this tune while he floats from place to place (full tune).',9.6,None),
# --- the rocket ---
('6-rocket','climb-in','You climb into the rocket.',0.8,[[0,"PSND.creak(0);PSND.thunk(.1)"]]),
('6-rocket','ladder-between-decks','Level 3 rocket: you climb the ladder between the decks.',2.3,[[0,"PSND.latch(0);for(let i=0;i<5;i++)sample('impact-light-soft',{at:.45+i*.22,rate:1.1+i*.04,g:.35});PSND.thunk(1.75)"]]),
('6-rocket','cockpit-sparks','The cut cable in the cockpit spits sparks.',0.3,[[0,"noise(.08,5000,2,.04,'highpass')"]]),
('6-rocket','rocket-screen-opens','You click the rocket screen and it opens big.',0.3,[[0,"tone(520,980,.12,'sine',.06)"]]),
('6-rocket','rocket-screen-button','You click a button on the small rocket screen.',0.2,[[0,"tone(660,880,.06,'square',.04)"]]),
('6-rocket','window-creaks-open','The rocket window (porthole) creaks open.',0.6,[[0,"tone(330,190,.35,'sawtooth',.025);noise(.25,900,3,.05,'bandpass')"]]),
('6-rocket','window-clunks-shut','The rocket window clunks shut.',0.3,[[0,"noise(.1,500,1,.18,'lowpass');tone(160,90,.1,'square',.05)"]]),
('6-rocket','engine-bird-chirps','The engine bird chirps (when it looks at you).',0.3,[[0,"tone(2300,3100,.05,'sine',.05);tone(2600,3400,.05,'sine',.05,.08)"]]),
('6-rocket','engine-ostrich-run','The engine ostrich starting to run on its wheel: a startled honk, claws scrambling for grip, its footfalls and the wheel spinning up, the engine catching underneath.',3.6,[[t-3.9,c] for t,c in OSTRICH_RUN(4.2)]),
('6-rocket','engine-launch','The engine when you launch: the hatch creaks open, the roadrunner looks at you and chirps, then honks and runs, and the engine fires up.',7.5,
  [[.7,"PSND.creak(0)"],[1.62,"engineChirp()"],[2.35,"engineChirp();engineChirp(.16)"]]+OSTRICH_RUN(3.75)),
('6-rocket','flight-between-worlds','A whole flight to another world: ignition, full power lifting off, eased back cruising, a landing burn, engine off.',13.0,
  [[0,"rengIgnite();rengSet(1,1.2)"],[1.5,"rengSet(1,.4)"],[2.4,"rengSet(.82,.6)"],[3.2,"rengSet(.65,.6)"],[9.0,"rengSet(.8,.5)"],[10.0,"rengSet(.93,.4)"],[11.2,"rengStop(.9)"]]),
('6-rocket','main-menu-take-off','The main menu: you get in and the rocket blasts off into space.',7.0,[[0,"rengIgnite();rengSet(.45,.4)"],[1.8,"rengSet(1,.6)"],[3.6,"rengStop(2.5)"]]),
('6-rocket','intro-landing-thud','The very start of the game: your crashed rocket thuds down.',0.5,[[0,"noise(.25,400,1,.2,'lowpass')"]]),
('6-rocket','planet-scanner-scanning','The planet scanner searching for a new home.',1.6,[[0,"tone(300,900,1.4,'sine',.05)"]]),
('6-rocket','planet-scanner-found','The planet scanner finds a planet.',0.6,[[0,"[660,880,1100].forEach((f,i)=>tone(f,f,.12,'square',.05,i*.1))"]]),
# --- squeezing out of the porthole (getting out of the rocket) ---
('7-porthole-squeeze','creak','Squeezing out through the porthole: the window creaks.',1.0,[[0,"PSND.creak(0)"]]),
('7-porthole-squeeze','stretch','Squeezing out: you stretch like rubber through the hole.',1.2,[[0,"PSND.stretch(0)"]]),
('7-porthole-squeeze','strain','Squeezing out: straining to get through.',1.4,[[0,"PSND.strain(0)"]]),
('7-porthole-squeeze','squeak-wriggles','Squeezing out: a rubbery squeak on every wriggle (4 of them).',1.3,[[i*.3,"PSND.squelch(0,.7+Math.random()*.5)"] for i in range(4)]),
('7-porthole-squeeze','rub','Squeezing out: rubbing against the rim.',0.6,[[0,"PSND.rub(0)"]]),
('7-porthole-squeeze','pop-out','Squeezing out: the big pop as you come free.',1.2,[[0,"PSND.plop(0)"]]),
('7-porthole-squeeze','sucked-in','Getting in through the porthole: sucked in with a pop.',1.4,[[0,"PSND.suck(0)"]]),
('7-porthole-squeeze','whoosh-up','Flying through the air out of the porthole.',1.0,[[0,"PSND.whoosh(0,true)"]]),
('7-porthole-squeeze','whoosh-down','A softer whoosh (falling, or the alien jumping across).',1.0,[[0,"PSND.whoosh(0,false)"]]),
('7-porthole-squeeze','boing-landing','Landing with a spring boing.',1.0,[[0,"PSND.boing(0)"]]),
('7-porthole-squeeze','thunk','A soft thunk (landing, bumping the rim).',0.6,[[0,"PSND.thunk(0)"]]),
('7-porthole-squeeze','latch','The window latch clicks.',0.6,[[0,"PSND.latch(0)"]]),
# --- the story ---
('8-story','home-breaking-apart','Provisional Home trembles and glows as it breaks apart.',2.0,[[0,"noise(1.8,120,.6,.35,'lowpass');tone(50,35,1.8,'sawtooth',.08)"]]),
('8-story','home-explodes','Provisional Home explodes.',2.8,[[0,"noise(2.6,90,.4,.9,'lowpass');noise(.5,2400,1,.4,'highpass');tone(80,30,2.2,'sine',.6)"]]),
('8-story','flying-on-to-new-home','After the explosion, you press E and fly on to your new home (also flying to the debris).',2.6,[[0,"tone(70,140,2.4,'sawtooth',.06);noise(2,180,.6,.4,'lowpass')"]]),
('8-story','alien-rescue','The alien rescue: he sees you, you pull alongside, the hatch opens, he jumps across and gets in.',8.0,
  [[0,"PSND.boing(0)"],[1.0,"rengIgnite();rengSet(.8,.6)"],[3.0,"rengSet(.2,.8)"],[4.0,"rengStop(.6);PSND.latch(0)"],[5.0,"PSND.boing(0);PSND.whoosh(.2)"],[6.0,"PSND.suck(0);PSND.plop(.35);sample('celebration-popper',{at:.6,g:.7})"]]),
# --- the Maze's boss (13i) ---
('9-maze-boss','purple-roar-1','The purple monster: It roars: it has seen you.',2.8,[[0,"sample('pm-roar1',{g:PV.K.roar[0]})"]]),
('9-maze-boss','purple-roar-2','The purple monster: It roars: it has seen you.',2.8,[[0,"sample('pm-roar2',{g:PV.K.roar[0]})"]]),
('9-maze-boss','purple-roar-3','The purple monster: It roars: it has seen you.',2.8,[[0,"sample('pm-roar3',{g:PV.K.roar[0]})"]]),
('9-maze-boss','purple-roar-4','The purple monster: It roars: it has seen you.',2.8,[[0,"sample('pm-roar4',{g:PV.K.roar[0]})"]]),
('9-maze-boss','purple-screech-1','The purple monster: It screeches: a leap, or somebody it has just seen.',1.6,[[0,"sample('pm-screech1',{g:PV.K.screech[0]})"]]),
('9-maze-boss','purple-screech-2','The purple monster: It screeches: a leap, or somebody it has just seen.',1.6,[[0,"sample('pm-screech2',{g:PV.K.screech[0]})"]]),
('9-maze-boss','purple-screech-3','The purple monster: It screeches: a leap, or somebody it has just seen.',1.6,[[0,"sample('pm-screech3',{g:PV.K.screech[0]})"]]),
('9-maze-boss','purple-screech-4','The purple monster: It screeches: a leap, or somebody it has just seen.',1.6,[[0,"sample('pm-screech4',{g:PV.K.screech[0]})"]]),
('9-maze-boss','purple-growl-1','The purple monster: It growls while it hunts.',2,[[0,"sample('pm-growl1',{g:PV.K.growl[0]})"]]),
('9-maze-boss','purple-growl-2','The purple monster: It growls while it hunts.',2,[[0,"sample('pm-growl2',{g:PV.K.growl[0]})"]]),
('9-maze-boss','purple-growl-3','The purple monster: It growls while it hunts.',2,[[0,"sample('pm-growl3',{g:PV.K.growl[0]})"]]),
('9-maze-boss','purple-growl-4','The purple monster: It growls while it hunts.',2,[[0,"sample('pm-growl4',{g:PV.K.growl[0]})"]]),
('9-maze-boss','purple-snarl-1','The purple monster: A snarl with every bite.',1,[[0,"sample('pm-snarl1',{g:PV.K.snarl[0]})"]]),
('9-maze-boss','purple-snarl-2','The purple monster: A snarl with every bite.',1,[[0,"sample('pm-snarl2',{g:PV.K.snarl[0]})"]]),
('9-maze-boss','purple-snarl-3','The purple monster: A snarl with every bite.',1,[[0,"sample('pm-snarl3',{g:PV.K.snarl[0]})"]]),
('9-maze-boss','purple-snarl-4','The purple monster: A snarl with every bite.',1,[[0,"sample('pm-snarl4',{g:PV.K.snarl[0]})"]]),
('9-maze-boss','purple-sniff-1','The purple monster: It sniffs about.',0.8,[[0,"sample('pm-sniff1',{g:PV.K.sniff[0]})"]]),
('9-maze-boss','purple-sniff-2','The purple monster: It sniffs about.',0.8,[[0,"sample('pm-sniff2',{g:PV.K.sniff[0]})"]]),
('9-maze-boss','purple-sniff-3','The purple monster: It sniffs about.',0.8,[[0,"sample('pm-sniff3',{g:PV.K.sniff[0]})"]]),
('9-maze-boss','purple-hiss-1','The purple monster: A hiss: the tail shoots out.',1.4,[[0,"sample('pm-hiss1',{g:PV.K.hiss[0]})"]]),
('9-maze-boss','purple-hiss-2','The purple monster: A hiss: the tail shoots out.',1.4,[[0,"sample('pm-hiss2',{g:PV.K.hiss[0]})"]]),
('9-maze-boss','purple-hiss-3','The purple monster: A hiss: the tail shoots out.',1.4,[[0,"sample('pm-hiss3',{g:PV.K.hiss[0]})"]]),
('9-maze-boss','purple-click-1','The purple monster: Clicks from its throat: the tail goes up, or it listens.',1,[[0,"sample('pm-click1',{g:PV.K.click[0]})"]]),
('9-maze-boss','purple-click-2','The purple monster: Clicks from its throat: the tail goes up, or it listens.',1,[[0,"sample('pm-click2',{g:PV.K.click[0]})"]]),
('9-maze-boss','purple-click-3','The purple monster: Clicks from its throat: the tail goes up, or it listens.',1,[[0,"sample('pm-click3',{g:PV.K.click[0]})"]]),
('9-maze-boss','purple-scrape-1','The purple monster: Its claws down a stone wall.',0.8,[[0,"sample('pm-scrape1',{g:PV.K.scrape[0]})"]]),
('9-maze-boss','purple-scrape-2','The purple monster: Its claws down a stone wall.',0.8,[[0,"sample('pm-scrape2',{g:PV.K.scrape[0]})"]]),
('9-maze-boss','purple-scrape-3','The purple monster: Its claws down a stone wall.',0.8,[[0,"sample('pm-scrape3',{g:PV.K.scrape[0]})"]]),
('9-maze-boss','purple-yawn-1','The purple monster: It yawns.',2.6,[[0,"sample('pm-yawn1',{g:PV.K.yawn[0]})"]]),
('9-maze-boss','purple-yawn-2','The purple monster: It yawns.',2.6,[[0,"sample('pm-yawn2',{g:PV.K.yawn[0]})"]]),
('9-maze-boss','purple-hurt-1','The purple monster: You hit it.',0.7,[[0,"sample('pm-hurt1',{g:PV.K.hurt[0]})"]]),
('9-maze-boss','purple-hurt-2','The purple monster: You hit it.',0.7,[[0,"sample('pm-hurt2',{g:PV.K.hurt[0]})"]]),
('9-maze-boss','purple-hurt-3','The purple monster: You hit it.',0.7,[[0,"sample('pm-hurt3',{g:PV.K.hurt[0]})"]]),
('9-maze-boss','purple-hurt-4','The purple monster: You hit it.',0.7,[[0,"sample('pm-hurt4',{g:PV.K.hurt[0]})"]]),
('9-maze-boss','purple-legoff-1','The purple monster: A leg comes off.',1.1,[[0,"sample('pm-legoff1',{g:PV.K.legoff[0]})"]]),
('9-maze-boss','purple-legoff-2','The purple monster: A leg comes off.',1.1,[[0,"sample('pm-legoff2',{g:PV.K.legoff[0]})"]]),
('9-maze-boss','purple-death-1','The purple monster: It dies.',2.7,[[0,"sample('pm-death1',{g:PV.K.death[0]})"]]),
('9-maze-boss','purple-death-2','The purple monster: It dies.',2.7,[[0,"sample('pm-death2',{g:PV.K.death[0]})"]]),
('9-maze-boss','purple-breath-1','The purple monster: It breathes in its sleep.',2.5,[[0,"sample('pm-breath1',{g:PV.K.breath[0]})"]]),
('9-maze-boss','purple-breath-2','The purple monster: It breathes in its sleep.',2.5,[[0,"sample('pm-breath2',{g:PV.K.breath[0]})"]]),
('9-maze-boss','purple-breath-3','The purple monster: It breathes in its sleep.',2.5,[[0,"sample('pm-breath3',{g:PV.K.breath[0]})"]]),
('9-maze-boss','purple-steps','The purple monster: claws on stone.',1.2,[[0,"[1,3,2,5,4,1,2,3].forEach((n,i)=>sample('pm-step'+n,{g:.3,at:i*.11}))"]]),
('9-maze-boss','red-monster-roar','The Red Monster roars: when he wakes as you walk into his hall, and now and then in the fight.',2.7,[[0,"redVoice('roar')"]]),
('9-maze-boss','eye-shut','You hit one of his eyes: it shuts for good and he roars in pain as his head knocks you away.',2.0,[[0,"redVoice('hurt');sample('impact-heavy-soft',{g:.9});sample('lum-gulp',{g:.5,rate:.7})"]]),
('9-maze-boss','hand-wind-up','One of his hands swells up, about to attack (a red ring marks where it will land).',0.9,[[0,"ctone([[0,90],[.7,240]],{type:'sawtooth',g:.035,vib:[7,12]})"]]),
('9-maze-boss','hand-rush-and-slam','The hand rushes over to its spot and slams down.',1.6,[[0,"sample('whoosh-medium-hard',{g:.8})"],[.16,"sample('impact-deep-hard',{g:1});noise(.5,180,.7,.35,'lowpass')"]]),
('9-maze-boss','red-monster-beaten','The last eye shuts: he roars, his hands drop and he sinks into his clouds.',4.0,[[0,"redVoice('roar')"],[.4,"sample('cinematic-slam-massive',{g:.8})"]]),
# --- Bolon (13n9: CC0 recordings, tools/bolon/sounds.py) and Lumbra (13oh: tools/lumbra/sounds.py) ---
('11-bolon','frying','Food frying in the pan.',4.0,[[0,"sample('bol-fry',{g:.8})"]]),
('11-bolon','laugh-1','Visitors laughing in the theme park.',2.5,[[0,"sample('bol-laugh1',{g:.8})"]]),
('11-bolon','laugh-2','Visitors laughing in the theme park.',2.5,[[0,"sample('bol-laugh2',{g:.8})"]]),
('11-bolon','cheer','The visitors cheer.',3.0,[[0,"sample('bol-cheer',{g:.8})"]]),
('11-bolon','bus-engine','The chiva bus that brings the visitors.',3.5,[[0,"sample('bol-engine',{g:.8})"]]),
('11-bolon','bus-horn','The chiva honks as it arrives.',1.5,[[0,"sample('bol-horn',{g:.8})"]]),
('11-bolon','squawk','A bird in the zoo.',1.5,[[0,"sample('bol-squawk',{g:.8})"]]),
('11-bolon','llama','The llama in the zoo.',1.5,[[0,"sample('bol-llama',{g:.8})"]]),
('11-bolon','monkey','The monkeys in the zoo.',2.0,[[0,"sample('bol-monkey',{g:.8})"]]),
('11-bolon','firework','A firework over the park after dark.',3.0,[[0,"sample('bol-boom1',{g:.8})"]]),
('12-lumbra','page-turn','A page of the pop-up book turns.',1.2,[[0,"magSnd('page',{})"]]),
('12-lumbra','book-opens','The pop-up book opens.',2.6,[[0,"magSnd('book-open',{})"]]),
('12-lumbra','wings','Lila flutters up to you.',1.2,[[0,"magSnd('flutter',{})"]]),
('12-lumbra','strike',"You strike the spark at a tower's brass door.",1.6,[[0,"magSnd('strike',{})"]]),
('12-lumbra','flame-catches',"A tower's flame catches.",2.6,[[0,"magSnd('ignite',{})"]]),
('12-lumbra','light-runs','The light runs from the tower to the Great Candle.',3.6,[[0,"magSnd('run',{})"]]),
('12-lumbra','chain','A chain of light snaps into place.',2.8,[[0,"magSnd('chain',{})"]]),
('12-lumbra','candle-people-cheer','The candle people cheer.',2.4,[[0,"magSnd('cheer',{})"]]),
('12-lumbra','flame-goes-out','A little flame goes out.',1.0,[[0,"magSnd('puff',{})"]]),
('12-lumbra','the-spark',"You get the Lamplighter's Spark.",1.8,[[0,"magSnd('spark',{})"]]),
('12-lumbra','star-shot','Your finger shoots starlight.',0.7,[[0,"magSnd('shot',{})"]]),
('12-lumbra','star-hits','A shot hits an enemy.',0.7,[[0,"magSnd('zap',{})"]]),
('12-lumbra','brew',"Zarza's cauldron: a potion is done.",2.6,[[0,"magSnd('brew',{})"]]),
('12-lumbra','drink','You drink a potion.',1.8,[[0,"magSnd('drink',{})"]]),
('12-lumbra','frog','The frog potion makes you hop.',0.9,[[0,"magSnd('frog',{})"]]),
('12-lumbra','toadstool','A pink toadstool throws you up.',1.0,[[0,"magSnd('boing',{})"]]),
('12-lumbra','cuckoo','The cuckoo in the Clock.',2.0,[[0,"magSnd('cuckoo',{})"]]),
('12-lumbra','gong',"The Snuffer's bell strikes the floor.",3.0,[[0,"magSnd('gong',{})"]]),
('12-lumbra','slam','His hand comes down.',1.4,[[0,"magSnd('slam',{})"]]),
('12-lumbra','sweep','His arm is about to sweep across the floor.',1.8,[[0,"magSnd('bos-sweep',{})"]]),
('12-lumbra','breath','He breathes in, then blows.',4.0,[[0,"magSnd('bos-breath',{})"]]),
('12-lumbra','bell-hit','You hit his bell.',1.2,[[0,"magSnd('hit-bell',{})"]]),
('12-lumbra','hat-off','His bell tips back.',1.6,[[0,"magSnd('hat',{})"]]),
('12-lumbra','pinch-out','You pinch out a chain of light.',1.0,[[0,"magSnd('pinch',{})"]]),
('12-lumbra','sunrise','The star goes up and the sun rises.',4.0,[[0,"magSnd('launch',{})"]]),
('12-lumbra','yawn','Somebody yawns.',2.0,[[0,"magSnd('yawn',{})"]]),
('12-lumbra','wish','You make a wish at the well.',2.2,[[0,"magSnd('wish',{})"]]),
('12-lumbra','enemy-sootling','Sootling: sees you, winds up, strikes, is hit, is beaten.',7.5,[[0,"magSnd('see-hollin',{})"],[1.6,"magSnd('wind-hollin',{})"],[2.8,"magSnd('hitgo-hollin',{})"],[4.2,"magSnd('hit-hollin',{})"],[5.2,"magSnd('die-hollin',{})"]]),
('12-lumbra','enemy-moon-moth','Moon moth: sees you, winds up, strikes, is hit, is beaten.',7.5,[[0,"magSnd('see-polilla',{})"],[1.6,"magSnd('wind-polilla',{})"],[2.8,"magSnd('hitgo-polilla',{})"],[4.2,"magSnd('hit-polilla',{})"],[5.2,"magSnd('die-polilla',{})"]]),
('12-lumbra','enemy-biting-book','Biting book: sees you, winds up, strikes, is hit, is beaten.',7.5,[[0,"magSnd('see-libro',{})"],[1.6,"magSnd('wind-libro',{})"],[2.8,"magSnd('hitgo-libro',{})"],[4.2,"magSnd('hit-libro',{})"],[5.2,"magSnd('die-libro',{})"]]),
('12-lumbra','enemy-don-nadie','Don nadie: sees you, winds up, strikes, is hit, is beaten.',7.5,[[0,"magSnd('see-nadie',{})"],[1.6,"magSnd('wind-nadie',{})"],[2.8,"magSnd('hitgo-nadie',{})"],[4.2,"magSnd('hit-nadie',{})"],[5.2,"magSnd('die-nadie',{})"]]),
('12-lumbra','enemy-gargoyle','Gargoyle: sees you, winds up, strikes, is hit, is beaten.',7.5,[[0,"magSnd('see-gargola',{})"],[1.6,"magSnd('wind-gargola',{})"],[2.8,"magSnd('hitgo-gargola',{})"],[4.2,"magSnd('hit-gargola',{})"],[5.2,"magSnd('die-gargola',{})"]]),
('12-lumbra','enemy-ceron','Ceron: sees you, winds up, strikes, is hit, is beaten.',7.5,[[0,"magSnd('see-ceron',{})"],[1.6,"magSnd('wind-ceron',{})"],[2.8,"magSnd('hitgo-ceron',{})"],[4.2,"magSnd('hit-ceron',{})"],[5.2,"magSnd('die-ceron',{})"]]),
('12-lumbra','farolito-snores','Farolito the dragon, fast asleep: in, and out.',5.4,[[0,"magSnd('drg-in',{})"],[2.4,"magSnd('drg-out',{})"]]),
('12-lumbra','farolito-sneezes','You tickled his nose.',4.4,[[0,"magSnd('drg-ah',{})"],[2.05,"magSnd('drg-choo',{})"]]),
('12-lumbra','farolito-barks','He is glad to see you.',2.0,[[0,"magSnd('drg-bark',{})"]]),
('12-lumbra','farolito-takes-off','You climb on, and off he goes.',3.2,[[0,"magSnd('drg-up',{})"],[1.3,"magSnd('drg-go',{})"]]),
('12-lumbra','farolito-candles','His candles catch, one after the other, and his tail last.',4.6,[[0,"for(let i=0;i<8;i++)sample('lum-ignite',{g:.26,rate:1.25+.07*i,dur:.6,at:i*.24});sample('lum-ignite',{g:.75,rate:.95,dur:2.2,at:2.2})"]]),
('12-lumbra','whistle-for-farolito','You whistle for him.',1.7,[[0,"magSnd('drg-whistle',{})"]]),
('12-lumbra','voice-lila','Lila talks.',3.0,[[0,"magVoice('lila',2.4)"]]),
('12-lumbra','voice-ambrosio','Ambrosio talks.',3.0,[[0,"magVoice('ambrosio',2.4)"]]),
('12-lumbra','voice-zarza','Madame Zarza talks.',3.0,[[0,"magVoice('zarza',2.4)"]]),
('12-lumbra','voice-musgo','Musgo the snail talks.',3.0,[[0,"magVoice('musgo',2.4)"]]),
('12-lumbra','voice-tinta','Doña Tinta, who whispers talks.',3.0,[[0,"magVoice('tinta',2.4)"]]),
('12-lumbra','voice-pendulo','Don Péndulo talks.',3.0,[[0,"magVoice('pendulo',2.4)"]]),
('12-lumbra','voice-cometa','Abuelo Cometa talks.',3.0,[[0,"magVoice('cometa',2.4)"]]),
('12-lumbra','voice-snuffer','The Snuffer talks.',3.0,[[0,"magVoice('apagador',2.4)"]]),
('12-lumbra','voice-candle-people','One of the candle people talks.',3.0,[[0,"magVoice('mecha',2.4)"]]),
('12-lumbra','voice-the-star','The star talks.',3.0,[[0,"magVoice('estrella',2.4)"]]),
('12-lumbra','music-book','Music: the pop-up book opens the story.',38.0,[[0,"{const U=MSC.book,N=mNotes('book'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-book2','Music: the book: then he came.',25.0,[[0,"{const U=MSC.book2,N=mNotes('book2'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-night','Music: lumbra by night, all four layers (each tower you light adds one).',58.0,[[0,"{const U=MSC.night,N=mNotes('night'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-day','Music: lumbra by day, after the story.',60.0,[[0,"{const U=MSC.day,N=mNotes('day'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-dread','Music: he comes up over the edge of the candle.',14.5,[[0,"{const U=MSC.dread,N=mNotes('dread'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-boss','Music: the fight with the Snuffer.',28.4,[[0,"{const U=MSC.boss,N=mNotes('boss'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-truth','Music: the truth, and the four chains.',50.5,[[0,"{const U=MSC.truth,N=mNotes('truth'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('12-lumbra','music-dawn','Music: the first morning in a hundred years, and Farolito.',75.5,[[0,"{const U=MSC.dawn,N=mNotes('dawn'),sp=60/U.bpm,g=actx.createGain();g.gain.value=U.vol||1.4;g.connect(musGain);const w=actx.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N)mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}"]]),
('13-weather','rain','Rain (soft; a drizzle is quieter still).',14.0,[[0,"sample('wx-rain',{})"]]),
('13-weather','downpour','A storm: this lies over the rain.',12.0,[[0,"sample('wx-pour',{})"]]),
('13-weather','thunder-close-1','Thunder close by.',6.6,[[0,"sample('wx-thunder1',{})"]]),
('13-weather','thunder-close-2','Thunder close by, many strokes.',9.6,[[0,"sample('wx-thunder2',{})"]]),
('13-weather','thunder-far-1','Thunder far off.',7.2,[[0,"sample('wx-thunder3',{})"]]),
('13-weather','thunder-far-2','Thunder far off, deeper.',7.2,[[0,"sample('wx-thunder4',{})"]]),
('13-weather','wind','Wind.',11.0,[[0,"sample('wx-wind',{})"]]),
('13-weather','steps-in-snow','Walking in snow.',3.2,[[0,"[0,1,2,3,1,0].forEach((k,i)=>sample('wx-snow'+(k+1),{at:i*.5}))"]]),
]

# ---- the game's small sounds: read from the tables in src/js (cues({/*cues*/ … /*end*/}), 10c-cues.js), so this list is never out of date ----
import glob,os,re
_R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','js')
_F=[('1-in-general','10c-cues'),('2-menus-and-building','10d-cues-menus'),('3-hands-body-talk','10d-cues-hands'),('4-planets','13g0-cues-planets'),('5-fights-and-the-city','10d-cues-fights')]
def cues():
  """(folder, file, when it plays, seconds, steps, part)"""
  out=[];seen=set();fs=[(d,os.path.join(_R,f+'.js')) for d,f in _F]
  fs+=[('2-menus-and-building',f) for f in sorted(glob.glob(_R+'/*.js')) if os.path.basename(f)[:-3] not in [x[1] for x in _F]]
  for d,f in fs:
    for t in re.findall(r'/\*cues\*/(.*?)/\*end\*/',open(f,encoding='utf8').read(),re.S):
      part=''
      for l in t.split('\n'):
        m=re.match(r"\s*/\* ?-+ (.*?) ?-+ ?\*/",l)
        if m:part=m[1].strip();continue
        for k,c in re.findall(r"(?:^|,)\s*'?([\w-]+)'?:'[^']*',?(?:\s*/\*\s*(.*?)\s*\*/)?",l):
          if k in seen:continue
          seen.add(k);n=re.sub(r'([a-z0-9])([A-Z])',r'\1-\2',k).lower();out.append((d,n,c or n.replace('-',' '),3.6,[[0,f"delete CUET['{k}'];cue('{k}')"]],part))
  return out
_old=re.compile(r"(?<![.\w])(tone|ctone|noise|sfx)\(")
CAT=[c for c in CAT if c[4] is None or not (_old.search(str(c[4])) or int(c[0].split('-')[0])<6 and "sample('" in str(c[4]))]
_K={'1-moving-around':'3-hands-body-talk','2-gathering':'3-hands-body-talk','3-crafting-and-building':'2-menus-and-building','4-progress-and-menus':'2-menus-and-building','5-talking':'3-hands-body-talk'}
CAT=cues()+[(_K.get(c[0],c[0]),)+tuple(c[1:]) for c in CAT]
CAT.sort(key=lambda c:int(c[0].split('-')[0]))
TITLES={'1-in-general':'In general','2-menus-and-building':'Menus and building','3-hands-body-talk':'Hands, body and talk','4-planets':'The planets','5-fights-and-the-city':'Fights, the city, Mecharis, Inkwell and Pip','7-porthole-squeeze':'Through the porthole','9-maze-boss':'Purple monsters and the Red Monster'}
