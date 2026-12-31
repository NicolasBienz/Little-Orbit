# The zoo's animals (an-zoo)

Where: Bolon's zoo (`ZOO.herds`, 13n3 `zooStep` decides, 13zx-creatures3 `CRZ` draws; keeper's work 13n6f-h) and at home: `bgllama`, `bgcapy`, `bgbirds` (13n8, styles 13zx-farm3), `mgzoo` (penguins, 13zx-business), meals 13zy-zoo-herds.

## As it was (29 Dec)

Nobody had a hitbox, nobody noticed the player (only hungry pens turned to him, `bzpMind`), nobody ate out of a hand, a hit did nothing; there was no food in any mouth except the monkey's banana. At night nothing changed in the zoo; at home llamas and capybaras lay down.

| animal | habits it had | ate | slept |
|---|---|---|---|
| llama | walk, graze, lie, look, shake, hum | head down, nothing in the mouth; hay shed and trough unused | lay down (home) |
| giraffe | walk, drink pose anywhere, reach pose anywhere, look | nothing; trees, hay basket and trough unused | no |
| jaguar | walk, sit, lie, stretch, groom, look | nothing | no |
| capybara | walk, graze, bath, swim, sit, lie, shake, look | head down | lay down (home) |
| tortoise | walk, graze, tuck, tall, rest | head down beside the leaves | no |
| penguin | walk, swim, preen, bray, flap, shake, look | caught thrown fish, head bobbed | no |
| booby | preen, look, flap, shake, blue-foot dance | as the penguin | no |
| flamingo | walk round the pond, sieve, one leg, preen, look, shake, wings | sieve | no |
| parrot, macaw | fly, preen, bob, look, flap, doze, tilt | nothing; fruit dishes unused | no |
| toucan | as the parrots | nothing | no |
| condor | preen, look, shake, suns its wings | nothing | no |
| monkey | hop, scratch, groom, look, banana, chatter | a banana that never got smaller | no |

## As it became (30 Dec)

Two files. `13zx-creatures3b-moves.js` (`ZLV`): what each can do, on its bones (`ZLV.A[kind][act]`); its shape for bumping (`ZLV.SEG`). `13zy-zoo-live.js` (`ZLW`): where and when (its header is the manual). Every kind drinks and eats with its food in the picture, sleeps at night (jaguar by day, awake at night), startles, greets, is solid on its bones (LIV 'zoo', 'zoohome').

| animal | hitbox | eats | habits | with others, people, you | sleeps |
|---|---|---|---|---|---|
| llama | body, neck, head, 4 legs; carries you | tears grass, hay at the manger (chews sideways), drinks at the trough | look, hum, spit, nibble its flank, scratch, roll in the dust, pronk, stretch, shake, alert, lie | noses touch, neck wrestling, the young one keeps by its mother, climbs its hill; comes for food in your hand | folded up, head down |
| giraffe | the same; you walk under it | leaves of both acacias and the basket with a long tongue, drinks with its legs spread | ruminate, lick its nose, flank, stomp, doze, rub on the trunk, lie | necking, greet | short, lying, neck back |
| jaguar | the same, tail | holds the meat down and tears it, laps at its pool | groom, roll, stretch, roar, sharpen claws on the log, pounce at the tyre, sit in the pool when hot | rubs along the other one | by day, on its side |
| capybara | body, neck, head, legs | grass, the melon heap, drinks at the shore | sit, scratch, roll, yawn, sneeze, call, shake, bathe (in and out by turns) | groom each other, greet | lying |
| tortoise | shell, neck, legs; carries you | stretches for the heap, bites and pulls, drinks | bask, tall stand, dig, yawn, tuck in, rest in the shade | head bobbing face to face | drawn in |
| penguin | body, head, wings; doesn't carry | fish head first, thrown back | bray, bow, preen, stone in the beak, stretch, sneeze, shake, dive in and leap out, porpoise, walk in a line | bow and stone in pairs | standing, beak under |
| booby | small, dodges nothing (it sits) | fish head first | dance with a stick, sky point, flutter its throat, preen, scratch | shows for people | beak in its back |
| flamingo | legs, body, neck | the beak upside down through the water | one leg, salute, flag (all at once), bathe, preen | keep their distance in the ring | one leg, head in its back |
| condor | body, wings | holds the meat with its feet and pulls | spread wings, hiss, preen | - | hunched |
| parrot, macaw, toucan | too small to block: they fly off | fruit in the foot (toucan throws it up and catches it) | hang, bob, screech, wipe the beak, tilt, preen, stretch | come nearer for food | one foot, fluffed |
| monkey | too small to block: it jumps off | peels a banana, cracks a nut with a stone | groom, tumble, chatter, threaten, scratch | grooms others, begs from people | curled |
| old penguin house (one piece each) | the house's own | - | look, bray, bow in pairs, preen, shake, stretch, hop, steps | look at you | dozing |

Home pens: llamas go to the hay and the trough, the capybaras on land to the crate, the shore and the front (`CPN`), first look of a pen only; in the styled pens they do everything on the way they already walked. Feeding by hand: right click, one piece, nothing earned; `ZLW.K[kind].eats`.
Speed (zoobench, ms a frame): before .34 · after .32 to .36 (those out of the picture are posed every sixth frame).
Traps: `B.S` of a CRK.Body is its size (don't write to it); `A.W` belongs to 13zy-zoo-herds; an act is cut short when `S.tv` or `S.v` > .05.
Tests: `tools/items/zoostrip.js` (poses), `zoolive.js` (a day fast, who is inside whom), `zoolive2.js` (you).
The inside of a mouth (31 Dec): `maw(C, hinge, …)` in 13zx-creatures3b-moves = bone 'Mouth', nothing while the jaw is shut, as open as the jaw (llama, jaguar, capybara, tortoise; the monkey has its own). Whoever opens a jaw wider than about .3 needs one, or the lower jaw floats loose under the face. Look: `ZSTRIP('capybara',['yawn'],{n:6,ang:.8,h:.6,cy:.62})`.

## Skill k5: nine kinds in eight enclosures (`13zx-biz-zoo-*`, `ZOX`)

Files: `-1animals` shapes, bones, poses · `-2live` sea lions and capuchins (they climb and swim, own brains), hitboxes (LIV 'zoox'), voices · `-2wpens*` enclosures (`ZOX.P`, `ob` what stands in the way, `ramp` ways up, `dry:1` under a roof) · `-3moves` the moves (`ZOX.MV[kind][move]`, laid over the pose by `ZOX.mv`) · `-3alive` you, weather, pairs, young ones (`ZOX.K`, its header is the manual) · `-3alive2` the same for capuchins and sea lions, thunder, being hit.

| animal | hitbox | eats | habits | with others, people, you | weather | sleeps |
|---|---|---|---|---|---|---|
| elephant | body, head, trunk, 4 legs; carries you | takes it with the trunk (over the fence too), hay from the rack, drinks with the trunk | dust bath, trumpet, sit, flap, scratch, doze, lift a foot, curl the trunk; sprays visitors | trunks touch, push heads, lean; calf holds its mother's tail | heat: water over its back, fans; rain: enjoys it | lying, calf at its side |
| giraffe | body, neck, head, legs | long tongue round a twig, down to your hand | ruminate, lick, look, nibble its flank, stamp | necking, lay the neck over the other; calf drinks | shade; shakes the wet off | lying, neck bent |
| lion | body, head, legs, tail | thrown over the fence: crouch, leap, lies with a paw on it, tears | lie, yawn, stretch, groom, roar, scratch, roll, sharpen | rub cheeks, lick, spar; cub stalks a tail; walks along with you behind the bars and stares | pants in the shade; wagon has a roof, elsewhere it lies in the rain | on its side |
| sea lion | body, neck, tail | thrown: snaps it out of the air, on the deck or standing up in the water at the wall | laps, leap (through the hoop), bark, clap, stretch, scratch, wave, sun, roll | nose to nose, chest to chest; pup rides on its mother's back | - | on the deck |
| red panda | body, head, legs, tail | bamboo in both paws; from your hand with its paws on the rail | sit, stand up arms high, groom, stretch, loll, nap, rub, scratch; climbs log, ladder, rope bridge | box standing up, touch noses, chase | into the hut in the rain; lolls in the shade | up in the hut |
| capuchin | body, head (it sits on perches) | sits down on the fence, takes it with its hands | leap, walk on beams, hang, peel, crack a nut, scratch, chatter; apes visitors | groom, wrestle, huddle in the rain | sprawls on a roof when hot | huddled |
| flamingo | legs, body, neck | beak upside down in the water, out of your hand | one leg, preen, salute, shake, wings, march | all march together, threaten with necks | stand close, beak under in the rain | one leg |
| goat | body, neck, head, legs | grass, rack, crowd at the fence with their front feet up | lie, look, shake, bleat, scratch, hop, nibble, rear, butt | butt heads, king of the hill, chase; kid drinks and pronks | under the roof | lying, neck round |
| sheep | the same | the same, feet on the ground | the same, nuzzle | chin on a back, rub, file behind each other | under the roof | lying close |

Reactions: shy ones (flamingo, red panda, sheep, giraffe) move off when you run or make noise and come back when you stand still or crouch; thunder, shots and a blow startle all, one after the other. Label on the crosshair "Feed"/"Throw", one piece a click, nothing earned.
A wide enclosure sleeps only when really out of sight (`RAD` in 12w8b2-styles-fast `styLod`).
Tests: `tools/biz/zoo_alive.js` (film strips and numbers with weather, night, a person at the fence), `zoo_moves.js` (one move alone), `zoo_hand.js` (feeding and jumping at the fences in the game), `zoo_place.js` and `zoo_slices.js` (what placing costs; 30 Dec: no frame over 11 ms while it is made, .5 ms to put it down).

## Skill k5: things for visitors and keepers (`13zx-biz-zoo-4*`, `ZTX`, 30 December)

`-4a` the list `ZTX.L` (price, radius) and small shapes `ZTK` · `-4b` to `-4g` the styles · `-4use` what people do: one entry `ZTX.U[type]` per thing (its header explains the fields). Every coin comes from a visitor who paid his ticket: `V.xs` takes 95 % of what these things bring off the ticket (worked out every 2 s: no ice in the cold, no feed when it's empty), so what they add is the better rating.

| thing | price | styles | who uses it and how | for the visitor |
|---|---|---|---|---|
| `bzfeed` Feed dispenser | 420 | penny, cart, deco, hippo | turns the crank, gets a cup, feeds one enclosure three pieces out of his hand or over the fence; uses wheat (keeper or you fill it up) | .05 of a ticket, happier with each piece |
| `bzhut` Keeper's hut | 950 | shed, round, wagon, kitchen | the keeper takes a pail or a broom out and brings it back, rests there | feeding and cleaning 2.5 times as fast (`V.quick`) |
| `bzview` Viewing platform | 1,300 | tower, rock, bow, deco | up the stairs, a coin for the telescope, points, waves, takes a picture; you can walk up too (jump onto the first step) | .035 of a ticket, .07 happier |
| `bzinfo` Info board | 160 | map, chalk, stone, enamel | read on the way in; shows the nearest enclosure: name, animals, what they eat | sees one enclosure more, .03 happier |
| `bzice` Ice-cream cart | 680 | trike, penguin, gondola, van | turns the crank himself, cone under the spout, eats it on a bench; heat 1.8 times as many, cold a quarter; a child pulls the small step out, climbs on it and turns the crank with both hands | .07 of a ticket, .05 happier |
| `bzsouv` Souvenir stand | 1,200 | cart, kiosk, tent, jungle | after the last enclosure: looks, points, pays, a soft toy of a kind that lives there hops into his arm and goes home with him | .16 of a ticket, .06 happier |
| `bzphoto` Photo wall | 560 | savanna, penguins, jungle, film | two together: a coin, one puts his face through the hole for his size, the other takes two pictures, they change places. You: right click | .05 of a ticket, .055 happier, both of them |

- Names: every animal has one, made up from its kind's list (`ZTN.N`); a click on it in the books ("Names") writes another, saved in `bzSave('zoo').nm[item][number]`, an empty field gives the first one back. Shown on the crosshair, in the books, on the boards.
- **People stand upright towards the planet's middle, things on the flat lot**: at the edge of a big lot up to 20 degrees apart, .4 m at the height of a head. Hands on a crank, eyes at a telescope: `ZTX.reach(N,f,x,y,z,a,…)` gives the place to stand and how high the point is for him.
- His left hand is at +x of his own view of the machine when he looks at its front from +z: crank at -x, spout at +x.
- `Z.part` inside `Z.part` lands at the thing's middle: make both parts side by side with the same pivot.
- A thing is drawn anew in every slice, with what is done already remembered: hundreds of single small pieces (25 toys of 25 balls) make hundreds of slices. Make such a piece once and `Z.put` it many times (`toyG` in -4a: 340 slices became 23). `ZTSLICE(id,style)` counts.
- Films only move when something is drawn near the camera (`styLod`); ZSIM alone moves the people, not the doors.
- **From afar** (13zx-0machkit `ZxLod`): a pen is an old-style make (`zxOld`), so its size isn't known and the far shape came in at 10.6 m, without the animals (they are instanced, `farMade` leaves those out). Now pens say `farAt` (60: from 34 m on their glass had become a blue wall and the water was gone; 45 the penguins), and whatever is instanced moves out of the near shape when the thing gets far (`herds()`, `live`: it goes on moving). Four pens cost .05 to .17 ms a frame at any distance. A new pen: give it `farAt`; tool: the survey in tools/items/farlost.js (`FVB`) lists what a far shape would lose.
- **The owner's right click** (`13zx-biz-zoo-7poke`, rows for `POKE`): handle, scoop or jaw of the dispenser, the hut's door, the crank of the ice cart, the till; nothing comes out (`H.pk`), nothing is earned. The info board opens the books at "Names". The platform: he looks through the telescope (`ZSC`), a `scope` with `near:1` (14: the ordinary view goes on, no far planets are put in the scene); mouse, wheel, name of the animal in the middle; right click, Esc, T or a walking key ends it, he stands where he stood. An animal's name on the crosshair gives way to a thing before him that answers (4e, `pokeAt`).
- Test zoo: things need drawn frames before the survey counts them (it waits up to 45 s): `BHOUSE('zoo',{…,sign:0})`, `NODRAW(20,.02)` until nothing has `userData.wait`, then `BSIGN('zoo')`.
- Tests: `tools/biz/zoo_things.js` (`ZTUP` a zoo with these things, `ZTUSE` one visit step by step, `ZTFILM` a strip of it, `ZTFEED`, `ZTALL` coins and uses, `ZTINCOME`, `ZTSLICE`); by hand in the players' build: `tools/build/bm.py` (place, undo, turn, copy, Customize, storage, sell, destroy: ok for board, cart and stand).
- Children at the cart: `f.ks` in -4use is a child's place, further out than a grown-up's until its step has come (`H.kid` 0..1 moves it, each style its own: box, ice block, stool, folding tread; measures `ICE`). No room for it before the cart: children don't come.

## The feeding show (`13zx-biz-zoo-6show`, `-7acts`, `-7old`, `-7board`; `ZSH`, 31 December)

At 10:00 and 15:00 (`ZSH.H`, the lot's own time; a day at home lasts 480 s, so one of its hours 20 s) the next enclosure in the order of the books has its show, about 30 seconds of it. The keeper is called 27 s before, takes a bucket, rings his bell; without a keeper the owner gets a mark and does it by right click. It comes with skill k5, costs two pieces of food like every meal and brings in no coin: who saw it goes home `ZSH.zh` happier. Saved is only `bzSave('zoo').sh` = {l last one, t when, off left out}. The headers of the four files say how each part works; what they don't say:

- **Who has the say over an animal**: new enclosures: `A.fc` (told by `tell`, 7acts) above moods and daily round. Older ones (penguins, llamas, capybaras, parrots) are moved by their thing's own `anim`: `ZSH.hk` = 1 while a show is on there, and four small hooks ask `ZSH.old` / `ZSH.peng` / `ZSH.piece` first (12w8b2-styles-fast is only told to stay awake: `userData.show`; 13zy-zoo-herds `over`; 13zx-business `herd`; 13zy-zoo-live). Farm animals behind the owner's own fences: `FLF.ACT[herd]`, called to the fence.
- `userData.show = 1` keeps a thing's anim awake up to 45 m although nobody looks (12w8b2 `styLod`); set back in `S.off`.
- The crowd's places come from the survey (`crowd`): children in the front row, 0.5 m apart at least, never where the giver walks (`keepOff`); `c.side` = which side of the enclosure (0 to 3; -1 = a farm pen, any shape). `ZSH.side['type|style']` says which side when a style's front isn't the best one.
- Positions along a fence are `u` (metres along it) and `v` (out from it), `ZSH.at(c,u,v)`. The lot is a plane: a height over it is the thing's own y, never `setLength`.
- **A bone's place can be NaN**: `applyMatrix4` with a matrix that is still all zeros (an animal never drawn) divides by zero, and one NaN on a person or a camera blanks the screen. `bone` in 7old returns null then.
- A thing that is moved gets a new key and a new record: names, "left out" and the last show move on with it (`-7board`).
- One clock for each thing: its anim called with the frame's time and with a test's time in turn throws animals off the planet (dt < 0). The test tools wrap it (`own` in zoo_show.js).
- Tests: `tools/biz/zoo_show.js`: `ZSUP([enclosures])`, `ZSALL(kind)` a whole show in numbers, `ZSFILM` a strip (from the side over the fence: from behind the crowd one sees only backs), `ZSCLK(s,{h})` the clock runs on. A lot's size must be whole tiles (`roomTris` never ends otherwise).

## The photo wall (`13zx-biz-zoo-4h`, `-8photo`, `-8photome`; `ZTP`, `ZPH`, 31 December)

- The picture is a canvas of its own for each style (the shared sheet `Z.art` is nearly full), painted once; every layer that stands out from the board takes its picture from the same place. The painted fronts are put on in the style's `after`, so the lighter copies for far away don't touch them; so are the plates that make the *holes* clickable (`raycast` of an empty object: nothing is drawn).
- Visitors come as a pair: A wants it, asks somebody who is at an enclosure (`mate`: a child rather gets a grown-up), waits for him, pays, goes behind it; B takes two pictures, then they swap. Nobody comes in 34 s: he goes on and has paid nothing. `f.pw` = P holds all of it; every way out goes through `over(f,P)` and `ZTX.free`; whoever is no longer in the world is let go in `late`.
- His face has to be in the hole, not his chest in the boards: he bends (`SL` + `CV` in 8photo, `HD` = where the middle of his head is then, `fit` = where his feet have to be for his size). People are upright to the planet's middle, the wall to its lot, so in the hole he stands on a seat of his own (`N.seat`, any Object3D: a person is put exactly at it). No hat, no poncho meanwhile, both come back in `drop`.
- You (`ZPH.on`): `fp.sit = {zph:1}` holds you, the way round is a curve in the wall's metres on the nearer free side (none: "No room to get behind it"). He is .76 of his size in it, or his head doesn't fit a hole made for people. His arms are solved first and then bent along with his back, so their targets are bent back before (`palm`). Only looking: no comfort from it (`needAdd('cozy')` is taken back), no coin, no XP. In a zoo that is open somebody comes after a moment and takes your picture (P.me).
- The build menu, the main menu, a lost wall, a faint, a flight: `ZPH.end()` puts you back where you stood; the raised view waits until you are out.
- Tests: `tools/biz/zoo_photo.js` (`ZPUP`, `ZPGO`, `ZPFILM`, `ZPLOG`, `ZPFACES`; you: `ZPME`, `ZPMEST`, `ZPMEFILM`).

## What it all brings in (31 December)

- A visitor's rating is .16 + .30 of the animals he saw + how clean and how well fed + .10 short queues + what these things add to him (`N.zh`), stars = 1 + 4 of that; `BZV.zooRate` makes visitors a minute and the ticket's price out of the average of the last 20 stars. **Every further nice thing counts less** (`BZV.zooHap` in -4use: `ZTX.HC` .28 is the most there is, `HC·(1-e^(-zh/HC))`; it was a plain sum before, and all seven things and the show together gave 10.6 %). `HC` is the one number to turn when all of it brings too much or too little.
- A big, well-kept zoo already stands at the most a business may make (`BZV.most1('zoo')`, 256 coins a minute with one business): there happier visitors change nothing. The difference shows in small and middle zoos.
- Measured with `ZTBAL` (`tools/biz/zoo_things.js`, the clock running; two enclosures, one keeper, 48 to 80 minutes a run, by the ticket's formula at the same number of enclosures seen): nothing 3.82 stars; the six things 4.17; all seven and the show 4.17 = **7.4 % more** (single runs 5.9 to 8.1 %). The wall and the show don't come on top: a visitor has only so much time, who stands at one isn't at another (`zh` .107 both times). A run of 50 minutes is only good for ±2 %: its ratings hang together (rain, a dirty enclosure), so take several.

