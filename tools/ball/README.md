Basketball (13zy-ball-*) in the test browser of `tools/items` (`up.sh reload`, then `r.sh file` each):

- `tools/items/lot.js`, `sun.js`, then `go.js`: a court on the lot (window.CT 'balhalf' | 'balfull' | 'ballhoop', CS its style, VW the view) and he plays on it. `PAT(x,z)` puts him there.
- `shots.js`: how many shots fall, by distance and timing. Green (0, .03) must be 8/8 everywhere.
- `strip.js`, then `pic.sh "STRIP((H,W,me)=>{…},TT(0,1.3,12),[camera x,y,z, looks at x,y,z],fov)" out.jpg`: a film strip of a move. `window.PRE=(t,W,me)=>{…}` runs before every step.
After many pictures the browser gets slow: `r.sh reload 1280,720`.
- `moves.sh "cross spin"`, `dunks.sh "two rev" "x,z" camera-x`: strips of the moves and dunks into /tmp/mv_*.jpg, /tmp/dk_*.jpg (after strip.js).
- `flow.js`: what the user asked for, in figures: R pressed all the time, every move key at every moment, where he looks, changing hands, all dunks with their replay. bad must be empty.
- `match.js`: a whole match through the game's own loop, with its replays.
- `sim.js`: whole games of the computer players without drawing. Needs strip.js first (`FAST(n,dt)`); `STEP` draws.
- `net.py PORT join|both|match N|look|leave|bad|good|pic`: two players, in this order (`look` needs the match, `leave` needs `look`); see notes/friends.md, "13zy-co-ball".
