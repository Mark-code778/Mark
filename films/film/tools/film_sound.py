"""Музыкальная подложка и несколько звуковых событий для фильма, синтезированы с нуля (ничего не скачивается, лицензии не нужны).
Время берётся из того же файла слов, что и картинка (src/voice/words.json), поэтому звук и картинка совпадают.
запуск: python -X utf8 tools/film_sound.py src/voice/words.json out/film   -> out/film_music.wav, out/film_sfx.wav, out/film_mix.wav
Правила: событий мало (<= ~9 в минуту, не ближе 2,5 с друг к другу), без вжухов, без тиканья, без звука счётчика. Музыка –
тёмный дышащий пэд, медленное сердцебиение перед первым взрывом, редкое мягкое пианино в спокойных местах, высокий звон
в ушах после первого взрыва и шум плёнки. ЯКОРЯ ниже повторяют якоря из src/film/film.tsx: меняй их вместе."""
import json, re, sys, wave
import numpy as np

words = json.load(open(sys.argv[1], encoding='utf-8'))
out = sys.argv[2]
SR = 48000
norm = lambda s: re.sub(r"[^\w'-]", '', s.lower().replace('ё', 'е').replace('’', "'"))
# предложения – как в src/timing.ts
sents, a = [], 0
for j, x in enumerate(words):
    if re.search(r'[.!?…]["»”\')\]]*$', x['w']) or j == len(words) - 1:
        sents.append((words[a]['s'], x['e'])); a = j + 1
SS = lambda i: sents[i][0]
SE = lambda i: sents[i][1]
def w(i, p):
    q = norm(p)
    for x in words:
        if x['s'] >= SS(i) - 1e-3 and norm(x['w']).startswith(q): return x['s']
    raise SystemExit(f'слово {p} не найдено с предложения {i} и дальше')
TAIL = 3.4                      # как в src/timing.ts
# ---- ЯКОРЯ (держи их такими же, как T в src/film/film.tsx)
END = SE(len(sents) - 1) + TAIL
title = SS(64) - 0.2 + 0.4              # финал
cards = [SS(13) - 0.25, SS(25) - 0.25, SS(56) - 0.25, SS(59) - 0.25]   # 1954, 14 ноября, 1964, 2001
stamps = [w(8, 'history') - 0.1, w(17, 'passed') - 0.3, w(46, 'continued') - 0.3]
tense = w(43, 'tense') - 0.3
s4, s13, s14 = SS(4), SS(13), SS(64)
flash1 = SS(25)                        # только для огибающей пэда: проседание на первом дне в школе
flash2 = tense
aug9 = SS(36)
N = int(END * SR) + SR
t = np.arange(N) / SR
rng = np.random.default_rng(7)

def env_lin(points):
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)
def lp(x, a):            # простой фильтр низких частот
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a * (x[i] - s); y[i] = s
    return y
def lp_fast(x, cutoff):  # фильтр низких частот через FFT, годится для длинных подложек
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))
def hz(n): return 440 * 2 ** ((n - 69) / 12)

# ---- 1. тёмный пэд: ре минор, медленная смена аккордов, слегка расстроенные обертоны, срезаны верха
music = np.zeros(N)
chords = [(0, [38, 45, 50, 53]), (SS(9), [34, 41, 46, 50]), (SS(18), [36, 43, 48, 51]), (SS(25), [38, 45, 50, 53]),
          (SS(35), [41, 48, 53, 57]), (SS(42), [34, 41, 46, 49]), (SS(47), [36, 43, 48, 52]), (SS(53), [38, 45, 50, 53]),
          (SS(60), [34, 41, 46, 50]), (s14, [38, 45, 50, 53, 57])]
pad = np.zeros(N)
for k, (st, notes) in enumerate(chords):
    en = chords[k + 1][0] if k + 1 < len(chords) else END + 1
    i0, i1 = int(max(0, st - 1.5) * SR), min(N, int((en + 1.5) * SR))
    tt = t[i0:i1]
    fade = np.clip((tt - (st - 1.5)) / 3.0, 0, 1) * np.clip(((en + 1.5) - tt) / 3.0, 0, 1)
    seg = np.zeros(len(tt))
    for n in notes:
        for det in (-0.12, 0.0, 0.11):
            f0 = hz(n + det)
            for h in range(1, 7):
                seg += np.sin(2 * np.pi * f0 * h * tt + h * 1.3 + det * 40) / h ** 1.6
    pad[i0:i1] += seg * fade
pad = lp_fast(pad, 900)
# медленно дышит, проседает под вспышками, раскрывается в финале
pad *= 0.75 + 0.25 * np.sin(2 * np.pi * t / 11.0) ** 2
pad *= env_lin([(0, 0), (2.0, 0.7), (SS(24), 0.8), (SS(25) - 0.3, 0.35), (SS(25) + 3, 0.75), (tense - 0.5, 0.9), (tense + 0.4, 0.3),
                (tense + 4, 0.7), (s14, 0.85), (title, 1.0), (END - 0.2, 0), (END + 1, 0)])
music += pad / np.abs(pad).max() * 0.32

# ---- 2. низкий пульс, как медленное сердцебиение, от предложения 4 до первой вспышки, постепенно ускоряется
pulse = np.zeros(N)
bt, p = SS(26), 1.2
while bt < SS(30) - 0.4:
    for off, g in ((0, 1.0), (0.24, 0.6)):
        i = int((bt + off) * SR); L = int(0.35 * SR)
        if i + L < N:
            tt = np.arange(L) / SR
            pulse[i:i + L] += g * np.sin(2 * np.pi * (52 * np.exp(-tt * 3) + 38) * tt) * np.exp(-tt * 9)
    bt += p; p = max(0.72, p * 0.94)
music += pulse * 0.22

# ---- 3. редкий мотив, похожий на пианино (мягкие негармоничные обертоны), только в спокойных местах
def piano(f0, dur=3.5, g=0.12):
    L = int(dur * SR); tt = np.arange(L) / SR
    y = sum(np.sin(2 * np.pi * f0 * h * np.sqrt(1 + 0.0004 * h * h) * tt) * np.exp(-tt * (1.2 + 0.7 * h)) / h for h in range(1, 8))
    return g * y * np.minimum(1, tt / 0.004)
motif = [(1.0, 62), (2.6, 65), (4.4, 69), (6.4, 67),
         (SS(18) + 0.2, 62), (SS(18) + 1.9, 64), (SS(20) + 0.3, 57),
         (SS(36) + 0.4, 62), (SS(36) + 2.0, 65), (SS(38) + 0.4, 69),
         (SS(47) + 0.3, 62), (SS(48) + 0.5, 64), (SS(58) + 0.3, 65), (SS(60) + 0.3, 60),
         (s14 + 0.4, 62), (s14 + 2.0, 65), (s14 + 3.6, 69), (title + 2.5, 74)]
for at, n in motif:
    y = piano(hz(n)); i = int(at * SR); e = min(N, i + len(y)); music[i:e] += y[:e - i]



# ---- 5. мягкий шум плёнки подо всем
hiss = lp_fast(rng.normal(0, 1, N), 5000) * 0.004 * env_lin([(0, 0), (1, 1), (END - 1, 1), (END, 0), (END + 1, 0)])
music += hiss

# ---- звуковые события (6 за 75 с): низкий удар на карточке года, два взрыва, низкий удар на второй карточке даты, глухой удар на штампе, низкий удар в конце
sfx = np.zeros(N)
def add(y, at, g):
    i = int(at * SR); e = min(N, i + len(y)); sfx[i:e] += g * y[:e - i]
def boom(dur=5.0):
    L = int(dur * SR); tt = np.arange(L) / SR
    body = np.sin(2 * np.pi * (60 * np.exp(-tt * 1.5) + 28) * tt) * np.exp(-tt * 1.1)
    rumble = lp_fast(rng.normal(0, 1, L), 180) * np.exp(-tt * 0.7) * 3
    crack = lp_fast(rng.normal(0, 1, L), 2500) * np.exp(-tt * 6) * 0.6
    y = (body + rumble + crack) * np.minimum(1, (dur - tt) / 0.6)
    return y / np.abs(y).max()
def low_hit(dur=3.0):
    L = int(dur * SR); tt = np.arange(L) / SR
    y = np.sin(2 * np.pi * (70 * np.exp(-tt * 4) + 40) * tt) * np.exp(-tt * 2.2) + lp_fast(rng.normal(0, 1, L), 400) * np.exp(-tt * 5) * 0.8
    return y / np.abs(y).max()
def thud():
    L = int(1.2 * SR); tt = np.arange(L) / SR
    y = np.sin(2 * np.pi * (90 * np.exp(-tt * 8) + 50) * tt) * np.exp(-tt * 9) + lp_fast(rng.normal(0, 1, L), 1800) * np.exp(-tt * 30) * 0.7
    return y / np.abs(y).max()
EV = [(c + 0.12, low_hit(1.6), 0.4) for c in cards] + [(s + 0.02, thud(), 0.5) for s in stamps] + [(tense, low_hit(2.4), 0.45), (title, low_hit(2.0), 0.45)]
EV.sort(key=lambda x: x[0])
for k in range(1, len(EV)):
    assert EV[k][0] - EV[k - 1][0] >= 2.5, f'события слишком близко: {EV[k - 1][0]:.2f} {EV[k][0]:.2f}'
for at, y, g in EV: add(y, at, g)

def write(name, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1)
    with wave.open(f'{out}_{name}.wav', 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
music = music[:int(END * SR)]; sfx = sfx[:int(END * SR)]
write('music', music * 0.9); write('sfx', sfx * 0.9); write('mix', (music + sfx) * 0.7)
print('конец', round(END, 2), 'события', [round(e[0], 2) for e in EV])
