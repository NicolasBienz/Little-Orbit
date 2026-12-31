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
