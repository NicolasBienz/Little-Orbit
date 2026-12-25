# world-mecharis (LAND: smooth landings, memory, slow places)

## FINISHED (pushed; gate OK on the merge with 8f66280f)
- City: the skyline is made while the late models are still coming; no extra 216-240 ms frame after the landing (13pa worldWork, 13c skyTick).
- City car park: visitors' rockets beyond 24 m are 3 draws (13c rkFar): 245 -> 139 draws.
- Bolon's people: a fourth, light body for far ones, no outline outside the picture (13n5a, 13n5a2, 13zx-shops): people and buildings at noon 1,054k -> 588k triangles, in the sun's pass 410k -> 289k.
- A model file that can't be read is fetched once more, then left out; before, the landing waited for it forever (02-models.js loadModel: W1's area).
- Garden plants take their light shape also when they went out of reach at once (12w8b2 styReg, natL in 13zx-nature); that shape is no longer brighter (13zx-plants, -plants5, -plants6). New Home with 2,700 things, Medium, 1080p: from 40 m 10,377k -> 5,739k triangles, raised view 7,274k -> 5,165k.
- Memory: far copies and globes that were replaced are let go (copyFree in 14, used in 13z too). Three rounds of eight planets with late models: number arrays at home 586 / 644 / 709 MB before, now 528 / 550 after rounds one and two; round three was stopped at Inkwell with the same numbers as in round two (570 against 568).
- First 5 s after the door opens, late models, merged build: store, War Zone, Inkwell, a home with 1,650 things: no frame above 50 ms, no model asked for late, nothing missing.
- Tools: tools/perf/after.sh, places.sh, trip.sh; tools/items/pcol.js (plants: fine against far shape).

## HALF DONE
Nothing.

## NOT STARTED
- Fewer draws from above on a very big home (5,489 in the raised view, 6,511 from 40 m with 2,700 things, Medium): each plant is a pot and a plant of its own. Check: HOME.make({walls:'new',big:1}), HOME.views(), HOME.who() in tools/perf/home.js.
- Peaks of 9-15 ms in updateBpTip / pickObj on big homes.
- Not measured: curved walls, floor slabs, roofs that carry walls, flags with pictures in the bench home; the player's diner crowd with the new light body.

## FAULTS I KNOW OF
- City landing: behind the O2 view frames of 40-130 ms, single ones up to 213 (measured in the software renderer). Not visible as a stop after the door opens.
- The rose bush's far shape has paler, bigger blossoms than the near one.
- tools/perf/arrays.js (ARR=1) keeps models from being read on a LATE=1 page: use it on a page without LATE.
- Real mouse and keys were tried before the last merge, only for the plants (build mode in and out, walking, wheel); after the merge only the gate and after.sh ran.
