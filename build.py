#!/usr/bin/env python3
"""Build the game from src/.

  python3 build.py             the test build, here in the repo: index.html + game.js (endless credits, everything unlocked)
  python3 build.py --release   the game for players, in dist/: the same with every file it needs, ready to upload or wrap in an app

  python3 build.py --artifact  what goes on claude.ai, in dist-artifact/: the test build with models, pictures and sounds in packs (packs/*.json; the biggest pictures and sounds as they are: OWN), as .glb files
                               aren't served there. With --release as well: the same

  src/page.html      page markup, with @css / @loader markers     -> index.html
  src/css/*.css      styles (joined in name order)                -> index.html
  src/loader.js      fetches the files below; their list goes in  -> index.html
  src/js/*.js        game code, joined in name order into one module (they share one scope) -> game.js
  models/*.glb       3D models (those listed in models/ORDER)
  models/far/*.bin   whole worlds as seen from far away, packed (13ok, tools/far)
  models/deco/*      single statues (12o2), fetched in the background
  images/*.webp      pictures (playstyle badges ps_*, skill pictures pk_*; imgUri in 12zs)
  flags/*.png        pictures the player can put on the flag (13zx-flag, flags/README.md) -> images/fs_*.webp
  paintings/*        the player's paintings (12q, paintings/README.md), always made square -> images/pn_*.webp
  sounds/*.mp3       sound effects and music (see sounds/README.md)
  fonts/             *.css is used as it is; any other *.woff2 (variable weight) becomes an @font-face named after the file
  vendor/three/      three.js r160
"""
import base64, glob, gzip, hashlib, json, os, re, shutil, struct, sys, tempfile, unicodedata
here = os.path.dirname(os.path.abspath(__file__))
p = lambda *a: os.path.join(here, *a)
read = lambda f: open(f, encoding='utf-8').read()
rel = lambda f: os.path.relpath(f, here).replace(os.sep, '/')
stem = lambda f: os.path.splitext(os.path.basename(f))[0]
release, artifact = '--release' in sys.argv[1:], '--artifact' in sys.argv[1:]
PACK = 2.5 * 1048576   # bytes of files in a pack, before they are written as text (`text`)
OWN = 178   # online the biggest pictures are files of their own, fetched one by one when they're wanted; the small ones of a group are the frames of one animated .webp (packs/p0.webp ..., `film`), as big there as here. At most 256 files in all
LONG = 200000   # a sound of this size is a file of its own too; the others of a group stand end to end in one .mp3 (packs/s0.mp3 ...), the loader cuts them out again
# when a file is needed: the first line that fits (kind/name) is its group. The groups are loaded in this order, each in packs of its own (loader.js: ASSET). Only 'start' holds up the title; what isn't named anywhere is 'home',
# so a new family of files never does. 'late' and 'floor' aren't fetched in the background at all, only when something asks for them
NEED = [('start', r'^code/|^model/(little|toon|userhands|fist|glove_|rocket_|ctree|logs)|^img/(ctree_|wd_|fl_icons$)'),
        ('play', r'^model/(ck_|roadrunner|asteroid)'),   # what Play shows first: fetched as soon as the title is up (PLAY_M in 13j)
        ('soon', r'^img/(ic_(?!at_)|ps_|ast_|pk_|wi_|dc_|ds_)|^far/(?!sea_)'),   # the opening, the title's panels, the other planets in the sky
        ('band', r'^snd/ins-'),   # the instruments (13zx-music-0): when one is near or a jukebox has a cassette
        ('hunt', r'^snd/(pm|rm|sub)-'),   # voices of one place only: on the flight there (SMP.W, 12z)
        ('late', r'^snd/music-(boss|berg)|^model/guy'), ('floor', r'^img/fl_'),
        ('maze', r'^model/(monster|redboss)'), ('store', r'^model/(iceberg|bergdeck)'), ('things', r'^model/'), ('atlantis', r'^far/sea_|^snd/atl-'), ('bolon', r'^snd/bol-'), ('home', '')]
ORDER = ['start', 'play', 'cue', 'things', 'soon', 'home', 'store', 'maze', 'bolon', 'atlantis', 'floor', 'band', 'hunt', 'late']
# the small sounds of menus and hands (CUE, src/js/10c-cues.js): a pack of their own, there before the first click
CUES = sorted({n for f in glob.glob(os.path.join(here, 'src', 'js', '*.js')) for b in re.findall(r'/\*cues\*/(.*?)/\*end\*/', open(f, encoding='utf8').read(), re.S) for v in re.findall(r"^\s*'?[\w-]+'?:'([^']*)'", b, re.M) for l in v.split(' + ') for n in l.split()[0].split('|')})
NEED.insert(2, ('cue', r'^snd/(%s)$' % '|'.join(CUES)))
need = lambda k: next(g for g, r in NEED if re.search(r, k))


def zipped(raw):
    """gzip, made as small as it gets if zopfli is there (pip install zopfli: 2 to 4% smaller, unpacked the same way and as fast). What was zipped before is kept in the temp folder."""
    try:
        import zopfli.gzip
    except ImportError:
        return gzip.compress(raw, 9, mtime=0)
    kept = os.path.join(tempfile.gettempdir(), 'little-orbit-zip', hashlib.sha1(raw).hexdigest())
    if os.path.exists(kept):
        z = open(kept, 'rb').read()
        if gzip.decompress(z) == raw:
            return z
    z = zopfli.gzip.compress(raw, numiterations=3)
    os.makedirs(os.path.dirname(kept), exist_ok=True)
    with open(f'{kept}.{os.getpid()}', 'wb') as f:
        f.write(z)
    os.replace(f.name, kept)
    return z


LETTERS = [chr(c) for c in range(32, 127) if chr(c) not in '"\\']   # what a JSON text takes as it is in one byte, and in two (none that a program may join with its neighbour)
PAIRS = [c for c in map(chr, range(0xA1, 0x800)) if unicodedata.is_normalized('NFC', c) and (unicodedata.category(c) not in ('Cc', 'Cf', 'Mn', 'Me') or c > '\u0362' and c not in '\u0653\u0654' and unicodedata.combining(c) == 230)][:10322 - len(LETTERS) ** 2]


DENSE = False   # True: packs in `text`'s denser writing (4% smaller, letters beyond ASCII). Never tried on claude.ai itself: if it changed one of those letters the game wouldn't start. False = base85, which has always worked there


def text(raw):
    """bytes as text for a JSON file, 6 bytes of text for 5 (base85: 5 for 4). A digit is two one-byte letters or one two-byte letter: 10322 of them, so three hold 40 bits. The first letter: how many bytes to leave off at the end. Undone by `bin` in loader.js"""
    if not DENSE:
        return base64.b85encode(raw).decode()
    unit = [a + b for a in LETTERS for b in LETTERS] + PAIRS
    left, n = -len(raw) % 5, len(unit)
    raw += bytes(left)
    out = [str(left)]
    for i in range(0, len(raw), 5):
        v = int.from_bytes(raw[i:i + 5], 'big')
        out += (unit[v // (n * n)], unit[v // n % n], unit[v % n])
    return ''.join(out)


def frame(raw):
    """a still .webp as one frame of an animated one: (width, height, its frame), the drawing's own data (VP8, VP8L, ALPH) byte for byte. Only a colour profile is left out: they are all sRGB, what a browser takes anyway"""
    o, parts, w, h = 12, b'', 0, 0
    while o < len(raw):
        t, n = struct.unpack('<4sI', raw[o:o + 8])
        d = raw[o + 8:o + 8 + n]
        if t in (b'ALPH', b'VP8 ', b'VP8L'):
            parts += raw[o:o + 8] + d + bytes(n & 1)
        if t == b'VP8 ':
            w, h = (v & 0x3FFF for v in struct.unpack('<HH', d[6:10]))
        elif t == b'VP8L':
            v = struct.unpack('<I', d[1:5])[0]
            w, h = (v & 0x3FFF) + 1, (v >> 14 & 0x3FFF) + 1
        elif t in (b'ANMF', b'EXIF', b'XMP '):
            sys.exit('build: a picture that moves or carries notes of its own cannot go into a reel')
        o += 8 + n + (n & 1)
    return w, h, chunk(b'ANMF', bytes(6) + u24(w - 1) + u24(h - 1) + u24(1000) + b'\x03' + parts)   # at 0,0 for a second, not mixed with the frame before, wiped after


u24 = lambda n: struct.pack('<I', n)[:3]
chunk = lambda t, d: t + struct.pack('<I', len(d)) + d + bytes(len(d) & 1)


def film(frames):
    """the frames of `frame` as one animated .webp, which any picture viewer plays; the loader (still in loader.js) takes the pictures out again"""
    w, h = max(f[0] for f in frames), max(f[1] for f in frames)
    body = b'WEBP' + chunk(b'VP8X', b'\x12\0\0\0' + u24(w - 1) + u24(h - 1)) + chunk(b'ANIM', bytes(6)) + b''.join(f[2] for f in frames)
    return chunk(b'RIFF', body)


def bare(raw):
    """a .glb without its normals, for models the game works them out for while loading (loadModel in 02, foodGet in 12v4, the light rifle in 12o2). The list of points keeps its normals, but blank: an accessor with no
    bufferView, which reads as zeros. tools/lead/artcheck.py compares the loaded shapes"""
    n = struct.unpack('<I', raw[12:16])[0]
    J, B = json.loads(raw[20:20 + n]), raw[28 + n:]
    acc, views = J['accessors'], J['bufferViews']
    nor = {q['attributes']['NORMAL'] for m in J['meshes'] for q in m['primitives'] if 'NORMAL' in q['attributes']}
    if any(q.get('targets') for m in J['meshes'] for q in m['primitives']):
        return raw
    drop = {acc[i].get('bufferView') for i in nor} - {a.get('bufferView') for i, a in enumerate(acc) if i not in nor} - {None}
    for i in nor:
        if acc[i].get('bufferView') in drop:
            for k in ('bufferView', 'byteOffset', 'min', 'max'):
                acc[i].pop(k, None)
    out, new, kept = bytearray(), {}, []
    for i, v in enumerate(views):
        if i in drop:
            continue
        e = v.get('extensions', {}).get('EXT_meshopt_compression', v)
        if e['buffer'] == 0:
            at = e.get('byteOffset', 0)
            e['byteOffset'] = len(out)
            out += B[at:at + e['byteLength']] + bytes(-e['byteLength'] % 4)
        new[i] = len(kept)
        kept.append(v)
    J['bufferViews'] = kept
    J['buffers'][0]['byteLength'] = len(out)
    for a in acc + J.get('images', []):
        if 'bufferView' in a:
            a['bufferView'] = new[a['bufferView']]
    if any('sparse' in a for a in acc):
        return raw
    j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode()
    j += b' ' * (-len(j) % 4)
    return struct.pack('<4sIIII', b'glTF', 2, 28 + len(j) + len(out), len(j), 0x4E4F534A) + j + struct.pack('<II', len(out), 0x004E4942) + bytes(out)


def cut_out(im, holes):
    """a picture with no see-through part, on one plain colour: that colour goes, from the edges inwards. holes (flags/holes.json: {"name": [[x, y], ...]}) = points in closed-in bits of background (between legs), which go too"""
    if im.getchannel('A').getextrema()[0] < 250:
        return im
    W, H = im.size
    px, bg = im.load(), im.getpixel((0, 0))[:3]
    near = lambda c: max(abs(c[i] - bg[i]) for i in range(3))
    if any(near(px[x, y]) > 10 for x, y in ((W - 1, 0), (0, H - 1), (W - 1, H - 1))):
        return im
    todo = [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)] + [tuple(q) for q in holes]
    out = set()
    while todo:
        x, y = todo.pop()
        if (x, y) in out or not (0 <= x < W and 0 <= y < H) or near(px[x, y]) > 24:
            continue
        out.add((x, y))
        todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    full = max(max(b, 255 - b) for b in bg)
    rim = {(x + i, y + j) for x, y in out for i in (-2, -1, 0, 1, 2) for j in (-2, -1, 0, 1, 2) if 0 <= x + i < W and 0 <= y + j < H} - out
    soft = {q: near(px[q]) / full for q in rim}   # the smooth edge: how much of the drawing is in the pixel, and the background taken out of its colour
    for (x, y), a in soft.items():
        if a < .97 and any((x + i, y + j) in out for i in (-1, 0, 1) for j in (-1, 0, 1)):
            c = px[x, y]
            px[x, y] = (*(max(0, min(255, round((c[i] - bg[i] * (1 - a)) / max(a, .02)))) for i in range(3)), round(255 * a))
    for q in out:
        px[q] = (*bg, 0)
    return im


def flag_pictures():
    """flags/*.png -> images/fs_<name>.webp: empty edges cut off, at most 900 px. Only the new or changed ones; those whose png is gone are removed"""
    want = {}
    for f in sorted(glob.glob(p('flags', '*.[pP][nN][gG]'))):
        want['fs_' + (re.sub(r'[^a-z0-9]+', '-', stem(f).lower()).strip('-') or 'picture')] = f
    seen = p('flags', 'built.json')
    old = json.loads(read(seen)) if os.path.exists(seen) else {}
    holes = json.loads(read(p('flags', 'holes.json'))) if os.path.exists(p('flags', 'holes.json')) else {}
    now = {n: hashlib.sha256(open(f, 'rb').read() + (json.dumps(holes[n[3:]]).encode() if n[3:] in holes else b'')).hexdigest()[:16] for n, f in want.items()}
    for n in set(old) - set(now):
        if os.path.exists(p('images', n + '.webp')):
            os.remove(p('images', n + '.webp'))
    for n, f in list(want.items()):
        if old.get(n) == now[n] and os.path.exists(p('images', n + '.webp')):
            continue
        try:
            from PIL import Image
            im = Image.open(f).convert('RGBA')
            im = cut_out(im, holes.get(n[3:], []))
            box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
            im = im.crop(box) if box else im
            im.thumbnail((900, 900), Image.LANCZOS)
            im.save(p('images', n + '.webp'), quality=86, method=6)
        except Exception as e:
            print(f'build: flag picture {rel(f)} left out: {e}')
            now.pop(n)
    if now != old:
        with open(seen, 'w') as f:
            json.dump(now, f, indent=1, sort_keys=True)


def painting_pictures():
    """paintings/*.jpg|png|webp -> images/pn_<name>.webp. Every painting is square (the user's rule): the middle is cut out, or the part paintings/crop.json names ({"name": [x, y, side]}, in the picture's own pixels)"""
    want = {}
    for f in sorted(glob.glob(p('paintings', '*'))):
        if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
            want['pn_' + (re.sub(r'[^a-z0-9]+', '_', stem(f).lower()).strip('_') or 'picture')] = f
    seen = p('paintings', 'built.json')
    old = json.loads(read(seen)) if os.path.exists(seen) else {}
    crop = json.loads(read(p('paintings', 'crop.json'))) if os.path.exists(p('paintings', 'crop.json')) else {}
    part = lambda n: crop.get(stem(want[n])) or crop.get(n[3:])
    now = {n: hashlib.sha256(open(f, 'rb').read() + json.dumps(part(n)).encode()).hexdigest()[:16] for n, f in want.items()}
    for n in set(old) - set(now):
        if os.path.exists(p('images', n + '.webp')):
            os.remove(p('images', n + '.webp'))
    for n, f in list(want.items()):
        if old.get(n) == now[n] and os.path.exists(p('images', n + '.webp')):
            continue
        try:
            from PIL import Image, ImageFilter, ImageOps
            im = ImageOps.exif_transpose(Image.open(f)).convert('RGBA')
            im = Image.alpha_composite(Image.new('RGBA', im.size, (244, 238, 224, 255)), im).convert('RGB')
            w, h = im.size
            x, y, side = part(n) or ((w - min(w, h)) // 2, (h - min(w, h)) // 2, min(w, h))
            side = min(side, w - x, h - y)
            im = im.crop((x, y, x + side, y + side))
            size = 640 if side >= 640 else 512   # a small one is made bigger here: smoother than the graphics card does it
            im = im.resize((size, size), Image.LANCZOS)
            if side < 400:
                im = im.filter(ImageFilter.UnsharpMask(1.6, 60, 2))
            im.save(p('images', n + '.webp'), quality=84, method=6)
        except Exception as e:
            print(f'build: painting {rel(f)} left out: {e}')
            now.pop(n)
    if now != old:
        with open(seen, 'w') as f:
            json.dump(now, f, indent=1, sort_keys=True)


WORDS = {'return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'instanceof', 'else', 'do', 'yield', 'await'}


def slim(s):
    """the code without its comments, for the copies that go online: a line stays on its line, so an error's line number still fits. tools/check_slim.mjs compares the two, piece by piece"""
    out, i, n, last, deep = [], 0, len(s), '', []   # last: the last thing that wasn't space, to tell a pattern /x/ from a division; deep: open braces, None where a `${ began
    token = re.compile(r'[A-Za-z_$\u00a1-\uffff][\w$\u00a1-\uffff]*|\d[\w.]*|\s+|.', re.S)
    pattern = re.compile(r'/(?:[^/\\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*')
    text = {q: re.compile(q + r'(?:[^\\%s]|\\.)*' % q + q, re.S) for q in '\'"'}

    def template(i):   # from just after ` or } to just after the next ` or ${
        j = i
        while s[j] != '`' and s[j:j + 2] != '${':
            j += 2 if s[j] == '\\' else 1
        return (j + 1, False) if s[j] == '`' else (j + 2, True)
    while i < n:
        c = s[i]
        if c == '/' and s[i + 1] == '/':
            i = s.find('\n', i)
            if i < 0:
                break
            while out and out[-1].isspace() and '\n' not in out[-1]:
                out.pop()
            continue
        if c == '/' and s[i + 1] == '*':
            j = s.index('*/', i) + 2
            lines = s.count('\n', i, j)
            out.append('\n' * lines if lines else ' ' if (out and (out[-1][-1:].isalnum() or out[-1][-1:] in '_$+-/')) else '')
            i = j
            continue
        if c in text:
            m = text[c].match(s, i)
            i, last = m.end(), 'x'
            out.append(m.group())
            continue
        if c == '`' or (c == '}' and deep and deep[-1] is None):
            if c == '}':
                deep.pop()
            j, more = template(i + 1)
            if more:
                deep.append(None)
            out.append(s[i:j])
            i, last = j, '(' if more else 'x'
            continue
        if c == '/' and (not last or last in WORDS or not (last[-1].isalnum() or last[-1] in '_$)]}')):
            m = pattern.match(s, i)
            if m:
                out.append(m.group())
                i, last = m.end(), 'x'
                continue
        m = token.match(s, i)
        t = m.group()
        i = m.end()
        if t == '{':
            deep.append('{')
        elif t == '}' and deep:
            deep.pop()
        out.append(t)
        if not t.isspace():
            last = t
    return ''.join(out)


flag_pictures()
painting_pictures()
models = [p('models', n + '.glb') for n in read(p('models/ORDER')).split()]
files = {}
for kind, fs in (('model', models), ('img', glob.glob(p('images', '*.webp'))), ('far', glob.glob(p('models', 'far', '*.bin'))), ('food', glob.glob(p('models', 'food', '*.glb'))), ('deco', glob.glob(p('models', 'deco', '*'))), ('snd', glob.glob(p('sounds', '*.mp3')))):
    for f in fs if kind == 'model' else sorted(fs):
        files[f'{kind}/{stem(f)}'] = [rel(f), os.path.getsize(f)]

packs = {}
if artifact:
    n = size = 0
    last = None
    own = set(sorted((k for k in files if files[k][0].endswith('.webp')), key=lambda k: (-files[k][1], k))[:OWN]) | {k for k in files if files[k][0].endswith('.mp3') and files[k][1] >= LONG}
    reels, films = {}, {}
    for k, (f, b) in sorted(files.items(), key=lambda e: ORDER.index(need(e[0]))):
        if k in own:
            continue
        kind = need(k)
        raw = open(p(f), 'rb').read()
        if f.endswith('.mp3'):
            m = next((m for m, r in reels.items() if r[0] == kind and len(r[1]) + b <= PACK), None)
            if not m:
                m = f'packs/s{len(reels)}.mp3'
                reels[m] = [kind, bytearray()]
            files[k] = [m, b, 3, len(reels[m][1])]
            reels[m][1] += raw
            continue
        if f.endswith('.webp'):   # small pictures: the frames of one animated .webp (as text they'd be a quarter bigger)
            m = next((m for m, r in films.items() if r[0] == kind and sum(len(q[2]) for q in r[1]) + b <= (PACK / 3 if kind == 'floor' else PACK)), None)
            if not m:
                m = f'packs/p{len(films)}.webp'
                films[m] = [kind, []]
            q = frame(raw)
            files[k] = [m, len(q[2]) - 24 + 12 + (18 if q[2][24:28] == b'ALPH' else 0), 4, len(films[m][1])]   # its size as a .webp of its own again
            films[m][1].append(q)
            continue
        z = f.endswith('.glb')   # models get a quarter smaller; loader.js unzips them
        if z:
            if k.startswith(('model/', 'food/')) or k in ('deco/hlrifle_lite', 'deco/chicken'):
                raw = bare(raw)
                b = len(raw)
            raw = zipped(raw)
        zb = len(raw)
        if last and (kind != last or size + zb > (PACK / 3 if kind == 'floor' else PACK)):
            n, size = n + 1, 0
        last, size, name = kind, size + zb, f'packs/{n}.json'
        packs.setdefault(name, {})[k] = text(raw)
        files[k] = [name, b, 2 if z else 1]

if artifact:
    reels.update({m: [r[0], film(r[1])] for m, r in films.items()})

fontcss = ''.join(read(f) for f in sorted(glob.glob(p('fonts', '*.css'))))
fonts = sorted(glob.glob(p('fonts', '*.woff2')))
for f in fonts:
    if rel(f) not in fontcss:
        fontcss += '@font-face{font-family:"%s";src:url(%s) format("woff2");font-weight:300 700;font-display:block}\n' % (stem(f), rel(f))
css = fontcss + ''.join(read(f) for f in sorted(glob.glob(p('src/css/*.css'))))
js = ''.join(read(f) for f in sorted(glob.glob(p('src/js/*.js'))))
js = js.replace("V:'@build'", "V:'%s'" % hashlib.sha1(js.encode()).hexdigest()[:12], 1)   # friends: only equal versions play together (13zy-co-1core); the same in every build
if release or artifact:
    js = slim(js)
if artifact:   # the code is a third as big in a pack; ASSET.code (loader.js) runs it
    raw = js.encode()
    packs['packs/code.json'] = {'code/game': text(zipped(raw))}
    files['code/game'] = ['packs/code.json', len(raw), 2]
loader = read(p('src/loader.js'))


def put(s, old, new):
    if s.count(old) != 1:
        sys.exit(f'build: expected {old!r} once, found it {s.count(old)} times')
    return s.replace(old, new)


loader = put(loader, '/*@list*/{}/*list@*/', json.dumps(files, separators=(',', ':')))
loader = put(loader, '/*@need*/[]/*need@*/', json.dumps([NEED, ORDER], separators=(',', ':')))
P = [ord(c) for c in PAIRS]   # in the page as [from, how many, ...]
runs = [i for i in range(len(P)) if not i or P[i] != P[i - 1] + 1] + [len(P)]
loader = put(loader, '/*@pairs*/[]/*pairs@*/', json.dumps([x for i, j in zip(runs, runs[1:]) for x in (P[i], j - i)] if artifact and DENSE else [], separators=(',', ':')))
packs = {k: json.dumps(v, separators=(',', ':'), ensure_ascii=False) for k, v in packs.items()}
loader = put(loader, '/*@sizes*/{}/*sizes@*/', json.dumps({**{k: len(v.encode()) for k, v in packs.items()}, **({k: len(r[1]) for k, r in reels.items()} if artifact else {})}, separators=(',', ':')))
page = put(put(read(p('src/page.html')), '<!--@css-->', '<style>\n' + css + '</style>'), '<!--@loader-->', loader)
out = p('dist-artifact') if artifact else p('dist') if release else here
if out != here:
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    extra = [f for f in glob.glob(p('vendor', '**'), recursive=True) if os.path.isfile(f)] + glob.glob(p('fonts', '*.txt')) + glob.glob(p('sounds', 'LICENSE*'))
    for f in [p(v[0]) for v in files.values() if len(v) == 2] + fonts + extra:
        t = os.path.join(out, rel(f))
        os.makedirs(os.path.dirname(t), exist_ok=True)
        shutil.copyfile(f, t)
    os.replace(os.path.join(out, 'vendor/three/three.module.min.js'), os.path.join(out, 'vendor/three/three.module.js'))   # three.js' own small build of the same version
for name, s in (('index.html', page.replace('<link rel="modulepreload" href="./game.js">\n', '') if artifact else page), *(() if artifact else (('game.js', js),)), *packs.items()):
    os.makedirs(os.path.dirname(os.path.join(out, name)), exist_ok=True)
    with open(os.path.join(out, name), 'w', encoding='utf-8') as f:
        f.write(s)
for name, r in (reels.items() if artifact else ()):
    with open(os.path.join(out, name), 'wb') as f:
        f.write(r[1])
made = [os.path.join(d, f) for d, _, fs in os.walk(out) for f in fs] if out != here else \
    [p('index.html'), p('game.js')] + [p(v[0]) for v in files.values()] + fonts + glob.glob(p('vendor', '**', '*.js'), recursive=True)
print(f'{"release" if release else "test"} build in {os.path.relpath(out)}/ ({len(js.splitlines())} lines of game code); '
      f'the whole game: {sum(map(os.path.getsize, made)) / 1048576:.1f} MiB in {len(made)} files')
if artifact and (len(made) > 256 or max(map(os.path.getsize, made)) > 15 * 1048576):
    sys.exit('build: too much for one publish (at most 256 files); pack more')
