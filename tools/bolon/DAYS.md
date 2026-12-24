# Checking Bolon's days

On the test browser (tools/items/up.sh), on Bolon (start, vclock, plock, pt, bol0, ptime from tools/headless), load a file with `sh tools/items/r.sh file <file>` and call it with `r.sh eval "<call>"`:

- `day-audit.js`: `AUD(dt, to, {poses:1})` plays a whole day in about 1.5 s: who overlaps, who is off the walkable ground, who is stuck, who misses the evening chiva, takings per place. Good: late 0, stuck under 20, overlaps under 30 (person-seconds in a day of 78 people). "Outside" is nearly all the places at the bus stop and behind the counters.
- `day-count.js` (after day-audit): `CNT(days)`: how often each scene happens in a day.
- `day-overlaps.js`: `OVLAP(dt)`: which pairs overlap and what they were doing; where the late ones spent their day.
- `day-hang.js`: `DAYHANG(dt, days)`: anybody who spends most of a day in one place.
- `day-strips.js`: `FOL([[name, N => is it this one, angle, distance, height], ...], seconds, pictures)`: a film strip each (a JPEG data URL). Needs `SKIP` from the film helper in it.
- `day-places.js` (after day-audit): `PLC(dt)`: restaurant guests, who ate, most inside, and how many visitors are at each place every .05 of the day.
- `day-average.js` (after day-places): `AVG(dt, days)`: the same table averaged over several days, with late, stuck and overlaps for each.
