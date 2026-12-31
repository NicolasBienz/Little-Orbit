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
- Everything the line waits for goes by its own time (`vt`), which stands still while the page is too busy: a planet being built isn't silence.
- Tests: `tools/friends/line/README.md`.
