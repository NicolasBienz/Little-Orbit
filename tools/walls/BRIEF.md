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

`build(K)` runs once per face (K.side 1 or −1; K.in = true if that face looks into a closed room, for designs that differ inside). It must draw the same every time: random numbers only from `K.rnd()` (fixed by the place), never Math.random.
- `K.L K.H K.s0` length, height, and how far along the straight run this piece starts (patterns run on: use `K.s0+s`) · `K.a K.b` what's at its start/end: 'run' (same wall goes on), 'in', 'out' (inner/outer corner), 'end'
- `K.pic(y0,y1,{n:0,x:0,y:0})` the face itself with the picture (or `K.face(y0,y1,colour,{n})` plain), holes cut out
- `K.box(s0,s1,y0,y1,n0,n1,col,{b:.01})` bevelled box, cut by holes and by the height · `K.rail(prof,col,{y,door:'cut'})` a profile [[n,y],…] along the whole piece: skirting, dado, cornice; mitred at corners · `K.post(s,w,y0,y1,n,col,{round})`
- `K.put(geo,col,s,y,n,{r,sx,sy,sz,skip:1})` any small shape at a place (rivet, hinge, mushroom, snail); left out where there's a hole or it would be cut · `K.tube(points,r,col)` pipes, cables, ropes, roots
- `K.cap(col,{over})` the top edge · `K.jamb(col,{w,n})` a frame round every opening, if the design wants its own
- `K.c('#hex',{rough,metal,grain:'wood'|'stone'|'plaster'|'metal'|'cloth'})` a colour (one shared material with vertex colours; the grain is a shared small picture) · `K.glow('#hex',strength)` · `K.glass(…)`
- `K.anim(fn)` for the few that move (gears, neon flicker, fish): fn(t) sets a uniform or a matrix of parts made with `K.part()`; only near, only when seen

Budget for a piece of 2 m: near at most 2,500 triangles for both faces together, far (from ~14 m) at most 60 plus the picture. Bricks and other small stuff: picture with lean (normals), with some of them standing out for real. Pictures: painted with tools/floors/kit.py by tools/walls/make_walls_<you>.py → `images/wl_<id>.webp` colour, `_n` lean and roughness like the
floors', `_g` glow if needed; at most 768 px, **at most 90 KB a wall, all its files together** (the online copy has about 6 MB left for everybody). Use the shared grains where you can: many walls need no picture.

Look at yours: `tools/walls/look.js` (Stairs session): `WSHEET('id')` = one contact sheet: a corner from outside with a door and a window, the same from inside, a close-up at 1 m, cut low, half height, a curve, night. Judge like the user: they said "too simple" about the present ones.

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
