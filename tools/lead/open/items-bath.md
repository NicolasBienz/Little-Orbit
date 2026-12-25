# items-bath (G2): the first two hours of a new player

## FINISHED (pushed)
- Lakes: you can walk out again (11-walking.js `bankWall`). Since b91227a0 (23 Dec, also on main) banks held you in the water. 64 of 64 ways out work, 0 of 36 out of pools.
- Provisional Home's end as a cartoon: 12h2-boom.js (header = manual), z-walls.css `#boomFx`, `boomPrepTick` in 13-loop.
- Flights: only cracks in the broken window and no ink of the rocket in the bubble view (12k3-dome), black sky after the explosion (05 `camSky`, 13e), far buildings stay on their planets (13ok `farMini`).
- First minutes: one message in the water, one on the beach, the rest after the axe, one at a time (13e5 `FSQ`).
- Profession screen: seen at 1920x1080, 1280x720, 1024x640. Scanner: same sizes. CSS at the end of y-scanner.css.
- Turning a lot: round handle at its corner (5 degree steps), two buttons in its menu, R / Shift+R (05 `lotTurnRec`, `lotTurnBy`; 06). Mouse, buttons, R and undo tried.

## HALF DONE
1. The turning handle's shape (05 `showArrows`, "turning handle"): the arc was shortened to 1.42 pi so it looks like an arrow; built, but not looked at since. Check: build mode, click a lot's floor.
2. Cooking a first dish as a newcomer: a worktop was bought and placed by mouse (120). Missing: oven or microwave, right click on it, what a player without Food level 1 is told, cooking, eating.
   Test player: tools/worlds/newcomer/pl.py (copy walk.js and vclock.js to /tmp/newcomer first), tools/lead/mouse.py for the build menu.

## NOT STARTED
- Farm income (the lead's decision, 25 Dec): a chicken lays every 5 minutes (25 and one egg); turkeys, bees and the rest by the same measure: the price is back after 30-50 minutes, never faster; 20 animals at most about 150 a minute.
  Everything that earns while the game is closed: at most 8 hours' worth, told once on Play in a small card "While you were away" (money, eggs, ripe crops), nothing under 10 minutes. What lies there in old saves stays. Compare with tools/worlds/CHECK.md.
- Water and electricity, stairs, the roof's Wall row, new walls' sizes and curves, Customize, copy and placing a blueprint, selling, first skill points, rocket levels 2-3, build mode at 1920x1080.
- Idea: two quests in 12q8, "Spend a skill point" and "Cook a meal"; nothing leads a newcomer to either now.

## NOT CHECKED
- gate.sh hasn't run on any of the above. Lint and build are fine, the online copy (--artifact) wasn't built.
- The explosion's sounds were never listened to; what stays in the sky afterwards wasn't looked at.
- The beach message and the held-back messages were seen by calling `FSQ.tick()`, not in a real run to the axe.
- Lots turned next to other lots, with connectors or with things of their own outside.

## FAULTS I KNOW OF
- Chickens earn far too much for the first hours (9k each after a time away in my save): decided, see NOT STARTED.
- The Room panel (13n5f0) opens over the build tabs and cards at 1280x720.
- At 1280x720 the Customize panel covers the Structure and House tabs.
- The tooltip on the rocket's screen covers part of it; the skill tree's labels are tiny at "Fit".
- HUD and quest texts don't grow with the window: small at 1920x1080.
- First dish is far away: Food level 1 (a level 1 player has no points), a station and several ingredients.
