# What swims: every animal, before and after

Group "sea" (Atlantis and the lakes at home). Seen with `tools/animals/sea.js` (one animal alone, contact sheets, film strips, BENCH).

## Before (29 Dec)

Nobody had a hitbox (no LIV entry): you swam through all of them, the whale too. All meals but the whale's were missing: hunters only marked a fish as gone. Sleep: nobody.

| animal | file: function | what it did | hitbox | ate | habits | reactions | slept |
|---|---|---|---|---|---|---|---|
| sardine | 13m5b `fshStep` (ball) | circles in a ball | none | never | 1 | scatters | no |
| clownfish | 13m5b `fshClown` | circles over its anemone | none | never | 2 (circles, hides) | hides in the arms | no |
| blue tang, yellow tang, angelfish, butterflyfish, idol, parrotfish, anthias | 13m5b `fshStep` | keep a slot round a travelling middle | none | never | 1 | scatter | no |
| lionfish, grouper | 13m5b `fshStep` | the same, alone | none | never | 1 | swims off | no |
| pufferfish | 13m5b `fshStep` | the same | none | never | 2 (blows up) | blows up | no |
| barracuda | 13m5b `fshStep`, `fshHunt` | patrol, dash through a shoal | none | a fish vanished, no bite seen | 2 | swims off | no |
| tuna, manta, sunfish | 13m5b `fshStep` (loop round the world) | travel | none | never | 1 | swim off | no |
| turtle | 13m5b `fshStep` | swims like a fish, never came up for air | none | never | 1 | swims off | no |
| lanternfish, anglerfish | 13m5b `fshStep` | the same in the trench | none | never | 1 | scatter | no |
| seahorse | 13m5b `fshStill` | sways on its stalk | none | never | 1 | none | no |
| moray | 13m5b `fshStill` | looks out, breathes, draws back | none | never | 2 | draws back | no |
| jellyfish | 13m5b `fshJelly` | pulses, stings you | none (stings) | never | 1 | none | no |
| crab | 13m5b `fshCrab` | sidesteps, claws up | none | never | 3 | threatens, runs | no |
| octopus | 13m5b `fshOcto` | creeps, squirts ink, goes pale | none | never | 3 | flees | no |
| dolphin | 13m5b `fshDolphin` | races and leaps | none | never | 2 | none | no |
| whale, squid, crocodile shark, megalodon, giant squid, swordfish | 13m6, 13m6b | travel, hunt each other, hunt you | none | the whale swallows a squid; the others' prey vanished | 3 to 6 | hunt you | no |
| Pico the dolphin | 13m9f `atxPicoStep` | caught in the net, free, tows you | none | never | 3 | follows you | no |
| Granny Moss | 13m9j `atxGranStep` | swims to the next thing you need | none | never | 3 | waits for you | no |
| winged fish of the lakes | 13zx-fish, 08 `fishUpdate` | swims, leaps, flies to the next lake | blade and shot (13zy-fish-kill) | never (it has no mouth: the user's rule) | 4 | darts off, looks at you | no |

Cost of the ticks before (`BENCH()`, no drawing): reef .37 to .51 ms, city .22 to .28 ms, trench .34 to .44 ms a frame.

## After (30 Dec)

How it is built: 13m9v0 the engine (`SEAH[habit]={go,do,end}`, one job per fish in `S.J[i]`; `SLV` = the hour, you, crumbs and props), 13m9v1 the reef fish, 13m9v2 the ones with a home and the big swimmers (`LON[kind]`, at night `LON[kind+'N']`), 13m9v3 the bodies (`CP` = capsules; `SBK` = standing on a back),
13m9v4 the giants between their hunts (`GHB[kind]`, attacks untouched), 13m9v5 eating from the hand and hiding, 13m9v6 Pico and Granny Moss, 13zy-fish-scare a blow under water, 13zy-fish-live the lakes' winged fish (`WFL.H[habit]`). Each header = manual.

| animal | hitbox | eats | habits (day / night) | you |
|---|---|---|---|---|
| sardine, clownfish, tangs, angelfish, butterflyfish, idol, parrotfish, anthias, lionfish, puffer, lanternfish, sea horse, crab, jellyfish | none that blocks: too small, a wall of them would pin you; they part round your body and close behind it (`seaRound`), none ever swims through you | algae off corals, coral (then drops sand), plankton, shrimps, weed, a small fish | graze, pick, sand, dig, display, court, chase, scratch, yawn, be cleaned or clean, eggs, bathe in the arms, wave, wrestle, bury ... / sleeps in its own way (bubble, wedge, floor) | hide in the corals, come and look, follow, eat from the hand; the clownfish comes at you, the crab threatens |
| grouper, barracuda, tuna, anglerfish | capsules | a fish, held in the jaws, then swallowed | rest, gulp, hunt, lure, display, look | swim off, come for food |
| turtle, Granny Moss | capsules (Granny: you can stand on her) | grass, a jellyfish | air at the top, grass, cleaning, look, yawn, rest / sleep | a blow: off with bubbles |
| manta, sunfish, dolphin, Pico | capsules, the manta's wings move with it | plankton in loops, a jellyfish, fish out of the sand | sieve, roll, bask; ring, toss, surf, rub, nap | curious |
| moray, octopus | capsules (head and what is out of the hole; the octopus' mantle) | a fish; a shell it opens, a crab | breathe, look, lunge, threaten; colours, net, creep / out searching | eat from the hand |
| whale and calf | capsules, you can stand on the back and it takes you along | the squid, in pieces | doze, spy, lob, roll, cruise, nurse, play | - |
| squid, giant squid, crocodile shark, megalodon, swordfish | capsules; without the head while they strike, none while one holds you | what they caught, piece by piece | rest, yawn, rub, circle, bait, puff, spin, fold, peer, bask, sprint, fence, corkscrew ... | hunt you as before |
| winged fish of the lakes | none that blocks: small and quick, they slip aside | midges over the water, at the snout (no mouth) | sun the wings, under a tree, midges, rub, spin, chase, peek / doze | off when loud, come when still, flutter up to food in the hand |

Not done: fish don't eat out of another player's hand; the dolphin's tail capsule doesn't follow each beat (up to a few cm).
Cost now (`BENCH()`): reef .53 to .61 ms, city .25 to .28, trench .25 to .41 (before .51 / .28 / .44).
Look and test (`tools/animals/`): `re.sh`, then `sea.js` (HAB, LONE), `giants.js` (GIA), `seabody.js` (SB.walk, back, crowd, hit, box), `hand.js` (FEEDS), `friends.js` (FRI), `day.js` (SEADAY); at home `lake.js` (LAKE, LDAY). Several strips in one picture: `rows.py`. Pictures: `tools/lead/open/an-sea/`.
A shoal's straggler more than 9 m behind is put back beside it, only behind the camera and over 12 m off: no jump to hunt for.
