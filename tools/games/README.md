Darts, pool, table tennis (13zy-game-*) in the test browser of `tools/items` (`up.sh reload`, then `r.sh file` each):

- `tools/items/lot.js`, `sun.js`, then `go.js`: the thing on the lot and a game begun. Before it: `window.CT` the type, `CS` its style, `VW` the view, `OP` 0 alone, 1-3 the computer, `OO` the other choices.
- `pic.sh "GFILM([.5,1,1.5],[x,y,z, looks at x,y,z],fov,w,h,columns,(t,W,H)=>{…})" out.jpg`: a film strip in the thing's own metres; null for the camera = what the player sees. The function runs before every step.
- `GAM.auto=1`: the computer plays his part too. `FAST(n,dt)`: n frames without drawing.
- `net.py PORT TYPE join play auto 60 look leave play host leave`: two players.
- Everything a player does with the thing in the build menu: `tools/build/bm.py`.
- `whole.js`, then `WHOLE('gampool',op,{options},seconds)`: a whole game without drawing → how long, which words, who won, errors.
- `node tools/games/pool.mjs`: the balls, the rules and the computer player without the game.
- `node tools/games/pong.mjs`: serves and strokes by timing, and the levels of table tennis against each other.
