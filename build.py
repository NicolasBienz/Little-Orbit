#!/usr/bin/env python3
"""Build the game from src/.

  python3 build.py             the test build, here in the repo: index.html + game.js (endless credits, everything unlocked)
  python3 build.py --release   the game for players, in dist/: the same with the test switches off, and every file it needs, ready to upload or wrap in an app

  python3 build.py --artifact  what goes on claude.ai, in dist-artifact/: the test build with models, pictures and sounds in packs (packs/*.json), as .glb files
                               aren't served there. With --release as well: the same, test switches off

  src/page.html      page markup, with @css / @loader markers     -> index.html
  src/css/*.css      styles (joined in name order)                -> index.html
  src/loader.js      fetches the files below; their list goes in  -> index.html
  src/js/*.js        game code, joined in name order into one module (they share one scope) -> game.js
  models/*.glb       3D models (those listed in models/ORDER)
  models/far/*.bin   whole worlds as seen from far away, packed (13ok, tools/far)
  models/deco/*      single statues (12o2), fetched when wanted; *_full = too big for claude.ai, left out of --artifact
  images/*.webp      pictures (playstyle badges ps_*, skill pictures pk_*; imgUri in 12zs)
  sounds/*.mp3       sound effects and music (see sounds/README.md)
  fonts/             *.css is used as it is; any other *.woff2 (variable weight) becomes an @font-face named after the file
  vendor/three/      three.js r160
"""
import base64, glob, json, os, shutil, sys
here = os.path.dirname(os.path.abspath(__file__))
p = lambda *a: os.path.join(here, *a)
read = lambda f: open(f, encoding='utf-8').read()
rel = lambda f: os.path.relpath(f, here).replace(os.sep, '/')
stem = lambda f: os.path.splitext(os.path.basename(f))[0]
release, artifact = '--release' in sys.argv[1:], '--artifact' in sys.argv[1:]
PACK = 2.5 * 1048576   # bytes of files in a pack, before base64

models = [p('models', n + '.glb') for n in read(p('models/ORDER')).split()]
files = {}
for kind, fs in (('model', models), ('img', glob.glob(p('images', '*.webp'))), ('far', glob.glob(p('models', 'far', '*.bin'))), ('food', glob.glob(p('models', 'food', '*.glb'))), ('deco', glob.glob(p('models', 'deco', '*'))), ('snd', glob.glob(p('sounds', '*.mp3')))):
    for f in fs if kind == 'model' else sorted(fs):
        files[f'{kind}/{stem(f)}'] = [rel(f), os.path.getsize(f)]

if artifact:   # claude.ai has room for 64 MiB in all: the full-size copies stay out (the game hides what needs them)
    files = {k: v for k, v in files.items() if not (k.startswith('deco/') and k.endswith('_full'))}

packs = {}
if artifact:
    n = size = 0
    last = None
    for k, (f, b) in files.items():
        kind = 'late' if k.startswith(('snd/music-boss', 'snd/music-berg')) else 'floor' if k.startswith('img/fl_') and k != 'img/fl_icons' else k.split('/')[0]   # LATER in loader.js: fetched on its own
        if last and (kind != last or size + b > (PACK / 3 if kind == 'floor' else PACK)):
            n, size = n + 1, 0
        last, size, name = kind, size + b, f'packs/{n}.json'
        packs.setdefault(name, {})[k] = base64.b64encode(open(p(f), 'rb').read()).decode()
        files[k] = [name, b, 1]

fontcss = ''.join(read(f) for f in sorted(glob.glob(p('fonts', '*.css'))))
fonts = sorted(glob.glob(p('fonts', '*.woff2')))
for f in fonts:
    if rel(f) not in fontcss:
        fontcss += '@font-face{font-family:"%s";src:url(%s) format("woff2");font-weight:300 700;font-display:block}\n' % (stem(f), rel(f))
css = fontcss + ''.join(read(f) for f in sorted(glob.glob(p('src/css/*.css'))))
js = ''.join(read(f) for f in sorted(glob.glob(p('src/js/*.js'))))
loader = read(p('src/loader.js'))


def put(s, old, new):
    if s.count(old) != 1:
        sys.exit(f'build: expected {old!r} once, found it {s.count(old)} times')
    return s.replace(old, new)


loader = put(loader, '/*@list*/{}/*list@*/', json.dumps(files, separators=(',', ':')))
page = put(put(read(p('src/page.html')), '<!--@css-->', '<style>\n' + css + '</style>'), '<!--@loader-->', loader)
if release:
    js = put(js, 'const DEV_BUILD=true;', 'const DEV_BUILD=false;')
out = p('dist-artifact') if artifact else p('dist') if release else here
if out != here:
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    extra = [f for f in glob.glob(p('vendor', '**'), recursive=True) if os.path.isfile(f)] + glob.glob(p('fonts', '*.txt')) + glob.glob(p('sounds', 'LICENSE*'))
    for f in [p(v[0]) for v in files.values() if len(v) == 2] + fonts + extra:
        t = os.path.join(out, rel(f))
        os.makedirs(os.path.dirname(t), exist_ok=True)
        shutil.copyfile(f, t)
for name, s in (('index.html', page), ('game.js', js), *((k, json.dumps(v, separators=(',', ':'))) for k, v in packs.items())):
    os.makedirs(os.path.dirname(os.path.join(out, name)), exist_ok=True)
    with open(os.path.join(out, name), 'w', encoding='utf-8') as f:
        f.write(s)
made = [os.path.join(d, f) for d, _, fs in os.walk(out) for f in fs] if out != here else \
    [p('index.html'), p('game.js')] + [p(v[0]) for v in files.values()] + fonts + glob.glob(p('vendor', '**', '*.js'), recursive=True)
print(f'{"release" if release else "test"} build in {os.path.relpath(out)}/ ({len(js.splitlines())} lines of game code); '
      f'the whole game: {sum(map(os.path.getsize, made)) / 1048576:.1f} MiB in {len(made)} files')
if artifact and (len(made) > 256 or max(map(os.path.getsize, made)) > 15 * 1048576):
    sys.exit('build: too much for one publish (at most 256 files); pack more')
