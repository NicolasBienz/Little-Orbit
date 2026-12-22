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
('1-moving-around','door-open','A door swings open.',0.5,[[0,"tone(340,210,.28,'sawtooth',.04);noise(.2,1800,2,.06,'bandpass')"]]),
('1-moving-around','door-close','A door shuts.',0.4,[[0,"noise(.12,450,1,.35);tone(120,70,.14,'sine',.3,.02)"]]),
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
('2-gathering','rock-shatters','The last hit: the rock splits apart.',0.8,[[0,"tone(160,60,.45,'sawtooth',.05);noise(.6,700,.8,.4,'lowpass');noise(.15,3200,1,.25,'highpass')"]]),
('2-gathering','leaves-rustle','You brush through leaves / pick up leaves.',0.6,[[0,"sfx('leaf')"]]),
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
('6-rocket','engine-bird-chirps','The engine bird chirps (when you feed it birdseed).',0.3,[[0,"tone(2300,3100,.05,'sine',.05);tone(2600,3400,.05,'sine',.05,.08)"]]),
('6-rocket','engine-ostrich-run','The engine ostrich starting to run on its wheel: a startled honk, claws scrambling for grip, its footfalls and the wheel spinning up, the engine catching underneath.',3.6,[[t-3.9,c] for t,c in OSTRICH_RUN(4.2)]),
('6-rocket','engine-feeding-and-test-run','Feeding the engine: the hatch opens, seed pours in, the bird wakes, pecks, puts its goggles on and the engine fires up for a test.',8.0,
  [[0,"noise(.3,900,1,.08,'bandpass')"],[1.5,"noise(.6,3000,1,.05,'highpass')"],[1.6,"engineChirp()"]]+[[2.1+(i+.37)/4.3,"noise(.05,4000,1,.06,'highpass')"] for i in range(6)]+[[3.6,"engineChirp(.05)"]]+OSTRICH_RUN(4.2)),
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
('9-maze-boss','red-monster-roar','The Red Monster roars: when he wakes as you walk into his hall, and now and then in the fight.',2.7,[[0,"bossRoar(1)"]]),
('9-maze-boss','eye-shut','You hit one of his eyes: it shuts for good and he roars in pain as his head knocks you away.',2.0,[[0,"bossRoar(.6);tone(620,180,.25,'square',.07);noise(.18,1400,1,.16,'bandpass');sample('impact-heavy-soft',{g:.9})"]]),
('9-maze-boss','hand-wind-up','One of his hands swells up, about to attack (a red ring marks where it will land).',0.9,[[0,"ctone([[0,90],[.7,240]],{type:'sawtooth',g:.035,vib:[7,12]})"]]),
('9-maze-boss','hand-rush-and-slam','The hand rushes over to its spot and slams down.',1.6,[[0,"sample('whoosh-medium-hard',{g:.8})"],[.16,"sample('impact-deep-hard',{g:1});noise(.5,180,.7,.35,'lowpass')"]]),
('9-maze-boss','red-monster-beaten','The last eye shuts: he roars, his hands drop and he sinks into his clouds.',4.0,[[0,"bossRoar(1)"],[.4,"sample('cinematic-slam-massive',{g:.8})"]]),
]
