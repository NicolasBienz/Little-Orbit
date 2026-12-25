# items-nature: the Red Monster's fight (25 December, code at 0dc7fd24)

## FINISHED since the last report
- Clap can be got away from (13i9-boss-clap `bhLock`); parry and stuck hands make him dizzy (13i9c-boss-opening).
- No safe spot against the outer wall (13i2 `bhRound`, `rim`). First look: hands draw aside; clouds stay out of his mouth (13i `bossClouds`).
- Fights with twelve weapon/seed pairs and film strips of all six moments looked at in first person. Landing gate OK 16/16, lint clean.
- Tests: tools/items/war/hide.js, fair.js, hand.py ("parry", "drink"). Notes: tools/weapons/BOSS.md.

## HALF DONE
- Nothing in the code.

## NOT STARTED
- Doors slamming and his end in THIRD person: only first person was looked at after the last changes (13i6-boss-hall `hallGaze`).
- After losing you wake 2.8 m from his door, and ordinary maze monsters can bite you there while you stand still (15 health in 6 s in one test). Idea: they leave you alone for a few seconds.
- Other dishes, other buffs; daggers and scythe with a player who parries.

## FAULTS AND DOUBTS
- One slap in 92 counted as not quite flat in 2 of 6 runs of `BBEATS(0,20)` (boss.js); at most 24 cm off the floor. Cause unknown.
- The two biggest hands (blows 4 and 5): `BLOWT(4,6,.5,1)` and `BLOWT(5,...)` in fair.js never got one to come, so whether you can get out of those in time is NOT checked.
- Rising through a big hand from below shows its red inside for up to .3 s.
- The whip won both its fights with parrying (7:54, 7:35); two fights are too few to say it's too strong.
- The first weapon table (without parrying) was made before the clap fix and missed some eyes: "at least" numbers.
- A script decides in all these fights. Nobody has played the new version by hand.
- fair.js and BBEATS need a fresh fight: after a win in the same page they give 0 slaps or nonsense; load the hall again first.
