// Notation and helpers shared by every Chapter 7 section file: exact complex
// numbers whose parts are a + b√s (Sv values from Chapter 5), standard-form TeX,
// exact cos/sin at multiples of π/6 and π/4, and polar/exponential forms.

import { T, F, num } from '../../util.js';
import { Sv, svAdd, svScale, svNum, svTex, fz } from '../ch6/shared.js';

export * from '../ch6/shared.js';

// ---------- a + b√s arithmetic (s shared, or one side rational) ----------

export const svNeg = v => svScale(-1, v);
export const svSub = (u, v) => svAdd(u, svNeg(v));
export const isRat = v => v.s === 1 || v.b.equals(0);
export function svMul(u, v) {
  if (isRat(u)) return Sv(v.a.mul(ratOf(u)), v.b.mul(ratOf(u)), v.s);
  if (isRat(v)) return svMul(v, u);
  if (u.s !== v.s) throw new Error('svMul: different surds');
  return Sv(u.a.mul(v.a).add(u.b.mul(v.b).mul(u.s)), u.a.mul(v.b).add(u.b.mul(v.a)), u.s);
}
const ratOf = v => (v.s === 1 ? v.a.add(v.b) : v.a);
export const svZero = v => Math.abs(svNum(v)) < 1e-12;
export const Rv = x => Sv(fz(x));

// ---------- complex numbers with exact parts ----------

export const cx = (re, im = 0) => ({ re: typeof re === 'object' && 'a' in re ? re : Rv(re), im: typeof im === 'object' && 'a' in im ? im : Rv(im) });
export const cAdd = (z, w) => cx(svAdd(z.re, w.re), svAdd(z.im, w.im));
export const cSub = (z, w) => cx(svSub(z.re, w.re), svSub(z.im, w.im));
export const cMul = (z, w) => cx(svSub(svMul(z.re, w.re), svMul(z.im, w.im)), svAdd(svMul(z.re, w.im), svMul(z.im, w.re)));
export const cConj = z => cx(z.re, svNeg(z.im));
export const cNum = z => [svNum(z.re), svNum(z.im)];
/** |z|² for z with rational parts (a Fraction). */
export const mod2 = z => ratOf(z.re).mul(ratOf(z.re)).add(ratOf(z.im).mul(ratOf(z.im)));
/** z / w for rational parts. */
export function cDiv(z, w) {
  const d = mod2(w), t = cMul(z, cConj(w));
  return cx(ratOf(t.re).div(d), ratOf(t.im).div(d));
}
export function cPow(z, n) { let p = cx(1); for (let k = 0; k < n; k++) p = cMul(p, z); return p; }

/** Coefficient TeX for an imaginary part: '' for 1, '-' for -1, parenthesized compound surds. */
function imCoef(v) {
  const t = svTex(v);
  if (t === '1') return '';
  if (t === '-1') return '-';
  if (!isRat(v) && !v.a.equals(0)) return `\\left(${t}\\right)`;
  return t;
}

/** Standard form x + yi, as the notes write it (3 - 2i, -i, 4, \frac{1}{2} + \frac{\sqrt{3}}{2}i). */
export function cTex(z) {
  const x = svZero(z.re) ? null : svTex(z.re), yZero = svZero(z.im);
  if (yZero) return x ?? '0';
  const neg = svNum(z.im) < 0 && (isRat(z.im) || z.im.a.equals(0));
  const c = imCoef(neg ? svNeg(z.im) : z.im);
  const yi = `${c}i`;
  if (x === null) return neg ? `-${yi}` : yi;
  return `${x} ${neg ? '-' : '+'} ${yi}`;
}
/** Wrap in parentheses when the TeX has more than one term (for products like (3 - 2i)(1 + i)). */
export const pTex = z => { const t = cTex(z); return / [+-] /.test(t) || t.startsWith('-') ? `(${t})` : t; };
/** A product of complex numbers with every factor parenthesized, so 3i·5i reads (3i)(5i), not 3i5i. */
export const mulTex = (...zs) => zs.map(z => `(${cTex(z)})`).join('');

/** A random complex number with small integer parts (not zero, and not real unless allowed). */
export function rc(r, lo = -6, hi = 6, { real = false, imag = true } = {}) {
  for (;;) {
    const a = r.int(lo, hi), b = r.int(lo, hi);
    if (a === 0 && b === 0) continue;
    if (!real && b === 0) continue;
    if (!imag && a === 0) continue;
    return cx(a, b);
  }
}

// ---------- exact trig at multiples of π/6 and π/4 (angles as Fractions of π) ----------

const half = F(1, 2);
const BASE = [ // t in [0, 1/2] -> [cos, sin]
  [F(0), Sv(1), Sv(0)], [F(1, 6), Sv(0, half, 3), Sv(half)], [F(1, 4), Sv(0, half, 2), Sv(0, half, 2)],
  [F(1, 3), Sv(half), Sv(0, half, 3)], [F(1, 2), Sv(0), Sv(1)],
];
/** cos and sin of tπ, exactly, for t a multiple of 1/6 or 1/4. */
export function trig(t) {
  let u = fz(t).mod(2); if (u.s < 0) u = u.add(2);
  if (u.compare(1) > 0) { const [c, s] = trig(u.sub(1)); return [svNeg(c), svNeg(s)]; }
  if (u.compare(half) > 0) { const [c, s] = trig(F(1).sub(u)); return [svNeg(c), s]; }
  const row = BASE.find(b => b[0].equals(u));
  if (!row) throw new Error(`trig: angle ${u}π not tabulated`);
  return [row[1], row[2]];
}
/** TeX for tπ: 0, \pi, -\frac{2\pi}{3}, \frac{\pi}{4}. */
export function angTex(t) {
  t = fz(t);
  if (t.equals(0)) return '0';
  const s = t.s < 0 ? '-' : '', n = Number(t.n), d = Number(t.d);
  const top = `${n === 1 ? '' : n}\\pi`;
  return d === 1 ? `${s}${top}` : `${s}\\frac{${top}}{${d}}`;
}
export const argTex = t => (fz(t).s < 0 && !fz(t).equals(0) ? `\\left(${angTex(t)}\\right)` : angTex(t));
export const polarTex = (rTex, t) => T`${rTex === '1' ? '' : rTex}\left(\cos ${argTex(t)} + i\sin ${argTex(t)}\right)`;
export const expTex = (rTex, t) => `${rTex === '1' ? '' : rTex}e^{${fz(t).s < 0 && !fz(t).equals(0) ? `-i${angTex(fz(t).neg())}` : `i${fz(t).equals(0) ? '0' : angTex(t)}`}}`;
/** r e^{iθ} in standard form (r an Sv). */
export const fromPolar = (r, t) => { const [c, s] = trig(t); return cx(svMul(r, c), svMul(r, s)); };

/** Principal argument in (-1, 1] (as a Fraction of π), for standard angles. */
export const principal = t => { let u = fz(t).mod(2); if (u.s < 0) u = u.add(2); return u.compare(1) > 0 ? u.sub(2) : u; };

/** Answer spec for one complex number x + yi. */
export const complexAnswer = z => ({ type: 'complex', expected: cNum(z) });
/** Answer spec for a set of complex numbers (any order). */
export const complexSetAnswer = zs => ({ type: 'complexset', k: zs.length, expected: zs.flatMap(cNum) });

export { num, svTex };
