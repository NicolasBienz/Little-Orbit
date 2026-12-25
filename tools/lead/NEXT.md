# Where to go on (lead session, 2026-12-24 23:58 UTC)

1. The owner: "deleting an item or just selecting the destroy button sometimes crashes the game" → cause found and fixed (728089c: Object3D.copy wrote userData out as text; one error stopped the loop). Still to do: put, hover, destroy, undo every item once; then gate, artifact.
2. The owner: "one of the beds is visible from below the floor that is on. maybe its multiple models so check that too" → every bed in every style from the storey below, then all other furniture (anything under y 0 of its own floor).
3. Merge what the agents pushed (tools/lead/README.md; the branches with "WIP:" at the top not yet): telephone (items-kitchen2), melee weapons (weapons-blades), guns (items-magic, items-bath), belts (items-business), Red Monster (items-decor ff97de4, then items-nature: REALLY hard, upright hands to wall-ride along), Inkwell's stage (world-inkwell-cases), mining (world-mining-camp).
4. Car: maker on branch car-model (merged into this one), DRIVE on items-roofs, CABIN on items-seats.
5. Friends don't see each other's shots yet (nothing fills st.gunfire; GUN.net is written).
6. The owner: "i want you to redo the flying fish. keep the idea of the dragon wings but make it match the vibes of the game more." → 08 (winged alien fish), Diary entry 'fish' in 12t.
7. The owner: "the snow does a weird thing where it starts going up every couple seconds and it looks bad" → 13e4 weather: snow must only ever fall.

Online copy, an idea kept in the history (033d2ce, daf3754: tools/packmodel.mjs, src/unmodel.js): the models' numbers in a better order, meshopt's packing kept where it is smaller, every model checked to come back the same.
On top of `bare` it gave 52.9 MiB in 239 files (with 250 instead of 150 big files as files of their own) against 55.2 MiB; unpacking 122 models took .6 s in node.
