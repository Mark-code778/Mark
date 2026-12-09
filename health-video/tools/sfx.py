# Synthesize subtle UI sound effects -> public/sfx/*.wav
import numpy as np, wave
from scipy.signal import butter, sosfilt
SR = 44100; rng = np.random.default_rng(11)
T = lambda s: np.arange(int(s * SR)) / SR
def save(name, x, stereo_w=0.0):
    x = x / np.max(np.abs(x)) * 0.8
    L, R = x, x
    if stereo_w:
        d = int(0.006 * SR); R = np.concatenate([np.zeros(d), x[:-d]])
    y = (np.stack([L, R], 1) * 32767).astype(np.int16)
    w = wave.open(f'public/sfx/{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
# whoosh: noise through a sweeping band-pass, soft swell
t = T(0.7); n = rng.standard_normal(len(t)); out = np.zeros_like(n)
seg = 256
for i in range(0, len(n), seg):
    fc = 300 + 2600 * np.sin(np.pi * min(1, i / len(n))) ** 2
    sos = butter(2, [fc * 0.6, fc * 1.6], 'band', fs=SR, output='sos')
    out[i:i+seg] = sosfilt(sos, n[max(0, i-2048):i+seg])[-len(n[i:i+seg]):]
env = np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 2.2
save('whoosh', out * env, 1)
# pop: soft bubble blip
t = T(0.16); f = 520 + 420 * (1 - np.exp(-t * 40))
ph = 2 * np.pi * np.cumsum(f) / SR
save('pop', np.sin(ph) * np.exp(-t * 28) * np.minimum(1, t * 900))
# ding: gentle two-note chime (success)
t = T(1.4)
def bell(fr, t): return (np.sin(2*np.pi*fr*t) + 0.3*np.sin(2*np.pi*fr*2.0*t)*np.exp(-t*6) + 0.12*np.sin(2*np.pi*fr*3.0*t)*np.exp(-t*10)) * np.exp(-t*3.2) * np.minimum(1, t*700)
d = int(0.09 * SR); a = bell(1046.5, t); b = bell(1568, t)
save('ding', a + np.concatenate([np.zeros(d), b[:-d]]) * 0.8, 1)
# tick: tiny soft click for checkmarks
t = T(0.06); save('tick', np.sin(2*np.pi*1800*t) * np.exp(-t * 90) * np.minimum(1, t * 3000))
