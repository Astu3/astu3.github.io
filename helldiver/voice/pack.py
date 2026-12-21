"""Joins the coach's WAVs into one 24 kHz file and writes coach.json: { line: [start, length] } in seconds."""
import sys, json, wave, array, pathlib
out, here = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent
RATE, pcm, idx = 24000, array.array('h'), {}
names = list(json.loads((here / 'lines.json').read_text('utf-8'))) + [f'n{i}' for i in range(1, 41)]
for k in names:
    with wave.open(str(out / f'{k}.wav')) as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2, k
        r, a = w.getframerate(), array.array('h', w.readframes(w.getnframes()))
    if r != RATE:   # linear resample
        n = int(len(a) * RATE / r); a = array.array('h', (int(a[int(i * r / RATE)] * (1 - (i * r / RATE) % 1) + a[min(len(a) - 1, int(i * r / RATE) + 1)] * ((i * r / RATE) % 1)) for i in range(n)))
    peak = max(1, max(abs(x) for x in a)); thr = peak * 0.012
    i0 = next(i for i, x in enumerate(a) if abs(x) > thr); i1 = len(a) - next(i for i, x in enumerate(reversed(a)) if abs(x) > thr)
    a = a[max(0, i0 - 240):min(len(a), i1 + 960)]
    g = 28000 / peak
    pcm.extend([0] * (RATE // 4))           # a gap, so MP3 smearing never leaks one line into the next
    idx[k] = [round(len(pcm) / RATE, 3), round(len(a) / RATE, 3)]
    pcm.extend(int(x * g) for x in a)
pcm.extend([0] * (RATE // 2))
with wave.open(str(out / '_coach.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm.tobytes())
(here / 'coach.json').write_text(json.dumps({'len': round(len(pcm) / RATE, 3), 'lines': idx}, separators=(',', ':')), 'utf-8')
print(len(idx), 'lines,', round(len(pcm) / RATE), 's')
