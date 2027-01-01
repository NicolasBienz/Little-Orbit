# Friends: playing together (13zy-co-*)

Part of the project notes (index in CLAUDE.md). The plan and the interfaces: `tools/friends/PLAN.md`; the headers of the source files are the manuals. Each part has its own section.
# Playing with friends

Part of the project notes (index in CLAUDE.md). The plan and the interfaces: `tools/friends/PLAN.md`; the headers of the source files are the manuals.

## 13zy-co-0line.js (LINE, the direct line)
- Two computers find each other at public meeting points (`LINE.points`: PeerJS cloud, WebTorrent trackers, MQTT test brokers), sealed with a key made from the code, then talk directly (WebRTC). No server of ours, no relay: with some pairs of routers (each of them giving another door to everybody) there is no way, that's `failed`, `noline`. A TURN server could be added to `LINE.ice`.
- SALT, ROUNDS, the seals and the letters knock/here/offer/answer must stay the same in every version, or an old and a new game can't even tell each other that they don't fit.
- A hello over 12,000 letters arrives as `{}` (then the host says 'version' to everybody): keep the look in it small.
- `r`: small messages overtake big ones (from 16 KB on). Breaks lose nothing; the host doesn't hear of them.
- Somebody can't get through: `LINE.tell()` = what happened, without addresses or names. "up" stands at the meeting points that answered, "found by", "offers 1 host home, 1 srflx" (srflx missing = the STUN servers didn't answer: UDP is blocked), "answer", "line stands".
- Our app's name stands in the browser's User-Agent, which every meeting point gets with the connection (the page's address doesn't: the sockets are opened in a sandboxed frame's worker). Only a new installer can change that (`app.userAgentFallback` in desktop/main.js).
- A direct line shows both sides each other's internet address: whoever gets the code can see it.
- **Two computers in one home** (`G.same` true when he and the host go out by the same address): our app hides the address at home behind a name, and Windows' firewall lets such names in only if the game was allowed in it, on both computers. Tried out with a firewall of the same rules on both sides (Linux, not Windows itself): 'noline'. The switch `app.commandLine.appendSwitch('disable-features','WebRtcHideLocalIpsWithMdns')` in desktop/main.js ends it (line in 1 s), but takes a new installer on both. Until then the screen can say what to do when 'noline' comes with `G.same`.
- **The goodbye** when the window is closed goes out in a capturing `pagehide` listener, before all the savers, and an ordinary one waits until it's 80 ms old. The browser gives a page half a second for `pagehide`: a slow frame begun after `beforeunload` ate it, and the friend waited 45 s for a host who was gone. So 13-loop begins no frame for 1.5 s after `beforeunload` (`byeT`). `tools/friends/apps.js` with `ONLY=bye` prints what happens in the page on its way out, and when. `SAVE=file.json` in front: the host plays a real old save (31 Dec, the biggest one: the friend hears it after .17 s).
- **"Copy report"** (13zy-co-7screen.js, `COS.report()`): a small button beside the reason, on both sides, only when a line didn't come about or broke (`LINEY`, at the host `LINE.miss` = when the last guest knocked in vain, or no meeting point at all). It copies the version, the state and `LINE.tell()`. How to read it: the line above.
- Everything the line waits for goes by its own time (`vt`), which stands still while the page is too busy: a planet being built isn't silence.
- Tests: `tools/friends/line/README.md`.

## 13zy-co-1core.js (CO, who is there and what may be sent)
- Roles: `CO.role` 'host' or 'guest'; `CO.home1()` = the host stands on the planet he shows, `CO.at()` = the guest has landed there. Which planet that is: `CO.hid0` ('nhome', or 'home' in Creative and before New Home).
- A new message: `CO.kind('xx', {from:'any'|'host', clean:(d,by)=>value or null, do:(d,by)=>{}})`. Whatever comes from another computer goes through `clean` first (`CO.C` has the helpers); a throw in it counts as null. The names of kinds are short, two letters each.
- Host and guest must have the same game: `CO.V` = a sum over the sources (build.py, `'@build'`). A changed letter in any source file is another version, so both have to start their app anew after an update.
- **How often**: the line itself lets a guest send 400 messages a second (`LINE`, 'flood'). What costs the host more than a look at it gets `calm:ms` in its `CO.kind`: from one guest at most one of that kind in so many milliseconds, the newest waits and is taken in `CO.pulse` ('look' 500, 'here' 250, 'rk' 400, 'want' 8000). Nothing is lost, only what was overtaken.
- `CO.C.val` cleans a text first and looks for an address in it then (a hidden sign in front of `https:` got through before); keys named like something every object has (`k in {}`: 'toString', 'hasOwnProperty') are left out, and whoever looks a key from the line up in a table asks `Object.hasOwn`.
- Two saves with one name: `'neon-orbit-friend-v1'` is **Pip's planet**, not this.
- **Who is it** (`p.u` at the host): a name can be typed by anybody, so a friend is known by a mark: 16 letters made (`mark`, SHA-256) from his own secret (`CO.S.u`, never sent) and the host's code. The same at every visit to this host, another one at every other host's; a new code of the host makes new marks.

## 13zy-co-2world.js (COW, the planet as a parcel, and what changes on it)
- use.py: a thing that was just put down answers a click only when its near shape is built (drums, wall screen; at home too): seconds in the test browser, so it clicks again after 9 s. visit.py: always with `setup`; `walk` and `creative` as the first case after it show what a first start pays (bag, XP), not a fault.
- 13zy-co-5user.js: a guest's radio, record player and cassettes never go on or stop by themselves; a tune cut off here asks the host how his stands (`us?`). use.py `late` tests it.
- `COW.calm(k)` is called BEFORE the guest changes a thing himself: while nothing has been learnt yet (the first second after a landing) it keeps what the host said about it, or the guest's own change would be learnt as the truth and stay (13zy-co-2world; use.py `late`).
- The host's game never says "I built this": it keeps the text of every record and looks what reads differently, some hundred a frame and everything after `commit()`. A new table in `state` that others should see: put it into `TAB` (with a check in `fits`, and how it's drawn in `put`), a single value into `ONE` (check in `one1`).
- What a kind of thing changes by itself all the time (a battery's charge) goes into `QUIET`, or it's sent for ever: `COW.stat().restless` lists such kinds. `tools/friends/things.py` puts one of all 431 kinds down and looks: none on 31 December 2026.
- The guest's own game may change nothing for good: `watch()` puts back what differs (`COW.stat()`: `heals`, `sick` = it does it again and again). `COW.free` = kinds that are his own.
- **Sizes** (`fits`): a wall's bricks, a belt's steps, a stair's treads, a lake's shore are made one by one, so a number out of all proportion would keep the friend's game busy for ever. Every field that decides how much is made has a least and a most there, wider than anything the game builds. **A new field of that sort (a length, a count, a list of points) needs its line in `fits`**, or in `DO` when it's a plain number many kinds of items use. Texts longer than 4,000 letters are emptied by `C.val`: painted paths (`strokes`) go round it, once round a big planet is 20,000. Then `RUB.honest()` of `tools/friends/rubbish.js` on a real save must say '' (nothing cut that belongs there), `RUB.clean()` and `RUB.sizes()` too; `rubbish.py` sends the bad ones to a real guest.
- A thing that can't be drawn at a friend's is left out alone (`addObj` there is wrapped, every step of `draw` has its own try); in one's own game it throws as ever.
- The numbers of the changes ('ch') count from 1 for every visit: `anew()` at 'start' and 'end'. Without it a second visit to the same host waited for ever for numbers it had thrown away. While the guest flies, or has his window covered for hours, they wait in `COW.wait`; `squeeze()` keeps only the newest of each record.
- **Wild trees and flowers** (12p5) aren't in the parcel: each game grows them from `state.wild`, round its own player. `JSON.stringify(rec)` of one alone gives a text, only as part of the whole planet it leaves itself out: ask `WCL.grown(rec)`. What was chopped or picked goes over as a record, what's gone as `wild.x`. Nothing wild stands in a friend's rocket (`WCL.no`).
- Clocks: times in records are the host's `Date.now()`; `COV.off` = his clock minus ours.
- `state.friend` belongs to Pip's planet (made of field stone, nothing to sell there). A real friend's planet has it too (1, for what mustn't be sold), so whoever asks for looks must also ask `state.visit!=='friend'`: his boulders had other shapes until 31 December.

## 13zy-co-2xseen.js (seen on his planet, kept in his game)
- Parts bolted onto a car (`profile.carUp`), what hangs in the weapon room (`profile.wr`), guns in the cabinet and on the gun rack, blades on racks and stands (the record says which hook, not whether he still has it), the trophies' cups and the letters that stick out of his mailbox don't stand in the records. The host sends what is to be seen of them ('sn'), never how much he has; at the guest's `setOf()` of the car, `show()` of the room, `mine()` (13zy-gun-home), `owned()` (13zy-melee-home), the cabinet's `look` (13zy-diary-things) and `MBX.tick` (13zy-use-mailbox) ask `COW.seen`.
- Another thing whose look comes out of the owner's profile goes in here: one line in `look()`, its check in `clean`, and the place that draws it asks `COW.seen` while `state.visit==='friend'`. `tools/friends/big.py` finds such things: a real save at a friend's, everything drawn compared. So does `RICH=1 tools/friends/things.py`: every kind of thing with a host who owns some of everything. Blinking lamps, the rockets in 'cpark' and `mdrillbox` (stands on Nugget only) may differ there; so may the number of parts, which goes by the page's height in pixels (styLod).

## 13zy-co-2zhide.js (HID, the host's window is covered or minimized)
- A window nobody sees gets no frames, so everything that runs in the frame (13-loop) would stand still for his guests. While guests are there and he is at home, a worker's clock calls `frameGo()` 20 times a second without drawing. Whatever must happen for guests needs nothing of its own for that: it only has to run in the frame.
- Nobody plays his body meanwhile: `needTick`, `oxPause` and `hurt` do nothing while `HID.on`. Something new that costs the host health, breath or needs asks the same.
- What only makes sense for eyes can skip it: `if(HID.on)return;`.
- Tests: `visit.py PORT setup covered` (two pages), `tools/friends/apps.js` (two real apps, one window hidden), `HID.n` frames, `HID.ms` what they took.

## 13zy-co-3visit.js (COV, the flight there, the stay, and home)
- A friend's planet is a world of its own, id `friend`, never the visitor's 'nhome'. `there()` = he's on it. All saving is locked meanwhile (`STORE.lock`), his real profile is put away: `COV.kept()`. Only what earns from afar (restaurant, shops, farm sales) goes on in it, inside `COV.mine(fn)`. A new thing that earns by the clock must go through there, or it's lost with the visit.
- Everything a visitor can use there stands in `COV.USE` (kind → function) and `COW.OK` (5use); keys that are about his own things in `OFF`. What isn't named does nothing.
- However he leaves, `back()` runs before anything is saved. A new way out of a planet (a film, a teleporter) has to end in `enterWorld`, which catches it.
- Before he can start, everything that lies over the game is closed (`shut()`): a new film or menu must end when asked, or the visit waits 90 s and says 'busy'.
- Tests: `tools/friends/visit.py PORT setup [case …]` (twelve ways of going and coming, and all keys), `tools/friends/things.py`, `tools/friends/world.js` (its header lists the helpers).
- **Before he goes** (`go`): what hangs on his cursor goes back (`dropHeldBack`), everything is written at once (`svqFlush`; no room on the disk = he stays at home, 'bad'), `homeSlot` is the world he builds in.
- **Who still lives on Provisional Home** has one big button in the cockpit instead of the worlds (`leaveGo`, 13z2): on a visit it says FLY HOME. Until 31 December it opened the scanner, and the flight to the new planet ended in the dark, because the planet he had made was in the put-away profile.
- The main menu while he flies: home first, then the title (`COV.tit`). A landing at home that throws never leaves him in the dark (`stand()`).
- His Sell boxes and workbench at home go on with his own profile (`mine(ecoTick)`), like his restaurant.
- Tests: `visit.py PORT setup` with walk close sent cut back early late menu away awayland world wild keys built crash covered taken creative again title fromtitle full young.

## 13zy-co-4people.js (COP, the others as you see them)
- Nobody's bones are sent, only what his figure is drawn from (`st`, what `toonAnim` was last called with) plus what is drawn for one's own figure alone (`facts`: swing, tool in the hand, jetpack, bag, rope). The others put a figure of their own through the same animation.
- **A new field in `st`** (a new move, a new thing in the hand) is seen by others only when it stands in the schema: `DV`, `MV`, `F_`, `S_` or `ROW`, each with its kind of value and its limits. What isn't in it is dropped on both sides, without a message. New fields go to the END of a list: a row is a list in the schema's order.
- A word (tool, emote, seat, dance) that doesn't exist is dropped too. The words are read from the game's own tables, so new ones come by themselves.
- Something drawn only for his own figure (`T===TOON.av`) has to ask for `T.co` as well: that is a friend's figure, `T.co` his record (X). Points in the world travel in his own space (`loc`), never as places on the planet.
- First person: nobody draws him, so `blind()` makes the same pose for sending (`selfPose`, 11). What a wrapper of `avatarUpdate` adds only when he's drawn is missing for his friends then: `tools/friends/eyes.js` compares the two.
- The look goes by itself when it changes (`COP.myLook`, asked once a second). His clothes are cut while he's still flying (`sew`), drawn or not, and he isn't shown without them (`bare`, 2.5 s at most): `CLO.ready` alone waits for drawn frames, 80 to 100 for a whole outfit.
- Times: rows are played by the sender's clock, 120 to 320 ms behind. When all of them come late for 1.5 s (his computer slept, the line goes another way) his clock is read anew.
- His rocket: `COP.rocket(id, {p,f,v,l}, fly)`; with `fly` it comes down on the title film's fire (12j2: `SMK.put/blast/sparks/dust`, `PLM.tick`), or lifts off when it's taken away. It's solid (`fpBlocked`).
- Sizes: a usual row 54 to 96 bytes, bath and toilet about 250, instruments and the wheel 400 to 460 (the fingers). Over 900 it isn't sent.
- **What others don't see**: the scanner's ring, bits and stars of a blow, sawdust, the drill's dust, crumbs and the sparkle of a potion, a grenade on its way, the mailbox's nod, petting Little, oxygen bubbles, a fish on the spear, water and foam in the bath, what stands on the stove, the heap of clothes, Pip at work, the remote hand in Atlantis, hats of other planets, drops of water on him, keys and pedals of an instrument moving, how he bends down to the telephone, its cord and that its receiver is off (he lifts one of his own: `ghost`, 13zy-phone-use), the squash in the rocket's window. In the bag's film he may play another act than the owner sees.
- Tests (each header says how): `mirror.js` with `poses.js`/`poses.py` (he and his echo side by side, pose by pose), `eyes.js`, `manners.js` (smooth, names, push, silence, rocket), `hostile.js` (rows, looks, texts and rockets made of nonsense), `many.js` with `cost.py` (what seven friends cost), `both.js` and `arrive.py` (two real pages, a whole visit in pictures), `rocketfilm.js`.

## 13zy-co-4people3-map.js (the others on the map)
- A coin per friend on the corner map and the big one, colour = `COS.hue(id)`, letter = the first of his name; only who `COP.at` knows (not in a rocket, not on another planet). It follows `renderMap`, so it isn't on the maps that replace it (the mine, the Depths' own).

## 13zy-co-4people2-car.js (a car somebody drives)
- The car's place and turn go in the driver's own row, seen from him (`F.c`: `cp`, `cq`, lamps `li`, brake `br`), so the car and the driver can't come apart: at the others' it is moved every frame with him, wheels, doors, steering and engine sound with it. 0.2 m off the way at home, 0.2 s late.
- Its record isn't sent while it's driven (13zy-co-2world, `see1`), only once he gets out: made anew all the time it would stand still or jump.
- A car pulled out of a lake jumps at home too: `tools/friends/rides.py` compares every jump with the biggest one at home. It also rides both players' hoverboards.
- Not thought through: a passenger, the taxi, a picnic.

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

Lamps that look after themselves (13e2) run by the same rules at both homes; which ones still burn in the half-light (.40 to .52) goes along with the parcel (`l`, 2world `burn`), or a newcomer's would be dark.
Not there: the drawer of `kcounter1` is unknown to late arrivals; a host with the sound off starts no music for the others; the radio doesn't go on to the next song while the host is away.

Tests: `python3 tools/friends/use.py PORT join click doors seats music play hostile more late` (two pages of `tools/friends/serve.py`; `bad` first = 150 ms and a third of the quick messages lost). `join` takes over a minute, the others 10 to 45 s; two servers side by side go well.

## 13zy-co-6crowd, 13zy-co-6crowdb: whatever lives on the host's planet, his guests see too

Two files because one would be over 35 KB: `6crowd` = the frame, people, dishes, things, animals, monkey; `6crowdb` = placed things, belts, machines, robots. The header of each says how it works; tests: `tools/friends/crowd.sh PORT [diner|store|hotel|zoo|fac]`, then `CRW.*` (tools/friends/crowd.js) in both pages.

### What is sent, what isn't

| what | how | where |
|---|---|---|
| people of the diner, store, hotel, zoo, fair, bus stop and groups: place, looks, pose, what they hold and wear, where they sit | sent | KIND.p |
| signs in the air over them (heart, star, what they want) | sent: as long as it stands / as an event | KIND.p `bub`, EV.b |
| dishes on tables, counters, trays, worktops, how much is eaten | sent; a carried one is told once and goes along with who carries it | KIND.o `d` |
| special things: chalkboard, open/closed board, order bags, cake, cards, side-job places, hotel signs and cart, zoo hats, decorations of a group, crates of the supplier, bus with its banner, piles of ready plates | sent by name (`userData.co`, what is written on it: `userData.tx`) | KIND.o `m`, `x` |
| the menu card (13zx-biz-rest-8): board over the till, cards on tables and in guests' hands, list on the chalkboard | sent once and when it changes: look, name, dishes with price and what has run out; drawn by the card's own code: `RMC.host` gives `RMC.shown` the host's card, `RMC.co` its parts | KIND.c |
| the musician on the stage (13zx-biz-rest-6) | which song, since when (`CO.now`); the guest runs his code, so keys, hands and beat are the same. A song of his own is sent once (`PNET.song`, under 12,000 letters) | KIND.q, `LMU.co` |
| Ferris wheel, carousel | everything's own `anim(t)` goes by each game's clock: the guest's gets the host's (`w`), or the visitors sit beside their seats | KIND.z `w`, RIDE |
| telephones that ring and hop | an event | EV.t, `RSL.rang(key,p)`, `RSL.hop` |
| sounds of the shops: every `EAR.cue` that begins with bo, ht, zo, zp, and `RSL.snd` | an event for whoever is near enough to hear it, at most 12 a second | EV.s |
| plates on the small belts (12zt2-supply) | one entry a line of belts: {b: [[belt, dish, place…]], f: fridge full}; sent when a plate comes or goes and every 4 s; both games move them by sbTick | KIND.s, `SBT.co` (while it's set sbAim finds nothing and nothing is saved) |
| best scores on an arcade machine | with the machine's state (KIND.z, `a`) | `ACD.his` |
| cooking film of the cooks | the guest runs the cooks' own code, told who cooks what since when | KIND.p `cook` |
| fire, door, light, turning parts of kitchen things, rides, tills | sent when they change | KIND.z |
| goods on the shelves of a store | sent: what lies there, at most 3 of a kind, never the stock | KIND.z `s`, COC.F |
| animals of the enclosures, old herds, farm: place, direction, what they do | sent; the guest's own animals are moved like puppets (`A.co`), so they're as solid as at home | KIND.a |
| Cool Ass Monkey (New Home only) | sent | KIND.k |
| marmot and alien who go along with the host | sent as they stand; the marmot's walk and the alien's lean are worked out from the speed (`COC.pal`) | KIND.o `pal.*` |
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
- `state.visit` is also set on one's own planets ('nhome' on New Home). A friend's planet is `here()==='friend'`, nothing else.
- `matrixWorld` of a thing that hasn't been drawn is empty: take `o.position`.
- An enclosure seen near is another copy than from far; `seek()` takes the one that runs.
- A new thing that is put into a business' group by hand (not BZH.mesh, not RSP.put) needs `userData.co='name.args'` and an entry in `COC.MK`; otherwise guests don't see it.
- Machines at a guest's: `mine()` (FAC.world!=='friend') guards facTake, facBack, facKeep, facSave, facStep. A new way for a machine to give or take must ask it too.
- Tests: `LIVE(1)` doesn't draw, so metal made meanwhile stays dark and `matrixWorld` stays where it was. `STEP`, `RUN` and `BRUN` in a loop draw: hundreds of them keep the software renderer busy for minutes and both pages look hung (stub `renderer.render` and `composer.render` meanwhile). `ZSIM` turns `performance.now` forward: people move again when the real clock has caught up (`ZT`).
- A pose that reads more of a guest than place, looks and `t` needs those fields in `u` (KIND.p): POSE functions fall over quietly otherwise.
- Something that changes its name (`userData.co`) while it stands is made anew at the guests' (a landed crate, a bus with and without banner). A thing whose shape isn't loaded yet is tried again for 20 s.
- Heights count from the lower of the two places in `sees`: a lot can lie 5 m below the sea level.
- `CRW.watch()`, then `CRW.seen()` = what the host draws and told nobody of; `CRW.kids()` = how many shapes each placed thing has, `CRW.names()`, `CRW.who()`, `CRW.ht()` for both pages.
- `DBG=9333` in front of `tools/friends/serve.py`: a port for a debugger, to see where a page hangs.

- Trap: when the host's thing is built anew it gets a new number; at the guest's the new entry can take the animal BEFORE the old one is dropped. Only the entry whose `A.co` it is may let go (else its own head wakes up: "a.D.tick is not a function").
- Long visit measured (30 minutes of game time, restaurant open, farm animals, both pages in step, not drawn): host 2.8-3.7 ms a step, guest 2.6-3.5, objects, textures and entries level. Memory not measured (the browser rounds the number). A test page that slows down has frames queued in SwiftShader (STEP in a loop draws each time): stub renderer.render and composer.render.

## 13zy-co-7screen.js (COS, everything you see of it), css/z-friends.css
- The page `#menuCo` (word `[data-m=co]`, first in the list of the Esc menu) has three pictures, `VW.idle`, `VW.host`, `VW.guest`: built when the role changes, `up(s)` writes what's new. Texts for a new reason: `WHY` (why the last thing ended), `NOT` (why it can't be started). The way there is `data-st` on `.coGuest`.
- `see()` in that file = CO.see(), tidied up, with one state more: `gone` (the host has closed, he still stands there, `COV.left()` counts). CO's role is null then.
- The menu must open whatever CO says: `COS.up` catches everything.
- Drawings are SVG made in code (`ART`, `ink()` = flat shape, one ink line, thicker below). A friend's planet looks as its code says (`ART.globe`), the same for everybody.
- Portraits: `COS.face.get(look)` → a canvas, or null until it's drawn. One a tick, only while it's seen, with the inventory's own renderer (`charR`) when that is free; 40 are kept. Clothes are cut in slices (`CLO.ready`), one a drawn frame.
- **One more switch beside a name** (who may build): its place is the lower left corner of the portrait, where the host has his house; the page gets no longer by it. From another file, once: `COS.knobs.push({id:'build', art:'<path .../>', show:(w,s)=>s.role==='host', on:(w,s)=>true or false, title:(w,on)=>'May build', click:w=>{...}})`. `w` = the entry of `CO.see().who`, `art` = SVG inside 0 0 44 44 (its round paper, yellow when on, is there already), without `click` it's a sign and no switch. It asks `on` again at every change CO reports, plays `on`/`off` itself and is reached with the arrow keys. An example to look at: `FAKE.knob()` (the hammer there may be taken over).
- Over the game `#coHud`: `COS.place()` measures what stands at the lower left (every child of body) and goes above it, or beside something tall. A new thing down there needs nothing. It's in the list of `body.escOn` (z-escmenu.css).
- Writing: Enter opens it only when somebody else is there and nothing else wants Enter; `COS.typing`. While the mouse is the game's, the browser keeps Esc for itself: `MAPX.esc` is set far ahead so that this closes the line and not the game.
- News go through the game's `toast`, collected for a moment (`tell`, `flush`): eight who land at once are one line. What COV says itself isn't said again.
- On a visit nothing can be saved: settings, keys and looks changed there are written once he's home (`CO.unlocked`).
- Names in the Tab menu, the F window, the rocket's big screen (`Visit a friend`), the page Controls (`KB_FIXED.walk`) and the title screen (`#tiCo`) lead there or tell of it, all only while `CO.see().can`.
- Tests: `tools/friends/screens.py` (every part, with the stand-in fake-co.js; `pictures FOLDER W,H ...` = every state to look at), `tools/friends/two.py` (a whole visit, two pages, the real CO; with `LINE=FIRSTPORT` over the real line and local meeting points, its header says how). Pictures of a state by hand: `FAKE.set('there')`.

## 13zy-co-8build.js (COB, friends build together), 13zy-co-8build2-undo.js, css/z-friends-build.css
- How much one wish may bring (13zy-co-8build3-limits): `COB.much(wish)` = more than one step of honest building (6000 records, 30 lots, 6 new painted paths of 100,000 letters together, 60 bridges, fills or power lines), or more than a planet may hold for others to load it (`MOST` in 2world, 2000 paths). Undo is free of it. `COB.pace`: 8000 records in hand, 1500 more a second, whoever sends more waits. Waters can only be filled in. A new kind of record or a tool that places far more at once: raise `COB.LIM`.
- The answers to wishes travel in 'ch' as `w`; at the guest they wait as a row ['w', number, answers] among the changes, so `squeeze` keeps them.
- What a guest copies is his: during a visit every save rests (STORE.lock), only `neon-orbit-bprint…` and `-clip` still go through (STORE.put in 13zy-co-8build). Otherwise it says "saved" and nothing is.
- Two real apps fly to the War Zone: `ONLY=war` (card, both land, the same enemies, the host's window minimized, home, a second trip, the host closes his app out there, the friend's own game afterwards). `ONLY=alone TO=sparta` = one app flies there alone and has to go on drawing. Without a graphics card a picture can take longer than Chromium's watchdog waits; it then ends the drawing and the page is white (not the game's fault): `--disable-gpu-watchdog` is set. `ONLY=maze` = the Maze, a floor of the Depths, the Red Monster and home. **Always with `FLAT=1` here** (nothing is drawn): drawn by the processor, the first flight to the Maze stands still for up to 80 s, the other side waits 40 s for a busy page (0line, rule 5) and the two lose each other; that is this machine, not the game.
- Two real apps build together: `ONLY=build … tools/friends/apps.js` (lot, walls, door, lamp, blueprint, undo, the host's window minimized, both started again). Coins stand in the profile, not in the planet's save.
- Two guests in the tests: `G2` in tools/friends/build.py (an empty frame as in seats.js that sends 'bw' by hand; case `two`, `limits`). A test page keeps the permission of the last case: visit.py's `keys` switches it off first.
- Who may: `COB.see()`, `COB.mode(0 off | 1 the ones I choose | 2 everybody)`, `COB.allow(id|'all', on)`. The mode is kept in CO.S.bld, who was chosen in CO.S.bw = [[p.u, name]] (at most 40; by p.u, his mark for this code: after New code he has to be chosen again; as a typed name proves nothing; p.u never goes on the screen or to another guest). The switches in "who's here" are `COB.bar` (hooked into VW.host of 13zy-co-7screen) and the hammer on each portrait (`COS.knobs`). Without it B says so and asks the host (`#cobAsk`, Z). Nobody builds while the host is off his planet.
- `COB.on` = a guest with the building menu open. Then his game wears the host's things (`dress`: unlocks by place in `visitAll()`, skills, specialization, coins, storage, Creative); `COB.off` takes them off, also before anything of his own is read (3visit: back, mine). His coins shown = the host's last word ('bi') minus his own wishes on their way (`money`).
- After each commit of the guest `gather()` = planet against `COW.in.L` → one wish 'bw' with a number. The host does them in that order (`judge`, `bill`, `apply`), one commit for all of a tick; the answers go in 'ch'.w, so before the changes that follow. A refused wish: `undoW` puts back the text from before.
- A record says what it was before as a sum (`sumOf`, order of the fields doesn't matter). Not the same any more = "Somebody changed that first". Let through: wild cells (joined), paths and waters (one list each: what he added and took is put into today's list, `hist`), and something both have cleared away.
- `bill` gives [least, most]; the guest's figure counts within it. A new kind of record or a new price needs a line there, else it costs nothing at the host's.
- `no(t,k,r)` = what a guest never takes away or changes; the fields fid, ks, srt, cu, wp (contents: CONT, and `full` for a new one) and rs, rn, bz, bn (labels) never come from a guest.
- In the hand: `COB.hm` ('table\nkey' → who), first come first served. Keys hold '|', so lists of them are joined with a tab. The guest repeats it every 2 s; 7 s of silence and the host lets go.
- Undo while a planet is open: the stacks hold tokens ('~step:n'), what they mean is in 8build2. Alone nothing changes; tokens from before still work. A new wrapper of undo/redo that parses the top text must stand a token (try).
- Tests: `tools/friends/build.py` (its header; a menu case takes 2 to 5 minutes, the others seconds).

## Out together (13zy-co-9out-*; design: tools/friends/PLAN.md, "Step 3")
- `0trip` cards, take-off, landing, home (COT; knows nothing of the War Zone) · `1foes` the same enemies for all (COF; also for the Maze and the Red Monster) · `2war` which kinds there are, the front, the shots (COZ) · `3war` what lies about (raids), the others' water.
- Out there a guest plays his OWN game (own profile, saves on); only the world's state is the host's. So pay, XP, finds, class and health need nothing special: his own code runs.
- Every hook in the old War Zone files asks `COF.on` first; alone nothing of it runs. A new maker of enemies there must be wrapped in 2war (list of `wzDog` … ) or a guest gets his own ones on top; a new sort made by `wzThing` needs a line in `MK`; a prop drawn every frame by `wzPut` needs its name in `PROP` (3war).
- Code that asks for the player inside an enemy's tick (`fp`, `WZ.C.me`, `VIT.down`) gets whoever that enemy goes for: `COF.as`. Never keep `fp` in a closure over a `setTimeout` there.
- `const shot=window.wzShot`: inside 13f1 the short name is used, a wrapper on `window.wzShot` doesn't see it (hook `COF.shot`).
- The ruins depend on where the rocket stands (sppPlace): at a guest's it's the host's place (`st.coF`), or a few stand elsewhere.
- A covered host window goes on out there and on the flight there (HID, 2zhide); nobody goes for the host meanwhile. The pause menu stops nothing.
- `COV.own(on)` (the host flies out) first shuts a guest's building menu (`COB.close`): his game wears the host's skills, coins and storage there, and they would land in his own save. Anything else that puts on things of the host's must be taken off in the same place. `out.py … busy` with BUSY='builds,builds and says yes'.
- Portraits are only drawn while the Friends page or the Tab menu is open; a card that shows one (9out-0trip) must turn `COS.face.step` itself.
- Not together yet: the arena and what happens on the way (13f9g) don't start while friends are along; bounties, recruits and smoke are each player's own.
- The Maze: `4maze` world, monsters, blows (COMZ) · `5rooms` lairs, mini bosses, mimics, cracked walls · `6deep` the Depths (all on the same floor of the same run, own bags) · `7red` the Red Monster (COMR). The old files ask `COMZ.on`, `COMZ.g` (I'm a guest), `COMR.on`; alone nothing of it runs.
- A new monster job, trap or riddle down there: what it throws or spreads must be told (`COMZ.ev`, 6deep) or only the host sees it; what it draws by lot must come from the floor's seed (`mzRand`), not Math.random, or the floors differ.
- A new kind of blow for the Red Monster's hands: give `bhStart` a job with `Tb` (the song's seconds), and add its fields to `xj` in 7red (sender in the bhStart wrapper, reader in `job`), else friends never see it. Things that follow the player ask `bhTo(a,me)` and `bhToV(a)`, not `fp`.
- Each game tests blows against its own player only, in the Maze too: never add "he was hit" to a message.
- Tests of the Maze: `setup mz mzsee mzfight mzlairs mzrooms mzsame mzdeep mzhall mzhostile mzpics2`, `mzcut` and `mzfour` end the trip (then `setup mz` again); the Red Monster: `setup mz red redeyes redhit redalone reddown redhostile redpics`, `redwin` (he's gone after it), `redfour` (four pages). Helpers in the page: out2.js (M9), out3.js (RM3).
- Tests: `tools/friends/out.py PORT setup trip stay closed late` (flying), `setup war fight big front boss coop places raid cut` (fighting; `cut` last, it ends the trip), `host` (covered window, pause menu, host down), `busy` (whatever the guest is doing when the time runs out), `broken` (his game breaks off in each stretch), `seats` and `hostile` (after `war`), `hands` (real mouse and keys), `pics` (PICS=folder), `solo` and `duo` (PL=1,2,4: how hard it is, by a bot), `three` (a third page, /c/). The two pages run at 4 times the speed (`live()`); compare places at 1.
- Testing the Maze and the Red Monster together: with `VIT.inv` over 1.2 every monster ignores him (no mini boss wakes); a beaten lair stays empty for a while; the host refuses a blow at an eye from more than 11.6 m (a real super jump is at most 5.6 m behind, a teleport in the test is not); the pages stand still once out.py has ended (`FRDlive(2)` starts them).
- A monster that gets tougher by a second player (grow) tells the guests its new `k` with its next state (4maze, fourth number of a row in `mn.s`).
- **Down** = he lies there: from the fall until he's set on his feet again (`VIT.down&&!VIT.down.moved`), not until his picture is open again 1.3 s later (`VIT.down` alone). That goes to the host in 'zi' (q.dn). "All of you are down" (7red `COMR.mode`, 6deep `over`) counts only after half a second of it: somebody's "up again" may still be on the line. Until 1 January 2027 a friend who was just getting up counted as lying there: the run ended, or eyes opened again. Tests: `redup`, `mzup`.

## 13zy-co-ball.js (basketball together; header = manual)
It is called 13zy-co-* because it needs `CO.kind` at the top level, and that stands in 13zy-co-1core.
- **Who decides**: whoever came to the court first runs it (`N.run`: computer players, score, clock). That isn't always the host. He leaves = the lowest id takes over, the host before all others.
- **The ball** belongs to whoever holds it or threw it last: he flies it himself, so his own shot never waits for the line. Every change of hands has a number; the higher one wins.
- **Messages**: `bb` (quick, 20 a second: bodies, ball, sounds), `be` (sure: shot, pass, steal, block, move), `bm` (sure: the game's state, from the one who runs it), `bx` (left the court). The others are drawn 80 to 260 ms late. 10 s without a word = gone; after `bx` late rows of his are ignored for 1.5 s.
- **A guest's game** is a mirror (`BPL.match(H,{...,ros,mir:1})`): it draws, the runner counts. Who only stands beside the court sees ball and computer players as well.
- **Test**: `python3 -u tools/friends/serve.py 8765 8773`, then `python3 tools/ball/net.py 8773 join`, `both`, `match 1` to `3`, `look`, `leave`; `bad` = a bad line (130 ms, a quarter lost), `good` ends it. Score must be the same on both pages.
- Home things (1 Jan): the open book is row B, the towel row K of `S_` (4people); a coffee cup (`cup`) and the hood (`sw`) stand in the record (5use). The bin: friends see the lid (`SHOW`), `COW.far()` is true while somebody else's doing is played here, so nobody is asked and nothing of his goes.

## 13zy-game-0net.js (darts, pool, table tennis together; header = manual)
- Seat 0 runs the game and sends how it stands (`gs`, every 2 s and at a start); what counts goes as an event (`ge`) from whoever did it; aim and bat quick (`gq`). Nobody waits for the line: an event that comes early waits till the bodies are there (`K.ready`).
- A right click on a thing where somebody plays alone or against the computer = sitting down with him, a new game begins. The bodies are moved by the events at everybody's, no poses are sent (`X.bal`).
- Test: `python3 tools/games/net.py PORT gamdart join play auto 60 look leave play host leave` (friends/serve.py runs).
