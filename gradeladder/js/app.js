// Grade Ladder: an adaptive quiz that estimates your grade level in four core subjects.
// It starts easy, climbs when you're right, steps down when you miss, and settles on a level.
'use strict';

const KEY = 'gradeladder-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

const SUBJECTS = {
  math: { name: 'Math', icon: '➗', color: '#4cc9f0' },
  reading: { name: 'Reading & Language', short: 'Reading', icon: '📖', color: '#c77dff', bank: BANK_READING },
  science: { name: 'Science', icon: '🔬', color: '#52b788', bank: BANK_SCIENCE },
  social: { name: 'Social Studies', short: 'Social St.', icon: '🌎', color: '#f4a261', bank: BANK_SOCIAL },
};
const ORDER = ['math', 'reading', 'science', 'social'];
const EMOJIS = ['🦊', '🐻', '🦉', '🐢', '🐬', '🦁', '🐼', '🐸', '🦄', '🐺', '🐝', '🚀', '⚽', '🎸', '🌟', '🏒'];

// ── Grade names ─────────────────────────────────────────────────────────────
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
const gradeName = g => g === 0 ? 'Kindergarten' : g >= 13 ? 'Adult' : ord(g) + ' grade';
const rungLabel = g => g === 0 ? 'K' : String(g);
function levelName(x) {
  if (x < -0.5) return 'Pre-K';
  if (x >= 12.6) return 'Beyond 12th grade';
  return gradeName(clamp(Math.round(x), 0, 12));
}
function levelShort(x) {
  if (x < -0.5) return 'Pre-K';
  if (x >= 12.6) return '12+';
  const g = clamp(Math.round(x), 0, 12);
  return g === 0 ? 'K' : ord(g);
}
function rangeText(lo, hi) {
  const a = levelShort(lo), b = levelShort(hi);
  return a === b ? `Very likely ${levelName(lo)}` : `Likely somewhere from ${a === 'K' ? 'Kindergarten' : a} to ${b === 'K' ? 'Kindergarten' : b === '12+' ? 'beyond 12th' : b}`;
}

// ── Storage ─────────────────────────────────────────────────────────────────
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.app === 'gradeladder') return s; } catch (e) { /* new */ }
  return { app: 'gradeladder', profiles: [], sound: true, session: null };
}
let state = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save on this device.'); } };
const profile = id => state.profiles.find(p => p.id === id);
const uid = () => Math.random().toString(36).slice(2, 10);

let view = { screen: 'home' };   // not saved: what's on screen right now

// ── Sound and voice ─────────────────────────────────────────────────────────
let actx;
function tone(notes, type = 'sine', vol = 0.08, gap = 0.1) {
  if (!state.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, i) => {
      const t = actx.currentTime + i * gap, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.55);
    });
  } catch (e) { /* no audio */ }
}
const sndRight = () => tone([659, 988], 'sine', 0.09);
const sndMiss = () => tone([330, 294], 'triangle', 0.05, 0.14);
const sndLevel = () => tone([523, 659, 784, 1047], 'sine', 0.08, 0.11);

const canSpeak = 'speechSynthesis' in window;
function speak(text) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[_]{2,}/g, 'blank').replace(/−/g, 'minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by '));
  u.rate = 0.92; speechSynthesis.speak(u);
}
function speakItem(it) {
  const letters = 'ABCD';
  speak(`${it.passage ? it.passage + '. ' : ''}${it.q.replace(/\n.*/s, '')}. ${it.choices.map((c, i) => `${letters[i]}: ${c}.`).join(' ')}`);
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}

// ── Questions ───────────────────────────────────────────────────────────────
// Turn a bank row [q, right, wrong…, topic] into a question with shuffled choices.
function fromRow(subject, grade, row, id) {
  const [qText, a, ...rest] = row; const t = rest.pop();
  let passage = '', q = qText;
  if (qText.includes('|')) [passage, q] = qText.split('|');
  return { subject, grade, id, passage, q, a, t, choices: shuffle([a, ...rest]) };
}

function makeItem(sess, subject, grade) {
  const p = profile(sess.pid), sub = sess.subs[subject];
  const usedIds = new Set(sub.answers.map(a => a.id));
  const usedTopics = new Set(sub.answers.filter(a => a.grade === grade).map(a => a.t));
  if (subject === 'math') {
    let it;
    for (let i = 0; i < 10; i++) { it = MATH.make(grade); if (it && !usedTopics.has(it.t)) break; }
    return { subject, grade, id: `math:${grade}:${it.t}:${Date.now()}`, passage: '', q: it.q, a: it.a, t: it.t, choices: shuffle([it.a, ...it.w]) };
  }
  const bank = SUBJECTS[subject].bank;
  // Look at this grade first; if every question there was already asked this time, try the grades next to it.
  for (const g of [grade, grade - 1, grade + 1, grade - 2, grade + 2]) {
    const rows = bank[g]; if (!rows) continue;
    const cands = rows.map((row, i) => ({ row, id: `${subject}:${g}:${i}` })).filter(c => !usedIds.has(c.id));
    if (!cands.length) continue;
    const topicOf = c => c.row[c.row.length - 1];
    // Prefer questions this person hasn't seen before, then new topics, then anything left.
    const seen = c => (p.seen || {})[c.id] || 0;
    const fresh = cands.filter(c => !seen(c));
    let pool = fresh.length ? fresh : [...cands].sort((x, y) => seen(x) - seen(y)).slice(0, Math.max(2, Math.ceil(cands.length / 2)));
    const newTopic = pool.filter(c => !usedTopics.has(topicOf(c)));
    if (newTopic.length) pool = newTopic;
    const c = pick(pool);
    return fromRow(subject, g, c.row, c.id);
  }
  return null;
}

// ── Session flow ────────────────────────────────────────────────────────────
function startSession(pid, subjects, length) {
  const p = profile(pid);
  const subs = {};
  subjects.forEach(s => { subs[s] = ENGINE.newSubject(s, p.grade); });
  state.session = { pid, subjects, length, idx: 0, subs, item: null, answered: null, started: Date.now() };
  nextItem();
  view = { screen: 'quiz' };
  save(); render();
}

const curSubject = () => state.session.subjects[state.session.idx];

function nextItem() {
  const sess = state.session, s = curSubject(), sub = sess.subs[s];
  const prevGrade = sess.item ? sess.item.grade : null;
  const g = ENGINE.nextGrade(sub);
  sess.item = makeItem(sess, s, g);
  sess.answered = null;
  sess.move = prevGrade == null || !sub.answers.length ? 0 : Math.sign(sess.item.grade - prevGrade);
}

function answer(choice) {
  const sess = state.session; if (!sess || sess.answered) return;
  const it = sess.item, sub = sess.subs[it.subject], dk = choice === null;
  const right = !dk && choice === it.a;
  sub.post = ENGINE.update(sub.post, it.grade, it.choices.length, right, dk);
  sub.answers.push({ id: it.id, grade: it.grade, t: it.t, right, dk, q: (it.passage ? it.passage + ' — ' : '') + it.q, a: it.a, c: dk ? null : choice });
  if (it.subject !== 'math') { const p = profile(sess.pid); (p.seen ||= {})[it.id] = Date.now(); }
  sess.answered = { choice, right, dk };
  right ? sndRight() : sndMiss();
  save(); render();
}

function next() {
  const sess = state.session; if (!sess || !sess.answered) return;
  const s = curSubject(), sub = sess.subs[s];
  if (ENGINE.done(sub, sess.length)) {
    sub.result = ENGINE.result(sub);
    sndLevel();
    if (sess.idx < sess.subjects.length - 1) {
      view = { screen: 'between' };
    } else {
      return finish();
    }
    save(); render(); return;
  }
  nextItem(); save(); render();
}

function nextSubject() {
  const sess = state.session;
  sess.idx++; sess.item = null; nextItem();
  view = { screen: 'quiz' }; save(); render();
}

// Topics to celebrate and topics to practice, from what was answered.
function topicNotes(answers, level) {
  const uniq = arr => [...new Set(arr)];
  const strong = uniq(answers.filter(a => a.right).sort((x, y) => y.grade - x.grade).map(a => a.t)).slice(0, 3);
  const practice = uniq(answers.filter(a => !a.right && a.grade <= Math.round(level) + 1).sort((x, y) => x.grade - y.grade).map(a => a.t))
    .slice(0, 3);
  return { strong, practice };
}

function finish() {
  const sess = state.session, p = profile(sess.pid);
  const results = {};
  sess.subjects.forEach(s => {
    const sub = sess.subs[s]; const r = sub.result || ENGINE.result(sub);
    results[s] = { ...r, ...topicNotes(sub.answers, r.level), answers: sub.answers.map(({ grade, t, right, dk, q, a, c }) => ({ grade, t, right, dk, q, a, c })) };
  });
  const entry = { id: uid(), date: new Date().toISOString(), length: sess.length, schoolGrade: p.grade, results };
  (p.history ||= []).push(entry);
  // Keep the answer details for recent checks only, so storage stays small.
  p.history.slice(0, -12).forEach(h => Object.values(h.results).forEach(r => { delete r.answers; }));
  state.session = null;
  view = { screen: 'results', pid: p.id, entryId: entry.id, fresh: true };
  save(); render();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) confetti();
}

function quitSession() {
  state.session = null; view = { screen: 'home' }; save(); render();
}

// ── Rendering ───────────────────────────────────────────────────────────────
function header(extra = '') {
  return `<header class="top">
    <button class="title" data-act="home" aria-label="Home"><img src="icon.svg" alt=""><div><h1>Grade Ladder</h1><p>How high can you climb?</p></div></button>
    <div class="tools">${extra}
      <button class="icon-btn" data-act="sound" title="${state.sound ? 'Sound on' : 'Sound off'}" aria-label="Toggle sound">${state.sound ? '🔊' : '🔇'}</button>
    </div></header>`;
}

function render() {
  const app = $('#app');
  if (canSpeak) speechSynthesis.cancel();
  const s = view.screen;
  if (s === 'quiz' && state.session) app.innerHTML = renderQuiz();
  else if (s === 'between' && state.session) app.innerHTML = renderBetween();
  else if (s === 'results') app.innerHTML = renderResults();
  else if (s === 'setup') app.innerHTML = renderSetup();
  else if (s === 'profile') app.innerHTML = renderProfile();
  else { view = { screen: 'home' }; app.innerHTML = renderHome(); }
  window.scrollTo(0, 0);
  if (s === 'quiz' && state.session && !state.session.answered) {
    const p = profile(state.session.pid);
    if (p && p.read) setTimeout(() => speakItem(state.session.item), 250);
    const first = $('.choice'); if (first && matchMedia('(hover: hover)').matches) first.focus({ preventScroll: true });
  }
}

function miniLevels(p) {
  const last = (p.history || [])[p.history.length - 1];
  if (!last) return '<div class="mini muted small">No climbs yet</div>';
  return `<div class="mini">${ORDER.filter(s => last.results[s]).map(s => `<span class="mini-pill" style="--c:${SUBJECTS[s].color}" title="${SUBJECTS[s].name}">${SUBJECTS[s].icon} ${levelShort(last.results[s].level)}</span>`).join('')}</div>`;
}

function renderHome() {
  const sess = state.session, sp = sess && profile(sess.pid);
  const resume = sp ? `<div class="card resume">
      <div><b>${esc(sp.emoji)} ${esc(sp.name)}</b> is partway up the ladder in <b>${SUBJECTS[curSubject()].name}</b>.</div>
      <div class="row"><button class="btn" data-act="resume">Keep climbing</button><button class="btn ghost small" data-act="quit">Start over</button></div>
    </div>` : '';
  const cards = state.profiles.map(p => `
    <button class="person" data-act="pick" data-id="${p.id}">
      <span class="avatar">${esc(p.emoji)}</span>
      <span class="pname">${esc(p.name)}</span>
      <span class="pgrade muted small">${p.grade == null ? '' : p.grade >= 13 ? 'Adult' : 'In ' + gradeName(p.grade).toLowerCase()}</span>
      ${miniLevels(p)}
    </button>`).join('');
  return `${header()}
    ${resume}
    <section class="hero">
      <div class="hero-ladder" aria-hidden="true">${heroLadder()}</div>
      <div>
        <h2>A quiz that climbs with you</h2>
        <p>Answer questions in Math, Reading, Science and Social Studies. They start easy and get harder when you're right, easier when you miss. At the end you'll see about what grade level you know each subject at, from Kindergarten to 12th grade.</p>
      </div>
    </section>
    <h3 class="section-h">Who's climbing?</h3>
    <div class="people">${cards}
      <button class="person add" data-act="add"><span class="avatar">＋</span><span class="pname">Add a person</span></button>
    </div>
    <p class="foot muted small">A fun estimate from a short quiz, not an official test. Everything stays on this device.</p>`;
}

function heroLadder() {
  return Array.from({ length: 13 }, (_, i) => 12 - i).map(g => `<div class="hl-rung${g === 7 ? ' on' : ''}"></div>`).join('');
}

function renderSetup() {
  const p = profile(view.pid); if (!p) { view = { screen: 'home' }; return renderHome(); }
  view.subjects ||= [...ORDER]; view.length ||= 'quick';
  const subj = ORDER.map(s => `<button class="chip${view.subjects.includes(s) ? ' on' : ''}" data-act="toggle-subj" data-s="${s}" style="--c:${SUBJECTS[s].color}" aria-pressed="${view.subjects.includes(s)}">${SUBJECTS[s].icon} ${SUBJECTS[s].name}</button>`).join('');
  const n = view.subjects.length;
  const mins = view.length === 'quick' ? n * 3 : n * 5;
  return `${header()}
    <div class="setup card">
      <div class="who"><span class="avatar big">${esc(p.emoji)}</span><div><h2>Hi, ${esc(p.name)}!</h2>
        <p class="muted">${p.grade == null ? 'We\'ll start at 2nd grade and climb from there.' : p.grade >= 13 ? 'We\'ll start at 4th grade and climb fast.' : `We'll start a little below ${gradeName(p.grade).toLowerCase()} and climb from there.`}</p></div>
        <button class="btn ghost small" data-act="profile" data-id="${p.id}">Profile &amp; past climbs</button></div>
      <h3>Pick subjects</h3>
      <div class="chips">${subj}</div>
      <h3>How long?</h3>
      <div class="lengths">
        <button class="len${view.length === 'quick' ? ' on' : ''}" data-act="len" data-l="quick"><b>Quick climb</b><span>6 to 10 questions per subject</span></button>
        <button class="len${view.length === 'full' ? ' on' : ''}" data-act="len" data-l="full"><b>Full climb</b><span>10 to 16 per subject, a sharper estimate</span></button>
      </div>
      <div class="go-row">
        <span class="muted small">${n ? `About ${mins} minutes. You can take a break between subjects.` : 'Pick at least one subject.'}</span>
        <button class="btn big" data-act="start" ${n ? '' : 'disabled'}>Start climbing</button>
      </div>
    </div>`;
}

function ladder(sub, current, emoji) {
  const hist = {};
  sub.answers.forEach(a => { (hist[a.grade] ||= []).push(a.right); });
  return `<div class="ladder" aria-label="Question level: ${gradeName(current)}">${Array.from({ length: 13 }, (_, i) => 12 - i).map(g => `
    <div class="rung${g === current ? ' on' : ''}${g < current ? ' below' : ''}">
      <span class="rl">${rungLabel(g)}</span>
      <span class="marks">${(hist[g] || []).slice(-4).map(r => `<i class="${r ? 'ok' : 'no'}"></i>`).join('')}</span>
      ${g === current ? `<span class="climber">${esc(emoji)}</span>` : ''}
    </div>`).join('')}</div>`;
}

function renderQuiz() {
  const sess = state.session, p = profile(sess.pid), s = curSubject(), S = SUBJECTS[s], sub = sess.subs[s], it = sess.item;
  const L = ENGINE.LENGTHS[sess.length], n = sub.answers.length + (sess.answered ? 0 : 1);
  const ans = sess.answered;
  const letters = 'ABCD';
  const choices = it.choices.map((c, i) => {
    let cls = '';
    if (ans) { if (c === it.a) cls = ' right'; else if (c === ans.choice) cls = ' wrong'; else cls = ' dim'; }
    return `<button class="choice${cls}" data-act="choose" data-i="${i}" ${ans ? 'disabled' : ''}><span class="letter">${letters[i]}</span><span class="ctext">${esc(c)}</span></button>`;
  }).join('');
  const moveNote = !ans && sess.move > 0 ? '<span class="move up">⬆ Up the ladder</span>' : !ans && sess.move < 0 ? '<span class="move down">⬇ Trying an easier one</span>' : '';
  let feedback = '';
  if (ans) {
    const msg = ans.right ? pick(['Nice!', 'Yes!', 'You got it!', 'Correct!', 'Great thinking!', 'Nailed it!'])
      : ans.dk ? 'No problem.' : pick(['Not quite.', 'Good try.', 'Tricky one!', 'Almost.']);
    const extra = ans.right ? '' : ` The answer is <b>${esc(it.a)}</b>.`;
    feedback = `<div class="feedback ${ans.right ? 'good' : 'miss'}" role="status"><span>${msg}${extra}</span><button class="btn" data-act="next" id="next-btn">${ENGINE.done(sub, sess.length) ? 'See my level' : 'Next'} →</button></div>`;
  }
  const qMain = it.q.split('\n')[0], qExtra = it.q.split('\n').slice(1).join('\n');
  return `${header(`<button class="icon-btn" data-act="pause" title="Take a break" aria-label="Take a break">⏸</button>`)}
    <div class="quiz" style="--c:${S.color}">
      ${ladder(sub, it.grade, p.emoji)}
      <div class="qcol">
        <div class="qtop">
          <span class="subj-pill">${S.icon} ${S.name}</span>
          <span class="muted small">${sess.subjects.length > 1 ? `Subject ${sess.idx + 1} of ${sess.subjects.length} · ` : ''}Question ${n} of up to ${L.max}</span>
        </div>
        <div class="progress"><div style="width:${Math.min(100, (sub.answers.length / L.max) * 100)}%"></div></div>
        <div class="qcard card">
          <div class="qhead">${moveNote}<span class="qgrade">${gradeName(it.grade)} question</span>
            ${canSpeak ? '<button class="icon-btn small" data-act="speak" title="Read it to me" aria-label="Read the question aloud">🗣️</button>' : ''}</div>
          ${it.passage ? `<blockquote class="passage">${esc(it.passage)}</blockquote>` : ''}
          <p class="question">${esc(qMain)}</p>
          ${qExtra ? `<p class="qextra">${esc(qExtra)}</p>` : ''}
          <div class="choices">${choices}</div>
          ${ans ? feedback : '<button class="link-btn dk" data-act="dk">I don\'t know this one</button>'}
        </div>
      </div>
    </div>`;
}

function renderBetween() {
  const sess = state.session, s = curSubject(), S = SUBJECTS[s], r = sess.subs[s].result, nxt = SUBJECTS[sess.subjects[sess.idx + 1]];
  const p = profile(sess.pid);
  return `${header()}
    <div class="between card" style="--c:${S.color}">
      <div class="big-icon">${S.icon}</div>
      <p class="muted">${S.name} done!</p>
      <h2>About <span class="lvl">${levelName(r.level)}</span></h2>
      <p class="muted">${rangeText(r.lo, r.hi)} · ${r.right} of ${r.n} right</p>
      ${rangeBar(r, p.grade, S.color)}
      <p class="breather">Good time to stretch or grab some water. Your spot is saved.</p>
      <div class="row center">
        <button class="btn big" data-act="next-subj" style="--btn:${nxt.color}">Next: ${nxt.icon} ${nxt.name} →</button>
        <button class="btn ghost" data-act="home">Take a break</button>
      </div>
    </div>`;
}

// A K–12 track with the likely range shaded and the best guess marked.
function rangeBar(r, schoolGrade, color) {
  const pos = x => (clamp(x, -1, 13) + 1) / 14 * 100;
  const ticks = Array.from({ length: 13 }, (_, g) => `<span class="tick" style="left:${pos(g)}%">${rungLabel(g)}</span>`).join('');
  const school = schoolGrade != null && schoolGrade <= 12 ? `<span class="school" style="left:${pos(schoolGrade)}%" title="Grade in school"></span>` : '';
  return `<div class="rbar" style="--c:${color}">
      <div class="track"><span class="band" style="left:${pos(r.lo)}%;width:${Math.max(2, pos(r.hi) - pos(r.lo))}%"></span>${school}<span class="dot" style="left:${pos(r.level)}%"></span></div>
      <div class="ticks">${ticks}</div>
    </div>`;
}

function compareNote(level, schoolGrade) {
  if (schoolGrade == null || schoolGrade > 12) return '';
  const d = level - schoolGrade;
  if (d >= 1.5) return `<span class="cmp ahead">About ${Math.round(d)} grade${Math.round(d) > 1 ? 's' : ''} ahead</span>`;
  if (d > -1.5) return '<span class="cmp on">Right on track</span>';
  return '<span class="cmp grow">Room to grow</span>';
}

function renderResults() {
  const p = profile(view.pid), e = p && (p.history || []).find(h => h.id === view.entryId);
  if (!e) { view = { screen: 'home' }; return renderHome(); }
  const subs = ORDER.filter(s => e.results[s]);
  const cards = subs.map(s => {
    const r = e.results[s], S = SUBJECTS[s];
    return `<div class="rcard card" style="--c:${S.color}">
      <div class="rhead"><span class="subj-pill">${S.icon} ${S.name}</span>${compareNote(r.level, e.schoolGrade)}</div>
      <div class="rlevel">${levelName(r.level)}</div>
      <div class="muted small">${rangeText(r.lo, r.hi)} · ${r.right} of ${r.n} right</div>
      ${rangeBar(r, e.schoolGrade, S.color)}
      ${r.strong && r.strong.length ? `<div class="tags"><b>Strong:</b> ${r.strong.map(t => `<span class="tag good">${esc(t)}</span>`).join('')}</div>` : ''}
      ${r.practice && r.practice.length ? `<div class="tags"><b>Practice next:</b> ${r.practice.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
    </div>`;
  }).join('');
  const avg = subs.reduce((a, s) => a + e.results[s].level, 0) / subs.length;
  const date = new Date(e.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  const hasAnswers = subs.some(s => e.results[s].answers);
  return `${header()}
    <div class="results">
      <div class="rtop">
        <span class="avatar big">${esc(p.emoji)}</span>
        <div><h2>${view.fresh ? 'You made it to the top of your climb!' : esc(p.name) + '\'s climb'}</h2>
          <p class="muted">${esc(p.name)} · ${date} · ${e.length === 'full' ? 'Full' : 'Quick'} climb</p></div>
      </div>
      ${subs.length > 1 ? `<div class="overall card"><span class="muted">Across ${subs.length} subjects</span><b>About ${levelName(avg)}</b>${compareNote(avg, e.schoolGrade)}</div>` : ''}
      <div class="rgrid">${cards}</div>
      <p class="muted small note">The shaded band is where the level most likely is${e.schoolGrade != null && e.schoolGrade <= 12 ? ', and the white line marks the grade in school' : ''}. This comes from a short quiz, so treat it as a friendly estimate. Climb again any time: the questions change.</p>
      <div class="row center">
        ${hasAnswers ? '<button class="btn ghost" data-act="review">Review answers</button>' : ''}
        <button class="btn ghost" data-act="profile" data-id="${p.id}">Past climbs</button>
        <button class="btn" data-act="home">Done</button>
      </div>
    </div>`;
}

function spark(levels, color) {
  if (levels.length < 2) return '';
  const w = 120, h = 34, n = levels.length;
  const x = i => 4 + i * (w - 8) / (n - 1), y = v => h - 4 - (clamp(v, -1, 13) + 1) / 14 * (h - 8);
  const d = levels.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(n - 1)}" cy="${y(levels[n - 1])}" r="3.5" fill="${color}"/></svg>`;
}

function renderProfile() {
  const p = profile(view.pid); if (!p) { view = { screen: 'home' }; return renderHome(); }
  const hist = p.history || [];
  const trends = ORDER.map(s => {
    const pts = hist.filter(h => h.results[s]).map(h => h.results[s].level);
    if (!pts.length) return '';
    const S = SUBJECTS[s], first = pts[0], last = pts[pts.length - 1];
    const ch = pts.length > 1 ? last - first : 0;
    return `<div class="trend" style="--c:${S.color}"><span>${S.icon} ${S.short || S.name}</span><b>${levelShort(last)}</b>${spark(pts, S.color)}
      <span class="small ${ch >= 0.5 ? 'up' : 'muted'}">${pts.length > 1 ? (ch >= 0.5 ? `▲ ${ch.toFixed(1)} grades` : ch <= -0.5 ? 'Keep climbing' : 'Steady') : '1 climb'}</span></div>`;
  }).join('');
  const rows = [...hist].reverse().map(h => `<button class="hrow" data-act="open-entry" data-id="${h.id}">
      <span>${new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
      <span class="mini">${ORDER.filter(s => h.results[s]).map(s => `<span class="mini-pill" style="--c:${SUBJECTS[s].color}">${SUBJECTS[s].icon} ${levelShort(h.results[s].level)}</span>`).join('')}</span>
    </button>`).join('');
  return `${header()}
    <div class="card prof">
      <div class="who"><span class="avatar big">${esc(p.emoji)}</span><div><h2>${esc(p.name)}</h2>
        <p class="muted">${p.grade == null ? 'Grade not set' : p.grade >= 13 ? 'Adult' : 'In ' + gradeName(p.grade).toLowerCase()} · ${hist.length} climb${hist.length === 1 ? '' : 's'}</p></div>
        <div class="row"><button class="btn ghost small" data-act="edit" data-id="${p.id}">Edit</button><button class="btn small" data-act="pick" data-id="${p.id}">New climb</button></div></div>
      ${trends ? `<h3>Over time</h3><div class="trends">${trends}</div>` : '<p class="muted">No climbs yet. Start one to see a level for each subject.</p>'}
      ${rows ? `<h3>Past climbs</h3><div class="hist">${rows}</div>` : ''}
    </div>`;
}

// ── Modals ──────────────────────────────────────────────────────────────────
function modal(html, onMount) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="backdrop" data-act="close-modal"><div class="modal card" role="dialog" aria-modal="true">${html}</div></div>`;
  onMount && onMount($('.modal', root));
}
const closeModal = () => { $('#modal-root').innerHTML = ''; };

function editPerson(id) {
  const p = id ? profile(id) : { name: '', emoji: pick(EMOJIS), grade: null, read: false };
  const opts = [['', 'Prefer not to say'], ...Array.from({ length: 13 }, (_, g) => [g, gradeName(g)]), [13, 'Adult / done with school']]
    .map(([v, t]) => `<option value="${v}" ${String(p.grade ?? '') === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  modal(`<h2>${id ? 'Edit' : 'Add a person'}</h2>
    <label class="field"><span>Name</span><input id="f-name" maxlength="24" value="${esc(p.name)}" autocomplete="off"></label>
    <div class="field"><span>Pick a climber</span><div class="emojis">${EMOJIS.map(e => `<button type="button" class="emo${e === p.emoji ? ' on' : ''}" data-e="${e}">${e}</button>`).join('')}</div></div>
    <label class="field"><span>Grade in school (optional, used only to pick a starting rung)</span><select id="f-grade">${opts}</select></label>
    ${canSpeak ? `<label class="check"><input type="checkbox" id="f-read" ${p.read ? 'checked' : ''}> Read each question out loud</label>` : ''}
    <div class="row end">
      ${id ? '<button class="btn ghost small danger" id="f-del">Delete</button><span class="grow"></span>' : ''}
      <button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn" id="f-save">Save</button>
    </div>`, m => {
    let emoji = p.emoji;
    $$('.emo', m).forEach(b => b.onclick = () => { emoji = b.dataset.e; $$('.emo', m).forEach(x => x.classList.toggle('on', x === b)); });
    const gradeSel = $('#f-grade', m), readBox = $('#f-read', m);
    if (!id && readBox) gradeSel.onchange = () => { const g = gradeSel.value; readBox.checked = g !== '' && +g <= 1; };
    $('#f-name', m).focus();
    $('#f-save', m).onclick = () => {
      const name = $('#f-name', m).value.trim();
      if (!name) { $('#f-name', m).focus(); toast('Add a name first.'); return; }
      const g = gradeSel.value === '' ? null : +gradeSel.value;
      if (id) Object.assign(p, { name, emoji, grade: g, read: readBox ? readBox.checked : false });
      else state.profiles.push({ id: uid(), name, emoji, grade: g, read: readBox ? readBox.checked : false, seen: {}, history: [] });
      save(); closeModal(); render();
    };
    $('#f-name', m).onkeydown = ev => { if (ev.key === 'Enter') $('#f-save', m).click(); };
    const del = $('#f-del', m);
    if (del) del.onclick = () => {
      if (!confirm(`Delete ${p.name} and all of ${p.name}'s climbs? This can't be undone.`)) return;
      state.profiles = state.profiles.filter(x => x.id !== id);
      if (state.session && state.session.pid === id) state.session = null;
      save(); closeModal(); view = { screen: 'home' }; render();
    };
  });
}

function reviewAnswers() {
  const p = profile(view.pid), e = (p.history || []).find(h => h.id === view.entryId);
  const body = ORDER.filter(s => e.results[s] && e.results[s].answers).map(s => {
    const S = SUBJECTS[s];
    return `<h3 style="color:${S.color}">${S.icon} ${S.name}</h3>` + e.results[s].answers.map(a => `
      <div class="rev ${a.right ? 'good' : 'miss'}">
        <div class="rev-q"><span class="qgrade">${rungLabel(a.grade)}</span> ${esc(a.q.replace(/\n/g, ' '))}</div>
        <div class="small">${a.right ? `✓ ${esc(a.a)}` : `${a.dk ? 'Skipped' : `✗ ${esc(a.c)}`} · <b>Answer:</b> ${esc(a.a)}`}</div>
      </div>`).join('');
  }).join('');
  modal(`<h2>Review answers</h2><div class="review">${body}</div><div class="row end"><button class="btn" data-act="close-modal">Close</button></div>`);
}

function confetti() {
  const colors = Object.values(SUBJECTS).map(s => s.color).concat('#ffd166');
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${Math.random() * 100}%;background:${pick(colors)};animation-delay:${Math.random() * 0.6}s;animation-duration:${2 + Math.random() * 1.6}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 4500);
}

// ── Events ──────────────────────────────────────────────────────────────────
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act === 'close-modal') { if (b.classList.contains('backdrop') && ev.target !== b) return; closeModal(); return; }
  switch (act) {
    case 'home': view = { screen: 'home' }; render(); break;
    case 'sound': state.sound = !state.sound; save(); render(); break;
    case 'add': editPerson(null); break;
    case 'edit': editPerson(id); break;
    case 'pick': view = { screen: 'setup', pid: id }; render(); break;
    case 'profile': view = { screen: 'profile', pid: id }; render(); break;
    case 'toggle-subj': { const s = b.dataset.s; view.subjects = view.subjects.includes(s) ? view.subjects.filter(x => x !== s) : ORDER.filter(x => x === s || view.subjects.includes(x)); render(); break; }
    case 'len': view.length = b.dataset.l; render(); break;
    case 'start':
      if (state.session && state.session.pid !== view.pid && !confirm(`${profile(state.session.pid)?.name || 'Someone'} has a climb in progress. Start a new one anyway? Their spot will be lost.`)) return;
      startSession(view.pid, view.subjects, view.length); break;
    case 'resume': view = { screen: state.session.subs[curSubject()].result ? 'between' : 'quiz' }; render(); break;
    case 'quit': if (confirm('Start over? This climb will be lost.')) quitSession(); break;
    case 'pause': view = { screen: 'home' }; render(); toast('Spot saved. Tap "Keep climbing" when you\'re ready.'); break;
    case 'choose': answer(state.session.item.choices[+b.dataset.i]); break;
    case 'dk': answer(null); break;
    case 'next': next(); break;
    case 'next-subj': nextSubject(); break;
    case 'speak': speakItem(state.session.item); break;
    case 'review': reviewAnswers(); break;
    case 'open-entry': view = { screen: 'results', pid: view.pid, entryId: id }; render(); break;
  }
});

document.addEventListener('keydown', ev => {
  if ($('#modal-root').innerHTML) { if (ev.key === 'Escape') closeModal(); return; }
  if (view.screen !== 'quiz' || !state.session || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const sess = state.session;
  if (!sess.answered) {
    const i = '1234'.indexOf(ev.key) >= 0 ? '1234'.indexOf(ev.key) : 'abcd'.indexOf(ev.key.toLowerCase());
    if (i >= 0 && i < sess.item.choices.length && ev.key.length === 1) { ev.preventDefault(); answer(sess.item.choices[i]); }
  } else if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'ArrowRight') { ev.preventDefault(); next(); }
});

// A climb in progress opens straight back where it was.
if (state.session) {
  const sub = state.session.subs[curSubject()];
  view = { screen: sub && sub.result ? 'between' : 'quiz' };
  if (!state.session.item) nextItem();
}
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
