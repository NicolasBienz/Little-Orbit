# Melee weapons: making and testing one

The engine and its manual: the header of `src/js/13zx-weapons-0.js`. Finished examples: `src/js/13zx-weapons-a1.js` (two hands on one handle; one in each hand).

    sh tools/items/up.sh reload
    for f in tools/worlds/go.js tools/weapons/strip.js tools/weapons/dummy.js; do sh tools/items/r.sh file $f; done
    sh tools/items/pic.sh 'WMODEL("ksword")' /tmp/m.jpg        # the model, triangles and draws ({near:0} the far one, {side:1} the left of a pair)
    sh tools/items/pic.sh 'WPOSE("ksword")' /tmp/p.jpg         # carried: standing, walking, running, five sides and first person
    sh tools/weapons/look.sh ksword /tmp                       # /tmp/ksword-<stroke>.jpg: film strips, two sides and first person
    sh tools/items/r.sh eval 'GOTO("home")'; sh tools/items/r.sh eval 'SPOT()'
    sh tools/items/r.sh eval 'KINDS("ksword")'                 # what each stroke hits, when, how far he moves
    sh tools/items/r.sh eval 'DPSALL()'                        # damage and blows a second of every weapon
    sh tools/items/r.sh eval 'GOTO("maze",{fresh:1})'; sh tools/items/r.sh eval 'WFIGHT("ksword",{secs:15,heavy:1,jump:1})'
    War Zone: GOTO("sparta",{fresh:1}), load tools/worlds/sparta/war.js, then WGO();WSQ(["hop","lite","cap","swd","fat"],4);WFIGHT(...)

Without a rebuild (a few seconds): `sh tools/weapons/hot.sh src/js/13zx-weapons-c1.js`, then the pictures again.

Icon: a row in `tools/nature/icons.py` (rx, ry, turn), load `tools/nature/held.js`, `python3 tools/nature/icons.py /tmp/ic.jpg icons ksword`, then rebuild.

What we learned: `d` on the key where the blow lands (or the blade slaps with its flat); keep the fists `out` at least .25 and off the head above `up` .8; more than .5 out is a stretched arm; a stroke reads when it winds up past 110 degrees and goes through past 100 on the other side.

A stroke against the real enemies, on film: load `tools/weapons/world.js`, land on the Maze or the War Zone, then `sh tools/items/pic.sh "WFILM('taser','heavy',{to:1.4,m:3.2})" /tmp/a.jpg` (its header has the options). Sounds of the taser and the whip: `python3 tools/weapons/sounds.py`.

Two traps: `GOTO("maze",{fresh:1})` keeps the monsters you beat, so reload the page before each long fight there. Some hundred drawn frames in one call choke the test browser whatever the weapon: draw every sixth or none.

## Aim, real enemies, the rack at home

    tools/weapons/high.js   HIGH(id,{tp:1}) which strokes reach a dummy at each height you look at · WALLHIT(id,{n:8}) monsters running on the Maze's walls · VS(id, E=>yes, {secs,walk:1,tp:1}) a real fight: strokes, blows, damage, KOs
                            (soldiers: E=>E.E&&!E.E.dead with walk:1, they step back · a mini boss in its own room: E=>E.grp===boss)
    tools/weapons/rack.js   RACK() all racks and stands on the test lot, filled (after tools/items/lot.js) · RACKSEE()
    tools/weapons/looks.js  LKS([ids]) a sheet of all looks of a weapon (13zx-weapons-l0-looks.js is their manual)

## First person, the hit, the way there
- `WFPS('scythe',{asp:1.6})` (strip.js) = every stroke in first person on one sheet; `WOFF` afterwards = how long the weapon was out of the picture (a whirl round him up to .11 s is fine).
- What a hit looks and sounds like: one table, `WPN.FEEL` in 13zx-weapons-d-feel.js, by kind of weapon; `WPN.MAT` = what armour, stone, bone and wood add. See it against real soldiers: `WFILM('claymore','c0',{roles:['swd'],hp:60})` (world.js).
- The way there: from the start boxing gloves and the cartoon bat (leaves, wood) · with iron, from the mines or from beaten soldiers, the ten plain ones · after landing on the War Zone or the Maze theirs (gold, crystals) · the four strongest (poleaxe, battle hammer, scythe, brass knuckles) want three star metals each: the Champion (3), the Red Monster (8), Lumbra's story (9 in all), the Maze's chests (above ground 5 / 22 / 75 % by kind of chest).
  Measured in the War Zone alone (stand-in player × 1.4 for a person): 3 star metals after 0:38, 6 after 2:28, 9 after 3:16, 12 after about 4 hours (estimated), so one of the four every hour or so. The Maze alone isn't measured: its player got stuck at depth 5 and at the door of a hall (see tools/lead/OPEN.md).

## Fights
- `PBOT('gloves',{ko:10,guard:.6})` (player.js, in the DEV=0 copy) = a middling player with real health: seconds, damage taken, parries, loot. War Zone near the landing: gloves 24-44 s for ten soldiers, 56-110 damage taken; knight's sword 25-31 s.
- The guard: 13zx-weapons-d-guard.js (header = manual).
- Loudness: `sh tools/items/r.sh file tools/weapons/loud.js > calls.json`, then `python3 tools/weapons/loud.py calls.json`. Whooshes -44 to -26, hits -35 to -23 dB(A).
- The guard against any enemy: guard.js `GTEST(name,()=>E,{secs,d})` = without, block, parry. The training dummy at home (13zy-training): train.js `TRAIN(); TRAINT(1,'parry')`.
- A new game played by hand, timed: `python3 tools/worlds/new/play.py 8766 240 out.txt` (real presses; no opening, flights or rocket repairs: add those), `grep MADE out.txt`.
