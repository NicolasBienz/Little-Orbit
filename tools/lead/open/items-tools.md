# items-tools (the diner)

## FINISHED (pushed)
- Four plates a set; stations marked only when your own bag has what the dish takes; quests "Learn to cook", "Get something on the menu".
- Bare room to five stars by hand: 58 min, 290 of 294 guests served, 0 lost (reported before).
- First hour, mended so far: 1 "Sit down to launch" on the rocket's screen · 2 how to get out after the first landing · 3 build quests show in build mode, with what the
  house still needs · 4 a refused lot says why · 5 the names under the build belt can be clicked · 6 arrows at both ends of the belt when there's more than fits (12d, page.html, style.css).

## HALF DONE
1. The first hour from the beach to the first diner, by hand (players' version, port 8772).
   - Done by real mouse and keys: axe, wood, rocket, flight, stone, lot, walls, door, roof, bed (about 27 min of game time, 3,580 left), Food level 1, three corn rows, the room labelled Diner,
     2 worktops, washstand, oven, table, 2 chairs (2,210 left).
   - 7 Farm stands 4th on the House belt instead of 20th (end of 13zz-visit-builds.js): seen on the screen, works.
   - 8 The room panel grew past the bottom of the screen once Diner is on (13n5f0-rooms.js, rmPaint): written, builds, NOT looked at. Check: build mode, click a room's floor near the bottom, switch Diner on.
   - 9 NOT mended: a chair put beside a table faces away from it, so the diner goes on saying "2 chairs at a table" and nothing tells why. Idea: in updateHover (05, `if(tool==='item')`, just before `r4=`) set `rot` so that
     the chair faces the nearest table (`lotTableAt`, `footRect`) until R is pressed; put the flag back in doAct 'item' (06). And let the diner say "turn the chairs to the table" (13n5f-restaurant-lot.js, survey, `seats.length<2`).
   - 10 Small: a click on the lowest edge of the belt's labels (y about 710 of 720) goes through to the world.
   - Missing: finishing the chairs, first cooking, opening at the till, first guests, is the money enough.
   - Lint, gate and old saves have NOT been run since the lead's last merge (only build and syntax).
   - Hands: tools/worlds/new/first.py (beach to house), bhand.py (build mode: label texts, `tile=i,j`, `key=k`, `js=...`), again.sh (new build, same save). tools/restaurant/lot/hand.py plays the open diner.

## NOT STARTED
2. The diner's name and sign: at most 18 letters, cleaned; new item 'dsign' in 6-8 styles; on the menu board, the Gazette, the bill, the friend's profile page. (`#rmName` exists, 24 letters, saved in `state.lots[id].rm[].n`.)
3. Guests from every planet you've been to.
4. Phone orders (telephone in the diner, one at a time, Beetle or on foot, warm food tips better).

## FAULTS I KNOW OF
- 9 and 10 above. No page errors seen during the playthrough.

## LINES FOR CLAUDE.md
- `lotWhy(rec)` (04) = why a lot can't go there, in words; `Q_BUILD` (12q8) = quests shown in build mode; `_qHM()` = what the first house still lacks.
