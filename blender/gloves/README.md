# Gloves for the first-person inventory animation

`open`, `grab` and `point` from your nine-hand sheet (`models/hands/`), made ready for the game the same way as the drill's fist:

    /tmp/bl/bin/python prep_glove.py -- open /tmp/glove_open.glb && node ../../tools/pack_plain.mjs /tmp/glove_open.glb ../../models/glove_open.glb
    /tmp/bl/bin/python prep_glove.py -- grab /tmp/glove_grab.glb && node ../../tools/pack_plain.mjs /tmp/glove_grab.glb ../../models/glove_grab.glb
    /tmp/bl/bin/python prep_glove.py -- point /tmp/glove_point.glb && node ../../tools/pack_plain.mjs /tmp/glove_point.glb ../../models/glove_point.glb

Joined into one mesh each, about 6000 triangles, no texture: the game draws gloves flat white with an ink outline.
Both are right hands; the game mirrors them for the left. Seen from their back (+Y in Blender) they show the back of the
hand with the cuff toward you, which is how your own hands look in first person (`INVH` in src/js/12z4-inv-anim.js).

`point` (the index finger out, the thumb up) presses the rocket's screen in the first Play's cockpit scene
(`PSC` in src/js/13j-playstyles.js). In three.js its finger points along -x, the thumb up +y and the palm toward +z;
the game mirrors it into a left hand.
