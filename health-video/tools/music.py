import numpy as np, sys
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100
style, dur, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
N = int(SR * dur); t = np.arange(N) / SR
rng = np.random.default_rng(7)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
# progression (midi chords), 4 bars each chord loop
PROG = {
 'A': [[48,55,59,64,67],[45,52,57,60,64,71],[41,48,57,60,64],[43,50,55,62,69]],   # Cmaj9 Am9 Fmaj7 G6/9
 'B': [[45,52,57,60,64],[41,48,55,60,64],[48,55,60,64,67],[43,50,57,62,67]],      # Am F C G
 'C': [[50,57,62,65,69],[46,53,58,62,69],[41,48,57,60,65],[48,55,60,64,67]],      # Dm Bb F C
}[style]
BPM = {'A': 72, 'B': 84, 'C': 100}[style]
beat = 60 / BPM; bar = beat * 4; chord_len = bar * 2
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    i0 = int(start * SR); n = min(len(sig), N - i0)
    if n <= 0: return
    L[i0:i0+n] += sig[:n] * gain * np.sqrt(0.5 * (1 - pan)); R[i0:i0+n] += sig[:n] * gain * np.sqrt(0.5 * (1 + pan))
# pads
nch = int(np.ceil(dur / chord_len)) + 1
for k in range(nch):
    ch = PROG[k % 4]; st = k * chord_len; ln = chord_len + 1.5
    tt = np.arange(int(ln * SR)) / SR
    env = np.minimum(1, tt / 1.2) * np.minimum(1, np.maximum(0, (ln - tt) / 1.5))
    for j, m in enumerate(ch):
        for d, pan in ((-0.08, -0.6), (0.08, 0.6)):
            fr = mtof(m + 12 * (style == 'C' and j < 2)) * 2 ** (d / 12)
            ph = rng.uniform(0, 6.28)
            s = sum(np.sin(2*np.pi*fr*h*tt + ph*h) / h**1.6 for h in range(1, 6))
            add(lp(s, 1400 if style != 'C' else 2200) * env, st, pan, 0.028)
    # bass
    b = mtof(ch[0] - 12)
    if style == 'A':
        add(np.sin(2*np.pi*b*tt) * env, st, 0, 0.10)
    else:
        for q in range(int(chord_len / (beat * (1 if style == 'B' else 0.5)))):
            bt = np.arange(int(beat * SR)) / SR
            add(np.sin(2*np.pi*b*bt) * np.exp(-bt * 5) * np.minimum(1, bt*200), st + q * beat * (1 if style == 'B' else 0.5), 0, 0.16)
# arpeggio plucks
step = beat / (1 if style == 'A' else 2 if style == 'B' else 4)
pat = [0, 2, 4, 3, 1, 4, 2, 3]
nsteps = int(dur / step)
for q in range(nsteps):
    st = q * step; ch = PROG[int(st // chord_len) % 4]
    if style == 'A' and rng.random() < 0.35: continue
    m = ch[pat[q % 8] % len(ch)] + 12 + (12 if style == 'A' and q % 5 == 0 else 0)
    fr = mtof(m); pt = np.arange(int(1.6 * SR)) / SR
    mod = np.sin(2*np.pi*fr*2*pt) * 1.2 * np.exp(-pt*10)
    s = np.sin(2*np.pi*fr*pt + mod) * np.exp(-pt * (3.5 if style == 'A' else 6)) * np.minimum(1, pt*400)
    add(s, st, np.sin(q * 0.7) * 0.5, 0.05 if style == 'A' else 0.045)
# drums
if style in 'BC':
    for q in range(int(dur / beat)):
        st = q * beat
        if q % 2 == 0 or style == 'C':
            kt = np.arange(int(0.4 * SR)) / SR
            k = np.sin(2*np.pi*(45 + 70*np.exp(-kt*30))*kt) * np.exp(-kt*9)
            add(k, st, 0, 0.22 if style == 'B' else 0.16)
        for h in ((0.5,) if style == 'B' else (0.25, 0.5, 0.75)):
            ht = np.arange(int(0.08 * SR)) / SR
            hh = hp(rng.standard_normal(len(ht)), 7000) * np.exp(-ht * 70)
            add(hh, st + h * beat, 0.3, 0.035 if h == 0.5 else 0.02)
        if style == 'B' and q % 4 == 2:
            ct = np.arange(int(0.25 * SR)) / SR
            add(lp(hp(rng.standard_normal(len(ct)), 900), 5000) * np.exp(-ct * 22), st, -0.1, 0.06)
# reverb
it = np.arange(int(2.8 * SR)) / SR
irL = rng.standard_normal(len(it)) * np.exp(-it * 2.2); irR = rng.standard_normal(len(it)) * np.exp(-it * 2.2)
irL = lp(irL, 5000); irR = lp(irR, 5000)
wl = fftconvolve(L, irL)[:N]; wr = fftconvolve(R, irR)[:N]
L = L + wl * 0.012; R = R + wr * 0.012
# fades
fade = np.minimum(1, t / 3) * np.minimum(1, np.maximum(0, (dur - t) / 4))
L *= fade; R *= fade
mx = np.max(np.abs(np.stack([L, R]))); L /= mx; R /= mx
x = (np.stack([L, R], 1) * 0.9 * 32767).astype(np.int16)
import wave
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
