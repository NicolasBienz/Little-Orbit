# Space as in the menu (branch claude/items-space)

Written: src/js/13zy-space.js (SPC). A few lines in 00 (no far blur in flight, old star turning out), 03 (old stars out), 12j2 (the film uses SPC), 13e (exposure in flight). Notes: end of notes/land-sky.md.

Looked at (test browser, high): the menu; night on Provisional Home, Pip, the store planet, Inkwell, Lumbra, Atlantis (above and under water), Bolon, Mecharis, the Maze, the mining planet; dusk in snow; moon; telescope; landing after Play at night; take-off to the menu at night; flights to all ten destinations and home from the seat (one picture or more each; the store planet, Lumbra and Atlantis at several moments), one also from outside; the texture's seam and both poles with the contrast up.

Not looked at: mirrors, the debris flight and the first flight to New Home (the explosion), a real graphics card or phone (all numbers are from the software renderer), Sparta at night (it stayed day in the test, 13e's daylight there wasn't touched). gate.sh was not run.

How to check: tools/items/up.sh, r.sh file tools/worlds/go.js, GOTO('mining'), SUNUP(-.6), VME(). A flight: get in, startFlight('magic'), step until flight.t is .3.

As before: a flight that starts on Inkwell stays black and white all the way (the ink look belongs to the planet you leave).
