# The rocket's body (branch claude/items-rockethull)

The user: "the outside texture of the rocket needs a better texture and a lot more detail. Like the body of it".

Written
- `src/js/12k5-rocket-hull.js` (new, header = manual), a few lines in 02, 12k2, 13q2; notes at the end of `notes/rocket-menus.md`; pictures: `tools/rocket/hull.js`.
- Hull: plates that overlap, rivets, dents, brushed lines, soot, streaks, worn paint with metal under it, stencils, enamel plates, service door, hatches, vents, a welded patch. Real pieces: ladder, hinges, handle, fuel cap, lifting eyes (levels 2 and up). Fins (own and chosen ones), boosters, copper nose cap and engine bell match. Levels 4, 6 and 9 add polished straps.
- Found on the way: the panels an earlier version had drawn never showed on the player's own rocket (three doesn't copy `defines` of a toon material). That is why it looked so plain.

Looked at (headless Chromium, software drawing)
- All levels 0 to 10, colours, finishes, wings, antennas, a sticker; close, far, night light; the menu film (wide, fire, hull); home by day and night; Customize; flights to Mining and Pip's planet, landed on Pip's planet; the alien's scenes from levels 0, 1 and 2 (pictures), 4 (stepped to its end) and 7 (its start).
- Moving the camera a hair changes the picture no more from 30 m than from 3 m (no shimmer).

Speed
- No new files to download. Video memory: about 23 MB at 2048 (6 MB at 1024: phones and slow machines).
- Software drawing, close to a level 9 rocket: the rocket costs about 50 ms a frame, 21 ms before. First show 8.5 s against 8.4 s (nearly all of it compiling, both builds).

Not checked
- A real graphics card: frame time, and whether drawing the pictures at the start is felt (16 strips, 24 ms apart).
- Friends' rockets with a second player, the profile page, Diary pictures, the alien's scenes from levels 3, 5, 6, 8, 9. They use the same model and materials.
- The Atlantis submarine has a hull of its own and is unchanged.
- Once, after several scenes in a row, the test browser stopped answering in the scene from level 4. In a fresh browser that scene ran to its end, also straight after the one from level 2. Cause not found.

How to check: `sh tools/items/up.sh`, `sh tools/items/r.sh file tools/rocket/hull.js`, `sh tools/items/pic.sh 'RKALL()' /tmp/a.jpg`.
