# Playing with friends

The plan and how the files fit: `tools/friends/PLAN.md`. A section per file.

## 13zy-co-5use: what one player uses, all of them see, hear and can use

- **In the record** (lamp `sw`, tv, vacuum `off`, song, screen `lk.p`, fountain `fof`/`lk.sh`, window `op`, a door's `stay`): the host's use reaches everybody as every change does. A guest's click works at once at his place and goes to the host as a wish; `COW.OK` says which fields and values, he has to stand within 9 m, ten a second at most. A new thing with a switch: one `row([types],{field:check},{field:draw})` in `rows()`.
- **Not in the save** (`COU.T`, the host decides, late arrivals ask for all of it): a door left open, who sits where, cupboard doors, the lift, the song and when it began, a performance.
- **Quick messages**: pokes (one can get lost on a bad line), notes played by hand (each sent three times, heard 0.17 s later but in time).
- Doors that open by themselves need no message: each game opens them for all players (`COU.W`, from `COP.at`).
- The wrappers round other files' functions are put on when a line first opens (`wraps()`): files that sort after `13zy-co` assign some of them anew (`pokeGo`, `pokeAt`, `opnGo`), and single play stays without them.
- The host is the clock of the music. When his own sound falls behind (a stalled page) he moves the start, the guests follow; his music never jumps.
- Seats: the host decides, first come. The other gets up again and reads "Taken". Bath, toilet, sink, shower and instruments are seats too.
- Host not on his planet: record wishes are refused, the guest reads "<name> is away".
- `rec.wt` has two meanings: 1 = stands on a low wall (12wa2), a time = last use of a tap without pipes (12zt2). `wallTopsCheck` asks for `=== 1`; before that a tub used without pipes went to the storage.

What a guest's right click does:

| works, and everybody sees it | works for him alone | nothing, and no sign |
|---|---|---|
| doors, garage doors, gates, windows | telescope, viewers (bzview, scopes) | bed, pod (nobody sleeps the host's night away) |
| lamps, light strips, nightstand | photo wall, arcade | fridge, chests, wardrobe's clothes, mailbox |
| televisions, LED screens, vacuum, fountains (no coin) | rides (bgcarou, bgwheel) | kitchen stations, crafting, cauldron, first-aid kit |
| cupboards, desks, nightstand fronts | paintings, statues: a closer look | telephone, laboratory, sorter, drill box, computers |
| jukebox, record player, radio, music box (cassettes too) | books, papers, menus | weapon racks and stands, armour, trophies, car |
| piano, guitar, drums, stage; seats | globe and mobile: spin | shops, stalls, tills, teleporters |
| bath, toilet, sink, shower (one at a time) | | fireplace, solar panel, battery, reactor |
| lift; all plain pokes (bells, clocks, toys, campfire...) | | ripe crops, animals, info boards |

Not there: the drawer of `kcounter1` is unknown to late arrivals; a host with the sound off starts no music for the others; the radio doesn't go on to the next song while the host is away.

Tests: `python3 tools/friends/use.py PORT join click doors seats music play hostile more late` (two pages of `tools/friends/serve.py`; `bad` first = 150 ms and a third of the quick messages lost). `join` takes over a minute, the others 10 to 45 s; two servers side by side go well.
