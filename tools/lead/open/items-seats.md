# claude/items-seats: the mining planet (25 December)

## FINISHED since the last report
- 13g9j Boris the worm (Levels 1-3, from rank 2), his look into the jammed lift on the first ride down, 3 album pieces, 2 contract kinds, the crew's lines about him.
- 13g9k cave-ins: 75 s of air, pickaxe, dynamite, or the others dig you out.
- Both are made ready in quiet moments, no stop when they come.
- For newcomers: contracts handed over by talking to Mortimer, nobody spoken to through the rocket, the camp's cart waits, fewer tabs, clearer first goals, bigger packs, depth number in a box of its own.
- Pay: orders of at most half a pack, Penny pays 15% more a rank, pickaxes 20% faster a level.
- The career bot steps round corners (tools/worlds/mining/play/life.js, `MLIFE`). Rank 10 after 369 min.

## HALF DONE
Nothing: all code is in normal commits, lint and build fine.

## NOT STARTED
- 45-60 minutes in one go by hand (mouse and keys). So far: the start by hand, the rest in pieces with teleports and the bot.
- First repair of the Great Drill by hand (only the bot did it).
- The Heart (Level 4, rank 10) with fresh eyes: anything new and exciting there?
- Old saves with the new pack sizes and prices (tools/saves README; mining: tools/worlds/mining/play/old.js).
- Boris with guns and melee weapons (only pickaxe and dynamite tried); Boris and a cave-in after saving and loading.
- Frame times on Levels 2-3 and on a real graphics card (only Level 1, software renderer, Low and Medium).

## FAULTS I KNOW OF
- Rank 7 pays only about 179 a minute (rank 6: 379, rank 8: 351). Largely the bot: it hoards "3 perfect pours" and "8 gears" and comes up half empty. Play rank 7 by hand before changing prices.
- The top pays about 590 a minute at rank 9; the goal was about 1,000.
- Few passages fit a cave-in: 2 of 33 pieces on Level 1, about 21 of 113 on Level 2, 5 to 10 of 64 on Level 3. `start()` tries again every 1.2 s until you stand in one.
- Dynamite in a cave-in hurts a lot when you stay beside it (49 health): meant so, but nothing says "step back".
- The jam in the lift is the same scene on all three levels.
- The toast "The old mine · it goes a long way down" can still come late, over other things, when you get in another way than by the lift.
