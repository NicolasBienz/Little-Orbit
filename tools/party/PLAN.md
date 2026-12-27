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
