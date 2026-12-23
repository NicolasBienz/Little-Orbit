#!/usr/bin/env python3
"""Glue src/ back into the single playable index.html.

  src/page.html      page markup, with @css / @models / @js markers
  src/css/*.css      styles (joined in name order)
  src/js/*.js        game code, joined in name order into one module (they share one scope)
  models/*.glb       3D models, embedded as base64 (order from models/ORDER)
  fonts/*.woff2      fonts (variable weight), embedded as @font-face with the file's name as the family (Fredoka: OFL)
  images/*.webp      pictures (playstyle badges ps_*, skill pictures pk_*), embedded as base64 <script id="img-NAME"> (imgUri in 12zs)
  models/far/*.bin   whole worlds as seen from far away, packed (13ok, tools/far), embedded as <script id="far-NAME">
  sounds/*.mp3       sound effects, embedded as base64 <script id="snd-NAME"> (see sounds/README.md)
"""
import base64, glob, os
here = os.path.dirname(os.path.abspath(__file__))
p = lambda *a: os.path.join(here, *a)
page = open(p('src/page.html')).read()
fonts = ''.join('@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-weight:300 700;font-display:block}\n'
                % (os.path.basename(f)[:-6], base64.b64encode(open(f, 'rb').read()).decode()) for f in sorted(glob.glob(p('fonts', '*.woff2'))))
css = fonts + ''.join(open(f).read() for f in sorted(glob.glob(p('src/css/*.css'))))
js = ''.join(open(f).read() for f in sorted(glob.glob(p('src/js/*.js'))))
order = [n for n in open(p('models/ORDER')).read().split() if n]
models = '\n'.join(f'<script type="application/octet-stream" id="model-{n}">'
                   + base64.b64encode(open(p('models', n + '.glb'), 'rb').read()).decode() + '</script>' for n in order)
sounds = '\n'.join(f'<script type="application/octet-stream" id="snd-{os.path.basename(f)[:-4]}">'
                   + base64.b64encode(open(f, 'rb').read()).decode() + '</script>' for f in sorted(glob.glob(p('sounds', '*.mp3'))))
images = '\n'.join(f'<script type="application/octet-stream" id="img-{os.path.basename(f)[:-5]}">'
                   + base64.b64encode(open(f, 'rb').read()).decode() + '</script>' for f in sorted(glob.glob(p('images', '*.webp'))))
far = '\n'.join(f'<script type="application/octet-stream" id="far-{os.path.basename(f)[:-4]}">'
                + base64.b64encode(open(f, 'rb').read()).decode() + '</script>' for f in sorted(glob.glob(p('models', 'far', '*.bin'))))
models += '\n' + sounds + '\n' + images + '\n' + far
out = page.replace('<!--@css-->', '<style>\n' + css + '</style>').replace('<!--@models-->', models).replace('<!--@js-->', js.rstrip('\n'))
open(p('index.html'), 'w').write(out)
print(f'index.html: {len(out)//1024} KB  ({len(js.splitlines())} lines of game code)')
