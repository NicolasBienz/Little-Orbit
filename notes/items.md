# Things: furniture and decoration, the styles kit, the user's own models

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

- 12m first-person hands · 12o stretchy sofa + sitting · 12p wild plants · 12q paintings
- Paths, shore bridge, lamps (how they behave; their shapes are now in 13zx-bridges, 13zx-lamps*): `pathMake` dirt/rock/brick (2 m pieces, `over:1` so things stand on them and they take no
  room (`lotFits`, `freeOk`), walkable via `STAND`), 'shorebridge' (`shoreBridge`, flat walkable jetty: `BR.shorebridge` [5,0], deck at .18), modern lamps
  `mlampf`/`mlampt`/`mlampa` (`lampMake`, scaled from the floor) and ceiling lights `clight`/`cspot` (`ceilMake`: hang from `WALL_H`, only the fitting scales;
  `ceil:1`, `over:1`). Size sliders for any type in `SIZE_OPT` (05: min/max, h = height at size 1 or w = width; lamps capped at real-lamp sizes, the user's rule);
  `LIT_LAMP` heights follow the size. Little's mouths: `TOON.cfg.mouth` → `uMouth` (index in `LITTLE_MOUTHS`; 0 = the model's grin), drawn in LITTLE_SKIN over
  the skin patch that also closes his mouth when meditating
- Cartoon wood furniture: `blender/table` (wood_tex.py paints the grain), `blender/chair`, `blender/bed` (both use
  `blender/woodkit.py`), only the sources are left: the models in the game are drawn by 13zx-tables, -seats, -beds.
  The Log cabin wall ('log' style) is built from cartoon logs (`blender/logs_cartoon`, `LOGC` in 12b, with an ink shell);
  log floors (the Log wall is gone; old ones became Log cabin) keep the realistic logs (`LOGM`). Chairs can be sat on (`sofaSeatAt`, `CHAIR_SIT_Y`). Selected things' popup/buttons close when the camera moves (`popCamCheck`)
- 12o2 the user's rifle statue: in the build menu it's a style of the Statue ('rifle', 13zx-ornaments2; same sizes, up to 14 m); 'hlrifle' is the item it was before, hidden there (`hide`), kept for the ones people have (its header explains it; `models/deco`, loader kind 'deco'), looks in `def.skins` → `rec.skin` (`skinPop`, shown while customizing, works for any item). `STATUES` = types that behave like the Statue (stand on tables, need room to grow). Display stone with/without (the user's wish): `lk.p:'none'` on the Statue (`STN` = each style's stone height, 13zx-ornaments2; a new style on a stone needs a row there), `skin` ending in 'bare' on the rifle
- 12q4 Swiss first-aid kit ('swisskit', wall item, Bathroom room): E opens `#swissKit`, a small 3D scene with its own renderer (`KIT`, `kitDraw`; models `models/swisskit.glb`, `models/marmot.glb` from
  `blender/marmot/make_marmot.py`): cheese/chocolate eaten on click, back after `SWK.regrow` (1 hour); the marmot freed with E → `profile.marmot` {w,p,h,home,stay}, only one ever. `marmotPose` (waddle, yodel, held),
  `marmotTick` (never through walls/furniture: `marmotFree`), Diary creature 'marmot' (`mk`). `swissYodel(g,which)` plays `sounds/yodel-1..3` (a real CC0 voice re-sung, tools/yodel/make_yodel.py); his mouth follows the recording (`marmotLips`)
- 12w8b things in styles (its header is the manual: `styled(id,{styles,fins,top,seat,lamp,...})`, the drawing kit `stKit`, finishes `finAdd`/`FSETS`): one item, many looks. The look is `rec.lk` {s style, a b c... finishes}, read only through `styLook(def,rec)`; ask `styTopOf`, `stySeat`,
  `styLampOf`, `styRad` instead of `TOP_H`, `LIT_LAMP`, `RAD`. Panel `#styPan` while placing, `#popS` in the menu of a placed one (z-styles.css). The first style is what old things turn into; `from:'<world>'` = opens with the first landing there; one price per item. Example: 12w8c nightstands.
  Work on items with tools/items (RULES.md, README.md: a browser that stays open, contact sheets). Never load 12w8b a second time into a running page: it wraps functions.
- 13zx-* = things redrawn in code, one file a group (headers explain them). 13zx-creatures the kit for animals (`CRK`: shape, bones, `CRK.one` one animal, `CRK.herd` many in one draw), 2 the chickens (five breeds as styles, `HENS`), 3 Bolon's zoo and the animals its licence lets you keep, 4 more to do for the monkey, the alien
  helper, the marmot and Little when left alone (`PLAY`, `MKA`, `ALA`, `MMA`, `LIA`; the user's own models: never touch their shape or colours), 5 more detail on Lumbra's gargoyle, Cerón and the moth. A yodel ends by the sound's clock, so a test that runs time fast can leave the marmot yodelling.
- 13zx groups (each header is the manual; the first style is always about the old look; a planet's style has `from`): 13zx-a-forms `FRM` = shapes for furniture (lath, tub, slab, pad, loft; `FRM.dab(hex,rough)` any number of plain colours in one draw; `oldWood/oldCloth` colours from
  before styles) and how he sits: a style's `seat` {h, z, xs|at, fr front edge, legs, ft, rock, arm wrists on the armrests, up <0 = gets up backwards}; -seats, -tables, -benches, -sofas (`own:1`, metres for `rec.len`, ends flush), -beds (`after` lays 12q61's bedCloth, part `cush` hides while someone lies there).
  Test him on them: tools/items/sit.js (SIT, LIE, STAND). -lamps, -lamps2 (ceiling lights, lanterns, fires), -lamps3, -ornaments, -ornaments2 (statues): `SHP.zl` lamp helpers (`ZL.make` = styled() + the glow; put what glows in part 'shade' or name it in `glow`; a fire needs `auto:0`), `ZL.clay` the sculptor.
- 13zx-nature: rocks, pebbles, sticks, veins, wild plants, flower beds, rock piles: shape from the place (`NAT.seed`), rock from the world (`rockOf`), three details by distance (`NAT.thing`). New: a row in `BOULD`, `FLOWER`+`FCOL`+`WILDV`, `ROCKS`, `BEDS`, `PILES`. A leaf needs its underside, or the ink shell covers it.
- 13zx-0machkit: `zxStyled(id,o)` = styled() whose builds also get a machine kit Z (`zxMachKit`); used by 13zx-mining, -power, -factory, -bolon. 13zx-glow: `MGK` kit for magic things, `MGK.sty(id,{…})` = styled() with plain colours in one draw; used by 13zx-magic, -toons, -lumbra…6.
- 13zx-neon: neon furniture and its kit `NX`. 13zx-city: city pieces; every highway style shares the road line `hwyY`, which walking and riding read. 13zx-shops: goods for shelves, xshop, market counters, street fronts, `parkDress`. -city and -shops wrap functions: rebuild, never load them twice.
- 13zx-bath (header = manual), -bath1..4: bathroom styles; `sc` = a style's places for water, steam and him (`userData.bath.at`, read by `hsAt` in 12q61). 13zx-ink, -ink1..3: Inkwell's things and hatched finishes. 13zx-kitchen: cupboards and fridges (fridge style `face` is still drawn by 12v5's make).
- `make:LATER` (02) = a row whose drawing comes from `styled()` in a later file. `NX.lod(ids,{cell,far})` at the end of 13zx-shops gives neon/city things their light far version: a new one goes in one of its lists (thin things a small cell).
- The stretchy sofa's first style ('own', "Classic") is the user's own model, exactly as it was (`sofa_stretch`, `sofaMake`, `sofaBuild`, `sofaSeats`): never change or remove it (the user's rule).
- Mirrors: `MIR_Q` (12w7) = how many, how far, how often and how sharp by graphics quality; Ultra draws up to 3 every frame at up to 2048 px.
- `BX.light(id,{near,ink,far,twigs})` (13zx-bath): lighter near shapes and far versions; `BX.far(root,max)` = one-mesh far copy of a model from a file. 12w7 holds only names, prices, helpers and mirrors.
- 12w8b2-styles-fast (header = manual): everything in styles is built in slices and gets its light shapes by itself; no far versions of your own. In a build choose shapes with `K.rnd`, never Math.random or an outside counter. Big shape: `SL.long(function*(){...})`; own shape makers: `SL.memoize(obj,[names])`.
  In a style: `awake:1` its anim runs unseen, `tight:.3` a thin coat on a round shape, `warm:function*(p)` heavy work ahead of after(). Finishes with their own shader are never simplified; glowing or boldly patterned ones keep the finer light shape (`STY.bold`). Meshes with `userData.sty` are light shapes: leave their material alone.
- Speed of a home: `sh tools/items/bench.sh out.txt` (1080p: detail goes by pixels), then `BENCH.whos()` = who costs what; `tools/items/lodcheck.py out.jpg from to` = full against light. What costs most now is wild nature in the shadow pass.
- 13zy-phone-use (header = manual) using the telephone: `PHU.X` = the call, `phuTake/phuBack/phuDrop`, the hand is worked out from the receiver; both views on one timeline. 13zy-phone-life: what he does while he talks (`PHL`, acts of the free hand `LH`, the line's sounds); other avatars `st.ph={k,t}`. Tests: tools/phone/README.md (`PSET`, `PFILM`, `PCHK`, `PHL.do`).
- 13zx-kitchen2 (header = manual): worktop, corner cupboard, oven, microwave in styles: KS = the styles the first three share (cn, ov), MS = the microwaves, KO[style] = an oven's fire and rings. A new style keeps the parts the cooking scenes move (drw, door, k0..k3; microwave B, door, pl, dial, b0..b3, tray) and the
  pan's height; a new moving part must be named in the idle([...]) list. K.plate with a hole: the bevel eats into both edges, keep it well under half of the narrowest rim.
- 13zx-business, -business2 (header = manual): styles of the counters, penguin pool, businesses and rides. A new one = an entry in more(id,[...]) with parts (Bolon's kit) and put(add,g) => its animation. Shapes are kept in MGC as bz<id><style>_<part>: clear those when loading the file again into a running page.
- 13zx-plants* (header = manual) plants for the house and the garden: `PLN.add(room,id,name,price,{styles})`, a style's grow(F,r,L,rec) draws leaves with NAT.Flora; `w` in|ever|deci|gold = how it takes the seasons; leaves are `userData.soft` (take no room, stop nobody); water plants `wet:1`, `PLN.wetOk/wetY`. 13zx-fountains* fountains: `FNT` (jets, water that falls and foams, sounds), `fntFrame` in 13-loop.
- 13zx-flag: the flag (American, Ecuadorian), its cloth moved in the vertex shader. Every flags/*.png is a picture that goes in the middle of any flag (the user's rule; on the Ecuadorian one it takes the place of the coat of arms; build.py → images/fs_*.webp; needs Pillow). The user uploads them on GitHub, perhaps on `main`: fetch, look at each picture before it goes in (nothing sexual), build, update the artifact. Its rows in Customize: size (`FZ`), one or two poles, height of the poles (`FT`); `userData.posts` = the poles you bump into (`itemPen`, 11), `it.radBy(rec)` = the room it takes (`styRad`).
- 12w7b mirrors (`mir(id,name,price,{...},K=>...)`): on walls and standing; they reflect through `mirrorTick` (12w7). Shapes shared with the styles kit in `SHP`.
- The user's telephone ('phone', House → Decorations): 13zx-telephone (header = manual), painted after their photo by blender/phone; using it 13zy-phone-*, tools/phone/BRIEF.md. `tools/pack_lods.mjs in.glb out.glb .3 .07` = a model with two lighter versions sharing its points.
- Paintings: every picture in `paintings/` on GitHub becomes a painting (build.py cuts it to a square by itself, `paintings/README.md`); all paintings are square, also future ones (the user's rule). 12q-painting `PNT`.
- 13zz-fireplace (header = manual): 'fireplace', eight styles; its fire is `rec.fb` = seconds it still burns; `FPL.heat/logs/glow(rec)`. Test tools/items/hearth.js `HTEST()`.
- `K.spot('till',...)` in Bolon's kit: y = the crate the keeper stands on.

## The user's own models (blender/<name>/)

Each has the user's source file, a `prep.py` (run with `/tmp/bl/bin/python prep.py -- out.glb`: usually shrinks
the texture to 1024 JPEG and names the mesh), then `node tools/pack_textured.mjs out.glb models/<name>.glb`
(`pack_plain.mjs` for models the game paints itself). Add the name to `models/ORDER` and load it with
`loadModel('<name>','<name>.json',sc=>{bake world matrices into geometry; ...})`. Models with no skeleton (monkey,
alien, Little) are animated in the vertex shader with `onBeforeCompile`.

Nine separate glove hands (open, point, peace, fist, spread, finger_gun, grab, thumbs_up, crossed_fingers) are in
`models/hands/*.glb`, split from the user's sheet by `blender/hands9/split_hands.py` (see its README). Not embedded yet.

## Things made of parts (13zy-phouse-*, 25 Dec)

- Each file's header is its manual: -lift `ELV` (elevator), -tv `TVC`, -arcade `ACD` (ARC is something else), -power `ELC` (solar panel, battery, fusion reactor), -vac `VAC` (robot vacuum), -door `AUD` (automatic doors, DOORS with `auto:1`).
  They are paid by `parts:{...}` on the ITEMS or DOORS entry (13zy-partspay), no recipe.
- zxStyled: a thing whose parts you move from outside needs an `anim` (even `()=>()=>{}`), or 12w8b2 takes it for one that stands still and its parts don't move on the screen. If a part travels far (a robot, a cabin upstairs), set
  `styRec.get(o).c` to where it is, and `.pos=null` when it's back: else its far version shows and it goes to sleep by the distance to its root.
- `Z.part(name,x,y,z,fn,on)`: `on` is the NAME of the parent part. A turn given in build isn't copied: set it in `after`. `anim(P,rec,L,G)` gets no time, the function it returns does. The root needs something that stands still.
- `TVC.sees(o,m)`: is this screen in the picture, not behind him or a wall. Screens draw only then.
- `powerList` is wrapped by ELC: `rec.off` = switched off by hand; a battery keeps `rec.e` (unit-seconds, at most `CAP`).
- Home scenes: `fp.hs.k==='arc'` = he plays; 12q61 lets those keys through.
- A door's `slow` may be a number: how fast its motor runs (1 = a garage door). `state.doors[key].stay` = kept open by hand. A door that needs lamps: a `K.leaf` whose pose sets `visible`.
- **Statue style Chicken** (12o3-chicken-statue, `models/deco/chicken.glb`, made by `blender/chicken`): the user's own model, cut to 42,000 triangles, wall behind the road taken away, second road foot, beak. Original colours or stone, with or without the base. A model that arrives after its statue stands: `G.userData.hk` changes and 12w8b2 works its place out again (things that stand still are never updated otherwise, so it would stay invisible).
- Sitting down and getting up are films (12o1-sit-film, header = manual): `sofaSit(s,1)`/`sofaStand()` at once, `sofaSit(s)`/`sofaUp()` with the film; a chair at a table is pulled out and pushed back in. Pictures: tools/items/sit.js.
- Chairs at tables (12w-lot-tuck): a table takes its seats along when moved or turned (`tableSeats`, `seatsCarry`, shown in hand by `seatsGhost`); `tabFull` = a side with the table's own bench or chair, no seat goes there. Eating while he sits: `plateAtTable` (12v4-food), without a table the plate is in his hands. Tests: tools/build/chairs.py (place, edit, edit2, ghost), pictures `CHSEATS`, `CHFILM`, `CHEAT` in tools/build/chairs.js. `tabFull(...,w)`: at the end between two own benches no seat wider than that end; a kitchen counter is no table (`isTable`).
- 13zy-nature-aside (header = manual): trees, bushes and rocks step aside for a big statue and come back when it goes (`state.tuck`).
- Hedge (13zx-plants5): `hedgeEnds(rec)` = how far each arm reaches; an arm stops short, rounded, of a fence or wall on the tile's edge, and is made again when one is put up or taken away. Without a neighbour it reaches the edge, so pieces join.
- **Styles are made in slices (12w8b2)**: until the shape is there an ordinary thing shows a plain box; `ITEM_BY[id].waitAs=(rec,m)=>object` shows something of its own (the elevator: posts and cabin). In tests: `for(let i=0;i<40;i++)styWork(30)`.
- **Size of a thing on a wall**: it grows round its middle (styModel, 12w8b), as `hangBox` reckons; before, a big television on the wall stuck out over the top.
- **Electricity (13zy-phouse-power)**: a solar panel under a floor or a roof gives 0, a glass roof lets the sun in. Only fridge, microwave and Mecharis' machines need electricity; television, arcade, elevator, vacuum and automatic doors run without.
- Pictures of paintings (tools/items/cat.js `ONE(id,null,10)`): empty at the first call, the picture is still being fetched (`PNT.up`). Call it twice.
