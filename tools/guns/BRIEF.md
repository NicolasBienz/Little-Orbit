# Firearms: one system, five sessions

The user's words: "add a bunch of different fire arms, lmg's, marksman rifles, sniper rifles, bazookas, pistols, shotguns, submachineguns, automatic rifles. Put a lot of different models for each, all highly detailed with their own animations, also highly detailed"

Read first: CLAUDE.md (short) and the file of your topic in notes/, tools/worlds/RULES.md (the user's rules, git, code size, speed, how a finished piece is reported: all of it counts here too), tools/items/README.md (a test browser that stays open), then 12y (the finger gun, `ENEMIES`), 13f1 (the War Zone's water weapons: hits with `aim`, `test`,
`hit({dmg,p,dir,k,spot,kb})`, first and third person, `st.wz`), 12s2 (`littleHeld`), 12s1 (`laReach`: where an arm can go), 12m (first-person hands, `vmRenderPass`), 12z4 (how the hands are drawn big), 13zx-tools*.js (`TGL`: tools in looks, icons), 12 (`INV`, `RECIPES`, `HOT_TOOLS`), 12v4 (`CRAFT_SEC`, `CRAFT_STAT`), 06b (`KB_ACTIONS`).
Melee weapons are being made at the same time (tools/weapons/BRIEF.md, `WPN`, session_019CYbhSZtYaF9jtGHkaGwHS): both hook into the same places (hotbar, `littleHeld`, left click), so talk to each other.

## The style

A 1930s rubber-hose cartoon: fat, slightly oversized shapes with an ink line, but every mechanism is right and visible: you see how each one works. Guns stretch and squash when they fire, barrels bulge as the shot goes through, muzzle flashes are inked stars and puffs, smoke rings, empty cases that hop and tinkle, a curl of smoke he blows away.
Cartoon fighting only: beaten enemies topple, spin, see stars, as now. No blood, no wounds. All names are our own: no real makers, model numbers or logos on them.
People, animals, companions and other players can never be hurt: shots do nothing to them (they may duck: every shot calls the functions in `GUN.heard(p)`).

## Who makes what

| session | files | guns |
|---|---|---|
| **G1 engine** (branch claude/items-magic, session_019CYbhT54UGWMvE3RqpDyCm) | `13zx-guns.js` engine `GUN`, `13zx-guns-kit.js` drawing kit and hands, `13zx-guns-a*.js` | 8 pistols: long-barrelled cowboy revolver (hold the click: fans the hammer), detective's snub nose, big old .45, broom handle loaded from a clip, toggle lock, modern one with a light, hand cannon, a two-barrelled one from the sleeve |
| **G2 fast** (claude/items-bath, session_019CYbhPNXMEQydejWZpzdHk) | `13zx-guns-b*.js` | 7 submachine guns: gangster's with the drum and violin case, plumber's pipe with the magazine at the side, folding stock, trench burp gun, tiny machine pistol, top loader in space-age shape, modern compact · 7 automatic rifles: curved magazine and wood, modern black with rails, short bullpup, the first of its kind, heavy battle rifle, trench automatic with bipod, space rifle with a round counter |
| **G3 far and near** (claude/world-atlantis, session_019CYbhSNA6kWAJJmL3cwHn1) | `13zx-guns-c*.js` | 7 shotguns: double barrel, sawn-off, pump, lever, drum automatic, blunderbuss (shoots whatever), modern semi-automatic · 6 marksman rifles: western lever rifle, the one that goes "ping", long thin eastern one, modern with scope, bullpup, old one with a scope at the side · 6 sniper rifles: wooden bolt action, huge heavy one with bipod and brake, silent one, long musket with a brass telescope and ramrod, straight pull, single shot for one giant round |
| **G4 big** (claude/items-city, session_019CYbhPVkvcnWSAbobcxe7n) | `13zx-guns-d*.js` | 6 light machine guns: pan on top, belt from a box, magazine on top, buzz saw, old one with the water jacket, six turning barrels with a pack on his back · 7 bazookas: classic tube loaded from behind, pointed rocket in front, four barrels, one you steer (its screen shows the rocket's view), revolving launcher that lobs, single use, one with a shark's mouth whose rocket has a face |
| **War Zone** (claude/items-sparta-maze, session_019CYbhTjF9AjH8GcBTRbMge) | `13f10*.js` | the Armory in the camp (racks with the real models, dealer, shooting range with pop-up targets where every gun may be tried free of charge), what opens at which rank, how soldiers, shields, beasts and engines of war take bullets and rockets, ammunition they drop; a weapon cabinet and targets as things for your own house |

Order for G1: within the first 40 minutes push the kit, the hands and the engine with two finished guns (the cowboy revolver: one hand, rounds one by one; the big .45: magazine and slide) and tell G2-G4 and the lead. The others draw their models first (own small copy of what's missing in the kit, merged later) and write their tracks in the format below;
then merge it (`git fetch origin claude/items-magic && git merge FETCH_HEAD`). Small changes to the engine: do them yourself and tell G1; big ones: ask.

## What the player gets

- A gun is an inventory thing like the tools (`profile.res[key]`, hotbar). Left click fires (held: automatic ones go on). Right click uses what's in front of you, as always; when there's nothing to use, holding it aims: over the sights, or through a real scope (round picture with its cross, breath sways it, mouse wheel zooms, Shift holds the breath). R reloads (`KB_ACTIONS`, section walk; on Lumbra R stays the spell book:
  there clicking on empty reloads), an empty one reloads by itself at the next click. Running lowers it. Jumping, sliding along walls and stairs work with it. Swimming, sitting, in the rocket, in a panel: put away.
- Every gun feels different: its own kick (up, sideways, back into the shoulder, how fast it settles; a pattern you can learn, not chance), spread when walking and jumping, rate, magazine, reload time, sound. The shot leaves within one frame of the click. Hits: a mark at the crosshair (white, bigger for the head: double damage, another when beaten), dust, sparks, chips of the right colour, a small hole that fades, cans that fly,
  bottles that burst; tracers you can see; damage falls with distance. Snipers go through several in a row. Rockets: smoke trail, a comic explosion with a word, knock-back in a circle, your own rocket throws you up (rocket jump, 15 damage).
- Animations of its own for each gun, all of them made by hand: taking it out, putting it away, standing (breathing, fidgeting), walking, running, aiming, firing (slide, bolt, cylinder, belt, barrels, dust cover: everything that moves really moves), last shot (the slide stays back), reloading with rounds left and from empty (two different ones), and a look at it from all sides
  (hold R). Reloading is where they get their character: rounds thumbed in one by one, a drum slapped, a magazine thrown and caught, a belt laid in and the lid banged shut, a barrel broken open and two shells hopping out, a ramrod, a rocket pushed in from behind, a bolt worked with two fingers, a kick with the foot, a mistake he makes now and then. 2-4 seconds for small ones, up to 6 for the biggest;
  a jump, a stroke or another slot breaks it off, one by one ones can be fired in between.
- First person and third person both, from the same script. In first person the hands matter most: big white cartoon gloves whose fingers really close round grip, trigger, magazine and bolt. In third person his whole body does it: stance, shoulder into the kick, leaning with the heavy ones, feet that slide back with a bazooka; both hands stay on the gun; nothing goes through his head or body. On the back or at the hip when he runs far.
  Friends see it (`st.held`, `st.gunfire`).
- Models: what a player looks at for hours from 30 cm. Barrels with a real hole, chambers, screws, pins, serrations, checkering, ribs, engraving, wood with grain and worn edges, brass, cloth and leather slings, rounds you see in the magazine or belt (as many as are left), sights that work. Near up to 14,000 triangles, held by others and on racks under 2,500, far under 500; at most 8 draws near, 2 far. Drawn in code with the kit, no textures but one small shared one.
- Getting them: nothing is free in normal play (the user's rule). A section Firearms in the crafting menu, by class (materials, `craftLocked` until the War Zone's rank is reached), and the Armory sells them for credits. Prices from about ₵600 for the snub nose to ₵60,000 for the six barrels. Six kinds of ammunition: light, shells, rifle, heavy, belts, rockets: made by the dozen from iron, copper and coal or bought, cheap enough to shoot a lot,
  dear enough that aiming pays; enemies drop some. Creative: all free, endless rounds. Under a gun stand numbers only: damage, shots a second, magazine, reload time, reach (`CRAFT_STAT`), no descriptions.
- Damage: an axe swing is 2, a drop from the finger gun 1; look up what soldiers, purple monsters and the champion can take. Starting points for damage a second while firing: pistols 6, submachine guns 9, automatic rifles 10, shotguns 12 close up and 2 far, marksman 8, snipers 14 a shot (28 on the head), machine guns 12 but you walk slowly, bazookas 16 in 3.5 m. The water weapons keep their worth: they need no ammunition.
  The Red Monster's eyes can only be destroyed by hand weapons from close up: bullets make his lids snap shut and bounce off; the purple ones in his hall can be shot like any.

## The engine (G1): the shape everybody writes to

    GUN.add('snub', {n:'Snub nose', cls:'pistol', need:{iron:8,wood:2}, price:600, rank:1,
      dmg, rate (a second), auto:0|1|3 (burst), mag, ammo:'light'|'shells'|'rifle'|'heavy'|'belt'|'rocket', load:'mag'|'one'|'clip'|'belt'|'rocket', reach:[full to, half at], pellets, pierce, spread:{hip,aim,move}, kick:{up,side,back,settle,pattern}, aim:{fov,scope}, slow (how much walking slows),
      make(K) → {body, slide, hammer, cyl, mag, bolt, …}: each part with its own pivot; K.at('muzzle'|'eject'|'grip'|'fore'|'sight'|'stock'|'mag'|…, x,y,z, direction). Grip at the origin, +z the way it shoots, +y up, metres,
      hold:{fp, tp, aim, walk, run, back},
      fire, last, reload, empty, draw, away, look, idle: TRACKS, snd:{…} })
    a track: {d: seconds, k:{gun:[[t,POSE,ease],…], R:[[t,'grip'|'mag'|'bolt'|[x,y,z…],HAND,ease],…], L:[…], slide:[[t,.03],…], mag:[…], body:[…]}, ev:[[t,'magout'],[t,'magin'],[t,'case'],[t,'click'],[t,fn]]}
    R and L = where each hand is (on a point of the gun or of a part, then it moves with it, or free) and HAND = the shape of its fingers: 'grip','trigger','pinch','palm','two','flat','fist','thumb','open' (blended). body = what he does in third person: twist, lean, crouch, step, head.

- One script runs both views; other players' guns run it from the start time in `st`. Everything by the game's clock, exact at any frame rate; the number of rounds changes at the event (magin), so breaking off early gives nothing.
- Nothing is made, compiled or fetched at the moment you draw or fire: shapes a few ms a frame ahead of time (what's in the hotbar first), pools for tracers, cases, holes, puffs, explosions (instanced: all the shooting on the screen costs at most 6 draws). `frame` cost under .4 ms with one gun out.
- Sounds: real recordings (CC0 only, from hosts the network allows, source and licence noted in tools/guns/sounds.md; the user hates beeps for real things): a shot = crack + body + tail of the place (room, open air, cave), mechanics by themselves (bolt, magazine in and out, slide, hammer, belt, shell, case on stone/wood). 64 kbps mono mp3, all guns together under 900 KB. Shots no louder than the axe and thunder.
- Test tools in `tools/guns/`: a strip of any track in both views (see tools/lead/strip.js), a rack picture of all guns of a class side and three-quarter, a dummy that writes down damage, times and recoil, a check that no hand is more than 1 cm off its point and nothing goes through his head. Look at every animation yourself, frame by frame, before you call it done.

## How to work

1. Models of all, then hold, fire and reload of each, then the rest (from empty, look, idle, run), sounds, icons (`images/ic_*.webp`, pictures of the real models, 3-5 KB each), recipes. Save after every gun (`sh tools/items/save.sh "..."`; it leaves game.js out).
2. Each gun ends with a play: ten minutes of shooting in the War Zone and the Maze (tools/worlds/go.js) in both views, also in the player's version (DEV=0). What feels weak gets better.
Room in source: G1 130 KB, G2 110 KB, G3 130 KB, G4 100 KB, War Zone 60 KB. Report to the lead (`session_019CYbhQqrRaGYzTB4W2g7ia`, send_message) whenever a piece is ready to merge: commit, what's in it, what you checked and what not. Never edit CLAUDE.md, never update the artifact, never push to main.
