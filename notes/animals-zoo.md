# The zoo's animals (an-zoo)

Where: Bolon's zoo (`ZOO.herds`, 13n3 `zooStep` decides, 13zx-creatures3 `CRZ` draws; keeper's work 13n6f-h) and at home: `bgllama`, `bgcapy`, `bgbirds` (13n8, styles 13zx-farm3), `mgzoo` (penguins, 13zx-business), meals 13zy-zoo-herds.

## As it was (29 Dec)

Nobody had a hitbox, nobody noticed the player (only hungry pens turned to him, `bzpMind`), nobody ate out of a hand, a hit did nothing; there was no food in any mouth except the monkey's banana. At night nothing changed in the zoo; at home llamas and capybaras lay down.

| animal | habits it had | ate | slept |
|---|---|---|---|
| llama | walk, graze, lie, look, shake, hum | head down, nothing in the mouth; hay shed and trough unused | lay down (home) |
| giraffe | walk, drink pose anywhere, reach pose anywhere, look | nothing; trees, hay basket and trough unused | no |
| jaguar | walk, sit, lie, stretch, groom, look | nothing | no |
| capybara | walk, graze, bath, swim, sit, lie, shake, look | head down | lay down (home) |
| tortoise | walk, graze, tuck, tall, rest | head down beside the leaves | no |
| penguin | walk, swim, preen, bray, flap, shake, look | caught thrown fish, head bobbed | no |
| booby | preen, look, flap, shake, blue-foot dance | as the penguin | no |
| flamingo | walk round the pond, sieve, one leg, preen, look, shake, wings | sieve | no |
| parrot, macaw | fly, preen, bob, look, flap, doze, tilt | nothing; fruit dishes unused | no |
| toucan | as the parrots | nothing | no |
| condor | preen, look, shake, suns its wings | nothing | no |
| monkey | hop, scratch, groom, look, banana, chatter | a banana that never got smaller | no |

## As it became (30 Dec)

Two files. `13zx-creatures3b-moves.js` (`ZLV`): what each can do, on its bones (`ZLV.A[kind][act]`); its shape for bumping (`ZLV.SEG`). `13zy-zoo-live.js` (`ZLW`): where and when (its header is the manual). Every kind drinks and eats with its food in the picture, sleeps at night (jaguar by day, awake at night), startles, greets, is solid on its bones (LIV 'zoo', 'zoohome').

| animal | hitbox | eats | habits | with others, people, you | sleeps |
|---|---|---|---|---|---|
| llama | body, neck, head, 4 legs; carries you | tears grass, hay at the manger (chews sideways), drinks at the trough | look, hum, spit, nibble its flank, scratch, roll in the dust, pronk, stretch, shake, alert, lie | noses touch, neck wrestling, the young one keeps by its mother, climbs its hill; comes for food in your hand | folded up, head down |
| giraffe | the same; you walk under it | leaves of both acacias and the basket with a long tongue, drinks with its legs spread | ruminate, lick its nose, flank, stomp, doze, rub on the trunk, lie | necking, greet | short, lying, neck back |
| jaguar | the same, tail | holds the meat down and tears it, laps at its pool | groom, roll, stretch, roar, sharpen claws on the log, pounce at the tyre, sit in the pool when hot | rubs along the other one | by day, on its side |
| capybara | body, neck, head, legs | grass, the melon heap, drinks at the shore | sit, scratch, roll, yawn, sneeze, call, shake, bathe (in and out by turns) | groom each other, greet | lying |
| tortoise | shell, neck, legs; carries you | stretches for the heap, bites and pulls, drinks | bask, tall stand, dig, yawn, tuck in, rest in the shade | head bobbing face to face | drawn in |
| penguin | body, head, wings; doesn't carry | fish head first, thrown back | bray, bow, preen, stone in the beak, stretch, sneeze, shake, dive in and leap out, porpoise, walk in a line | bow and stone in pairs | standing, beak under |
| booby | small, dodges nothing (it sits) | fish head first | dance with a stick, sky point, flutter its throat, preen, scratch | shows for people | beak in its back |
| flamingo | legs, body, neck | the beak upside down through the water | one leg, salute, flag (all at once), bathe, preen | keep their distance in the ring | one leg, head in its back |
| condor | body, wings | holds the meat with its feet and pulls | spread wings, hiss, preen | - | hunched |
| parrot, macaw, toucan | too small to block: they fly off | fruit in the foot (toucan throws it up and catches it) | hang, bob, screech, wipe the beak, tilt, preen, stretch | come nearer for food | one foot, fluffed |
| monkey | too small to block: it jumps off | peels a banana, cracks a nut with a stone | groom, tumble, chatter, threaten, scratch | grooms others, begs from people | curled |
| old penguin house (one piece each) | the house's own | - | look, bray, bow in pairs, preen, shake, stretch, hop, steps | look at you | dozing |

Home pens: llamas go to the hay and the trough, the capybaras on land to the crate, the shore and the front (`CPN`), first look of a pen only; in the styled pens they do everything on the way they already walked. Feeding by hand: right click, one piece, nothing earned; `ZLW.K[kind].eats`.
Speed (zoobench, ms a frame): before .34 · after .32 to .36 (those out of the picture are posed every sixth frame).
Traps: `B.S` of a CRK.Body is its size (don't write to it); `A.W` belongs to 13zy-zoo-herds; an act is cut short when `S.tv` or `S.v` > .05.
Tests: `tools/items/zoostrip.js` (poses), `zoolive.js` (a day fast, who is inside whom), `zoolive2.js` (you).
