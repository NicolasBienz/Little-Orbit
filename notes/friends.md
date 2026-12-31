# Playing with friends

Part of the project notes (index in CLAUDE.md). The plan and the interfaces: `tools/friends/PLAN.md`; the headers of the source files are the manuals.

## 13zy-co-7screen.js (COS, everything you see of it), css/z-friends.css
- The page `#menuCo` (word `[data-m=co]`, first in the list of the Esc menu) has three pictures, `VW.idle`, `VW.host`, `VW.guest`: built when the role changes, `up(s)` writes what's new. Texts for a new reason: `WHY` (why the last thing ended), `NOT` (why it can't be started). The way there is `data-st` on `.coGuest`.
- `see()` in that file = CO.see(), tidied up, with one state more: `gone` (the host has closed, he still stands there, `COV.left()` counts). CO's role is null then.
- The menu must open whatever CO says: `COS.up` catches everything.
- Drawings are SVG made in code (`ART`, `ink()` = flat shape, one ink line, thicker below). A friend's planet looks as its code says (`ART.globe`), the same for everybody.
- Portraits: `COS.face.get(look)` → a canvas, or null until it's drawn. One a tick, only while it's seen, with the inventory's own renderer (`charR`) when that is free; 40 are kept. Clothes are cut in slices (`CLO.ready`), one a drawn frame.
- Over the game `#coHud`: `COS.place()` measures what stands at the lower left (every child of body) and goes above it, or beside something tall. A new thing down there needs nothing. It's in the list of `body.escOn` (z-escmenu.css).
- Writing: Enter opens it only when somebody else is there and nothing else wants Enter; `COS.typing`. While the mouse is the game's, the browser keeps Esc for itself: `MAPX.esc` is set far ahead so that this closes the line and not the game.
- News go through the game's `toast`, collected for a moment (`tell`, `flush`): eight who land at once are one line. What COV says itself isn't said again.
- On a visit nothing can be saved: settings, keys and looks changed there are written once he's home (`CO.unlocked`).
- Names in the Tab menu, the F window, the rocket's big screen (`Visit a friend`), the page Controls (`KB_FIXED.walk`) and the title screen (`#tiCo`) lead there or tell of it, all only while `CO.see().can`.
- Tests: `tools/friends/screens.py` (every part, with the stand-in fake-co.js; `pictures FOLDER W,H ...` = every state to look at), `tools/friends/two.py` (a whole visit, two pages, the real CO). Pictures of a state by hand: `FAKE.set('there')`.
