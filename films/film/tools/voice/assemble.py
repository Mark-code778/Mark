"""Склеивает блоки голоса B01..Bnn с ровными паузами (по умолчанию 0,6 с). Блоки остаются ровно такими, как озвучены:
ничего не режется, вдохи не убираются.

запуск: python -X utf8 tools/voice/assemble.py blocks --config voice.config.json --name voice
       пауза между блоками: --gap, иначе "gap" из --config, иначе 0,6 с
       если текст блока поменялся после озвучки (Bxx.meta.json от el_tts.mjs), сборка останавливается
-> <папка_блоков>/<name>.wav, <name>.words.json ([{w, s, e, b}] во времени дорожки), blocks.json ([{block, start, end}])
   потом скопируй: blocks/voice.wav -> audio/voice.wav, blocks/voice.words.json -> src/voice/words.json
"""
import argparse, hashlib, json, os, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument("dir")
ap.add_argument("--gap", type=float, default=None)
ap.add_argument("--config", help="voice.config.json: его \"gap\" берётся, если --gap не задан")
ap.add_argument("--name", default="voice")
A = ap.parse_args()
D = A.dir
name = A.name
GAP = A.gap
if GAP is None and A.config:
    GAP = json.load(open(A.config, encoding="utf-8-sig")).get("gap")
GAP = 0.6 if GAP is None else float(GAP)
blocks_txt = sorted(f for f in os.listdir(D) if re.fullmatch(r"B\d\d\.txt", f))


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())


inputs, words, blocks, t = [], [], [], 0.0
for f in blocks_txt:
    n = f[:-4]
    mp3 = os.path.join(D, n + ".mp3")
    if not os.path.isfile(mp3):
        raise SystemExit("ещё не озвучен: " + n)
    meta = os.path.join(D, n + ".meta.json")
    if os.path.isfile(meta):
        text = open(os.path.join(D, f), encoding="utf-8-sig").read().strip()
        if json.load(open(meta, encoding="utf-8")).get("text_sha") != hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]:
            raise SystemExit(f"{n}: текст поменялся после озвучки, сначала прогони el_tts.mjs на этом блоке")
    else:
        print(f"заметка: у {n} нет meta.json (озвучен старым el_tts.mjs), его текст не проверяется")
    d = dur(mp3)
    for w in json.load(open(os.path.join(D, n + ".words.json"), encoding="utf-8")):
        words.append({"w": w["w"], "s": round(w["s"] + t, 3), "e": round(w["e"] + t, 3), "b": n})
    blocks.append({"block": n, "start": round(t, 3), "end": round(t + d, 3)})
    inputs.append(mp3)
    t += d + GAP
args = ["ffmpeg", "-loglevel", "error", "-y"]
for p in inputs:
    args += ["-i", p]
fl = "".join(f"[{i}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur={GAP}[a{i}];" for i in range(len(inputs)))
fl += "".join(f"[a{i}]" for i in range(len(inputs))) + f"concat=n={len(inputs)}:v=0:a=1[o]"
subprocess.check_call(args + ["-filter_complex", fl, "-map", "[o]", os.path.join(D, name + ".wav")])
json.dump(words, open(os.path.join(D, name + ".words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
json.dump(blocks, open(os.path.join(D, "blocks.json"), "w", encoding="utf-8"), indent=1)
print(name, "всего", round(t - GAP, 2), "с;", len(blocks), "блоков;", len(words), "слов")
