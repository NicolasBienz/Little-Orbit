# Trying out the telephone
`sh tools/items/up.sh reload`, then in the test browser (r.sh file): tools/items/lot.js, tools/items/sun.js, tools/phone/film.js, tools/phone/check.js
- `PSET({on:'table'|'floor',sz,side:1|-1,ang,dist,tp:0|1,lot})` puts a phone down and the player beside it (window.PK its key)
- `PFILM(n,dt,{act:'take'|'back',cam:[right,up,ahead,fov],at:[..],w,h,cols,pre})` film strip as a data URL (`pic.sh`); without cam: the player's own screen. `PQ(n,dt)` runs on without drawing
- `PCHK({...})` goes through picking up, holding, hanging up at 60 a second: distance to his head, biggest jumps, how exactly it ends on the hooks
- `PHL.do(PHU.X, 'tell'|'wag'|'nah'|'nails'|'head'|'cord'|'hip'|'shout'|'ha'|'me'|'far'|'yes'|'no'|'tilt')` makes him do one thing of a call now
