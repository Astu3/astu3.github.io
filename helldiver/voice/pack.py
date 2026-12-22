"""Joins the coach's takes into one 24 kHz file.
  pack.py prep <folder>   levels each <line>~<take>.wav and adds quiet room noise around it, into <folder>/heard (for the speech check)
  pack.py join <folder>   takes the best take of each line (picks.json) and writes _coach.wav and coach.json: { line: [start, length] } in seconds"""
import sys, json, wave, array, math, pathlib, random
mode, out, here = sys.argv[1], pathlib.Path(sys.argv[2]), pathlib.Path(__file__).parent
RATE, LOUD = 24000, 6300
def load(f):   # without the silence at both ends
    with wave.open(str(f)) as w:
        assert (w.getnchannels(), w.getsampwidth(), w.getframerate()) == (1, 2, RATE), f
        a = array.array('h', w.readframes(w.getnframes()))
    thr = max(1, max(abs(x) for x in a)) * 0.012
    i0 = next(i for i, x in enumerate(a) if abs(x) > thr); i1 = len(a) - next(i for i, x in enumerate(reversed(a)) if abs(x) > thr)
    return a[max(0, i0 - 240):min(len(a), i1 + 960)]
def save(f, a):
    with wave.open(str(f), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(array.array('h', a).tobytes())
def level(a):  # loudness of the spoken part: the louder half of its 20 ms slices
    e = sorted((sum(x * x for x in a[i:i + 480]) / 480 for i in range(0, max(1, len(a) - 479), 480)), reverse=True); e = e[:max(1, len(e) // 2)]
    return max(1, (sum(e) / len(e)) ** 0.5)
def soft(x): return int(x) if abs(x) < 20000 else int(math.copysign(20000 + 8000 * math.tanh((abs(x) - 20000) / 8000), x))   # rounds off peaks, never clips
if mode == 'prep':
    (out / 'heard').mkdir(exist_ok=True); random.seed(1)
    for f in out.glob('*~*.wav'):
        a = load(f); g = 26000 / max(abs(x) for x in a); room = [int(random.gauss(0, 25)) for _ in range(RATE * 6 // 10)]
        save(out / 'heard' / f.name, room + [int(x * g) for x in a] + room)
else:
    picks, pcm, idx = json.loads((out / 'picks.json').read_text('utf-8-sig')), array.array('h'), {}
    for k in list(json.loads((here / 'lines.json').read_text('utf-8'))) + [f'n{i}' for i in range(1, 41)]:
        a = load(out / f'{k}~{picks[k]}.wav')
        g = LOUD / level(a)                 # every line equally loud
        pcm.extend([0] * (RATE // 4))       # a gap, so MP3 smearing never leaks one line into the next
        idx[k] = [round(len(pcm) / RATE, 3), round(len(a) / RATE, 3)]
        pcm.extend(soft(x * g) for x in a)
    pcm.extend([0] * (RATE // 2)); save(out / '_coach.wav', pcm)
    (here / 'coach.json').write_text(json.dumps({'len': round(len(pcm) / RATE, 3), 'lines': idx}, separators=(',', ':')), 'utf-8')
    print(len(idx), 'lines,', round(len(pcm) / RATE), 's')
