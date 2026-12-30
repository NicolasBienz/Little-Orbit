# The farm animals: before and after

Common to all, after: 11c (hitboxes on the bones, hand feeding, blows and shots), 13zx-farmlife-0brain (what to do next, where to walk). They roam up to 3.6 m round the spot where they were placed; the record never moves, so harvesting, the star, selling, moving and old saves are as before. In the building view, in Pip's job with Buttercup and as an icon the old poses of 12v6 run. Nothing they do earns anything.
Reactions of all: they look at you, come when they know you (`tame`, not saved), eat out of your hand (right click), run off from a blow, a shot or noise and don't beg for 25 s after one. Nobody dies.

## Before (12v6, 13zx-creatures2)

| animal | what it did | hitbox | ate | habits | reacted | slept |
|---|---|---|---|---|---|---|
| cow, `AN_DO.cow` | a step or two, .24 m round its spot | a square of the grid | head down, nothing to see | chew, graze, look, step, toss | hop at the harvest | never |
| bull, calf, `AN_DO.bull` | as the cow | a square | head down, nothing to see | the cow's, calf also paws | hop | never |
| turkey, chick, `AN_DO.turkey` | .34 m round its spot | a square | pecked at nothing | step, strut, peck, look, flap | hop | never |
| hen, rooster, `CRK.henPose` | .42 m round its nest | none | pecked at nothing | step, peck, scratch, look, preen, dust, sit, flap, lay, crow | hop | never |
| bees, `anBees` | seven, eight fixed little flowers at the hive | hive: a square | sat on a flower | a round trip | ring at the harvest | never |

## After (13zx-farmlife-1cattle, -2birds, -3bees)

| animal | roams | hitbox | eats and drinks | habits | sleeps |
|---|---|---|---|---|---|
| cows (6), bulls (5) | 3.6 m | body, neck, head, legs, the cow's churn; you can stand and ride on them | grass or hay in tufts that get less, crumbs, a stalk in the mouth, chews; from a hay bale; drinks from fountains, tubs, the lake | graze, chew the cud, lie (front knees first), stretch, look, lick, scratch, shake, flies, rub on a tree, groom one another, call and answer, follow the herd's leader, shelter; bull: paw | lying, head on the flank or chin down |
| calf | 3.6 m | the same, smaller | as above | also gallops about playing | as above |
| turkeys (5) | 3.4 m | body, neck, head, fan | scratches, steps back, pecks grain and worms, drinks | forage, strut for each other, gobble together, dust bath, preen, flap, stretch, sit, look, follow, shelter | roosting, head tucked in |
| chick | 3.4 m | body, head | pecks grain | forage, follow, flap, sit, look, wander | a ball, head tucked in |
| hens (4) | 3.4 m | body, neck, head, tail | as the turkey; a worm in the beak, others try to steal it | forage, dust bath, preen, flap, stretch, sit, drink, peck a lower one away, lay on the nest | roosting, at the coop if there's one |
| rooster | 3.4 m | the same, taller | as the hen | also crows (always at sunrise), courts with a dropped wing, calls the hens to grain | as the hen |
| bees | flowers, crops and fruit trees up to 7 m off that stand there; else the hive's own | hive: solid. Bees: none, a finger long, they fly round you | crawl on the blossom, dip in, yellow legs on the way home | round trip, waggle dance on the board; two come to something sweet in your hand; six after you when the hive is hit (no damage) | night, rain, snow: inside, two fan at the door |

Test: `tools/items/farmcheck.js` (after lot.js, sun.js, livecheck.js), film strips `tools/items/strip.py`.
Traps: an animal that's ready to harvest can't be fed (harvesting wins). A test that holds food makes them all come begging: empty the hand first. `LV.sky` before anything that depends on day or night. tools/worlds/go.js replaces `NODRAW`: load livecheck.js again after it, or the clock stands still.
