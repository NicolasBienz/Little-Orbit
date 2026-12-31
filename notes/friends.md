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
- Tests: `tools/friends/line/README.md`.
