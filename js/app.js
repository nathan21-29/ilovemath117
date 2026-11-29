// UI controller: chapter/section selection, question flow, scoring.

import { Rng, newSeed } from './util.js';
import { renderAnswer, parseEntry } from './answers.js';
import { courses, resolveCourse } from './courses/index.js';
import { createStore } from './storage.js';
import { setupThemes } from './themes.js';
import { setupQuestionImage } from './question-image.js';
import { defaultSections, questionPool, parseQuestionHash, emptyStats, recordAttempt } from './practice.js';

const $ = sel => document.querySelector(sel);
const JXG = window.JXG;

// ---------- Persistence (best effort) ----------

const appStore = createStore('study-site');
const course = resolveCourse(location.search, location.hash, appStore.get('course', 'math115'));
const chapters = course.chapters;
const store = createStore(course.storageKey);

// Section ids are unique across chapters, so one stored set covers every chapter.
const state = {
  chapter: chapters.find(c => c.num === store.get('chapter', 1) && c.generators) || chapters[0],
  sections: new Set(store.get('sections', defaultSections(chapters[0]))),
  cat: store.get('cat', 'all'), // 'all' or a generator category (see CATS)
  topic: null,         // generator id when drilling a single topic
  open: new Set(),     // section ids whose topic lists are expanded
  q: null, gen: null, seed: null,
  ctrl: null, attempted: false, done: false, revealed: false,
  stats: store.get('stats', emptyStats()),
};

// Generator categories, as tagged in the chapter files.
const CATS = course.categories;
const boards = new Set();
let questionImage;

// ---------- Math rendering ----------

function renderMath(el) {
  window.renderMathInElement(el, {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    throwOnError: false,
  });
}

function colors() {
  const cs = getComputedStyle(document.documentElement);
  const c = k => cs.getPropertyValue(k).trim();
  return { ink: c('--ink'), accent: c('--accent'), accent2: c('--graph-accent-2') || c('--accent-2'), good: c('--good'), bad: c('--bad'), grid: c('--grid') };
}

function makeBoard(el, bbox) {
  const c = colors();
  const board = JXG.JSXGraph.initBoard(el.id, {
    boundingbox: bbox, axis: true, grid: false, showCopyright: false, showNavigation: false,
    pan: { enabled: false }, zoom: { enabled: false }, keepAspectRatio: true,
    defaultAxes: {
      x: { strokeColor: c.ink, ticks: { strokeColor: c.grid, majorHeight: -1, minorTicks: 0, ticksDistance: 1, insertTicks: false, drawLabels: true, label: { color: c.ink, fontSize: 10 } } },
      y: { strokeColor: c.ink, ticks: { strokeColor: c.grid, majorHeight: -1, minorTicks: 0, ticksDistance: 1, insertTicks: false, drawLabels: true, label: { color: c.ink, fontSize: 10 } } },
    },
  });
  board.options.text.color = c.ink;
  board.options.text.useKatex = true;
  board.options.label.useKatex = true;
  board.options.label.fontSize = 15;
  boards.add(board);
  return board;
}

function clearBoards() {
  for (const board of boards) JXG.JSXGraph.freeBoard(board);
  boards.clear();
}

// Recolour existing figures without resetting typed answers or scoring state.
let boardColors;
function recolorBoards() {
  const next = colors();
  const replacements = new Map(Object.entries(boardColors || next).map(([key, value]) => [value, next[key]]));
  for (const board of boards) {
    for (const object of Object.values(board.objects)) {
      const attributes = {};
      for (const key of ['strokecolor', 'fillcolor', 'highlightstrokecolor', 'highlightfillcolor']) {
        const value = object.visProp?.[key];
        if (replacements.has(value)) attributes[key] = replacements.get(value);
      }
      if (Object.keys(attributes).length) object.setAttribute(attributes);
    }
    board.fullUpdate();
  }
  boardColors = next;
}

function drawFigure(host, fig) {
  const box = document.createElement('div');
  box.className = 'jxgbox board';
  box.id = `fig-${Math.random().toString(36).slice(2)}`;
  host.appendChild(box);
  const board = makeBoard(box, fig.bbox);
  fig.draw(board, colors());
}

// ---------- Sidebar ----------

function gensFor(sectionId) {
  return state.chapter.generators.filter(g => g.section === sectionId);
}

function renderSidebar() {
  const nav = $('#chapters');
  nav.innerHTML = '';
  for (const ch of chapters) {
    const b = document.createElement('button');
    b.className = 'chap' + (ch === state.chapter ? ' active' : '');
    b.disabled = !!ch.comingSoon;
    b.innerHTML = `<span class="cnum">${ch.num}</span><span class="ctitle">${ch.title}</span>${ch.comingSoon ? '<span class="soon">soon</span>' : ''}`;
    if (!ch.comingSoon) b.addEventListener('click', () => { if (ch !== state.chapter) { selectChapter(ch); nextQuestion(); } });
    nav.appendChild(b);
  }

  const list = $('#sections');
  list.innerHTML = '';
  list.classList.toggle('drilling', !!state.topic);
  for (const s of state.chapter.sections) {
    const st = state.stats.bySection[s.id];
    const li = document.createElement('li');
    const drillHere = !!state.topic && gensFor(s.id).some(g => g.id === state.topic);
    if (drillHere) state.open.add(s.id);
    const isOpen = state.open.has(s.id);
    li.className = 'sec' + (drillHere ? ' drill-here' : '');
    const on = state.sections.has(s.id);
    li.innerHTML = `
      <div class="sechead">
        <label class="check"><input type="checkbox" ${on ? 'checked' : ''} data-sec="${s.id}">
          <span class="sid">${s.id}</span><span class="stitle">${s.title}${s.optional ? ' <em>(optional)</em>' : ''}</span></label>
        <span class="sstat" title="Correct on first try / attempted">${st ? `${st.c}/${st.a}` : ''}</span>
        <button class="expand" aria-expanded="${isOpen}" aria-label="Show topics in ${s.id}">${isOpen ? '▾' : '▸'}</button>
      </div>
      <ul class="topics"${isOpen ? '' : ' hidden'}>${gensFor(s.id).map(g => `
        <li><button class="topic${state.topic === g.id ? ' active' : ''}${state.cat !== 'all' && g.cat !== state.cat ? ' off' : ''}" data-topic="${g.id}">
          <span>${g.title}</span><span class="kind" data-cat="${g.cat}">${g.kind === 'graph' ? 'visual' : g.cat === 'computation' ? '' : g.cat}</span>
        </button></li>`).join('')}
      </ul>`;
    list.appendChild(li);
  }
  list.querySelectorAll('input[data-sec]').forEach(cb => cb.addEventListener('change', () => {
    cb.checked ? state.sections.add(cb.dataset.sec) : state.sections.delete(cb.dataset.sec);
    if (!state.chapter.sections.some(s => state.sections.has(s.id))) { state.sections.add(cb.dataset.sec); cb.checked = true; }
    store.set('sections', [...state.sections]);
    updatePool();
    if (!state.q) nextQuestion(); // leave the current question alone; Next draws from the new pool
  }));
  list.querySelectorAll('.expand').forEach(btn => btn.addEventListener('click', () => {
    const ul = btn.closest('.sec').querySelector('.topics');
    ul.hidden = !ul.hidden;
    const id = btn.closest('.sec').querySelector('input[data-sec]').dataset.sec;
    ul.hidden ? state.open.delete(id) : state.open.add(id);
    btn.setAttribute('aria-expanded', String(!ul.hidden));
    btn.textContent = ul.hidden ? '▸' : '▾';
  }));
  list.querySelectorAll('.topic').forEach(btn => btn.addEventListener('click', () => {
    const g = state.chapter.generators.find(x => x.id === btn.dataset.topic);
    if (state.cat !== 'all' && g.cat !== state.cat) setCat('all', false);
    state.topic = g.id;
    closeMenu();
    renderSidebar();
    updatePool();
    nextQuestion();
  }));
}

function selectChapter(ch) {
  state.chapter = ch;
  state.topic = null;
  store.set('chapter', ch.num);
  // First visit to a chapter: turn on its non-optional sections.
  if (!ch.sections.some(s => state.sections.has(s.id))) {
    defaultSections(ch).forEach(id => state.sections.add(id));
    store.set('sections', [...state.sections]);
  }
  closeMenu();
  renderSidebar();
  renderChapterNotes(ch);
  updatePool();
}

function renderChapterNotes(chapter) {
  const panel = $('#chapter-notes');
  const sections = chapter.sections.filter(section => section.notes);
  panel.hidden = sections.length === 0;
  panel.open = false;
  if (panel.hidden) return;

  $('#notes-title').textContent = `Review ${chapter.title}`;
  $('#notes-source').textContent = course.source;
  const list = $('#notes-topics');
  list.replaceChildren(...sections.map(section => {
    const topic = document.createElement('div');
    const heading = document.createElement('h3');
    const notes = document.createElement('p');
    const page = document.createElement('small');
    heading.textContent = section.title;
    notes.textContent = section.notes;
    page.textContent = `PDF p. ${section.page}`;
    topic.append(heading, notes, page);
    return topic;
  }));
  renderMath(list);
}

function updatePool() {
  const n = pool().length;
  $('#pool-count').textContent = `${n} question type${n === 1 ? '' : 's'} in rotation`;
  // Show how many question types each filter has within the chosen sections.
  const inSections = state.chapter.generators.filter(g => state.sections.has(g.section));
  document.querySelectorAll('.mode').forEach(b => {
    const c = b.dataset.cat;
    b.querySelector('.count').textContent = c === 'all' ? inSections.length : inSections.filter(g => g.cat === c).length;
    b.setAttribute('aria-pressed', String(c === state.cat && !state.topic));
  });
}

function pool(cat = state.cat) {
  return questionPool(state.chapter, state.sections, cat, state.topic);
}

function setCat(cat, advance = true) {
  state.cat = cat;
  state.topic = null;
  store.set('cat', cat);
  renderSidebar();
  updatePool();
  if (advance) nextQuestion();
}

// ---------- Stats ----------

function renderStats() {
  const s = state.stats;
  $('#stat-correct').textContent = `${s.correct}/${s.attempted}`;
  $('#stat-streak').textContent = s.streak;
  $('#stat-best').textContent = s.best;
}

function record(ok) {
  const s = state.stats, sec = state.gen.section;
  recordAttempt(s, sec, ok);
  store.set('stats', s);
  renderStats();
  const el = document.querySelector(`.sec input[data-sec="${sec}"]`)?.closest('.sechead')?.querySelector('.sstat');
  if (el) el.textContent = `${s.bySection[sec].c}/${s.bySection[sec].a}`;
}

// ---------- Question flow ----------

function nextQuestion() {
  const p = pool();
  if (!p.length) return showEmpty();
  let g = p[Math.floor(Math.random() * p.length)];
  if (p.length > 1 && state.gen && g.id === state.gen.id) g = p[(p.indexOf(g) + 1) % p.length];
  loadQuestion(g, newSeed());
}

function loadQuestion(gen, seed, attempt = 0) {
  questionImage?.reset();
  clearBoards();
  state.gen = gen;
  state.seed = seed;
  state.attempted = state.done = state.revealed = false;
  let q;
  try { q = gen.generate(new Rng(`${gen.id}:${seed}`)); }
  catch (err) {
    console.error(err);
    if (attempt < 2) return loadQuestion(gen, newSeed(), attempt + 1);
    $('#q-title').textContent = 'This question could not load';
    $('#prompt').textContent = 'Choose a different topic or refresh the page to try again.';
    return;
  }
  state.q = q;
  const url = new URL(location.href);
  if (course.id !== 'math115') url.searchParams.set('course', course.id);
  url.hash = `${gen.id}/${seed}`;
  history.replaceState(null, '', url);

  const sec = state.chapter.sections.find(s => s.id === gen.section);
  $('#q-section').textContent = `Section ${gen.section} · ${sec.title}`;
  $('#q-title').textContent = gen.title;
  $('#q-ref').textContent = gen.ref || '';
  $('#q-kind').textContent = CATS[gen.cat].label + (gen.kind === 'graph' ? ' · Visual' : '');
  $('#q-kind').dataset.cat = gen.cat;
  $('#card').dataset.cat = gen.cat;
  $('#q-kind').hidden = false;
  $('.actions').hidden = false;
  $('.cardfoot').hidden = false;
  $('#q-id').textContent = `${gen.id} · ${seed}`;

  const focus = $('#focus');
  focus.hidden = !state.topic;
  if (state.topic) $('#focus-name').textContent = gen.title;

  const prompt = $('#prompt');
  prompt.innerHTML = q.prompt;
  if (q.figure) drawFigure(prompt, q.figure);
  renderMath(prompt);

  state.ctrl = renderAnswer($('#answer'), q.answer, { renderMath, makeBoard, colors, onChange: () => {} });
  const isText = state.ctrl.inputs.length > 0;
  $('#preview').hidden = !isText;
  $('#input-help').hidden = !isText;
  $('#preview').innerHTML = '&nbsp;';
  state.ctrl.inputs.forEach(el => {
    el.addEventListener('focus', () => showPreview(el));
    el.addEventListener('input', () => showPreview(el));
  });

  $('#feedback').className = 'feedback';
  $('#feedback').innerHTML = '';
  $('#solution').hidden = true;
  $('#solution').innerHTML = '';
  $('#hint').hidden = true;
  $('#btn-hint').hidden = !q.hint;
  $('#btn-check').disabled = false;
  $('#btn-check').hidden = false;
  $('#btn-solution').hidden = false;
  $('#btn-next').classList.remove('primary');
  $('#card').classList.remove('is-correct');

  if (isText && matchMedia('(pointer: fine)').matches) state.ctrl.inputs[0].focus();
}

function showPreview(el) {
  const p = parseEntry(el.value);
  const out = $('#preview');
  if (p.empty) { out.innerHTML = '<span class="muted">Live preview of your entry appears here</span>'; return; }
  if (p.error || !p.tex) { out.innerHTML = '<span class="muted">…</span>'; return; }
  const approx = Number.isInteger(p.value) ? '' : ` \\approx ${+p.value.toFixed(4)}`;
  out.innerHTML = window.katex.renderToString(`${p.tex}${approx}`, { throwOnError: false });
}

function check() {
  if (!state.ctrl) return;
  if (state.done) return nextQuestion();
  const res = state.ctrl.check();
  const fb = $('#feedback');
  if (res.error) {
    fb.className = 'feedback warn';
    fb.textContent = res.error;
    return;
  }
  state.ctrl.mark(res.marks);
  if (!state.attempted) { state.attempted = true; if (!state.revealed) record(res.ok); }
  if (res.ok) {
    state.done = true;
    fb.className = 'feedback good';
    fb.innerHTML = `<b>Correct.</b> ${pickPraise()}`;
    state.ctrl.lock();
    state.ctrl.reveal();
    $('#card').classList.add('is-correct');
    $('#btn-check').hidden = true;
    $('#btn-solution').hidden = true;
    $('#preview').hidden = true;
    $('#btn-next').classList.add('primary');
    $('#btn-next').focus({ preventScroll: true });
    showSolution();
  } else {
    fb.className = 'feedback bad';
    fb.innerHTML = `<b>Not quite.</b> ${res.msg || 'Try again, or show the solution.'}`;
    renderMath(fb);
    if (state.q.answer.type === 'mc') { state.ctrl.lock(); state.ctrl.reveal(); state.done = true; $('#btn-check').hidden = true; $('#btn-solution').hidden = true; $('#btn-next').classList.add('primary'); showSolution(true); }
  }
}

const PRAISE = ['Nice work.', 'Exactly right.', 'Well done.', 'Spot on.', 'Good.'];
const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

function showSolution() {
  const sol = $('#solution');
  if (!sol.innerHTML) {
    sol.hidden = false; // the figure needs a laid-out box to size its board
    sol.innerHTML = `<h3>Solution</h3><div class="soltext">${state.q.solution}</div>`;
    if (state.q.solutionFigure) drawFigure(sol, state.q.solutionFigure);
    renderMath(sol);
  }
  sol.hidden = false;
}

function reveal() {
  if (!state.attempted) { state.attempted = true; state.revealed = true; record(false); }
  state.done = true;
  state.ctrl.lock();
  state.ctrl.reveal();
  $('#btn-check').hidden = true;
  $('#btn-solution').hidden = true;
  $('#preview').hidden = true;
  $('#btn-next').classList.add('primary');
  showSolution(true);
  $('#solution').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/** Shown when the chosen sections have no questions of the chosen kind. */
function showEmpty() {
  questionImage?.reset();
  clearBoards();
  const kind = CATS[state.cat].plural;
  const secs = [...new Set(state.chapter.generators.filter(g => g.cat === state.cat).map(g => g.section))];
  state.q = state.gen = state.ctrl = null;
  state.done = false;
  history.replaceState(null, '', location.pathname + location.search);
  $('#q-kind').hidden = true;
  $('#q-section').textContent = '';
  $('#q-title').textContent = `No ${kind} questions in these sections`;
  $('#prompt').innerHTML = `<p>Turn on one of these sections in the sidebar to practise ${kind}s: <b>${secs.join(', ')}</b>.
    Or pick another option under “Test me on”.</p>`;
  for (const id of ['#answer', '#feedback', '#solution', '#hint']) $(id).innerHTML = '';
  $('#solution').hidden = $('#hint').hidden = $('#preview').hidden = $('#input-help').hidden = true;
  $('.actions').hidden = true;
  $('.cardfoot').hidden = true;
  $('#focus').hidden = true;
}

// ---------- Wiring ----------

function init() {
  questionImage = setupQuestionImage({ material: $('#question-material'), answer: $('#answer'), button: $('#btn-copy-image'), status: $('#image-status') });
  document.title = course.title;
  $('#course-code').textContent = course.code;
  $('#input-help').innerHTML = course.inputHelp;
  $('#course-picker').hidden = courses.length < 2;
  $('#course-select').replaceChildren(...courses.map(item => new Option(item.code, item.id)));
  $('#course-select').value = course.id;
  $('#course-select').addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('course', $('#course-select').value);
    url.hash = '';
    appStore.set('course', $('#course-select').value);
    location.assign(url.href);
  });
  if (state.cat !== 'all' && !CATS[state.cat]) state.cat = 'all';
  selectChapter(state.chapter);
  renderStats();

  document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => setCat(b.dataset.cat)));
  setupThemes($('#style-select'), recolorBoards);
  boardColors = colors();
  $('#btn-check').addEventListener('click', check);
  $('#btn-next').addEventListener('click', nextQuestion);
  $('#btn-solution').addEventListener('click', () => state.ctrl && reveal());
  $('#btn-hint').addEventListener('click', () => {
    const h = $('#hint');
    h.innerHTML = state.q.hint;
    h.hidden = false;
    renderMath(h);
  });
  $('#focus-clear').addEventListener('click', () => { state.topic = null; renderSidebar(); updatePool(); nextQuestion(); });
  $('#btn-menu').addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    $('#btn-menu').setAttribute('aria-expanded', String(open));
  });
  $('#scrim').addEventListener('click', closeMenu);
  $('#btn-reset').addEventListener('click', () => {
    state.stats = emptyStats();
    store.set('stats', state.stats);
    // The current question becomes a fresh attempt after the explicit reset.
    if (state.gen) loadQuestion(state.gen, state.seed);
    renderStats();
    renderSidebar();
  });
  $('#btn-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); $('#btn-copy').textContent = 'Copied'; }
    catch { $('#btn-copy').textContent = 'Copy failed'; }
    setTimeout(() => { $('#btn-copy').textContent = 'Copy link'; }, 1500);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      closeMenu();
      $('#btn-menu').focus();
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
      // Inside the question card, Enter always means Check (or Next once answered),
      // even when an option or the Check button has focus. Navigation and the
      // secondary buttons keep their normal Enter behaviour.
      if (e.target.closest('.side, .top, .course-notes, .modes, .focus, #btn-hint, #btn-solution, #btn-copy, #btn-copy-image, .image-status')) return;
      e.preventDefault();
      if (!e.repeat) check();
    } else if (/^[1-9]$/.test(e.key) && !e.target.closest('input, select, .course-notes') && state.q?.answer.type === 'mc' && !state.done) {
      $('#answer').selectOption?.(Number(e.key) - 1);
    }
  });

  // Reproduce a question from a shared link: #<generator-id>/<seed>
  window.addEventListener('hashchange', () => { if (!loadFromHash()) nextQuestion(); });
  if (!loadFromHash()) nextQuestion();
}

function loadFromHash() {
  const target = parseQuestionHash(location.hash, chapters);
  if (!target) return false;
  const { chapter: ch, generator: g, seed } = target;
  if (ch !== state.chapter) selectChapter(ch);
  if (state.topic && state.topic !== g.id) { state.topic = null; renderSidebar(); updatePool(); }
  if (state.gen !== g || state.seed !== seed) loadQuestion(g, seed);
  return true;
}

function closeMenu() {
  document.body.classList.remove('nav-open');
  $('#btn-menu').setAttribute('aria-expanded', 'false');
}

init();
