# world-mining-deep: where things stand (2026-12-25)

## FINISHED (pushed, gate OK on 01c48631)
- Guard and parry against everything thrown (`GRD.missile/send/home`, 13zx-weapons-d-guard): Cerón's wax, goo, the king's boulder, Lumbra's hollin, the captain. No enemy in the game shoots pistol bullets; arrows and sling stones fly back.
- Training dummy: bought, placed, copied, turned, stored and sold with the real mouse; third person and raised view.
- Looks for all 23 melee weapons, two or three each, earned by ranks (toy looks: Bolon rank 4; creative opens all). Files 13zx-weapons-l0 (engine `WPL`: add, as, P shared paints, fx, map2) to -l4.
  See them: `sh tools/items/r.sh file tools/weapons/looks.js`, then `LKS(['ksword'])`. Seen on racks and stand; thrown stars and kunai wear them, a friend's throws the friend's.

## HALF DONE
1. Rare weapons' real time with a stand-in player (the "5 h" is still a guess, nothing measured).
   `tools/weapons/rare.js` = gives him a knight's sword and logs every star metal and weapon with its minute:
   `python3 tools/worlds/maze/play.py 8766 240 out.txt tools/weapons/rare.js` (the same with worlds/sparta/play.py); about 8 game minutes a real minute.
   Missing: both players stand still with the sword (see faults); the War Zone's player only knows guns and water, he needs a melee fight like the Maze's `mel` in person.js;
   the Maze's player goes down the Hatch and passes the chests above ground, which also give star metal (`window.TOUR` walks there).
   The script also logs `ERR hotSel is not defined` once (no such name in the players' copy); take `hotSel=0` out.

## NOT STARTED
- FIRST: the boxing gloves' guard in first person (lead, 13:54): side by side with the thumbs in the middle it reads as something else. Wanted: a boxer's guard, left glove higher and further forward, right one lower at the cheek,
  a clear gap, both turned in (back of the hand, knuckles, lacing at an angle), thumbs up, a small bob. Poses `GP` in 13zx-weapons-d-guard.js. Check at 1280x720 and 1024x640, and whether any other pose (fists, knuckles, two hands at the chest, inventory hands) can be misread.
- Looks: does the player see what exists and where it's earned? The item's panel lists the looks, locked ones name the rank (seen: "Lumbra rank 4"); wished: a grey silhouette with the planet's badge. And a card with the weapon turning when a look is won: not checked whether anything shows then.
- Lines for CLAUDE.md about `GRD.missile/send/home` and `WPL` (the text above is enough).
- Speed with the new looks (up to about 23,000 triangles near, one weapon).

## FAULTS YOU KNOW OF
- To check first, maybe a real fault: with a sword in the hand, right clicks on Mungo (the Maze's stall) never started the talk in the player's run; the same run without a sword talked at once.
  The cause isn't found: the guard (held right click, `mousedown` in 13zx-weapons-d-guard.js line 24 and `useClick`) may take the click, or the player presses and lets go in the same moment, which nobody does by hand.
  Check: players' copy, GOTO('maze'), sword in hand, stand at Mungo, a real right click held for about .1 s, and a quick one. Then the same at any other counter.
- The first weapon takes a direct player 2.5 minutes; the goal was 30.
- Not looked at: strips of the poleaxe looks, the taser in the hand, the neon and ink whip in motion.
