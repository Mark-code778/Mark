#!/usr/bin/env python3
"""Собирает .ass из JSON-перевода: [{"start": сек, "end": сек, "text": "..."}].

Правила: не больше 2 строк, ~42 символа в строке, перенос ближе к середине,
минимум 1 с на экране (если не мешает следующей реплике), зазор 80 мс между репликами,
скорость чтения — по возможности не выше ~17 символов/с (продлеваем, если есть пауза).
Использование: make_ass.py translation.json style.ass out.ass
"""
import json, sys

MAX_LINE = 42
MIN_DUR = 1.0
GAP = 0.08
MAX_CPS = 17.0
MAX_EXTEND = 1.2


def wrap(text):
    text = " ".join(text.split())
    if "\\N" in text or len(text) <= MAX_LINE:
        return text
    mid = len(text) / 2
    best = None
    for i, ch in enumerate(text):
        if ch == " ":
            # предпочитаем перенос после знаков препинания
            bonus = -6 if i > 0 and text[i - 1] in ",.!?…:;—" else 0
            score = abs(i - mid) + bonus
            if best is None or score < best[0]:
                best = (score, i)
    if best is None:
        return text
    i = best[1]
    return text[:i] + "\\N" + text[i + 1:]


def ts(t):
    t = max(0.0, t)
    cs = int(round(t * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def main(src, style, out):
    items = sorted(json.load(open(src, encoding="utf-8")), key=lambda x: x["start"])
    for k, it in enumerate(items):
        nxt = items[k + 1]["start"] if k + 1 < len(items) else it["end"] + 5
        limit = nxt - GAP
        chars = len(it["text"].replace("\\N", ""))
        want = max(MIN_DUR, chars / MAX_CPS)
        end = it["end"]
        if end - it["start"] < want:
            end = min(it["start"] + want, it["end"] + MAX_EXTEND)
        it["end"] = max(min(end, limit), min(it["end"], limit))
    lines = open(style, encoding="utf-8").read().rstrip("\n") + "\n"
    for it in items:
        lines += f"Dialogue: 0,{ts(it['start'])},{ts(it['end'])},Main,,0,0,0,,{wrap(it['text'])}\n"
    open(out, "w", encoding="utf-8").write(lines)
    print(f"{len(items)} реплик -> {out}")


if __name__ == "__main__":
    main(*sys.argv[1:4])
