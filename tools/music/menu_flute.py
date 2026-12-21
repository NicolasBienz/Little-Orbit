"""Main menu soundtrack: a gentle waltz in F major for solo flute, harp, string section, cello and glockenspiel.
Rendered from the VSCO 2 Community Edition samples (CC0, recorded instruments: github.com/sgossner/VSCO-2-CE),
cloned sparse to /tmp/vsco (see tools/music/README.md). Writes /tmp/menu_flute.wav (one seamless loop: the reverb
tail is folded back onto the start). Usage: python3 tools/music/menu_flute.py [/path/to/vsco]"""
import sys, glob, re, os
import numpy as np, soundfile as sf
from fractions import Fraction
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt

V = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vsco'
SR = 44100
BPM = 84
BEAT = 60 / BPM
BAR = 3 * BEAT
rng = np.random.default_rng(7)
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}

def midi_of(name, shift):
    m = re.search(r'_([A-G]#?)(-?\d)', name)
    return 12 * (int(m.group(2)) + 1) + NOTE[m.group(1)] + shift

def load(x):
    a, sr = sf.read(x, dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    if sr != SR: a = resample_poly(a, SR, sr).astype(np.float32)
    # trim the silence before the note starts
    env = np.abs(a); thr = env.max() * .02; i = int(np.argmax(env > thr)); i = max(0, i - int(.004 * SR))
    return a[i:]

class Inst:
    """a set of samples keyed by MIDI note; plays the nearest one, resampled to the asked pitch"""
    def __init__(self, pattern, shift, pick=None):
        self.s = {}
        for f in sorted(glob.glob(pattern)):
            if pick and not pick(f): continue
            m = midi_of(os.path.basename(f), shift)
            self.s.setdefault(m, []).append(load(f))
        self.keys = np.array(sorted(self.s))
        self.cache = {}
    def note(self, m, dur=None, rel=.25, att=0.0):
        k = int(self.keys[np.argmin(np.abs(self.keys - m))])
        var = self.s[k][rng.integers(len(self.s[k]))]
        key = (m, k, id(var))
        if key not in self.cache:
            st = m - k
            if st:
                r = Fraction(2 ** (-st / 12)).limit_denominator(400)
                y = resample_poly(var, r.numerator, r.denominator).astype(np.float32)
            else:
                y = var.copy()
            self.cache[key] = y
        y = self.cache[key].copy()
        if dur is not None:
            n = int((dur + rel) * SR)
            if len(y) < n: y = np.pad(y, (0, n - len(y)))
            y = y[:n]
            r = int(rel * SR); y[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
        if att > 0:
            a = int(att * SR); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
        return y

print('loading samples...')
flute = Inst(f'{V}/Woodwinds/Flute/susvib/*.wav', 12)
fluteNV = Inst(f'{V}/Woodwinds/Flute/susNV/*v1*.wav', 12)
harp = Inst(f'{V}/Strings/Harp/*.wav', 0)
vln = Inst(f'{V}/Strings/Violin Section/susVib/*v1*.wav', 12)
vla = Inst(f'{V}/Strings/Viola Section/susvib/*v1*.wav', 12)
vc = Inst(f'{V}/Strings/Cello Section/susvib/*v1_1*.wav', 12)
glock = Inst(f'{V}/Percussion/Glock/*.wav', 12)
cb = Inst(f'{V}/Strings/Solo Contrabass/Pizz/*v1_rr1*.wav', 12)

# ---- the score (3/4, F major). Chords per bar ('/' splits a bar in half) ----
INTRO = ['F', 'Dm', 'Bb', 'C']
A = ['F', 'Am', 'Bb', 'F', 'Dm', 'Gm', 'C', 'C7']
A2 = ['F', 'Am', 'Bb', 'F', 'Dm', 'Gm/C', 'F', 'F']
B = ['Dm', 'Am', 'Bb', 'F', 'Gm', 'Dm', 'Bb', 'C']
A3 = ['F', 'Am', 'Bb', 'F', 'Dm', 'Gm', 'C', 'Csus']
CH = {'F': [53, 57, 60], 'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'C': [48, 52, 55], 'C7': [48, 52, 55, 58], 'Csus': [48, 53, 55],
      'Am': [45, 48, 52], 'Gm': [43, 46, 50]}
chords = INTRO + A + A2 + B + A3
NB = len(chords)
TOTAL = NB * BAR

# flute melody: (midi or None, beats) per section, 24 beats each
mA = [(69, 1), (72, 1), (77, 1), (76, 2), (72, 1), (74, 1), (77, 1), (82, 1), (81, 3),
      (81, 1), (79, 1), (77, 1), (79, 2), (74, 1), (76, 1), (77, 1), (79, 1), (76, 3)]
mA2 = [(69, 1), (72, 1), (77, 1), (76, 1.5), (77, .5), (76, 1), (74, 1), (77, 1), (86, 1), (84, 2), (81, 1),
       (81, 1), (79, .5), (77, .5), (74, 1), (79, 1.5), (76, 1.5), (77, 3), (None, 2), (72, 1)]
mB = [(74, 1), (77, 1), (81, 1), (84, 2), (81, 1), (82, 1.5), (81, .5), (79, 1), (77, 2), (72, 1),
      (74, 1), (79, 1), (82, 1), (81, 2), (77, 1), (79, 1), (77, 1), (74, 1), (76, 3)]
mA3 = [(69, 1), (72, 1), (77, 1), (76, 2), (72, 1), (74, 1), (77, 1), (82, 1), (81, 3),
       (81, 1), (79, 1), (77, 1), (79, 2), (74, 1), (76, 1), (79, 1), (84, 1), (79, 3)]
melody = [(None, 12)] + mA + mA2 + mB + mA3
assert abs(sum(b for _, b in melody) - NB * 3) < 1e-6, sum(b for _, b in melody)

L = int((TOTAL + 8) * SR)
bus = {k: np.zeros((L, 2), np.float32) for k in ['fl', 'hp', 'st', 'gl']}

def put(b, y, t, g, pan):
    i = int(t * SR)
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), L - i)
    if n <= 0: return
    lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    bus[b][i:i + n, 0] += y[:n] * g * lg
    bus[b][i:i + n, 1] += y[:n] * g * rg

def norm(y):  # put every sample at the same loudness before the mix gains
    p = np.sqrt(np.mean(y[:int(.8 * SR)] ** 2)) + 1e-6
    return y / p * .1

# ---- flute: breathed phrases, legato overlaps, a swell to each phrase's high point ----
print('flute...')
t = 0
notes = []
for m, b in melody:
    if m is not None: notes.append((t, m, b))
    t += b * BEAT
for i, (t0, m, b) in enumerate(notes):
    d = b * BEAT
    nxt = notes[i + 1][0] if i + 1 < len(notes) else None
    legato = nxt is not None and abs(nxt - (t0 + d)) < 1e-3
    long_ = b >= 2
    src = flute if (long_ or b >= 1) else fluteNV
    y = norm(src.note(m, d + (.05 if legato else -.06), rel=.09 if legato else .3, att=.02 if legato and i else .0))
    if long_:  # a held note grows and then relaxes, like a player leaning on it
        n = len(y); e = np.interp(np.arange(n) / SR, [0, d * .45, d + .3], [.85, 1.12, .9]); y *= e.astype(np.float32)
    # phrase shape: louder towards the top of the line
    g = .78 + .3 * np.clip((m - 70) / 16, 0, 1)
    put('fl', y, t0 + rng.normal(0, .006), g, -.08)

# ---- harp: rolling arpeggios, six eighths per bar ----
print('harp...')
for bi, c in enumerate(chords):
    t0 = bi * BAR
    halves = c.split('/')
    for h, cn in enumerate(halves):
        tones = CH[cn]
        if len(halves) == 1:
            pat = [tones[0] - 12, tones[1], tones[2], tones[0] + 12, tones[2], tones[1]]
        else:
            pat = [tones[0] - 12, tones[1], tones[2]]
        for k, p in enumerate(pat):
            tt = t0 + h * BAR / 2 + k * BEAT / 2 + rng.normal(0, .007)
            g = (.55 if k == 0 else .32) * (1 + rng.normal(0, .08))
            if bi < 4: g *= .9
            put('hp', norm(harp.note(p + 12 if k else p, None)) * 1.0, tt, g, .25 - .1 * (p > 60))
    # a high answering figure in the intro and in B
    if bi < 4 or 20 <= bi < 28:
        tones = CH[halves[-1]]
        for k, p in enumerate([tones[2] + 24, tones[1] + 24]):
            put('hp', norm(harp.note(p, None)), t0 + 2 * BEAT + k * BEAT / 2 + rng.normal(0, .006), .16, .35)

# ---- strings: a soft section pad (violins + violas), cello roots, a contrabass pizz on the downbeat ----
print('strings...')
for bi, c in enumerate(chords):
    t0 = bi * BAR
    for h, cn in enumerate(c.split('/')):
        seg = BAR / len(c.split('/'))
        tones = CH[cn]
        tt = t0 + h * seg
        for p, inst, pan, g in [(tones[1] + 12, vla, -.3, .22), (tones[2] + 12, vln, .3, .2), (tones[0] + 24, vln, .12, .14)]:
            put('st', norm(inst.note(p, seg, rel=.6, att=.35)), tt - .1, g * (.75 if bi < 4 else 1.0), pan)
        put('st', norm(vc.note(tones[0] - 12 if tones[0] > 47 else tones[0], seg, rel=.6, att=.25)), tt - .08, .3, -.05)
    if bi >= 4:
        put('st', norm(cb.note(CH[c.split('/')[0]][0] - 12, None)), t0, .22, 0)

# ---- glockenspiel: sparkles on the second A section and the intro ----
print('glock...')
mt = 0
for m, b in melody:
    bi = int(mt // BAR)
    if m is not None and 12 <= bi < 20 and abs(mt % BAR) < 1e-6:
        put('gl', norm(glock.note(m + 12, None)), mt, .13, .4)
    mt += b * BEAT
for k, p in enumerate([84, 89, 93, 96]):
    put('gl', norm(glock.note(p, None)), k * BAR + 2.5 * BEAT, .08, -.4)

# ---- mix: EQ per bus, a hall reverb, glue compression ----
print('mix...')
def hp(x, f):
    return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def lp(x, f):
    return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x, axis=0).astype(np.float32)
fl = hp(bus['fl'], 220) * 1.0
hpb = hp(bus['hp'], 60) * .9
st = lp(hp(bus['st'], 40), 7000) * .85
gl = hp(bus['gl'], 800) * .8
dry = fl + hpb + st + gl

# hall impulse: early reflections + a dense decaying tail, darker as it fades, stereo decorrelated
n = int(3.2 * SR); tt = np.arange(n) / SR
ir = np.zeros((n, 2), np.float32)
for ch in range(2):
    nz = rng.normal(0, 1, n).astype(np.float32)
    lo = lp(nz[:, None], 5200)[:, 0]; dk = lp(nz[:, None], 1800)[:, 0]
    mixk = np.clip(tt / 1.6, 0, 1)
    tail = (lo * (1 - mixk) + dk * mixk * 1.4) * np.exp(-tt * 6.9 / 2.6)
    tail[:int(.022 * SR)] = 0
    tail[int(.022 * SR):int(.06 * SR)] *= np.linspace(0, 1, int(.06 * SR) - int(.022 * SR))
    for d, a in [(.011, .5), (.017, .38), (.023, .3), (.031, .25), (.041, .18)]:
        tail[int((d + ch * .0023) * SR)] += a
    ir[:, ch] = tail
ir /= np.sqrt((ir ** 2).sum(0, keepdims=True))
send = fl * .55 + hpb * .45 + st * .6 + gl * .7
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:L] for c in range(2)], 1).astype(np.float32)
wet = hp(wet, 150)
mix = dry + wet * .55

# fold the tail past the loop point back onto the start, so it loops without a seam
N = int(TOTAL * SR)
out = mix[:N].copy()
out[:L - N] += mix[N:]

# gentle bus compression (RMS, slow) + soft limiting
rms = np.sqrt(lp(np.mean(out ** 2, 1, keepdims=True), 3)[:, 0].clip(1e-9))
thr = np.percentile(rms, 60)
gr = np.where(rms > thr, (thr / rms) ** (1 - 1 / 1.8), 1.0).astype(np.float32)
out *= gr[:, None]
out /= np.abs(out).max() / .89
out = np.tanh(out * 1.05) / np.tanh(1.05)
out *= .89 / np.abs(out).max()
sf.write('/tmp/menu_flute.wav', out, SR, subtype='PCM_16')
print('wrote /tmp/menu_flute.wav', round(N / SR, 2), 's')
