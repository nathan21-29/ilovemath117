// Notation and helpers shared by every Chapter 4 section file. Row reduction,
// matrix TeX and random matrices come from the Chapter 2 and 3 helpers.

import { T, F, col, isZero, near, dot } from '../../util.js';
import { rowReduce, generalSolution, niceMatrix, randPivots, transpose, rankOf, fz } from '../ch3/shared.js';

export * from '../ch3/shared.js';

export const vi = (i, name = 'v') => T`\vec{${name}}_{${i}}`;
/** "\vec{v}_1, \ldots, \vec{v}_k" or the full list when short. */
export const names = (k, name = 'v') => Array.from({ length: k }, (_, i) => vi(i + 1, name));

/** TeX for a set of vectors { [..], [..] } (∅ for the empty set). */
export const setTex = vs => (vs.length ? T`\left\{ ${vs.map(col).join(', ')} \right\}` : T`\varnothing`);
export const spanTex = vs => T`\operatorname{Span}${setTex(vs)}`;
/** "S = {v1, v2} = { [..], [..] }" written with names. */
export const namedSet = (S, vs, name = 'v') => T`${S} = \{${names(vs.length, name).join(', ')}\} = ${setTex(vs)}`;

export const matOfCols = vs => transpose(vs);
export const toN = a => Number(fz(a).valueOf());

/** Random columns: k integer vectors in R^n whose matrix has the given rank (tidy row reduction). */
export function randSet(r, n, k, rank, opts = {}) {
  const distinct = A => new Set(transpose(A).map(String)).size === k;
  const { A, S } = niceMatrix(r, n, k, randPivots(r, k, rank), { ...opts, extra: A => distinct(A) && (opts.extra?.(A) ?? true) });
  return { vs: transpose(A), A, S };
}

/** Basis of Null(A) read from its RREF (Fractions), with the reduction. */
export function nullBasis(A) {
  const n = A[0].length, S = rowReduce(A);
  const Rm = S.R.map(row => [...row, F(0)]);
  const { dirs, free } = generalSolution(Rm, S.pivots, n);
  return { dirs, free, S };
}

/** The vectors that span the subspace are given; check a typed basis (any basis accepted). */
export function basisCheck(span, { fixed = [], k }) {
  const d = rankOf(span);
  const inU = v => rankOf([...span, v]) === d;
  return vecs => {
    if (vecs.some(isZero)) return { ok: false, msg: 'A basis cannot contain the zero vector.' };
    if (!vecs.every(inU)) return { ok: false, msg: 'One of your vectors is not in the subspace.' };
    if (rankOf([...fixed, ...vecs]) < fixed.length + vecs.length) return { ok: false, msg: 'Your set is linearly dependent.' };
    if (fixed.length + vecs.length !== d) return { ok: false, msg: 'Your set does not span the subspace.' };
    return { ok: true };
  };
}

/** Answer spec for "enter a basis": k boxes of n entries; any valid basis is accepted. */
export function basisAnswer({ n, span, example, fixed = [], lhs }) {
  const k = example.length;
  return { type: 'basis', n, k, lhs, span: span.map(v => v.map(toN)), fixed: fixed.map(v => v.map(toN)),
    check: basisCheck(span.map(v => v.map(toN)), { fixed: fixed.map(v => v.map(toN)), k }), example: example.flat().map(toN) };
}

/** Scalar equation of the plane Span{u, w} in R^3: any nonzero normal orthogonal to u and w, with right side 0. */
export function spanPlaneCheck(u, w) {
  return vals => {
    const nrm = vals.slice(0, 3);
    if (isZero(nrm)) return { ok: false, msg: 'The normal vector cannot be zero.' };
    if (!near(vals[3], 0)) return { ok: false, msg: 'This plane does not pass through the origin.' };
    if (!near(dot(nrm, u), 0) || !near(dot(nrm, w), 0)) return { ok: false, msg: 'Your plane does not contain both spanning vectors.' };
    return { ok: true };
  };
}

/** "c_1 and c_2", "c_1, c_2 and c_3", "c_1, \ldots, c_4" (inline math). */
export const scalars = (k, c = 'c') => (k <= 3 ? andList(Array.from({ length: k }, (_, i) => `$${c}_${i + 1}$`)) : T`$${c}_1, \ldots, ${c}_${k}$`);

/** "x_1, x_2 and x_3" style list of TeX items. */
export const andList = items => (items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
