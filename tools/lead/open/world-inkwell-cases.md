# Inkwell (claude/world-inkwell-cases)

## FINISHED (pushed)
- Second evening: N with no case brings Scoop with Slim's note (`INR.jobs(1)`, 13s6c), six endings each for Grubb and the closing message.
- 13s9k-inkwell-after.js: thank-you boards outside the last three solved places, the newsboy's shout on arrival, Slim's first words about the last case.
- Letter keys (06b `keysFirst`, `keysHold(on, but)`): song, show, roof chase, mine work, Bolon's shifts, cab with a fare (N stays), submarine under way, War Zone shooting ranges, Lumbra's lessons and duels. Each tried with key presses of 15 letters.
- 84 greetings, nobody the same twice in an evening. Stake-outs (13s9j) and surprises (13s9i) also in Creative.

0719a72b is merged and online according to the lead. My own last gate run was at d3a291df; I did not run it on 966f0221 or 0719a72b (lint and build ok).
The lead put keysHold into 13g9b and 13n5g too: look for a second such line there after merging. Two do no harm, one is enough.

## HALF DONE
1. Five stars in the cab by hand (13zy-inkwell-taxi.js, no change made to it).
   Last bot fares, kind "plain": 2 to 4 stars, 6 to 22 bumps, mood .13 to .75. With key events through all listeners (cabkeys.js): one fare 2 stars; one stuck against something for minutes.
   All presses arrived. An earlier session had the bot at five stars, so something may have changed, or the bot starts badly. Cause not known.
   How to go on: load go.js, tools/worlds/noir-you/playtaxi.js, cabhits.js; `TGO(400)`, wait for the cab's model, then `HITS(200,{one:1,k:"plain",v:4.5})` = time, speed and which corners touch at every bump.
   `CABKEYS("plain",150)` (cabkeys.js) = the same drive with key events. Three pictures from above were taken at the bumps but never looked at.
2. The playtaxi helper sits down before the cab's model has arrived (`TGO` says "real false"; a picture shows hands and no car). Not checked: whether a player can do that too with a right click (`carNear`, 13zy-car-drive.js:88).

## NOT STARTED
- Inkwell as a stranger from the first evening to rank 5 with minutes: where does nothing new come for more than about 8 minutes?
- Letter keys in the puzzles, Mecharis (its derby runs through `MCG.on`, so it should be covered, not tried) and the Maze's music, dice and library rooms.
- The War Zone arena and missions keep their menus on purpose (you need the bag).
- Lines for CLAUDE.md about 13s9k: its header is the manual.

## FAULTS AND GAPS I KNOW OF
- Never checked: a real old save, frame time on a real graphics card, sounds by ear.
- The second evening was judged from cases solved by script, not from ten minutes of play.
- Lumbra's lesson and duel and the submarine were tried with stand-in states (`LSN.on={}`, `ASB.me={ph:"sail"}`), not real ones.
