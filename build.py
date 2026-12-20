#!/usr/bin/env python3
"""Glue src/ back into the single playable index.html.

  src/page.html      page markup, with @css / @models / @js markers
  src/css/*.css      styles (joined in name order)
  src/js/*.js        game code, joined in name order into one module (they share one scope)
  models/*.glb       3D models, embedded as base64 (order from models/ORDER)
  sounds/*.mp3       sound effects, embedded as base64 <script id="snd-NAME"> (see sounds/README.md)
"""
import base64, glob, os
here = os.path.dirname(os.path.abspath(__file__))
p = lambda *a: os.path.join(here, *a)
page = open(p('src/page.html')).read()
css = ''.join(open(f).read() for f in sorted(glob.glob(p('src/css/*.css'))))
js = ''.join(open(f).read() for f in sorted(glob.glob(p('src/js/*.js'))))
order = [n for n in open(p('models/ORDER')).read().split() if n]
models = '\n'.join(f'<script type="application/octet-stream" id="model-{n}">'
                   + base64.b64encode(open(p('models', n + '.glb'), 'rb').read()).decode() + '</script>' for n in order)
sounds = '\n'.join(f'<script type="application/octet-stream" id="snd-{os.path.basename(f)[:-4]}">'
                   + base64.b64encode(open(f, 'rb').read()).decode() + '</script>' for f in sorted(glob.glob(p('sounds', '*.mp3'))))
models += '\n' + sounds
out = page.replace('<!--@css-->', '<style>\n' + css + '</style>').replace('<!--@models-->', models).replace('<!--@js-->', js.rstrip('\n'))
open(p('index.html'), 'w').write(out)
print(f'index.html: {len(out)//1024} KB  ({len(js.splitlines())} lines of game code)')
