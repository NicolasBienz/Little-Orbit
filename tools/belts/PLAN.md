# Belts, big machines, advanced parts: the plan

The user's wish of 25 December, 15:13 UTC, word for word, stands at the top of `tools/lead/OPEN.md`. Three pieces, in this order; what is done is ticked.

## 1 Belts (lead; 12zt1*, new 12zt1e-belt-angle.js)

- [ ] Ways in and out are shown on every machine as soon as a belt is in hand: green arrow = things come out, orange arrow = things go in; the one the mouse is near grows and the belt snaps to it. Also on free ends of belts.
- [ ] Click-click or press-pull-let go, both work. Pulling from one machine to the next is one movement.
- [ ] A new way to bend, the first one offered: `m:'a'` (any angle): straight pieces and round arcs, as wide as there is room for. The end's direction can be turned: hold the right mouse button and move the mouse (a degree at a time, Shift 15 degrees), or the buttons in the panel; a dial shows the angle.
- [ ] A belt that stands there can be bent afterwards: click it, handles on its points (pull), at its free ends (turn), in the middle (a new point). Costs or gives back the difference.
- [ ] A faster belt in hand, clicked on a slower one: the whole run becomes the faster one.
- [ ] Looks: where a belt meets a machine there is a proper joint, end rollers, better feet.
- Every old belt keeps its shape and its place. `tools/belts/all.sh` and `reload.sh` stay right.

## 2 Big machines (12zt, new file 13zx-machines.js; drawn with the kit of 13zx-factory.js)

Sizes in small squares (2/3 m), seen from above, the front (where the goods come out) at +y. Ways in and out are fixed places: `def.io = {in:[[x,y,nx,ny],...], out:[[x,y,nx,ny],...]}`, the point on the machine's edge and the way that leads away from it.

| id | name | kind | squares w x d | height at most | ways in (back edge) | way out (front edge) |
|---|---|---|---|---|---|---|
| `bsmelt` | Smelter | smelt | 5 x 7 | 4.6 m | x -1 and 1 | x 0 |
| `bfab` | Fabricator | fab | 5 x 7 | 2.9 m | x 0 | x 0 |
| `bcomb` | Combiner | comb | 7 x 7 | 2.9 m | x -2 and 2 | x 0 |
| `bmanu` | Assembly line | manu | 9 x 11 | 4.2 m | x -3, -1, 1, 3 | x 0 |

- The openings: .52 wide, .46 high, their floor at the belts' height (.3 m), dark inside, strips of rubber; the frame of a way in is orange, of a way out green, each with an arrow and a small lamp.
- The old `ffab` and `fcomb` stay in saves and blueprints exactly as they are ("Small fabricator", "Small combiner"), leave the build menu, and their panel offers to swap them for the big one.
- They look like real machines in this game's drawing style: cast frames, bolts, hydraulic cylinders with bright rods and hoses, guide columns, gears, a flywheel, cable trays, a control box, warning stripes, a stack light (green works, yellow waits, red full), a ladder or a platform. No faces.
- While they work the pistons really work: they push, hold, let go; the thing being made is seen: the raw piece comes in at the back, goes under the press, comes out at the front as what it has become (`facCargoGeo(good)`); steam, sparks, a thump you hear when near.
- At least three styles each, the first is the realistic one.

## 3 Advanced parts (12zt goods and recipes, crafting, build menu, rocket, car)

Ore is smelted to bars, bars become plates, screws, wire, pipes, gears; those are combined into advanced parts (about 500 ore each); the advanced parts go into cars, hoverboards, armour, shields, computers, high rocket levels, tools and weapons. Table of parts, costs and uses: to be written here before it is built.
