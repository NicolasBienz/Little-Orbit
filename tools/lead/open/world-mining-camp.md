# claude/world-mining-camp: Bolon's hotel and store (stopped 2026-12-25, about 14:35 UTC)

## FINISHED (pushed, tried in the test browser)
- Surprises in ordinary shifts. Hotel (13n6l): sleepwalker, stuck lift, pillow fight, walking suitcase, penguin; at the desk a forgotten number and a star in disguise. Store (13n6m): tower of tins, long coat (the inspector), two customers and one thing, flash sale, monkey; at the till a broken till, a child, something under the coat. Any shift can have them: `BSU.wrap(id)` (13n5j2).
- Exams `hoexam` (13n6l) and `stexam` (13n6m), level 4. The hotel's was passed by mouse and keys (18-19 done, 0 mistakes), the store's too (5 stars; an earlier run 2.5, see FAULTS).
- Prizes for home: bgbell, bgtill, bgapron (13n6l, end); they answer a right click (13zy-use-poke). The bell was seen to arrive on the exam's card.
- Store: a crate for a full stand can be put down again. Hotel: a wrong room counts once. The stuck lift no longer breaks the start of a shift.
- 11-walking `fpUnwedge`: nobody stays stuck in a gap between two things.
- By mouse and keys at one or two levels each: porter, housekeeping, room service, reception, evening manager, till, advice, window, store manager.
- Restaurant, one save from the first shift, no points set (tools/worlds/bolon/career.js; a bot, shift length + 35-45 s between shifts): minutes per level 3, 8, 12, 21, 42 (good player), 3, 9, 28, 21, 63 (clumsy).

## DONE on wip-bolon2
- Hotel, store and restaurant careers played from an empty save (tools/economy/PLAN.md, notes/bolon.md): level 5 after 60, 57 and 86 minutes with a good stand-in player. Pay follows the whole career; stars after the last level.
- Both exams by mouse and keys; the 7 zoo and park specials; every kind of shift once by real mouse and keys; letter keys during shifts; pictures of penguin, pillow fight, quarrel; the gaps he can stand in.

## NOT TESTED
- Creative, save and reload, frame time, gate.sh with this work. The shift leader's gestures on R while other keys are off: only through lead.py (5 stars).
- Zoo and park careers hour by hour; every shift at every level.

## FAULTS KNOWN
- One of 8 store exams at 2.5 to 3 s fell flat (nothing done for 100 s, no error); not seen again, exam.py now prints what the player was doing.
- The restaurant's shift leader with the critic pays about 2.4 times the goal to a perfect player; the restaurant exam pays the bot little (by hand 5 stars).
- `CAREER('food',{keys:1})` can't wash dishes (0 stars): use keys:0 there.
