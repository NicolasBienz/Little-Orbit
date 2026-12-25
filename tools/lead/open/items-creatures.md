# items-creatures: mini bosses of the Maze, mimic, winged fish (25 December 2026, 14:25 UTC)

## FINISHED (since the last report, a74f67fc)
- 0a8115a7 (online already): Mother Lump's little ones don't bite in a chain; Longarms attacks more often.
- Winged fish: nothing open.

## HALF DONE
1. Balance of the mini bosses, commits dfd0d8e8, 93802ff9, 3d8b03b6 (marked WIP; they build, syntax and lint are fine, NO gate run on them).
   Files: 13h10a (tick, play, take, tossTick), 13h10c (rows `bones`, `cook`), 13h10d (rows `nest`, `boxer`, the kids' bite).
   In them: thrown things and bites leave you a moment after a hit; new numbers in a kind's row, explained in 13h10a's header: `quick`, `far`, `hide` (`pace` is from before).
   Goal: mace, no armour: king and chef about 1 in 3, the others less; good weapon with armour clearly more.
   Wins of the scripted player, mace:
   - with the numbers of now: chef 3 of 4 at 188 health (at 205: 0 of 6), so probably about 197.
   - just before the last change: Longarms 1 of 6 (210 health, now 205), Mother Lump 1 of 6 (255, now 250), One-Two 0 of 4 (145, now 130). Not fought again.
   - king: 1 of 4 at the last count, older than the changes above (`quick`, `far`, `hide` aren't set for him).
   Pistol, before `hide`: Longarms 4 of 4, One-Two, chef and Mother Lump 3 of 4 each: too easy. `hide` is there for that, not tested at all.
   Nodachi without armour, before `quick`: 10 of 10. Water shot, older: king 0 of 3, Mother Lump 0 of 3; it does damage, but slowly.
   Missing: set the chef to about 197; 6 fights each with the mace (chef, One-Two, Longarms, Mother Lump) and 4 with the pistol; adjust hp or `hide`; gate; commit without WIP.
   How: `sh tools/worlds/maze/bot/rounds.sh "cook boxer" 6 mace` (its header explains; about a minute a fight; written down from my loose script, this version itself has not been run).
2. Blows seen coming: with `quick` the earliest should land after about .6 s (worked out, not measured). Before `quick`: One-Two .65, all others .75 or more. The king is measured with the code of now: .77.
   Missing: measure the other four. How: load bot/b.js, play.js, warn.js, then `LAIR('bones');STEP(90,.03);WARN('bones')`, one kind a call (it hung once at 100 s: give it 280 s).

## NOT STARTED
- A fight with real mouse and keys since the changes (chef and Longarms were done before them).
- Walls test again with the newest numbers: tools/worlds/maze/throughwalls.js, `TWALL('bones','wall')` etc. must be 0. Last full run was on a74f67fc: all 0.
- What they drop: only read in the code, and one lair's chest opened by hand (before).

## FAULTS YOU KNOW OF
- None that breaks the game. Pistols and other guns may still be too easy (see 1).
- The mimic's damage in the Depths is capped at 20 like the rest, but it hasn't been fought there.
