"""Одна команда на последние этапы: звук, рендер, сведение, листы кадров для проверки.

запуск (из папки фильма):
  python -X utf8 tools/film.py sound           музыка + звуковые события (tools/film_sound.py) и итоговый микс с голосом
  python -X utf8 tools/film.py render          картинка без звука (Remotion) + итоговый микс -> out/film.mp4, out/film_sheet.jpg
  python -X utf8 tools/film.py stills 6.5 21   кадры PNG на этих секундах -> out/still_6.5.png ... (быстрый просмотр без полного рендера)
  python -X utf8 tools/film.py all             звук + рендер
Нужно: node и выполненный npm install, ffmpeg и ffprobe в PATH, python с numpy и pillow.

Микс: голос идёт через мягкий компрессор и лимитер; музыка и события приглушаются под голосом
(sidechain); весь микс выводится на -14 LUFS, пики ниже -1.6 dBFS (громкость для YouTube).
out/film_voice_nofx.wav – голос только с музыкой, без событий: по нему удобно проверить, что ни один звук не закрывает слово.
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out")
os.makedirs(OUT, exist_ok=True)
FPS = 25
VOICE = os.path.join(ROOT, "audio", "voice.wav")
WORDS = os.path.join(ROOT, "src", "voice", "words.json")
o = lambda n: os.path.join(OUT, n)


def run(args, **kw):
    print(">", " ".join(a if " " not in a else f'"{a}"' for a in args)[:220])
    subprocess.run(args, check=True, cwd=ROOT, **kw)


def npx():
    p = shutil.which("npx") or shutil.which("npx.cmd")
    if not p:
        sys.exit("npx не найден: установи Node.js 18+ и выполни npm install в папке фильма")
    return p


def loud(path):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "ebur128=peak=sample", "-f", "null", "-"],
                       capture_output=True, text=True, errors="replace").stderr
    i = float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", r, re.M)[-1])
    pk = float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", r, re.M)[-1])
    return i, pk


def sound():
    run([sys.executable, "-X", "utf8", os.path.join("tools", "film_sound.py"), WORDS, o("film")])
    vc = ("aresample=48000,aformat=channel_layouts=stereo,acompressor=threshold=-20dB:ratio=3.5:attack=4:release=90:makeup=1,"
          "alimiter=limit=0.7:level=false:latency=1")
    run(["ffmpeg", "-v", "error", "-y", "-i", VOICE, "-af", vc, "-ar", "48000", o("voice_comp.wav")])
    duck = ("[0:a]asplit=2[v][vk];[vk]apad[vkp];[1:a]volume={g}[m];[m][vkp]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=400[md];"
            "[v][md]amix=inputs=2:duration=longest:normalize=0[o]")
    run(["ffmpeg", "-v", "error", "-y", "-i", o("voice_comp.wav"), "-i", o("film_mix.wav"), "-filter_complex", duck.format(g=0.55),
         "-map", "[o]", "-ar", "48000", o("film_final_raw.wav")])
    run(["ffmpeg", "-v", "error", "-y", "-i", o("voice_comp.wav"), "-i", o("film_music.wav"), "-filter_complex", duck.format(g=0.4278),
         "-map", "[o]", "-ar", "48000", o("film_voice_nofx_raw.wav")])
    i, pk = loud(o("film_final_raw.wav"))
    gain = round(min(-14 - i, -1.6 - pk), 2)
    print(f"микс: {i} LUFS, пик {pk} dBFS -> усиление {gain} dB")
    for a, b in (("film_final_raw.wav", "film_final.wav"), ("film_voice_nofx_raw.wav", "film_voice_nofx.wav")):
        run(["ffmpeg", "-v", "error", "-y", "-i", o(a), "-af", f"volume={gain}dB", o(b)])
    i, pk = loud(o("film_final.wav"))
    print(f"итоговый микс: {i} LUFS, пик {pk} dBFS -> out/film_final.wav")


def render():
    if not os.path.exists(o("film_final.wav")):
        sound()
    run([npx(), "remotion", "render", "src/index.tsx", "Film", "out/film_silent.mp4", "--log=warn"])
    run(["ffmpeg", "-v", "error", "-y", "-i", o("film_silent.mp4"), "-i", o("film_final.wav"), "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", o("film.mp4")])
    run(["ffmpeg", "-v", "error", "-y", "-i", o("film.mp4"), "-vf", "fps=1,scale=320:-1,tile=9x9", "-frames:v", "1", o("film_sheet.jpg")])
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", o("film.mp4")],
                       capture_output=True, text=True).stdout.strip()
    print("готово:", o("film.mp4"), d, "с;  лист кадров (один кадр в секунду):", o("film_sheet.jpg"))


def stills(times):
    for s in times:
        f = round(float(s) * FPS)
        run([npx(), "remotion", "still", "src/index.tsx", "Film", f"out/still_{s}.png", f"--frame={f}", "--log=warn"])


cmd = sys.argv[1] if len(sys.argv) > 1 else "all"
if cmd == "sound":
    sound()
elif cmd == "render":
    render()
elif cmd == "stills":
    stills(sys.argv[2:])
elif cmd == "all":
    sound()
    render()
else:
    sys.exit(__doc__)
