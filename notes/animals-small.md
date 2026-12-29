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
