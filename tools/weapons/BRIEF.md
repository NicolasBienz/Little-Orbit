# Melee weapons: one system, three sessions

The user's words: "Add a lot of different melee weapons with different attacks each. add nunchucks, a mangual, different types of longsword, different types of katanas, boxing gloves, dual daggers, taser, mace, heavy battle hammer, throwable kunais, throwable ninja stars, a pencil, a whip, brass knuckles, poleaxe,
a scythe like the one death uses, a cartoon bat with cartoonish animations. weapons need different attack speeds, different animations with high detail. weapon models need high detail too." (mangual = flail, a spiked ball on a chain.)

Read first: CLAUDE.md (short) and the file of your topic in notes/, tools/worlds/RULES.md (the user's rules, git, code size, speed, how a finished piece is reported: all of it counts here too), tools/items/README.md (a test browser that stays open), then 12c (swings, `meleeHit`), 12s2 (`littleHeld`, `lhSwing`, `lhMake`),
13zx-toolswing (`SWT`: strikes as tracks of keys), 12m (first-person hands), 13zx-tools*.js (`TGL`, `tkModel`: tools in looks, their drawing kit and icons), 12 (`INV`, `RECIPES`, `HOT_TOOLS`), 12v4 (`CRAFT_SEC`, `CRAFT_STAT`), 13f1 (hits with knock-back, words, the target tick).

## Who makes what

| session | files | weapons |
|---|---|---|
| **W1 blades** (branch claude/weapons-blades, session_019CYbhSZtYaF9jtGHkaGwHS) | `13zx-weapons.js` = the engine `WPN`, `13zx-weapons-a*.js` | longswords: knight's sword, claymore, flamberge, estoc · katanas: classic, nodachi, red oni blade, long and short pair · dual daggers · scythe · poleaxe |
| **W2 heavy** (branch claude/world-inkwell-cases, session_019CYbhTx5ouazfuw3f1CDdY) | `13zx-weapons-b*.js` | mace · heavy battle hammer · boxing gloves · brass knuckles · cartoon bat · pencil |
| **W3 chains and throws** (branch claude/world-mining-deep, session_019CYbhU4RZZAykjutK29utZ) | `13zx-weapons-c*.js` | nunchucks · mangual · whip · taser · kunais · ninja stars |

W1 pushes the engine with two finished weapons (knight's sword: two hands on one handle; dual daggers: one in each hand) within its first 40 minutes and tells W2 and W3 and the lead. W2 and W3 draw their models first (that takes a while anyway) and write their attacks in the format below; as soon as the engine is there they merge it
(`git fetch origin claude/weapons-blades && git merge FETCH_HEAD`) and bring them to life. What the engine lacks for a weapon (chain, whip, thrown things, electric arcs) its session adds in its own file through the engine's hooks; changes to the engine itself: small ones do yourself and tell W1, big ones ask W1.

## What the player gets

- Left click = the next stroke of the combo (2 to 5 different ones that flow into each other; clicking early is remembered). Left button held = the heavy attack, charged while you hold (you see and hear it charge). Click in the air = its air attack. Click while running = its dash attack. Every weapon has its own of each: other moves, other times, other hits.
  Never the right button (that is always "use"). A stroke starts within 60 ms of the click; the blow lands early in it and the rest can be cut short by the next one or by a jump.
- Speeds really differ: daggers and knuckles 4-5 blows a second, katanas 2.5, longswords 1.7, claymore and scythe 1, battle hammer .7. Damage the other way round, so all are worth using: about 5-6 damage a second for one you craft early, 9-10 for the rare ones (an axe swing is 2 damage a second). Each has one thing only it can do (table below).
- It hits everything its edge passes, each enemy once a stroke; knocks back, lifts, stuns. It feels like a hit: the stroke stops for 40-90 ms, the enemy is pushed, sparks or stars fly, a comic word now and then, the view jolts, a sound with weight. A miss goes through with a whoosh. Against walls: sparks and a bounce.
- Third person and first person are both made with care (the user plays both). Little is a rubber-hose cartoon: wind-up, stretch, smear, squash, overshoot; his whole body does it, feet too (a step into the blow). Both hands always sit on the handle (or each on its own weapon); nothing goes through his head or body. How he carries it when he stands, walks and runs is part of it
  (scythe over the shoulder, katana at the hip with a hand on it, bat twirling now and then...).
- Models: high detail and readable, at least the level of the newest tools (13zx-tools*), drawn in code: bevelled edges, fullers, wrapped grips you can count the turns of, tassels, rivets, engraving, dents, wood grain, with ink; near and far version (near under about 9,000 triangles, far under 900), few draws. Parts that dangle or turn really do (chain, tassel, ribbon, spring).
- Damage, attacks a second and reach stand as numbers in the crafting menu (`CRAFT_STAT`), no descriptions (the user's rule). They get a section of their own there: Weapons. You craft them from materials the player really has (wood, iron, copper, gold, crystal, star metal...), nothing is free; the better ones ask for more and open with the first landing in the War Zone
  or the Maze (`been('sparta')`, `been('maze')`); kunais and stars are made ten at a time and can be picked up again where they stick. Icons are pictures `images/ic_*.webp` of the real models (tools/nature/icons.py or the tools' own icon maker), a few KB each.
- A weapon is an inventory key like the tools (`profile.res[key]`, `HOT_TOOLS`), at most one of each except the thrown ones. Its look must reach friends as the tools' do (`st.held`, `st.swing`). Creative mode: free.

## What only it can do (starting points; make them better)

- knight's sword: right cut, left cut, overhead; hold: a full spin · claymore: slow wide sweeps that push three back; hold: a leap and a cleave that cracks the floor · flamberge: sets alight for 3 s · estoc: quick thrusts, long reach, goes through two in a line; hold: a flurry
- classic katana: hold = sheathed, then a dash of 5 m through everyone, the cuts show a moment later · nodachi: very long crescents · oni blade: each hit in a row makes it faster, up to twice · long and short pair: a dance of six
- daggers: from behind three times the damage; hold: a leap with a twirl · scythe: reaps in a half circle and pulls them in; hold: a whole circle, wisps of ghosts; a beaten enemy gives a little health · poleaxe: chop, hook (trips), thrust, the longest reach
- mace: breaks armour and shields, stuns · battle hammer: the ground shakes, a wave knocks over all around; hold: over the head, stars · boxing gloves: jab, cross, hook, uppercut that sends them up; hold: a glove on a spring that shoots out · brass knuckles: the fastest; hold: one great swing with a long wind-up, KO
- cartoon bat: BONK, they squash flat like an accordion and wobble back up; hold: a home run, they fly off into the sky with a twinkle, crowd noise · pencil: stabs, and strokes that stay in the air as drawn lines that hurt; the rubber end wipes a spit or a shot away; hold: scribbles a spiky ball and throws it
- nunchucks: the fastest dance, real chain; hold: a whirl in front of him that sends shots back · mangual: hold to whirl it up over his head, let go = the ball flies out on its chain and wraps round a shield · whip: 6 m, the tip cracks and hits double; hold: pulls a small enemy to you, or you to a big one
- taser: crackling blue arcs jump to those near by, 2 s of cartoon shaking (you see their skeleton for a frame); hold: shoots two darts on wires, 6 m · kunais: thrown fast and straight, stick; hold: three at once, or one with a paper tag that goes off · ninja stars: curve, bounce once off a wall; hold: a big star that comes back

## The engine (W1): the shape everybody writes to

    WPN.add('ksword', {n:'Knight\'s sword', hands:'two'|'one'|'pair'|'fists', need:{iron:12,wood:4}, from:null|'sparta'|'maze', dmg, rate, reach,       // the three numbers shown
      model(K,near) or make(near) → group: grip at the origin, +y along the handle to the head, +x the way the edge faces (as in 12s2; for a pair and fists: one for the right hand, mirrored or a second one for the left)
      carry:{tp, fp, walk, run},                       // how he holds it when nothing happens
      combo:[A,B,C], heavy:{charge:.5, max:1.2, ...H}, air:J, dash:D, hooks… })
    an attack: {d: seconds, hit:[{t, dmg:×, reach, arc: degrees, kb: metres a second, up, stun, each}], tp:[[0,'carry'],[.12,KEY,ease],[.20,KEY,ein],…], fp:[…], body, fx(t,out,ctx), whoosh, sound, step: metres he steps into it, cancel: from when the next may start}
    KEY: where the right hand is and how the tool points (sk/vk keys as in 12c and 12s2), the left hand (on the handle, on its own weapon, or free for balance), and what the body does: twist, lean, crouch, hop, turn

- Hits go to everything on `ENEMIES` (see 13f1's header: `aim`, `test`, `hit({dmg,p,dir,melee,kb,stun,up,spot})`), and to the Red Monster's eyes through `bossMelee(true)` (one blow shuts an eye, only from hand's reach: thrown things and the whip's tip bounce off his eyes). W1 makes knock-back, stun and lift work for all enemies there are:
  War Zone soldiers and beasts (13f*), the purple monsters (13h1, 13h7) and the mini bosses another session is making now (`MBS`, claude/items-creatures), Lumbra's foes (13oa), Atlantis' giants (13m6), or are quietly ignored. Trees and boulders: a blade bounces, only axe and pickaxe fell and mine.
- It costs stamina (`needSwing`), light strokes little, heavy ones more; `buffMul('dmg')` counts. Swimming, sitting, in the rocket, in a panel: no strokes, as with the axe. On Bolon's ground (snack) and with an open build menu nothing changes.
- Test tools for all three in `tools/weapons/`: a film strip of a stroke from the side, from the front and in first person on a plain ground (see tools/headless and tools/lead/strip.js), a dummy to hit that writes down damage, times and pushes, and a check that prints damage a second for every weapon. Look at every stroke yourself, frame by frame, before you call it done.

## Order

1. Models and the basic combo of each. 2. Heavy, air, dash. 3. The special things, sounds, icons, recipes. 4. Fight with each for a few minutes in the Maze and the War Zone (tools/worlds/go.js) as a player (DEV=0 copy too), and make what feels weak better. Save (`sh tools/items/save.sh "..."`) after every weapon.
Room: W1 about 130 KB of source, W2 and W3 about 90 KB each. Report to the lead (`session_019CYbhQqrRaGYzTB4W2g7ia`, send_message) whenever a piece is ready to merge: commit, what's in it, what you checked and what not.
