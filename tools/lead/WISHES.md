# The user's new wishes (typed 24/25 December), and who does what

The words in quotes are the user's own. They come before everything else you were doing: push what you have first (unfinished commits start with "WIP:"), then start.
Rules for all: work on your own branch, merge `claude/elegant-bardeen-b8wglg` into it first; push after EVERY small finished piece (at a usage limit unpushed work is lost); before "ready to merge": lint, build,
`node --check` on the .mjs copy, look at it yourself in the test browser (pictures!), try it once with the real mouse and keys in a copy with DEV off (`DEV=0`), then `gate.sh`. Report in a few plain lines: what's done, what
isn't, what you didn't check. Two sessions never edit the same function: the files named here are yours, elsewhere only small additions, and say so. Texts in the game: short, stats only, no descriptions, no emojis,
right click = Interact. Recorded sounds, no beeps. Nothing may throw in a frame: a new call in 13-loop goes through `safe(fn,...)`. A thing's `userData` holds only plain data (numbers, text, plain lists) or things that may get lost
in a copy (00 leaves class instances and functions out when it clones).

| nr | what | session | branch |
|---|---|---|---|
| 8a | purple monsters: walls, running on walls, legs, the bug when killed | Maze rooms | claude/world-maze |
| 8b + 3 | "critical", hitmarker, the red beam over the Maze; then the flying fish | Mini bosses | claude/items-creatures |
| 7 | anti shark spray, crafting section Gadgets | Atlantis | claude/world-atlantis |
| 9, 11, 16 | statues: 4× the size, right height under ceilings and roofs | Boss A | claude/items-decor |
| 10 | mirrors rest when nobody can see them | G2 | claude/items-bath |
| 14, 15 | roofs: the wall under them in any look, no floor, solid | G4 | claude/items-city |
| 17 | walls: curved, 1/2 and 1/3; the wall kit | Stairs | claude/items-stairs |
| 18 | 50 new walls (five designers) | W3, LAND, Diner, G2 (after 10), Boss A (after 9) | their own |
| 2, 4, 5, 6, 12, 13 | beds from below, snow, flag pictures, turning free things, axe reach, copy icon | lead | — |

## 8a Purple monsters (Maze): 13h1, 13zx-maze, 13h3
"the purple monsters can currently hit you throu walls. fix that. Also they should be able to seamlessly transition from running on the ground to running through walls and viceversa. make them run through walls equally as often as running on
ground. … make them lose their legs in one hit of any melee weapon … the purple monsters get bugged when they are killed, fix that"
- How I read "running through walls": running ALONG the wall's face, like on the ground, half of their running time; never passing through one.
- No hit, sting, bite or leap lands with a wall (or a closed door) between the monster and you: a line from its head to your chest against the maze's walls, checked when the blow lands, not only when it starts. The same for mini bosses and mimics.
- Ground → wall → ground without a break: the body follows the edge (its up turns over about half a body length, the feet reach for the new surface one after the other, speed stays), also round inner and outer corners, over the top of a wall if
  that's natural, and back down to you when they attack: a leap off the wall. Film strips of each, from close by.
- Any melee weapon (every `WPN` weapon, the tools, boxing gloves, thrown blades) that hits a leg takes the leg off in ONE hit. Then it goes on with the legs it has: limps, drags itself, falls off a wall when too few are left.
- "bugged when they are killed": find out what happens (kill twenty in every state: on the ground, on a wall, in a leap, in a heap, without legs, far away, with a gun, with fire, two at once) and fix all of it: no body standing on, floating,
  shaking, half in the ground, no dead one that still hits or blocks, no counter that's wrong.

## 8b Critical, hitmarker, red beam: a new file 13zx-maze-marks.js (or 13h9f); then 3 the flying fish: 08 and 13zx-creatures
"Add a "critical" red text when a purple monster is hit in the head" · "add a hitmarker when you kill a purple monster" · "there should be a red beam of red chakra like the nine tailed fox in naruto in the sky where the boss is in the maze, the red beam
slowly dissapears when you reach the boss room."
- Critical: a red, hand-lettered cartoon "CRITICAL" that pops out of the head, wobbles and fades (.8 s), with a recorded crunch; every weapon that can hit a head, guns too. The hitmarker: white, short, at the crosshair (third person too), another one, bigger and red, for the kill,
  with its own small sound. Both drawn, not a font's sign. For all purple monsters, their mini bosses and the mimics.
- The beam: seen from everywhere in the Maze above the walls, so it shows the way: a column of boiling dark red energy with bubbles and tails of it curling round, lightning-like strands, a glow on the clouds and on the wall tops near it, slow pulses with
  the heart of the boss. An original look (no fox, no logo). It fades away bit by bit as you come near and is gone when you step into the hall; not there when the boss is beaten. Cheap: one or two draws.
- Flying fish: "i want you to redo the flying fish. keep the idea of the dragon wings but make it match the vibes of the game more." It's the winged fish in lakes and rivers (08, "winged alien fish"; Diary entry 'fish'; a spear catches one). New: 1930s rubber hose cartoon: a plump body with a big smile
  line, pie-cut eyes on the sides, thick ink outline, fins like gloves, dragon wings (ribbed, scalloped, folded along the body when it swims, snapping open for the leap, two or three flaps, a glide, a belly flop). Four kinds as now (their colours may
  change), better swimming (the whole body bends), a look back at you, near and far versions. Before and after pictures, from the shore, in the leap, on the spear, in the Diary.

## 7 Anti shark spray
"add an anti shark spray to the game. should be in a new crafting section claled gadgets"
- `CRAFT_SEC` (12v4) gets the section Gadgets with its own icon; look which things belong there too (the remote of the diving bell, the drill?): only move what's clearly a gadget. The spray: a real little can with a cartoon label, held in the hand, used under water (left click, hold): a cloud of
  bubbles and orange-ish ink in front of you; crocodile sharks, megalodons and the smaller sharks among the fish turn away, flee and leave you alone for a while (a buff with its icon and time). Uses per can, a bar on it. Ingredients from Atlantis and home so that a beginner can make it before his first
  deep dive. First and third person, own animation (shaking the can first), sound recorded, what the sharks do at the first whiff.

## 9, 11, 16 Statues: SIZE_OPT and what works out the room above (05), 13zx-ornaments2
"the max size of statues should be 4 times more" · "when a statue has a ceiling over it, it calculates the max allowed height of the statue if it had a statue base, even when it doesnt currently have one. fix this" · "the statues are also not allowed to be bigger size when
there is a roof over them, even if the statue is placed on a "lower 1m" tile. this means the statue has plenty of free space over it but the game thinks its at the limit"
- The limit under a ceiling = the real free height above the very spot (from the lowered or raised tile it stands on, or the table; up to a floor, a ceiling, or the roof's real slope above it) against the real height of this statue in its present look (with or without stone, this style). All sizes 4× the present maximum in the open.
- Placing, the size slider, moving, changing the look, adding a floor or a roof later. Far versions and shadows at that size. Room it takes and bumping into it follow the size. Leave 'hlrifle' (12o2) alone.

## 10 Mirrors: 12w7 mirrorTick, 12w7b
"make sure mirrors stop reflecting when not looking at them, when they are in a different room than you, or when you are too far away, to improve performance"
- Not drawn: outside the picture, behind you, seen from behind, too far (by graphics quality), or no line of sight to it (another room with walls between; a door or window between lets you see it: then it does reflect). It keeps its last picture then, no black, no jump when it comes back (first frame at once). Measure before and after (4 mirrors in a house) and write the numbers.

## 14, 15 Roofs: 12w2, 13zx-roofs, 13zx-roofs2, 11 (what you bump into)
"if a roof is tall, it creates a wall under it. i want to be able to customize the wall too" · "the roof currently creates a floor automatically under it, which has no hitbox. i dont want it to create that floor, only the roof with the wall if its a tall roof. the roof and wall do need hitboxes"
- No more plaster ceiling or floor under a roof: from inside you see the roof's underside (rafters, boards: draw it well, it's now seen), and from outside at the eaves too. Rain, snow and light rules for "what is under a roof" stay right.
- The wall under a roof (gable ends and the raised part) gets a row Wall in the roof's panel: any of the walls (`WALLS`, also the new ones: ask the wall kit, see tools/walls/BRIEF.md), or "Like the house" (as now, the default). Doors and windows aren't needed there.
- Solid: you can't walk or fly the builder's camera's body through a roof or that wall, from any side, on foot, jumping, on the hoverboard, wall riding; you stand on the roof as now; from inside you bump your head on it. Shots, water, creatures too.

## 17, 18 Walls: tools/walls/BRIEF.md

## 25 December, evening: economy (built, 13zz9; tools/economy/PLAN.md)
"Every playstyle should be able to earn a similar amount of money per hour, and earn equally more currency per hour the more they progress. i was thinking fabrics could cost exponentially more, the more fabrics you have. this way you wouldnt be able to automate infinitely. restaurants, zoos, theme parks and hotels should work pretty similarly." · "Besides getting currency, skills alsso give resources. (…) These resources can be stacked in the player's storage or sell and trade in the market planet." · "Build the economy"

## 25 December: "The rocket doesn't appear in creative" (fixed, online)
