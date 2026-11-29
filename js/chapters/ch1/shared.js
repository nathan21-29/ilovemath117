// Notation and small helpers shared by every Chapter 1 section file.

import { T, V, cross, isZero, gcd, paren } from '../../util.js';

// Vector symbols, typeset as in the course notes.
export const x = V('x'), y = V('y'), z = V('z'), u = V('u'), v = V('v'), w = V('w'), d = V('d'), n = V('n');
export const e = i => T`\vec{e}_{${i}}`;
export const R = k => T`\mathbb{R}^{${k}}`;
export const OP = (P = 'P') => T`\overrightarrow{O${P}}`;
export const PQ = (A, B) => T`\overrightarrow{${A}${B}}`;
// Common quantifier contexts for theorem statements.
export const NV = T`${x}, ${y} \in \mathbb{R}^n`, N3 = T`${x}, ${y} \in ${R(3)}`;

// Vectors with integer norm, so normalizations come out rational.
const NICE = [[3, 4], [5, 12], [8, 6], [1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [2, 10, 11], [1, 1, 1, 1], [1, 2, 4, 2]];
export function niceVec(r) {
  const b = r.shuffle(r.pick(NICE)).map(a => (r.chance() ? -a : a));
  return b;
}

export const cross3 = (a, b) => (a.length === 3 ? cross(a, b) : [a[0] * b[1] - a[1] * b[0]]);

/** A random integer vector of length 3 not parallel to `a`. */
export function notParallel(r, a, lo = -5, hi = 5) {
  let b;
  do { b = r.vec(a.length, lo, hi); } while (isZero(cross3(a, b)));
  return b;
}

/** Unreduced fraction a/b as TeX, so students see the computation; b = 1 prints as a. */
export const fr = (a, b) => (b === 1 ? paren(a) : `\\frac{${a}}{${b}}`);

/** Make an integer vector primitive (divide by gcd of entries). */
export function primitive(a) {
  const g = a.reduce((s, c) => gcd(s, c), 0) || 1;
  const s = a.find(c => c !== 0) < 0 ? -1 : 1;
  return a.map(c => (s * c) / g);
}

/** Draw an arrow from the origin with a KaTeX label just past its tip. */
export function arrowFrom0(bd, tip, tex, color, extra = {}) {
  bd.create('arrow', [[0, 0], tip], { strokeColor: color, strokeWidth: 3, fixed: true, ...extra });
  const L = Math.hypot(tip[0], tip[1]) || 1;
  bd.create('text', [tip[0] + 0.5 * tip[0] / L - 0.2, tip[1] + 0.5 * tip[1] / L + 0.2, tex], { fixed: true, color, fontSize: 16 });
}
