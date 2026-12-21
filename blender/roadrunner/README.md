# Roadrunner (the engine bird)

`roadrunner_src.glb` is the user's own model (generated, one 4096 texture, posed mid-stride). For the game:

    /tmp/bl/bin/python prep.py -- mesh roadrunner_src.glb /tmp/rr/mesh.blend /tmp/rr/eyes.json /tmp/rr/tex.png
    python3 fix_tex.py /tmp/rr/tex.png /tmp/rr/eyes.json /tmp/rr/tex_fixed.png
    /tmp/bl/bin/python prep.py -- pack /tmp/rr/mesh.blend /tmp/rr/tex_fixed.png /tmp/rr/out.glb
    node ../../tools/pack_textured.mjs /tmp/rr/out.glb ../../models/roadrunner.glb

`prep.py mesh` drops the dust puffs and speed streaks on the ground and lists the eye triangles; `fix_tex.py` redraws the
eyes in the texture as clean white and black (the generated eyes had grey blotches, noise in the pupils and ragged edges).
The game animates the one posed mesh in its vertex shader (`makeEngineBird` in src/js/07-rocket-hoe.js).
