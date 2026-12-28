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
- The way there: from the start boxing gloves and the cartoon bat (leaves, wood) · with iron, from the mines or from beaten soldiers, the ten plain ones · after landing on the War Zone or the Maze theirs (gold, crystals) · the four strongest (poleaxe, battle hammer, scythe, brass knuckles) want three star metals each: the Champion (3), the Red Monster (8), Lumbra's story (9 in all), the Maze's chests (one counter above and below, `MZRN.luck` in 13h5).
  Measured in the War Zone alone (stand-in player × 1.4 for a person): 3 star metals after 0:38, 6 after 2:28, 9 after 3:16, 12 after about 4 hours (estimated), so one of the four every hour or so. The Maze (28 Dec, tools/worlds/maze/loot.js `LTPACE`, rolled 3000 times over the chests a middling stand-in opened, 25 plain, 8 good, 9 great an hour of a person's play, Depths 1 to 4): the first special thing after 30 minutes, then one every 50 (37 to 66), three star metals after 3:04 (2:38 to 3:32); before: never. Above ground about the same, with an estimated 19 chests an hour (before: one every 3 to 8 minutes).

## Fights
- `PBOT('gloves',{ko:10,guard:.6})` (player.js, in the DEV=0 copy) = a middling player with real health: seconds, damage taken, parries, loot. War Zone near the landing: gloves 24-44 s for ten soldiers, 56-110 damage taken; knight's sword 25-31 s.
- The guard: 13zx-weapons-d-guard.js (header = manual).
- Loudness: `sh tools/items/r.sh file tools/weapons/loud.js > calls.json`, then `python3 tools/weapons/loud.py calls.json`. Whooshes -44 to -26, hits -35 to -23 dB(A).
- The guard against any enemy: guard.js `GTEST(name,()=>E,{secs,d})` = without, block, parry. The training dummy at home (13zy-training): train.js `TRAIN(); TRAINT(1,'parry')`.
- A new game played by hand, timed: `python3 tools/worlds/new/play.py 8766 240 out.txt` (real presses; no opening, flights or rocket repairs: add those), `grep MADE out.txt`.

## The comparison (dummies that stand still, `TABLE(ids)` in table.js after go.js and dummy.js; its header explains the columns)
What changed on 27 Dec has its old number in brackets. Damage a second while clicking at one, at five round him; reach in metres; the held blow at one.

| weapon | one | crowd | reach | held blow | held, a second | stamina a second |
|---|---|---|---|---|---|---|
| ksword | 6.2 | 14.7 | 2.2 | 8.1 / 2.07 s | 3.9 | 2.7 |
| daggers | 5.9 | 15.7 | 1.6 | 6.5 / 2.09 s | 3.1 | 2.7 |
| claymore | 7.0 | 18.2 | 2.9 | 12.9 / 2.75 s | 4.7 | 4.5 |
| flamberge | 8.8 | 27.9 | 2.4 | 10.9 / 2.14 s | 5.1 | 3.1 |
| estoc | 6.9 | 7.1 | 2.8 | 11.4 / 2.24 s | 5.1 | 3.2 |
| katana | 6.8 | 17.0 | 2.3 | 7.7 / 2.12 s | 3.6 | 2.7 |
| nodachi | 9.4 | 25.9 | 3.2 | 12.8 / 2.49 s | 5.1 | 4.4 |
| oniblade | 10.0 | 26.4 | 2.3 | 8.3 / 1.95 s | 4.3 | 4.7 |
| daisho | 9.0 | 24.5 | 2.0 | 10.1 / 2.02 s | 5.0 | 3.0 |
| scythe | 10.9 (10.1) | 27.8 (25.7) | 2.7 | 23.5 / 2.59 s (21.5) | 9.1 | 3.5 |
| poleaxe | 10.7 (9.2) | 18.0 (15.5) | 3.3 | 19.9 / 2.79 s (17.2) | 7.1 | 4.3 |
| mace | 6.0 | 13.1 | 2.0 | 8.9 / 2.29 s | 3.9 | 2.8 |
| bhammer | 9.7 (8.4) | 35.1 (30.4) | 2.6 | 29.3 / 3.70 s (25.4) | 7.9 | 3.1 |
| gloves | 5.4 | 8.3 | 1.5 | 7.4 / 1.97 s | 3.8 | 2.3 |
| knuckles | 10.7 (9.5) | 14.7 (13.1) | 1.3 | 16.4 / 2.57 s (14.6) | 6.4 | 2.5 |
| cbat | 5.3 | 14.0 | 2.1 | 10.3 / 2.65 s | 3.9 | 2.8 |
| pencil | 6.9 | 10.9 | 2.2 | 5.9 / 2.10 s | 2.8 | 2.5 |
| shround | 4.6 | 6.7 | 2.0 | 4.8 / 1.89 s | 2.5 | 2.3 |
| shriot | 4.4 (3.4) | 4.4 (3.4) | 2.2 | 5.2 / 2.14 s | 2.4 | 2.7 |
| shtower | 4.5 | 4.5 | 2.2 | 7.5 / 2.72 s | 2.8 | 3.5 |
| shenergy | 6.3 | 6.3 | 2.2 | 5.9 / 2.10 s | 2.8 | 3.2 |
| nunchucks | 5.9 | 16.3 | 1.7 | 8.2 / 2.75 s | 3.0 | 2.1 |
| mangual | 9.0 | 16.5 | 2.6 | 15.3 / 2.44 s | 6.3 | 3.5 |
| whip | 6.1, 8.0 at 4 m (7.1, 11.5 at 4 m) | 12.9 (15.0) | 5.6 | 6.0 / 1.99 s | 3.0 | 1.4 |
| taser | 7.9 | 18.9 | 1.9 | 15.6 / 2.60 s | 6.0 | 1.7 |
| kunai | 6.5, 5.2 at 4 m | 8.4 | 7.5 | 11.9 / 1.55 s | 7.7 | 0.9 |
| shuriken | 8.9, 6.5 at 4 m (9.8, 7.1 at 4 m) | 10.6 (11.7) | 6.7 | 8.1 / 2.45 s (8.8) | 3.3 | 1.0 |
| chainsaw | 6.1 | 6.9 | - | - | - | 1.7 |

Reading it: the four that cost three star metals each (scythe, poleaxe, battle hammer, knuckles) are now worth it: scythe, poleaxe and knuckles are the best against one, the hammer against many and with its held blow; before, nodachi and thrown stars did more than poleaxe and hammer for a few iron. Far off: whip, kunai and stars, half as much as the best close by. Against many: battle hammer, flamberge, scythe, oni blade, nodachi. Daggers, gloves, plain swords: cheap, quick, little stamina. Shields: least damage, they are for blocking.
Against five real soldiers (`MSQ(id,{n:2,g:0,roles:["swd","swd","vet","swd","swd"]})`, boss.js, no guard, the same squad; two to four tries each, so give or take a third): 4 to 9 s battle hammer, mangual, scythe, poleaxe, nodachi, whip, thrown stars, kunai, daisho · 10 to 14 s flamberge, taser, katana, oni blade, mace, claymore, estoc, round shield, tower shield · 14 to 23 s knight's sword, gloves, bat, brass knuckles (they must get close), riot and energy shield, daggers, nunchucks, pencil. Nobody lost.
A mini boss (`BOSSVS(id,"king",{secs:12})`): 88 to 106 of his 203 health for nearly all, 71 to 82 gloves, bat, nunchucks, kunai, 46 to 59 shields: his hide lets only so much through, so none is needed and none useless.

## Does it land when and where it shows
- `THRU(id,{n:3})` (through.js, in the Maze): strokes that hit through a wall; `{open:1}` is the control without a wall and must hit. All weapons: none.
- `EARLY(id)` (early.js): how far the drawn weapon is from the dummy when the blow lands, and how much later it is there. A frame (.02) is normal; the held spins hit on every turn and may say EARLY.
