# claude/world-mining-camp: Bolon's hotel and store (stopped 2026-12-25, about 14:35 UTC)

## FINISHED (pushed, tried in the test browser)
- Surprises in ordinary shifts. Hotel (13n6l): sleepwalker, stuck lift, pillow fight, walking suitcase, penguin; at the desk a forgotten number and a star in disguise. Store (13n6m): tower of tins, long coat (the inspector), two customers and one thing, flash sale, monkey; at the till a broken till, a child, something under the coat. Any shift can have them: `BSU.wrap(id)` (13n5j2).
- Exams `hoexam` (13n6l) and `stexam` (13n6m), level 4. The hotel's was passed by mouse and keys (18-19 done, 0 mistakes), the store's too (5 stars; an earlier run 2.5, see FAULTS).
- Prizes for home: bgbell, bgtill, bgapron (13n6l, end); they answer a right click (13zy-use-poke). The bell was seen to arrive on the exam's card.
- Store: a crate for a full stand can be put down again. Hotel: a wrong room counts once. The stuck lift no longer breaks the start of a shift.
- 11-walking `fpUnwedge`: nobody stays stuck in a gap between two things.
- By mouse and keys at one or two levels each: porter, housekeeping, room service, reception, evening manager, till, advice, window, store manager.
- Restaurant, one save from the first shift, no points set (tools/worlds/bolon/career.js; a bot, shift length + 35-45 s between shifts): minutes per level 3, 8, 12, 21, 42 (good player), 3, 9, 28, 21, 63 (clumsy).

## HALF DONE
1. The last restaurant level is too long (42-63 min). Changed, NOT TESTED: an exam counts 1.5 times for the career, passing it first brings 50 points (`S.lpx`: BRC.prize in 13n5j2, `pay` in 13n5g). Check: build, then `CAREER('food',{n:3})`, `CAREER.go(3)`. The bot is bad at the exam (1.5-3 stars) and at the till with skill .55 (0 stars), so its times are too long rather than too short.
2. Exams after the last change (owners arrive closer together, goals 23 and 25 in place of 18 and 21): not played again. Check: tools/bolon/play/exam.py hoexam|stexam [seconds to think].
3. Pictures: penguin (now on the bath mat, not behind the curtain), pillow fight (two children) and the quarrelling pair (moved away from the till) not looked at again after the change. Check: HSUR in tools/worlds/bolon/surprise2.js.

## NOT STARTED
- Special shifts of hotel and store measured (pay, stars); hotel and store careers hour by hour (career.js has no player for them; the thresholds are the restaurant's).
- Every shift at every level from first to top; panels at 1024x640 for the new things.
- Creative, save and reload, frame time, gate.sh with this work.
- tools/worlds/MAP.md and tools/bolon/play.md: 13n6l, 13n6m, exam.py, career.js, pockets.js.
- Zoo and park (tell the lead first).

## FAULTS KNOWN
- stexam: in one run by keys the player spent about 100 s failing to reach a crate of tins near the entrance (3.3 m away). Player's fault or the game's: not found out.
- Housekeeping at level 1 by keys: only 5-6 rooms' jobs done, 4 mistakes, ₵70 a minute, below the ₵100 wanted. The player is slow on doors; look whether people are too.
- tools/worlds/bolon/pockets.js (10 cm steps) lists tiny pockets at the restaurant (7.1,-8.1; -6.2,1.8; 6,1.8; 11.6,5.4) and the hotel (9.7,-11.1); not looked at. It misses thinner ones; fpUnwedge gets you out.
