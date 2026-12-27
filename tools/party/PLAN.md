# Parties (the user, 27 Dec 2026), after the music
"The parties could work by leaving invitations that are sent to everyone in the server to the players inbox, they could just click on it and go to the party for an entry fee so the roleplayers can make money too"

What the online side has today: one shared collection, `profiles` (13k: the profile cards), and `skillspend` (the iceberg). No positions, no visits to somebody's planet. So:
1. Inbox (mail in the Tab menu, a badge on it): works alone too (letters of Pip, orders, the NPC players of the Corner Store city, 13cp0 parked in tools/worlds/store/players).
2. A party = one shared document: host, name, starts, ends, fee, the lot (a blueprint copy, as COPY does it), the songs of the evening (compact text). Everybody online finds it in the inbox; a click asks for the fee, then the rocket's flight, then the host's lot is built for the guest as a visit (nothing can be taken or changed).
3. Who is there: each guest writes where he stands every few seconds in his own document (look, spot, emote); avatars walk between the spots. The music runs by the clock of the party, so all hear the same bar.
4. The fee: the guest pays at the door, writes a receipt in his own document; the host collects receipts next time his game runs. Each guest once a party; the host can't pay himself. Rules of the shared documents must be tested first (who may write what).
5. In normal play without anyone online: neighbours and NPC players come and pay (a good party = music, food, seats, lights), a sensible limit by `ecoGoal`.

## What the platform allows (looked up 27 Dec 2026; read describe_capabilities 'room' and 'db' again before building)
- `room` (claude.use('room')): everybody who has the game open right now. `join('party-<host>-<n>')` = a room of its own for one party; `presence({...})` = where I stand, my look, emote (up to 4 KiB, sent about 30 times a second, cleared when I leave); `emit/on` = moments (clap, tip), topics must be declared `{room:{topics:{party:'interact'}}}`. Nothing there is stored. So guests are really there, live; no positions through the database.
- `db`: `parties/{self}` = my invitation (host writes his own, everybody reads: name, starts, ends, fee, songs, the lot); `tickets/{self}` = what I paid and to whom (the guest writes his own, the host reads them and credits each guest once a party, remembered in his save). Rules as for `profiles`: prefix read view, write owner; `{self}` write interact. 100 MB in all, so a lot only as a compact blueprint, deleted after the party. Write only on change.
- Both can be null (signed out, offline): then the party runs with neighbours alone. What comes from others is untrusted: clean it like profClean, numbers in range, no markup.
- New capabilities are declared on the artifact first (declare_capabilities with the WHOLE declaration: db rules of today + new ones, user, room), then the code goes up. The lead does that, not a helper.
- The artifact is private to the user today: with nobody else let in, there are only neighbours. He shares it himself on claude.ai.

## The declaration it needs (exact; the lead sends it, as a whole, BEFORE the code goes up)
Today's declaration (slug 6a952877-fb93-4380-b988-e4069b27e447) plus the lines marked +. `declare_capabilities` replaces everything, so read_declaration first and keep whatever else has been added meanwhile.
```json
{"db":{"rules":[
  {"path":"skillspend","read":"view","write":"owner"},{"path":"skillspend/{self}","read":"view","write":"interact"},
  {"path":"skilltotals","read":"view","write":"interact"},
  {"path":"profiles","read":"view","write":"owner"},{"path":"profiles/{self}","read":"view","write":"interact"},
+ {"path":"parties","read":"view","write":"owner"},{"path":"parties/{self}","read":"view","write":"interact"},
+ {"path":"partylots","read":"view","write":"owner"},{"path":"partylots/{self}","read":"view","write":"interact"},
+ {"path":"tickets","read":"view","write":"owner"},{"path":"tickets/{self}","read":"view","write":"interact"}
 ]},
+"room":{"topics":{"party":"interact"}},
 "user":{"scopes":["profile"]}}
```
Without it nothing breaks: writes are refused, the room is null, parties go on with neighbours alone (tested with the stand-in: db null, room null, both null, 6 s slow, all refused; without a room no invitation is sent, without a written ticket nothing is paid).

## Sizes and writes
| what | size | when written |
|---|---|---|
| parties/{self} | about 110 characters | once when announced, deleted at the end (a leftover of a closed page: at the next start) |
| partylots/{self} | a 12 × 12 lot with 22 things and 3 songs 9,000; a big furnished house 60,000 to 150,000; refused over 240,000 ("The lot is too big to send") | once when announced, deleted at the end |
| tickets/{self} | about 60 characters a ticket, the last 8 | once per ticket bought |

An hour with a party of 8 minutes after the other: at most 7 parties = 14 writes and 14 deletes per host, one write per ticket per guest. A failed announcement is tried 4 times, 30 s apart. Reads: one listener on `parties` for everybody online, one on `tickets` for a host only
(and for two days after his last party, for tickets that come late), `partylots` one document per visit. Nothing stays: with 100 hosts at once it is 1 to 15 MB of the 100.
Room `party-<id>`: the host's presence about 1 to 2.5 KiB (never over 3.9) 2.5 times a second and only while somebody else is there, else a short one every 3 s; a guest's about 350 bytes, at most 9 a second and only when he moves. Topic `party`: 2 to 5 messages a party.

## What it brings (measured with tools/party/party.js, PFULL, a minute = the party + 4 minutes of preparation; food not deducted)
| lot | party | brings | a minute |
|---|---|---|---|
| level 2 (84%) | 8 min, he does every job | ₵2,956 | 246 |
| the same, a second one right after | | | 183 |
| a third | | | 134 |
| level 2, nobody at the door | 8 min | 6 to 7 of 15 pay | 102 to 120 |
| free entry (presents only) | | | 183 |
| level 3 (98%), later game (the measure `BZV.top` has grown) | 12 min | | 318 to 374 |
| level 1 (44%), later game | | | 163 |
| only a ticket stand (15%) | | −₵150 | |

The fee of a player goes from his credits to the host's: no new money comes into the game. At most 25 payers a party.

## Known limits
- The host counts what stands in tickets/{self}. Somebody with a changed game could write a ticket without paying; he gains nothing by it, the host does.
- A guest whose clock is wrong by more than the length of the party doesn't see the invitation until the host's document changes; with smaller errors the clock follows the host's presence.
- Guests from other planets (heads of their own) look like ordinary neighbours at the visitor's.
- Dishes on the tables aren't sent.
