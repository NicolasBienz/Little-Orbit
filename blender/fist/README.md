# Fist glove (drill grip)
`/tmp/bl/bin/python prep.py -- /tmp/fist.glb` then `node tools/pack_plain.mjs /tmp/fist.glb models/fist.glb`.
From `models/hands/fist.glb` (the user's nine-hands sheet): joined, smooth, no UVs or materials. The game (12f2) closes it
round the drill's grip in first person (`drillHeld`, `FIST_AT`): fist +x along the grip, wrist back, thumb on top.
