# items-stairs (walls, houses, stairs): where it stands

## FINISHED (since the last report)
- Three houses built with the mouse in the player's copy (test world only, not in the game): tall hall, castle, tiny house 2 x 2.
- Windows over several storeys (04 `winTalls/winParts/winTop`, 12wa, 05 handles). Test: tools/walls/tallwin.js, 15 ok.
- Roof tool goes by the house under the mouse (12w2 `roofFollow`); things with a back turn it to the wall (12w-lot-grid `BACKED`, `backTurn`, `ROTH`; sofas left out on purpose). Test: tools/walls/ease2.js, 9 ok.
- Spiral stair in the middle of a round tower (12w-lot-grid `towerMid`, 04 `midHoles/cutHoles/offHole`); wider doors in round walls (12w4 `doorWhy`, .135). Test: tools/walls/towerstair.js, 9 ok.
- Shift + click restyles low walls (12wa5 `lowWalls`).
- Lint and gate passed on ee95faaf, with the lead's aaf09683 merged in.

## HALF DONE
- Nothing.

## NOT STARTED
- plank/wship: old plank houses, waits for the lead's word.
- Not checked: the underside of a floor cut for a tower stair with tools/items/below.js (it stopped: NODRAW is not defined, load the helper that sets it first). Looked at in pictures only.
- Not checked: how doors other than the arched oak and castle door look in a wall that curves tightly; the limit went from .085 to .135.
- Not checked: moving, copying, blueprints and undo of a spiral stair that stands off the tiles (its i and j have a fraction).

## FAULTS KNOWN
- The lot tool lays one lot and is put away.
- A window on a lower storey can't be clicked from a higher level.
- Roof tool: the level changes only once the mouse is over the other house's roof.
- A hedge on a strip one tile wide sticks through the fence.
- The fountains' water looks burnt out white on the build belt.
- Ends of a low log wall stick a little into a round tower.
