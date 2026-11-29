// Notation and helpers shared by every Chapter 5 section file: linear
// transformations given by formulas, standard matrices, and exact trig values
// for rotations. Row reduction, bases and matrices come from Chapters 2–4.

import { T, F, col, lc, ftex, surd, num } from '../../util.js';
import { fz } from '../ch4/shared.js';

export * from '../ch4/shared.js';

export const xs = n => Array.from({ length: n }, (_, i) => `x_${i + 1}`);
export const X = n => col(xs(n));
/** The standard matrix [T] of a transformation named `name`. */
export const std = (name = 'T') => T`[\,${name}\,]`;
export const map = (name, n, m) => T`${name} : \mathbb{R}^{${n}} \to \mathbb{R}^{${m}}`;

/** Rows of A as linear expressions in x_1, …, x_n ("0" for a zero row). */
export const rowExprs = A => A.map(row => lc(row, xs(row.length)));
/** "T([x1; x2]) = [x1 - x2; 2x1 + x2]" for the matrix transformation of A. */
export const formulaTex = (name, A) => T`${name}\left(${X(A[0].length)}\right) = ${col(rowExprs(A))}`;

/** Exact standard matrix of proj_d (as Fractions): d dᵀ / ‖d‖². */
export function projMatrix(d) {
  const n2 = d.reduce((s, a) => s + a * a, 0);
  return d.map(a => d.map(b => F(a * b, n2)));
}
const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => F(+(i === j))));
/** Reflection through the line through 0 with direction d: 2 proj_d − I. */
export const reflLine = d => projMatrix(d).map((row, i) => row.map((a, j) => a.mul(2).sub(+(i === j))));
/** Projection onto the plane n·x = 0: I − proj_n. */
export const projPlane = n => projMatrix(n).map((row, i) => row.map((a, j) => eye(n.length)[i][j].sub(a)));
/** Reflection through the plane n·x = 0: I − 2 proj_n. */
export const reflPlane = n => projMatrix(n).map((row, i) => row.map((a, j) => eye(n.length)[i][j].sub(a.mul(2))));
export const fnum = a => Number(fz(a).valueOf());

// ---------- exact values a + b√s for rotations by special angles ----------

/** A number a + b√s with a, b Fractions; s = 1 means rational. */
export const Sv = (a, b = 0, s = 1) => ({ a: fz(a), b: fz(b), s });
export const svNum = v => fnum(v.a) + fnum(v.b) * Math.sqrt(v.s);
export const svAdd = (u, v) => Sv(u.a.add(v.a), u.b.add(v.b), Math.max(u.s, v.s));
export const svScale = (c, v) => Sv(v.a.mul(c), v.b.mul(c), v.s);
export const svNeg = v => svScale(-1, v);

/** TeX for a + b√s, written over a common denominator when both parts are present. */
export function svTex(v) {
  const { a, b, s } = v;
  if (s === 1 || b.equals(0)) return ftex(s === 1 ? a.add(b) : a);
  if (a.equals(0)) return surd(b, s);
  const D = Number(a.d) * Number(b.d) / gcd(Number(a.d), Number(b.d));
  const A = fnum(a) * D, B = fnum(b) * D;
  const rad = `${Math.abs(B) === 1 ? '' : Math.abs(B)}\\sqrt{${s}}`;
  if (A < 0 && B < 0) return D === 1 ? `-${-A} - ${rad}` : `-\\frac{${-A} + ${rad}}{${D}}`;
  const top = `${A} ${B < 0 ? '-' : '+'} ${rad}`;
  return D === 1 ? top : `\\frac{${top}}{${D}}`;
}
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return Math.abs(a); }

/** Special angles kπ/6 and kπ/4: TeX label, cos and sin. */
const half = F(1, 2);
export const ANGLES = [
  { tex: T`\frac{\pi}{6}`, cos: Sv(0, half, 3), sin: Sv(half) },
  { tex: T`\frac{\pi}{4}`, cos: Sv(0, half, 2), sin: Sv(0, half, 2) },
  { tex: T`\frac{\pi}{3}`, cos: Sv(half), sin: Sv(0, half, 3) },
  { tex: T`\frac{\pi}{2}`, cos: Sv(0), sin: Sv(1) },
  { tex: T`\frac{2\pi}{3}`, cos: Sv(F(-1, 2)), sin: Sv(0, half, 3) },
  { tex: T`\frac{3\pi}{4}`, cos: Sv(0, F(-1, 2), 2), sin: Sv(0, half, 2) },
  { tex: T`\frac{5\pi}{6}`, cos: Sv(0, F(-1, 2), 3), sin: Sv(half) },
  { tex: T`\pi`, cos: Sv(-1), sin: Sv(0) },
];

/** Matrix (rows of a + b√s values) as TeX. */
export function svMatTex(M) {
  const cells = M.map(row => row.map(v => svTex(v).replace(/\\frac/g, '\\dfrac')));
  const sep = cells.some(r => r.some(c => c.includes('frac'))) ? ' \\\\[6pt] ' : ' \\\\ ';
  return `\\left[\\begin{array}{${'r'.repeat(M[0].length)}} ${cells.map(r => r.join(' & ')).join(sep)} \\end{array}\\right]`;
}
export const svColTex = v => col(v.map(svTex));

/** Rotation matrix by angle (counterclockwise, or clockwise when cw). */
export const rotMatrix = (ang, cw = false) => {
  const s = cw ? svNeg(ang.sin) : ang.sin;
  return [[ang.cos, svNeg(s)], [s, ang.cos]];
};

export { num };
