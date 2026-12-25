# claude/world-maze: Lumbra with fresh eyes (and the Maze's first trips)

## FINISHED (pushed, no "WIP")
- Maze, first two trips (13h9g): fewer hunters and softer blows outside (`mzKind()` .25, .5, then 1), a bat on a crate by the hatch. Three players of 16 min: first trip with finger 2 knockouts, with bat 0, third trip with finger 5.
- Lumbra, story played with real keys, DEV=0: about 14 to 16 minutes, 4 towers in 10 to 11, films included.
- The Snuffer (13od): a jump over his arm counts from .55 m, the pinch follows you less long and reaches less far, more time to get behind the wick, Lila calls what helps (`bosCry`), a dark shadow of his hand instead of the red ring. Player before: lost 8 times in a row; after: won at the first try, 77 health left (one run).
- Lila keeps out of the picture in first person (13og `lilaTick`), one card at a time (12zw `next` waits for `#lootC`), class cards only after a flame or on the ground (13oo), the Observatory's film shot starts outside the brass rings.
- Order "draw spells perfectly": counts the drawing, not the cast, never one twice in a row (13oq). An empty wand still spits a weak spark (13om).
- Test player: `python3 tools/worlds/magic/play.py WEBPORT minutes out.txt [setup.js]`; person.js = story, person2.js = career (`MANO={stop:null}`), `ST1` = a function run once the story has begun.

## HALF DONE (in the WIP commit)
1. The night of lanterns: `src/js/13ou-lux-lanterns.js` (header = manual). After the story, at every sunset 170 paper lanterns rise from the village and make a picture in the sky (six pictures); right click lets your own go.
   State: builds, no syntax error, ran once to second 62 in the test page. NOBODY HAS LOOKED AT A PICTURE YET.
   Missing: look at all six (`lanternDev('star'|'dragon'|'cake'|'moon'|'lila'|'heart')`): size, place, right way round, readable from the square; the start at a real sunset; your own lantern by real mouse; frame time; Low; Creative; the test in a DEV=0 copy.
2. The wizard's career with the test player: seen up to rank 3 (8.5 min after starting at rank 2 by script).
   Missing: ranks 4 to 10, rifts, little stars, dream doors, lessons, duels, star points, potions.

## NOT STARTED
- The other two unforgettable things (idea: land on the sleeping moon with Farolito).
- Low and Medium at 1024x640. Lint and gate.sh on this branch after the Lumbra changes. The merge with the lead's newest work.

## FAULTS I KNOW OF OR SUSPECT
- The last film's sunrise looked pale grey-white in test pictures. Perhaps only the test (exposure isn't measured while drawing is off); not settled. Look at it in a real browser.
- "You smell" and "uncomfortable" messages come in the middle of the Snuffer's fight.
- The Snuffer's new shadow, the new Observatory shot and Lila's new place while climbing have not been looked at in pictures.
- The same 19 s film plays for each of the four towers (can be skipped).

## LINES FOR CLAUDE.md (when merged)
- 13ou lantern night: `LNN`, `LNP` pictures, test `lanternDev(id)`. 13od `bosCry`. 13h9g `mzKind()`.
