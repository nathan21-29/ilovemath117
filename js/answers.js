// Answer widgets: render inputs for an answer spec, read them, and check them.

import { M, vecNear, near } from './util.js';

const katex = window.katex;
const tex = (s, display = false) => katex.renderToString(s, { throwOnError: false, displayMode: display });

/** Parse one typed entry into a number using math.js. */
export function parseEntry(raw) {
  let s = raw.trim();
  if (!s) return { empty: true };
  s = s.replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/[×·]/g, '*')
    .replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([0-9.]+)/g, 'sqrt($1)');
  try {
    const node = M.parse(s);
    const value = node.evaluate({});
    if (typeof value !== 'number' || !isFinite(value)) return { error: true };
    let t;
    try { t = node.toTex({ parenthesis: 'auto', implicit: 'hide' }); } catch { t = null; }
    return { value, tex: t };
  } catch {
    return { error: true };
  }
}

function input(cls = '') {
  const el = document.createElement('input');
  el.type = 'text';
  el.className = `ans ${cls}`;
  el.autocomplete = 'off';
  el.spellcheck = false;
  el.setAttribute('autocapitalize', 'off');
  el.setAttribute('aria-label', 'answer entry');
  return el;
}

function vecBox(n) {
  const wrap = document.createElement('span');
  wrap.className = 'bvec';
  const ins = [];
  for (let i = 0; i < n; i++) { const el = input(); el.setAttribute('aria-label', `entry ${i + 1}`); wrap.appendChild(el); ins.push(el); }
  return { wrap, ins };
}

function texSpan(s) {
  const sp = document.createElement('span');
  sp.className = 'lbl';
  sp.innerHTML = tex(s);
  return sp;
}

function row(...parts) {
  const d = document.createElement('div');
  d.className = 'eqrow';
  parts.forEach(p => d.appendChild(typeof p === 'string' ? texSpan(p) : p));
  return d;
}

/**
 * Build the answer UI inside `host`. Returns a controller:
 *   check() -> {ok, msg, marks} | {error}
 *   inputs  -> text inputs (for preview + keyboard handling)
 *   lock()  -> disable interaction
 */
export function renderAnswer(host, spec, ctx) {
  host.innerHTML = '';
  const fields = []; // text inputs in reading order
  let read; // () => numbers or {error}

  const readAll = () => {
    const out = [];
    for (const el of fields) {
      const p = parseEntry(el.value);
      if (p.empty) return { error: 'Fill in every box before checking.' };
      if (p.error) { el.classList.add('bad'); return { error: `Couldn't read “${el.value}”. Use forms like 7/6, -2, sqrt(3)/2 or pi/4.` }; }
      out.push(p.value);
    }
    return out;
  };

  switch (spec.type) {
    case 'number': {
      const el = input('wide');
      host.appendChild(row(el));
      fields.push(el);
      read = readAll;
      break;
    }
    case 'numbers': {
      const grid = document.createElement('div');
      grid.className = 'numgrid';
      spec.labels.forEach(l => { const el = input(); grid.appendChild(row(`${l} =`, el)); fields.push(el); });
      host.appendChild(grid);
      read = readAll;
      break;
    }
    case 'vector': {
      const { wrap, ins } = vecBox(spec.n);
      host.appendChild(spec.label === 'coords' ? row('\\text{Point: }', wrap) : row(wrap));
      fields.push(...ins);
      read = readAll;
      break;
    }
    case 'line': {
      const a = vecBox(spec.n), b = vecBox(spec.n);
      host.appendChild(row('\\vec{x} =', a.wrap, '+\\; t', b.wrap, ',\\quad t \\in \\mathbb{R}'));
      fields.push(...a.ins, ...b.ins);
      read = readAll;
      break;
    }
    case 'parametric': {
      const grid = document.createElement('div');
      grid.className = 'paramgrid';
      const ps = [], ds = [];
      for (let i = 0; i < spec.n; i++) {
        const p = input(), dd = input();
        ps.push(p); ds.push(dd);
        grid.appendChild(row(`x_${i + 1} =`, p, '+', dd, 't'));
      }
      grid.appendChild(row('t \\in \\mathbb{R}'));
      host.appendChild(grid);
      // Read order: all point entries, then all direction entries.
      fields.push(...ps, ...ds);
      read = readAll;
      break;
    }
    case 'vplane': {
      const a = vecBox(3), b = vecBox(3), c = vecBox(3);
      host.appendChild(row('\\vec{x} =', a.wrap, '+\\; s', b.wrap, '+\\; t', c.wrap));
      host.appendChild(row('s, t \\in \\mathbb{R}'));
      fields.push(...a.ins, ...b.ins, ...c.ins);
      read = readAll;
      break;
    }
    case 'plane': {
      const ins = [0, 1, 2, 3].map(() => input('short'));
      host.appendChild(row(ins[0], 'x_1 +', ins[1], 'x_2 +', ins[2], 'x_3 =', ins[3]));
      fields.push(...ins);
      read = readAll;
      break;
    }
    case 'matrix': {
      // A grid of entries; an augmented matrix gets a bar before its last column.
      const grid = document.createElement('div');
      grid.className = 'bmat';
      grid.style.gridTemplateColumns = spec.aug ? `repeat(${spec.cols - 1}, auto) 2px auto` : `repeat(${spec.cols}, auto)`;
      for (let i = 0; i < spec.rows; i++) {
        for (let j = 0; j < spec.cols; j++) {
          if (spec.aug && j === spec.cols - 1) { const bar = document.createElement('span'); bar.className = 'augbar'; grid.appendChild(bar); }
          const el = input('cell');
          el.setAttribute('aria-label', `row ${i + 1}, column ${j + 1}`);
          grid.appendChild(el);
          fields.push(el);
        }
      }
      host.appendChild(row(grid));
      read = readAll;
      break;
    }
    case 'solset': {
      // General solution x = p + s d1 + t d2 (no p for a homogeneous system).
      const parts = ['\\vec{x} ='];
      if (!spec.homogeneous) { const p = vecBox(spec.n); parts.push(p.wrap); fields.push(...p.ins); }
      spec.params.forEach((t, i) => {
        const b = vecBox(spec.n);
        parts.push(i || !spec.homogeneous ? `+\\; ${t}` : t, b.wrap);
        fields.push(...b.ins);
      });
      host.appendChild(row(...parts));
      host.appendChild(row(`${spec.params.join(', ')} \\in \\mathbb{R}`));
      read = readAll;
      break;
    }
    case 'basis': {
      // A set of vectors {v1, ..., vk}, after any vectors that are given (spec.fixed). There are
      // as many boxes as the largest possible answer (n in all), so their number doesn't give
      // away the dimension; vectors left completely blank are ignored.
      const fixed = spec.fixed || [], slots = Math.max(1, spec.n - fixed.length);
      const h = 2.25 * spec.n; // brace height in em, to match a column of n boxes
      const brace = s => `\\${s === '{' ? 'left\\{' : 'left.'}\\rule[-${h / 2 - 0.25}em]{0pt}{${h}em}\\${s === '}' ? 'right\\}' : 'right.'}`;
      const parts = [spec.lhs ? `${spec.lhs} =` : null, brace('{')].filter(Boolean);
      // Given vectors (e.g. a set being extended) are shown as filled, read-only boxes.
      fixed.forEach(v => {
        const b = vecBox(spec.n);
        b.ins.forEach((el, i) => { el.value = v[i]; el.readOnly = true; el.tabIndex = -1; el.classList.add('given'); });
        parts.push(b.wrap, ',');
      });
      for (let i = 0; i < slots; i++) {
        const b = vecBox(spec.n);
        parts.push(b.wrap);
        if (i < slots - 1) parts.push(',');
        fields.push(...b.ins);
      }
      parts.push(brace('}'));
      host.appendChild(row(...parts));
      if (!fixed.length && slots > 1) {
        const note = document.createElement('div');
        note.className = 'muted small';
        note.textContent = 'Use as many vectors as you need and leave the rest of the boxes blank.';
        host.appendChild(note);
      }
      // Read only the vectors that have something typed in them.
      read = () => {
        const out = [];
        for (let v = 0; v < slots; v++) {
          const box = fields.slice(v * spec.n, (v + 1) * spec.n);
          if (box.every(el => !el.value.trim())) continue;
          for (const el of box) {
            const p = parseEntry(el.value);
            if (p.empty) return { error: 'Fill in every entry of each vector you use, and leave unused vectors completely blank.' };
            if (p.error) { el.classList.add('bad'); return { error: `Couldn't read “${el.value}”. Use forms like 7/6, -2, sqrt(3)/2 or pi/4.` }; }
            out.push(p.value);
          }
        }
        if (!out.length && !fixed.length) return { error: 'Enter at least one vector.' };
        return out;
      };
      break;
    }
    case 'complex':
    case 'complexset': {
      // One complex number x + yi, or several (a set of roots, any order).
      const k = spec.type === 'complex' ? 1 : spec.k;
      for (let j = 0; j < k; j++) {
        const re = input('cx'), im = input('cx');
        re.setAttribute('aria-label', 'real part'); im.setAttribute('aria-label', 'imaginary part');
        host.appendChild(row(k === 1 ? `${spec.lhs || 'z'} =` : `z_${j + 1} =`, re, '+', im, 'i'));
        fields.push(re, im);
      }
      read = readAll;
      break;
    }
    case 'mc': {
      const list = document.createElement('div');
      list.className = 'mc' + (spec.compact ? ' compact' : '');
      list.setAttribute('role', 'radiogroup');
      let chosen = null;
      spec.options.forEach((o, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', 'false');
        b.innerHTML = `<span class="key">${i + 1}</span><span class="otext">${o}</span>`;
        b.addEventListener('click', () => {
          if (list.classList.contains('locked')) return;
          chosen = i;
          list.querySelectorAll('.opt').forEach((x, j) => { x.classList.toggle('sel', j === i); x.setAttribute('aria-checked', j === i); });
          ctx.onChange?.();
        });
        list.appendChild(b);
      });
      host.appendChild(list);
      ctx.renderMath(list);
      read = () => (chosen === null ? { error: 'Choose an option first.' } : [chosen]);
      host.selectOption = i => list.querySelectorAll('.opt')[i]?.click();
      break;
    }
    case 'graph': {
      const box = document.createElement('div');
      box.className = 'jxgbox board';
      box.id = `ans-board-${Math.random().toString(36).slice(2)}`;
      host.appendChild(box);
      const board = ctx.makeBoard(box, spec.bbox);
      const get = spec.setup(board, ctx.colors());
      read = () => get();
      break;
    }
    default:
      host.textContent = `Unknown answer type ${spec.type}`;
  }

  // Mark the whole group of inputs as one grid for screen readers.
  fields.forEach(el => el.addEventListener('input', () => el.classList.remove('bad', 'good')));

  return {
    inputs: fields,
    check() {
      const vals = read();
      if (vals.error) return vals;
      return grade(spec, vals);
    },
    mark(marks) {
      fields.forEach((el, i) => {
        el.classList.remove('bad', 'good');
        if (marks?.[i] === true) el.classList.add('good');
        if (marks?.[i] === false) el.classList.add('bad');
      });
    },
    reveal() {
      if (spec.type === 'mc') {
        host.querySelectorAll('.opt')[spec.correct]?.classList.add('right');
      }
    },
    lock() {
      fields.forEach(el => { el.readOnly = true; });
      host.querySelector('.mc')?.classList.add('locked');
    },
  };
}

export function grade(spec, vals) {
  switch (spec.type) {
    case 'number':
      if (spec.check) return spec.check(vals[0]);
      return { ok: near(vals[0], spec.expected) };
    case 'numbers':
    case 'vector':
    case 'matrix': {
      if (spec.check) return spec.check(vals);
      if (spec.unordered) {
        // A list in any order (e.g. eigenvalues with repeats): match each entry to a different expected one.
        const used = new Set();
        const marks = vals.map(v => { const k = spec.expected.findIndex((e, i) => !used.has(i) && near(v, e)); if (k >= 0) used.add(k); return k >= 0; });
        return { ok: used.size === spec.expected.length, marks };
      }
      const marks = vals.map((v, i) => near(v, spec.expected[i]));
      const wrong = marks.filter(m => !m).length;
      return {
        ok: wrong === 0, marks,
        msg: wrong && wrong < vals.length ? `${wrong} of ${vals.length} entries ${wrong === 1 ? 'is' : 'are'} off.` : undefined,
      };
    }
    case 'line':
    case 'parametric': {
      const n = spec.n;
      return spec.check(vals.slice(0, n), vals.slice(n));
    }
    case 'solset': {
      const n = spec.n, off = spec.homogeneous ? 0 : n;
      const dirs = spec.params.map((_, i) => vals.slice(off + i * n, off + (i + 1) * n));
      return spec.check(spec.homogeneous ? null : vals.slice(0, n), dirs);
    }
    case 'complex': {
      const marks = vals.map((v, i) => near(v, spec.expected[i]));
      return { ok: marks.every(Boolean), marks };
    }
    case 'complexset': {
      // Match each typed number to a different expected one, in any order.
      const want = Array.from({ length: spec.k }, (_, j) => spec.expected.slice(2 * j, 2 * j + 2));
      const used = new Set(), marks = [];
      for (let j = 0; j < spec.k; j++) {
        const z = vals.slice(2 * j, 2 * j + 2);
        const hit = want.findIndex((w, i) => !used.has(i) && near(z[0], w[0]) && near(z[1], w[1]));
        if (hit >= 0) used.add(hit);
        marks.push(hit >= 0, hit >= 0);
      }
      const ok = used.size === spec.k;
      return { ok, marks, msg: ok ? undefined : 'Each solution must appear exactly once; the boxes marked in red are not (or repeat one).' };
    }
    case 'basis':
      // However many vectors were entered (blank ones are dropped when reading).
      return spec.check(Array.from({ length: vals.length / spec.n }, (_, i) => vals.slice(i * spec.n, (i + 1) * spec.n)));
    case 'vplane':
      return spec.check(vals.slice(0, 3), vals.slice(3, 6), vals.slice(6, 9));
    case 'plane':
      return spec.check(vals);
    case 'mc':
      return { ok: vals[0] === spec.correct };
    case 'graph': {
      const ok = vecNear(vals, spec.expected);
      return { ok, msg: ok ? undefined : `Your point is at (${vals.map(v => +v.toFixed(2)).join(', ')}).` };
    }
  }
  return { ok: false };
}
