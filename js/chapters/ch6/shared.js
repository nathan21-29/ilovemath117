// Notation and helpers shared by every Chapter 6 section file: exact
// determinants, minors and cofactors, and worked cofactor expansions.

import { T, F, lc, num } from '../../util.js';
import { matTex, identity, matMul, rowReduce, fz } from '../ch5/shared.js';

export * from '../ch5/shared.js';

/** A determinant written with bars: |A|. */
export const detTex = M => matTex(M).replace('\\left[', '\\left|').replace('\\right]', '\\right|');

/** A with row i and column j deleted (0-based). */
export const minor = (A, i, j) => A.filter((_, r) => r !== i).map(row => row.filter((_, c) => c !== j));

/** Exact determinant (integers or Fractions) by cofactor expansion along the first row. */
export function det(A) {
  const n = A.length;
  if (n === 1) return fz(A[0][0]);
  let s = F(0);
  A[0].forEach((a, j) => { if (!fz(a).equals(0)) s = s.add(fz(a).mul(j % 2 ? -1 : 1).mul(det(minor(A, 0, j)))); });
  return s;
}
export const cofactor = (A, i, j) => det(minor(A, i, j)).mul((i + j) % 2 ? -1 : 1);
export const cofMatrix = A => A.map((row, i) => row.map((_, j) => cofactor(A, i, j)));
export const adj = A => cofMatrix(A)[0].map((_, j) => cofMatrix(A).map(row => row[j]));
export const dn = a => Number(fz(a).valueOf());

/** The row or column with the most zeros: { axis: 'row' | 'col', k }. Rows win ties. */
export function bestLine(A) {
  const n = A.length, z = v => v.filter(a => fz(a).equals(0)).length;
  let best = { axis: 'row', k: 0, zeros: -1 };
  for (let k = 0; k < n; k++) {
    const zr = z(A[k]), zc = z(A.map(row => row[k]));
    if (zr > best.zeros) best = { axis: 'row', k, zeros: zr };
    if (zc > best.zeros) best = { axis: 'col', k, zeros: zc };
  }
  return best;
}

const pm = (i, j) => T`(-1)^{${i + 1}+${j + 1}}`;

/**
 * A worked cofactor expansion of det(A) along a row or column, as the notes write it:
 * entries times cofactors, then (-1)^{i+j} times minors, then their values.
 * Zero entries are skipped. Returns the lines of an aligned block (TeX).
 */
export function expansionLines(A, { axis, k } = bestLine(A), name = 'A') {
  const n = A.length;
  const cells = [...Array(n).keys()].map(t => (axis === 'row' ? [k, t] : [t, k])).filter(([i, j]) => !fz(A[i][j]).equals(0));
  if (!cells.length) return [T`&= 0 \quad \text{(a zero ${axis === 'row' ? 'row' : 'column'})}`];
  const a = cells.map(([i, j]) => A[i][j]);
  const lines = [
    T`&= ${lc(a, cells.map(([i, j]) => T`C_{${i + 1}${j + 1}}(${name})`))}`,
    T`&= ${lc(a, cells.map(([i, j]) => T`${pm(i, j)}${detTex(minor(A, i, j))}`))}`,
  ];
  const vals = cells.map(([i, j]) => cofactor(A, i, j));
  // A lone term with coefficient 1 would only repeat the final value.
  if (cells.length > 1 || !fz(a[0]).equals(1)) lines.push(T`&= ${lc(a, vals.map(v => `(${num(v)})`))}`);
  lines.push(T`&= ${num(det(A))}`);
  return lines;
}
export const lineName = ({ axis, k }) => `${axis === 'row' ? 'row' : 'column'} ${k + 1}`;

/**
 * A random n×n integer matrix with a chosen determinant size, built as
 * (row swap) · L · U with unit lower triangular L and upper triangular U,
 * so that row reduction without scaling stays in integers.
 */
export function randDetMatrix(r, n, { zeros = 0, maxEntry = 9 } = {}) {
  for (let tries = 0; tries < 500; tries++) {
    const L = identity(n), U = identity(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i > j) L[i][j] = r.chance(0.3) ? 0 : r.int(-2, 2);
      if (i < j) U[i][j] = r.chance(0.3) ? 0 : r.int(-3, 3);
      if (i === j) U[i][j] = r.pick([1, 1, -1, 2, -2, 3]);
    }
    let A = matMul(L, U);
    if (r.chance(0.4)) { const i = r.int(0, n - 2); [A[i], A[i + 1]] = [A[i + 1], A[i]]; }
    if (A.some(row => row.some(x => Math.abs(x) > maxEntry))) continue;
    if (A.flat().filter(x => x === 0).length < zeros) continue;
    const S = rowReduce(A, { reduced: false });
    if (!S.steps.every(s => s.M.every(row => row.every(x => Number(fz(x).d) === 1)))) continue;
    return A;
  }
  throw new Error('randDetMatrix: no candidate');
}
