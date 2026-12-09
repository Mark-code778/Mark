# Upbeat, happy procedural music. usage: music2.py STYLE DUR OUT  (STYLE: D ukulele-pop, E marimba, F electro-pop)
import numpy as np, sys, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100
style, dur, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
N = int(SR * dur); t = np.arange(N) / SR
rng = np.random.default_rng(3)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
lp = lambda x, fc: sosfilt(butter(2, fc, 'low', fs=SR, output='sos'), x)
hp = lambda x, fc: sosfilt(butter(2, fc, 'high', fs=SR, output='sos'), x)
BPM = {'D': 112, 'E': 118, 'F': 124}[style]
beat = 60 / BPM; bar = beat * 4
# I – V – vi – IV in C major (bright voicings)
PROG = [[60, 64, 67, 72], [59, 62, 67, 74], [60, 64, 69, 72], [60, 65, 69, 72]]
ROOT = [48, 43, 45, 41]
L = np.zeros(N); R = np.zeros(N)
def add(sig, st, pan=0.0, g=1.0):
    i0 = int(st * SR); n = min(len(sig), N - i0)
    if n <= 0 or i0 < 0: return
    L[i0:i0+n] += sig[:n] * g * np.sqrt(0.5 * (1 - pan)); R[i0:i0+n] += sig[:n] * g * np.sqrt(0.5 * (1 + pan))
def T(sec): return np.arange(int(sec * SR)) / SR
def pluck(f, sec=0.6, decay=7, bright=1.0):          # ukulele-ish (Karplus-Strong)
    n = int(sec * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.996 if bright > 0.5 else 0.99)
    return y * np.exp(-T(sec)[:n] * decay * 0.3)
def marimba(f, sec=0.5):
    tt = T(sec); return (np.sin(2*np.pi*f*tt) + 0.35*np.sin(2*np.pi*f*4*tt)*np.exp(-tt*30)) * np.exp(-tt*8) * np.minimum(1, tt*600)
def glock(f, sec=1.0):
    tt = T(sec); return (np.sin(2*np.pi*f*tt) + 0.4*np.sin(2*np.pi*f*2.76*tt)*np.exp(-tt*12) + 0.2*np.sin(2*np.pi*f*5.4*tt)*np.exp(-tt*25)) * np.exp(-tt*4.5) * np.minimum(1, tt*800)
def stab(ch, sec):
    tt = T(sec); s = 0
    for m in ch:
        for d in (-0.06, 0.06):
            f = mtof(m) * 2 ** (d / 12); ph = 2*np.pi*f*tt
            s = s + 2 * (ph / (2*np.pi) % 1) - 1
    env = np.minimum(1, tt*300) * np.exp(-tt*5)
    return lp(s, 3200) * env / len(ch)
def kick():
    tt = T(0.35); return np.sin(2*np.pi*(50 + 90*np.exp(-tt*35))*tt) * np.exp(-tt*10)
def clap():
    tt = T(0.22); n = hp(lp(rng.standard_normal(len(tt)), 6000), 1000)
    env = sum(np.exp(-np.maximum(0, tt - o) * 60) * (tt >= o) for o in (0, 0.01, 0.02)) * 0.5 + np.exp(-tt * 18) * 0.6
    return n * env
def shaker():
    tt = T(0.07); return hp(rng.standard_normal(len(tt)), 6000) * np.exp(-tt*55) * np.minimum(1, tt*400)
# catchy melody: 4-bar phrase, (beat offset, midi, length)
MEL = [(0, 76, .5), (.5, 79, .5), (1, 81, .5), (1.5, 79, .5), (2, 76, 1), (3, 74, .5), (3.5, 76, .5),
       (4, 74, .5), (4.5, 71, .5), (5, 74, .5), (5.5, 79, .5), (6, 79, 1.5), (7.5, 74, .5),
       (8, 72, .5), (8.5, 76, .5), (9, 81, .5), (9.5, 84, .5), (10, 81, 1), (11, 79, .5), (11.5, 76, .5),
       (12, 77, .5), (12.5, 76, .5), (13, 74, .5), (13.5, 72, .5), (14, 74, 1), (15, 79, .5), (15.5, 81, .5)]
nbars = int(dur / bar) + 1
for b in range(nbars):
    st = b * bar; ch = PROG[b % 4]; root = ROOT[b % 4]
    intro = b < 2                      # first 2 bars lighter
    # chords
    if style == 'D':
        for q, (o, dn) in enumerate([(0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1)]):   # strum pattern d d u u d
            notes = ch if dn else ch[::-1]
            for j, m in enumerate(notes):
                add(pluck(mtof(m), 0.7), st + o * beat + j * 0.012, -0.3 + j * 0.2, 0.16)
    elif style == 'E':
        for o in (0, 0.75, 1.5, 2, 2.75, 3.5):
            for j, m in enumerate(ch[1:]):
                add(marimba(mtof(m)), st + o * beat, -0.4 + j * 0.4, 0.13)
    else:
        for o in (0, 0.75, 1.5, 2.5, 3):
            add(stab(ch, 0.35), st + o * beat, 0, 0.45)
    # bass
    for o, m, ln in ((0, root, .9), (1.5, root, .4), (2, root + 12, .4), (3, root + 7, .5), (3.5, root + 12, .4)):
        tt = T(ln * beat + 0.05); f = mtof(m)
        bs = (np.sin(2*np.pi*f*tt) + 0.3*np.sin(2*np.pi*2*f*tt)) * np.minimum(1, tt*300) * np.exp(-tt*3)
        add(bs, st + o * beat, 0, 0.22)
    # drums
    for q in range(4):
        if not (intro and q % 2): add(kick(), st + q * beat, 0, 0.5 if style == 'F' or q % 2 == 0 else 0)
        if q % 2 == 1 and not intro: add(clap(), st + q * beat, 0.05, 0.22)
        for e in (0, 0.5):
            add(shaker(), st + (q + e) * beat, 0.35, 0.05 if e else 0.03)
    # melody (glockenspiel) from bar 2
    if b >= 2:
        for o, m, ln in MEL:
            if int(o // 4) == (b - 2) % 4:
                add(glock(mtof(m + (0 if style != 'F' else 0)), 1.0), st + (o % 4) * beat, 0.15, 0.10 if style != 'E' else 0.12)
# short bright room
it = T(0.9); ir = lp(rng.standard_normal(len(it)) * np.exp(-it * 7), 7000)
L = L + fftconvolve(L, ir)[:N] * 0.02; R = R + fftconvolve(R, ir[::-1].copy())[:N] * 0.02
fade = np.minimum(1, t / 1.0) * np.minimum(1, np.maximum(0, (dur - t) / 3))
L *= fade; R *= fade
mx = np.max(np.abs(np.stack([L, R]))); x = (np.stack([L, R], 1) / mx * 0.9 * 32767).astype(np.int16)
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
