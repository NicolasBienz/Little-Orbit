# Music

menu_flute.py renders the main menu waltz (solo flute, harp, strings, glockenspiel) from the VSCO 2 Community Edition samples (CC0, recorded instruments).

    git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE.git /tmp/vsco
    cd /tmp/vsco && git sparse-checkout set --no-cone /LICENSE /Woodwinds/Flute/ /Strings/Harp/ "/Strings/Cello Section/susvib/" "/Strings/Viola Section/" "/Strings/Violin Section/" /Percussion/Glock/ "/Strings/Solo Contrabass/Pizz/"
    pip install soundfile; python3 tools/music/menu_flute.py
    ffmpeg -i /tmp/menu_flute.wav -b:a 128k sounds/music-menu-flute.mp3

The loop is 36 bars of 3/4 at 84 bpm (77.14 s); the reverb tail is folded onto the start so it loops without a seam.
