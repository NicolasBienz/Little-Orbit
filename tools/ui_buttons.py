#!/usr/bin/env python3
"""Writes src/css/z-buttons.css: the cartoon space buttons of the title screen and the Esc menu.

The small icons are SVGs turned into data URIs here (edit them below, then run this and build.py).
The title screen's big icons are inline SVG in src/page.html (.tiNav).
"""
import math, os, urllib.parse

K = '#14112b'          # ink
here = os.path.dirname(os.path.abspath(__file__))


def uri(body, vb='-12 -12 24 24'):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><g stroke="{K}" stroke-width="2.2" '
           f'stroke-linejoin="round" stroke-linecap="round">{body}</g></svg>')
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe=' =:/-.,') + '")'


def gear(r1, r2, n, cx=0, cy=0):
    pts = []
    for i in range(n * 4):
        a = (i / (n * 4)) * 2 * math.pi - math.pi / 2
        r = r2 if (i % 4) in (1, 2) else r1
        pts.append(f'{cx + r * math.cos(a):.2f} {cy + r * math.sin(a):.2f}')
    return 'M' + ' L'.join(pts) + 'Z'


def gear6(r1, r2, n=6):
    pts = []
    for i in range(n * 4):
        a = (i + .5) / (n * 4) * 2 * math.pi
        r = r2 if (i % 4) in (1, 2) else r1
        pts.append(f'{r * math.cos(a):.2f} {r * math.sin(a):.2f}')
    return 'M' + ' L'.join(pts) + 'Z'


def star(ro, ri, dy=0):
    p = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        r = ro if i % 2 == 0 else ri
        p.append(f'{r * math.cos(a):.2f} {r * math.sin(a) + dy:.2f}')
    return 'M' + ' L'.join(p) + 'Z'


# Minimal cartoon icons: a flat fill, one bold ink outline, nothing else.
ICON = {
    'diary': '<rect x="-7" y="-9" width="14" height="18" rx="2.5" fill="#ff6fcf"/><path d="M-3 -9 V9" fill="none"/>',
    'home': '<g transform="rotate(-20)"><ellipse rx="10.5" ry="3.2" fill="none"/></g><circle r="6" fill="#a99cff"/>'
            '<g transform="rotate(-20)"><path d="M-10.5 0 A10.5 3.2 0 0 0 10.5 0" fill="none"/></g>',
    'unstuck': '<path d="M0 -10 L8 -1 H3 V9 H-3 V-1 H-8Z" fill="#7ee06a"/>',
    'play': '<path d="M-5 -8 L8 0 L-5 8Z" fill="#fff"/>',
    'back': '<path d="M9 -3 H0 V-8 L-9 0 L0 8 V3 H9Z" fill="#fff"/>',
    'gear': f'<path d="{gear6(6.5, 9.5)}" fill="#fff"/><circle r="2.8" fill="#26245e"/>',
    'pad': '<path d="M-6 -5 H6 Q10.5 -5 10.5 2 Q10.5 7.5 7 7.5 Q5 7.5 3.4 4 H-3.4 Q-5 7.5 -7 7.5 Q-10.5 7.5 -10.5 2 Q-10.5 -5 -6 -5Z" fill="#ffd24a"/><path d="M-7.4 -.4 H-3 M-5.2 -2.6 V1.8 M4 -1.6 H4.1 M7 .8 H7.1" fill="none" stroke-width="2.3"/>',
    'pic': '<rect x="-10" y="-8" width="20" height="14" rx="2.5" fill="#7ee06a"/><path d="M-7 3 L-2 -3 L1.5 1 L4 -1.5 L7 3" fill="none"/><path d="M-4 9.5 H4" fill="none"/>',
    'spk': '<path d="M-9.5 -3.5 H-5.5 L0 -8 V8 L-5.5 3.5 H-9.5Z" fill="#ff8fd0"/><path d="M3.6 -4 Q6 0 3.6 4 M6.8 -7 Q11 0 6.8 7" fill="none"/>',
    'keys': '<rect x="-10" y="-6.5" width="20" height="13" rx="3" fill="#fff"/><path d="M-5 -2 H-4.9 M0 -2 H.1 M5 -2 H5.1 M-4 2.5 H4" fill="none" stroke-width="2.4"/>',
    'help': '<circle r="9.5" fill="#ffd24a"/><path d="M-3 -2.5 Q-3 -6 0 -6 Q3 -6 3 -3 Q3 -1 0 0 V1.5" fill="none" stroke-width="2.4"/>'
            '<circle cy="5" r=".4" fill="none" stroke-width="2.6"/>',
}

# Title screen icons (inline SVG, viewBox -24 -24 48 48); the badge behind them is the button's --ac colour.
TI = 'stroke="%s" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"' % K
TITLE_ICON = {
    'tiPlay': ('go', 'Play', f'<g {TI}><g class="rk"><g transform="rotate(45)">'
               '<path class="fl" d="M-3.5 11 Q0 21 3.5 11Z" fill="#ffd24a"/>'
               '<path d="M-5 3 L-11 12 H-4 Z M5 3 L11 12 H4 Z" fill="#fff"/>'
               '<path d="M0 -17 C8 -10 8 3 5 11 H-5 C-8 3 -8 -10 0 -17Z" fill="#fff"/>'
               '<circle cy="-3" r="3.6" fill="currentColor"/></g></g></g>'),
    'tiCre': ('', 'Creative', f'<g {TI}><path d="M0 -17 L15 -9 V8 L0 17 L-15 8 V-9Z" fill="#fff"/><path d="M-15 -9 L0 -1 L15 -9 M0 -1 V17" fill="none"/>'
              '<path d="M0 -17 L15 -9 L0 -1 L-15 -9Z" fill="currentColor"/></g>'),
    'tiSet': ('', 'Settings', f'<g {TI}><g class="gr"><path d="{gear6(11, 16)}" fill="#fff"/><circle r="5" fill="currentColor"/></g></g>'),
    'tiChar': ('', 'Customization', f'<g {TI}><circle r="14" fill="#fff"/>'
               f'<ellipse cx="-5" cy="-2" rx="2" ry="3.4" fill="{K}" stroke="none"/><ellipse cx="5" cy="-2" rx="2" ry="3.4" fill="{K}" stroke="none"/>'
               '<path d="M-5.5 5 Q0 10 5.5 5" fill="none"/></g>'),
    'tiCred': ('', 'Credits', f'<g {TI}><path d="{star(17, 7.6, 1.5)}" fill="#fff"/></g>'),
    'tiQuit': ('', 'Quit', f'<g {TI}><rect x="-15" y="-15" width="16" height="30" rx="2" fill="#fff"/>'
               '<path d="M-5 0 H16 M10 -6 L16 0 L10 6" fill="none"/></g>'),
}
nav = '<nav class="tiNav" aria-label="Main menu">' + ''.join(
    f'<button id="{i}"' + (f' class="{c}"' if c else '') + f'><i class="tbShine"></i><span class="tbIco">'
    f'<svg viewBox="-24 -24 48 48" aria-hidden="true">{svg}</svg></span><span class="tbTxt">{t}</span></button>'
    for i, (c, t, svg) in TITLE_ICON.items()) + '</nav>'
pg = os.path.join(here, '..', 'src', 'page.html')
html = open(pg).read()
i0 = html.index('<nav class="tiNav"'); i1 = html.index('</nav>', i0) + 6
open(pg, 'w').write(html[:i0] + nav + html[i1:])

css = f"""/* Cartoon space buttons (generated by tools/ui_buttons.py: edit it, not this file) */
:root{{--ink2:{K};--cartoon:"Fredoka","Baloo 2","Arial Rounded MT Bold",system-ui,sans-serif}}

/* ---- title screen ---- */
.tiNav{{gap:14px;padding:4px 0 10px;align-items:stretch;width:max-content;zoom:.75}}
.tiNav button{{--ac:#19f0ff;position:relative;display:flex;align-items:center;gap:14px;min-width:320px;min-height:60px;margin:0;padding:6px 28px 6px 8px;
  text-align:left;font-family:var(--cartoon);font-size:23px;font-weight:600;letter-spacing:.01em;color:#fff;text-shadow:0 2px 0 {K};
  background:
    radial-gradient(1.3px 1.3px at 18% 28%,#fff 60%,transparent 70%),radial-gradient(1px 1px at 47% 74%,#fff 60%,transparent 70%),
    radial-gradient(1.4px 1.4px at 63% 22%,#cfe9ff 60%,transparent 70%),radial-gradient(1px 1px at 78% 66%,#fff 60%,transparent 70%),
    radial-gradient(1px 1px at 33% 58%,#ffd9f4 60%,transparent 70%),radial-gradient(1.2px 1.2px at 90% 35%,#fff 60%,transparent 70%),
    radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--ac) 26%,transparent),transparent 60%),
    linear-gradient(180deg,#30337a,#1b1a4a 55%,#110f30);
  border:3px solid {K};border-radius:22px;
  box-shadow:0 6px 0 {K},0 10px 18px rgba(0,0,0,.35),inset 0 -5px 0 rgba(0,0,0,.28),inset 0 2px 0 rgba(255,255,255,.16);
  transform:translateY(0) rotate(0);transition:transform .16s cubic-bezier(.3,1.8,.5,1),box-shadow .16s,filter .16s;
  animation:tbIn .55s cubic-bezier(.3,1.6,.5,1) both}}
.tiNav button:nth-child(1){{animation-delay:.05s}}.tiNav button:nth-child(2){{animation-delay:.12s}}.tiNav button:nth-child(3){{animation-delay:.19s}}
.tiNav button:nth-child(4){{animation-delay:.26s}}.tiNav button:nth-child(5){{animation-delay:.33s}}.tiNav button:nth-child(6){{animation-delay:.4s}}
@keyframes tbIn{{from{{opacity:0;transform:translateX(-40px) scale(.9)}}to{{opacity:1;transform:none}}}}
#tiCre{{--ac:#7ee06a}}#tiSet{{--ac:#19f0ff}}#tiChar{{--ac:#ff6fcf}}#tiCred{{--ac:#ffd24a}}#tiQuit{{--ac:#ff7a6b}}
/* shine streak */
.tiNav .tbShine{{position:absolute;left:66px;right:30%;top:5px;height:7px;border-radius:9px;background:rgba(255,255,255,.18);pointer-events:none}}
/* the round porthole badge holding the icon */
.tiNav .tbIco{{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:50%;border:3px solid {K};
  background:var(--ac);color:var(--ac);box-shadow:0 2px 0 {K}}}
.tiNav .tbIco svg{{width:40px;height:40px;overflow:visible;transition:transform .2s}}
.tiNav .tbTxt{{position:relative}}
.tiNav button:hover,.tiNav button:focus-visible{{outline:none;transform:translateY(-3px) rotate(-1deg);
  box-shadow:0 9px 0 {K},0 16px 24px rgba(0,0,0,.4),0 0 0 3px color-mix(in srgb,var(--ac) 70%,transparent),inset 0 -5px 0 rgba(0,0,0,.28),inset 0 2px 0 rgba(255,255,255,.16)}}
.tiNav button:hover .tbIco svg,.tiNav button:focus-visible .tbIco svg{{animation:tbWig .5s ease-in-out}}
.tiNav button:active{{transform:translateY(4px);box-shadow:0 2px 0 {K},0 4px 8px rgba(0,0,0,.3),inset 0 -3px 0 rgba(0,0,0,.28),inset 0 2px 0 rgba(255,255,255,.16);transition-duration:.05s}}
@keyframes tbWig{{0%{{transform:rotate(0)}}25%{{transform:rotate(-14deg) scale(1.08)}}55%{{transform:rotate(10deg) scale(1.08)}}80%{{transform:rotate(-4deg)}}100%{{transform:rotate(0)}}}}
#tiSet:hover .tbIco svg .gr,#tiSet:focus-visible .tbIco svg .gr{{animation:tbSpin 1.2s linear infinite}}
#tiSet .gr{{transform-box:fill-box;transform-origin:center}}
@keyframes tbSpin{{to{{transform:rotate(360deg)}}}}
/* Play: the big yellow launch button */
.tiNav button.go{{--ac:#ff4d5e;min-width:340px;min-height:70px;font-size:28px;font-weight:700;color:{K};text-shadow:0 2px 0 rgba(255,255,255,.55);
  background:radial-gradient(circle,rgba(255,255,255,.28) 1.1px,transparent 1.7px) 0 0/8px 8px,
    linear-gradient(180deg,#fff0a0,#ffd24a 38%,#ffb020 78%,#ff9a1c)}}
.tiNav button.go .tbShine{{background:rgba(255,255,255,.55)}}
.tiNav button.go .tbIco{{width:54px;height:54px}}.tiNav button.go .tbIco svg{{width:45px;height:45px}}
.tiNav .rk{{animation:tbBob 2.2s ease-in-out infinite;transform-origin:center}}
.tiNav .fl{{transform-box:fill-box;transform-origin:50% 0;animation:tbFl .18s steps(2) infinite}}
.tiNav button.go:hover .fl,.tiNav button.go:focus-visible .fl{{animation-duration:.09s;scale:1.5}}
.tiNav button.go:hover .rk,.tiNav button.go:focus-visible .rk{{animation:tbShake .12s linear infinite}}
@keyframes tbBob{{0%,100%{{translate:0 0}}50%{{translate:1.5px -1.5px}}}}
@keyframes tbFl{{0%{{scale:1 1}}100%{{scale:.85 1.25}}}}
@keyframes tbShake{{0%{{translate:.8px -.8px}}50%{{translate:-.8px .6px}}100%{{translate:.6px .8px}}}}
#tiQuit .tbTxt{{opacity:.92}}
/* credits close */
#tiCredX{{font-family:var(--cartoon);font-weight:600;font-size:16px;color:#fff;background:linear-gradient(180deg,#30337a,#151439);border:3px solid {K};border-radius:14px;
  box-shadow:0 4px 0 {K};padding:8px 18px}}

/* ---- Esc menu ---- */
#menu{{border:3px solid {K};border-radius:20px;box-shadow:0 0 0 2px rgba(25,240,255,.35) inset,0 8px 0 rgba(0,0,0,.45),0 20px 40px rgba(0,0,0,.4);
  background:radial-gradient(1px 1px at 12% 8%,rgba(255,255,255,.7) 60%,transparent 70%),radial-gradient(1px 1px at 84% 14%,rgba(255,255,255,.6) 60%,transparent 70%),
    radial-gradient(1.2px 1.2px at 64% 4%,rgba(207,233,255,.7) 60%,transparent 70%),linear-gradient(180deg,rgba(28,28,72,.94),rgba(11,10,32,.94) 40%)}}
#menu h2{{font-family:var(--cartoon);font-weight:700;font-size:26px;color:#ffd24a;-webkit-text-stroke:5px {K};paint-order:stroke fill;letter-spacing:.02em;
  transform:rotate(-3deg);filter:drop-shadow(0 3px 0 {K})}}
#menu header button[hidden]{{display:none}}
#menu header{{justify-content:space-between;gap:9px;flex-wrap:wrap}}#menu .mfoot #unstuck[hidden]{{display:none}}#menu .mfoot #menuX{{margin-left:auto}}
/* Resume (Back from the title screen) sits in the bottom right corner of the box */
#menu .mfoot{{position:sticky;bottom:-16px;display:flex;justify-content:flex-end;margin:10px -18px -16px;padding:10px 18px 14px;
  background:linear-gradient(180deg,rgba(11,10,32,0),rgba(11,10,32,.96) 40%);border-radius:0 0 18px 18px}}
#menu .mfoot #menuX{{--ac:#7ee06a;position:relative;display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:6px 18px 6px 12px;font-family:var(--cartoon);font-size:17px;font-weight:700;
  border:2.5px solid {K};border-radius:14px;box-shadow:0 4px 0 {K};transition:transform .14s cubic-bezier(.3,1.8,.5,1),box-shadow .14s}}
#menu .mfoot #menuX::before{{content:"";flex:none;width:22px;height:22px;background-position:center;background-size:contain;background-repeat:no-repeat}}
#menu .mfoot #menuX:hover,#menu .mfoot #menuX:focus-visible{{outline:none;transform:translateY(-2px) rotate(-1.5deg);box-shadow:0 6px 0 {K},0 0 0 2.5px rgba(126,224,106,.7)}}
#menu .mfoot #menuX:active{{transform:translateY(3px);box-shadow:0 1px 0 {K}}}
#menu .mh{{gap:9px;flex-wrap:nowrap;justify-content:flex-end}}
#menu header button,#menu .mfoot #unstuck,#menuTabs button,.help button{{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:5px 14px 5px 10px;
  font-family:var(--cartoon);font-size:15px;font-weight:600;color:#fff;text-shadow:0 1.5px 0 {K};
  background:radial-gradient(110% 140% at 0% 0%,color-mix(in srgb,var(--ac,#19f0ff) 22%,transparent),transparent 60%),linear-gradient(180deg,#34377f,#1d1c4e 60%,#14123a);
  border:2.5px solid {K};border-radius:14px;box-shadow:0 4px 0 {K},inset 0 -3px 0 rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.14);
  transition:transform .14s cubic-bezier(.3,1.8,.5,1),box-shadow .14s}}
#menu header button::before,#menu .mfoot #unstuck::before,#menuTabs button::before{{content:"";flex:none;width:21px;height:21px;background-position:center;background-size:contain;background-repeat:no-repeat;transition:transform .2s}}
#menu header button:hover:not(:disabled),#menu .mfoot #unstuck:hover:not(:disabled),#menuTabs button:hover,.help button:hover,#menu header button:focus-visible,#menu .mfoot #unstuck:focus-visible,#menuTabs button:focus-visible{{outline:none;transform:translateY(-2px) rotate(-1.5deg);
  box-shadow:0 6px 0 {K},0 0 0 2.5px color-mix(in srgb,var(--ac,#19f0ff) 70%,transparent),inset 0 -3px 0 rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.14)}}
#menu header button:hover:not(:disabled)::before,#menu .mfoot #unstuck:hover:not(:disabled)::before,#menuTabs button:hover::before{{transform:rotate(-12deg) scale(1.15)}}
#menu header button:active:not(:disabled),#menu .mfoot #unstuck:active:not(:disabled),#menuTabs button:active,.help button:active{{transform:translateY(3px);box-shadow:0 1px 0 {K},inset 0 -2px 0 rgba(0,0,0,.25);transition-duration:.05s}}
#mainMenu{{--ac:#8a7dff}}#mainMenu::before{{background-image:{uri(ICON['home'])}}}
#unstuck{{--ac:#7ee06a}}#unstuck::before{{background-image:{uri(ICON['unstuck'])}}}
#menuX{{--ac:#7ee06a;color:{K}!important;text-shadow:0 1.5px 0 rgba(255,255,255,.5)!important;
  background:radial-gradient(circle,rgba(255,255,255,.25) 1px,transparent 1.6px) 0 0/7px 7px,linear-gradient(180deg,#c6ff9a,#86e65a 50%,#4fc23a)!important}}
#menuX::before{{background-image:{uri(ICON['play'])}}}
body.title #menuX::before{{background-image:{uri(ICON['back'])}}}
#menuTabs{{gap:9px;margin:0;flex-wrap:wrap}}#menuTabs button,#menu header button{{flex:none;white-space:nowrap}}
#menuTabs button{{color:#d6e2f2}}
#menuTabs button[data-m=game]::before{{background-image:{uri(ICON['pad'])}}}
#menuTabs button[data-m=gfx]::before{{background-image:{uri(ICON['pic'])}}}
#menuTabs button[data-m=aud]::before{{background-image:{uri(ICON['spk'])}}}
#menuTabs button[data-m=ctl]::before{{background-image:{uri(ICON['keys'])}}}
#menuTabs button[aria-selected=true]{{color:{K};text-shadow:0 1.5px 0 rgba(255,255,255,.5);transform:translateY(2px);
  background:radial-gradient(circle,rgba(255,255,255,.3) 1px,transparent 1.6px) 0 0/7px 7px,linear-gradient(180deg,#a8fbff,#19f0ff 55%,#0fb8d6);
  box-shadow:0 2px 0 {K},inset 0 -3px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.5)}}
#menuTabs button[aria-selected=true]:hover{{transform:translateY(0) rotate(-1deg)}}
.help button{{padding:5px 14px}}

/* ---- Controls tab: key bindings ---- */
#ctl h3{{font-family:var(--cartoon);font-weight:700;font-size:17px;color:#ffd24a;margin:6px 0 8px}}
.kbList{{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;margin-bottom:12px}}
.kbRow{{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:34px;padding:2px 2px 2px 4px;border-bottom:1px dashed rgba(255,255,255,.08)}}
.kbRow>span:first-child{{color:#e8eef8;font-weight:600}}
#ctl .kbKey{{min-width:64px;min-height:32px;padding:3px 10px;font-family:var(--cartoon);font-size:15px;font-weight:600;color:{K};text-shadow:none;
  background:linear-gradient(180deg,#ffffff,#dfe6f0);border:2.5px solid {K};border-radius:9px;box-shadow:0 3px 0 {K};transition:transform .12s cubic-bezier(.3,1.8,.5,1),box-shadow .12s}}
#ctl .kbKey:hover,#ctl .kbKey:focus-visible{{outline:none;transform:translateY(-2px);box-shadow:0 5px 0 {K},0 0 0 2.5px rgba(25,240,255,.6)}}
#ctl .kbKey.changed{{background:linear-gradient(180deg,#fff7c8,#ffd24a)}}
#ctl .kbKey.wait{{background:linear-gradient(180deg,#a8fbff,#19f0ff);animation:kbPulse .9s ease-in-out infinite}}
@keyframes kbPulse{{50%{{transform:translateY(-2px) scale(1.04)}}}}
.kbFix{{color:#9fb3c8;font-size:13px;font-weight:600;text-align:right}}
.kbRow.fixed>span:first-child{{color:#b8c6d8;font-weight:500}}
.kbNote{{color:#9fb3c8;font-size:13px;margin:4px 0 10px}}
.kbFoot{{display:flex;gap:10px;justify-content:flex-end}}
@media (max-width:560px){{.kbList{{grid-template-columns:1fr}}}}
@media (prefers-reduced-motion:reduce){{.tiNav button,.tiNav .rk,.tiNav .fl,.tiNav button:hover .tbIco svg{{animation:none!important}}}}
"""
open(os.path.join(here, '..', 'src', 'css', 'z-buttons.css'), 'w').write(css)
print('wrote src/css/z-buttons.css', len(css), 'bytes')
