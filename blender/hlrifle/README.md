# The rifle statue

The user's own model (`HLrifle 3d model.glb`, 194 MB: 5 million triangles, three 4096 pictures), cut down to 45,000 triangles and 2.2 MB. The original isn't here (GitHub takes at most
100 MB a file). All of it, packed without loss to 76 MB, was in the game for a comparison and is still in the git history: `git log --all -- models/deco/hlrifle_full.glb`.

    node simplify.mjs source.glb lite.glb 45000
    /tmp/bl/bin/python bake.py -- source.glb lite.glb work      # about 3 minutes
    python3 make_stone.py source.glb work work                  # the marble picture and the light copy's pictures
    node pack_lite.mjs lite.glb work ../../models/deco/hlrifle_lite.glb && cp work/stone.webp ../../models/deco/hlrifle_stone.webp

In the game: `src/js/12o2-rifle-statue.js`.
