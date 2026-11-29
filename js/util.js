// Shared helpers: seeded randomness, exact arithmetic and TeX formatting.
// Relies on globals loaded from CDN: math (math.js) and Math.seedrandom (seedrandom).

export const M = window.math;
export const T = String.raw;

// ---------- Seeded random numbers ----------

export class Rng {
  constructor(seed) {
    this.r = new Math.seedrandom(String(seed));
  }
  next() { return this.r(); }
  int(a, b) { return a + Math.floor(this.r() * (b - a + 1)); }
  nz(a, b) { let x; do { x = this.int(a, b); } while (x === 0); return x; }
  pick(arr) { return arr[Math.floor(this.r() * arr.length)]; }
  chance(p = 0.5) { return this.r() < p; }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  sample(arr, k) { return this.shuffle(arr).slice(0, k); }
  vec(n, a = -6, b = 6) {
    let v;
    do { v = Array.from({ length: n }, () => this.int(a, b)); } while (v.every(x => x === 0));
    return v;
  }
  nzvec(n, a = -6, b = 6) { return Array.from({ length: n }, () => this.nz(a, b)); }
}

export function newSeed() {
  return Math.random().toString(36).slice(2, 8);
}

// ---------- Vector arithmetic (plain numbers) ----------

export const add = (x, y) => x.map((a, i) => a + y[i]);
export const sub = (x, y) => x.map((a, i) => a - y[i]);
export const scale = (c, x) => x.map(a => c * a);
export const dot = (x, y) => x.reduce((s, a, i) => s + a * y[i], 0);
export const norm2 = x => dot(x, x);
export const norm = x => Math.sqrt(norm2(x));
export const cross = (x, y) => [
  x[1] * y[2] - y[1] * x[2],
  -(x[0] * y[2] - y[0] * x[2]),
  x[0] * y[1] - y[0] * x[1],
];
export const isZero = x => x.every(a => Math.abs(a) < 1e-12);
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

// ---------- Exact rationals (math.js Fraction) ----------

export const F = (n, d = 1) => M.fraction(n, d);
export const fvec = x => x.map(a => (typeof a === 'number' ? F(a) : a));

/** proj_v u computed exactly; u, v integer vectors. Returns [t, projVec] as Fractions. */
export function projExact(u, v) {
  const t = F(dot(u, v), norm2(v));
  return [t, v.map(a => t.mul(a))];
}

// ---------- Numeric comparison of student input ----------

export const TOL = 1e-6;
export function near(a, b) {
  return Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b));
}
export function vecNear(x, y) {
  return x.length === y.length && x.every((a, i) => near(a, typeof y[i] === 'number' ? y[i] : y[i].valueOf()));
}
/** Two nonzero vectors are parallel when every 2x2 minor vanishes. */
export function parallel(x, y) {
  if (isZero(x) || isZero(y)) return false;
  const s = Math.max(...x.map(Math.abs)) * Math.max(...y.map(Math.abs));
  for (let i = 0; i < x.length; i++)
    for (let j = i + 1; j < x.length; j++)
      if (Math.abs(x[i] * y[j] - x[j] * y[i]) > TOL * Math.max(1, s)) return false;
  return true;
}

// ---------- TeX formatting ----------

export const V = name => T`\vec{${name}}`;

/** TeX for a number, Fraction or prebuilt TeX string. */
export function num(x) {
  if (typeof x === 'string') return x;
  if (typeof x === 'number') return Number.isInteger(x) ? String(x) : String(+x.toFixed(6));
  return ftex(x);
}

export function ftex(f) {
  const s = f.s < 0 && f.n !== 0 ? '-' : '';
  return Number(f.d) === 1 ? `${s}${f.n}` : `${s}\\frac{${f.n}}{${f.d}}`;
}

/** Wrap negatives in parentheses, e.g. for 3 + (-2). */
export function paren(x) {
  const t = num(x);
  return t.startsWith('-') ? `(${t})` : t;
}

/** Product of two numbers written out, e.g. (3)(-2). */
export const prod = (a, b) => `(${num(a)})(${num(b)})`;

export function col(x) {
  const cells = x.map(a => num(a).replace(/\\frac/g, '\\dfrac'));
  // Display-size fractions need extra room between rows or they collide.
  const sep = cells.some(c => c.includes('frac')) ? ' \\\\[6pt] ' : ' \\\\ ';
  return `\\begin{bmatrix} ${cells.join(sep)} \\end{bmatrix}`;
}

export const pt = (name, x) => `${name}(${x.map(num).join(', ')})`;

/** Linear combination TeX: lc([2,-1,1], ['x_1','x_2','x_3']) -> 2x_1 - x_2 + x_3. Zeros are skipped. */
export function lc(coeffs, terms) {
  let out = '';
  coeffs.forEach((c, i) => {
    const v = typeof c === 'number' ? c : c.valueOf();
    if (v === 0) return;
    let t = num(c);
    let neg = t.startsWith('-');
    if (neg) t = t.slice(1);
    if (t === '1') t = '';
    out += out === '' ? (neg ? '-' : '') : (neg ? ' - ' : ' + ');
    out += t + terms[i];
  });
  return out || '0';
}

export const planeEq = (n, d) => `${lc(n, ['x_1', 'x_2', 'x_3'])} = ${num(d)}`;

/** Write sqrt(n) for a nonnegative integer n as [a, b] with n = a^2 b. */
export function simplifySqrt(n) {
  let a = 1, b = n;
  for (let k = 2; k * k <= b; k++) while (b % (k * k) === 0) { a *= k; b /= k * k; }
  return [a, b];
}

/** TeX for c * sqrt(b) where c is a Fraction (or integer) and b a squarefree integer. */
export function surd(c, b) {
  c = typeof c === 'number' ? F(c) : c;
  if (b === 1) return ftex(c);
  if (Number(c.n) === 0) return '0';
  const s = c.s < 0 ? '-' : '';
  const numer = (Number(c.n) === 1 ? '' : c.n) + `\\sqrt{${b}}`;
  return Number(c.d) === 1 ? s + numer : `${s}\\frac{${numer}}{${c.d}}`;
}

/** TeX for sqrt(n), simplified. */
export function sqrtTex(n) {
  const [a, b] = simplifySqrt(n);
  return surd(a, b);
}

/** TeX for sqrt(p/q) with p/q a Fraction, simplified (rationalized denominator). */
export function sqrtFracTex(f) {
  const p = Number(f.n), q = Number(f.d);
  const [a, b] = simplifySqrt(p * q);
  return surd(F(a, q), b);
}

// ---------- Question building helpers ----------

/** Multiple choice: first entry of `options` is correct; shuffled deterministically. */
export function mc(r, correct, wrongs) {
  const all = [correct, ...wrongs].map((o, i) => ({ o, i }));
  const sh = r.shuffle(all);
  return { type: 'mc', options: sh.map(x => x.o), correct: sh.findIndex(x => x.i === 0) };
}

export function tf(value) {
  return { type: 'mc', options: ['True', 'False'], correct: value ? 0 : 1, compact: true };
}

export function yesno(value, yes = 'Yes', no = 'No') {
  return { type: 'mc', options: [yes, no], correct: value ? 0 : 1, compact: true };
}
