// Math questions are made fresh each time by small generators, one set per grade (K = 0 … 12).
// Each generator returns { q, a, w: [wrong answers], t: topic }. The app shuffles the choices.
'use strict';

const MATH = (() => {
  const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; };
  const fix = (x, p = 2) => String(+x.toFixed(p));
  const neg = n => n < 0 ? '−' + Math.abs(n) : String(n);
  const money = c => '$' + (c / 100).toFixed(2);
  const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

  // Wrong answers near the right one, never equal to it, never repeated.
  function near(a, offs = [1, -1, 2, -2, 10, -10], min = 0) {
    const out = new Set();
    for (const o of offs.sort(() => Math.random() - 0.5)) {
      const v = a + o;
      if (v !== a && v >= min) out.add(v);
      if (out.size === 3) break;
    }
    let k = 3;
    while (out.size < 3) { const v = a + k++; if (v !== a) out.add(v); }
    return [...out];
  }
  const N = (q, a, w, t) => ({ q, a: String(a), w: w.map(String), t });
  const nearN = (q, a, t, offs, min) => N(q, a, near(a, offs, min), t);

  const ITEMS = ['🍎', '⭐', '🐟', '🎈', '🍪', '🐞', '🌼', '🚗'];

  const G = [];

  // ── Kindergarten ──
  G[0] = [
    () => { const n = R(3, 10), e = pick(ITEMS); return nearN(`How many?\n${e.repeat(n)}`, n, 'Counting', [1, -1, 2, -2], 1); },
    () => { const a = R(1, 4), b = R(1, 5 - a + 1); return nearN(`${a} + ${b} = ?`, a + b, 'Adding within 10', [1, -1, 2, 3], 0); },
    () => { const a = R(3, 9), b = R(1, a - 1); return nearN(`${a} − ${b} = ?`, a - b, 'Taking away', [1, -1, 2, -2], 0); },
    () => { const a = R(1, 18); return nearN(`What number comes right after ${a}?`, a + 1, 'Counting order', [1, -1, -2, 10]); },
    () => { const s = new Set(); while (s.size < 4) s.add(R(1, 20)); const v = [...s]; const m = Math.max(...v); return N('Which number is the biggest?', m, v.filter(x => x !== m), 'Comparing numbers'); },
    () => pick([
      N('Which shape has 3 sides?', 'Triangle', ['Square', 'Circle', 'Rectangle'], 'Shapes'),
      N('Which shape is round, with no corners?', 'Circle', ['Square', 'Triangle', 'Rectangle'], 'Shapes'),
      N('How many sides does a square have?', 4, [3, 5, 6], 'Shapes'),
      N('A ball is shaped like a…', 'Sphere', ['Cube', 'Cone', 'Cylinder'], 'Shapes'),
    ]),
    () => { const n = R(2, 5); return N(`Which number is the same as ten and ${n} more?`, 10 + n, [n, 10 + n + 1, 10 - n], 'Teen numbers'); },
  ];

  // ── 1st grade ──
  G[1] = [
    () => { const a = R(5, 9), b = R(4, 9); return nearN(`${a} + ${b} = ?`, a + b, 'Adding within 20', [1, -1, 2, -2, 10]); },
    () => { const a = R(11, 18), b = R(3, 9); return nearN(`${a} − ${b} = ?`, a - b, 'Subtracting within 20', [1, -1, 2, -2]); },
    () => { const a = R(3, 9), s = R(11, 17); return nearN(`${a} + ? = ${s}`, s - a, 'Missing numbers', [1, -1, 2, a]); },
    () => { const t = R(2, 9), o = R(0, 9); return N(`How many tens are in ${t}${o}?`, t, near(t, [1, -1, 2]).slice(0, 2).concat(o === t ? [t + 3] : [o]), 'Tens and ones'); },
    () => { const a = R(2, 9) * 10, b = R(1, 9) * 10 > a ? R(1, 9) * 10 : R(1, 9); return nearN(`${a} + ${b} = ?`, a + b, 'Adding tens', [10, -10, 1, -1]); },
    () => { const n = R(20, 89); return nearN(`What is 10 more than ${n}?`, n + 10, 'Ten more, ten less', [1, -10, 11, 100]); },
    () => { const h = R(1, 12); return N(`The long hand points to 12 and the short hand points to ${h}. What time is it?`, `${h}:00`, [`12:${String(h * 5 % 60).padStart(2, '0')}`, `${h}:30`, `${h % 12 + 1}:00`], 'Telling time'); },
    () => { const a = R(3, 7), b = R(2, 6); return nearN(`Sam has ${a} red marbles and ${b} blue marbles. How many marbles does Sam have?`, a + b, 'Word problems', [1, -1, 2, -2]); },
  ];

  // ── 2nd grade ──
  G[2] = [
    () => { const a = R(25, 68), b = R(17, 29); return nearN(`${a} + ${b} = ?`, a + b, 'Adding 2-digit numbers', [10, -10, 1, -1]); },
    () => { const a = R(52, 95), b = R(18, 39); return nearN(`${a} − ${b} = ?`, a - b, 'Subtracting with regrouping', [10, -10, 2, -2]); },
    () => { const h = R(1, 9), t = R(0, 9), o = R(1, 9); return N(`In the number ${h}${t}${o}, what is the value of the ${h}?`, h * 100, [h, h * 10, h * 1000], 'Place value'); },
    () => { const q = R(1, 3), d = R(1, 4), n = R(0, 4); const c = q * 25 + d * 10 + n * 5; return nearN(`You have ${q} quarter${q > 1 ? 's' : ''}, ${d} dime${d > 1 ? 's' : ''} and ${n} nickel${n !== 1 ? 's' : ''}. How many cents is that?`, c, 'Money', [5, -5, 10, -10, 15]); },
    () => { const s = pick([5, 10, 100]), st = s * R(1, 6); return nearN(`Skip count by ${s}s: ${st}, ${st + s}, ${st + 2 * s}, ?`, st + 3 * s, 'Skip counting', [s, -s, 1, 2 * s]); },
    () => { const n = R(11, 99); const even = n % 2 === 0; return N(`Is ${n} even or odd?`, even ? 'Even' : 'Odd', [even ? 'Odd' : 'Even', 'Both', 'Neither'], 'Even and odd'); },
    () => { const a = R(120, 480), b = R(110, 390); return nearN(`${a} + ${b} = ?`, a + b, 'Adding 3-digit numbers', [100, -100, 10, -10]); },
    () => { const r = R(2, 5), c = R(2, 5); return nearN(`Chairs are set up in ${r} rows with ${c} chairs in each row. How many chairs?`, r * c, 'Arrays', [r, -c, 1, -1, r + c - r * c]); },
  ];

  // ── 3rd grade ──
  G[3] = [
    () => { const a = R(3, 9), b = R(4, 9); return nearN(`${a} × ${b} = ?`, a * b, 'Multiplication facts', [a, -a, b, -b, 1]); },
    () => { const b = R(3, 9), a = R(3, 9) * b; return nearN(`${a} ÷ ${b} = ?`, a / b, 'Division facts', [1, -1, 2, -2]); },
    () => { const n = R(110, 989); const r = Math.round(n / 100) * 100; return N(`Round ${n} to the nearest hundred.`, r, [Math.round(n / 10) * 10 === r ? r + 10 : Math.round(n / 10) * 10, r === Math.floor(n / 100) * 100 ? r + 100 : r - 100, Math.floor(n / 100) * 100 + 50], 'Rounding'); },
    () => { const [a, b] = pick([[2, 3], [3, 4], [2, 8], [4, 6], [3, 5]]); return N(`Which fraction is bigger: 1/${a} or 1/${b}?`, `1/${a}`, [`1/${b}`, 'They are equal'], 'Comparing fractions'); },
    () => { const l = R(3, 9), w = R(2, 8); return N(`A rectangle is ${l} cm long and ${w} cm wide. What is its area?`, `${l * w} square cm`, [...new Set([2 * (l + w), l + w, l * w + l, l * w - w].filter(x => x !== l * w))].slice(0, 3).map(x => `${x} square cm`), 'Area'); },
    () => { const l = R(3, 12), w = R(2, 9); return N(`A rectangle is ${l} m long and ${w} m wide. What is its perimeter?`, `${2 * (l + w)} m`, [...new Set([l * w, l + w, 2 * l + w].filter(x => x !== 2 * (l + w)))].slice(0, 3).map(x => `${x} m`), 'Perimeter'); },
    () => { const p = R(3, 8), k = R(4, 9); return nearN(`There are ${p * k} cookies shared equally by ${p} kids. How many does each kid get?`, k, 'Division word problems', [1, -1, p, 2]); },
    () => { const m = R(10, 45), s = R(1, 11); return N(`A movie starts at ${s}:${String(m).padStart(2, '0')} and lasts 1 hour 15 minutes. When does it end?`, (() => { let h = s + 1, mm = m + 15; if (mm >= 60) { mm -= 60; h++; } h = (h - 1) % 12 + 1; return `${h}:${String(mm).padStart(2, '0')}`; })(), (() => { const o = []; let h = s + 1, mm = m + 15; if (mm >= 60) { mm -= 60; h++; } h = (h - 1) % 12 + 1; o.push(`${h}:${String((mm + 15) % 60).padStart(2, '0')}`, `${(h % 12) + 1}:${String(mm).padStart(2, '0')}`, `${s}:${String((m + 15) % 60).padStart(2, '0')}`); return o; })(), 'Elapsed time'); },
  ];

  // ── 4th grade ──
  G[4] = [
    () => { const a = R(23, 89), b = R(12, 48); return nearN(`${a} × ${b} = ?`, a * b, 'Multi-digit multiplication', [a, -a, b * 10, -b * 10, 10]); },
    () => { const d = R(3, 9), q = R(21, 98), r = R(1, d - 1); const n = d * q + r; return N(`${n} ÷ ${d} = ?`, `${q} R${r}`, [`${q} R${r + 1 < d ? r + 1 : r - 1}`, `${q + 1} R${r}`, `${q - 1} R${r}`], 'Division with remainders'); },
    () => { const d = pick([3, 4, 5, 6]), n = R(1, d - 1), k = R(2, 4); return N(`Which fraction equals ${n}/${d}?`, `${n * k}/${d * k}`, [`${n + k}/${d + k}`, `${n * k}/${d}`, `${n}/${d * k}`], 'Equivalent fractions'); },
    () => { const d = pick([5, 6, 8, 10, 12]), a = R(1, d - 2), b = R(1, d - 1 - a); return N(`${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, [`${a + b}/${d * 2}`, `${a * b}/${d}`, `${a + b + 1}/${d}`], 'Adding fractions'); },
    () => { const a = R(11, 98) / 100, b = R(1, 9) / 10; const big = Math.max(a, b); return N(`Which decimal is greater: ${fix(a)} or ${fix(b)}?`, fix(big), [fix(Math.min(a, b)), 'They are equal', 'You can\'t tell'], 'Comparing decimals'); },
    () => { const p = pick([12, 18, 20, 24, 30, 36]); const fs = []; for (let i = 1; i <= p; i++) if (p % i === 0) fs.push(i); const not = [5, 7, 9, 11, 13, 14, 16].filter(x => p % x !== 0); const w = not.sort(() => Math.random() - .5).slice(0, 3); return N(`Which number is a factor of ${p}?`, pick(fs.filter(x => x > 1 && x < p)), w, 'Factors'); },
    () => { const a = R(25, 80); return N(`Two angles together make a right angle (90°). One is ${a}°. What is the other?`, `${90 - a}°`, [`${180 - a}°`, `${100 - a}°`, `${80 - a}°`], 'Angles'); },
    () => { const n = R(1200, 9800); return N(`What is ${n.toLocaleString()} rounded to the nearest thousand?`, (Math.round(n / 1000) * 1000).toLocaleString(), [(Math.floor(n / 1000) * 1000 === Math.round(n / 1000) * 1000 ? Math.ceil(n / 1000) * 1000 : Math.floor(n / 1000) * 1000).toLocaleString(), (Math.round(n / 100) * 100).toLocaleString(), (Math.round(n / 10000) * 10000 || 10000).toLocaleString()].filter((x, i, s) => s.indexOf(x) === i && x !== (Math.round(n / 1000) * 1000).toLocaleString()).concat(['1,000', '100,000']).slice(0, 3), 'Rounding'); },
  ];

  // ── 5th grade ──
  G[5] = [
    () => { const a = R(12, 89) / 10, b = R(2, 9); return N(`${fix(a, 1)} × ${b} = ?`, fix(a * b, 2), [fix(a * b * 10, 2), fix(a * b / 10, 3), fix(a * b + b, 2)], 'Multiplying decimals'); },
    () => { const d = R(12, 35), q = R(14, 68); return nearN(`${d * q} ÷ ${d} = ?`, q, 'Long division', [1, -1, 10, -10, 2]); },
    () => { const [a, b] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [2, 7]]); return N(`1/${a} + 1/${b} = ?`, frac(a + b, a * b), [`2/${a + b}`, `1/${a + b}`, `2/${a * b}`], 'Adding unlike fractions'); },
    () => { const d = pick([3, 4, 5, 8]), n = R(1, d - 1), w = R(2, 6) * d; return nearN(`What is ${n}/${d} of ${w}?`, w * n / d, 'Fraction of a number', [w / d, -1, n, d].filter(x => x)); },
    () => { const l = R(2, 9), w = R(2, 6), h = R(2, 5); return N(`A box is ${l} by ${w} by ${h} inches. What is its volume?`, `${l * w * h} cubic in`, [`${l + w + h} cubic in`, `${2 * (l * w + w * h + l * h)} cubic in`, `${l * w} cubic in`], 'Volume'); },
    () => { const a = R(2, 9), b = R(2, 9), c = R(2, 6); return N(`${a} + ${b} × ${c} = ?`, a + b * c, [(a + b) * c, a * b + c, a + b + c], 'Order of operations'); },
    () => { const n = R(12, 987) / 100, p = pick([10, 100, 1000]); return N(`${fix(n)} × ${p} = ?`, fix(n * p, 2), [fix(n * p / 10, 3), fix(n * p * 10, 2), fix(n + p, 2)], 'Powers of ten'); },
    () => { const x = R(1, 7), y = R(1, 7); return N(`On a grid, start at (0, 0). Go ${x} right and ${y} up. Where are you?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${x + y}, 0)`, `(0, ${x + y})`].filter(s => s !== `(${x}, ${y})`).concat([`(${x}, ${y + 1})`]).slice(0, 3), 'Coordinate grid'); },
  ];

  // ── 6th grade ──
  G[6] = [
    () => { const p = R(3, 9) * 100, n = R(2, 8); return N(`${n} pounds of apples cost ${money(p * n)}. What is the price per pound?`, money(p), [money(p * n / 2), money(p + 50), money(p - 25)], 'Unit rates'); },
    () => { const [a, b, c, d] = pick([[1, 2, 1, 4], [2, 3, 1, 6], [3, 4, 1, 2], [2, 5, 1, 10], [3, 8, 1, 4], [5, 6, 1, 3]]); return N(`${a}/${b} ÷ ${c}/${d} = ?`, frac(a * d, b * c), [frac(a * c, b * d), frac(b * c, a * d), frac(a + c, b + d)], 'Dividing fractions'); },
    () => { const p = pick([10, 20, 25, 30, 40, 50, 75]), n = R(2, 16) * 20; return nearN(`What is ${p}% of ${n}?`, n * p / 100, 'Percents', [n / 10, -n / 20, n * p / 1000 - n * p / 100, 5].filter(x => x)); },
    () => { const a = R(-12, -2); return N(`What is the absolute value of ${neg(a)}?`, -a, [neg(a), '0', String(-a + 1)], 'Absolute value'); },
    () => { const x = R(2, 9), a = R(2, 7), b = R(1, 12); return nearN(`If x = ${x}, what is ${a}x + ${b}?`, a * x + b, 'Evaluating expressions', [a, -b, x, 10].filter(Boolean)); },
    () => { const x = R(3, 15), a = R(2, 9); return nearN(`Solve: ${a}x = ${a * x}`, x, 'One-step equations', [a, 1, -1, a * x - x - x].filter(v => v !== 0)); },
    () => { const b = R(3, 12) * 2, h = R(3, 11); return N(`A triangle has base ${b} cm and height ${h} cm. What is its area?`, `${b * h / 2} sq cm`, [`${b * h} sq cm`, `${b + h} sq cm`, `${b * h / 2 + h} sq cm`], 'Area of triangles'); },
    () => { const v = Array.from({ length: 5 }, () => R(2, 20)); const s = v.reduce((x, y) => x + y); const v2 = [...v]; v2[4] += (5 - s % 5) % 5; const m = v2.reduce((x, y) => x + y) / 5; const sorted = [...v2].sort((x, y) => x - y); const w = new Set([sorted[2], m + 1, m - 1, Math.max(...v2) - Math.min(...v2)].filter(x => x !== m)); return N(`What is the mean (average) of ${v2.join(', ')}?`, m, [...w].slice(0, 3), 'Mean'); },
  ];

  // ── 7th grade ──
  G[7] = [
    () => { const a = R(-15, -3), b = R(4, 15); return N(`${neg(a)} + ${b} = ?`, neg(a + b), [neg(-(a + b) || 1), neg(a - b), neg(b - a)].filter((x, i, s) => s.indexOf(x) === i && x !== neg(a + b)).concat([neg(a + b + 2)]).slice(0, 3), 'Adding integers'); },
    () => { const a = R(-9, -2), b = R(-9, -2); return N(`${neg(a)} × (${neg(b)}) = ?`, a * b, [neg(-a * b), neg(a + b), String(a * b + 1)], 'Multiplying integers'); },
    () => { const p = pick([10, 20, 25, 15]), c = R(2, 12) * 20; return N(`A $${c} jacket is ${p}% off. What is the sale price?`, '$' + fix(c * (1 - p / 100)), ['$' + fix(c * p / 100), '$' + fix(c - p), '$' + fix(c * (1 + p / 100))], 'Discounts'); },
    () => { const a = R(2, 6), b = R(3, 9) * a, c = R(2, 7); return nearN(`Solve the proportion: ${a}/${b} = ${c}/x`, b * c / a, 'Proportions', [c, -c, a, b].filter(v => v !== 0)); },
    () => { const x = R(2, 12), a = R(2, 8), b = R(2, 20); return nearN(`Solve: ${a}x + ${b} = ${a * x + b}`, x, 'Two-step equations', [1, -1, 2, b]); },
    () => { const r = R(2, 10); return N(`A circle has radius ${r}. What is its area? (Use π)`, `${r * r}π`, [`${2 * r}π`, `${r}π`, `${4 * r * r}π`], 'Circles'); },
    () => { const r = R(1, 5), b = R(2, 6), g = R(1, 4); const t = r + b + g; return N(`A bag has ${r} red, ${b} blue and ${g} green marbles. What is the chance of pulling a blue one?`, frac(b, t), [frac(1, 3), frac(b, t - b) === frac(b, t) ? frac(r, t) : frac(b, t - b), frac(b, r + b === t ? t + 1 : r + b)].filter((x, i, s) => x !== frac(b, t) && s.indexOf(x) === i).concat([frac(g, t), frac(r, t)]).filter((x, i, s) => s.indexOf(x) === i && x !== frac(b, t)).slice(0, 3), 'Probability'); },
    () => { const a = R(2, 5), b = R(3, 12), c = a * R(2, 6) + b; return N(`Solve: ${a}x + ${b} > ${c}`, `x > ${(c - b) / a}`, [`x < ${(c - b) / a}`, `x > ${c - b}`, `x > ${(c + b) / a}`], 'Inequalities'); },
  ];

  // ── 8th grade ──
  G[8] = [
    () => { const a = R(2, 6), b = R(2, 6); return N(`Simplify: x^${a} · x^${b}`, `x^${a + b}`, [`x^${a * b}`, `2x^${a + b}`, `x^${a + b + 1}`].map(sup), 'Exponent rules', true); },
    () => { const m = R(11, 99) / 10, e = R(3, 8); const n = Math.round(m * 10 ** e); return N(`Write ${n.toLocaleString()} in scientific notation.`, `${fix(m, 1)} × 10^${e}`, [`${fix(m, 1)} × 10^${e + 1}`, `${Math.round(m * 10)} × 10^${e}`, `${fix(m, 1)} × 10^${e - 1}`].map(sup), 'Scientific notation', true); },
    () => { const x = R(-6, 9), a = R(5, 9), c = R(2, a - 1), b = pick([-9, -7, -5, -3, -2, 2, 3, 4, 6, 8]); const d = a * x + b - c * x; if (d === 0) return G[8][2](); return nearN(`Solve: ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}`, x, 'Variables on both sides', [1, -1, 2, -2]); },
    () => { const x1 = R(-4, 3), y1 = R(-4, 5), m = pick([-3, -2, -1, 2, 3, 4]), dx = R(1, 4); const x2 = x1 + dx, y2 = y1 + m * dx; return N(`What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`, neg(m), [neg(-m), frac(1, Math.abs(m)) === '1' ? '0' : (m < 0 ? '−' : '') + frac(1, Math.abs(m)), neg(y2 - y1)].filter((v, i, s) => v !== neg(m) && s.indexOf(v) === i).concat(['0', neg(m + 1)]).filter((v, i, s) => v !== neg(m) && s.indexOf(v) === i).slice(0, 3), 'Slope'); },
    () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]); return nearN(`A right triangle has legs ${a} and ${b}. How long is the hypotenuse?`, c, 'Pythagorean theorem', [a + b - c, -1, 1, 2]); },
    () => { const n = R(4, 15); return nearN(`What is √${n * n}?`, n, 'Square roots', [n, 1, -1, 2].map((o, i) => i === 0 ? n * n / 2 - n : o).filter(v => v !== 0)); },
    () => { const x = R(1, 6), y = R(1, 6); return N(`Solve the system: x + y = ${x + y} and x − y = ${x - y}`, `x = ${x}, y = ${y}`, [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y - 1}`, `x = ${x + y}, y = ${x - y}`].filter(s => s !== `x = ${x}, y = ${y}`).concat([`x = ${x}, y = ${y + 2}`]).slice(0, 3), 'Systems of equations'); },
    () => { const m = R(2, 5), b = R(-6, 6), x = R(-3, 5); return nearN(`If f(x) = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}, what is f(${x})?`, m * x + b, 'Functions', [m, -m, 1, -b].filter(v => v)); },
  ];

  // ── 9th grade (Algebra 1) ──
  G[9] = [
    () => { const p = R(-7, 7) || 2, q = R(-7, 7) || -3; const b = p + q, c = p * q; const sx = (n) => n < 0 ? ` − ${-n}` : ` + ${n}`; return N(`Factor: x² ${b === 0 ? '' : (b < 0 ? '− ' : '+ ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x '}${c < 0 ? '− ' : '+ '}${Math.abs(c)}`.replace('  ', ' '), `(x${sx(p)})(x${sx(q)})`, [`(x${sx(-p)})(x${sx(-q)})`, `(x${sx(p)})(x${sx(-q)})`, `(x${sx(c)})(x${sx(1)})`].filter((v, i, s) => s.indexOf(v) === i && v !== `(x${sx(p)})(x${sx(q)})` && v !== `(x${sx(q)})(x${sx(p)})`).concat([`(x${sx(p + 1)})(x${sx(q - 1)})`]).slice(0, 3), 'Factoring'); },
    () => { const r1 = R(-6, 6), r2 = R(-6, 6); if (r1 === r2) return G[9][1](); const b = -(r1 + r2), c = r1 * r2; const t = `x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0`.replace(' + 0x', '').replace(' − 0x', '').replace(' + 0 =', ' =').replace(' − 0 =', ' ='); const s = (a, z) => `x = ${neg(Math.min(a, z))} or x = ${neg(Math.max(a, z))}`; return N(`Solve: ${t}`, s(r1, r2), [[-r1, -r2], [r1, -r2], [-r1, r2], [r1 + 1, r2 + 1], [r1 - 1, r2 + 2], [2 * r1, r2]].filter(([u, v]) => u !== v).map(([u, v]) => s(u, v)).filter((v, i, a) => v !== s(r1, r2) && a.indexOf(v) === i).slice(0, 3), 'Solving quadratics'); },
    () => { const m = pick([-3, -2, 2, 3, 4]), b = R(-5, 5) || 1; const x = R(1, 3); return N(`Which equation has slope ${neg(m)} and passes through (0, ${neg(b)})?`, `y = ${neg(m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, [`y = ${neg(b)}x ${m < 0 ? '−' : '+'} ${Math.abs(m)}`, `y = ${neg(-m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, `y = ${neg(m)}x ${b < 0 ? '+' : '−'} ${Math.abs(b)}`], 'Slope-intercept form'); },
    () => { const a = R(1, 5), b = R(1, 6), c = R(1, 5), d = R(1, 6); return N(`Multiply: (x + ${b})(x + ${d})`, `x² + ${b + d}x + ${b * d}`, [`x² + ${b * d}x + ${b + d}`, `x² + ${b * d}`, `2x + ${b + d}`], 'Multiplying binomials'); },
    () => { const [n, o, i] = pick([[12, 2, 3], [18, 3, 2], [20, 2, 5], [50, 5, 2], [27, 3, 3], [45, 3, 5], [72, 6, 2], [32, 4, 2]]); return N(`Simplify: √${n}`, `${o}√${i}`, [`${i}√${o}`, `${o * i}√2`.replace(`${o * i}√2`, n % 2 === 0 ? `2√${n / 2}` : `3√${n / 3}`), `${n / 2}`].filter((v, k, s) => s.indexOf(v) === k && v !== `${o}√${i}`).concat([`${o + i}`]).slice(0, 3), 'Simplifying radicals'); },
    () => { const a = R(2, 4), b = R(2, 5); return N(`Simplify: (${a}x³)²`, `${a * a}x⁶`, [`${a * 2}x⁶`, `${a * a}x⁵`, `${a}x⁹`], 'Exponent rules'); },
    () => { const n = R(5, 12), d = R(2, 6), a1 = R(1, 9); return nearN(`An arithmetic sequence starts ${a1}, ${a1 + d}, ${a1 + 2 * d}, … What is the ${ord(n)} term?`, a1 + (n - 1) * d, 'Sequences', [d, -d, a1, 1]); },
    () => { const x = R(1, 5), y = R(1, 5), a = R(2, 4); return N(`Solve: y = ${a}x and x + y = ${x + a * x}`, `x = ${x}, y = ${a * x}`, [`x = ${a * x}, y = ${x}`, `x = ${x + 1}, y = ${a * (x + 1)}`, `x = ${x}, y = ${x + a}`].filter(v => v !== `x = ${x}, y = ${a * x}`).slice(0, 3).concat([`x = ${a}, y = ${x}`]).slice(0, 3), 'Systems by substitution'); },
  ];

  // ── 10th grade (Geometry) ──
  G[10] = [
    () => { const n = R(5, 10); const names = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' }; return nearN(`What is the sum of the interior angles of ${n === 8 ? 'an' : 'a'} ${names[n]}?`, (n - 2) * 180, 'Polygon angles', [180, -180, 360, 90]); },
    () => { const s = R(2, 9); return N(`In a 45-45-90 triangle, each leg is ${s}. How long is the hypotenuse?`, `${s}√2`, [`${s}√3`, `${2 * s}`, `${s * s}`], 'Special right triangles'); },
    () => { const s = R(2, 9); return N(`In a 30-60-90 triangle, the short leg is ${s}. How long is the hypotenuse?`, `${2 * s}`, [`${s}√3`, `${s}√2`, `${3 * s}`], 'Special right triangles'); },
    () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); const x = R(-3, 3), y = R(-3, 3); return nearN(`What is the distance between (${x}, ${y}) and (${x + a}, ${y + b})?`, c, 'Distance formula', [a + b - c, 1, -1, 2]); },
    () => { const x1 = R(-8, 8) * 2, y1 = R(-8, 8) * 2, x2 = R(-8, 8) * 2, y2 = R(-8, 8) * 2; return N(`What is the midpoint of (${x1}, ${y1}) and (${x2}, ${y2})?`, `(${(x1 + x2) / 2}, ${(y1 + y2) / 2})`, [`(${(x2 - x1) / 2}, ${(y2 - y1) / 2})`, `(${x1 + x2}, ${y1 + y2})`, `(${(y1 + y2) / 2}, ${(x1 + x2) / 2})`].filter((v, i, s) => s.indexOf(v) === i && v !== `(${(x1 + x2) / 2}, ${(y1 + y2) / 2})`).concat([`(${(x1 + x2) / 2 + 1}, ${(y1 + y2) / 2})`]).slice(0, 3), 'Midpoint'); },
    () => { const r = R(2, 6), h = R(3, 10); return N(`A cylinder has radius ${r} and height ${h}. What is its volume?`, `${r * r * h}π`, [`${2 * r * h}π`, `${r * h}π`, `${r * r * h / 3}π`.replace(/\.\d+/, '')].filter((v, i, s) => s.indexOf(v) === i && v !== `${r * r * h}π`).concat([`${2 * r * r * h}π`]).slice(0, 3), 'Volume of solids'); },
    () => { const h = R(-5, 5), k = R(-5, 5), r = R(2, 7); const t = (v, n) => v === 0 ? `${n}²` : `(${n} ${v < 0 ? '+' : '−'} ${Math.abs(v)})²`; return N(`A circle has center (${h}, ${k}) and radius ${r}. Which is its equation?`, `${t(h, 'x')} + ${t(k, 'y')} = ${r * r}`, [`${t(-h, 'x')} + ${t(-k, 'y')} = ${r * r}`, `${t(h, 'x')} + ${t(k, 'y')} = ${r}`, `${t(k, 'x')} + ${t(h, 'y')} = ${2 * r}`].filter((v, i, s) => s.indexOf(v) === i && v !== `${t(h, 'x')} + ${t(k, 'y')} = ${r * r}`).concat([`${t(h, 'x')} − ${t(k, 'y')} = ${r * r}`]).slice(0, 3), 'Equations of circles'); },
    () => { const a = R(2, 6), k = R(2, 4), b = R(3, 9); return nearN(`Two triangles are similar. A side of ${a} in the small one matches a side of ${a * k} in the big one. A ${b} side in the small one matches what side in the big one?`, b * k, 'Similar triangles', [a, -a, k, b].filter(v => v)); },
  ];

  // ── 11th grade (Algebra 2) ──
  G[11] = [
    () => { const b = pick([2, 3, 5, 10]), e = R(2, b === 10 ? 5 : 4); return N(`log${sub(b)}(${(b ** e).toLocaleString()}) = ?`, e, [b ** e / b, e + 1, b * e].map(String).filter(v => v !== String(e)).slice(0, 3), 'Logarithms'); },
    () => { const b = pick([2, 3]), x = R(2, 5), c = R(1, 3); return nearN(`Solve: ${b}^(x + ${c}) = ${b ** (x + c)}`, x, 'Exponential equations', [c, -c, 1, -1].filter(v => v)); },
    () => { const p = R(1, 4) * 4 + R(0, 3); const v = ['1', 'i', '−1', '−i'][p % 4]; return N(`What is i^${p}? (i = √−1)`.replace(/\^(\d+)/, (m, d) => sup('^' + d)), v, ['1', 'i', '−1', '−i'].filter(x => x !== v), 'Complex numbers'); },
    () => { const a = R(2, 5), b = R(1, 6), c = R(2, 4); const x = R(1, 4); return nearN(`If f(x) = ${a}x + ${b} and g(x) = x², what is f(g(${x}))?`, a * x * x + b, 'Composing functions', [(a * x + b) ** 2 - (a * x * x + b), b, -b, a].filter(v => v)); },
    () => { const a = R(2, 7), b = R(1, 9); return N(`What is the inverse of f(x) = ${a}x + ${b}?`, `f⁻¹(x) = (x − ${b})/${a}`, [`f⁻¹(x) = (x + ${b})/${a}`, `f⁻¹(x) = ${a}x − ${b}`, `f⁻¹(x) = x/${a} − ${b}`], 'Inverse functions'); },
    () => { const a = R(1, 5), r = pick([2, 3]), n = R(4, 6); return nearN(`What is the sum of the first ${n} terms of ${a}, ${a * r}, ${a * r * r}, …?`, a * (r ** n - 1) / (r - 1), 'Geometric series', [a * r ** (n - 1), -a, a * r ** n - a * (r ** n - 1) / (r - 1)].filter(v => v)); },
    () => { const a = pick([2, 3, 4, 5]), b = pick([2, 3, 4, 5]); return N(`Which equals log(${a}) + log(${b})?`, `log(${a * b})`, [`log(${a + b})`, `log(${a}) · log(${b})`, `log(${a ** b})`].filter(v => v !== `log(${a * b})`).concat([`2·log(${a * b})`]).slice(0, 3), 'Log properties'); },
    () => { const a = R(1, 4), b = R(1, 4), c = R(1, 4), d = R(1, 4); return N(`(${a} + ${b}i)(${c} + ${d}i) = ?`, `${a * c - b * d} + ${a * d + b * c}i`.replace('+ -', '− '), [`${a * c + b * d} + ${a * d + b * c}i`, `${a * c} + ${b * d}i`, `${a * c - b * d} + ${a * d - b * c}i`.replace('+ -', '− ')].map(s => s.replace('+ -', '− ')).filter((v, i, s) => s.indexOf(v) === i && v !== `${a * c - b * d} + ${a * d + b * c}i`.replace('+ -', '− ')).concat([`${a + c} + ${b + d}i`]).slice(0, 3), 'Complex numbers'); },
  ];

  // ── 12th grade (Precalculus / intro calculus) ──
  G[12] = [
    () => pick([
      N('sin(30°) = ?', '1/2', ['√3/2', '√2/2', '1'], 'Unit circle'),
      N('cos(60°) = ?', '1/2', ['√3/2', '0', '√2/2'], 'Unit circle'),
      N('tan(45°) = ?', '1', ['0', '√3', '1/2'], 'Unit circle'),
      N('cos(π) = ?', '−1', ['0', '1', 'π'], 'Unit circle'),
      N('sin(π/2) = ?', '1', ['0', '−1', '1/2'], 'Unit circle'),
    ]),
    () => { const a = R(2, 6), n = R(2, 5), b = R(1, 9); return N(`What is the derivative of ${a}x${sup('^' + n)} + ${b}x?`, `${a * n}x${n - 1 === 1 ? '' : sup('^' + (n - 1))} + ${b}`, [`${a}x${sup('^' + (n - 1))} + ${b}`, `${a * n}x${sup('^' + n)} + ${b}`, `${a * n}x${n - 1 === 1 ? '' : sup('^' + (n - 1))}`].map(s => s.replace('x^1', 'x')), 'Derivatives'); },
    () => { const d = pick([30, 45, 60, 90, 120, 135, 150, 180, 270]); const g = gcd(d, 180); const s = `${d / g === 1 ? '' : d / g}π/${180 / g}`.replace('/1', ''); return N(`Convert ${d}° to radians.`, s, [`${180 / g}π/${d / g}`.replace(/^1π/, 'π').replace('/1', ''), `${d}π`, `π/${d}`].filter(v => v !== s).slice(0, 3), 'Radians'); },
    () => { const a = R(2, 9); return N(`What is the limit of (x² − ${a * a})/(x − ${a}) as x → ${a}?`, 2 * a, [0, a, 'It does not exist'], 'Limits'); },
    () => { const r = pick([[1, 2], [1, 3], [1, 4], [2, 3]]), a = R(1, 6) * r[1]; const s = a / (1 - r[0] / r[1]); return N(`What is the sum of the infinite series ${a} + ${a}·(${r[0]}/${r[1]}) + ${a}·(${r[0]}/${r[1]})² + … ?`, fix(s), [fix(a * r[0] / r[1]), fix(a / (1 + r[0] / r[1])), 'It goes to infinity'], 'Infinite series'); },
    () => { const e = R(2, 4); return N(`If eˣ = ${e}, then x = ?`, `ln ${e}`, [`log ${e}`, `${e}/e`, `e^${e}`.replace(/\^(\d)/, (m, d) => sup('^' + d))], 'Natural log'); },
    () => { const n = R(5, 8), k = R(2, 3); const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }; return nearN(`How many ways can you choose ${k} people from a group of ${n}? (order doesn't matter)`, C(n, k), 'Combinations', [C(n, k) * (k === 2 ? 1 : 5), n, n * k, -1].filter(v => v)); },
    () => { const a = R(2, 5), n = R(2, 4); return N(`What is ∫ ${a * (n + 1)}x${sup('^' + n)} dx?`, `${a}x${sup('^' + (n + 1))} + C`, [`${a * (n + 1) * n}x${n - 1 === 1 ? '' : sup('^' + (n - 1))} + C`, `${a * (n + 1)}x${sup('^' + (n + 1))} + C`, `${a}x${sup('^' + n)} + C`], 'Integrals'); },
  ];

  // Superscripts: "x^12" → "x¹²" (only the caret part).
  function sup(s) {
    const map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
    return String(s).replace(/\^(-?\d+)/g, (m, d) => [...d].map(c => map[c]).join(''));
  }
  function sub(n) { return [...String(n)].map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''); }

  // One fresh question at a grade. Retries if a generator ever gives duplicate choices.
  function make(grade) {
    const gens = G[grade];
    for (let tries = 0; tries < 20; tries++) {
      let it;
      try { it = pick(gens)(); } catch (e) { continue; }
      if (!it || !it.q) continue;
      const fmt = x => sup(x).replace(/(^|[\s(=,])-(?=\d)/g, '$1−');
      it.q = fmt(it.q); it.a = fmt(it.a); it.w = it.w.map(fmt);
      const all = [it.a, ...it.w];
      if (it.w.length < 2 || new Set(all).size !== all.length || all.some(x => x === '' || /NaN|undefined|Infinity/.test(x))) continue;
      return it;
    }
    return null;
  }
  return { make, grades: G.length };
})();
