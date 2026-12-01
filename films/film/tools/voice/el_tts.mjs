// Озвучка ElevenLabs с метками времени: один блок = один запрос, ОДИН дубль.
// Пишет <name>.mp3 + <name>.align.json (буквы) + <name>.words.json ([{w, s, e}] в секундах) + <name>.meta.json.
//
// запуск:
//   node tools/voice/el_tts.mjs --config <voice.config.json> <block.txt> [out.mp3]   один блок
//   node tools/voice/el_tts.mjs --config <voice.config.json> <dir>                   все Bxx.txt в папке
//   ключи: --seed N (другой seed для ОДНОГО забракованного блока: только с файлом блока, не с папкой),
//          --dry-run (посчитать знаки и показать, какие блоки будут озвучены, без запроса к API)
//
// Один дубль: блок НЕ озвучивается заново, если есть его mp3, align.json, words.json и meta.json, а в meta.json тот же
// хеш текста блока и настроек голоса (voice_id, model_id, language, voice_settings, output_format). Если текст или
// настройки поменялись или не хватает файла (сбой между записями), блок озвучивается заново, а старые файлы уходят
// в <dir>/_replaced/. --seed N на блоке озвучивает его заново с этим seed.
//
// Настройки: voice.config.json рядом с проектом (voice_id, model_id, voice_settings, seed, output_format).
// Ключ: никогда не в папке проекта. Порядок: переменная ELEVENLABS_API_KEY -> строка <key_index> (с 1, # = комментарий)
// файла <keys_file> (по умолчанию ~/.elevenlabs/keys.txt, на Windows %USERPROFILE%\.elevenlabs\keys.txt).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const flag = (k) => { const i = argv.indexOf(k); if (i < 0) return false; argv.splice(i, 1); return true; };
if (flag('--help') || flag('-h') || !argv.length) {
  console.log('node el_tts.mjs --config voice.config.json <block.txt|dir> [out.mp3] [--seed N] [--dry-run]');
  process.exit(0);
}
const cfgPath = opt('--config', 'voice.config.json');
const seedArg = opt('--seed', null);
const dry = flag('--dry-run');
if (!fs.existsSync(cfgPath)) { console.error('нет настроек ' + cfgPath + ' (файл лежит в шаблоне)'); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8').replace(/^﻿/, ''));
const expand = (p) => p.replace(/%USERPROFILE%|^~(?=[\\/])/g, os.homedir());
const LANGUAGE = cfg.language_code || null;
const SEED = Number(cfg.seed ?? 11);
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 16);
const readText = (f) => fs.readFileSync(f, 'utf8').replace(/^﻿/, '').trim();
const SETTINGS = {voice_id: cfg.voice_id, model_id: cfg.model_id || 'eleven_v4', language_code: LANGUAGE,
  voice_settings: cfg.voice_settings || null, output_format: cfg.output_format || 'mp3_44100_192'};
const SETTINGS_SHA = sha(JSON.stringify(SETTINGS));

function key() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  const f = expand(cfg.keys_file || '%USERPROFILE%/.elevenlabs/keys.txt');
  if (!fs.existsSync(f)) { console.error('нет ключа: задай ELEVENLABS_API_KEY или создай ' + f + ' (по ключу на строку)'); process.exit(2); }
  const keys = fs.readFileSync(f, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .map((l) => l.replace(/^\s*(?:export\s+)?ELEVENLABS_API_KEY\s*=\s*["']?([^"'\s]+).*$/, '$1'));
  const k = keys[(Number(process.env.EL_POOL || cfg.key_index || 1)) - 1];
  if (!k) { console.error('key_index больше числа ключей в ' + f); process.exit(2); }
  return k;
}

const sidecars = (out) => ['.align.json', '.words.json', '.meta.json'].map((x) => out.replace(/\.mp3$/, x));

// почему блок нужно озвучить, или null, если сохранённый дубль полный и свежий
function staleReason(text, out) {
  const files = [out, ...sidecars(out)];
  if (!fs.existsSync(out)) return 'new';
  const miss = files.filter((f) => !fs.existsSync(f)).map((f) => path.basename(f));
  if (miss.length) return 'incomplete take, missing ' + miss.join(', ');
  let m;
  try { m = JSON.parse(fs.readFileSync(sidecars(out)[2], 'utf8')); } catch { return 'meta.json unreadable'; }
  if (m.text_sha !== sha(text)) return 'text changed';
  if (m.settings_sha !== SETTINGS_SHA) return 'voice settings changed';
  if (seedArg !== null && Number(seedArg) !== m.seed) return `retake with seed ${seedArg}`;
  return null;
}

function moveAway(out) {
  const dir = path.join(path.dirname(out), '_replaced');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  for (const f of [out, ...sidecars(out)]) {
    if (!fs.existsSync(f)) continue;
    fs.mkdirSync(dir, {recursive: true});
    fs.renameSync(f, path.join(dir, path.basename(f).replace(/^(B\d+)/, `$1_${stamp}`)));
  }
}

async function voice(txt, out) {
  const text = readText(txt);
  const why = staleReason(text, out);
  if (!why) { console.log('уже озвучен (один дубль, заново не озвучиваю)', out); return 0; }
  if (dry) { console.log('проверка', out, text.length, 'знаков -', why); return text.length; }
  if (!cfg.voice_id || cfg.voice_id.startsWith('<')) { console.error('впиши voice_id в ' + cfgPath); process.exit(2); }
  const seed = Number(seedArg ?? SEED);
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${cfg.voice_id}/with-timestamps?output_format=${SETTINGS.output_format}`;
  const body = {text, model_id: SETTINGS.model_id, seed, voice_settings: cfg.voice_settings};
  if (LANGUAGE) body.language_code = LANGUAGE;
  const r = await fetch(url, {method: 'POST', headers: {'xi-api-key': key(), 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  if (!r.ok) { console.error(r.status, (await r.text()).slice(0, 300)); process.exit(1); }
  const j = await r.json(), al = j.alignment, words = []; let cur = null;
  for (let i = 0; i < al.characters.length; i++) {
    const c = al.characters[i];
    if (/\s/.test(c)) { if (cur) words.push(cur); cur = null; continue; }
    if (!cur) cur = {w: '', s: al.character_start_times_seconds[i]};
    cur.w += c; cur.e = al.character_end_times_seconds[i];
  }
  if (cur) words.push(cur);
  if (why !== 'new') { console.log('озвучиваю заново:', out, '-', why); moveAway(out); }
  // каждый файл пишется через временное имя; meta.json идёт последним и отмечает, что дубль полный
  const put = (f, data) => { fs.writeFileSync(f + '.tmp', data); fs.renameSync(f + '.tmp', f); };
  const [fa, fw, fm] = sidecars(out);
  put(out, Buffer.from(j.audio_base64, 'base64'));
  put(fa, JSON.stringify(al));
  put(fw, JSON.stringify(words, null, 1));
  put(fm, JSON.stringify({text_sha: sha(text), settings_sha: SETTINGS_SHA, seed, ...SETTINGS, chars: text.length,
    voiced: new Date().toISOString()}, null, 1));
  console.log('ok', out, al.character_end_times_seconds.at(-1).toFixed(2), 's', why === 'new' ? '' : '(' + why + ')');
  return text.length;
}

const target = argv[0];
if (!target || !fs.existsSync(target)) { console.error('нет такого файла блока или папки: ' + target); process.exit(2); }
let chars = 0;
if (fs.statSync(target).isDirectory()) {
  if (seedArg !== null) { console.error('--seed – для ОДНОГО забракованного блока: укажи его Bxx.txt, а не папку'); process.exit(2); }
  const blocks = fs.readdirSync(target).filter((f) => /^B\d\d\.txt$/.test(f)).sort();
  for (const b of blocks) chars += await voice(path.join(target, b), path.join(target, b.replace(/\.txt$/, '.mp3')));
} else {
  chars += await voice(target, argv[1] || target.replace(/\.txt$/, '.mp3'));
}
console.log('знаков', dry ? 'к отправке' : 'отправлено', chars, dry ? '(проверка, ничего не отправлено)' : '');
