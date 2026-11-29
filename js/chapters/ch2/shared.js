// Matrix helpers shared by every Chapter 2 section file: exact row reduction,
// random systems with tidy arithmetic, and TeX for systems, matrices and EROs.

import { T, F, num, ftex, col, isZero, vecNear } from '../../util.js';

export const R = k => T`\mathbb{R}^{${k}}`;
export const xv = T`\vec{x}`, bv = T`\vec{b}`, sv = T`\vec{s}`;
export const AUG = T`[\,A \mid ${bv}\,]`;
export const PARAMS = { 1: ['t'], 2: ['s', 't'], 3: ['r', 's', 't'], 4: ['t_1', 't_2', 't_3', 't_4'] };

// ---------- exact arithmetic (math.js Fractions) ----------

export const fz = a => (typeof a === 'number' ? F(a) : a);
const isz = a => Number(fz(a).n) === 0;
const copy = M => M.map(r => r.slice());
export const toNum = M => M.map(r => r.map(a => Number(fz(a).valueOf())));
export const matMul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
export const matVec = (A, x) => A.map(r => r.reduce((s, a, j) => s + a * x[j], 0));
export const identity = m => Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => +(i === j)));

/** Numerical rank (Gaussian elimination with a tolerance), for checking typed answers. */
export function rankOf(rows) {
  const M = rows.map(r => r.slice());
  if (!M.length) return 0;
  let rank = 0;
  for (let c = 0; c < M[0].length && rank < M.length; c++) {
    let p = rank;
    for (let i = rank + 1; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (Math.abs(M[p][c]) < 1e-9) continue;
    [M[p], M[rank]] = [M[rank], M[p]];
    for (let i = rank + 1; i < M.length; i++) {
      const k = M[i][c] / M[rank][c];
      M[i] = M[i].map((a, j) => a - k * M[rank][j]);
    }
    rank++;
  }
  return rank;
}

// ---------- elementary row operations ----------

/** TeX for "R_i + kR_j" (k a number or Fraction; i, j 0-based). */
export function addOpTex(i, k, j) {
  let t = num(fz(k));
  const neg = t.startsWith('-');
  if (neg) t = t.slice(1);
  if (t === '1') t = '';
  return `R_${i + 1} ${neg ? '-' : '+'} ${t}R_${j + 1}`;
}
export function scaleOpTex(c, i) {
  const t = num(fz(c));
  return `${t === '-1' ? '-' : t}R_${i + 1}`;
}
export const swapOpTex = (i, j) => T`R_${i + 1} \leftrightarrow R_${j + 1}`;

/** Apply an ERO object {type: 'swap'|'scale'|'add', i, j, k} to a copy of M (exact). */
export function applyOp(M, op) {
  const out = M.map(r => r.map(fz));
  if (op.type === 'swap') [out[op.i], out[op.j]] = [out[op.j], out[op.i]];
  if (op.type === 'scale') out[op.i] = out[op.i].map(a => a.mul(fz(op.k)));
  if (op.type === 'add') out[op.i] = out[op.i].map((a, c) => a.add(fz(op.k).mul(out[op.j][c])));
  return out;
}
export const opTex = op => (op.type === 'swap' ? swapOpTex(op.i, op.j) : op.type === 'scale' ? scaleOpTex(op.k, op.i) : addOpTex(op.i, op.k, op.j));

/**
 * Row reduce A exactly, recording each step as the notes write it: a swap, a
 * scaling, then clearing a pivot column in one combined step (one row used to
 * modify the others, as the notes allow). `cols` limits the columns that may
 * hold pivots (e.g. the coefficient part of [A | I]); `reduced: false` stops at
 * an REF (only clears below each pivot, no scaling).
 */
export function rowReduce(A, { cols = A[0].length, reduced = true } = {}) {
  let M = A.map(r => r.map(fz));
  const m = M.length, steps = [], pivots = [];
  let r = 0;
  for (let c = 0; c < cols && r < m; c++) {
    const cand = [];
    for (let i = r; i < m; i++) if (!isz(M[i][c])) cand.push(i);
    if (!cand.length) continue;
    const one = i => Math.abs(M[i][c].valueOf()) === 1;
    const p = cand[0] === r && one(r) ? r : cand.find(one) ?? cand[0];
    if (p !== r) {
      M = applyOp(M, { type: 'swap', i: r, j: p });
      steps.push({ ops: [{ i: r, tex: swapOpTex(r, p) }], M: copy(M) });
    }
    const piv = M[r][c];
    if (reduced && !piv.equals(1)) {
      M = applyOp(M, { type: 'scale', i: r, k: F(1).div(piv) });
      steps.push({ ops: [{ i: r, tex: scaleOpTex(F(1).div(piv), r) }], M: copy(M) });
    }
    const ops = [];
    for (let i = reduced ? 0 : r + 1; i < m; i++) {
      if (i === r || isz(M[i][c])) continue;
      const k = M[i][c].div(M[r][c]).neg();
      M = applyOp(M, { type: 'add', i, k, j: r });
      ops.push({ i, tex: addOpTex(i, k, r) });
    }
    if (ops.length) steps.push({ ops, M: copy(M) });
    pivots.push(c);
    r++;
  }
  return { R: M, pivots, rank: pivots.length, steps };
}

// ---------- TeX ----------

/** Column spec: `aug` puts a bar before the last column, `split: k` after column k (as in [A | I]). */
function colSpec(c, { aug = false, split = aug ? c - 1 : 0 } = {}) {
  return split ? `${'r'.repeat(split)}|${'r'.repeat(c - split)}` : 'r'.repeat(c);
}

/** A matrix as a bracketed array; see colSpec for the optional bar. */
export function matTex(M, opts = {}) {
  const cells = M.map(r => r.map(a => num(fz(a))));
  const spec = colSpec(M[0].length, opts);
  const sep = cells.some(r => r.some(x => x.includes('frac'))) ? ' \\\\[3pt] ' : ' \\\\ ';
  return `\\left[\\begin{array}{${spec}} ${cells.map(r => r.join(' & ')).join(sep)} \\end{array}\\right]`;
}

/**
 * A matrix with row operations written beside the rows they change, as in the
 * notes ("R_2 - 2R_1" beside row 2). `ops` are { i: row changed, tex }. A
 * phantom R_1 in every row of both arrays gives the rows equal heights, so each
 * operation lines up with its row.
 */
export function annotTex(M, ops, opts = {}) {
  const ph = '\\vphantom{R_1}';
  const spec = colSpec(M[0].length, opts);
  const rows = M.map(r => r.map(a => num(fz(a))).join(' & ') + ph);
  const sep = rows.some(r => r.includes('frac')) ? ' \\\\[3pt] ' : ' \\\\ ';
  const cells = M.map((_, i) => ph + ops.filter(o => o.i === i).map(o => o.tex).join(',\\ \\ '));
  return `\\left[\\begin{array}{${spec}} ${rows.join(sep)} \\end{array}\\right] \\;\\; \\begin{array}{l} ${cells.join(sep)} \\end{array}`;
}

/**
 * A row-reduction chain. Each matrix carries the operations that produce the
 * next one, written beside the rows they change. Steps are separate inline
 * blocks that wrap to the width of the screen (see .chain in style.css).
 */
export function chainTex(M0, steps, opts = {}) {
  const mats = [M0, ...steps.map(s => s.M)];
  const parts = mats.map((M, k) => (k < steps.length ? annotTex(M, steps[k].ops, opts) : matTex(M, opts)));
  // Braces keep each step on one line; inline math would otherwise break after the arrow.
  const step = (p, k) => `<span class="step">$` + `{\\displaystyle ${k ? '\\longrightarrow\\; ' : ''}${p}}` + '$</span>';
  return `<div class="chain">${parts.map(step).join('')}</div>`;
}

/** A linear system with aligned columns. `b` entries may be numbers or TeX strings. */
export function sysTex(A, b) {
  const n = A[0].length;
  const rows = A.map((row, i) => {
    const cells = [];
    let started = false;
    row.forEach((a, j) => {
      let op = '', term = '';
      if (!isz(a)) {
        let t = num(fz(a));
        const neg = t.startsWith('-');
        if (neg) t = t.slice(1);
        if (t === '1') t = '';
        term = `${t}x_${j + 1}`;
        if (started) op = neg ? '{}-{}' : '{}+{}';
        else if (neg) term = `-${term}`;
        started = true;
      }
      if (j > 0) cells.push(op);
      cells.push(term);
    });
    cells.push(`{}= ${typeof b[i] === 'string' ? b[i] : num(fz(b[i]))}`);
    return cells.join(' & ');
  });
  return `\\begin{alignedat}{${n}} ${rows.join(' \\\\ ')} \\end{alignedat}`;
}

/** "1", "1 and 3", "1, 2 and 4". */
export const andJoin = items => (items.length === 1 ? `${items[0]}` : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/** "x_2 and x_4", "x_1, x_3 and x_5", "x_3" (as inline math). */
export function varList(idx) {
  return andJoin(idx.map(j => `$x_${j + 1}$`));
}

/** All n variables: "$x_1$ and $x_2$", "$x_1$, $x_2$ and $x_3$", "$x_1, \ldots, x_5$". */
export const varsTex = n => (n <= 3 ? varList([...Array(n).keys()]) : `$x_1, \\ldots, x_${n}$`);

/** True when row reduction has something to do, i.e. M is not already in REF. */
export const notRef = M => rowReduce(M, { reduced: false }).steps.length > 0;

/** TeX for x = p + s d1 + t d2 (p omitted when null). */
export function solTex(p, dirs, lhs = xv) {
  const names = PARAMS[dirs.length] || [];
  const terms = dirs.map((d, i) => `${names[i]}${col(d)}`);
  const body = [p ? col(p) : null, ...terms].filter(Boolean).join(' + ');
  const tail = dirs.length ? `, \\quad ${names.join(', ')} \\in \\mathbb{R}` : '';
  return `${lhs} = ${body}${tail}`;
}

// ---------- random matrices with tidy arithmetic ----------

/**
 * Pivot columns: always column 0, plus rank-1 others from 1..ncols-1.
 * With `anyFirst`, column 0 may be a non-pivot too (for a displayed RREF, where x_1 may be free).
 */
export function randPivots(r, ncols, rank, { anyFirst = false } = {}) {
  if (anyFirst) return r.sample([...Array(ncols).keys()], rank).sort((a, b) => a - b);
  return [0, ...r.sample([...Array(ncols - 1).keys()].map(j => j + 1), rank - 1)].sort((a, b) => a - b);
}

/** An integer matrix in RREF with the given pivot columns. */
export function randomRref(r, m, c, pivots, lo = -3, hi = 3) {
  const M = Array.from({ length: m }, () => Array(c).fill(0));
  pivots.forEach((pc, i) => {
    M[i][pc] = 1;
    for (let j = pc + 1; j < c; j++) if (!pivots.includes(j)) M[i][j] = r.int(lo, hi);
  });
  return M;
}

/** Disguise an RREF: A = L U R with unit triangular L, U, so elimination stays in integers. */
function scramble(r, Rm, mix = 2) {
  const m = Rm.length;
  const L = identity(m), U = identity(m);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    if (i > j) L[i][j] = r.int(-mix, mix);
    if (i < j && r.chance(0.5)) U[i][j] = r.int(-mix, mix);
  }
  const A = matMul(L, matMul(U, Rm));
  if (r.chance(0.25)) { const i = r.int(0, m - 1); A[i] = A[i].map(a => -a); }
  if (m > 1 && r.chance(0.2)) { const i = r.int(0, m - 2); [A[i], A[i + 1]] = [A[i + 1], A[i]]; }
  return A;
}

const intSteps = (S, bound) => S.steps.every(s => s.M.every(row => row.every(a => Number(a.d) === 1 && Math.abs(a.valueOf()) <= bound)));

/**
 * A random integer m×c matrix whose RREF has the given pivot columns, with small
 * entries, no row or column that is zero within the first `nonzeroCols` columns, and
 * integer arithmetic throughout its row reduction.
 */
export function niceMatrix(r, m, c, pivots, { bound = 9, nonzeroCols = c, extra = () => true, reduceOpts = {} } = {}) {
  for (let tries = 0; tries < 400; tries++) {
    const A = scramble(r, randomRref(r, m, c, pivots));
    if (A.some(row => row.slice(0, nonzeroCols).every(a => a === 0))) continue;
    if ([...Array(nonzeroCols).keys()].some(j => A.every(row => row[j] === 0))) continue;
    if (A.some(row => row.some(a => Math.abs(a) > bound))) continue;
    if (!extra(A)) continue;
    const S = rowReduce(A, reduceOpts);
    if (!intSteps(S, 30)) continue;
    return { A, S };
  }
  throw new Error('niceMatrix: no candidate found');
}

/** General solution read from the RREF of a consistent augmented matrix with n variables. */
export function generalSolution(Rm, pivots, n) {
  const free = [...Array(n).keys()].filter(j => !pivots.includes(j));
  const p = Array(n).fill(F(0));
  pivots.forEach((c, i) => { p[c] = fz(Rm[i][n]); });
  const dirs = free.map(f => {
    const d = Array(n).fill(F(0));
    d[f] = F(1);
    pivots.forEach((c, i) => { d[c] = fz(Rm[i][f]).neg(); });
    return d;
  });
  return { p, dirs, free };
}

/** A random integer matrix (entries in [lo, hi], some zeros) with no zero row or column. */
export function randMatrix(r, m, n, lo = -5, hi = 5, pZero = 0.2) {
  for (;;) {
    const A = Array.from({ length: m }, () => Array.from({ length: n }, () => (r.chance(pZero) ? 0 : r.nz(lo, hi))));
    if (A.some(row => row.every(a => a === 0))) continue;
    if (A[0].some((_, j) => A.every(row => row[j] === 0))) continue;
    return A;
  }
}

/** An REF that is not reduced: D U R for an RREF R, unit upper triangular U, diagonal D. */
export function randomRef(r, Rm) {
  const m = Rm.length, U = identity(m);
  for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) if (r.chance(0.6)) U[i][j] = r.int(-2, 2);
  return matMul(U, Rm).map(row => { const d = r.pick([1, 1, -1, 2, -2, 3]); return row.map(a => d * a); });
}

/** TeX for "sym + c" with the constant's sign folded in ("k - 3", "k"). */
export const plusConst = (sym, c) => (c === 0 ? sym : `${sym} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`);

/** Substitution of s into one equation, e.g. 2(3) + (-5) + 3(0). */
export function subsTex(row, s) {
  let out = '';
  row.forEach((a, j) => {
    if (a === 0) return;
    const t = Math.abs(a) === 1 ? '' : Math.abs(a);
    out += (out === '' ? (a < 0 ? '-' : '') : (a < 0 ? ' - ' : ' + ')) + `${t}(${num(s[j])})`;
  });
  return out;
}

// ---------- answer checks ----------

/**
 * Check a typed general solution x = p + t1 d1 + ... + tk dk of A x = b
 * (b = null for a homogeneous system, where p is not asked for).
 */
export function solsetCheck(A, b, k) {
  return (p, dirs) => {
    if (b && !vecNear(matVec(A, p), b)) return { ok: false, msg: 'Your constant vector is not a solution of the system.' };
    if (dirs.some(isZero)) return { ok: false, msg: 'The vectors multiplying the parameters must be nonzero.' };
    if (dirs.some(d => !isZero(matVec(A, d).map(a => (Math.abs(a) < 1e-9 ? 0 : a)))))
      return { ok: false, msg: b ? 'A vector multiplying a parameter must solve the associated homogeneous system.' : 'Each vector multiplying a parameter must itself be a solution.' };
    if (rankOf(dirs) < k) return { ok: false, msg: 'One of your vectors is a combination of the others, so this misses part of the solution set.' };
    return { ok: true };
  };
}

/** Check a solution set given only by a point and spanning vectors (no system). */
export function spanCheck(P, D, k) {
  const inSpan = v => rankOf([...D, v]) === rankOf(D);
  return (p, dirs) => {
    if (P && !inSpan(p.map((a, i) => a - P[i]))) return { ok: false, msg: 'Your constant vector is not in the solution set.' };
    if (dirs.some(isZero)) return { ok: false, msg: 'The vectors multiplying the parameters must be nonzero.' };
    if (!dirs.every(inSpan)) return { ok: false, msg: 'One of your vectors multiplying a parameter is not in the solution set of the homogeneous system.' };
    if (rankOf(dirs) < k) return { ok: false, msg: 'One of your vectors is a combination of the others, so this misses part of the solution set.' };
    return { ok: true };
  };
}

export const fvecNum = v => v.map(a => Number(fz(a).valueOf()));
export { ftex };
