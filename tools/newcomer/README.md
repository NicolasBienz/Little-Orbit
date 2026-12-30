# Playing as somebody new (tools/newcomer)

The page as players get it, an empty save, real mouse and keys. Needs the test browser of `tools/items/README.md` (port 8771) and `mkdir -p /tmp/w`. Run everything from the repo root.

- `re.sh`: build with DEV=0, load the page again (the save stays), helpers, Play. `NOB=1` = no build.
- `p.sh NAME '[["key","i"],["step",20]]' ['js']`: does it by hand, prints time, money, bag, messages, page errors, picture /tmp/w/NAME.jpg. `BIG=1` also 1920 x 1080 (NAME_b.jpg). `s.py N1 N2 N3 N4` = one sheet, /tmp/w/s.jpg.
- `clk.sh left|right [steps]` clicks where he looks; `aim.sh X Y` turns the view with the mouse until that point of the screen is at the crosshair; `mm.py DX DY` moves the captured mouse.
- `mine.sh REGEX TIMES BLOWS`: walks to the nearest ones and hits them with what he holds (`mine.sh boulder 3 3`, about 17 s each).
- `help.js`: NEAR, GONEAR, LOOK. `nd.js`: the world is only drawn for a picture. So the land on the small map is black for a moment, and pictures on the build menu's cards need `{const l=()=>{requestAnimationFrame(l);BMN.tick();};l();}` after a reload: that's the test, not the game.

Check after a change here: mailbox beside the door (crosshair on the door, right click: the door opens); E closes the crafting and the view turns at once; rope, then the axe is shown; unlocking a planet says so above the rocket screen.
