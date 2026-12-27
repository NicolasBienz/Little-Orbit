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

- Save and reload after a shift and in the middle of one at all five places, a save made before the change (06cf911), Creative at all five; big delivery; frame time (tools/bolon/play/frame.js); zoo and park careers hour by hour.

## NOT TESTED
- gate.sh with this work. Reload in the middle of an exam (the test browser died there). Every shift at every level. Frame time of the evening manager and the store manager.

## FAULTS KNOWN
- "Special shifts pay 40% more" (level 4 of a place) does nothing: the pay on top is capped at 1.4, which a special shift reaches without it. Either the cap or the line has to change.
- `CAREER('food',{keys:1})` can't wash dishes (0 stars): use keys:0 there. person.js sometimes stays in a pen in the feeding shift (0 stars).
