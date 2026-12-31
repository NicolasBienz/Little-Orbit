# Playing with friends (plan, 31 December; nothing of it is built, the user decides first)

The user: "i want you to make multiplayer available. Just for my friends, so maybe you could use my own computer as a server if that works."

## What was tried (31 December)
- The app as it is (Electron 39, page under `orbit://game`): `RTCPeerConnection`, `crypto.subtle`, `WebSocket`, `CompressionStream` are all there and nobody is asked for a permission. Two windows got a direct line without any server, 1.5 MB in .12 s. So this is an ordinary update of the game: no new installer.
- A big planet as saved text is 260 to 780 KB, a profile 9 KB.
- Sun, seasons and weather come from the clock alone (`orbNow()` = Date.now() + `profile.skyT`, `wxAt(id,t)`), nothing of it is saved: a friend who takes over the host's clock sees the same sky.
- The world is tables of records by key (`state.walls`, `floors`, `doors`, `windows`, `items`, `lots`, `fills`, `bridges`): what changed is found by comparing them, and drawn with `removeObj` / `addObj`.
- There already (13zx-party-4-net, -5-visit): other players drawn with their own looks, tools, names and smooth walking (`PNET.toons`, `ENT`, `enc`/`dec`), everything from outside cleaned (`pres`, `val`, `txt`, `profClean`), flying to a world of somebody else's while one's own saves are locked (`PAV.go`, `STORE.lock`), songs and dancing by the host's clock. It speaks to `claude.use('room')` only: a stand-in with the same calls (join, presence, peers, emit, on, leave; tools/party/fake.js has them all) over the direct line makes it work in the app.

## The line between the computers
- Star: every friend has one line to the host, the host passes on. Up to 8 at once.
- A code of 8 letters the host reads out. From it (SHA-256) come the meeting point's name and an AES key; nothing readable is left with anybody.
- To find each other both sides need a meeting point for a second: free public ones, several at the same time (Nostr relays, MQTT brokers over wss), only the sealed offer and answer go through them. When none answers: copy and paste the two texts by hand (Discord).
- Addresses by public STUN. Without a relay about 3 of 4 pairs of homes get a direct line; when both sit behind a provider's shared address, none does. Then the host's app can ask his router to open a port (UPnP, in the main process: that part does need a new installer), or a small relay is rented.
- Two channels: `r` in order (planet, changes, events), `u` quick (where everybody is, 12 a second).
- Both must run the same version of the game (the commit), or the friend is told to start his app again.

## Steps, each of them playable
1. **Friends on your planet.** Settings or the rocket: "Open to friends" → a code; "Join a friend" → type it, the rocket flies there. All see each other (clothes, tools, dances, names), short messages, the same sky; what the host builds appears at once; doors, lamps, seats, instruments, jukebox work for all. A friend's own game is locked away meanwhile, as at a party. Nothing of the host's can be lost.
2. **Building together.** The host lets a friend build (a switch by name). A friend's change goes to the host as a list of records, he checks it (rights, price from the common purse), does it and tells everybody. Trees, bushes, farms, storages the same way. The host's planet is saved with the host alone; a friend keeps nothing but what he is given by hand.
3. **Out together.** The host picks a planet, all fly along. War Zone, Maze, Red Monster: monsters live on the host's computer, positions 10 a second, blows as events. The biggest part: each kind of monster has its own code (13h, 13i, 13l).

## Not decided
Whether friends keep what they earn; whether the host may close his game (then everybody is sent home); a list of friends instead of codes; talking by voice (Discord does it better).

## Tests
Two pages of one browser with a line inside the page (as tools/party/two.js), then two Electrons with separate data here, then the user with one friend: 10 minutes, a code read out loud. What only shows there: routers, Windows' firewall, two real clocks.
