// Notation and helpers shared by every Chapter 3 section file. Row reduction,
// matrix TeX and random systems come from Chapter 2's shared helpers.

import { T } from '../../util.js';
import { matTex, matMul, identity, rowReduce, fz } from '../ch2/shared.js';

export * from '../ch2/shared.js';

export const Mmn = (m, n) => T`M_{${m} \times ${n}}(\mathbb{R})`;
export const size = (m, n) => T`${m} \times ${n}`;
export const sizeOf = A => size(A.length, A[0].length);

/** A named matrix: "A = [ ... ]". */
export const named = (name, A, opts) => `${name} = ${matTex(A, opts)}`;

/** A random integer m×n matrix with entries in [lo, hi] (zeros allowed, not all zero). */
export function rmat(r, m, n, lo = -5, hi = 5) {
  for (;;) {
    const A = Array.from({ length: m }, () => Array.from({ length: n }, () => r.int(lo, hi)));
    if (A.some(row => row.some(a => a !== 0))) return A;
  }
}

export const transpose = A => A[0].map((_, j) => A.map(row => row[j]));
export const madd = (A, B) => A.map((row, i) => row.map((a, j) => a + B[i][j]));
export const mscale = (c, A) => A.map(row => row.map(a => c * a));
export const same = (A, B) => A.length === B.length && A[0].length === B[0].length && A.every((row, i) => row.every((a, j) => Number(fz(a).valueOf()) === Number(fz(B[i][j]).valueOf())));
export const flat = A => A.flat().map(a => Number(fz(a).valueOf()));
export { matMul, identity };

/**
 * An invertible n×n integer matrix whose inverse is also an integer matrix:
 * a product of unit triangular matrices (and maybe a row swap or sign change),
 * with small entries in both A and its inverse.
 */
export function niceInvertible(r, n, bound = 6) {
  for (;;) {
    const L = identity(n), U = identity(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i > j) L[i][j] = r.int(-2, 2);
      if (i < j) U[i][j] = r.int(-2, 2);
    }
    let A = matMul(L, U);
    if (r.chance(0.3)) { const i = r.int(0, n - 1); A[i] = A[i].map(a => -a); }
    if (r.chance(0.3)) { const i = r.int(0, n - 2); [A[i], A[i + 1]] = [A[i + 1], A[i]]; }
    const inv = inverse(A);
    if (!inv || A.some(row => row.some(a => Math.abs(a) > bound)) || inv.some(row => row.some(a => Math.abs(a) > 12))) continue;
    if (A.every((row, i) => row.every((a, j) => a === +(i === j)))) continue;
    return { A, inv };
  }
}

/** Exact inverse (numbers) by row reducing [A | I], or null when A is not invertible. */
export function inverse(A) {
  const n = A.length;
  const S = rowReduce(A.map((row, i) => [...row, ...identity(n)[i]]), { cols: n });
  if (S.rank < n) return null;
  return S.R.map(row => row.slice(n).map(a => Number(a.valueOf())));
}

/** Row reduction of [A | I], for worked solutions of the inversion algorithm. */
export function superAug(A) {
  const n = A.length;
  const M = A.map((row, i) => [...row, ...identity(n)[i]]);
  return { M, S: rowReduce(M, { cols: n }) };
}

