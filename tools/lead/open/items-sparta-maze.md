# claude/items-sparta-maze: the War Zone (Sparta)

## FINISHED (pushed; lint and GATE OK on bf238d7b)
- 13f9f: six enemy generals from campaign 2 on, order of the week. Health hardly grows after level 12, softer Rooster.
- 13f2, 13zx-weapons-d-guard: every kind of soldier wants another answer (feint, shield bash, belly charge breaks a guard, returned arrows).
- 13f9g: happenings between the places: supply balloon, deserter, duel, football truce. `wzHapDev('drop'|'cook'|'duel'|'match')`.
- 13f5b: recruits duck, fall down, are pulled up, fetch pickups, cheer, keep you on your feet once in 4 minutes, wear won helmets.
- 13zy-war-places2: fires at every place, landmarks for the Crossroads, Rubble Hill, the Champion's Ring. Looked at on Medium 1280x720, noon and night.
- Crossroads: the bar says "Beat N more" and marks them while it waits. Our own people may walk on the plaza (spMove, 13f-sparta).
- Home items (cabinet, rack, targets) with the real mouse in normal play.

## HALF DONE
1. Crossroads keeps its flag progress for 4 minutes after you leave (`P.hold`, 13f4-war-front.js, mission of 'cross'). Written, builds, NOT tested, not in the gate run.
   Check: build, take part of the flag, walk off until "still theirs", come back: the bar goes on where it was; after a new landing it starts at 0.
2. Rank 10 run in campaign 2 (`tools/worlds/sparta/play.py`): stopped at 81 min, rank 8, at Fort Yawn. Rank 10 never reached in a run.
   An earlier run made peace in campaign 2 and rank 9 at 55 min (build before the Rooster change).

## NOT STARTED
- The lead's wishes for the football truce (13f9g): weapons stuck in the ground and shields leaned at the side line at the whistle, free hands while playing, fetched again afterwards;
  a dog that runs off with the ball now and then; a goal cheer with arms up; something to keep for a won match (scarf, or the match ball as an item for home you can kick).
- The duel's onlookers: shields down, leaning on their spears.
- Generals other than Espresso in real play (the other five only tried by hand).
- A trophy for home per beaten general (idea). Spectators on the stands of the Ring (idea).
- Tins on their own from the build menu with the real mouse.

## FAULTS YOU KNOW OF
- Campaign 2 is long for the test player at the Crossroads (44 min in the last run, 5 times "still theirs") and at Rubble Hill (19 min, catapults): 1 above is meant to help the first; the second is untouched.
- Rooster's fight length after the change was not timed.
- Football: often no room near a place (16 of 24 tries found some); another happening comes instead a little later.
- Happenings: rewards of all four and the walk of the cook were tested by script; talking by a real right click was not.
- Recruits page: the helmet button was not clicked with a real mouse; the 'Help up' spot was not either.
- Seen once with a test teleport: the Champion's health bar lies over the place's line at the top when both are on.
- Snore Camp's palisade stands on the straight way from the plaza. Fort Yawn's tower gets through often.
- Frame rate on a real graphics card is not measured (six more fires a place, up to 24 lamps considered, the number of lights unchanged).

## FOR CLAUDE.md
- 13f9f generals (`WZT` = what they taught their soldiers, `wzGenDev('umb')`, `wzWeekDev(n)`); `E.gbr` = a blow no guard holds; a new blow of a soldier goes in BUSY, ATK (13f2) and HIT (guard).
- 13f9g a new happening = a row in HAP. 13f5b a new helmet = a row in HATS. 13zy-war-places2: `lamp:1, lh` = a piece that gives light after dark.
