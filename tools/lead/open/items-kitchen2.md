# items-kitchen2: where it stands

## FINISHED (pushed, gate OK before the push)
- All earlier lists (kitchen, corner cupboard, rides at home, paintings, snacks, weapon rack, things outside lots).
- The newest lead branch is merged in (e7339c0d).
- FIREPLACE, commit 2338b14d: `src/js/13zz-fireplace.js` (header = manual), id 'fireplace', House -> Living room, one price (680), 8 styles:
  brick, stone, marble, logs, glass, stove, wax (from magic), boil (from mecharis).
  - `rec.fb` = seconds of play the fire still burns; a log = 1 wood = 1 hour, at most 4; new ones start with 2 hours; then 20 minutes of glow, then cold.
  - Right click: a log on / light it / warm his hands, every second time a foot (seen from outside).
  - Sitting within 4.2 m of a burning one is twice as cosy. A chimney above one smokes only while it burns.
  - Small things stand on the shelf; rows "Above" (up to the ceiling) and "On the shelf".
  - Hooks in other files: 13-loop (`safe(FPL.tick,dt)`), 13zx-lamps2 (fireL, sparkM, more put on ZL).
  - Sounds `sounds/fp-*.mp3` from CC0 recordings: tools/fireplace. Test: tools/items/hearth.js, `HTEST()`.
- For CLAUDE.md: "13zz-fireplace (header = manual): `FPL.heat/logs/glow(rec)`; test tools/items/hearth.js".

## HALF DONE
- Nothing in code.

## NOT STARTED: the WARDROBE (no code written, only a plan)
File `src/js/13zz-closet.js` (after 13zy-use-poke, before 13zz-visit-builds), id 'closet', about 1.28 x .60 x 2.05 m, no size slider.
- Styles: rustic, farmhouse, painted, art deco, modern sliding doors, neon (from store), Inkwell (from noir), sea chest with a lid.
- Doors as `K.part` with the origin at the hinge; clothes, hats and shoes in a part 'ins', hidden while shut.
- Mirror: a mesh with `mirrorMat()` inside the left door, set as `G.userData.mirror` in after(), null while shut
  (sliding doors: on the back wall; chest: inside the lid).
- Scene: `POKE.closet` starts `hsStart('closet','use',o,key)`, played by a new `HSC.closet_use` (12q61): walks up, opens, looks in, hops in,
  doors shut, it rattles; `custOpen(); showChar()` with class 'big' on #custom, no Rocket tab. After `custClose` he hops out dressed,
  poses at the mirror, doors shut, `hsLeave(H)`.
- To mind: `hsShow()` shows him every frame, so hide him after it; Escape gets through in scenes (should mean Cancel while Customize is open);
  release the mouse on opening, `lockPointer()` in the Confirm click; `saveLook` throws TOON.av away and `hsAv()` makes a new one.
- Sounds already there: car-hinge, foley-wood-slide, foley-fabric-slide, mechanical-latch-light, lum-creak.

Also from the lead's list of 14:05 (read only after the fireplace was done), not started:
- Fireplace: styles "1930s tiled" and "magic with green flames"; he kneels to put the log on; a glow on the floor of its own; goes out after a day
  (now: hours of play, see above).
- Wardrobe: also steel locker, curtain rail, mirror doors; clothes fly and the doors bulge while he changes.
- Music box / record player / radio family (jukebox songs through `jbNotes`).
- A round through bath and bedroom: what a player would try to use there and gets nothing.

## FAULTS AND GAPS I KNOW OF
- Fireplace: about 13,000 to 26,000 triangles with ink by style, wax about 37,000 (tools/items/cat.js ONE), over the 15,000 guide for some.
- Fireplace, not checked: placing and copying by real mouse, standing free outdoors, painted and dark finishes, the button picture, HTEST with sound heard.
  The gate ran before one last change, to a comment only.
- Loudness of the crackle is worked out from the file (about -38 dB(A) beside it), not measured in the game.
- The fire's sound also plays at campfires (meant so).
