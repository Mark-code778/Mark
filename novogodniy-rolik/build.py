# Сборка: panel.html (рабочая, с файлами рядом) и один файл novogodniy_rolik.html для человека.
import base64, os, re, subprocess
ROOT = os.path.dirname(os.path.abspath(__file__))
EDITOR = os.environ.get('VZ_EDITOR')  # путь к assets/vizavi-editor.js из папки навыка
editor = open(EDITOR, encoding='utf-8').read()
STYLE = '<style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style>'

def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()

# 1) рабочая panel.html
panel = f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>С новым наступающим</title>{STYLE}
<script type="importmap">{{"imports":{{"three":"./three/three.module.js","three/addons/":"./three/addons/"}}}}</script></head><body>
<script type="module">import {{ initPanel }} from './src/panel-init.js'; await initPanel({{ systemFonts: false }});</script>
<script>{editor}</script></body></html>'''
open(os.path.join(ROOT, 'panel.html'), 'w', encoding='utf-8').write(panel)

# 2) один файл: модули склеены, шрифты и звук внутри
heroes = rd('src/heroes.js') + '\n' + rd('src/helena.js').replace('const V = (x, y, z) => new THREE.Vector3(x, y, z);\n', '').replace("import * as THREE from 'three';\n", '')
scene = rd('src/scene.js').replace("import { buildTree, buildGirl, rng, clamp, smooth, smoother } from './heroes.js';\n", '').replace('const lerp = (a, b, t) => a + (b - a) * t;\n', '').replace("import { buildHelena } from './helena.js';\n", '')
init = rd('src/panel-init.js').replace("import { createScene } from './scene.js';\n", '')
def strip_three_import(code):  # оставляем импорты three, убираем дубль 'import * as THREE'
    return code
body = heroes + '\n' + scene.replace("import * as THREE from 'three';\n", '') + '\n' + init.replace("import * as THREE from 'three';\n", '')
# поднять все import-строки наверх и убрать повторы
imports, rest = [], []
for line in body.split('\n'):
    (imports if line.startswith('import ') else rest).append(line)
imports = list(dict.fromkeys(imports))
code = '\n'.join(imports) + '\n' + '\n'.join(rest).replace('export async function', 'async function').replace('export function', 'function').replace('export const', 'const')

fonts = {'Lobster': 'Lobster.ttf', 'Marck Script': 'MarckScript.ttf', 'Pacifico': 'Pacifico.ttf', 'Yeseva One': 'YesevaOne.ttf', 'Prata': 'Prata.ttf'}
fd = ',\n'.join(f"'{k}': 'data:font/ttf;base64,{base64.b64encode(open(os.path.join(ROOT, 'fonts', v), 'rb').read()).decode()}'" for k, v in fonts.items())
aud = []
for name, f in [('Музыка', 'music'), ('Атмосфера', 'ambience'), ('Эффекты', 'effects')]:
    m4a = os.path.join(ROOT, 'zvuk', 'panel', f + '.m4a')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ROOT, 'zvuk', 'panel', f + '.wav'), '-c:a', 'aac', '-b:a', '160k', m4a], check=True)
    aud.append(f"{{ name: '{name}', src: 'data:audio/mp4;base64,{base64.b64encode(open(m4a, 'rb').read()).decode()}' }}")
single = f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>С новым наступающим</title>{STYLE}
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}}}</script></head><body>
<script type="module">
{code}
const fontData = {{ {fd} }};
await initPanel({{ fontData, systemFonts: false, girlUrl: 'data:model/gltf-binary;base64,{base64.b64encode(open(os.path.join(ROOT, 'modeli', 'helena.glb'), 'rb').read()).decode()}', audio: [{', '.join(aud)}] }});
</script>
<script>{editor}</script></body></html>'''
out = os.path.join(ROOT, 'novogodniy_rolik.html')
open(out, 'w', encoding='utf-8').write(single)
print('panel.html ok; single file', round(os.path.getsize(out) / 1e6, 2), 'MB')
