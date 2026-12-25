# Belts, big machines, advanced parts: the plan

The user's wish of 25 December, 15:13 UTC, word for word, stands at the top of `tools/lead/OPEN.md`. Three pieces, in this order; what is done is ticked.

## 1 Belts (lead; 12zt1*, new 12zt1e-belt-angle.js)

- [x] Ways in and out are shown on every machine as soon as a belt is in hand: green arrow = things come out, orange arrow = things go in; the one the mouse is near grows and the belt snaps to it. Also on free ends of belts.
- [x] Click-click or press-pull-let go, both work. Pulling from one machine to the next is one movement.
- [x] A new way to bend, the first one offered: `m:'a'` (any angle): straight pieces and round arcs, as wide as there is room for. The end's direction can be turned: hold the right mouse button and move the mouse (a degree at a time, Shift 15 degrees), or the buttons in the panel; a dial shows the angle.
- [x] A belt that stands there can be bent afterwards: click it, handles on its points (pull), at its free ends (turn), in the middle (a new point). Costs or gives back the difference.
- [x] A faster belt in hand, clicked on a slower one: the whole run becomes the faster one.
- [ ] Looks: a collar where a belt meets a machine; a belt that unrolls when it is built; a splitter dropped on a belt that runs at an angle.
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

## 3 Advanced parts (src/js/13zw-parts.js: goods, recipes, market, icons, shapes)

The user, 25 Dec: "Add parts that have to be combined to make more advanced items, and those advanced items can be used to make a lot of different things. Like a metal plate can go on cars, hoverboards, armour, shields, etc. then a chip can be used for hoverboards, computers, high rocket levels, etc. these advance materials have to require a lot of resources. like 500 metal ore. and the metal ore has to be smelted, then you can create a metal plate with metal ore and screws."

Rule: 1 ore = 1 bar everywhere (as on Mecharis); every advanced part takes 500 raw pieces in all, the finest 1,900-3,500. Keys never change. Kinds of the big machines: forge (bsmelt), bfab (bfab), brefi (brefi), bcomb (bcomb), manu (bmanu); the small old ones (fab, comb) keep their own old recipes.

Raw: iron, copper, coal, sand, stone (Ore drill bdrill, 60 a minute; also mined by hand, dug on Mecharis), oil (Oil pump bpump, 60 a minute), gold and starmetal only by hand.

| machine | makes | from | raw each |
|---|---|---|---|
| Smelter | ibar, cbar, steel, glass, silicon | iron · copper · iron + coal 2:1 · sand 2 · sand 2 + coal 1 | 1, 1, 1.5, 2, 3 |
| Fabricator (all done) | plate (now called Metal sheets), screws, wire, tube, gear, spring, chips (now Silicon wafers), planks, bricks | ibar 1 → 1 · ibar 1 → 4 · cbar 1 → 2 · steel 1 → 1 · ibar 2 → 1 · steel 1 → 2 | 1, ¼, ½, 1½, 2, ¾ |
| Refinery | plastic, rubber, lube, cfibre (Carbon fibre), rfuel (Rocket fuel) | oil 1 · oil 1 · oil ½ · coal 2 + oil 1 · oil 1½ + coal ½ | 1, 1, ½, 3, 2 |
| Combiner | circuit, cable | plastic 1 + wire 2 · wire 2 + rubber 1 | 2, 2 |
| **Combiner** | **mplate Metal plate** | 400 sheets + 400 screws | 500 |
| | **sframe Steel frame** | 260 pipes + 440 screws | 500 |
| | **mchip Chip** | 130 circuit boards + 80 silicon wafers | 500 |
| | **pcell Power cell** | 260 copper bars + 80 silicon | 500 |
| | **emotor Electric motor** | 600 wire + 100 gears | 500 |
| | **tyres Tyre** | 320 rubber + 240 springs | 500 |
| | **pscreen Screen** | 120 glass + 130 circuit boards | 500 |
| | **cpanels Carbon panel** | 120 carbon fibre + 140 plastic | 500 |
| | **hydcyl Hydraulic piston** | 240 pipes + 280 machine oil | 500 |
| **Assembly line** | **vengine Engine** | 1 steel frame + 2 hydraulic pistons + 1 metal plate + 100 gears | 2,200 |
| | **cpu Processor** | 3 chips + 1 carbon panel + 100 cable + 20 gold ore | 2,200 |
| | **jetth Jet engine** | 2 metal plates + 1 electric motor + 100 pipes + 120 rocket fuel | 1,890 |
| | **fusion Fusion core** | 4 power cells + 2 chips + 1 hydraulic piston + 1 star metal | 3,500 |

Uses (parts are paid like any material: `have(need)`, `needPay(need)`, recipes in RECIPES):

| thing | parts | who |
|---|---|---|
| Rocket level 6 / 7 / 8 / 9 / 10 | mplate 1 / mplate 2 mchip 1 / sframe 2 mchip 2 pcell 1 / jetth 1 mplate 3 mchip 2 / fusion 1 jetth 1 cpu 1 | lead |
| Hoverboard | mplate 1 mchip 1; upgrades: turbo (emotor 1 pcell 1), jump jets (jetth 1), carbon deck (cpanels 2) | lead |
| Computers: desk computer, workstation, server rack | mchip 1 pscreen 1 / mchip 2 pscreen 2 / cpu 1 pcell 1 | lead |
| Tools: chainsaw, jackhammer, jetpack, scanner | emotor 1 mplate 1 / hydcyl 1 mplate 1 / jetth 1 pcell 1 cpanels 1 / mchip 1 pscreen 1 | lead, later |
| Machines and house: express belt, smart splitter, teleporter, solar panel, big fridge … | plates, chips, cells | lead |
| Shields: round, riot, tower, energy | mplate 1 / pscreen 1 mplate 1 / mplate 2 sframe 1 / pcell 2 mchip 1 | blades (W1) |
| Armour: plate, carbon, power | mplate 3 / cpanels 3 pscreen 1 / mplate 3 emotor 2 pcell 2 cpu 1 | blades (W1) |
| Car: armoured bumpers, sport engine, racing tyres, nitro, navigation, jets, carbon body | mplate 2 / vengine 1 / tyres 4 / pcell 1 + rfuel / pscreen 1 mchip 1 / jetth 2 / cpanels 3 | DRIVE |
| Ore drill bdrill 5×5, Oil pump bpump 5×7, Refinery brefi 7×7 (models, film) | bought with ₵ | Factory |

Nothing the player already owns may break or need parts afterwards; the simple things stay as cheap as they are. Creative needs none of it.
