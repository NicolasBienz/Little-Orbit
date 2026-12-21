# Jukebox

`jukebox_src.glb` is the user's model (generated, one 4096 texture). For the game:

    python3 clean_tex.py <its texture>.png /tmp/jb/tex_clean.png      # noise smoothed, edges kept, gaps filled, 2048
    /tmp/bl/bin/python prep.py -- jukebox_src.glb /tmp/jb/tex_clean.png /tmp/jb/out.glb
    node ../../tools/pack_textured.mjs /tmp/jb/out.glb ../../models/jukebox.glb

`prep.py` adds a wooden back plate (the model was missing part of its back panel) and a `Screen` quad over the song
window (measured on `front_measure.png`, an orthographic front render: 1200 px = .6 m, centred on x 0, z .7), with a
placeholder texture so its UVs survive packing. The game draws the song-select screen on it (src/js/12q2-jukebox.js).
