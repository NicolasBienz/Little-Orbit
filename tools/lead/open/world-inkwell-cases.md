# Inkwell (claude/world-inkwell-cases)

## FINISHED (pushed)
- Second evening: N with no case brings Scoop with Slim's note (`INR.jobs(1)`, 13s6c), six endings each for Grubb and the closing message.
- 13s9k-inkwell-after.js: thank-you boards outside the last three solved places, the newsboy's shout on arrival, Slim's first words about the last case.
- Letter keys (06b `keysFirst`, `keysHold(on, but)`): song, show, roof chase, mine work, Bolon's shifts, cab with a fare (N stays), submarine under way, War Zone shooting ranges, Lumbra's lessons and duels. Each tried with key presses of 15 letters.
- 84 greetings, nobody the same twice in an evening. Stake-outs (13s9j) and surprises (13s9i) also in Creative.

0719a72b is merged and online according to the lead. My own last gate run was at d3a291df; I did not run it on 966f0221 or 0719a72b (lint and build ok).
The lead put keysHold into 13g9b and 13n5g too: look for a second such line there after merging. Two do no harm, one is enough.

- The cab (13zy-inkwell-taxi, 13s4, notes/car.md): traffic no longer drives into it, soft edges, brakes at walking pace, turns nearly on the spot. Five stars with key events only (`CABMAN`): plain, hurry, sleeper, scenic, follow; gently 4.
- Getting into a car before its glb is there (boxes stand in), tried with a held download.
- On foot, keys and right clicks only (`FCASE`, tools/worlds/noir-you/footcase.js): theft and ransom letter kind 'pen' solved with every clue.

## HALF DONE
1. `FCASE({seed,rk:4,kind})` for 'coat', 'pet', 'watch'. 'coat' failed: the walker got stuck round Fountain Square at about x 9 to 10.7, z 3.7 and -3.7 (`inkWay` leads through there), and near x 8.4, z -2.6. Not known whether the way goes through something solid (then townspeople do too) or whether the walker cuts corners. First: a map of what blocks there (fpBlocked) beside the nodes of `INKN`.
   A step off the hotel's landing: the upper floor has no railing beside the stairs; whoever cuts the corner falls back down them. Only the bot did.
2. `PWALLS(secs)` (walls.js: who stands how deep in a wall) is written, never run.
3. Reporter, musician, magician, roof chase and story with the player's own controls: not begun. Their scripts (playnews, playjazz, playmagic, playroofs, playstory) call the game's functions.
4. The last case of FCASE pays 1,370 (rank 4, 'pen', 159 s of walking). First theft ₵2,930 with the bonuses of the evening. Is that balanced? Not judged.

## NOT STARTED
- Inkwell as a stranger from the first evening to rank 5 with minutes: where does nothing new come for more than about 8 minutes?
- Letter keys over the glass and the board: not tried. Mecharis' derby runs through `MCG.on`, so it should be covered, not tried. The Maze's rooms use no letter keys (read in the code), nothing to do there.
- The War Zone arena and missions keep their menus on purpose (you need the bag).
- Lines for CLAUDE.md about 13s9k: its header is the manual.

## FAULTS AND GAPS I KNOW OF
- Never checked: a real old save, frame time on a real graphics card, sounds by ear.
- The second evening was judged from cases solved by script, not from ten minutes of play.
- Lumbra's lesson and duel and the submarine were tried with stand-in states (`LSN.on={}`, `ASB.me={ph:"sail"}`), not real ones.
