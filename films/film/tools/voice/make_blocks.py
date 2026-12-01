"""script.txt -> блоки для озвучки в ElevenLabs. Один абзац (отделён пустой строкой) = один блок = один запрос.

запуск: python -X utf8 tools/voice/make_blocks.py script.txt blocks
-> blocks/B01.txt, B02.txt ... (старые Bxx.txt в этой папке сначала удаляются; озвученные mp3 остаются)
Печатает число предложений (фильму нужно ровно столько предложений, сколько использует src/film/film.tsx: в «Дважды» 15),
число знаков (= кредиты ElevenLabs) и то, что голос обычно читает плохо: цифры, двоеточия, тире, скобки.
"""
import io, os, re, sys

src, out = sys.argv[1], sys.argv[2]
text = io.open(src, encoding="utf-8-sig").read().replace("\r\n", "\n")
paras = [" ".join(p.split()) for p in re.split(r"\n\s*\n", text) if p.strip()]
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if re.fullmatch(r"B\d\d\.txt", f):
        os.remove(os.path.join(out, f))
for i, p in enumerate(paras, 1):
    io.open(os.path.join(out, "B%02d.txt" % i), "w", encoding="utf-8", newline="\n").write(p + "\n")
body = " ".join(paras)
sents = re.findall(r"[^.!?…]+[.!?…]+[\"»”')\]]*", body)
print("блоков", len(paras), "предложений", len(sents), "знаков", len(body))
for k, s in enumerate(sents):
    print("  %2d %s" % (k, s.strip()[:110]))
warn = sorted(set(re.findall(r"\d+", body)))
if warn:
    print("цифры (напиши их словами, голос читает слова естественнее):", " ".join(warn))
for sign in (":", " - ", "–", "—", "(", ";"):
    if sign in body:
        print("найдено %r: замени на точку или запятую (на этом знаке голос плохо держит паузу)" % sign)
