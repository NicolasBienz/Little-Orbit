# Friends: playing together (13zy-co-*)

Each part has its own section.

## 13zy-co-6crowd, 13zy-co-6crowdb: whatever lives on the host's planet, his guests see too

Two files because one would be over 35 KB: `6crowd` = the frame, people, dishes, things, animals, monkey; `6crowdb` = placed things, belts, machines, robots. The header of each says how it works; tests: `tools/friends/crowd.sh PORT [diner|store|hotel|zoo|fac]`, then `CRW.*` (tools/friends/crowd.js) in both pages.

### What is sent, what isn't

| what | how | where |
|---|---|---|
| people of the diner, store, hotel, zoo, fair, bus stop and groups: place, looks, pose, what they hold and wear, where they sit | sent | KIND.p |
| signs in the air over them (heart, star, what they want) | sent: as long as it stands / as an event | KIND.p `bub`, EV.b |
| dishes on tables, counters, trays, worktops, how much is eaten | sent; a carried one is told once and goes along with who carries it | KIND.o `d` |
| special things: chalkboard, open/closed board, order bags, cake, cards, side-job places, hotel signs and cart, zoo hats, decorations of a group, crates of the supplier, bus with its banner, piles of ready plates | sent by name (`userData.co`, what is written on it: `userData.tx`) | KIND.o `m`, `x` |
| cooking film of the cooks | the guest runs the cooks' own code, told who cooks what since when | KIND.p `cook` |
| fire, door, light, turning parts of kitchen things, rides, tills | sent when they change | KIND.z |
| goods on the shelves of a store | sent: what lies there, at most 3 of a kind, never the stock | KIND.z `s`, COC.F |
| animals of the enclosures, old herds, farm: place, direction, what they do | sent; the guest's own animals are moved like puppets (`A.co`), so they're as solid as at home | KIND.a |
| Cool Ass Monkey (New Home only) | sent | KIND.k |
| marmot and alien who go along with the host | sent as they stand, without their legs moving | KIND.o `pal.*` |
| goods on belts | both sides run the same belts; the host tells what lies there when something new comes on, stops or goes on, and every 4 s | KIND.b |
| makers, loaders, drills, the sign over a machine that waits | only what they look like is sent; at a guest's they make, take and sell nothing | KIND.b |
| robots at home, their bubbles | sent | KIND.r, EV.m |
| labels, lots, walls, furniture, crops, bushes, menu | records (13zy-co-2world) | |
| time of day, seasons, weather, windmills, bees | worked out from the host's clock. The weather had to be asked anew on arrival (`WX.n=null`): it kept that of the planet one came from | |
| fish, small birds, butterflies, small wild animals, leaves, sparks, smoke, splashes, dust | each game its own | |
| doors, lamps, music, seats, screens | not here: 13zy-co-5use | |
| money, stock, books, energy | never go over the line | |

### Numbers (tests, line of 60 ms, jitter 25, loss 2 %)

Diner with 17 people 1.4 KB/s for a guest, factory with two robots .5 KB/s. The host: .17 ms a frame with 7 guests, 0 with nobody there. A guest sees within 45 m and not behind the planet, about 200 ms late.

### Traps

- `e.st.w` is taken: "who carries it". A kind with a field w of its own is never drawn.
- `matrixWorld` of a thing that hasn't been drawn is empty: take `o.position`.
- An enclosure seen near is another copy than from far; `seek()` takes the one that runs.
- A new thing that is put into a business' group by hand (not BZH.mesh, not RSP.put) needs `userData.co='name.args'` and an entry in `COC.MK`; otherwise guests don't see it.
- Machines at a guest's: `mine()` (FAC.world!=='friend') guards facTake, facBack, facKeep, facSave, facStep. A new way for a machine to give or take must ask it too.
- Tests: `LIVE(1)` doesn't draw, so metal made meanwhile stays dark; `landFinish()` in an eval never ends while shapes are still loading.
