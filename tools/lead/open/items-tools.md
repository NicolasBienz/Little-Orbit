# items-tools (the diner)

## FINISHED (pushed)
- The first hour, from the beach to the first diner, played by hand in the players' version (1280x720). Mended on the way:
  1 "Sit down to launch" · 2 how to climb out after the first landing · 3 build quests show in build mode, with what the house still needs · 4 a refused lot says why · 5 the names under the build belt can be clicked ·
  6 arrows at the ends of the belt · 7 Farm stands 4th in House · 8 the room panel stays above the build tabs (seen at 1280x720 and 1024x640) · 9 a chair by a table turns to it and is pulled up to it until R is pressed; the diner says
  "a chair turned to the table" / "a chair closer to the table" · 10 no click falls through the lowest edge of the belt · 11 corn was only ever sold (autosell) while the quest said "harvest corn": it now says press U: Inventory, then how long it still
  grows · 12 the hint proposed popcorn to somebody with only an oven: it names the dish that lacks least with its station, electricity included, and says butter is made with E · 13 a microwave against a wall faced the wall ·
  14 in the crafting menu a click on the dish already chosen made its recipe vanish · 15 the books' button says "Open the diner" instead of "Closed" · 16 two chairs got three guests at a time and people came with no food left (10 of 18 lost): now 0 of 10 lost.
- First guests, alone, two chairs, popcorn only: 9 served in 7 minutes, takings and tips paid.
- Old save (a5f76af, with a diner made by eb68248): opened twice, serves guests, all ok.

## NOT CHECKED
- Between the bed and the furnishing the save had been lost: the second half was played in a ready-made 8x7 room with the same money, skills and beds of corn, not in the player's own 4x4 room.
- Things that were given or shortened in the test: he was set down in front of the stations instead of walking there; 6 corn and butter for the second round of guests.
- The 58 minutes to five stars were not played again after 16 (it only lowers the number of guests in small places and when food runs out).

## NOT STARTED
- The diner's name and sign ('dsign', 6-8 styles; `#rmName` exists, saved in `state.lots[id].rm[].n`) · guests from every planet · phone orders.

## FAULTS I KNOW OF
- The first right click after a menu was closed with Esc only takes the mouse again (an old rule, 06), so it seems to do nothing.
- The first corn takes 15 minutes to grow: the longest wait of the first hour.

## LINES FOR CLAUDE.md
- `lotWhy(rec)` (04) = why a lot can't go there; `Q_BUILD` (12q8) = quests shown in build mode; `seatTurn` (12w-lot-grid) = a chair turns to the table and is pulled up; `srcOf/nearest` (13n5f5) = what the diner's hint says is missing and where it comes from;
  `foodFor` + `room()` (13n5f2) = how many guests come. Test hands for the first hour: tools/worlds/new (first.py, bhand.py build mode, harvest.py, khand.py kitchen and till, again.sh new build with the same save); then `KEEP=1 python3 tools/restaurant/lot/hand.py`.
