# Playing with friends (being built since 31 December)

The user: "i want you to make multiplayer available. Just for my friends, so maybe you could use my own computer as a server if that works."
Then: "are you setting up so it always connects to my PC specifically or can i connect to my friend's pc too" (both: whoever opens his planet is the host), "how many players are allowed" (told: 8 on one planet, the host included).
Told to the user, so it must come true: opened from the Esc menu, a short code, the friend types it into his app and his rocket lands at the host's; the host's PC runs the world while his game is open; no paid server, no new installer;
1. friends visit, everybody sees everybody, what is built appears live, lamps, doors and music work for all. 2. friends build with him. 3. flying out and fighting together. A friend's own game is put away safely while he visits.

## Facts
- The app (Electron 39, page `orbit://game`): `RTCPeerConnection`, `crypto.subtle`, `WebSocket`, `CompressionStream` are there, nobody is asked for a permission: an ordinary update of the game. `window.orbitApp` exists only in the app (desktop/preload.js).
- Real planets: 1,342 things, 1,006 walls, 1,175 floors = 370 KB of text (New Home, 100 m). On a planet left alone for 30 s three values change (battery, fireplace, savedAt).
- Sun, day, seasons and weather come from the clock alone, by the world's id: `orbNow()`, `orbAll()[id]`, `wxReal(id,n)`, `ssnPh(id,t)`.
- The host's purse is in his profile, not in the planet.

## How it's put together (src/js/13zy-co-*)
**A friend's planet is a world of its own, id `friend`** (like `party`, 13zx-party-5-visit), not the visitor's own New Home: whatever asks for the own planet (shops, quests, alien, needs, prizes, money...) stays quiet there by itself. What should be alive there is switched on by hand. The visitor's saves are locked (`STORE.lock`), his profile is kept as text and put back when he leaves.

| file | what | who |
|---|---|---|
| `13zy-co-0line.js` | LINE: the direct line between computers. Knows nothing of the game (runs on an empty page) | helper line |
| `13zy-co-1core.js` | CO: who's here, messages by kind, host and guest | lead |
| `13zy-co-2world.js` | COW: the planet as a parcel, what changed, drawing the changes; the host's sky, seasons and weather | lead |
| `13zy-co-3visit.js` | flying there and home, what a guest can't do, his own game put away | lead |
| `13zy-co-4people.js` | COP: the other players: pose, tools, clothes, boards, cars, rockets, names, bubbles | helper people |
| `13zy-co-5use.js` | COU: doors, lamps, music, seats, screens: used by one, seen by all | helper use |
| `13zy-co-6crowd.js` | COC: guests and staff of the host's shops, his animals, alien, monkey, as the host sees them | helper crowd |
| `13zy-co-7screen.js`, `css/z-friends.css` | COS: the screens in the Esc menu, chat, who's here | helper screen |

### LINE (0line)
    LINE.can()                    this computer can do it
    LINE.code() → 'ABCD2345'      a new code (8 of 23456789ABCDEFGHJKMNPQRSTUVWXYZ)      LINE.tidy(text) → code or null (small letters, spaces, dashes, a pasted sentence)      LINE.show(code) → 'ABCD-2345'
    LINE.host(code, hello, on) → H      LINE.join(code, hello, on) → G
    H: {code, state, ids(), send(id, ch, m), all(ch, m, but), drop(id, why), close(), rtt(id)}
    G: {state, send(ch, m), close(), rtt(), off}      off = host's Date.now() − own, in ms
    on (host): state('opening' | 'open' | 'alone' | 'closed'), hello(id, his hello) → true or the reason he's refused ('full', 'version', ...), join(id, his hello), msg(id, ch, m), leave(id, 'left' | 'lost' | 'sent home' ...)
       'alone' = no meeting point answers: nobody new can find him, whoever is there stays
    on (guest): state('searching' | 'found' | 'open' | 'lost' | 'closed' | 'refused' | 'failed', why), welcome(the host's hello), msg(ch, m)
       why of failed: 'nobody' (no such code, or his game is closed), 'noline' (found, but no direct line), 'offline'; of refused: what the host's hello() answered; of closed: 'sent home', 'host left'
- `hello` = {v: build, n: name, l: look...}, a small plain object. m = any JSON value. ch 'r' = in order, any size (8 MB; cut in pieces, big ones zipped); 'u' = quick, may get lost, at most 1100 bytes.
- Star: every guest has one line, to the host. Nothing waits for a drawn frame (a covered or minimized window draws none; timers then run once a second, messages arrive as always).
- Everything that arrives is untrusted.

### CO (1core)
    CO.role null | 'host' | 'guest'      CO.on() somebody else is there      CO.at() a guest, standing on the friend's planet      CO.id my id ('h' = the host)      CO.P Map id → {id, n name, l look, ...} the others
    CO.kind(name, {clean(d, by) → d or null, do(d, by), from: 'host' (only the host may send it) | 'any', pass: 1 (the host hands it on to the other guests)})
    CO.send(name, d, {u: 1 quick, to: id})      host: to all, or one; guest: to the host, who hands it on if the kind says so.      `by` = whose it is, always filled in by the host, never believed from the sender
    CO.see() → what the screens show, CO.watch(fn): fn() is called when that changes:
      {can, role, st, why, k, code, me:{n}, host:{n, pl, size}, who:[{id, n, l, me, host, ms, here}], away, max:8, may:{open, visit}, friends:[{code, n, pl, t}], log:[{id, n, t, text}]}
      can   false = the entry isn't shown at all (not in the app)
      st    null (nothing) · host: 'opening' 'open' 'alone' (no meeting point answers: nobody new can find him) · guest: 'searching' 'found' 'loading' (his planet comes over, k 0..1) 'flying' 'there' 'lost' (line broken, tries again by itself)
      why   why the last thing ended: 'nobody' (no such code, or that game is closed) 'noline' (found, but no direct line between the two homes) 'offline' 'version' (not the same version of the game: start both again) 'full' 'sent' (sent home) 'left' (the host closed) 'lost' 'own' (his own code typed) 'bad' (the planet couldn't be read) 'busy' (he was never free to leave: 90 s)
      who   everybody, me and the host included; ms = the line's delay; here = stands on this planet right now       away (for a guest) = the host himself isn't on his planet just now       may.open / may.visit = null, or why it can't be started now: 'party' 'flight' 'fight' and for open 'new' (no planet of his own yet)
      friends = planets visited before (code, whose, the planet's name, when)       log = the last 50 messages
    CO.open()  CO.shut()  CO.fresh() a new code  CO.visit(code)  CO.home()  CO.kick(id)  CO.name(text)  CO.forget(code)  CO.say(text)
    CO.tick: list of functions(dt), every frame while a line is open;      CO.pulse: the same four times a second and also while the window is hidden
    CO.when(event, fn): 'start'(role) 'join'(id) 'leave'(id, why) 'look'(id, look) 'rk'(id, rocket) 'say'(id, text) 'there' 'end'(why, role)
    CO.P.get(id) = {id, n, l look, rk {p, f, v its level, l its look} his parked rocket or null, here 0 | 1 | 2 (on his way home), ms}      CO.to(state), CO.hang(why): only for 3visit
    A small message overtakes a big one: what builds on the parcel ('pl') has to wait for it (COW does, by numbers).

### COW (2world)
    COW.pack() → parcel (host)      COW.open(parcel) → {st, n, h, s} cleaned, or null (guest)      COW.live(n): from the change with this number on, everything is drawn (3visit calls it on landing)
    COW.on[type] = fn(key, rec, old) → true: this kind of change is drawn by itself, without building the thing anew (a lamp: 5use)      COW.free: types whose records the host doesn't own at the guest's
    COW.calm(key, ms): what the guest's own game just changed in a record stays for so long (else it's put back within a second)      COW.stat(): what is put back all the time (sick, restless) = something of the guest's game that has to be quiet there
    A guest never changes the planet himself. What a right click changed in one record goes to the host as a wish: CO.send('use', {k: key, f: {field: value}}); COW.OK[type] = the fields a guest may change (5use fills it). Everything else a guest's game did to a record is put back to what the host has.

### COV (3visit)
    COV.on, COV.there() = stands on a friend's planet      COV.home()      COV.left() = seconds until he flies home by himself (the host has closed), or null
    COV.USE[type] = fn(key, rec): a guest's right click on such a thing (false = nothing happened)      COV.OK: types whose own right click runs as it is      COV.hand: what he may use with a left click
    Nothing of his own game is touched: STORE.lock, his profile put away (COV.kept(); only what earns from afar, restaurant, shops and farm, goes on in it: COV.mine); there he has nothing in his bag but hoverboard and jetpack, no needs, no XP, no prizes, no building.
    On the friend's planet 'friend' stands at the place of the host's planet in ORB_ORDER, with the host's clock: the same sun, season and weather.

### COP (4people)
    COP.mine() → row       my pose as a small plain value (at most 1000 bytes as JSON, usually 300), 12 times a second; the same whether I play in first or third person
    COP.take(id, row)      a row of player id came in (untrusted: cleaned here)      COP.look(id, look)      COP.drop(id)
    COP.at(id) → {p: Vector3 (the direction from the planet's middle), y, h, sit, ...} or null: where he stands right now, as drawn (doors, seats)      COP.tick(dt)

## Step 3: out together (13zy-co-9out-*)
Three objects: **COT** the trip (0trip: cards, take-off, landing, home; knows nothing of the War Zone but its name), **COF** the foes on the line (1foes: any world's enemies), **COZ** the War Zone's own things (2war: soldiers, beasts, boss, front, missions, camp). Nothing of it runs while nobody is there.

### The main idea: away from the host's planet a guest plays in his OWN game
A visit puts his profile away. A trip gives it back: from the moment he answers "fly along" his real profile is in place again (`COV.own(1)`), and from the landing on STORE saves as always (`STORE.lock` off). The War Zone he stands in is his own world 'sparta', only its state is the host's. So class, weapons, attachments, perks, skills, food, health, wallet, XP and finds are his by themselves, by the same code as alone, and are saved as he gets them: a lost line or a closed host can take nothing. No list of "what he earned" has to be carried back, COV.mine/COV.kept aren't needed out there.
The line stays open (CO.st 'out'). `COV.on` is false out there; on the way back to the host's planet a normal visit begins again (want → pl → go), so his profile is put away anew.
Who is on a visit without ever having begun a game of his own (COV.first) stays on the planet.

### COT, the trip
Host: `COT.T = {n, to:'sparta', ph, st, seat}`; ph 'ask' (he picks his class) → 'up' (he has taken off) → 'on' (he's there). null = over (home, or the class screen cancelled). Guests know T from the messages.
| kind | from | what |
|---|---|---|
| zt | host | the trip with its state, or null, when it changes, and to whoever comes in: a card opens, closes, says "come home" |
| zs | host | `{n, to, st}` the world's state (cleaned: COT.W[to].clean), once per guest who comes along, sent at 'ask' so that it's there before he flies |
| za | guest | `{n, a}` 1 comes along, 0 stays, 2 landed, 3 has left for home by himself |
| zw | host | `[[id, place 0/1, rocket]...]` who is out, and his rocket there |
- `COT.in()` = I stand in the trip's world; `COT.same(id)` = he's where I am; `COT.n()` = how many are out there, host included; `COT.host()`, `COT.guest()` = in() and that role.
- `COT.W[to] = {clean(st), make(), begin(), end()}` = what a world gives: its state cleaned and made, and what starts and stops with it.
- Landing places: `COT.seat(st, id)`: the host where he always lands, guests round him 9 to 14 m off, by number, dry, clear of things.
- The class screen as always. The host doesn't wait. A guest who says nothing for 12 s comes along; if the host is up and he's still in the class screen 45 s later, he goes with the class that is chosen. Whoever stays or comes later can fly after at any time (the cockpit's screen → War Zone).
- Home: the host takes off to his planet → null: every guest is told, 4 s, then his rocket takes off too and a normal visit follows. A guest flies to his own planet by his own cockpit at any time (za 3, he hangs up as on a visit). The host flies somewhere else = the trip is over: guests go back to his planet.
- The line breaks: he stays, the foes stand still at his place; when it's back he asks for everything (zf 'all'). Gone for good, or the host closed: told, 20 s, then home to his own planet. Downed or in a film: after that.

### COF, foes (13zy-co-9out-1foes; also for the Maze and the Red Monster)
The host's game alone thinks for them. A guest's makes the same figures by the same makers and only poses them (soldiers), or runs their own code with everything they decide taken from the host (the big ones: `more`/`take` carry their plain numbers).
    COF.KIND[ty] = {is(E), info(E), clean(info), make(info, p, h) → E, put(E) → array, st(array) → clean or null, set(E, st, t, first), step(E, dt, near, dc, glide), more(E), take(E, x), die(E, o, pay)}
    COF.ev(name, p, data, metres) at the host → COF.EV[name](data) at everybody near enough      COF.HOST [every .1 s]      COF.END [when it's over]
| kind | from | what |
|---|---|---|
| zn | host | `{T, n new, s what one does, x numbers of the big ones, d gone, v events}`, safe |
| zp | host, u | `[T, [[number, place, facing, height]...]]` 8 times a second within 70 m of that player, twice to 170 m, not beyond; only who moved |
| zh | guest | his blows `[number, damage, part, weapon, push, direction, ...]`; the host looks at reach, damage and how many a second |
| zd | host, to one | he is hit: his own wzStrikeMe does it, with his own armour, dodge and health |
| zi | guest | nobody shall go for me, I'm down |
- **Somebody's turn**: `COF.as(id, fn)`: for the length of the call `fp`, WZ.C, the tank and VIT.down are that friend's. try/finally. Alone, or for the host, it is fn().
- **Whom it goes for**: `COF.pick(o, p)`: the nearest who can be hurt; who hit it in the last 6 s counts 12 m nearer; at most every 2 s another one. A squad has one aim together.
- **His blow**: the same hit code runs at once at the guest's (hitmarker, CRITICAL, sound), but nobody dies of it (`COF.hold`): that is said by the host. A blow that didn't count: after 1.5 s the health is the host's again.
- **Pay**: who is gone is brought down by each player's own code: whoever hurt it or stood within 60 m is paid in his own game (`COF.far` = no pay).
- **Stronger**: damage is divided by `COF.k(E)` = 1 + .6 for each further player within 70 m (the Champion, bounties), .5 (machines, beasts), .3 (captains, fat ones), .1 (the others); squads get more men (2war, wzSquad). Measured with `solo` and `duo` of out.py. The Champion's limit for guns grows with the number of players.

### COZ, the War Zone (13zy-co-9out-2war, 3war)
KIND: `s` soldiers, `r` the host's recruits who walk with him, `t` everything made by wzThing (MK = its makers), `B` the Champion. At a guest's every maker of enemies gives back a thing that isn't there, unless COF.making().
| kind | from | what |
|---|---|---|
| zf | host | the front `{F what is taken, M mission: place, words, bar, marks, A counter-attack}` when it changes |
| zg | host, to who stood there | the place is won: he runs wzWinNow() himself, by his own rank; his own front goes on only if it was his next place too |
| zb | guest | I take the bell |
| zx | host, u | what lies about in a raid and is drawn anew every frame (`PROP`: heaps, ash, flames, torches, sacks) |
| zy | any, u | a player's shots, seen by the others only (they hit at his own, zh says so) |
| zr | host, to who stood there | the raid is won: `wzRaidPrize` in his own game |
| zq | host, to who stood there | the Rooster is beaten: peace is paid in his own game; his own war is over too if he had come that far |
Events: n sound, w word, s shot (seen only; whether it hits is decided at the host for the one it was meant for), r one of the Rooster's rings (it hits everybody it crosses).
`WF.hf` = the host's front at a guest's (wzF gives it); his own `profile.pw.sparta.f` stays as it is. The host's front runs as the player who is nearest to the place (`lead`), so guests can hold a flag or push the cart alone.
**Not together yet**: the arena and what happens on the way (13f9g) don't start while friends are along; a guest's bounties, recruits and smoke are seen by himself only; the weekly order doesn't count for a guest out there; four or more at once never tried (three: `three` of out.py).

### Hooks in other files (each does nothing alone)
4people `there`, kind 'p' (same place) · 3visit `COV.own`, `back`, startFlight (doesn't hang up when COT is on) · 1core `CO.see` (st 'out'), `CO.may` · 13f `spartaNew`, `spSpawn`, `spartaTick` (as) · 13f2 `wzArmyTick` (as), `wzStrikeMe`, `wzHit` · 13f3 `wzSlam` · 13f4 `F`, begin/win/stop. Where a wrapper in 9out can do it, the file itself isn't touched.

### The Maze (4maze.. files)
- **Everybody is in the same layer as the host**: all above ground, or all in the same run of the Depths. Whoever stands at a hatch first starts a countdown (30 s, at once when all are there), then all go. Who arrives late or falls is put at the start of the floor; the run ends when all lie down.
- **The host decides, each one is hit on his own screen.** The host's game moves every monster and mini boss, with `fp` = the friend it is after (COF.as). What a blow does is tested by each game against its own player only (at the host too), so a dodge counts as you see it, and no "you are hit" is sent.
- Guests hold puppets in MZ.mons: place, wall, mode, phase and parts come from the host; the old code draws them (mzPose), and their voices follow the mode. No monster is made at a guest (mzSpawnOne, sleepers, patrols, waves are the host's).
- A guest's blow works at once at his own screen, then the host does the same (part, damage, melee). XP: who hit it, or stands within 60 m.
- mzLevel() is the host's for all out there.
- Rooms stand in each game by themselves (built from the seed). Shared: the lairs (mini boss, gates), broken walls, sleepers. Chests are each player's own, so everybody gets his find once.
- Things thrown, rings and stones: the event is sent, each game flies it and tests its own player.
- Built: 4maze (the world, monsters, blows), 5rooms (lairs, mini bosses, mimics, cracked walls), 6deep (the Depths). Each file's header says how and lists its messages. Hook object in the old files: `COMZ`.

### The Red Monster (7red)
- **The song is the clock.** BEAT.t at a guest = the host's clock minus the start of his song, so slap i is at the same moment in every game and nothing of it is sent but which hand it is, ~2 s before. The guest's recording is held to that clock by its speed (at most .6 %); more than .25 s off: it starts again at the right place. Measured: pictures 0 to 2 ms apart, sound and picture at the guest within 5 ms (two to four pages on one computer; over the net the error of `CO.now()` comes on top).
- **The same hands** hang there from the same seed; only what the host's game gives them to do goes out (`xj`), early enough that there is no delay to hide.
- **Each of us has his own row of blows**, as many as alone (`COMR.round`), and +60 % blows per eye for each further one in there. So it's as hard for each as alone, and the hall is fuller.
- **Blows are tested in each game against its own player.** Eyes are counted by the host.
- **The grab**: the host works out the plan, the one who shut the eye lives it in his own game, the others see the same film. They go on shooting, and he goes on hitting at them.
- **Down**: 8 s, then up inside beside the others. All down at once: lost as alone. Gates shut and you're outside: "Go in".
- He falls once; whoever was in there in this fight is paid by his own game.

## Steps
1. Friends on your planet (now). 2. Building together. 3. Out together (War Zone, Maze, Red Monster: monsters live on the host's computer).

## Not decided
Whether friends keep what they earn; a list of friends instead of codes; voice (Discord does it better); a relay for the pairs of homes that get no direct line; opening the router's port from the app (needs a new installer).

## Tests
`tools/friends/wire.js` puts a line inside the browser in place of LINE's (two pages, no network): for everything but 0line. `python3 -u tools/friends/serve.py WEB PORT` = tools/items/serve.py with a second page (`/b/...`), both with it.
0line: an empty page, with real meeting-point servers from npm run here (README of tools/friends/line). Then two Electrons with separate data, then the user with one friend: 10 minutes. What only shows there: routers, Windows' firewall, two real clocks.
