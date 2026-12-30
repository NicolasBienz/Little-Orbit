# The animals that aren't on the farm, in the zoo or in the sea

One line per animal. First as it was (audit, 29 Dec), below as it became. "Solid" = registered with LIV (11c-live-bodies.js).

## As it was

| animal | file, function | what it does | hitbox | eats what, how | habits | reactions | sleep |
|---|---|---|---|---|---|---|---|
| Marmot | 12q4 `MARMOT` `marmotTick`, 12q5 carry/stay, 12q5b companion, acts `MMA` 13zx-creatures4 | walks, stands up to sing, 7 acts | none (you walk through him) | a dandelion held in the paws | sun, look-out, wash, "dead", dance | hello, pet, carry; doesn't mind running or hits | lies down at night |
| Cool Ass Monkey | 12n `MONKEY` `monkeyUpdate`, acts `MKA` 13zx-creatures4 | leans, walks, 13 acts, no hands (in his pockets) | none | nothing | sit, sleep, scratch, stretch, dance, moonwalk ... | nods, startles | sits asleep |
| Roadrunner in its box | 07 `makeEngineBird` | runs while the engine burns, else idles | its glass box, part of the rocket | nothing | none but the model's own idle | none | none |
| Bats (mine) | 13g5 `mnBats` | hang; fly up when you come, back to the roof | none (tiny) | nothing | none | flee | hang |
| Crystal crabs | 13g5 `mnCrabs` | wander, carry a piece home, hide | none | nothing (carries crystals) | hide | hide when you run | none |
| Glow worms | 13g5 `mnWorms` | hang and glow | none (points of light) | nothing | none | go dark near you | none |
| Old Mo | 13g5 `mnMoT` | sleeps, breathes, wakes when stroked | none | nothing | sleep | patted | always |
| Chip the canary | 13g9e `MCNRY` | sings at home, flies ahead, waits, comes back | none (tiny) | nothing | sing | leads you | none |
| Inkwell's cats (5), dog | 13s4b `INKA.L` `inkAniStep` `inkStrayTick` | walk, sit, lie, stretch, groom, look | none | nothing | 5 | pet | lie |
| Inkwell's pigeons (16) | 13s4b `INKA.P` | walk, peck, fly up | none (tiny) | pecks at nothing | 2 | fly up | none |
| Pigeons on the roofs | 13s9f `W.birds` | fly off in the chase | none | nothing | none | fly off | none |
| Duck family | 13zy-car-scenic `D` | cross the road for a slow driver, once in a while | the car stops for them | nothing | walk in a row | none | none |
| The chariot's goats | 13f3 `beast(g,'goat')` | gallop, trot off when the chariot is lost | the chariot's own (enemy) | nothing | none | trot off | none |
| Fountain birds (2) | 13zx-fountains4 `BD` | hop, look, bathe, flee | none (tiny) | nothing | bathe | fly off | none |
| Butterfly, ladybird on plants | 13zx-plants8 `PLN.guest` | land, sit, fly off | none (tiny) | sits on blossoms | 1 | none | none |
| Fireflies | 13e4 l.129 | warm still summer nights | none (points of light) | – | drift, blink | none | by day gone |

Wild life on the meadows, in the woods and at the lakes of the home planets: none at all. War dogs and the elephant are enemies, the farm, the zoo and the sea have their own lists, nobody lives on Lumbra or works there.

## As it is now (30 Dec)

How it is built. 13zy-ani-0kit `ANK`: kinds, one queue of steps an animal (go, do, fly, fn), acts, perches, props, crumbs; `ANK.bird(id,{name})` makes a small bird from a shape `ANK.SH[id]`. -1shapes the bodies (CRK, 13zx-creatures), -2wild the home planets, -marmot marmot and monkey, -ink Inkwell, -mine the mine (bodies in 13g5), -town everything small elsewhere. A guest (`A.gst`: at a fountain, on a plant) isn't counted by `ANK.world`. Every solid one is in LIV (11c) with capsules that follow the drawn limbs; each header = manual.
With food in your hand that you never give, they wait some 40 s, then live on for a minute before they try again (`A.bp`, `A.bt` in `sense`, 0kit).
All of them: notice you, dodge or flee from running, blows and shots (nobody dies), come back later, take one piece of food out of the hand on a right click and earn nothing, know no text. Nothing is saved.

| animal | hitbox | eats, how | habits | you | weather, night |
|---|---|---|---|---|---|
| Squirrel | capsules | digs up a nut and nibbles it, berries; drinks | climb, bury, dig, wash, tail, flop, flick, stretch, sniff, scratch, look | alert, flees up a tree, comes for food | snow, night: in its tree |
| Hedgehog (with young) | capsules | roots for worms, berries, drinks | scratch, stretch, shake, anoint its spines, look, call, ball, sleep; the young walk behind | curls up when touched | by night only |
| Robin, tit | capsules, soft | peck, tug a worm out, berries, drink | sing, preen, court, fluff, scratch, stretch a wing, bathe, look, sleep, fly between trees | fly off, come for grain | asleep in a tree at night, no singing in rain |
| Heron | capsules | stalks, spears a fish; drinks | still, preen, shake, sun, scratch, stretch, yawn, on one leg, sleep | walks off, flies, comes for fish | any lake; sleeps at night |
| Frog | small, soft | snaps flies with its tongue | croak, gulp, wipe, shuffle, stretch, shed its skin, float, dive, bask, look, sleep | dives in | croaks at night and in rain; winter: gone |
| Butterfly | none (tiny), dodges | sips | spiral, sun, clean, walk, shut | flutters off | under a flower in rain and at night |
| Marmot (12q4, -marmot) | capsules | a root it digs up, a dandelion, fruit and greens in both paws; drinks | sun, look-out, wash, "dead", dance, sing, scratch, yawn, sniff, wave | hello, pet, carry, runs after a blow | lies down at night |
| Cool Ass Monkey (12n, -marmot) | capsules | fruit out of your hand with his mouth (the hands stay in his pockets), grazes a stalk | lean, sit, dance, moonwalk, scratch, straw, yawn, look ... | nods, startles, takes fruit | sits asleep |
| Bats (mine) | small, soft | moths in the air, fruit held in the feet | hang, look, wash, yawn, scratch, stretch a wing, shuffle, squabble | flee, but not if you creep; one comes for fruit | mine: no weather |
| Crystal crabs | capsules | scrape glowing moss with the claws | carry a piece home, wash their eyes, clap, wave the big claw, doze, square up | hide, run sideways | none |
| Glow worms | none (points of light) | catch a midge on their threads | pulse, draw the thread in | go dark near you | none |
| Old Mo | capsules, big, you can stand on him | glowing shrimps, a fish thrown to him | sleep, yawn, roll, dig, wave | patted; food goes before the pat | none |
| Chip the canary | small, soft | seed | sing, preen, hop, lead you | on your hand | none |
| Inkwell cats (5), dog | capsules | a fish down to its bones, drinks; the dog a bone, snaps flies | sit, lie, stretch, groom, roll, pounce, rub, arch, knead, sleep; dig, scratch, shake, sniff, howl, bow, pant | pet, feed, run after a blow | under roofs in rain |
| Pigeons: Inkwell, Bolon's square, chase roofs | small, soft; none on the chase roofs | peck crumbs, drink | court, preen, fluff, sleep, bathe | fly up, come for grain; off when the chase comes | Bolon by day only |
| Duck family (13zy-car-scenic) | capsules, soft | mother and young dabble in the grass | preen, flap, shake, sit, stretch, look, walk in a row | they stay when you get out and are quiet, come for grain, run after a blow | clear days only |
| Freed goat (13f3 chariot, `GOATS`) | capsules | a thistle that gets shorter, chews | scratch, stretch, shake, leap, lie, sleep, bleat, butts what isn't there | comes for bread and greens, runs off after a blow | none on Sparta; three at most |
| Fountain birds (13zx-fountains4, `ANK.bathers`) | as robin and tit | drink at the rim | bathe, hop, preen, sing, court | fly off | dry days, running water |
| Ladybird on a watered plant (`ANK.lady`) | none (tiny) | greenflies, one by one, each gets smaller | walks on the real leaves (one ray a step), stops, cleans its feelers, lifts its cases | flies off from noise | only after watering |
| Roadrunner (07) | its glass box | five grains off the wheel's tread, right down (`U.tip`) | doze, look round, preen, run for fun | knock on the box | none |

Left out, and why: fireflies (13e4: points of light, part of the weather) · Mecharis' clockwork birds (13r8d: machines) · war dogs, elephant and the Bronze Rooster on Sparta, Boris the worm, mimics, monsters (enemies) · the dog that runs off with the truce's ball (13f9g: part of that event) · moles of the camp (people) · pets in a shop window (13zx-shops: goods) · parrot at the till, penguin in the hotel's bath, fly over a plate on Bolon (13n5: tasks of a shift) · the carousel's horses · Pip's animals (farm) · Lumbra (nobody works there).

Later the same day (0kit, 1shapes, 2wild): a begging animal looks for a place beside you when the one in front is taken (`beg`; on lots none is free, so beside a lot they stay off and you walk to them). Heron: the neck is an S folded on the breast in flight, asleep and hunched on one leg (`P.hun`). Hedgehog: a bone of its own, `Fringe`, closes the ball over the face when it rolls up (scaled to nothing else).
Fed with the real right button: `UP_PORT=.. python3 tools/items/feedwild.py squirrel:fapple hedgehog:fbeef heron:ffish frog:fprawn robin:fcorn tit:fcorn` (header: how to set up; New Home with lakes, daylight): each took one piece, no coins, no XP.

Tests (tools/items, header of each): anitest `ASTRIP AWILD` · anisolid `ASOLID ACROWD` · anibody `ABODY(k,i,food)` 8 sides, one meal, one blow · aniworlds `AWORLDS` three sizes, rain, night · aniink, animine, anitown strips · duckfeed, goatfeed, goatday. Pictures: tools/lead/open/an-small.
