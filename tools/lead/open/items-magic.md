# claude/items-magic: firearms (state of 2026-12-25)

## FINISHED
- 54 firearms, each played 3 minutes on the War Zone by the test player (`tools/guns/gunner.py`, real mouse and keys).
- Bullets stop at the Maze's walls, columns and platforms (before, they went through every wall there; `MZ` was hidden by a name in 13zx-guns-1).
  Test: `LEAKS(world)` in tools/guns/leaks.js. What it still reports in Mining and Inkwell are low things (benches, hydrants, boulders): in Inkwell bullets pass over them; Mining's (drill box, wreck) were not looked at one by one.
- The four hands that hung in the air lie on their part (fiddler, lmgwater, gc_blun; lmgbelt's belt still measures 1.2 cm).
- Hits show: Maze monsters and clay dogs rock with the blow, the head is thrown (13zx-guns-flinch.js, `E.fk` in 13f3). Strips from the front, near: `HITS(HITW('sparta'|'maze'|'magic'))` in tools/guns/hits.js.
- Maze monsters and Lumbra's foes leave rounds, like the soldiers (13zx-guns-rounds.js, `ARM.drop` in 13f9d). Seen working in the Maze; not tried on Lumbra.

## HALF DONE
1. Ammunition table. Measured, 3 minutes each, one run a gun, shots fired / rounds found:
   | gun | class | War Zone | Maze |
   |---|---|---|---|
   | warden | pistol | 357 / 136 | 141 / 77 |
   | plumber | submachine gun | 697 / 176 | 340 / 98 |
   | harvester | automatic rifle | 739 / 124 | - |
   | gc_pump | shotgun | 89 / 88 | 65 / 44 |
   | gc_dmr | marksman | 280 / 120 | not read |
   | gc_wood | sniper | 76 / 112 | 53 / 90 |
   | lmgbelt | machine gun | 928 / 495 | - |
   | rktube | bazooka | 38 / 15 | not read |
   24 rounds of firing last (War Zone, 72 / shots, in minutes): pistol .20, smg .10, auto .10, shotgun .81, marksman .26, sniper .95, mg .08, bazooka 1.9.
   Snipers find more than they fire, so their rounds mean little: perhaps a smaller part of a box for them (`n` in the drop calls). Credits earned in the runs are in the same line of GSUM. Missing: time to earn or craft the rest; the table is not in tools/guns/README.md yet (13zx-guns-rounds.js says it is).
2. Hits: strips from the side (`{side:1}`) and from far away (`{dist:30}`) not made; the Rooster not looked at; the mini bosses' and the Snuffer's reaction only read in the code (mini bosses) or not at all (Snuffer).

## NOT STARTED
- Prices (the lead's wish, 13:56 UTC; first in line). Soldiers drop iron 22% of the time (was 60%), captains 1; melee weapons cost about 2.4x more iron (b699555). Wanted in play time: first pistol about 1 hour (like the knight's sword), submachine guns and shotguns 2-3,
  automatic and marksman rifles 3-4, best sniper rifles, machine guns and bazookas 6 and up, some with star metal or a War Zone rank. Only `need`/`price`/`rank` in each GUN.add (13zx-guns-a*..d*) and `AMMO` in 13zx-guns-1 change; what somebody owns, the loans and the prizes stay.
- Merge claude/elegant-bardeen-b8wglg (091f84e or later) into this branch first: not done since 7592da79.
- When merging claude/items-sparta-maze (b2021ed), keep its 'mousedown' listener in 13zx-guns-1.js (shooting while the right button aims).
- One thing of its own for the six dullest guns. Fewest kills in the runs: gc_musk, snub, rksteer, cannon, gc_blun, then burp or lmgtop.
- Low graphics and 1024x640: scope pictures, ammunition number, reload hint.
- Playing in third person, jumping, crouching, on a wall; hearing the sounds by ear (only loudness was measured).

## FAULTS YOU KNOW OF
- fiddler: the left hand jumps about 11 cm at .43 s of drawing.
- The full gate has not run since 7592da79. Later commits passed lint and build only, plus the tests above.
- 8 of 1,041 test shots in the Maze still graze through an edge.
- On a slope in the mine 2 of 48 shots stopped .4 and 1.6 m off.
