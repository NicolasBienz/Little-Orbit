# claude/items-sparta-maze: the War Zone (Sparta)

## FINISHED (pushed; lint and GATE OK on bf238d7b)
- 13f9f: six enemy generals from campaign 2 on, order of the week. Health hardly grows after level 12, softer Rooster.
- 13f2, 13zx-weapons-d-guard: every kind of soldier wants another answer (feint, shield bash, belly charge breaks a guard, returned arrows).
- 13f9g: happenings between the places: supply balloon, deserter, duel, football truce. `wzHapDev('drop'|'cook'|'duel'|'match')`.
- 13f5b: recruits duck, fall down, are pulled up, fetch pickups, cheer, keep you on your feet once in 4 minutes, wear won helmets.
- 13zy-war-places2: fires at every place, landmarks for the Crossroads, Rubble Hill, the Champion's Ring. Looked at on Medium 1280x720, noon and night.
- Crossroads: the bar says "Beat N more" and marks them while it waits. Our own people may walk on the plaza (spMove, 13f-sparta).
- Home items (cabinet, rack, targets) with the real mouse in normal play.

## DONE SINCE
- The Crossroads keeps its flag: tested (0.31 when left, goes on there after 90 s, from 0 after 4 minutes).
- Rank 10 in a run from rank 8 (`tools/worlds/sparta/rank8.js`): 36 min. Places 1 to 4 min each. Rooster 5.4 min at rank 9, 1.1 min at rank 10.
- Fort Yawn: burst boilers stay burst when the tower turns round; driven off or knocked out, tower and general are kept for 4 minutes (`P.hold2`, 13f9f).
- Football truce without weapons, a dog that steals the ball, match ball for home; duel onlookers lean on spears; trophies of the generals (13zy-war-trophies).

## STILL OPEN
1. General Seconds took 4.7 min and Drizzle 3.0 before their last health cut (13f9f, `come`): time both again, `window.AT={k:4,t:5}` and `{k:6,t:5}`.
2. Are the generals' tricks avoidable: not measured (damage standing still against walking sideways).
3. After the last build, GOTO('sparta') by script threw once although the landing went through and the page had no error: look before publishing.
4. Trophies: placing with the real mouse, saving and loading not tested. Talking to Captain Halftime by a real right click neither.
5. Spectators on the stands of the Ring (idea).

## FAULTS YOU KNOW OF
- Football: often no room near a place (16 of 24 tries found some); another happening comes instead a little later.
- Happenings: rewards of all four and the walk of the cook were tested by script; talking by a real right click was not.
- Recruits page: the helmet button was not clicked with a real mouse; the 'Help up' spot was not either.
- Snore Camp's palisade stands on the straight way from the plaza. Fort Yawn's tower gets through often.
- Frame rate on a real graphics card is not measured (six more fires a place, up to 24 lamps considered, the number of lights unchanged).

## FOR CLAUDE.md
- 13f9f generals (`WZT` = what they taught their soldiers, `wzGenDev('umb')`, `wzWeekDev(n)`); `E.gbr` = a blow no guard holds; a new blow of a soldier goes in BUSY, ATK (13f2) and HIT (guard).
- 13f9g a new happening = a row in HAP. 13f5b a new helmet = a row in HATS. 13zy-war-places2: `lamp:1, lh` = a piece that gives light after dark.
