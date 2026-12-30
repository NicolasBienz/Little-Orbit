NEWCOMER PLAY-THROUGHS OF THE JOINED GAME (30 December). About thirty helpers built parts of this game in the last days; every part was tested alone. Nobody has yet sat down and simply played the joined version from the start. You are that player: you have never seen the game, you read nothing but what stands on the screen.

The user's own words, still the measure: "The most important part is that the game is fun and balanced from the start".

HOW TO PLAY
- A page as the player gets it (`DEV=0 python3 tools/test_build.py . /tmp/t`), an EMPTY save, 1280×720. Real mouse and real keys only (tools/items/README.md: `r.sh hand '[…]'`), first person and third person. Allowed helpers: `STEP(n)` so that time passes, and turning/walking helpers for long ways (tools/worlds/go.js `TPME`) once you have walked such a way by hand. NOT allowed: giving yourself things, calling the game's functions instead of clicking, skipping a wait that a player would have to sit through without writing down how long it is.
- LOOK at the picture before each decision and decide as a newcomer would: what do I think I should do now? What does the screen offer? Write a log (tools/lead/open/NAME.md): time played, what I wanted, what happened, how clear it was (1 to 5), how long it took. Mark every moment where you were stuck for longer than a minute, bored for longer than three, or saw something ugly, cut off, overlapping, flickering, in the wrong place, too loud, silent, or wrong in a text.
- After every new screen: does it fit at 1280×720 and at 1920×1080 (the sizes the app is played at), can it be closed with Esc, does the game go on where it was?

WHAT TO DO WITH WHAT YOU FIND
- A fault that is clearly one (throws, cut off, overlapping, a click that does nothing, a thing that can't be picked up, a wrong label, a stuck state): find the cause and repair it, small and clean, test it again by hand, one commit each.
- Balance, prices, what the game teaches in which order: write it down with your measured times; change nothing there.
- The user's rules in CLAUDE.md decide every doubt (short texts: names and numbers only, no descriptions, no gifts, nothing free in normal play).
- Hands off: 13zy-cl-* (clothes, somebody works there), 13zx-biz-zoo-* (the same), Lumbra (world `magic`), the rifle statue (12o2), flags/HayLujan.png, desktop/**.
- No new features.

THE TWO PARTS
1. `newcomer1` THE FIRST TWO HOURS. Title screen, name and look of the character (the new wardrobe), the story, waking up on the tiny planet, first wood and stone, axe and pickaxe, bushes (leaves and berries by right click), first lot, first walls, door and roof, bed, the mailbox, the energy line under the health, hunger and thirst, the first skill point, the minimap and map, the bag, day and night, weather, rocket, what happens to the first planet, creating the new home planet.
2. `newcomer2` THE SECOND EVENING. Begin where a player stands after creating New Home (make that save once by playing or with tools/saves/make.js, then only by hand): settling on the bigger planet, storages and the item sorter with water pipes, a kitchen and the first dishes, clothes from the wardrobe furniture, a farm animal, first business (label Restaurant on a lot and what it asks for), the first trips: Pip, Inkwell, the Corner Store city; what the planet text says; the class screen before the War Zone and the Maze, first ten minutes of each; coming home again; saving, quitting to the title, playing on.

REPORT by 23:15 UTC (push early and often; the usage window ends at 00:10): what you repaired (one line each), the ten most important things you did not repair, with times and pictures by name, and the three moments that were the most fun.
