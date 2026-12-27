# Testing the other players (13cp0 to 13cp4)

Test browser as in tools/items/README.md, then `GOTO('store',{fresh:1})` (tools/worlds/go.js), then the files here:

- `see.js`: `LOADP('mamma')` goes there and waits until it stands (answers with the remarks of `NPL.fit`), `FRONT(id)`, `TOP(id)`, `INN(id)` pictures, `BE(id,x,y,tx,ty,l)` stand at a spot of the plan.
- `people.js`: `CROWD(id)` moves the players' clock to when most are there, `FULL(id,s)` lets them live s seconds, `WHO(id)` a close picture, `ROWS(0)` / `ROWS(8)` / `ROWS(16)` everybody's looks, `RKS(0)` ... their rockets, `PK(-1,5)` somebody landing.
- `use.js`: `AIM(id,type,dist)` stands before a thing and says what its sign says; then `r.sh hand '[["right",640,360]]'`. `POKEALL(id)`: right click on every kind of thing, says what opened or changed (nothing of theirs may come into the bag).
- `perf.js`: `PERF(['orla','mamma'])` calls, triangles, frame time, memory. `proof.js`: `PROOF()` the prices.

With the players' real money: `DEV=0` before `up.sh`.
