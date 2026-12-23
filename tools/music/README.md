# Music

menu_flute.py renders the main menu waltz (solo flute, harp, strings, glockenspiel) from the VSCO 2 Community Edition samples (CC0, recorded instruments).

    git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE.git /tmp/vsco
    cd /tmp/vsco && git sparse-checkout set --no-cone /LICENSE /Woodwinds/Flute/ /Strings/Harp/ "/Strings/Cello Section/susvib/" "/Strings/Viola Section/" "/Strings/Violin Section/" /Percussion/Glock/ "/Strings/Solo Contrabass/Pizz/"
    pip install soundfile; python3 tools/music/menu_flute.py
    ffmpeg -i /tmp/menu_flute.wav -b:a 128k sounds/music-menu-flute.mp3

The loop is 36 bars of 3/4 at 84 bpm (77.14 s); the reverb tail is folded onto the start so it loops without a seam.

## Boss fight (boss_rock.py → sounds/music-boss.mp3)

Hard rock in E minor, 152 bpm, a guitar solo from start to finish, played note by note from recorded instruments (all CC0, Karoryfer Samples):

    mkdir /tmp/smp; cd /tmp/smp
    for r in black-and-green-guitars growlybass big-rusty-drums; do git clone --depth 1 --no-checkout https://github.com/sfzinstruments/karoryfer.$r.git $r; (cd $r; echo "* -text" > .git/info/attributes; git checkout HEAD -- .); done
    pip install numba pyloudnorm soundfile scipy
    python3 tools/music/boss_rock.py /tmp/smp /tmp/boss.wav        # LEVELS=1 prints the balance; a 3rd argument of d b r l f solos drums, bass, rhythm, lead, effects
    ffmpeg -i /tmp/boss.wav -b:a 192k sounds/music-boss.mp3

(The `-text` line matters: without it git changes bytes inside the WAVs.) 4 bars of intro, then a 36-bar loop; the printed LOOP times go into `BMUS_LOOP` in src/js/13l-boss-music.js.

## The iceberg party

`berg_swing.py OUT.wav` renders the electro-swing loop of the iceberg's dance floor (124 bpm, 32 bars) from sounds already in `sounds/`
(`lum-notes.mp3`, `pno-*.mp3`) and drums made in the script. Needs numpy, scipy, soundfile and ffmpeg. Then
`ffmpeg -i OUT.wav -ac 1 -ar 44100 -b:a 80k sounds/music-berg.mp3`. It has .3 s in front of and behind the loop (`BG_LEAD` in 13c2c).
