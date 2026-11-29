// Notation and helpers shared by every Chapter 8 section file: matrices with
// chosen integer eigenvalues, characteristic polynomials (expanded and factored),
// and A - λI written out.

import { T, F, num } from '../../util.js';
import { identity, matMul, niceInvertible, fz, det, transpose, toN } from '../ch6/shared.js';

export * from '../ch6/shared.js';

export const lam = T`\lambda`;
export const AmL = T`A - \lambda I`;

/** A diagonal entry a - λ of A - λI: "a - \lambda", or "-\lambda" when a = 0. */
export const lamEntry = a => (a === 0 ? '-\\lambda' : `${a} - \\lambda`);

/** A - λI with "a - \lambda" on the diagonal. */
export function lamMatTex(A) {
  const cells = A.map((row, i) => row.map((a, j) => (i === j ? lamEntry(a) : `${a}`)));
  return `\\left[\\begin{array}{${'c'.repeat(A.length)}} ${cells.map(r => r.join(' & ')).join(' \\\\ ')} \\end{array}\\right]`;
}
export const lamDetTex = A => lamMatTex(A).replace('\\left[', '\\left|').replace('\\right]', '\\right|');

/** A - λI for a number λ: "A - 2I", "A + I", "A". */
export const shiftTex = l => (l === 0 ? 'A' : `A ${l < 0 ? '+' : '-'} ${Math.abs(l) === 1 ? '' : Math.abs(l)}I`);

/** λ - c as TeX: "\lambda - 2", "\lambda + 1", "\lambda". */
export const linTex = c => (c === 0 ? '\\lambda' : `\\lambda ${c < 0 ? '+' : '-'} ${Math.abs(c)}`);

/** C_A(λ) = (-1)^n ∏ (λ - λ_i)^{m_i}, factored, from a list of eigenvalues with repeats; a factor λ goes first, as in -λ(λ - 1)^2. */
export function factoredTex(eigs) {
  const n = eigs.length, counts = new Map();
  [...eigs].sort((a, b) => b - a).forEach(e => counts.set(e, (counts.get(e) || 0) + 1));
  const pow = m => (m > 1 ? `^{${m}}` : '');
  const zero = counts.has(0) ? `\\lambda${pow(counts.get(0))}` : '';
  const body = [...counts].filter(([e]) => e !== 0).map(([e, m]) => `(${linTex(e)})${pow(m)}`).join('');
  return `${n % 2 ? '-' : ''}${zero}${body}`;
}

/** A vector of fractions times the least common multiple of its denominators: integer entries, same direction. */
export function clearDenoms(v) {
  const gcd = (x, y) => (y ? gcd(y, x % y) : x);
  const L = v.reduce((m, a) => { const d = Number(fz(a).d); return m / gcd(m, d) * d; }, 1);
  return v.map(a => toN(a) * L);
}

/** Coefficients of C_A(λ) = det(A - λI), highest power first, via the expansion of ∏(e - λ). */
export function charCoeffs(eigs) {
  let p = [F(1)]; // polynomial in λ, highest first, of ∏ (e_i - λ)
  for (const e of eigs) {
    const q = Array(p.length + 1).fill(F(0));
    p.forEach((c, k) => { q[k] = q[k].add(c.mul(-1)); q[k + 1] = q[k + 1].add(c.mul(e)); });
    p = q;
  }
  return p;
}
/** A real polynomial in λ from coefficients (highest first). */
export function polyTex(co) {
  const n = co.length - 1, parts = [];
  co.forEach((c, k) => {
    c = fz(c); if (c.equals(0)) return;
    const p = n - k, a = c.abs(), sign = c.s < 0 ? '-' : '+';
    const body = p === 0 ? num(a) : `${a.equals(1) ? '' : num(a)}${p === 1 ? '\\lambda' : `\\lambda^{${p}}`}`;
    parts.push(parts.length ? ` ${sign} ${body}` : `${c.s < 0 ? '-' : ''}${body}`);
  });
  return parts.join('') || '0';
}

/** A = P D P^{-1} for a unimodular integer P: an integer matrix with eigenvalues `eigs`. */
export function withEigs(r, eigs, { bound = 9 } = {}) {
  const n = eigs.length;
  if (new Set(eigs).size < 2) throw new Error('withEigs: needs two different eigenvalues (only λI has a single one)');
  // Off-diagonal entries are multiples of eigenvalue gaps, so allow at least the largest gap.
  bound = Math.max(bound, Math.max(...eigs) - Math.min(...eigs), ...eigs.map(Math.abs));
  for (let tries = 0; tries < 2000; tries++) {
    const { A: P, inv } = niceInvertible(r, n, 3);
    const D = eigs.map((e, i) => eigs.map((_, j) => (i === j ? e : 0)));
    const A = matMul(matMul(P, D), inv);
    if (A.some(row => row.some(a => Math.abs(a) > bound))) continue;
    if (n > 1 && A.every((row, i) => row.every((a, j) => i === j || a === 0))) continue;
    return { A, P, Pinv: inv, D };
  }
  throw new Error(`withEigs: no small matrix with eigenvalues ${eigs}`);
}

/**
 * A 2×2 integer matrix [[a, b], [c, e1 + e2 - a]] with eigenvalues e1 ≠ e2 and b, c ≠ 0, so it is
 * not triangular and its eigenvalues cannot be read off the diagonal. Its eigenvectors need not be
 * integer vectors, so use withEigs when P is needed. (withEigs is mostly triangular in the 2×2 case,
 * and cannot avoid it once e1 and e2 are far apart.)
 */
export function nonTriangular2(r, [e1, e2], { bound = 9 } = {}) {
  for (;;) {
    const a = r.int(-bound, bound), d = e1 + e2 - a, bc = -(a - e1) * (a - e2);
    if (bc === 0 || Math.abs(d) > bound) continue;
    const bs = [];
    for (let b = 1; b <= bound; b++) if (bc % b === 0 && Math.abs(bc / b) <= bound) bs.push(b, -b);
    if (!bs.length) continue;
    const b = r.pick(bs);
    return [[a, b], [bc / b, d]];
  }
}

/** n random integer eigenvalues in [lo, hi], not all equal. */
export function randEigs(r, n, lo = -3, hi = 4) {
  for (;;) { const e = Array.from({ length: n }, () => r.int(lo, hi)); if (new Set(e).size > 1) return e; }
}

/**
 * A 3×3 matrix whose characteristic polynomial factors by expanding along one
 * column: column k is zero except its diagonal entry g, and the remaining 2×2
 * block has integer eigenvalues. Returns { A, k, g, block eigenvalues }.
 * `nonTriangular` makes the 2×2 block (and so A) not triangular.
 */
export function block3(r, { g, pair, nonTriangular = false } = {}) {
  g = g ?? r.int(-3, 4);
  pair = pair ?? randEigs(r, 2);
  const B = nonTriangular ? nonTriangular2(r, pair, { bound: 6 }) : withEigs(r, pair, { bound: 6 }).A;
  const k = r.int(0, 2), others = [0, 1, 2].filter(i => i !== k);
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  others.forEach((i, a) => others.forEach((j, b) => { A[i][j] = B[a][b]; }));
  A[k][k] = g;
  others.forEach(j => { A[k][j] = r.chance(0.6) ? r.int(-3, 3) : 0; });
  return { A, k, g, pair, B };
}

export const diagTex = ds => T`\operatorname{diag}(${ds.join(', ')})`;
export { num };
