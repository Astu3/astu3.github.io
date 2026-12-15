// The adaptive part. For each subject we keep a belief about the player's level, a curve over
// "grade levels" from below Kindergarten to beyond 12th, and update it after every answer
// (a simple item-response model). The next question is pitched near the current best guess,
// but the ladder only moves a few rungs at a time, so it starts easy and ramps up or down.
'use strict';

const ENGINE = (() => {
  const LO = -1.5, HI = 14, STEP = 0.1;
  const GRID = []; for (let x = LO; x <= HI + 1e-9; x += STEP) GRID.push(+x.toFixed(2));
  const SLOPE = 1.6;       // how sharply the chance of a right answer changes around a question's grade
  const OFFSET = 0.6;      // someone "at grade g" gets grade-g questions right about 3 times in 4
  const SLIP = 0.03;       // even experts mis-tap now and then

  const LENGTHS = {
    quick: { min: 6, max: 10, sd: 1.0 },
    full: { min: 10, max: 16, sd: 0.75 },
  };

  const logistic = z => 1 / (1 + Math.exp(-z));
  // Chance someone at level t answers a question at grade g right, with n choices.
  function pRight(t, g, n) {
    const guess = 1 / n;
    return guess + (1 - guess - SLIP) * logistic(SLOPE * (t - (g - OFFSET)));
  }

  // A nearly flat starting belief, so the result comes from the answers, not from age.
  function prior() {
    const w = GRID.map(t => Math.exp(-0.5 * ((t - 6) / 5) ** 2));
    const s = w.reduce((a, b) => a + b);
    return w.map(x => x / s);
  }

  function update(post, grade, nChoices, right, dontKnow) {
    const out = post.map((p, i) => {
      const pr = pRight(GRID[i], grade, nChoices);
      // "I don't know" is an honest miss: no lucky guess is possible.
      const like = right ? pr : dontKnow ? 1 - (1 - SLIP) * logistic(SLOPE * (GRID[i] - (grade - OFFSET))) : 1 - pr;
      return p * Math.max(like, 1e-9);
    });
    const s = out.reduce((a, b) => a + b);
    return out.map(x => x / s);
  }

  function stats(post) {
    let m = 0; post.forEach((p, i) => { m += p * GRID[i]; });
    let v = 0; post.forEach((p, i) => { v += p * (GRID[i] - m) ** 2; });
    return { mean: m, sd: Math.sqrt(v) };
  }

  // Where to start: a couple of grades below where they are in school, or 2nd grade if we don't know.
  function startGrade(schoolGrade) {
    if (schoolGrade == null) return 2;
    if (schoolGrade >= 13) return 4;          // adults
    return Math.max(0, Math.min(9, schoolGrade - 2));
  }

  function nextGrade(sub) {
    const n = sub.answers.length;
    if (!n) return sub.start;
    const last = sub.answers[n - 1].grade;
    const { mean } = stats(sub.post);
    const step = n < 4 ? 3 : n < 8 ? 2 : 1;   // big steps early, fine steps later
    const target = Math.round(mean);
    return Math.max(0, Math.min(12, Math.max(last - step, Math.min(last + step, target))));
  }

  function done(sub, length) {
    const L = LENGTHS[length] || LENGTHS.quick, n = sub.answers.length;
    if (n >= L.max) return true;
    return n >= L.min && stats(sub.post).sd <= L.sd;
  }

  function newSubject(subject, schoolGrade) {
    return { subject, post: prior(), start: startGrade(schoolGrade), answers: [] };
  }

  function result(sub) {
    const { mean, sd } = stats(sub.post);
    const right = sub.answers.filter(a => a.right).length;
    return {
      level: +mean.toFixed(2),
      lo: +(mean - sd).toFixed(2),
      hi: +(mean + sd).toFixed(2),
      n: sub.answers.length,
      right,
    };
  }

  return { GRID, LENGTHS, pRight, prior, update, stats, startGrade, nextGrade, done, newSubject, result };
})();

if (typeof module !== 'undefined') module.exports = ENGINE;
