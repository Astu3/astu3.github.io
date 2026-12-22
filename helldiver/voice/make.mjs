// Records the coach's lines (lines.json, plus the numbers 1 to 40) with Kokoro-82M (Apache 2.0), a few takes of each, one WAV per take (<line>~<take>.wav).
//   node voice/make.mjs <folder with the downloads> <output folder> [voice] [only,these,lines | 1/8]
// "1/8" records the first of eight shares; make.ps1 runs all eight at once.
// Then make.ps1 keeps the clearest take of each line and joins them into coach.mp3 and coach.json. NOTES.md lists the downloads and where they come from.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const [dl, out, voice = 'am_michael', only] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url));
const mod = f => import(pathToFileURL(path.resolve(dl, f)).href);
const ort = await mod('ort.wasm.bundle.min.mjs'), { phonemize } = await mod('phonemizer.mjs');
ort.env.wasm.wasmBinary = fs.readFileSync(path.join(dl, 'ort-wasm-simd-threaded.wasm')); ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
const RATE = 24000;
// Very short lines are Kokoro's weak spot, so each line is recorded a few ways and make.ps1 keeps the clearest.
// [pace, delivery]: Kokoro picks its delivery by the line's length; a higher number borrows the delivery of a line that much longer.
const TAKES = [[1.1, 0], [1, 0], [1.1, 30], [1.15, 15], [0.9, 0], [0.8, 0]], LONG = 16, LONG_TAKES = 2;

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = ['', '', 'twenty', 'thirty', 'forty'];
const word = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
const lines = JSON.parse(fs.readFileSync(path.join(here, 'lines.json'), 'utf8'));
for (let n = 1; n <= 40; n++) lines[`n${n}`] = word(n)[0].toUpperCase() + word(n).slice(1) + '.';

const vocab = JSON.parse(fs.readFileSync(path.join(dl, 'tokenizer.json'), 'utf8')).model.vocab;
const raw = fs.readFileSync(path.join(dl, `${voice}.bin`)), styles = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const session = await ort.InferenceSession.create(new Uint8Array(fs.readFileSync(path.join(dl, 'model_quantized.onnx'))), { executionProviders:['wasm'] });

// text -> the sound symbols Kokoro was trained on (espeak's spelling turned into misaki's, its training alphabet); punctuation shapes the melody, so it stays
const SPELL = { n3:'θɹˈiː.', n13:'θˈɜːtiːn.', n30:'θˈɜɹɾi.' };   // these came out as "four..." with the usual spelling
const ALPHABET = [['aɪ', 'I'], ['aʊ', 'W'], ['eɪ', 'A'], ['oʊ', 'O'], ['ɔɪ', 'Y'], ['dʒ', 'ʤ'], ['tʃ', 'ʧ'], ['ʲ', ''], ['ɚ', 'əɹ'], ['r', 'ɹ'], ['x', 'k'], ['ɐ', 'ə'], ['ɬ', 'l'],
  ['ɜːɹ', 'ɜɹ'], ['ɜː', 'ɜɹ'], ['ɪə', 'iə'], ['ː', ''], ['o', 'ɔ'], ['ɾ', 'T'], ['ʔ', 't']];
async function sounds(text){
  let s = '';
  for (const part of text.split(/([.,!?]+\s*)/)) s += /^[.,!?]/.test(part) || !part ? part.replace(/\s+/g, ' ') : (await phonemize(part, 'en-us')).join(' ').trim();
  for (const [a, b] of ALPHABET) s = s.replaceAll(a, b);
  return s.trim();
}
async function speak(ph, [speed, more]){
  const ids = [...ph].map(c => vocab[c]).filter(x => x !== undefined), at = Math.min(ids.length + more, 509) * 256;
  const r = await session.run({
    input_ids:new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0].map(BigInt)), [1, ids.length + 2]),
    style:new ort.Tensor('float32', styles.slice(at, at + 256), [1, 256]), speed:new ort.Tensor('float32', [speed], [1]) });
  return Object.values(r)[0].data;
}
function wav(file, a){
  const b = Buffer.alloc(44 + a.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + a.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(a.length * 2, 40);
  a.forEach((x, i) => b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x * 32767))), 44 + i * 2));
  fs.writeFileSync(file, b);
}
fs.mkdirSync(out, { recursive:true });
const [part, of] = /^\d+\/\d+$/.test(only || '') ? only.split('/').map(Number) : [1, 1], names = Object.keys(lines);
for (const k of only && of === 1 ? only.split(',') : names.filter((_, i) => i % of === part - 1)){
  const ph = SPELL[k] || await sounds(lines[k]), n = ph.length > LONG ? LONG_TAKES : TAKES.length;
  for (let t = 0; t < n; t++) wav(path.join(out, `${k}~${t}.wav`), await speak(ph, TAKES[t]));
  console.log(k, `[${ph}]`, n);
}
process.exit(0);
