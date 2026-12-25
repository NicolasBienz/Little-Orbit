# items-creatures: mini bosses of the Maze (25 December 2026, 15:36 UTC)

## FINISHED
- Balance. Scripted player (keys and mouse events, DEV=0), full health, no armour, no potion. Mace / cowboy pistol, wins:
  king 1 of 6 / not fought again · chef 2 of 6 / 1 of 4 · Longarms 3 of 6 / 2 of 4 · Mother Lump 3 of 6 / 1 of 4 · One-Two 1 of 6 / 3 of 4 (pistol at 114 health, now 108).
  Few fights each, so read them as "about 1 in 3", not as exact shares: the king was 4 of 6 just before he got 9% quicker and 7 more health.
  Knobs, one row a kind, explained in 13h10a's header: `pace`, `quick`, `far`, `hide`, `hp`.
- Blows seen coming, earliest one that lands (measured, final speeds): king .70 s, chef .75, Longarms .77, Mother Lump .70, One-Two .62.
- Walls: wall, pillar, closed gate = 0 hits for all five; in the open all of them land. Run before the very last change (speeds and health only, no attack's reach).
- Merge with the guard/parry work: a thrown thing can be parried AND leaves you 1.3 s after a hit (13h10a tossTick).
- Lint, syntax, gate OK on 9170b3ea. tools/worlds/maze/bot/rounds.sh runs (one fight).

## HALF DONE
- Nothing.

## NOT STARTED / NOT CHECKED
- Real mouse and keys by hand since the speed-up (chef and Longarms were done before it).
- King with guns, and water shot and rare weapons (nodachi) against the new numbers; nodachi won 10 of 10 before the speed-up, 1 of 1 against the king now.
- Parrying a mini boss's thrown thing in a real fight (the two pieces of code were only joined and built).

## FAULTS KNOWN
- One-Two may be a bit easy with a pistol (3 of 4, though it takes about 105 s).
- WARN() throws "concat of undefined" the first time after GOTO: the lair isn't there yet, call it again.
