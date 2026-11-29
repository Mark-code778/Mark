# Сведение звука ролика по журналу событий. Запуск: python3 -I mix.py SFX_DIR OUT_DIR
import numpy as np, subprocess, json, sys, os
SFX, OUT = sys.argv[1], sys.argv[2]
SR, DUR = 48000, 10.0
N = int(SR * DUR)
os.makedirs(OUT, exist_ok=True)

def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SFX, name), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()

def seg(x, a, b, fin=0.006, fout=0.08):
    s = x[int(a * SR):int(b * SR)].copy(); n = len(s)
    fi, fo = max(1, int(fin * SR)), max(1, int(min(fout, b - a) * SR))
    s[:fi] *= np.linspace(0, 1, fi)[:, None]; s[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    return s

def norm_peak(s, db):
    pk = np.abs(s).max() + 1e-9; return s * (10 ** (db / 20) / pk)

def pitch(s, ratio):  # смена высоты пересэмплированием (меняет и длину)
    n = int(len(s) / ratio); idx = np.linspace(0, len(s) - 1, n)
    return np.stack([np.interp(idx, np.arange(len(s)), s[:, c]) for c in range(2)], 1).astype(np.float32)

def pan(s, p):  # p: -1 лево .. 1 право (не дальше трети)
    p = max(-0.33, min(0.33, p)); l, r = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
    m = s.mean(1); return np.stack([m * l, m * r], 1) * 1.414

def lowpass(s, a):  # простая однополюсная фильтрация для «далёкого» звука
    y = s.copy()
    for i in range(1, len(y)): y[i] = y[i - 1] + a * (s[i] - y[i - 1])
    return y

def place(buf, s, t):
    i = int(round(t * SR)); j = min(N, i + len(s))
    if j > i: buf[i:j] += s[:j - i]

events = []  # журнал: время, событие, файл
fx = np.zeros((N, 2), np.float32)

# --- коньки по снегу (на каждую долю, ноги по очереди) ---
snow = load('snow_skate_1.mp3')
snow_on = [0.04, 0.37, 1.83, 2.3, 2.92, 3.23, 4.11]
beats = [0.36 + k * 0.382 for k in range(26)]
for k, t in enumerate([b for b in beats if b < 3.0]):
    a = snow_on[k % len(snow_on)]
    s = norm_peak(seg(snow, a, a + 0.34, 0.004, 0.15), -11 + (k % 2) * -1.5)
    s = pitch(s, 1 + ((k * 37) % 7 - 3) * 0.012)
    place(fx, pan(s, 0.12 if k % 2 else -0.12), t - 0.01); events.append((t, 'конёк по снегу', 'snow_skate_1'))

# --- коньки по льду ---
ice = load('ice_skate_0.mp3'); ice_on = [0.11, 0.48, 0.71, 1.74, 3.45, 4.88]
for k, t in enumerate([b for b in beats if 3.0 <= b < 5.2]):
    a = ice_on[k % len(ice_on)]
    s = norm_peak(seg(ice, a, a + 0.5, 0.004, 0.25), -10 - k * 1.2)
    place(fx, pan(s, 0.1 if k % 2 else -0.1), t - 0.01); events.append((t, 'конёк по льду', 'ice_skate_0'))
glide = load('ice2_0.mp3')
g = norm_peak(seg(glide, 2.27, 4.9, 0.3, 1.0), -20); place(fx, pan(g, 0.2), 5.0); events.append((5.0, 'скольжение по льду', 'ice2_0'))
stop = load('stop_3.mp3')
s = norm_peak(seg(stop, 0.42, 1.25, 0.004, 0.3), -8); place(fx, pan(lowpass(s, 0.5), -0.25), 8.15); events.append((8.15, 'торможение коньком', 'stop_3'))

# --- пролёты камеры ---
w2, w3, w1 = load('whoosh_2.mp3'), load('whoosh_3.mp3'), load('whoosh_1.mp3')
s = norm_peak(seg(w2, 0.0, 1.6, 0.05, 0.6), -15); pk = np.argmax(np.abs(s).mean(1)) / SR; place(fx, pan(s, 0.2), 1.506 - pk); events.append((1.506, 'взмах камеры вверх', 'whoosh_2'))
s = norm_peak(seg(w3, 0.6, 2.4, 0.2, 0.6), -14); pk = np.argmax(np.abs(s).mean(1)) / SR; place(fx, pan(s, -0.2), 4.18 - pk); events.append((4.18, 'вход в облёт', 'whoosh_3'))
s = norm_peak(seg(w1, 0.9, 2.6, 0.2, 0.6), -16); pk = np.argmax(np.abs(s).mean(1)) / SR; place(fx, pan(s, 0.25), 5.86 - pk); events.append((5.86, 'пролёт у шаров', 'whoosh_1'))

# --- зажигание гирлянды ---
bt = load('sparkle_0.mp3'); s = norm_peak(seg(bt, 0.21, 4.2, 0.005, 1.2), -13); place(fx, pan(s, 0), 4.4); events.append((4.4, 'гирлянда загорается (колокольчики вверх)', 'sparkle_0'))
gt, g0 = load('glass_3.mp3'), load('glass_0.mp3')
for k, (t, p) in enumerate([(5.326, -0.2), (5.708, 0.25), (6.09, -0.1), (6.472, 0.2), (6.854, -0.25)]):
    src = gt if k % 2 == 0 else g0
    s = norm_peak(seg(src, 0.0, min(1.6, len(src) / SR), 0.002, 0.5), -12 - k * 0.3); s = pitch(s, 1 + k * 0.06)
    place(fx, pan(s, p), t); events.append((t, 'звон шара', 'glass_3/glass_0'))

# --- нарастание и вспышка звезды (на сильной доле 7,618) ---
rs = load('riser_2.mp3'); s = norm_peak(seg(rs, 0.0, 2.0, 0.3, 0.02), -14); place(fx, pan(s, 0), 7.618 - 2.0); events.append((5.618, 'нарастание к вспышке', 'riser_2'))
ding = load('glass_2.mp3'); s = norm_peak(seg(ding, 0.03, 3.2, 0.002, 1.2), -4.5)
s = pitch(s, 0.82)  # замедление: ниже и длиннее
place(fx, pan(s, 0), 7.618); events.append((7.618, 'вспышка звезды (звон, замедленный)', 'glass_2'))
sl0 = load('sleigh_0.mp3'); s = norm_peak(seg(sl0, 0.18, 2.8, 0.003, 0.8), -9); place(fx, pan(s, 0.1), 7.618); events.append((7.618, 'бубенцы на вспышке', 'sleigh_0'))

# --- искры летят в надпись, надпись встаёт ---
tw = load('sparkle_2.mp3'); s = norm_peak(seg(tw, 0.17, 3.9, 0.003, 1.0), -12); place(fx, pan(s, -0.1), 8.382); events.append((8.382, 'искры летят к надписи', 'sparkle_2'))
sl1 = load('sleigh_1.mp3'); s = norm_peak(seg(sl1, 0.16, 2.7, 0.003, 0.9), -8); place(fx, pan(s, 0), 9.146); events.append((9.146, 'надпись встала (бубенцы)', 'sleigh_1'))
ch = load('chimes_2.mp3'); s = norm_peak(seg(ch, 0.0, 0.3, 0.002, 0.15), -11); place(fx, pan(s, 0.15), 9.146); events.append((9.146, 'надпись: звонок', 'chimes_2'))

# общий отзвук улицы: короткий шумовой хвост
rng = np.random.default_rng(3); L = int(0.9 * SR)
ir = rng.standard_normal((L, 2)).astype(np.float32) * np.exp(-np.linspace(0, 7, L))[:, None]; ir /= np.abs(ir).sum(0) * 0.25
wet = np.stack([np.convolve(fx[:, c], ir[:, c])[:N] for c in range(2)], 1) if False else None
F = np.fft.rfft(fx, n=N + L, axis=0); I = np.fft.rfft(ir, n=N + L, axis=0)
wet = np.fft.irfft(F * I, axis=0)[:N].astype(np.float32)
fx = fx + wet * 0.12

# --- атмосфера: зимний ветер ---
wind = load('wind_0.mp3'); a = wind[:N] if len(wind) >= N else np.tile(wind, (N // len(wind) + 1, 1))[:N]
amb = a.copy(); amb = amb - lowpass(amb, 0.013)  # срез низа
amb = norm_peak(amb, -26); fade = int(0.8 * SR); amb[:fade] *= np.linspace(0, 1, fade)[:, None]; amb[-fade:] *= np.linspace(1, 0, fade)[:, None]

# --- музыка: Jingle Bells (jackspic3), с нулевой доли, приглушение под вспышкой, хвост в конце ---
mus = load('music_src.mp3')[:N]
gain = np.ones(N, np.float32)
t = np.arange(N) / SR
duck = lambda c, w, d: 1 - (1 - 10 ** (-d / 20)) * np.exp(-((t - c) / w) ** 2)
gain *= duck(7.75, 0.35, 7) * duck(9.2, 0.25, 3)
gain *= np.clip((10.0 - t) / 1.4, 0, 1) ** 1.5  # мягкий уход в конце
gain[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
mus = mus * gain[:, None]
mus = norm_peak(mus, -9)

# итог и громкость
mix = mus + amb + fx
pk = np.abs(mix).max()
def lufs_gain(x):
    raw = (x.astype(np.float32)).tobytes()
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], input=raw, capture_output=True)
    j = r.stderr.decode(); j = json.loads(j[j.rindex('{'):j.rindex('}') + 1]); return float(j['input_i']), float(j['input_tp'])
I, tp = lufs_gain(mix)
g = 10 ** ((-14 - I) / 20)
# ограничитель пиков: не выше -1 dBTP
if np.abs(mix * g).max() > 10 ** (-1.2 / 20): g = min(g, 10 ** (-1.2 / 20) / np.abs(mix).max()) if np.abs(mix).max() * g > 1.5 else g
def limit(x):
    lim = 10 ** (-1.8 / 20); y = x.copy(); env = np.maximum.accumulate(np.zeros(1)) if False else None
    a = np.abs(y).max(1); gr = np.minimum(1, lim / np.maximum(a, 1e-9))
    # сглаживание усиления (атака мгновенная, отпускание 80 мс)
    rel = np.exp(-1 / (0.08 * SR)); out = np.empty_like(gr); cur = 1.0
    for i in range(len(gr)): cur = gr[i] if gr[i] < cur else cur * rel + (1 - rel) * gr[i]; out[i] = cur
    return y * out[:, None], out
mixg, gr = limit(mix * g)
tracks = {'music': mus * g * gr[:, None], 'ambience': amb * g * gr[:, None], 'effects': fx * g * gr[:, None]}
def save(name, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', os.path.join(OUT, name)], input=x.astype(np.float32).tobytes(), check=True)
save('mix.wav', mixg)
for k, v in tracks.items(): save(k + '.wav', v)
I2, tp2 = lufs_gain(mixg)
json.dump([{'t': round(a, 3), 'кадр': round(a * 30), 'событие': b, 'файл': c} for a, b, c in sorted(events)], open(os.path.join(OUT, 'events.json'), 'w'), ensure_ascii=False, indent=1)
print('LUFS before', round(I, 1), 'after', round(I2, 1), 'TP', round(tp2, 1), 'events', len(events))
