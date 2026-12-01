"""Проверяет, что на этом компьютере можно собрать фильм. Для каждой программы печатает OK / НЕТ и что установить.

запуск: python -X utf8 tools/check_setup.py
"""
import importlib, os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ok = True


def line(name, good, fix=""):
    global ok
    ok &= good
    print(f"{'OK     ' if good else 'НЕТ    '} {name}" + ("" if good else f"  ->  {fix}"))


def ver(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=30).stdout.strip().split("\n")[0]
    except Exception:
        return ""


line(f"python {sys.version.split()[0]}", sys.version_info >= (3, 9), "установи Python 3.9 или новее")
for mod, pip in (("numpy", "numpy"), ("PIL", "pillow")):
    try:
        importlib.import_module(mod)
        line(f"модуль Python {mod}", True)
    except ImportError:
        line(f"модуль Python {mod}", False, f"python -m pip install {pip}")
node = shutil.which("node")
nv = ver([node, "--version"]) if node else ""
line(f"node {nv}", bool(node) and int(nv.lstrip("v").split(".")[0] or 0) >= 18, "установи Node.js 18 или новее (nodejs.org)")
for tool in ("ffmpeg", "ffprobe"):
    line(tool, bool(shutil.which(tool)), "установи ffmpeg и добавь его в PATH (Windows: winget install Gyan.FFmpeg; Mac: brew install ffmpeg)")
line("npm install выполнен (node_modules/remotion)", os.path.isdir(os.path.join(ROOT, "node_modules", "remotion")), "выполни: npm install")
key = os.environ.get("ELEVENLABS_API_KEY") or os.path.exists(os.path.join(os.path.expanduser("~"), ".elevenlabs", "keys.txt"))
print(("OK      " if key else "ПОТОМ   ") + "ключ ElevenLabs (нужен только для нового голоса: переменная ELEVENLABS_API_KEY или ~/.elevenlabs/keys.txt)")
print("всё готово" if ok else "исправь строки «НЕТ» и запусти проверку ещё раз")
