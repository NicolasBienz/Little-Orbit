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
