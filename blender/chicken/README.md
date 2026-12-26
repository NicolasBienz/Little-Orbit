# The chicken statue (`models/deco/chicken.glb`)

The user's own statue "why did the chicken cross the road": 1 million triangles and 45 MB as it came. Keep its shape and colours.

0. By hand first: the model welded, everything behind y = .152 cut off (the wall behind the road), object `hi`, saved as cut.blend. The user's file came by chat and is not in the repo.
1. `python -I build.py -- cut.blend b.blend` (Blender's python, `/tmp/bl/bin/python`): the road's missing foot, a real beak, the wing that went through the wall, the back leg.
2. `python -I low.py -- b.blend low.glb [triangles] [picture size]`: one closed skin over all of it, few triangles, its colours baked into one picture.
3. `node pack.mjs low.glb ../../models/deco/chicken.glb`: packed for the game.
