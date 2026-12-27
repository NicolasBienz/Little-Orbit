# Every playstyle from scratch (the user, 27 Dec 2026)
"The most important part is that the game is fun and balanced from the start, so work only on starting from scratch with each playstyle, and try to advance as quick as possible, to see if any playstyle is too far ahead of another. For this you will have to try out every playstyle from scratch, and try different approaches for each. When I come back I want some problems fixed, and ideas of how the game could improve for each playstyle and for the economy in general. Each playstyle has to be fun. If something is too repetitive mention that too."

The Completionist is left out (the user: "just an idea i had, you can skip that one"); the Builder is gone, the Manager has all of his. Seven to play: Killer, Automator, Wizard, Miner, Explorer, Manager, Roleplayer.

## How
- An empty save in the players' build (`DEV=0 python3 tools/test_build.py . /tmp/<yours>`), nothing given, no console money, no teleport of goods. The profession is chosen on the real screen. Every playstyle at least three approaches: (a) what the goals on the screen lead to, (b) the fastest money, (c) the fastest levels/ranks, or what a player who likes this style would do.
- One ruler: `pace.js` (PACE). A bot may press the keys, but the minutes must be honest: walking at walking speed, aiming and choosing count (`PACE.skip`). First hour in all approaches, the best one 90 minutes if it can be done.
- The start that all share (rocket repair, own planet, first house) is played once by hand for every tester's own save; written down apart from the style's own minutes.
- Raw logs in /tmp/ps/<style>-<approach>.json, table with `table.py`, text in `<style>.md` here.
- Goals: ₵100 a minute at rank 1, 1,000 at rank 10 (`ecoGoal`), about 10 levels in the first hour or two; styles within about 30 % of each other over the first hour; something new (thing, place, skill, person) at least every 5 minutes; nothing the same for more than about 4 minutes on end.
- Clear faults and numbers that are plainly off are fixed at once (measured before and after). What changes how the game plays, or goes against CLAUDE.md's rules, is only written down as an idea.
