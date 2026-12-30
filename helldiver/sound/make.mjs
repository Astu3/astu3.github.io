// Makes the game's instruments and impact sounds from scratch (no recordings, no downloads): node sound/make.mjs <output folder>
// Writes _bank.wav and bank.json { len, sync, s:{ name:[start, length, midi note or 0] } }. sound/make.ps1 runs this and encodes bank.mp3.
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2], SR = 32000, TAU = Math.PI * 2;
let seed = 12345; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * rnd(), nz = () => rnd() * 2 - 1;
const hz = m => 440 * 2 ** ((m - 69) / 12), N = s => Math.round(s * SR), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const buf = s => [new Float32Array(N(s)), new Float32Array(N(s))];

// ---- tools ----
class Biquad {
  constructor(type, f, q = 0.707, db = 0){
    const w = TAU * Math.min(f, SR * 0.46) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (db / 40); let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'lp'){ b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp'){ b1 = -(1 + c); b0 = b2 = (1 + c) / 2; } else if (type === 'bp'){ b0 = al; b1 = 0; b2 = -al; }
    else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }       // peak
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  run(x){ const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}
const filt = (a, ...f) => { for (const [t, ...p] of f){ const q = new Biquad(t, ...p); for (let i = 0; i < a.length; i++) a[i] = q.run(a[i]); } return a; };
const both = (B, ...f) => { filt(B[0], ...f); filt(B[1], ...f); return B; };
const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
const noise = n => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = nz(); return a; };
const shape = (B, f) => { for (const a of B) for (let i = 0; i < a.length; i++) a[i] *= f(i / SR); return B; };
const mix = (B, A, g = 1, at = 0, pan = 0) => { const k = N(at), l = g * Math.cos((pan + 1) * Math.PI / 4) * 1.414, r = g * Math.sin((pan + 1) * Math.PI / 4) * 1.414; const S = A.length === 2 && A[0].length ? A : [A, A];
  for (let i = 0; i < S[0].length && i + k < B[0].length; i++){ B[0][i + k] += S[0][i] * l; B[1][i + k] += S[1][i] * r; } return B; };
const sat = (B, d) => { for (const a of B) for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * d) / Math.tanh(d); return B; };
const peak = B => { let m = 0; for (const a of B) for (const x of a) m = Math.max(m, Math.abs(x)); return m; };
const norm = (B, p) => { const k = p / peak(B); for (const a of B) for (let i = 0; i < a.length; i++) a[i] *= k; return B; };
// loudness of the middle of a held note, so every note of an instrument sits at the same level
const level = (B, t, from = 0.5) => { let s = 0, n = 0; const a = N(from), b = Math.min(B[0].length, N(from + 1.5)); for (const c of B) for (let i = a; i < b; i++){ s += c[i] * c[i]; n++; } const k = Math.min(t / Math.sqrt(s / n), 0.95 / peak(B)); for (const c of B) for (let i = 0; i < c.length; i++) c[i] *= k; return B; };
const ends = (B, a, r) => { const n = B[0].length, A = N(a), R = N(r); for (const c of B){ for (let i = 0; i < A; i++) c[i] *= i / A; for (let i = 0; i < R; i++) c[n - 1 - i] *= (i / R) ** 1.5; } return B; };

// ---- a hall, baked into the instruments: noise that dies away, darker as it goes ----
function fft(re, im, inv){
  const n = re.length; for (let i = 1, j = 0; i < n; i++){ let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j){ [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1){ const a = TAU / len * (inv ? 1 : -1), h = len >> 1, wr = new Float64Array(h), wi = new Float64Array(h); for (let k = 0; k < h; k++){ wr[k] = Math.cos(a * k); wi[k] = Math.sin(a * k); }
    for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++){ const u = i + k, v = u + h, x = re[v] * wr[k] - im[v] * wi[k], y = re[v] * wi[k] + im[v] * wr[k]; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; } }
  if (inv) for (let i = 0; i < n; i++){ re[i] /= n; im[i] /= n; }
}
const HALLS = {};
function hall(B, wet, sec = 1.6, dark = 3800){
  const key = `${sec}|${dark}`, m = N(sec);
  const ir = HALLS[key] ||= [0, 1].map(() => { const a = noise(m); let y = 0, s = 0; for (let i = 0; i < m; i++){ const t = i / m, c = 1 - Math.exp(-TAU * dark * (1 - 0.75 * t) / SR); y += (a[i] - y) * c; a[i] = y * Math.exp(-6.2 * t) * Math.min(1, i / N(0.012)); s += a[i] * a[i]; } const k = 1 / Math.sqrt(s); return a.map(x => x * k); });
  let n = 1; while (n < B[0].length + m) n <<= 1;
  return B.map((d, ch) => { const re = new Float64Array(n), im = new Float64Array(n), hr = new Float64Array(n), hi = new Float64Array(n); re.set(d); hr.set(ir[ch]); fft(re, im); fft(hr, hi); for (let i = 0; i < n; i++){ const x = re[i] * hr[i] - im[i] * hi[i], y = re[i] * hi[i] + im[i] * hr[i]; re[i] = x; im[i] = y; } fft(re, im, true); return d.map((x, i) => x + wet * re[i]); });
}

// ---- held instruments: a group of players, each a little out of tune, late and to one side ----
function section(m, sec, { players, cents, vib, vibHz, attack, spread, voice }){
  const B = buf(sec), n = B[0].length, f0 = hz(m);
  // out of tune by even steps around the note, in a mixed order, so the group as a whole is in tune
  const off = Array.from({ length:players }, (_, i) => players > 1 ? cents * (2 * i / (players - 1) - 1) : 0).map(c => [rnd(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (let v = 0; v < players; v++){
    const f = f0 * 2 ** (off[v] / 1200), vh = vibHz * rr(0.88, 1.12), vp = rnd() * TAU, dep = vib * rr(0.6, 1.2) / 1200 * Math.LN2, at = attack * rr(0.7, 1.3), late = rr(0, attack * 0.25), pan = players > 1 ? spread * (2 * v / (players - 1) - 1) : 0;
    const l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4), dr = rr(0.13, 0.4), dp = rnd() * TAU; let p = rnd(); const V = voice(f, v);
    for (let i = 0; i < n; i++){
      const t = i / SR - late; if (t < 0) continue;
      const on = Math.min(1, t / 0.7), w = f * (1 + dep * on * Math.sin(TAU * vh * t + vp) + 0.0012 * Math.sin(TAU * dr * t + dp)), d = w / SR; p += d; if (p >= 1) p -= 1;
      const e = 1 - Math.exp(-3 * t / at), x = V(2 * p - 1 - blep(p, d), t, e, p) * e; B[0][i] += x * l; B[1][i] += x * r;
    }
  }
  return B;
}
function strings(m, sec, short){
  const f = hz(m), B = section(m, sec, { players:short ? 8 : 11, cents:short ? 7 : 9, vib:short ? 0 : 13, vibHz:5.6, attack:short ? 0.02 : 0.26, spread:0.85,
    voice:() => { const lp = new Biquad('lp', clamp(f * 9, 1500, 5200), 0.6), bn = new Biquad('bp', clamp(f * 5, 900, 3800), 0.8), amt = short ? 0.5 : 0.07; return (s, t) => lp.run(s) + bn.run(nz()) * (amt * (short ? Math.exp(-t * 30) : 1) + 0.03); } });
  // the wooden body: a few broad resonances, and less of the synthetic buzz up high
  both(B, ['pk', 290, 1.4, 4], ['pk', 480, 1.8, 3], ['pk', 1100, 1.2, -3], ['pk', 2600, 1, 2.5], ['hp', f * 0.7, 0.7], ['lp', 7000, 0.7]);
  if (short) shape(B, t => Math.exp(-t * (m < 50 ? 6.5 : 9)));
  return hall(B, short ? 0.35 : 0.45);
}
function choir(m, sec){
  const f = hz(m), hi = m >= 58, F = hi ? [[800, 9, 1], [1150, 11, 0.55], [2850, 20, 0.22], [3700, 26, 0.1]] : [[620, 8, 1], [1050, 11, 0.5], [2500, 19, 0.24], [2950, 22, 0.16]];     // "ah"
  const B = section(m, sec, { players:12, cents:13, vib:24, vibHz:5.1, attack:0.42, spread:0.95,
    voice:() => { const k = rr(0.94, 1.06), bank = F.map(([c, q, g]) => [new Biquad('bp', c * k, q * 0.55), g * 3.2]), soft = new Biquad('lp', 2400, 0.6), body = new Biquad('lp', f * 1.6, 0.7), air = new Biquad('bp', 2600, 0.8);
      return s => { const g = soft.run(s); let y = body.run(s) * 0.4; for (const [b, a] of bank) y += b.run(g) * a; return y + air.run(nz()) * 0.012; }; } });
  return hall(both(B, ['hp', f * 0.75, 0.7]), 0.8, 2.2, 3400);
}
function brass(m, sec, stab){
  const f = hz(m), B = section(m, sec, { players:5, cents:6, vib:stab ? 0 : 5, vibHz:4.6, attack:stab ? 0.035 : 0.09, spread:0.6,
    voice:() => { let a = 0, b = 0, c = 0; const top = clamp(f * 11, 1700, 5200); return (s, t) => {       // brighter as it's blown harder: that's what makes it sound like brass
      const e = stab ? Math.min(1, t / 0.03) * Math.exp(-t * 3.4) : Math.min(1, t / 0.07) * (0.62 + 0.38 * Math.exp(-t * 3)) , k = 1 - Math.exp(-TAU * (f * 1.3 + top * e * e) / SR); a += (s - a) * k; b += (a - b) * k; c += (b - c) * Math.min(1, k * 1.8); return c * e; }; } });
  both(B, ['pk', 600, 0.9, 3], ['pk', 1500, 1.1, 2.5], ['hp', f * 0.7, 0.7]); norm(B, 0.8); sat(B, 1.5);
  return hall(B, 0.45, 1.8, 3600);
}
function flute(m, sec){
  const f = hz(m), B = section(m, sec, { players:1, cents:0, vib:14, vibHz:4.8, attack:0.11, spread:0,
    voice:() => { const br = new Biquad('bp', f * 2, 2.5), ch = new Biquad('hp', 2500, 0.7); return (s, t, e, p) => { const w = TAU * p; return Math.sin(w) + 0.34 * Math.sin(2 * w) * e + 0.12 * Math.sin(3 * w) + 0.04 * Math.sin(4 * w) + br.run(nz()) * (0.3 + 0.9 * Math.exp(-t * 14)) + ch.run(nz()) * 0.03 * Math.exp(-t * 20); }; } });
  return hall(B, 0.55, 2.0, 3600);
}
function pluck(m, sec){                                   // a harp string: a burst of noise going round a delay as long as the note
  const L = SR / hz(m), n = N(sec), d = Math.floor(L + 0.5), fr = L + 0.5 - d, line = noise(d + 2), a = new Float32Array(n), pick = Math.max(1, Math.round(d * 0.2));
  let y = 0; for (let i = 0; i < line.length; i++){ y += (line[i] - y) * 0.42; line[i] = y; } const c = line.slice(); for (let i = pick; i < line.length; i++) line[i] -= c[i - pick] * 0.9;
  const loss = 10 ** (-3 * (d / SR) / clamp(3.2 - (m - 48) * 0.035, 1.1, 3.2)); let k = 0, ap = 0, last = 0; const len = d; for (let i = 0; i < n; i++){ const x = line[k], nx = line[(k + 1) % len]; const v = 0.5 * (x + nx) * loss, o = (1 - fr) * v + fr * last; last = v; a[i] = x; line[k] = o; k = (k + 1) % len; }
  const B = [a.slice(), a.slice()]; both(B, ['pk', 260, 1.2, 4], ['hp', hz(m) * 0.6]); return hall(B, 0.5, 1.8, 4200);
}
function bell(m, sec){
  const f = hz(m), B = buf(sec), P = [[0.5, 0.35, 2.4], [1, 1, 1.7], [1.19, 0.42, 1.3], [1.5, 0.3, 1.1], [2, 0.6, 0.95], [2.52, 0.25, 0.6], [2.66, 0.2, 0.55], [3.01, 0.22, 0.45], [4.17, 0.14, 0.3], [5.4, 0.08, 0.2]];
  for (const [r, a, d] of P) for (let ch = 0; ch < 2; ch++){ const w = TAU * f * r * (1 + rr(-0.0008, 0.0008)), ph = rnd() * TAU; for (let i = 0; i < B[ch].length; i++){ const t = i / SR; B[ch][i] += a * Math.sin(w * t + ph) * Math.exp(-t / d * 1.6) * Math.min(1, t / 0.002); } }
  return hall(B, 0.5, 2.2, 5000);
}
function bass(m, sec){
  const f = hz(m), B = section(m, sec, { players:3, cents:5, vib:0, vibHz:5, attack:0.012, spread:0.15, voice:() => { let a = 0, b = 0; return (s, t, e, p) => { const k = 1 - Math.exp(-TAU * (f * 2 + 1300 * Math.exp(-t * 11)) / SR); a += (s - a) * k; b += (a - b) * k; return b + 0.5 * Math.sin(TAU * p); }; } });
  norm(B, 0.8); sat(B, 1.8); return shape(B, t => Math.exp(-t * 2.6));
}

// ---- drums and metal ----
const MODES = [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501];
function drum(f, sec, { decay, glide = 0.35, stick = 0.5, tone = 1, drive = 1.6, wet = 0.4, skin = 2600 }){
  const B = buf(sec), n = B[0].length;
  MODES.forEach((r, k) => { const a = tone * 0.8 / (1 + k * 0.9) * rr(0.8, 1.2), d = decay / (1 + k * 0.75); for (let ch = 0; ch < 2; ch++){ let p = rr(0, 0.6); const pan = 1 + (k ? rr(-0.35, 0.35) : 0); for (let i = 0; i < n; i++){ const t = i / SR; p += TAU * f * r * (1 + glide * Math.exp(-t * 26)) / SR; B[ch][i] += a * pan * Math.sin(p) * Math.exp(-t / d) * Math.min(1, t / 0.0012); } } });
  const s = shape([filt(noise(n), ['lp', skin, 0.7], ['hp', 180]), filt(noise(n), ['lp', skin, 0.7], ['hp', 180])], t => Math.exp(-t * 75) + 0.12 * Math.exp(-t * 14)); mix(B, s, stick * 1.6);
  norm(B, 0.9); sat(B, drive); return hall(B, wet, 1.3, 2600);
}
const hits = (sec, at, make, wet) => { const B = buf(sec); for (const [t, g, p] of at) mix(B, make(), g, t, p); return hall(B, wet, 1.1, 5000); };
const burst = (sec, k, ...f) => { const n = N(sec), a = filt(noise(n), ...f); for (let i = 0; i < n; i++) a[i] *= Math.exp(-i / SR * k); return a; };
function snare(){ const B = hits(0.7, [[0, 1, -0.4], [0.004, 0.8, 0.3], [0.009, 0.7, 0], [0.013, 0.5, 0.6]], () => burst(0.4, 17, ['bp', rr(1700, 2500), 0.5], ['hp', 500]), 0.35); const b = buf(0.3); for (const f of [178, 246]) for (let i = 0; i < b[0].length; i++){ const x = Math.sin(TAU * f * i / SR) * Math.exp(-i / SR * 26); b[0][i] += x * 0.35; b[1][i] += x * 0.35; } return mix(B, b, 0.8); }
const shaker = () => { const B = buf(0.16); for (const c of [0, 1]) B[c].set(filt(noise(B[c].length), ['hp', 5200], ['pk', 8200, 1.2, 5])); return shape(B, t => Math.min(1, t / 0.018) * Math.exp(-t * 34)); };
const block = f => { const B = buf(0.3); for (let i = 0; i < B[0].length; i++){ const t = i / SR, x = Math.sin(TAU * f * t) * Math.exp(-t * 42) + 0.5 * Math.sin(TAU * f * 2.42 * t) * Math.exp(-t * 70) + nz() * 0.3 * Math.exp(-t * 300); B[0][i] = B[1][i] = x; } return hall(B, 0.35, 0.9, 4500); };
function metal(f, sec, d, n = 14, hit = 0.6){ const B = buf(sec), R = [1, 2.76, 5.4, 8.93]; for (let k = 0; k < n; k++){ const r = k < 4 ? R[k] : rr(1.4, 9), a = (k < 4 ? 1 : 0.4) / (1 + r * 0.25), dd = d / (1 + r * 0.3), w = f * r; if (w > 14000) continue; for (let c = 0; c < 2; c++){ const ph = rnd() * TAU, ww = TAU * w * (1 + rr(-0.0015, 0.0015)); for (let i = 0; i < B[c].length; i++){ const t = i / SR; B[c][i] += a * Math.sin(ww * t + ph) * Math.exp(-t / dd) * Math.min(1, t / 0.0006); } } }
  mix(B, burst(0.08, 90, ['hp', 2500]), hit); return hall(B, 0.5, 1.5, 5200); }
function cymbal(sec, env){ const B = buf(sec); for (let c = 0; c < 2; c++){ const a = filt(noise(B[c].length), ['hp', 2600], ['pk', 5200, 0.8, 4]); for (let k = 0; k < 34; k++){ const w = TAU * rr(1900, 11500), ph = rnd() * TAU, g = rr(0.02, 0.07); for (let i = 0; i < a.length; i++) a[i] += g * Math.sin(w * i / SR + ph) * (1 + 0.5 * Math.sin(i / SR * rr(6, 6.01) + ph)); } B[c].set(a); } shape(B, env); return hall(B, 0.3, 1.4, 6000); }
function boom(sec, f1, f2){ const B = buf(sec), n = B[0].length; let p = 0; for (let i = 0; i < n; i++){ const t = i / SR; p += TAU * (f2 + (f1 - f2) * Math.exp(-t * 9)) / SR; const x = Math.sin(p) * Math.exp(-t * 2.4) * Math.min(1, t / 0.002); B[0][i] = B[1][i] = x; } for (const c of [0, 1]){ const r = filt(noise(n), ['lp', 210, 0.8]); for (let i = 0; i < n; i++) B[c][i] += r[i] * 1.6 * Math.exp(-i / SR * 3) ; } mix(B, burst(0.06, 70, ['lp', 1800]), 0.7); norm(B, 0.9); return hall(sat(B, 1.6), 0.4, 1.8, 1500); }

// ---- blows: a body, a crack and what falls off, kept apart so the game can mix them by how hard you hit ----
const fist = f => { const B = buf(0.55), n = B[0].length; let p = 0; for (let i = 0; i < n; i++){ const t = i / SR; p += TAU * f * (1 + 1.7 * Math.exp(-t * 42)) / SR; const x = Math.sin(p) * Math.exp(-t * 11) * Math.min(1, t / 0.001); B[0][i] = B[1][i] = x; } for (const c of [0, 1]){ const s = filt(noise(n), ['lp', rr(550, 850), 0.8]); for (let i = 0; i < n; i++) B[c][i] += s[i] * 1.5 * Math.exp(-i / SR * 34); } norm(B, 0.95); return hall(sat(B, 2.4), 0.18, 0.7, 1800); };
const crack = k => { const B = buf(0.3), c = rr(1300, 2400); for (let j = 0; j < 4 + k % 3; j++) mix(B, burst(0.16, rr(38, 90), ['bp', c * rr(0.7, 1.7), rr(0.8, 2)]), rr(0.5, 1) * 0.8 ** j, j ? rr(0.002, 0.03) : 0, rr(-0.5, 0.5)); norm(B, 0.95); return hall(sat(B, 1.8), 0.25, 0.8, 4500); };
const debris = () => { const B = buf(1.1); let t = 0.03; for (let j = 0; j < 34 && t < 0.95; j++){ const f = rr(700, 4200), s = burst(0.05, rr(90, 200), ['bp', f, rr(2, 7)]); mix(B, s, rr(0.3, 1) * Math.exp(-t * 2.4) * 2, t, rr(-0.8, 0.8)); t += rr(0.006, 0.05) * (1 + t * 1.5); } return hall(B, 0.25, 0.9, 4000); };
const fall = () => { const B = buf(2.6), n = B[0].length; for (const c of [0, 1]){ const r = filt(noise(n), ['lp', 170, 0.9]); let y = 1; for (let i = 0; i < n; i++){ if (i % 900 === 0) y = rr(0.45, 1.3); B[c][i] = r[i] * 3 * y * Math.min(1, i / SR / 0.08) * Math.exp(-i / SR * 1.5); } } for (let j = 0; j < 16; j++){ const t = rr(0, 1.5) ** 1.1, f = rr(60, 150), s = new Float32Array(N(0.3)); for (let i = 0; i < s.length; i++) s[i] = (Math.sin(TAU * f * i / SR * (1 + 0.5 * Math.exp(-i / SR * 40))) + nz() * 0.35) * Math.exp(-i / SR * 18); mix(B, filt(s, ['lp', 900]), rr(0.3, 0.8), t, rr(-0.7, 0.7)); } mix(B, debris(), 0.25, 0.1); mix(B, debris(), 0.18, 0.7); norm(B, 0.9); return hall(sat(B, 1.5), 0.35, 1.5, 1800); };
function growl(sec, f1, f2){                              // a big throat: a rough buzz through moving formants
  const B = buf(sec), n = B[0].length, a = new Float32Array(n); let p = 0, q = 0, j = 1; const F = [[330, 5], [720, 6], [1450, 7], [2500, 8]], bk = F.map(([f, w]) => new Biquad('bp', f * rr(0.85, 1.15), w * 0.5)), air = new Biquad('bp', 900, 0.6);
  for (let i = 0; i < n; i++){ const t = i / SR, u = t / sec, f = f1 * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.6))) * (1 - u) + f2 * u; if (i % 240 === 0) j = rr(0.86, 1.14); const d = f * j / SR; p += d; if (p >= 1) p -= 1; q += TAU * f * 0.5 / SR; const s = (2 * p - 1 - blep(p, d)) * (0.65 + 0.35 * Math.sin(q)) + nz() * 0.35; let y = s * 0.12; bk.forEach((b, k) => { y += b.run(s) * [1.4, 1.1, 0.6, 0.35][k]; }); a[i] = (y + air.run(nz()) * 0.5) * Math.min(1, t / 0.09) * Math.min(1, (sec - t) / (sec * 0.45)) ** 1.3; }
  B[0].set(a); B[1].set(a); norm(B, 0.9); return hall(sat(B, 2.6), 0.4, 1.6, 2400); }
const woosh = (sec, a, b) => { const B = buf(sec); for (const c of [0, 1]){ const n = noise(B[c].length); let l = 0, h = 0; for (let i = 0; i < n.length; i++){ const u = i / n.length, f = a * (b / a) ** u, k = 2 * Math.sin(Math.PI * f / SR); l += k * h; const hp = n[i] - l - 0.9 * h; h += k * hp; B[c][i] = h * Math.sin(Math.PI * u ** 0.7) ** 1.6; } } return hall(B, 0.15, 0.7, 4000); };
const flop = f => { const B = buf(0.6); let p = 0; for (let i = 0; i < B[0].length; i++){ const t = i / SR; p += TAU * f * (0.6 + 0.6 * Math.exp(-t * 9)) / SR; B[0][i] = B[1][i] = (Math.sin(p) + 0.35 * Math.sin(2.02 * p)) * Math.exp(-t * 8) * Math.min(1, t / 0.004); } mix(B, burst(0.2, 24, ['lp', 420]), 1.2); return hall(both(B, ['lp', 700]), 0.3, 0.9, 1200); };
const timber = f => { const B = buf(0.4); for (const [r, a, d] of [[1, 1, 24], [1.71, 0.6, 32], [2.9, 0.4, 48], [4.3, 0.2, 70]]) for (let i = 0; i < B[0].length; i++){ const t = i / SR, x = a * Math.sin(TAU * f * r * t) * Math.exp(-t * d) * Math.min(1, t / 0.0008); B[0][i] += x; B[1][i] += x; } mix(B, burst(0.07, 80, ['lp', 2600]), 0.9); return hall(B, 0.25, 0.8, 2800); };

// ---- the bank ----
const list = [];
const add = (name, note, B, a = 0.001, r = 0.08) => list.push([name, note, ends(B, a, r)]);
add('sync', 0, norm(burstStereo(), 0.95));
function burstStereo(){ const B = buf(0.12); for (let i = 0; i < B[0].length; i++) B[0][i] = B[1][i] = Math.sin(TAU * 900 * i / SR) * Math.exp(-i / SR * 60); return B; }
const held = (n, notes, sec, f, lv, r = 0.9, from) => notes.forEach(m => add(`${n}${m}`, m, level(f(m, sec), lv, from), 0.004, r));
held('str', [36, 43, 50, 57, 64, 71], 4.1, m => strings(m, 4.1), 0.17);
held('cho', [50, 56, 62, 68, 74], 4.1, choir, 0.17);
held('brs', [38, 45, 52, 59, 66, 73], 2.6, m => brass(m, 2.6), 0.19, 0.8, 0.3);
held('stb', [38, 45, 52, 59], 0.95, m => brass(m, 0.95, true), 0.2, 0.4, 0.02);
held('spc', [38, 45, 52, 59, 66, 73], 0.55, m => strings(m, 0.55, true), 0.14, 0.3, 0.01);
held('flt', [65, 72, 79], 2.4, flute, 0.17, 0.7, 0.3);
held('hrp', [48, 55, 62, 69, 76], 2.0, pluck, 0.13, 0.7, 0.01);
held('bel', [69, 81], 2.6, bell, 0.12, 0.9, 0.05);
held('bas', [26, 32, 38], 0.95, bass, 0.24, 0.25, 0.02);
const one = (n, k, p, f, r) => { for (let i = 0; i < k; i++) add(k > 1 ? `${n}~${i}` : n, 0, norm(f(i), p), 0.0005, r || 0.12); };
one('low', 3, 0.95, i => drum([56, 59, 54][i], 1.3, { decay:0.42, stick:0.45 }), 0.4);
one('mid', 3, 0.92, i => drum([98, 103, 94][i], 0.8, { decay:0.2, stick:0.6, skin:3200, wet:0.35 }), 0.3);
one('high', 2, 0.9, i => drum([172, 181][i], 0.5, { decay:0.1, stick:0.8, skin:4800, wet:0.3 }), 0.2);
one('snr', 2, 0.9, snare, 0.2); one('shk', 2, 0.9, shaker, 0.03); one('blk', 2, 0.9, i => block([820, 1090][i])); one('anv', 2, 0.9, i => metal([930, 1010][i], 1.1, 0.42), 0.4);
one('crs', 1, 0.9, () => cymbal(2.6, t => Math.min(1, t / 0.002) * (Math.exp(-t * 2) + 0.4 * Math.exp(-t * 14))), 0.8);
one('swl', 1, 0.9, () => cymbal(2.0, t => (t / 1.9) ** 3 * (t < 1.9 ? 1 : 0.1)), 0.1);
one('boom', 1, 0.95, () => boom(2.0, 95, 34), 0.8);
one('fist', 4, 0.95, i => fist([68, 62, 74, 58][i])); one('crk', 5, 0.95, crack); one('deb', 4, 0.9, debris, 0.2); one('fall', 2, 0.95, fall, 0.6);
one('gwl', 3, 0.95, i => growl([1.7, 1.4, 1.9][i], [74, 88, 66][i], [44, 50, 38][i]), 0.3); one('wsh', 3, 0.9, i => woosh([0.34, 0.42, 0.3][i], [420, 320, 520][i], [1900, 1500, 2600][i]), 0.05);
one('flop', 2, 0.9, i => flop([120, 105][i])); one('tim', 3, 0.9, i => timber([205, 235, 185][i])); one('cln', 3, 0.9, i => metal([610, 720, 540][i], 0.8, 0.22, 12, 1), 0.3);

const GAP = 0.06; let len = 0.1; const idx = {}; for (const [n, m, B] of list){ idx[n] = [+len.toFixed(4), +(B[0].length / SR).toFixed(3), m]; len += B[0].length / SR + GAP; }
const n = N(len), b = Buffer.alloc(44 + n * 4);
b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
for (const [name, , B] of list){ const o = N(idx[name][0]); for (let i = 0; i < B[0].length; i++) for (const c of [0, 1]){ const x = B[c][i]; if (!Number.isFinite(x)) throw new Error(`${name} went wrong`); b.writeInt16LE(Math.round(clamp(x, -1, 1) * 32700), 44 + (o + i) * 4 + c * 2); } }
fs.writeFileSync(path.join(out, '_bank.wav'), b);
fs.writeFileSync(path.join(out, 'bank.json'), JSON.stringify({ len:+(n / SR).toFixed(3), s:idx }));
console.log(list.length, 'sounds', (n / SR).toFixed(1), 's');
