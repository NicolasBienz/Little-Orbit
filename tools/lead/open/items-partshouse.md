# Things made of parts, at home (branch claude/items-partshouse, 25 Dec)

All paid by `parts` (your 13zy-partspay), price 0 in credits. `game.js` and `index.html` are not committed: build after merging.

## Finished
| thing | parts | styles | does |
|---|---|---|---|
| Elevator `elevator` | sframe 1, emotor 1, mchip 1 | 4 | stops on every storey, cuts its own holes, carries him and a companion |
| Television `tvset`, `tvwall` | pscreen 2, mchip 1 | 4 + 4 | 7 channels, right click = next, comfort x2 when he sits before it |
| Arcade machine `arcade` | mchip 1, pscreen 1 | 3, a game each | Rock dodger, Belt sorter, Monkey climb; best five kept in `profile.arc` |
| Solar panel `fsolar` | pcell 1, glass 20 | 3 | 4 units by day, 0 at night or under a floor or roof (glass lets it in) |
| Battery `fbatt` | pcell 2 | 3 | gives up to 4, holds 600 unit-seconds |
| Fusion reactor `freactor` | fusion 1, mplate 2 | 3 | 20 units, day and night |
| Robot vacuum `robovac` | emotor 1, mchip 1 | 3 | drives about, finds its dock, a companion rides on it, takes dirty plates in his diner |
| Automatic doors `adglass` `adspace` `adgear` `addeco` | emotor 1, glass 10 | 4 doors, finishes | open for him, companions and others on foot; right click = stays open |

## Checked
- By mouse (bm.py: place, undo, redo, turn, copy, Customize, storage, sell, destroy): all things but the elevator ok. structure.py doors: 82 ok, 0 bad (price, undo, redo), the four new ones among them.
- Vacuum: 180 s run, never outside the room or inside a thing, all three home and docked; right click on and off; the marmot gets on and off.
- Doors: shut from afar, open near, way free, shut after; stay open and automatic again; the marmot opens one; `stay` is there after a reload. 0.007 ms a tick.

- 26 Dec, normal game, real mouse: elevator placed, undone, redone, ridden between two storeys; television, arcade, vacuum, solar panel, battery, fridge and automatic doors on the upper storey; parts taken and given back.

- 27 Dec: elevator panel with 4 storeys (mouse, digit keys, Esc), the reactor's right click in all styles, wall television and gun rack in a room of brick and of logs, in Creative no parts asked for or taken (all 11).

## Not checked
- The vacuum and the dirty plates in a running diner, and the alien on the vacuum. Other people (NCP) and a car at an automatic door.

## Faults, open
- Fusion reactor: once in 8 runs bm.py said that the storage forgot its style (`lk` undefined → gate). Not seen again, cause unknown.
- To shut a door that was told to stay open, he must aim at its frame: the leaves are inside the wall (as with the old pocket doors).
