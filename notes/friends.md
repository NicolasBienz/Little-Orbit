# Playing with friends

Part of the project notes (index in CLAUDE.md). The plan and the interfaces: `tools/friends/PLAN.md`; the headers of the source files are the manuals.

## 13zy-co-1core.js (CO, who is there and what may be sent)
- Roles: `CO.role` 'host' or 'guest'; `CO.home1()` = the host stands on the planet he shows, `CO.at()` = the guest has landed there. Which planet that is: `CO.hid0` ('nhome', or 'home' in Creative and before New Home).
- A new message: `CO.kind('xx', {from:'any'|'host', clean:(d,by)=>value or null, do:(d,by)=>{}})`. Whatever comes from another computer goes through `clean` first (`CO.C` has the helpers); a throw in it counts as null. The names of kinds are short, two letters each.
- Host and guest must have the same game: `CO.V` = a sum over the sources (build.py, `'@build'`). A changed letter in any source file is another version, so both have to start their app anew after an update.
- Two saves with one name: `'neon-orbit-friend-v1'` is **Pip's planet**, not this.

## 13zy-co-2world.js (COW, the planet as a parcel, and what changes on it)
- The host's game never says "I built this": it keeps the text of every record and looks what reads differently, some hundred a frame and everything after `commit()`. A new table in `state` that others should see: put it into `TAB` (with a check in `fits`, and how it's drawn in `put`), a single value into `ONE` (check in `one1`).
- What a kind of thing changes by itself all the time (a battery's charge) goes into `QUIET`, or it's sent for ever: `COW.stat().restless` lists such kinds. `tools/friends/things.py` puts one of all 431 kinds down and looks: none on 31 December 2026.
- The guest's own game may change nothing for good: `watch()` puts back what differs (`COW.stat()`: `heals`, `sick` = it does it again and again). `COW.free` = kinds that are his own.
- **Wild trees and flowers** (12p5) aren't in the parcel: each game grows them from `state.wild`, round its own player. `JSON.stringify(rec)` of one alone gives a text, only as part of the whole planet it leaves itself out: ask `WCL.grown(rec)`. What was chopped or picked goes over as a record, what's gone as `wild.x`. Nothing wild stands in a friend's rocket (`WCL.no`).
- Clocks: times in records are the host's `Date.now()`; `COV.off` = his clock minus ours.

## 13zy-co-3visit.js (COV, the flight there, the stay, and home)
- A friend's planet is a world of its own, id `friend`, never the visitor's 'nhome'. `there()` = he's on it. All saving is locked meanwhile (`STORE.lock`), his real profile is put away: `COV.kept()`. Only what earns from afar (restaurant, shops, farm sales) goes on in it, inside `COV.mine(fn)`. A new thing that earns by the clock must go through there, or it's lost with the visit.
- Everything a visitor can use there stands in `COV.USE` (kind → function) and `COW.OK` (5use); keys that are about his own things in `OFF`. What isn't named does nothing.
- However he leaves, `back()` runs before anything is saved. A new way out of a planet (a film, a teleporter) has to end in `enterWorld`, which catches it.
- Before he can start, everything that lies over the game is closed (`shut()`): a new film or menu must end when asked, or the visit waits 90 s and says 'busy'.
- Tests: `tools/friends/visit.py PORT setup [case …]` (twelve ways of going and coming, and all keys), `tools/friends/things.py`, `tools/friends/world.js` (its header lists the helpers).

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
