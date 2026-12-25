# Walls: the kit, and 50 new ones

The user: "walls need to be able to be curved, done 1/2 the size or 1/3 the size of a normal wall" and "A lot more wall designs, types and styles need to be added. make sure they are all highly detailed. add a lot of different modern walls, and a lot of walls for different styles like
barns, wood, stone, metal, lab, cartoon, magic, and a lot more. walls for every planet style, and for every style a player could have. add 40 highly detailed walls for now, and delete the plank wall, fieldstone and timberframe, because they are too simple designs currently".

What good looks like: from two metres away every wall shows real depth: things that stick out and throw a shadow, edges that catch light, a foot and a top that were thought about, small stories (a patched board, a nail bent over, a snail, a crack somebody filled). Same hand as the Log cabin wall and the
furniture: cartoon shapes, thick and a little wonky, warm painted colours, dark seams; not photographs. Both faces are looked at. No two walls that could be mistaken for each other.

## The wall kit `WL` — src/js/12wa-walls.js, made by the Stairs session (claude/items-stairs). It pushes a first working straight version FAST (within the hour), then curves and small walls
A design is written once, straight, in *wall space*: `s` metres along the piece (0..K.L), `y` metres up from the floor (0..K.H), `n` metres out of the wall's face (0 = face, + = towards you, − = into the wall, at most .08). The kit does everything else: both faces, holes for doors and windows, cut-away low
walls, half and third walls, curves, corners, ends, the light version for far away, merging into at most three meshes a piece.

    WL.add('wbarn',{name:'Barn boards', set:'wood', from:undefined /* or a world: opens with the first landing there */, col:'#8c3b2e' /* from very far */,
      pic:{id:'wl_wbarn', w:2, h:3} /* optional picture: metres it covers; repeats along the wall */, build(K){ … }})

**The first straight version is there (src/js/12wa-walls.js, example `wship` at its end).** `build(K)` runs once per face (K.side 1 or −1; s always runs left to right as you look at that face). It must draw the same every time: random numbers only from `K.rnd()` / `K.rnd(lo,hi)` or the `rnd` a course gives you, never Math.random.
A shape that reaches s = 0 or s = K.L *exactly* is mitred at corners and runs on into the next piece; one that stops short gets a lid. `dep` in WL.add: how far your wall sticks out at most (door frames get that much deeper; usual .03, keep ≤ .06).
- `K.L K.H K.s0` length, height, how far along the straight run this piece starts · `K.a K.b` what's at its left/right end: 'run' | 'in' | 'out' | 'end' · `K.in` looks into a closed room (comes later; false for now) · `K.far` the light version is being made · `K.cut` cut low · `K.holes` [[s0,s1,y0,y1]…]
- `K.pic(y0,y1,{n,x,y,s0,s1,id,w,h})` the picture, `K.face(y0,y1,col,{n,s0,s1})` plain. If you call neither you get a plain face in `col`; for walls you look through call `K.open()`
- `K.box(s0,s1,y0,y1,n0,n1,col,{b bevel, sk right end higher, ln leans out at the top, dark (.62: back edges darker, so seams look deep), gr:'v'|'h' grain, far:1 always / 0 never in the far version, skip:1 not cut by openings})` ~38 triangles; b:0 → 10
- `K.course(row,[shortest,longest],(from,to,rnd,k,start,end)=>…)` boards, bricks, stones in a row that runs on over all pieces of a wall: use it instead of K.s0 sums · `K.rail([[n,y]…],col,{y,s0,s1,door:0})` · `K.post(s,w,y0,y1,n,col,{round:1,k,sides})`
- `K.put(geo,col,s,y,n,{k | sx,sy,sz, r:turn | [rx,ry,rz], skip:0, far:1})` with light ready shapes `WL.G.ball(n) half(n) cyl(n,top) cone(n) cube() disc(n) ring(t,n) rock(0..5) leaf() stud()` (all 1 across; stud = nail or rivet head, 6 triangles; half and disc look at you, cyl stands along y) or any BufferGeometry you keep yourself · `K.tube([[s,y,n]…],r|f(u),col,{sides,seg,straight,closed})`
- `K.cap(col,{over,h})` the top edge · `K.jamb(col,{w,n})` colour inside openings and at open ends; with w a frame round every opening
- `K.c('#hex',{rough,metal,grain:'wood'|'stone'|'plaster'|'metal'|'cloth',gs how strong 0..2,gk how fine})`, `K.vary(col,.08[,rnd])` a little lighter/darker, `K.glow('#hex',0..6)`, `K.glass(s0,s1,y0,y1,n,col)`
- `const m=K.part(s,y,n,K=>{ …shapes round 0,0,0 })` something that moves, `K.anim(t=>{m.rotation.z=t})` (only near)
Everything above y .7 disappears in the low view and nothing may depend on it. Walls come in half and third heights and lengths now (K.H 3, 1.5, 1; K.L 2, 1, .67; diagonal ones ×1.41): always use K.H and K.L, leave things out when it's low or short; the last picture of WSHEET shows them. The top of a low wall is seen from above: give it a good K.cap.

Budget for a piece of 2 m: near at most 2,500 triangles for both faces together, far (from ~14 m) at most 60 plus the picture. Bricks and other small stuff: picture with lean (normals), with some of them standing out for real. Pictures: painted with tools/floors/kit.py by tools/walls/make_walls_<you>.py → `images/wl_<id>.webp` colour, `_n` lean and roughness like the
floors', `_g` glow if needed; at most 768 px, **at most 90 KB a wall, all its files together** (the online copy has about 6 MB left for everybody). Use the shared grains where you can: many walls need no picture.

Look at yours (`up.sh`, then `r.sh file` lot.js, sun.js, tools/walls/look.js): `sh tools/items/pic.sh "WSHEET('id')" a.jpg` = a contact sheet: outside corner with door and window, inside, close, the foot, cut low, night; `WSHEET('id',{only:[2],w:1200})`, `WROW(['a','b'])` side by side, `WTRI('id')` triangles near and far. You don't have to build
to try: put `WL.add('id',{…})` in a file, `r.sh file` it and draw the sheet again. (A curve comes into the sheet when the kit has it.) Judge like the user: they said "too simple" about the present ones.

## Data (Stairs session)
- Height full, 1/2, 1/3 and length full, 1/2, 1/3 of a piece (the user's words fit both, so both), any combination, chosen in a small panel of the wall tool, and changed on a wall that stands. Low walls: things can stand on top, you can jump on them, see and shoot over them; a room with one isn't closed.
- Curved: in the wall tool, Shape: straight | curved; drag corner to corner, the wheel or R changes which way and how much it bends; quarter rounds, shallow bows, whole towers from four; stairs of fans aren't needed. Floors, ceilings and room finding follow the curve, bumping, wall riding, cut-away view, doors (straight doors in a flat bit) and windows, the fence line,
  copy, blueprints, undo, far copies. Everything reads a wall through `wallP/wallLen/wallLocal/wallNrm` (04): make those right for a curve and most of the rest follows.
- `plank`, `stone`, `tudor` leave the list; walls of theirs in old saves, blueprints, Pip's house, the starting farm and roofs' gables become `wship`, `wfield`, `wtimb` when loaded (a map `WL_OLD` in the kit; the designers of those three keep to the old colours). `log` stays.
- The menu: `WALL_SETS` sections like the floors' (`floorCards`, 12w9). Card pictures: a real render of the wall, made by `tools/walls/icons.py`. Walls stay free (the user's rule: house things are free), Log cabin 10 wood.

## Who designs what (ids are fixed; names may get better)
**Wood and farm, W3 session (claude/world-mining-deep):** wship Whitewashed shiplap (takes over from plank) · wbarn Barn boards · wtimb Half-timbered (from tudor) · wrecl Reclaimed planks · wshin Cedar shingles · wpanl Oak panelling · wbamb Bamboo and rope · wstab Stable · wpatc Patchwork barn (Pip's planet)
**Stone, brick, clay, LAND session (claude/world-mecharis):** wfield Fieldstone (from stone) · wcast Castle stone · wbrik Red brick · wbrkw White loft brick · wslat Stacked slate · wmarb Marble and brass · wadob Adobe · wmine Timbered mine (Mining) · wspar Spartan frieze (War Zone) · wmaze Maze stone (the Maze)
**Modern, Diner session (claude/items-tools):** wconc Board-formed concrete · wslts Oak slats · wgapp White with shadow gaps · wtile Large dark tiles · wgblk Glass blocks · wcurt Curtain wall (glass) · wcort Rusted steel · wterz Terrazzo panels · wupho Padded panels · wmoss Living wall · wledl Micro cement and light
**Metal, lab, factory, neon, G2 session (claude/items-bath) after the mirrors:** wlabo Clean room · wrivt Riveted plates · wcorr Corrugated steel · wcont Container · wstat Space station · wpipe Pipes and gauges · wgear Clockwork (Mecharis) · wneon Neon signs (city)
**Cartoon, magic, planets, Boss A session (claude/items-decor) after the statues:** wcand Candy · wclou Clouds · wtoyb Toy blocks · wcomi Comic page · wbook Wizard's library · wcrys Crystal cave · wrune Rune stones · wroot Enchanted roots · wstgl Stained glass · wwaxx Wax and candles (Lumbra) · wbolo Woven palm and paint (Bolon) · wcora Coral and shells (Atlantis)
That's 50; at least 40 must be excellent, so better one less than one that's plain. Your designs go in a file of your own: src/js/12wb-walls-<wood|stone|modern|metal|toon>.js. Until the kit's first version is there, paint your pictures and write the designs against the list above.
