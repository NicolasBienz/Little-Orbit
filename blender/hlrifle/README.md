# The rifle statue

The user's own model (`HLrifle 3d model.glb`, 194 MB: 5 million triangles, three 4096 pictures). GitHub takes at most 100 MB a file, so the original itself isn't here:
`models/deco/hlrifle_full.glb` (76 MB) holds every triangle, normal, texture coordinate and picture of it bit for bit (packed without loss; only its broken tangents are gone).

    node pack_full.mjs source.glb ../../models/deco/hlrifle_full.glb
    node simplify.mjs source.glb lite.glb 45000
    /tmp/bl/bin/python bake.py -- source.glb lite.glb work      # about 3 minutes; needs the original file (Blender can't read the packed one)
    python3 make_stone.py source.glb work work                  # the marble picture and the light copy's pictures; needs the original too
    node pack_lite.mjs lite.glb work ../../models/deco/hlrifle_lite.glb && cp work/stone.webp ../../models/deco/hlrifle_stone.webp

In the game: `src/js/12o2-rifle-statue.js`.
