# Clothes (13zy-cl-*): the manual

## Changed on 30 Dec (the kit; nothing you wrote has to change)
- Necks: `CLO.m.neck(ease,{r,lo,hi})` = shoulders that close up to a ring under his head (what NECK in 4tops does). With it: neck about f .598, b .606, cover y1 .617. T-shirt and bomber use it.
- Arms up: sleeve and body go together only as far as the fork under the arm (`K.net2.tc`), then the sleeve goes with the arm and the body stays. No torn armpits, no bat wings. Lines that come from a sleeve panel remember it (`l.pc`): hem, rib, band, stitch and seam along them belong to the sleeve. `tools/clothes/long.js` LONG(id,style) finds stray triangles.
- Shader: the normals turn with leg and shoe; a skirt or tail that folds over is lit from the right side (part 9); trousers cut only what lies within .067 of the ankle out of a shoe (no hole beside the hem).
- New cover `boot:.130` (high shoes, boots): trousers are tucked in: the legs of lower layers go narrow from .075 above that height and aren't drawn below it. Never above .13 (the foot is stiff only up to there; higher leaves a gap when he sits).
- `K.shoeAnkle(y,g)` = a spot on the shaft of a high shoe seen from the ankle (badges; shoeEnd lands on the instep). `CLO.flat.planet` and `CLO.flat.bolt` are our own signs. No slanted side stripes, hooks, or a star in a white disc.
- Corners: laces, rivets and buttons are simpler; `tools/clothes/cost.js` COST(id,style) says which tool of the kit costs how many.
- A corner of a mesh never snaps further than its own cell (the shards in the toe of the soles).
- Skirts, gowns, coat tails (part 9): sitting, the front lies over the lap and falls at the knees, the back hangs; crouching, the hem spreads over knees and heels; the distance from the leg is taken out before the leg bends and put back after (`r9`), so cloth no longer folds through itself; a skirt keeps its own normals. A bottom with cover y0 .262 to .30 hides the hem of the top in it by itself. Edge light off where cloth turns away (pale patches).
- His right red shoe is cut round (-.127,-.115).
- Slices: `CLO.cut(id,style,ms)` makes a garment in slices of a few ms for everybody but the player (`CLO.geo` still makes it at once). `draw` is run again from its start for each slice, so it must do the same thing every time (no Math.random, nothing kept outside); heavy parts are remembered in their order. `tools/clothes/ms.js`: SLICES() makes every style both ways and compares, DIFF(id,style) says where they differ, MSALL(), REST().
- Far shape (from 6.5 m): no linings any more (panel linings, and the inside of every K.sheet: `K.linR`), so no spots of it show through long coats.
- Straps and bags (slot back) stand off by what coat, outfit or top is thicker than the .017 they are cut for (`uLft`, measured from the garment). Cut them for a T-shirt as before.
- First person shows the wrist slot: the garment's own corners behind the glove, over a shirt's cuff, not under a coat's sleeve.
- After any change: `tools/clothes/wearall.js` CLOWEAR() = every style worn and drawn once, one line ok / BAD.
- Known and open: crouching very low, jeans show through a high shoe's shaft; sneakers with laces 9.5 to 12k corners, bomber and dungarees 10 to 12k (wish: 9k).
- The far shape is only for people in the world, never in the viewer or on a screen.

Files: `13zy-cl-0kit.js` (fabrics, cloth, shader, wearing) · `13zy-cl-1tailor.js` (collars, plackets, skirts, hats, gloves ...) · `13zy-cl-2basics.js` (T-shirt, jeans, sneakers: the yardstick) · `13zy-cl-3first.js` (one piece for every other slot) · designers' files `13zy-cl-4…7*.js` (5shoes, 5shoesb, 5shoesc, 5shoesd, 5shoese = shoes and gloves) · `13zy-cl-8screen.js` (the wardrobe). Look at things with `tools/clothes/` (README there).

## A piece

    CLO.add({id:'tee', n:'T-shirt', slot:'top', cat:'tops', cover:{arm:.30,y0:.292,y1:.556},
      styles:[{id:'plain',n:'Plain',c:['#f3f0e6','#f3f0e6']}, ...],   // the first = the plainest classic. c = the colours a player can change (c[0] the main one)
      draw(K,s,c){ ... }})                                           // s = the style (put your own fields in it), c[0..] = colour tokens

- slots: hat face neck top coat full bottom socks shoes gloves wrist back. cat = the tab in the wardrobe: hats tops coats bottoms outfits shoes extras.
- `c[i]` is a token, not a colour: give it to `K.fab`, `K.mix(a,b,t)`, `K.shade(c,-1..1)`; `'#rrggbb'` works everywhere too. A new colour needs no new mesh. Every style lists all the colours it uses.
- ids are saved with the player: never rename one.
- `hide:['top','bottom']` = slots it takes away (that's the default of a `full`; dungarees say `['bottom']`, so a shirt shows under them).
- `cover` = the skin (and lower layers) that is cut away under it; a style's `cover` is laid over the garment's:
  `arm` sleeves cover the arm down to t (0 shoulder, 1 wrist; a little less than the sleeve: .30 for .36) · `y0`,`y1` trunk from, to (inside the hem and neck line by ~.01) · `open` half the width of an open front · `leg` legs down to this height · `top` his own shoes cut above this height behind the instep (trousers over shoes: .106) · `shoe:1` / `glove:1` his own aren't drawn · `v` how much lower a V-neck is in front · `over:{..}` other numbers for the clothes beneath it.
  Too little cover = skin pokes through, too much = holes at the edges. Socks and thin things on the skin need none.
- Layers from the skin out: socks, bottom, top (under the trousers with `tuck:1`), full, shoes, gloves/wrist, coat, neck/face, hat/back. A neck piece (scarf, tie) is tucked into a coat (cut from .20 to the coat's y1; an `open` front shows it); a coat it should hang over (a cape) says `neckOver:1`. Room: a top ~.012 to .020 of ease, a coat .030 and sleeves `sw` .030 or it cuts the shirt.
- Limits: 24 fabrics (stitches, buttons count) · ~9,000 corners, a coat or full 12,000 · an outfit ~35,000. `COUNT()` in the viewer: [corners, triangles, fabrics, ms].

## His measures (he stands 1 tall, faces +z, his left is +x)

Trunk: middle x −.03, z −.045; radius ~.10 at y .36, narrower up to .60; legs from y .26 down; shoes top out at ~.147; neck line ~.57 (front) to .595 (back); the head is a ball of .2 round (−.046,.8,−.077), no neck. Angles `a` go round him: 0 front, PI/2 his left, PI behind. The arm: t 0 shoulder … 1 wrist; `q` round it: 0 outside, + forward. `sd` −1 his right, 1 his left.

## Fabrics

`K.fab(kind, colour, {pat,c2,c3,s,a,k,q,cr,w,sc})`: s = size of the pattern (.01 fine … .08 big), a its angle, k its share, cr crumpled 0..1, w worn/washed 0..1, sc size of the weave.
kinds: smooth cotton jersey denim twill corduroy knit cable tweed flannel satin velvet leather suede canvas fleece fur straw felt rubber sequin lace rib metal stitch patent quilt cord wood glow terry glass (clear: only its shine) seam mesh (holes) teeth (zip) feather.
patterns: none stripes pin gingham tartan dots argyle herring flowers palms stars camo fairisle tiedye blocks checker hounds zigzag hearts leopard fade pane confetti bands waves paisley bricks zebra.
`K.stc` = the thread colour for everything that follows.

## Cloth: a field that is cut

`K.cloth({top:{ease(y,a)}, arm:{w(t,q)}, leg:{w(y,q,sd)}, folds:K.folds({pit,waist,elbow,knee,ankle,all,wy}), y0,y1,t1,h})` says where the cloth is (h = how fine, .010 to .0125). `K.panel(fabric, [clips], {lining, lind, th, off, sh, sleeve})` cuts a piece out: a clip is `(x,y,z)→` kept where > 0 (`K.C.y0 y1 neck open half leg arm isarm noarm`), and gives back the edges, one list of lines per clip. `off` lays it on top (yokes, toe caps). `K.seamCut(fn)` = an edge sewn on, no lining there. With sleeves the body and the sleeves are two cloths (`sleeve:1`).
`K.field(f, [x0,x1,y0,y1,z0,z1], {h,uv})` = the same with a distance function of your own.
Mostly you need only:
- `R = K.top({fab, sfab, ease, y0, y1, neck:{f,b,s,w,shape:'round|v|square|scoop|boat'}, t1 (sleeve length, 0 none), sw, arm (where the sleeve seam is), open (half width of an open front, y→), lining, folds, h})` → `{hem, neck, cuffs:[r,l], front, arm}`
- `R = K.pants({fab, ease, y1, w(y,q,sd), y0(sd,q), folds, lining})` → `{waist, legs:[r,l]}`; shorts: y0 .18 to .22
- `K.socks(f,{y1,w})`, `K.skirt(f,{y1, y0(a), r1, fl, pl:{n,d,kind:'knife|box|soft'}, a0,a1 (open: coat tails, wraps), sw, lining, hem})` → `.on(a,v,draw)` puts things on it (skirts and tails follow both legs)
- `K.shoes(sd=>{K.last({w,toe,step,heel,up,ra,sq,pt}); K.panel(f,[K.sl((a,l,y)=>..)]); ... K.sole([[y,out],..],f); K.laces({..}); })`: a = ahead from the ankle (heel −.09, toe .23), l outwards. `K.shoeSpot(a,th)`, `K.shoeEnd(y,g)`, `K.shoeLine`, `K.anklet`
- `K.gloves(f,{off,clip:[(d,x,z)=>..]})` cut from his own hands, `K.hands(draw)` things in the hand's frame, `K.onArm(sd,t,draw)` on his forearm, `K.onBack(y,draw)`, `K.neckRing(f,{th,y,r})`
- `K.hat(draw,{rx,rz})`: 0 = the middle of his head (radius .2), +y crown, +z face; `K.dome(f,{e0(az),r(az,el)})`, `K.headSpot(az,el,r)`

Edges (they take the lines above): `K.hem(L,f,{w,h,n})`, `K.rib(L,f,{e,in})`, `K.band(L,[[s into the cloth,h above it],..],f)` = any section you like, `K.stitch(L,{s,h,c,n,gap})`, `K.collar(R.neck,'shirt|polo|camp|peter|mandarin|turtle|shawl',f,{w,stc})`, `K.flap(L,w(u),f,{up,h,puff,sk})` lapels, yokes, storm flaps, `K.openAt(L,a,gap)` a closed line opened at an angle, `K.strap([[y,a],..],w,f)`, `K.belt(y,w,f,{buckle})`, `K.ringAt(y)`.
Places: `K.spot(y,a)`, `K.armSpot(sd,t,q)`, `K.legSpot(sd,y,a)`; there: `K.on(spot,draw,h)` (+z out, +y up, +x to his left), `K.patch(spot, v=>[xl,xr,y], f, {th,puff,stc})`, `K.pocket(spot,w,h,f,{flap,stc})`, `K.button`, `K.rivet`, `K.line(spot,[[x,y],..])`, `K.zip(line)`, `K.placket(y0,y1,f,{n,stc})`, `K.seam(line,f)`, `CLO.flat.star/poly/fan/ring(K,spot,..,f,h)`; lines on it `K.vline hline legline armline armring legring`.
Free shapes: everything of tkKit (`K.tube ring lathe ball box cut loft`, placed with `K.at K.round K.along`), `K.sheet(p(u,v),nu,nv,f,{from:[inside point],th,lin,rim,closed})`, `CLO.ball`. What they ride on: `K.ride(1|2 shoe, 3|4 glove, 7 head, 9 skirt, 0 the skin under it)`. `K.sway(0..1 | p→, draw)` = hangs and swings. `K.still(draw)` = stays on the trunk when the arms go up (`K.still()` for the whole piece). `K.noink(draw)`.

## Traps

- A thing lying on the cloth needs h ≥ .001 per layer or it flickers. Stitches are pulled towards the eye a little by the shader.
- Many small round things cost most: n and seg down, `ink:0` on whatever is smaller than a button.
- Pleats and frills: `nu` must hold whole pleats (n·4).
- Shiny kinds get white spots with a high `cr`.
- One of his feet points far outwards: use `K.sl`, never x and z.
- The fork: above y .262 cloth belongs to the trunk, below to a leg.
- `13zy-use-rides.js` had a global `CLO` of its own; it is called `RCLO` now.

## Wearing (13zy-cl-1wear)
- `CLO.me.wear` = {slot:[id,style,[colours]]} or null, inside his look (`saveLook`, 'neon-orbit-look'); `profLook` sends it, `profClean`/`CLO.clean(w,strict)` let through only known slots, ids and #rrggbb. ALWAYS set a new object, never change the old one (compared by reference).
- `T.own` = made from his own cfg: wears what he wears now. Others: `T.wear`. `st.wear` in toonAnim beats both. Somebody who copies his cfg for another person ({...TOON.cfg}) gets no clothes; give `wear` of his own (13zy-cl-9city: the 22 people of the city without armour; new pieces go in there).
- Today's old hats are garments with `old` (oldcap, oldbeanie, oldtophat, oldstraw), hung in T.head; an old save's hat turns into wear.hat. `CLO.oldOf(w)`, `CLO.hat()`.
- What takes their place (`CLO.gone`, `CLO.home`): armour = no clothes; diving gear by its slot (DIV); anything that hides T.head.userData.own hides the hat; a hat taller than .10 comes off under a car's roof (`CLO.roof`); bath and shower = off, a folded heap beside it (`CLO.heapTick`; his real shoes and hat lie there: `real()` lets an empty Little put them on and takes them off him); bed = the outfit marked Night, and without one hat, glasses, coat, gloves, bag and shoes come off, coat, hat and shoes lie beside the bed (`CLO.home` 3).
- Outfits: STORE 'neon-orbit-outfits' [{n,w,t:'night'|''}], `CLO.outfits()`, `CLO.outSave()`, at most `CLO.OUTN`.
- Speed: others' garments are cut one a frame (`CLO.ready`). Beyond 6.5 m (it was 10) a garment changes to its far shape (`CLO.farOf`, about a third of the corners), no ink line, no shadow; not in viewers, and a scope counts as nearer. 24 of the city's people in clothes on its street, whole frame, software renderer (`tools/clothes/citytime.js`): street alone 350 ms / 785k triangles, 24 bare 530 ms / 1,441k, dressed 750 ms / 2,469k (830 ms / 2,725k when far began at 14 m). Materials are never disposed: that threw the shader away and every new piece compiled it again. In play at most 9 of them are drawn (`MAX`, 13cp2).
- Old saves: a real one of 93f35481 (all 7 suits owned, knight's armour on, blue top hat; `old.sh`, `check.sh`) keeps armour, suits, health and hat (as `oldtophat`); armour off = he stands in his old look, armour on hides the clothes, off again = dressed.
- A material that is cloned (12j2 menu film) must copy `defines` too, or the ink shell doesn't compile.

## First person (13zy-cl-1fp)
- Nothing to do for a new garment: sleeve length and fabrics are read from its mesh (`CLO.fpOf`). By hand: `fp:{t,f,c}`, gloves `fp:{gf:n}` (n = place in its fabric list), `fp:0` none. Every hose with uv or userData.arm gets the sleeve, every white glove the fabric; hands standing in the world: `CLO.fpAdd(root)`. His shut fists in third person: `CLO.fists`.

## The screen (13zy-cl-8screen, css/z-clothes.css)
- `custOpen()` + `showChar()` open it from anywhere, `custClose(ok)`; Confirm and Esc keep the clothes, Cancel puts them back; a new profession only counts with Confirm. The canvas is the preview's (#charCv, charR).
- A new garment appears by itself on the tab of its slot (`WDR.TABS`). Its picture is taken from `ANG[slot]`; `ang:` on the garment or style = another side. `night:1` on a garment keeps it out of the dice (pyjamas); `free:n` on a style = only its first n colours can be chosen (at most 3).
- The page Body is `#cuCtl`, filled from `#charSet` and by whoever adds a row (bag, pupils, professions).
- Tests: `tools/clothes/README.md`.

## Trousers, skirts and socks (13zy-cl-5bottoms.js, 13zy-cl-5bottomsb.js)
- 18 pieces for the legs (chinos to grass skirt) and 4 kinds of socks (ankle, knee, wool, striped), 5 to 7 styles each. What they share is `CLO.B5`: `B.pants` (legs, waist, pockets; `gap` = room between wide legs), `B.skb` a skirt's waistband, `B.under(K,f,y0)` drawers: every skirt has them, `B.strip` a ribbon of one layer, `B.bow`, `B.tassel`, `B.stud`, `B.daisy`.
- `K.tube(P,r,round,f,{n:along})`: the number behind r is how many corners go ROUND. A closed ring (rope, plait, elastic) with the two swapped becomes a flat star of three corners through his body; `LONG(id,style)` finds it.
- Ribbed cuffs on puffed legs: the band goes up about .010 into the cloth, or the puffed cloth comes through it when he sits. Knee pads need `off` .0036 for the same reason.
- Socks are only .004 thick below y .134, where the shoe's collar lies round them, and get their fullness above .160.
- `python3 tools/clothes/cards.py 1280,720 bottom out.jpg` puts on every card of a slot with the real mouse.

## Coats and jackets (13zy-cl-4coats.js)
- 17 garments, 110 styles. Shared pieces stand at the top of the file: `coat` (shell with room for a shirt), `col` (a collar that leans on his head and falls over the shoulders; `hoodDn` = the same, deep, as a hood thrown back), `hoodUp` (drawn over his head, style needs `hide:['hat']`), `lap` (lapels), `tail` (the skirt of a long coat, `.on(a,v,draw)`, `.bandAt`, `.thr` put things on it), `suit(K,s,c,o)` = blazer, tweed, wool coat, lab coat and cape coat from one cut, `furT` a rope of fur, `ln` a line through [height, angle] points.
- A line belongs to the sleeve or to the body: `own(l,1|0)`, `armb` (a ring round the free part of a sleeve), `pin` / `K.still` (belts, waist seams, sashes; a whole waistcoat). Without it long threads fly from the armpit when the arms go up. `ln` cuts itself off where it would run on to the sleeve. Never `K.ringAt` above y .40 on a coat with sleeves.
- `cover`: a closed coat y1 .600, a long one y0 .266 (or the shirt's hem shows behind when he sits), lapels `v:` (how deep the V is), only a coat worn open `open:`. `open` on a closed coat lets a scarf's ends and the buckles of dungarees through.
- armSpot's angle: 0 outside, minus = towards his back (elbow patches -PI*.46, cuff buttons -PI*.5), plus = the inside in front.
- In draw(K,s,c) the colours are references, not text: `c[1]===c[2]` is never true. Say such things in the style.
- Numbers, contact sheets, skin check: `tools/clothes/coats.sh`.

## Whole outfits (13zy-cl-6outfits, b to g; slot `full`)
- Where: `6outfits` suit, evening · `b` dress, gown, flapper · `c` costume (animals, pumpkin) · `d` overalls (mechanic, aviator, racing, space, painter, road, stage, bones) · `e` pyjamas, robe (kimono too) · `f` swim, work (chef, nurse, garden, fisher, explorer, baker) · `g` story (pirate, cowboy, clown, page, toga, strong). All helpers hang on `CLO.of` (O): a file may use those of the files before it.
- Helpers: `O.shirt O.collar O.tie O.bow O.lapels O.jacket O.vest O.tails O.trousers O.cuffs O.flapPocket O.square O.placket O.btn O.chain` (first file) · `O.bloomers O.tier O.ribbon O.neckFrill O.fringe O.pearls O.rose O.brooch` (b) · `O.one` (a suit in one piece), `O.hood` (c) · `O.stripe O.splat` (d) · `O.wrapEdge O.cord` (e) · `O.apron O.kerchief` (f).
- A small thing near an arm takes over arm weight and flies when he lifts it: `K.still(f)`, `O.calm(K,f,y0,y1)`, or `O.fix(K,spot,f)` = stiff on one spot. What hangs in front below y .262 belongs to a leg: `O.fix(K,K.spot(y,a).p,f)`. On a bare forearm use `K.onArm`, not `K.armring` (no cloth there).
- A belt over another layer needs `h` .012 or more, or it sinks in. `flat.fan` only for outlines without dents.
- Skin showing beside a one-shoulder thing: cover y1 no higher than where the cloth still goes all round (.41).
- Every outfit from 4 sides and in 16 poses: `tools/clothes/sheets.sh dir id style`.
## The tops (13zy-cl-4tops)
- 20 garments, slot `top`: shirt camp jumper turtle vjumper cardigan hoodie sweat polo henley waistcoat tank football baseball flannel western sailor blouse poncho patchwork (ids are saved: never rename). 118 KB: the next top goes into a second file (`13zy-cl-4topsb.js`); the helpers sit in the block of the first one, hand out what it needs (`CLO.tops={shirt,NECK,..}`).
- `shirt(K,o)` = body, sleeves, lining, armhole seams and hem of nearly all of them; then `collar`, `campCollar`, `stand`, `neckRib` or `hoodDown/hoodUp` at the neck, `cuff` or `ribEnd` at the sleeves, `front` (placket with buttons), `yoke`, `pocket`. `inner(K,f)` before it = the shirt that shows in an open neck, `under(K,f)` = long tight sleeves under short ones, `tie`, `bow`, `frill`, `ruff`, `fringe`, `cordOn`, `vee`, `num2` (numbers).
- `NECK(ease)` closes the shoulders to a ring under the head (he has no neck). Everything round the neck sits on that ring.
- `calm(K)` (in `shirt` and `under`) gives sleeves and body their own arm weight: the kit's tears the armpits when the arms go up. Whatever is laid on goes as a whole with sleeve or body; when that is guessed wrong, `K.part(1 or 0,()=>...)` says it. The tank has no sleeves: `K.still()`.
- Limits found by looking: cells `h` .0138 (coarser leaves ink specks on the sleeves; the patchwork can do .0152); sleeves with a cuff end at t .91, knitted ones at .87 (longer: the glove comes through); a sleeve wider than about .030 near the shoulder comes through the bomber; too wide for a coat = `hide:['coat']` (poncho).
- The fabric kind `mesh` has real holes: never for a whole shirt. Red with white, blue with claret and the like look like a real club: other colours. White on white needs `edge` or `line`.
- The patchwork: `G(k,u,v)` says how far inside piece k a place is (squares, diamonds, scraps, quarters); each fabric is one panel over all its pieces, `once()` draws every seam a single time.
- Checks: `tools/clothes/tops.js` (all pieces: skin, corners, not-a-number), `tools/clothes/tops-player.js` (player's build, old look, real clicks). Sheets: `tools/lead/open/cl-tops/`.


## Hats and extras (13zy-cl-6extras.js = hats, 13zy-cl-6extrasb.js = face, neck, wrist, back)
- His face looks 6.3° to his right and the skin round it is at r .2065, not .200: `FACE=-.110`, `face(K,go)` turns a face piece to it, `onF`/`WP` put something on it; a hat with a front has `ry:-.11` (in `SIT`). Glass needs `ink:0`.
- Neck: `CH(a,y,h)` = a point outside skin AND the closed neck of a shirt (`CR`), `NL(q,drop)` a line round the neck that hangs `drop` in front, `neckCord`, `alongN` things along it, `onC` stands something on the chest.
- Wrist: `bothW(K,go,one,up)`; `up` lifts it off the glove.
- Back: `straps` (two), `slant` (one across), `onTrunk(K,f)` = one stiff piece that follows no arm or leg: without it a cape tears when he sits or runs. Straps go under in a coat (the kit's backpack too).
- `ang` on wrists and cheeks is only for their picture in the wardrobe. Contact sheets: `tools/lead/open/cl-extras/`.

## Shoes and gloves (13zy-cl-5*)
- `CLO.shoe(K,o)` (`st` in 5shoes) draws one shoe from numbers: `r`/`h` = half width and height along a (ahead), `up` the ankle, `ys`/`sole` where the sole begins; it gives back E with places on it: `E.side(a,y,±1) E.top(a,l) E.back(y) E.front(ph) E.neck(y,g) E.end(y,g) E.arc(a,w)`, pieces `E.up_ E.over E.sole E.welt E.heel E.lace E.tongue E.sock E.pad E.brick`. Everything else shoes share: `CLO.shk` (shaft, foot = a bare foot with toes, ankle, insole, tufts, flower). l in `E.top` includes `K.S.mx`.
- Things that belong to the kit but live in 5shoes: right normals on swinging legs, `cover.boot` above .13 (.205 for wellingtons, cowboy and snow boots: trousers are cut there; sitting, the shaft stretches with his leg, no gap), `CLO.skin(K)` = a fabric in his own skin colour (any other base colour = a nail), a high shaft (`boot` over .15) goes narrow above the hem of a skirt or coat tail (`uBn`, hem = lowest corner of part 9, `hemY`), so it doesn't come through; wheels that turn (`uRoll`: a corner whose base lies 5 too low goes round that base with his speed).
- `CLO.hnd.hand(K,H=>..,o)` (5shoesd) draws both hands from a smooth hand of round cones, fitted to his own (2 thousandths off on average). Frame: 0 the wrist, y up the arm, z towards the thumb, x out of the back of the hand. `H.skin H.over` cut cloth, `H.tip(k,t,h)` > 0 beyond t on finger k, `H.fing(k,t,angle) H.back(y,z) H.palm(y,z) H.at(from,dir)` places, `H.ring(k,t) H.round(y) H.line(P)` lines for K.band/K.stitch. `o.mit` mitten, `o.box` boxing glove, `o.cuff [length, width]`.
- A clipped strip narrower than the mesh (~.010) tears: draw lines with K.band. `knit` stripes go round without `a`. `lace` closes when seen from the side; `mesh` keeps its holes.
- In first person a glove is one fabric (the biggest on the hand); rings, seams and cut fingers show on his body only.
- First person gloves read the real glove: every point of a hand model gets how far it lies between wrist and finger tip and on which finger (`CLO.handAt`, attribute `aHd`, worked out once per hand model, one a frame; the wrist = the longest open edge, else `geometry.userData.wr`; `userData.rest` for hands that bend), and `CLO.gloveMap(geo)` says which fabric lies outermost there. The same for shut fists in third person. Skin (`CLO.skin`) follows his skin. Not shown: what sits only on the back of a hand (hearts, logos).
- Sitting: a high shaft (shoes, part 0) keeps its length (`uShf`), trousers are cut that much lower. Crouching under a hem below .23 (`T.clHem`, `uHm`): legs above .135 aren't drawn, the shaft stays low.
- Test a change of the kit on a fresh build, not only with hot.sh: other files wrap `CLO.fpLook`, `CLO.put`, `CLO.tick`, and hot.sh drops their wraps.
- All gloves on all hand models of first person as one sheet: `tools/clothes/gloves.js`, `GLOVES(0,37)` and `GLOVES(37,80)`.
- Patterns on a one-piece suit (0kit, `cuvL`, region 3 of `K.panel`): round the middle above the hips, round each leg below, one running into the other; so stripes go straight down the legs (they swirled there before). Two-piece garments keep a seam at .262.
